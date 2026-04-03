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

  // Novos campos Oncológicos (Hemograma Completo)
  leucocitos?: number;
  hemoglobina?: number;
  plaquetas?: number;
  
  // Série Vermelha
  eritrocitos?: number;
  hematocrito?: number;
  vcm?: number;
  hcm?: number;
  chcm?: number;
  rdw?: number;

  // Série Branca (Diferencial)
  neutrofilos?: number;
  eosinofilos?: number;
  basofilos?: number;
  linfocitos?: number;
  monocitos?: number;

  // Referências (Min/Max extraídos)
  ref_min_leucocitos?: number; ref_max_leucocitos?: number;
  ref_min_hemoglobina?: number; ref_max_hemoglobina?: number;
  ref_min_plaquetas?: number; ref_max_plaquetas?: number;
  ref_min_eritrocitos?: number; ref_max_eritrocitos?: number;
  ref_min_neutrofilos?: number; ref_max_neutrofilos?: number;
  ref_min_linfocitos?: number; ref_max_linfocitos?: number;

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

  // Dados Clínicos Numéricos (Hemograma Expandido)
  leucocitos?: number;
  hemoglobina?: number;
  plaquetas?: number;
  eritrocitos?: number;
  hematocrito?: number;
  vcm?: number;
  hcm?: number;
  chcm?: number;
  rdw?: number;
  neutrofilos?: number;
  eosinofilos?: number;
  basofilos?: number;
  linfocitos?: number;
  monocitos?: number;

  // Referências
  ref_min_leucocitos?: number; ref_max_leucocitos?: number;
  ref_min_hemoglobina?: number; ref_max_hemoglobina?: number;
  ref_min_plaquetas?: number; ref_max_plaquetas?: number;
  
  maior_eixo_tumor_mm?: number;
  resumo_alerta?: string;
}

export interface PendingFile {
  uri: string;
  mimeType: string;
  fileName: string;
}
