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
          
          // Dados Clínicos Numéricos (Hemograma Completo)
          leucocitos: { type: SchemaType.NUMBER, description: "Valor total de leucócitos (ex: se no papel estiver 4.500, retorne o número 4500)." },
          hemoglobina: { type: SchemaType.NUMBER, description: "Valor da hemoglobina (ex: se estiver 12,5 g/dL, retorne o número 12.5)." },
          plaquetas: { type: SchemaType.NUMBER, description: "Contagem de plaquetas (ex: se estiver 150.000, retorne o número 150000)." },
          
          // Série Vermelha
          eritrocitos: { type: SchemaType.NUMBER },
          hematocrito: { type: SchemaType.NUMBER },
          vcm: { type: SchemaType.NUMBER },
          hcm: { type: SchemaType.NUMBER },
          chcm: { type: SchemaType.NUMBER },
          rdw: { type: SchemaType.NUMBER },

          // Série Branca (Diferencial)
          neutrofilos: { type: SchemaType.NUMBER },
          eosinofilos: { type: SchemaType.NUMBER },
          basofilos: { type: SchemaType.NUMBER },
          linfocitos: { type: SchemaType.NUMBER },
          monocitos: { type: SchemaType.NUMBER },

          // Intervalos de Referência (Extração Especializada)
          ref_min_leucocitos: { type: SchemaType.NUMBER },
          ref_max_leucocitos: { type: SchemaType.NUMBER },
          ref_min_hemoglobina: { type: SchemaType.NUMBER },
          ref_max_hemoglobina: { type: SchemaType.NUMBER },
          ref_min_plaquetas: { type: SchemaType.NUMBER },
          ref_max_plaquetas: { type: SchemaType.NUMBER },
          
          maior_eixo_tumor_mm: { type: SchemaType.NUMBER, description: "A maior medida do nódulo/tumor em milímetros. Converta CM para MM se necessário (multiplique por 10)." },
          
          // Resumo de Alerta
          resumo_alerta: { 
            type: SchemaType.STRING, 
            description: "Um resumo amigável e acolhedor em Português-BR focado APENAS nos resultados. Compare os valores com as referências e indique se estão normais, baixos ou altos de forma simples." 
          },

          // Campos Legados/Compatibilidade
          quantidade_de_dias: { type: SchemaType.STRING, description: "Apenas para atestados." },
          liberado: { type: SchemaType.BOOLEAN },
          detalhes_status: { type: SchemaType.STRING }
        },
        required: ['categoria', 'data', 'tipo']
      }
    }
  });

  const prompt = `Você é um assistente médico oncológico expert e acolhedor.
Analise o documento anexado (PDF ou Imagem). 
Sua missão é extrair dados para alimentar os gráficos de monitoramento da saúde.

REGRAS CRÍTICAS DE TEXTO (RESUMO):
1. NUNCA mencione o nome do paciente (ex: não diga "Olá Maria").
2. NUNCA mencione o nome do médico no texto do resumo ou o que ele fará (ex: não diga "o Dr. Fulano vai definir"). O nome do médico deve ir apenas para o campo 'nome_do_medico'.
3. FOQUE nos achados do exame de forma simples.
4. MANTENHA uma frase de apoio no final (ex: "Estamos aqui para te apoiar em cada etapa").

REGRAS CRÍTICAS DE EXTRAÇÃO TÉCNICA:
- CATEGORIA: Use 'hemograma' para exames de sangue completo.
- VALORES NUMÉRICOS: Retorne apenas NÚMEROS (sem unidades ou pontos de milhar).
- INTERVALO DE REFERÊNCIA: Localize o intervalo de referência informado pelo laboratório para Leucócitos, Hemoglobina e Plaquetas e preencha os campos 'ref_min_...' e 'ref_max_...'.
- SÉRIES: Extraia cautelosamente todos os campos da Série Vermelha e Série Branca (Diferencial).
- DATA: Retorne no formato YYYY-MM-DD.
- SE NÃO ENCONTRAR: Retorne null para os campos que não existirem no documento.`;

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
