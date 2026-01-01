import { GoogleGenAI } from "@google/genai";

// Initialize the API client
// Note: In a real app, ensure process.env.API_KEY is defined in your build environment.
// For this demo, we assume the environment variable is injected.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateEventAdvice = async (userPrompt: string): Promise<string> => {
  if (!process.env.API_KEY) {
    return "API Key is missing. Please configure the environment.";
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: userPrompt,
      config: {
        systemInstruction: "You are Eventide AI, an expert event planner assistant. Help users with venue ideas, themes, scheduling, and vendor recommendations. Keep answers concise and helpful.",
        thinkingConfig: { thinkingBudget: 0 } // Low latency for chat
      },
    });

    return response.text || "I couldn't generate a response. Please try again.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I'm having trouble connecting to the planning intelligence network right now.";
  }
};