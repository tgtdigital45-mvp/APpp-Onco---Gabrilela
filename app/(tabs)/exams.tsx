import React, { useState, useEffect, useCallback } from "react";
import { 
  View, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator, 
  StyleSheet
} from "react-native";
import { 
  Plus, 
  Calendar as CalendarIcon,
  Trash2,
  Search
} from "lucide-react-native";
import { useLocalSearchParams, useFocusEffect, useRouter } from "expo-router";

// Feature Imports
import { useExams } from "../../src/features/exams/hooks/useExams";
import { useExamFilters } from "../../src/features/exams/hooks/useExamFilters";
import { useExamUpload } from "../../src/features/exams/hooks/useExamUpload";
import { UnifiedDocument } from "../../src/features/exams/types";

// Component Imports
import { ExamCard } from "../../src/features/exams/components/ExamCard";
import { ExamFiltersBar } from "../../src/features/exams/components/ExamFiltersBar";
import { ExamFABMenu } from "../../src/features/exams/components/ExamFABMenu";
import { ExamDetailsModal } from "../../src/features/exams/components/ExamDetailsModal";
import { ExamPreviewModal } from "../../src/features/exams/components/ExamPreviewModal";
import { CalendarFilterModal } from "../../src/features/exams/components/CalendarFilterModal";

// Base UI Imports
import { tokens } from "../../src/theme/tokens";
import { AppText } from "../../src/components/AppText";

