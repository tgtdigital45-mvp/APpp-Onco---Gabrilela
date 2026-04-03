import React from 'react';
import { View, Modal, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { User, Trash2 } from 'lucide-react-native';
import { AppText } from '../../../components/AppText';
import { AppCard } from '../../../components/AppCard';
import { AppButton } from '../../../components/AppButton';
import { tokens } from '../../../theme/tokens';
import { UnifiedDocument } from '../types';

interface ExamDetailsModalProps {
  visible: boolean;
  doc: UnifiedDocument | null;
  onClose: () => void;
  onDelete: (id: string, type: any) => void;
}

export const ExamDetailsModal = ({
  visible,
  doc,
  onClose,
  onDelete
}: ExamDetailsModalProps) => {
  if (!doc) return null;

  return (
    <Modal visible={visible} transparent animationType="slide">
       <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" }}>
          <View style={{ 
            backgroundColor: tokens.colors.background, 
            borderTopLeftRadius: 32, 
            borderTopRightRadius: 32, 
            padding: 24, 
            height: "85%" 
          }}>
             <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: tokens.colors.border, alignSelf: "center", marginBottom: 24 }} />
             
             <ScrollView showsVerticalScrollIndicator={false}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
                   <View style={{ flex: 1 }}>
                      <AppText variant="subtitle" weight="bold">{doc.display_title}</AppText>
                      <AppText variant="caption" style={{ marginTop: 4 }}>
                        Registrado em {doc.display_date ? new Date(doc.display_date).toLocaleDateString('pt-BR') : '---'}
                      </AppText>
                   </View>
                   <TouchableOpacity onPress={onClose} style={{ padding: 8 }}>
                      <AppText variant="label" color="primary">Fechar</AppText>
                   </TouchableOpacity>
                </View>

                <AppCard glass padding={20} style={{ marginBottom: 24, backgroundColor: tokens.colors.primaryLight }}>
                   <AppText size={10} weight="bold" color="primary" style={{ textTransform: "uppercase", marginBottom: 8 }}>Análise Inteligente</AppText>
                   <AppText size={14} color="primaryDark" style={{ lineHeight: 20 }}>
                      {doc.conteudo_extraido || "A inteligência artificial está finalizando a leitura deste documento para você."}
                   </AppText>
                </AppCard>

                {(doc.leucocitos || doc.hemoglobina || doc.plaquetas) && (
                   <View style={{ marginBottom: 24 }}>
                      <AppText variant="caption" weight="bold" style={{ marginBottom: 12, color: tokens.colors.primary }}>INDICADORES LABORATORIAIS</AppText>
                      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
                         {doc.leucocitos && (
                            <AppCard padding={12} style={{ flex: 1, alignItems: "center" }}>
                               <AppText size={10} color="muted" style={{ textAlign: "center" }}>Leucócitos</AppText>
                               <AppText weight="bold" size={14}>{doc.leucocitos}</AppText>
                               <AppText size={10} color="muted">mm³</AppText>
                            </AppCard>
                         )}
                         {doc.hemoglobina && (
                            <AppCard padding={12} style={{ flex: 1, alignItems: "center" }}>
                               <AppText size={10} color="muted" style={{ textAlign: "center" }}>Hemoglobina</AppText>
                               <AppText weight="bold" size={14}>{doc.hemoglobina}</AppText>
                               <AppText size={10} color="muted">g/dL</AppText>
                            </AppCard>
                         )}
                         {doc.plaquetas && (
                            <AppCard padding={12} style={{ flex: 1, alignItems: "center" }}>
                               <AppText size={10} color="muted" style={{ textAlign: "center" }}>Plaquetas</AppText>
                               <AppText weight="bold" size={14}>{doc.plaquetas}</AppText>
                               <AppText size={10} color="muted">k/µL</AppText>
                            </AppCard>
                         )}
                      </View>
                   </View>
                )}

                {doc.maior_eixo_tumor_mm && (
                   <View style={{ marginBottom: 24, padding: 16, backgroundColor: tokens.colors.surface, borderRadius: 20, borderWidth: 1, borderColor: tokens.colors.border }}>
                      <AppText variant="caption" weight="bold" style={{ marginBottom: 8, color: tokens.colors.primary }}>MÉTRICAS DO TUMOR</AppText>
                      <View style={{ flexDirection: "row", alignItems: "center" }}>
                         <AppText weight="bold" size={24} color="primary">{doc.maior_eixo_tumor_mm}</AppText>
                         <AppText weight="medium" style={{ marginLeft: 8 }}>mm (Maior Eixo)</AppText>
                      </View>
                   </View>
                )}

                {doc.unified_type === 'guia' && (
                  <View style={{ 
                    backgroundColor: doc.liberado ? tokens.colors.status.success + '20' : tokens.colors.status.warning + '20', 
                    padding: 16, 
                    borderRadius: 20, 
                    marginBottom: 24,
                    borderWidth: 1,
                    borderColor: doc.liberado ? tokens.colors.status.success : tokens.colors.status.warning
                  }}>
                    <AppText weight="bold" style={{ color: doc.liberado ? tokens.colors.status.success : tokens.colors.status.warning, marginBottom: 4 }}>
                      {doc.liberado ? "✓ GUIA AUTORIZADA" : "! AGUARDANDO LIBERAÇÃO"}
                    </AppText>
                    {doc.procedimento && <AppText size={13} weight="medium">{doc.procedimento}</AppText>}
                  </View>
                )}

                {doc.display_doctor && (
                   <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 24 }}>
                      <View style={{ 
                        width: 38, 
                        height: 38, 
                        borderRadius: 12, 
                        backgroundColor: tokens.colors.surface, 
                        alignItems: "center", 
                        justifyContent: "center", 
                        marginRight: 12 
                      }}>
                         <User size={20} color={tokens.colors.primary} />
                      </View>
                      <View>
                         <AppText variant="caption" weight="bold">Médico Responsável</AppText>
                         <AppText weight="medium">{doc.display_doctor}</AppText>
                      </View>
                   </View>
                )}

                <AppButton 
                  title="Ver Arquivo Original"
                  style={{ marginBottom: 12 }}
                  onPress={() => doc.url_documento && Linking.openURL(doc.url_documento)}
                />
                
                <TouchableOpacity 
                   onPress={() => onDelete(doc.id, doc.unified_type)}
                   style={{ padding: 16, alignItems: "center", flexDirection: "row", justifyContent: "center" }}
                >
                   <Trash2 size={16} color={tokens.colors.status.error} />
                   <AppText size={12} weight="bold" style={{ color: tokens.colors.status.error, marginLeft: 8 }}>EXCLUIR REGISTRO</AppText>
                </TouchableOpacity>
             </ScrollView>
          </View>
       </View>
    </Modal>
  );
};
