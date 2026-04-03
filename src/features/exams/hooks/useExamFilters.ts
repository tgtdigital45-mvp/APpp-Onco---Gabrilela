import { useState, useMemo } from "react";
import { UnifiedDocument, DocumentCategory } from "../types";

export function useExamFilters(exams: UnifiedDocument[]) {
  const [selectedType, setSelectedType] = useState("Todos");
  const [selectedCategory, setSelectedCategory] = useState<DocumentCategory>("Todos");
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [markedDates, setMarkedDates] = useState<any>({});
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");

  const filteredExams = useMemo(() => {
    return exams.filter(ex => {
      // Filtro por termo (Tipo de Documento)
      const matchType = selectedType === "Todos" || 
        ex.display_title?.toLowerCase().includes(selectedType.toLowerCase());
      
      // Filtro por Categoria Unificada (Laudo, Receita, etc.)
      const matchCat = selectedCategory === "Todos" || ex.unified_type === selectedCategory;
      
      // Filtro por período de datas (calendário)
      const cleanExamDate = ex.display_date?.split('T')[0];
      let matchDate = true;
      if (startDate && !endDate) {
        matchDate = cleanExamDate === startDate;
      } else if (startDate && endDate) {
        matchDate = cleanExamDate >= startDate && cleanExamDate <= endDate;
      }
      
      return matchType && matchCat && matchDate;
    }).sort((a, b) => {
      const dateA = a.display_date ? new Date(a.display_date).getTime() : 0;
      const dateB = b.display_date ? new Date(b.display_date).getTime() : 0;
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });
  }, [exams, selectedType, selectedCategory, startDate, endDate, sortOrder]);

  const clearFilters = () => {
    setStartDate(null);
    setEndDate(null);
    setMarkedDates({});
    setSelectedType("Todos");
    setSelectedCategory("Todos");
  };

  return {
    selectedType,
    setSelectedType,
    selectedCategory,
    setSelectedCategory,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    markedDates,
    setMarkedDates,
    sortOrder,
    setSortOrder,
    filteredExams,
    clearFilters
  };
}
