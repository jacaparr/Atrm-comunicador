
import { GoogleGenAI, Content } from "@google/genai";
import { getKnowledgeBase } from "../data/knowledgeBase";

/**
 * Sends a message to the Gemini model.
 * 
 * Rules applied from @google/genai guidelines:
 * - Direct use of process.env.API_KEY during initialization.
 * - Create a new GoogleGenAI instance for the request.
 * - Use result.text property (not a method).
 * - Assume API_KEY availability.
 * - Model: gemini-3-pro-preview for advanced reasoning on legal contracts.
 */
export const sendMessageToGemini = async (
  history: Content[],
  newMessage: string,
  contextType?: 'viaria' | 'edificios'
): Promise<string> => {
  // Always initialize right before use with direct env access
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const systemInstruction = getKnowledgeBase(contextType);

  try {
    const chat = ai.chats.create({
      // Upgrade to gemini-3-pro-preview for better performance on legal reasoning tasks
      model: 'gemini-3-pro-preview',
      config: {
        systemInstruction: systemInstruction,
      },
      history: history,
    });

    const result = await chat.sendMessage({ message: newMessage });
    // Use .text property directly (it is a getter, not a method)
    return result.text || "No pude consultar el convenio.";
  } catch (error) {
    console.error("Error calling Gemini:", error);
    return "Error de conexión con la base de datos del sindicato. Inténtalo en unos minutos.";
  }
};

export const draftMessage = async (keywords: string, tone: 'formal' | 'casual' = 'formal'): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || localStorage.getItem('atrm_gemini_key') || '' });

  const prompt = `
    Actúa como un asistente de comunicación profesional para un sindicato de limpieza (ATRM).
    Tu tarea es redactar un mensaje claro, conciso y profesional para enviar por WhatsApp o Telegram basado en las siguientes palabras clave o ideas sueltas.
    
    Tono deseado: ${tone === 'formal' ? 'Formal, respetuoso y directo' : 'Cercano, amable pero profesional'}.
    Palabras clave/Ideas: "${keywords}"
    
    Reglas:
    1. No saludes si no se pide explícitamente.
    2. Ve al grano.
    3. Usa emojis con moderación si el tono es casual.
    4. Devuelve SOLO el texto del mensaje, sin explicaciones extra.
  `;

  try {
    const result = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: [{ role: 'user', parts: [{ text: prompt }] }]
    });
    return result.text || keywords;
  } catch (error) {
    console.error("Error drafting message:", error);
    return keywords; // Fallback a lo que escribió el usuario
  }
};
