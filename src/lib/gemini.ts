import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import { AIAnalysisResponse, DocumentCategory } from "../features/exams/types";

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || "";

// Inicializa a API
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

/**
 * Analisa um documento médico (PDF ou Imagem) usando Google Gemini 2.0.
 */
export async function extrairDadosDoExamePDF(
  base64Data: string, 
  mimeType: string
): Promise<AIAnalysisResponse> {
  if (!GEMINI_API_KEY) {
    throw new Error("Gemini API Key não encontrada nas variáveis de ambiente.");
  }

  // O modelo Flash 2.0 é excelente para extração rápida e suporte a multimodais
  const model = genAI.getGenerativeModel({
    model: "gemini-3-flash-preview",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: SchemaType.OBJECT,
        properties: {
          categoria: { 
            type: SchemaType.STRING, 
            enum: ['hemograma', 'laudo_imagem', 'receita', 'atestado', 'guia', 'outro'],
            description: "Classifique o tipo de documento.",
            format: "enum"
          },
          data: { type: SchemaType.STRING, description: "Data do exame no formato YYYY-MM-DD." },
          nome_do_medico: { type: SchemaType.STRING },
          tipo: { type: SchemaType.STRING, description: "O que é o documento. Ex: Ultrassom, Hemograma Completo." },
          resumo: { type: SchemaType.STRING, description: "Resumo clínico curto." },
          
          // Dados Clínicos Numéricos (Oncologia)
          leucocitos: { type: SchemaType.NUMBER, description: "Valor total de leucócitos (ex: se no papel estiver 4.500, retorne o número 4500). Nunca retorne unidades ou pontos de milhar como string." },
          hemoglobina: { type: SchemaType.NUMBER, description: "Valor da hemoglobina (ex: se estiver 12,5 g/dL, retorne o número 12.5). Use ponto para decimal." },
          plaquetas: { type: SchemaType.NUMBER, description: "Contagem de plaquetas (ex: se estiver 150.000, retorne o número 150000)." },
          maior_eixo_tumor_mm: { type: SchemaType.NUMBER, description: "A maior medida do nódulo/tumor em milímetros. Converta CM para MM se necessário (multiplique por 10)." },
          
          // Resumo de Alerta
          resumo_alerta: { type: SchemaType.STRING, description: "Um resumo amigável e acolhedor em Português-BR para o paciente sobre estes resultados específicos." },

          // Campos Legados/Compatibilidade
          quantidade_de_dias: { type: SchemaType.STRING, description: "Apenas para atestados: quantidade de dias de afastamento." },
          liberado: { type: SchemaType.BOOLEAN, description: "Apenas para guias: indica se o procedimento foi autorizado/liberado." },
          detalhes_status: { type: SchemaType.STRING, description: "Detalhes sobre a liberação da guia." }
        },
        required: ['categoria', 'data', 'tipo']
      }
    }
  });

  const prompt = `Você é um assistente médico oncológico expert e acolhedor (Paciente: Maria).
Analise o documento anexado (PDF ou Imagem). 
Sua missão é extrair dados para alimentar os gráficos de monitoramento da paciente.

REGRAS CRÍTICAS DE EXTRAÇÃO:
- CATEGORIA: Use 'hemograma' para exames de sangue, 'laudo_imagem' para ressonância/tomografia/ultrassom, 'receita' para medicamentos, 'atestado' para afastamentos.
- VALORES NUMÉRICOS: Retorne apenas NÚMEROS nos campos leucocitos, hemoglobina, plaquetas e maior_eixo_tumor_mm. Nunca inclua textos como "mm³", "g/dL" ou separadores de milhar dentro do valor.
- DATA: Retorne no formato YYYY-MM-DD.
- SE NÃO ENCONTRAR: Retorne null para os campos numéricos que não existirem no documento.`;

  try {
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Data,
          mimeType: mimeType
        }
      }
    ]);

    const response = result.response;
    const text = response.text();
    const parsed = JSON.parse(text) as AIAnalysisResponse;

    console.log("Gemini Extraction Success:", parsed);
    return parsed;
  } catch (error) {
    console.error("Erro na extração Gemini:", error);
    throw error;
  }
}
