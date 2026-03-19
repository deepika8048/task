import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.GEMINI_API_KEY;

export const analyzeSector = async (sector: string) => {
  if (!API_KEY) {
    throw new Error("Gemini API Key is missing. Please configure it in the Secrets panel.");
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const prompt = `
    Perform a comprehensive market analysis for the "${sector}" sector in India.
    
    Your task:
    1. Search for the latest news, trends, and government policies related to the ${sector} sector in India (2024-2025).
    2. Identify specific trade opportunities (export, import, domestic investment).
    3. Analyze key players and market size.
    4. Provide a SWOT analysis.
    5. Conclude with actionable insights for a business looking to enter or expand in this sector.
    
    Format the output as a professional Markdown report. Use clear headings, bullet points, and tables where appropriate.
    The report should be structured and ready to be saved as a .md file.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};
