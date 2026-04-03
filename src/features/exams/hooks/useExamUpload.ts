import { useState, useRef } from "react";
import { Alert } from "react-native";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import { File } from 'expo-file-system';
import { supabase } from "../../../lib/supabase";
import { extrairDadosDoExamePDF } from "../../../lib/gemini";
import { AIAnalysisResponse, PendingFile, DocumentCategory } from "../types";

export function useExamUpload(onSuccess?: () => void) {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [isPicking, setIsPicking] = useState(false);
  const isPickingRef = useRef(false);

  const [isPreviewVisible, setIsPreviewVisible] = useState(false);
  const [previewData, setPreviewData] = useState<AIAnalysisResponse | null>(null);
  const [pendingFile, setPendingFile] = useState<PendingFile | null>(null);

  const startGalleryPicker = async () => {
    if (isPickingRef.current || uploading) return;
    isPickingRef.current = true;
    setIsPicking(true);
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert("Erro", "Permissão para acessar a galeria foi negada.");
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.7 });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        await uploadFile(
          result.assets[0].uri, 
          result.assets[0].mimeType || 'image/jpeg', 
          result.assets[0].fileName || 'galeria.jpg'
        );
      }
    } catch (err) {
      console.error("Erro no GalleryPicker:", err);
    } finally {
      isPickingRef.current = false;
      setIsPicking(false);
    }
  };

  const startDocumentPicker = async () => {
    if (isPickingRef.current || uploading) return;
    isPickingRef.current = true;
    setIsPicking(true);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
        copyToCacheDirectory: true
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        await uploadFile(
          asset.uri, 
          asset.mimeType || 'application/octet-stream', 
          asset.name
        );
      }
    } catch (err: any) {
      console.error("Erro no DocumentPicker:", err);
      Alert.alert("Erro", "Não foi possível abrir o seletor de arquivos.");
    } finally {
      isPickingRef.current = false;
      setIsPicking(false);
    }
  };

  const uploadFile = async (uri: string, mimeType: string, fileName: string) => {
    setUploading(true);
    try {
      // Conversão para Base64 usando a nova File API do Expo 54
      const file = new File(uri);
      const fileBase64 = await file.base64();

      const aiAnalysis = await extrairDadosDoExamePDF(fileBase64, mimeType);
      if (!aiAnalysis) throw new Error("A IA não conseguiu extrair dados do documento.");
      
      setPreviewData(aiAnalysis);
      setPendingFile({ uri, mimeType, fileName });
      setIsPreviewVisible(true);
    } catch (e: any) {
      console.error("Erro na Análise de IA:", e);
      Alert.alert("Erro na Análise", e.message);
    } finally {
      setUploading(false);
    }
  };

  const handleConfirmSave = async () => {
    if (!previewData || !pendingFile) return;
    
    setUploading(true);
    setIsPreviewVisible(false);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Usuário não autenticado");

      const { uri, mimeType, fileName } = pendingFile;

      // 1. Upload para o Storage do Supabase
      const fileExt = fileName.split('.').pop();
      const storagePath = `${user.id}/${Date.now()}.${fileExt}`;

      const formData = new FormData();
      formData.append('file', {
        uri,
        name: fileName,
        type: mimeType,
      } as any);

      const { error: uploadError } = await supabase.storage
        .from('medical-docs')
        .upload(storagePath, formData);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('medical-docs')
        .getPublicUrl(storagePath);

      // 2. Persistência dos dados extraídos/editados
      const { 
        categoria, tipo, data, nome_do_medico, quantidade_de_dias, resumo, 
        liberado, detalhes_status, leucocitos, hemoglobina, plaquetas, 
        eritrocitos, hematocrito, vcm, hcm, chcm, rdw,
        neutrofilos, eosinofilos, basofilos, linfocitos, monocitos,
        ref_min_leucocitos, ref_max_leucocitos, 
        ref_min_hemoglobina, ref_max_hemoglobina, 
        ref_min_plaquetas, ref_max_plaquetas,
        maior_eixo_tumor_mm, resumo_alerta 
      } = previewData;
      
      let table: string = 'exams_and_documents';
      let insertData: any = {
        user_id: user.id,
        url_documento: publicUrl,
        conteudo_extraido: resumo_alerta || resumo
      };

      if (categoria === 'receita') {
        table = 'prescriptions';
        insertData = {
          ...insertData,
          medico: nome_do_medico,
          data_prescricao: data,
          medicamentos_extraidos: resumo
        };
      } else if (categoria === 'atestado') {
        table = 'medical_leaves';
        insertData = {
          ...insertData,
          medico: nome_do_medico,
          data_inicio: data,
          dias_concedidos: parseInt(quantidade_de_dias || '0') || 0
        };
      } else if (categoria === 'guia') {
        table = 'medical_guides';
        insertData = {
          ...insertData,
          medico: nome_do_medico,
          data_guia: data,
          procedimento: tipo || resumo,
          liberado: liberado,
          status_extraido: detalhes_status
        };
      } else {
        table = 'exams_and_documents';
        insertData = {
          ...insertData,
          tipo_documento: tipo || (categoria === 'hemograma' ? 'Hemograma' : 'Exame'),
          categoria: categoria === 'hemograma' ? 'Laudo' : (categoria === 'laudo_imagem' ? 'Laudo' : 'Outro'),
          data_exame: data,
          medico_responsavel: nome_do_medico
        };
      }

      const { data: insertedDoc, error: dbError } = await supabase
        .from(table)
        .insert(insertData)
        .select()
        .single();

      if (dbError) throw dbError;

      // 3. Salvar Dados Clínicos Especializados (Monitoramento)
      if (categoria === 'hemograma') {
        const { error: bloodError } = await supabase.from('blood_counts').insert([{
          user_id: user.id,
          data_exame: data,
          leucocitos: leucocitos,
          hemoglobina: hemoglobina,
          plaquetas: plaquetas,
          eritrocitos: eritrocitos,
          hematocrito: hematocrito,
          vcm: vcm,
          hcm: hcm,
          chcm: chcm,
          rdw: rdw,
          neutrofilos: neutrofilos,
          eosinofilos: eosinofilos,
          basofilos: basofilos,
          linfocitos: linfocitos,
          monocitos: monocitos,
          ref_min_leucocitos,
          ref_max_leucocitos,
          ref_min_hemoglobina,
          ref_max_hemoglobina,
          ref_min_plaquetas,
          ref_max_plaquetas,
          notas: resumo_alerta || resumo
        }]);
        if (bloodError) console.error("Erro ao salvar automático em blood_counts:", bloodError);

        // Opcional: Manter também no formato genérico para retrocompatibilidade
        const markers = [];
        if (leucocitos) markers.push({ user_id: user.id, exam_id: insertedDoc.id, marker_name: 'Leucócitos', value: leucocitos, unit: 'mm³', measured_at: data });
        if (hemoglobina) markers.push({ user_id: user.id, exam_id: insertedDoc.id, marker_name: 'Hemoglobina', value: hemoglobina, unit: 'g/dL', measured_at: data });
        if (plaquetas) markers.push({ user_id: user.id, exam_id: insertedDoc.id, marker_name: 'Plaquetas', value: plaquetas, unit: 'k/µL', measured_at: data });
        
        if (markers.length > 0) {
          await supabase.from('laboratory_markers').insert(markers);
        }
      }

      // 4. Salvar Métricas de Tumor (se houver)
      if (categoria === 'laudo_imagem' && maior_eixo_tumor_mm) {
        const { error: tumorError } = await supabase.from('tumor_metrics').insert([{
          user_id: user.id,
          data_medicao: data,
          maior_eixo_mm: maior_eixo_tumor_mm,
          localizacao_anatomica: tipo || 'Não especificado',
          notas: resumo_alerta || resumo
        }]);
        if (tumorError) console.error("Erro ao salvar automático em tumor_metrics:", tumorError);
      }

      Alert.alert("Sucesso", "Documento salvo e catalogado com sucesso!");
      setPreviewData(null);
      setPendingFile(null);
      onSuccess?.(); // Recarrega a lista
    } catch (e: any) {
      console.error("Erro ao salvar dados do exame:", e);
      Alert.alert("Erro ao Salvar", e.message);
    } finally {
      setUploading(false);
    }
  };

  return {
    uploading,
    isPicking,
    isPreviewVisible,
    setIsPreviewVisible,
    previewData,
    setPreviewData,
    startGalleryPicker,
    startDocumentPicker,
    uploadFile,
    handleConfirmSave,
    isPickingRef
  };
}