export default function ExamsScreen() {
  const router = useRouter();
  const { capturedImageUri, capturedImageMimeType, capturedImageFileName } = useLocalSearchParams();
  
  // 1. Hooks de Lógica de Negócio
  const { exams, loading, fetchExams, deleteExam } = useExams();
  const { 
    selectedType, setSelectedType, 
    selectedCategory, setSelectedCategory, 
    startDate, setStartDate, 
    endDate, setEndDate, 
    markedDates, setMarkedDates, 
    sortOrder, setSortOrder, 
    filteredExams, clearFilters 
  } = useExamFilters(exams);
  
  const {
    uploading, isPicking,
    isPreviewVisible, setIsPreviewVisible,
    previewData, setPreviewData,
    startGalleryPicker, startDocumentPicker,
    uploadFile, handleConfirmSave,
    isPickingRef
  } = useExamUpload(fetchExams);

  // 2. Estados Locais de UI
  const [selectedDoc, setSelectedDoc] = useState<UnifiedDocument | null>(null);
  const [isFABMenuVisible, setIsFABMenuVisible] = useState(false);
  const [isCalendarVisible, setIsCalendarVisible] = useState(false);

  // 3. Efeitos de Sincronização
  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  useEffect(() => {
    if (capturedImageUri) {
      uploadFile(
        capturedImageUri as string, 
        (capturedImageMimeType as string) || 'image/jpeg', 
        (capturedImageFileName as string) || 'camera.jpg'
      );
      // Limpar params para não repetir upload ao recarregar
      router.setParams({ capturedImageUri: undefined });
    }
  }, [capturedImageUri]);

  // Lock UI recovery on focus
  useFocusEffect(
    useCallback(() => {
      isPickingRef.current = false;
    }, [])
  );

  // 4. Handlers de UI
  const onDayPress = (day: any) => {
    const date = day.dateString;
    if (!startDate || (startDate && endDate)) {
      setStartDate(date);
      setEndDate(null);
      setMarkedDates({
        [date]: { startingDay: true, selected: true, color: tokens.colors.primary, textColor: 'white' }
      });
    } else {
      if (date === startDate) {
        setStartDate(null);
        setMarkedDates({});
        return;
      }
      const start = date < startDate ? date : startDate;
      const end = date < startDate ? startDate : date;
      setStartDate(start);
      setEndDate(end);
      
      // Gerar range visual para o calendário
      const range = getDatesInRange(start, end);
      const newMarkedDates: any = {};
      range.forEach((d, index) => {
        newMarkedDates[d] = {
          selected: true,
          color: tokens.colors.primary,
          textColor: 'white',
          startingDay: index === 0,
          endingDay: index === range.length - 1
        };
      });
      setMarkedDates(newMarkedDates);
    }
  };

  const getDatesInRange = (startStr: string, endStr: string) => {
    const dates = [];
    const start = new Date(startStr + 'T00:00:00');
    const end = new Date(endStr + 'T00:00:00');
    let curr = new Date(start);
    while (curr <= end) {
      dates.push(curr.toISOString().split('T')[0]);
      curr.setDate(curr.getDate() + 1);
    }
    return dates;
  };

  return (
    <View style={{ flex: 1, backgroundColor: tokens.colors.background }}>
      {/* Header Premium */}
      <View style={{ paddingHorizontal: 24, paddingTop: 64, paddingBottom: 24, backgroundColor: tokens.colors.surface }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <View>
            <AppText variant="title" weight="bold">Meus Exames</AppText>
            <AppText variant="body" color="muted" style={{ marginTop: 4 }}>Saúde organizada com IA</AppText>
          </View>
          <TouchableOpacity 
            onPress={() => !uploading && setIsFABMenuVisible(true)}
            style={styles.plusButton}
          >
            {uploading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Plus size={24} color="white" />
            )}
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <TouchableOpacity 
            onPress={() => setIsCalendarVisible(true)}
            activeOpacity={0.7}
            style={styles.filterBar}
          >
            <CalendarIcon size={18} color={tokens.colors.primary} style={{ marginRight: 12 }} />
            <AppText style={{ flex: 1, fontSize: 13, color: startDate ? tokens.colors.text.primary : tokens.colors.text.muted }}>
              {startDate && endDate 
                ? `${startDate.split('-').reverse().join('/')} a ${endDate.split('-').reverse().join('/')}`
                : startDate 
                ? `Exames em ${startDate.split('-').reverse().join('/')}`
                : "Filtrar por período..."}
            </AppText>
          </TouchableOpacity>

          {startDate && (
            <TouchableOpacity onPress={clearFilters} style={styles.clearFilterButton}>
              <Trash2 size={20} color={tokens.colors.status.error} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <ExamFiltersBar 
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          selectedType={selectedType}
          onSelectType={setSelectedType}
          sortOrder={sortOrder}
          onToggleSort={() => setSortOrder(prev => prev === "desc" ? "asc" : "desc")}
        />

        <View style={{ padding: 24, paddingBottom: 100 }}>
          {loading ? (
             <ActivityIndicator color={tokens.colors.primary} style={{ marginTop: 40 }} />
          ) : filteredExams.length > 0 ? (
            filteredExams.map((doc) => (
              <ExamCard 
                key={doc.id} 
                doc={doc} 
                onPress={setSelectedDoc} 
              />
            ))
          ) : (
            <View style={{ padding: 40, alignItems: "center" }}>
               <Search size={48} color={tokens.colors.text.muted} opacity={0.2} />
               <AppText variant="label" style={{ marginTop: 16 }}>Nenhum documento encontrado.</AppText>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Modais Extraídos */}
      <ExamDetailsModal 
        visible={!!selectedDoc}
        doc={selectedDoc}
        onClose={() => setSelectedDoc(null)}
        onDelete={async (id, type) => {
          const success = await deleteExam(id, type);
          if (success) setSelectedDoc(null);
        }}
      />

      <ExamFABMenu 
        visible={isFABMenuVisible}
        onClose={() => setIsFABMenuVisible(false)}
        onPickCamera={() => { setIsFABMenuVisible(false); router.push({ pathname: "/camera", params: { origin: "exams" } }); }}
        onPickGallery={() => { setIsFABMenuVisible(false); startGalleryPicker(); }}
        onPickDocument={() => { setIsFABMenuVisible(false); startDocumentPicker(); }}
        isPicking={isPicking}
        uploading={uploading}
      />

      <ExamPreviewModal 
        visible={isPreviewVisible}
        data={previewData}
        onClose={() => setIsPreviewVisible(false)}
        onSave={handleConfirmSave}
        onUpdateData={setPreviewData}
        uploading={uploading}
      />

      <CalendarFilterModal 
        visible={isCalendarVisible}
        markedDates={markedDates}
        onDayPress={onDayPress}
        onClose={() => setIsCalendarVisible(false)}
        onApply={() => setIsCalendarVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  plusButton: { 
    width: 48, 
    height: 48, 
    borderRadius: 24, 
    backgroundColor: tokens.colors.primary, 
    alignItems: "center", 
    justifyContent: "center",
    ...tokens.shadows.md
  },
  filterBar: { 
    flex: 1,
    flexDirection: "row", 
    alignItems: "center", 
    backgroundColor: tokens.colors.background, 
    borderRadius: 16, 
    paddingHorizontal: 16, 
    paddingVertical: 14, 
    borderWidth: 1, 
    borderColor: tokens.colors.border,
    ...tokens.shadows.sm
  },
  clearFilterButton: { 
    width: 48, 
    height: 48, 
    borderRadius: 12, 
    backgroundColor: tokens.colors.surface, 
    alignItems: "center", 
    justifyContent: "center",
    borderWidth: 1,
    borderColor: tokens.colors.border
  }
});
