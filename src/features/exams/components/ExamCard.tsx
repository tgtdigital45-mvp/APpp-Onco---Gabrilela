import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { FileText, Clock, ChevronRight, Activity, FileCheck, ClipboardList, Scissors } from 'lucide-react-native';
import { AppCard } from '../../../components/AppCard';
import { AppText } from '../../../components/AppText';
import { tokens } from '../../../theme/tokens';
import { UnifiedDocument } from '../types';

interface ExamCardProps {
  doc: UnifiedDocument;
  onPress: (doc: UnifiedDocument) => void;
}

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'hemograma': return <Activity size={24} color={tokens.colors.primary} />;
    case 'laudo_imagem': return <FileText size={24} color={tokens.colors.primary} />;
    case 'receita': return <ClipboardList size={24} color={tokens.colors.primary} />;
    case 'atestado': return <FileCheck size={24} color={tokens.colors.primary} />;
    case 'guia': return <Scissors size={24} color={tokens.colors.primary} />;
    default: return <FileText size={24} color={tokens.colors.primary} />;
  }
};

const getCategoryLabel = (category: string) => {
  switch (category) {
    case 'hemograma': return 'Hemograma';
    case 'laudo_imagem': return 'Laudo de Imagem';
    case 'receita': return 'Receita';
    case 'atestado': return 'Atestado';
    case 'guia': return 'Guia Médica';
    default: return category.charAt(0).toUpperCase() + category.slice(1);
  }
};

export const ExamCard = ({ doc, onPress }: ExamCardProps) => {
  const dateStr = doc.display_date ? new Date(doc.display_date).toLocaleDateString('pt-BR') : 'Sem data';

  return (
    <AppCard variant="elevated" padding={0} style={{ marginBottom: 16 }}>
      <TouchableOpacity onPress={() => onPress(doc)} style={{ padding: 20 }}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <View style={{ 
            width: 52, 
            height: 52, 
            borderRadius: 14, 
            backgroundColor: tokens.colors.primaryLight || tokens.colors.primary + '20', 
            alignItems: "center", 
            justifyContent: "center" 
          }}>
            {getCategoryIcon(doc.unified_type || '')}
          </View>
          <View style={{ marginLeft: 16, flex: 1 }}>
            <AppText weight="bold" size={16} numberOfLines={1}>
              {doc.display_title || getCategoryLabel(doc.unified_type || '')}
            </AppText>
            <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
              <Clock size={12} color={tokens.colors.text.muted} />
              <AppText variant="caption" style={{ marginLeft: 4 }}>
                {dateStr}
              </AppText>
              {doc.unified_type && (
                <>
                  <AppText variant="caption"> • </AppText>
                  <AppText variant="caption" weight="bold" color="primary">
                    {getCategoryLabel(doc.unified_type)}
                  </AppText>
                </>
              )}
            </View>
          </View>
          <ChevronRight size={20} color={tokens.colors.text.muted} opacity={0.3} />
        </View>
      </TouchableOpacity>
    </AppCard>
  );
};
