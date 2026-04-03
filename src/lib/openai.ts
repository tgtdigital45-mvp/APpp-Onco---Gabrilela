import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";

const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY;
const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || "AIzaSyCV3V2-bGq9qcZNt_ZHE31nSHDip8kurPo";

/**
 * Converte um arquivo local em Base64.
 */
async function fileToBase64(uri: string): Promise<string> {
  try {
    const cleanUri = Platform.OS === 'ios' ? decodeURI(uri) : uri;
    const base64 = await FileSystem.readAsStringAsync(cleanUri, {
      encoding: "base64",
    });
    return base64;
  } catch (error) {
    console.error("Erro ao converter arquivo para Base64:", error);
    throw error;
  }
}

/**
 * Classifica um documento médico usando Google Gemini (necessário para PDFs).
 */
async function classifyWithGemini(base64Data: string, mimeType: string) {
  if (!GEMINI_API_KEY) throw new Error("Gemini API Key não configurada");

  const prompt = `Analise este documento médico e extraia as informações no seguinte formato JSON estrito:
  {
    "categoria": "Laudo" | "Receita" | "Atestado" | "Guia",
    "tipo": "Exame, Medicamento ou Procedimento",
    "data": "AAAA-MM-DD",
    "quantidade_de_dias": 0,
    "nome_do_medico": "Nome completo",
    "resumo": "Breve resumo",
    "liberado": boolean | null,
    "detalhes_status": "Texto sobre o status da guia (Ex: 'Autorizada', 'Aguardando', 'Negada')"
  }
  
  Instruções de Texto (RESUMO):
  1. NUNCA mencione o nome do paciente (ex: não diga "Olá Maria").
  2. NUNCA mencione o nome do médico no texto do resumo (ex: não diga "o Dr. Fulano"). O nome vai apenas no campo 'nome_do_medico'.
  3. Mantenha um tom acolhedor e termine com uma frase de apoio.
  
  Instruções técnicas das Guias:
  1. Se for 'Guia', verifique se o status de autorização/liberação está visível. Marque 'liberado' como true se estiver autorizado e coloque o status em 'detalhes_status'.
  2. Use a data mais recente encontrada no documento.
  3. Se não encontrar o nome do médico, coloque 'Não identificado'.
  4. Retorne APENAS o JSON EXATO, sem markdown ou blocos de código.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inline_data: {
                    mime_type: mimeType,
                    data: base64Data
                  }
                }
              ]
            }
          ],
          generationConfig: {
            responseMimeType: "application/json"
          }
        })
      }
    );

    if (!response.ok) {
      const err = await response.json();
      console.error("Erro Gemini API:", err);
      throw new Error(`Erro Gemini: ${response.statusText}`);
    }

    const result = await response.json();
    const content = result.candidates[0].content.parts[0].text;
    return JSON.parse(content);
  } catch (error) {
    console.error("Erro na classificação Gemini:", error);
    throw error;
  }
}

/**
 * Classifica um documento médico usando OpenAI (Imagens) ou Gemini (PDFs).
 */
export async function classifyDocument(uri: string, mimeType: string = "image/jpeg") {
  const isPdf = mimeType === "application/pdf" || uri.toLowerCase().endsWith(".pdf");

  try {
    const base64Data = await fileToBase64(uri);
    
    let parsed: any;

    if (isPdf) {
      console.log("📄 Usando Gemini para analisar PDF...");
      parsed = await classifyWithGemini(base64Data, "application/pdf");
    } else {
      if (!OPENAI_API_KEY) throw new Error("OpenAI API Key não configurada");
      
      console.log("📸 Usando OpenAI para analisar Imagem...");
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "user",
              content: [
                { 
                  type: "text", 
                  text: `Analise este documento médico e extraia as informações no seguinte formato JSON estrito:
                  {
                    "categoria": "Laudo" | "Receita" | "Atestado" | "Guia",
                    "tipo": "Exame, Medicamento ou Procedimento",
                    "data": "AAAA-MM-DD",
                    "quantidade_de_dias": 0,
                    "nome_do_medico": "Nome completo",
                    "resumo": "Breve resumo",
                    "liberado": boolean | null,
                    "detalhes_status": "Texto sobre o status da guia (Ex: 'Autorizada', 'Aguardando', 'Negada')"
                  }
                  
                  Instruções específicas:
                  1. Se for 'Guia', verifique se o status de autorização/liberação está visível. Marque 'liberado' como true se estiver autorizado e coloque o status em 'detalhes_status'.`
                },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:image/jpeg;base64,${base64Data}`,
                  },
                },
              ],
            },
          ],
          response_format: { type: "json_object" },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Erro OpenAI API:", errorData);
        throw new Error(`Falha na API OpenAI: ${response.statusText}`);
      }
      const data = await response.json();
      parsed = JSON.parse(data.choices[0].message.content);
    }

    // Normalização dos dados comuns
    return {
      categoria: parsed.categoria || "Laudo",
      tipo: parsed.tipo || "Documento Médico",
      data: parsed.data || new Date().toISOString().split('T')[0],
      quantidade_de_dias: parsed.quantidade_de_dias || 0,
      nome_do_medico: parsed.nome_do_medico || "Não identificado",
      resumo: parsed.resumo || "Documento sem resumo",
      liberado: parsed.liberado,
      detalhes_status: parsed.detalhes_status || ""
    };
  } catch (error) {
    console.error("Erro na classificação AI:", error);
    throw error;
  }
}

export async function analyzeMedicalDocument(fileUrl: string) {
  console.warn("analyzeMedicalDocument (legacy) chamado.");
  return null;
}
