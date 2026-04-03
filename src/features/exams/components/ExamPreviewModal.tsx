import React from 'react';
import { View, Modal, ScrollView, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { AppText } from '../../../components/AppText';
import { AppButton } from '../../../components/AppButton';
import { tokens } from '../../../theme/tokens';
import { AIAnalysisResponse, DocumentCategory } from '../types';

interface ExamPreviewModalProps {
  visible: boolean;
  data: AIAnalysisResponse | null;
  onClose: () => void;
  onSave: () => void;
  onUpdateData: (data: AIAnalysisResponse) => void;
  uploading: boolean;
}

const CATEGORIES: { id: DocumentCategory; label: string }[] = [
  { id: "hemograma", label: "Hemograma" },
  { id: "laudo_imagem", label: "Laudo de Imagem" },
  { id: "receita", label: "Receita" },
  { id: "atestado", label: "Atestado" },
  { id: "guia", label: "Guia Médica" },
  { id: "outro", label: "Outro" },
];

export const ExamPreviewModal = ({
  visible,
  data,
  onClose,
  onSave,
  onUpdateData,
  uploading
}: ExamPreviewModalProps) => {
  if (!data) return null;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" }}>
        <View style={{ backgroundColor: tokens.colors.background, borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, height: "90%" }}>
          <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: tokens.colors.border, alignSelf: "center", marginBottom: 24 }} />
          
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <AppText variant="subtitle" weight="bold">Conferir Documento</AppText>
            <TouchableOpacity onPress={onClose} disabled={uploading}>
              <AppText color="muted">Cancelar</AppText>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
            <View style={{ gap: 20 }}>
              <View>
                <AppText variant="caption" weight="bold" style={{ marginBottom: 8, color: tokens.colors.primary }}>CATEGORIA DETECTADA</AppText>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                  {CATEGORIES.map(cat => (
                    <TouchableOpacity 
                      key={cat.id}
                      onPress={() => onUpdateData({...data, categoria: cat.id})}
                      style={{ 
                        paddingHorizontal: 16, 
                        paddingVertical: 10, 
                        borderRadius: 14, 
                        backgroundColor: data.categoria === cat.id ? tokens.colors.primary : tokens.colors.surface,
                        borderWidth: 1,
                        borderColor: tokens.colors.border,
                        ...tokens.shadows.sm
                      }}
                    >
                      <AppText size={12} weight="bold" style={{ color: data.categoria === cat.id ? "white" : tokens.colors.text.muted }}>{cat.label}</AppText>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View>
                <AppText variant="caption" weight="bold" style={{ marginBottom: 8 }}>MÉDICO RESPONSÁVEL</AppText>
                <TextInput 
                  style={styles.input}
                  value={data.nome_do_medico}
                  onChangeText={(t) => onUpdateData({...data, nome_do_medico: t})}
                  placeholder="Ex: Dr. João Silva"
                  placeholderTextColor={tokens.colors.text.muted}
                />
              </View>

              <View style={{ flexDirection: "row", gap: 16 }}>
                <View style={{ flex: 1 }}>
                  <AppText variant="caption" weight="bold" style={{ marginBottom: 8 }}>DATA DO DOCUMENTO</AppText>
                  <TextInput 
                    style={styles.input}
                    value={data.data}
                    onChangeText={(t) => onUpdateData({...data, data: t})}
                    placeholder="AAAA-MM-DD"
                    placeholderTextColor={tokens.colors.text.muted}
                  />
                </View>
                {data.categoria === 'atestado' && (
                  <View style={{ flex: 1 }}>
                    <AppText variant="caption" weight="bold" style={{ marginBottom: 8 }}>QTD. DIAS</AppText>
                    <TextInput 
                      style={styles.input}
                      value={String(data.quantidade_de_dias || '')}
                      onChangeText={(t) => onUpdateData({...data, quantidade_de_dias: t})}
                      keyboardType="numeric"
                      placeholder="Ex: 5"
                      placeholderTextColor={tokens.colors.text.muted}
                    />
                  </View>
                )}
              </View>

              <View>
                <AppText variant="caption" weight="bold" style={{ marginBottom: 8 }}>{data.categoria === 'guia' ? 'PROCEDIMENTO' : 'NOME/TIPO DO DOCUMENTO'}</AppText>
                <TextInput 
                  style={styles.input}
                  value={data.tipo}
                  onChangeText={(t) => onUpdateData({...data, tipo: t})}
                  placeholder="Ex: Hemograma, Ressonância..."
                  placeholderTextColor={tokens.colors.text.muted}
                />
              </View>

              {data.categoria === 'guia' && (
                <View style={{ 
                  backgroundColor: data.liberado ? tokens.colors.status.success + '20' : tokens.colors.status.warning + '20', 
                  padding: 16, 
                  borderRadius: 18, 
                  borderWidth: 1, 
                  borderColor: data.liberado ? tokens.colors.status.success : tokens.colors.status.warning 
                }}>
                  <TouchableOpacity 
                    onPress={() => onUpdateData({...data, liberado: !data.liberado})}
                    style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}
                  >
                    <View style={{ 
                      width: 24, 
                      height: 24, 
                      borderRadius: 12, 
                      backgroundColor: data.liberado ? tokens.colors.status.success : tokens.colors.status.warning,
                      alignItems: "center", 
                      justifyContent: "center" 
                    }}>
                      <AppText weight="bold" style={{ color: "white", fontSize: 10 }}>{data.liberado ? "✓" : "!"}</AppText>
                    </View>
                    <AppText weight="bold" style={{ marginLeft: 12, color: data.liberado ? tokens.colors.status.success : tokens.colors.status.warning }}>
                      {data.liberado ? "Guia Liberada / Autorizada" : "Liberação não detectada"}
                    </AppText>
                  </TouchableOpacity>
                  <TextInput 
                    style={[styles.input, { backgroundColor: 'transparent', borderWidth: 0, padding: 0 }]}
                    value={data.detalhes_status}
                    onChangeText={(t) => onUpdateData({...data, detalhes_status: t})}
                    placeholder="Status da guia..."
                    multiline
                  />
                </View>
              )}

              {data.categoria === 'hemograma' && (
                <View style={{ gap: 12, backgroundColor: tokens.colors.surface, padding: 16, borderRadius: 20 }}>
                  <AppText weight="bold" color="primary">DADOS DO HEMOGRAMA</AppText>
                  <View style={{ flexDirection: "row", gap: 12 }}>
                    <View style={{ flex: 1 }}>
                      <AppText variant="caption">Leucócitos</AppText>
                      <TextInput 
                        style={styles.inputSmall}
                        value={String(data.leucocitos ?? '')}
                        onChangeText={(t) => onUpdateData({...data, leucocitos: parseFloat(t) || 0})}
                        keyboardType="numeric"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <AppText variant="caption">Hemoglobina</AppText>
                      <TextInput 
                        style={styles.inputSmall}
                        value={String(data.hemoglobina ?? '')}
                        onChangeText={(t) => onUpdateData({...data, hemoglobina: parseFloat(t) || 0})}
                        keyboardType="numeric"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <AppText variant="caption">Plaquetas</AppText>
                      <TextInput 
                        style={styles.inputSmall}
                        value={String(data.plaquetas ?? '')}
                        onChangeText={(t) => onUpdateData({...data, plaquetas: parseFloat(t) || 0})}
                        keyboardType="numeric"
                      />
                    </View>
                  </View>
                </View>
              )}

              {data.categoria === 'laudo_imagem' && (
                <View style={{ backgroundColor: tokens.colors.surface, padding: 16, borderRadius: 20 }}>
                  <AppText weight="bold" color="primary" style={{ marginBottom: 12 }}>MÉTRICAS DO TUMOR</AppText>
                  <AppText variant="caption">Maior Eixo (mm)</AppText>
                  <TextInput 
                    style={styles.input}
                    value={String(data.maior_eixo_tumor_mm ?? '')}
                    onChangeText={(t) => onUpdateData({...data, maior_eixo_tumor_mm: parseFloat(t) || 0})}
                    keyboardType="numeric"
                    placeholder="Ex: 25"
                  />
                </View>
              )}

              <View>
                <AppText variant="caption" weight="bold" style={{ marginBottom: 8 }}>RESUMO DO ESPECIALISTA (IA)</AppText>
                <TextInput 
                  style={[styles.input, { height: 100, textAlignVertical: "top" }]}
                  value={data.resumo_alerta || data.resumo}
                  onChangeText={(t) => onUpdateData({...data, resumo_alerta: t})}
                  multiline
                  placeholder="Resumo amigável dos achados..."
                />
              </View>

              <AppButton 
                title={uploading ? "Salvando..." : "Confirmar e Salvar"}
                onPress={onSave}
                loading={uploading}
                style={{ marginTop: 24, marginBottom: 40 }}
              />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  input: {
    backgroundColor: tokens.colors.surface,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    fontSize: 15,
    color: tokens.colors.text.primary,
  },
  inputSmall: {
    backgroundColor: tokens.colors.background,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    fontSize: 14,
    color: tokens.colors.text.primary,
    marginTop: 4
  }
});
