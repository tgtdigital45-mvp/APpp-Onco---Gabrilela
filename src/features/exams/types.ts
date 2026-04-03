export type DocumentCategory = 'hemograma' | 'laudo_imagem' | 'receita' | 'atestado' | 'guia' | 'outro' | 'Todos';

export interface UnifiedDocument {
  id: string;
  user_id: string;
  created_at: string;
  url_documento?: string;
  conteudo_extraido?: string;
  
  // Campos normalizados para exibição
  unified_type: DocumentCategory;
  display_title: string;
  display_date: string;
  display_doctor?: string;
  
  // Campos específicos (originais)
  tipo_documento?: string;
  medico_responsavel?: string;
  data_exame?: string;
  medico?: string;
  data_prescricao?: string;
  data_inicio?: string;
  quantidade_dias?: number;
  data_guia?: string;
  procedimento?: string;
  liberado?: boolean;
  status_extraido?: string;

  // Novos campos Oncológicos
  leucocitos?: number;
  hemoglobina?: number;
  plaquetas?: number;
  maior_eixo_tumor_mm?: number;
  resumo_alerta?: string;
}

export interface AIAnalysisResponse {
  categoria: DocumentCategory;
  tipo: string;
  data: string;
  nome_do_medico: string;
  quantidade_de_dias?: string;
  resumo: string;
  liberado?: boolean;
  detalhes_status?: string;

  // Dados Clínicos Numéricos
  leucocitos?: number;
  hemoglobina?: number;
  plaquetas?: number;
  maior_eixo_tumor_mm?: number;
  resumo_alerta?: string;
}

export interface PendingFile {
  uri: string;
  mimeType: string;
  fileName: string;
}
