
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { ImageAnalysis } from "./types";

// Always initialize with the named apiKey parameter from process.env.API_KEY directly
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeImage = async (base64Data: string, mimeType: string): Promise<ImageAnalysis> => {
  const ai = getAI();
  const prompt = `Analyze this image in detail. Identify key objects and provide their 2D bounding boxes in [ymin, xmin, ymax, xmax] format where values are normalized from 0 to 1000. Also describe the scene, mood, and dominant colors.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { data: base64Data, mimeType } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          description: { type: Type.STRING },
          mood: { type: Type.STRING },
          dominantColors: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING } 
          },
          objects: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                confidence: { type: Type.NUMBER },
                box_2d: {
                  type: Type.OBJECT,
                  properties: {
                    ymin: { type: Type.NUMBER },
                    xmin: { type: Type.NUMBER },
                    ymax: { type: Type.NUMBER },
                    xmax: { type: Type.NUMBER }
                  }
                }
              }
            }
          }
        },
        required: ["description", "objects", "mood", "dominantColors"]
      }
    }
  });

  // Extract text content using the .text property
  return JSON.parse(response.text || '{}');
};

export const generateImageVariation = async (prompt: string, base64Source?: string, mimeType?: string): Promise<string> => {
  const ai = getAI();
  const parts: any[] = [{ text: prompt }];
  
  if (base64Source && mimeType) {
    parts.push({
      inlineData: { data: base64Source, mimeType }
    });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts },
    config: {
      imageConfig: {
        aspectRatio: "1:1"
      }
    }
  });

  // Iterate through parts to find the image part
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      const base64EncodeString: string = part.inlineData.data;
      return `data:image/png;base64,${base64EncodeString}`;
    }
  }

  throw new Error("No image data returned from Gemini");
};