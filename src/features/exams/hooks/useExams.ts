import { useState, useCallback } from "react";
import { Alert } from "react-native";
import { supabase } from "../../../lib/supabase";
import { UnifiedDocument, DocumentCategory } from "../types";

export function useExams() {
  const [exams, setExams] = useState<UnifiedDocument[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchExams = useCallback(async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Buscar de 4 tabelas diferentes
      const [examsRes, prescriptionsRes, leavesRes, guidesRes] = await Promise.all([
        supabase.from("exams_and_documents").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
        supabase.from("prescriptions").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
        supabase.from("medical_leaves").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
        supabase.from("medical_guides").select("*").eq("user_id", user.id).order("created_at", { ascending: false })
      ]);

      // Unificar dados para exibição seguindo a tipagem UnifiedDocument
      const unifiedDocs: UnifiedDocument[] = [
        ...(examsRes.data || []).map(d => ({ 
          ...d, 
          unified_type: d.categoria?.toLowerCase() === 'hemograma' ? 'hemograma' : 'laudo_imagem' as DocumentCategory, 
          display_title: d.tipo_documento || (d.categoria?.toLowerCase() === 'hemograma' ? 'Hemograma Completo' : 'Laudo de Exame'), 
          display_date: d.data_exame, 
          display_doctor: d.medico_responsavel 
        })),
        ...(prescriptionsRes.data || []).map(d => ({ 
          ...d, 
          unified_type: 'receita' as DocumentCategory, 
          display_title: 'Receita Médica', 
          display_date: d.data_prescricao, 
          display_doctor: d.medico 
        })),
        ...(leavesRes.data || []).map(d => ({ 
          ...d, 
          unified_type: 'atestado' as DocumentCategory, 
          display_title: 'Atestado Médico', 
          display_date: d.data_inicio, 
          display_doctor: d.medico 
        })),
        ...(guidesRes.data || []).map(d => ({ 
          ...d, 
          id: d.id, 
          unified_type: 'guia' as DocumentCategory, 
          display_title: 'Guia Médica UNIMED', 
          display_date: d.data_guia, 
          display_doctor: d.medico, 
          procedimento: d.procedimento || d.conteudo_extraido, 
          liberado: d.liberado 
        }))
      ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      setExams(unifiedDocs);
    } catch (e) {
      console.error("Erro ao carregar exames:", e);
      Alert.alert("Erro", "Não foi possível carregar o histórico de exames.");
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteExam = async (id: string, type: DocumentCategory) => {
    try {
      let table = 'exams_and_documents';
      if (type === 'receita') table = 'prescriptions';
      if (type === 'atestado') table = 'medical_leaves';
      if (type === 'guia') table = 'medical_guides';

      if (table === 'exams_and_documents') {
        // Limpar marcadores de laboratório se for um laudo ou hemograma
        await supabase.from('laboratory_markers').delete().eq('exam_id', id);
        await supabase.from('tumor_metrics').delete().eq('exam_id', id); // Se houver FK
      }
      
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) throw error;

      // Recarregar a lista
      fetchExams();
      return true;
    } catch (e: any) {
      console.error("Erro ao excluir documento:", e);
      Alert.alert("Erro", "Não foi possível excluir o documento.");
      return false;
    }
  };

  return { 
    exams, 
    loading, 
    fetchExams, 
    deleteExam 
  };
}
