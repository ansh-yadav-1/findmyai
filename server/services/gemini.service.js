
import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export const extractSearchKeywords = async (task) => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `
      Convert the user's task into 3 to 6 short search phrases
      describing the exact capabilities needed.

      Include the main desired outcome, not just related features.
      Return only a JSON array of strings.

      Task: "${task}"
      Example: ["video clipping", "lecture transcription", "subtitles"]
    `,
  });

  const cleanedText = response.text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  const keywords = JSON.parse(cleanedText);

  if (
    !Array.isArray(keywords) ||
    !keywords.every((word) => typeof word === "string")
  ) {
    throw new Error("Gemini returned invalid search phrases");
  }

  return keywords.filter((word) => word.trim());
};
