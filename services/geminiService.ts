
import { GoogleGenAI, Type } from "@google/genai";
import { WordData } from "../types";

export const fetchWordList = async (category: string): Promise<WordData[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a list of 15 simple English words or short phrases for beginners/elementary students in the category: ${category}. Each word should be 3-8 characters long.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING },
            category: { type: Type.STRING }
          },
          required: ["text", "category"]
        }
      }
    }
  });

  try {
    const data = JSON.parse(response.text);
    return data;
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    return [];
  }
};
