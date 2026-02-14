
import { GoogleGenAI, Type } from "@google/genai";
import { ParseResult } from "../types";

export const parseMinecraftItems = async (input: string): Promise<ParseResult> => {
  // Always use process.env.API_KEY directly as per guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Convert the following Minecraft-related text into a structured JSON list of items.
               For each item, provide:
               1. A readable 'name' (e.g., 'Oak Log').
               2. A 'quantity' (integer).
               3. A 'technicalId' which is the EXACT snake_case ID used in Minecraft 1.20.1 resource files.
               
               CRITICAL ID RULES:
               - ALWAYS use singular (e.g., 'oak_log' NOT 'oak_logs', 'diamond' NOT 'diamonds', 'iron_ingot' NOT 'iron_ingots').
               - 'iron door' -> 'iron_door'
               - 'oak logs' -> 'oak_log'
               - 'cobblestone' -> 'cobblestone'
               - 'torch' -> 'torch'
               - 'diamond pickaxe' -> 'diamond_pickaxe'
               - Remove any "s" at the end of item names unless it's part of the real ID (like 'glass').
               - IDs must be lowercase with underscores.
               
               Example: "26 oak logs and 35 iron doors" -> {"items": [{"name": "Oak Log", "quantity": 26, "technicalId": "oak_log"}, {"name": "Iron Door", "quantity": 35, "technicalId": "iron_door"}]}
               
               Text: "${input}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                quantity: { type: Type.NUMBER },
                technicalId: { type: Type.STRING }
              },
              required: ["name", "quantity", "technicalId"]
            }
          }
        },
        required: ["items"]
      }
    }
  });

  try {
    const text = response.text || '{"items": []}';
    return JSON.parse(text);
  } catch (error) {
    console.error("Failed to parse Gemini response", error);
    return { items: [] };
  }
};
