import { GoogleGenAI } from "@google/genai";

export const analyzeFeedback = async (courseName: string, comments: string[], averageRating: string) => {
  const apiKey = process.env.API_KEY || ''; // In a real app, from env
  
  // If no key (local demo without env), return mock
  if (!apiKey) {
    return new Promise<string>((resolve) => {
      setTimeout(() => {
        resolve(`**AI Insight for ${courseName}**\n\nBased on the student feedback (Rating: ${averageRating}/9), the course is performing well. Students appreciate the depth of material but some find the pace too fast. \n\n**Actionable Suggestion:** Consider adding a review session before midterms.`);
      }, 1500);
    });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `
      Analyze the following course feedback for "${courseName}".
      Average Rating: ${averageRating}/9.
      Student Comments: ${comments.join(" | ")}.
      
      Provide a concise 3-sentence summary of strengths and weaknesses, followed by one actionable recommendation.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "No analysis available.";
  } catch (error) {
    console.error("Gemini API Error", error);
    return "AI Analysis unavailable (Check API Key).";
  }
};