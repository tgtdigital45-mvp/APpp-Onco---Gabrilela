import React from 'react';
import { View, ScrollView, TouchableOpacity } from 'react-native';
import { ArrowDownWideNarrow, ArrowUpNarrowWide } from 'lucide-react-native';
import { AppText } from '../../../components/AppText';
import { tokens } from '../../../theme/tokens';
import { DocumentCategory } from '../types';

interface ExamFiltersBarProps {
  selectedCategory: DocumentCategory;
  onSelectCategory: (cat: DocumentCategory) => void;
  selectedType: string;
  onSelectType: (type: string) => void;
  sortOrder: 'asc' | 'desc';
  onToggleSort: () => void;
}

const CATEGORIES: { id: DocumentCategory; label: string }[] = [
  { id: "Todos", label: "Tudo" },
  { id: "laudo_imagem", label: "Laudos" },
  { id: "receita", label: "Receitas" },
  { id: "atestado", label: "Atestados" },
  { id: "guia", label: "Guia Médica" },
  { id: "hemograma", label: "Hemograma" },
];

const DOCUMENT_TYPES = [
  "Todos",
  "Ultrassonografia",
  "Ressonância",
  "Biópsia",
  "Mamografia",
  "Tomografia"
];

export const ExamFiltersBar = ({
  selectedCategory,
  onSelectCategory,
  selectedType,
  onSelectType,
  sortOrder,
  onToggleSort
}: ExamFiltersBarProps) => {
  return (
    <View style={{ paddingHorizontal: 24, paddingVertical: 16 }}>
      {/* Scroll de Categorias Unificadas */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
        {CATEGORIES.map(cat => (
          <TouchableOpacity
            key={cat.id}
            onPress={() => onSelectCategory(cat.id)}
            style={{ 
              paddingHorizontal: 16, 
              paddingVertical: 8, 
              borderRadius: 20, 
              marginRight: 10, 
              backgroundColor: selectedCategory === cat.id ? tokens.colors.primary : tokens.colors.surface,
              borderWidth: 1,
              borderColor: tokens.colors.border,
             ...tokens.shadows.sm
            }}
          >
            <AppText 
              size={10} 
              weight="bold" 
              style={{ color: selectedCategory === cat.id ? "white" : tokens.colors.text.muted }}
            >
              {cat.label}
            </AppText>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Tipo de Exame e Ordenação */}
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1 }}>
          {DOCUMENT_TYPES.map(type => (
            <TouchableOpacity
              key={type}
              onPress={() => onSelectType(type)}
              style={{ 
                marginRight: 16,
                borderBottomWidth: 2,
                paddingBottom: 4,
                borderBottomColor: selectedType === type ? tokens.colors.primary : "transparent"
              }}
            >
              <AppText 
                size={10} 
                weight="bold" 
                color={selectedType === type ? "primary" : "muted"} 
                style={{ textTransform: "uppercase" }}
              >
                {type}
              </AppText>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <TouchableOpacity 
          onPress={onToggleSort}
          style={{ 
            width: 36, 
            height: 36, 
            borderRadius: 10, 
            backgroundColor: tokens.colors.surface, 
            alignItems: "center", 
            justifyContent: "center",
            borderWidth: 1,
            borderColor: tokens.colors.border,
            marginLeft: 10
          }}
        >
          {sortOrder === "desc" ? (
            <ArrowDownWideNarrow size={18} color={tokens.colors.primary} />
          ) : (
            <ArrowUpNarrowWide size={18} color={tokens.colors.primary} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};
