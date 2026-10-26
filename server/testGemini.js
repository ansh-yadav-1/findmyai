
import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});


const response = await ai.models.generateContent({
  model: "gemini-2.5-flash",
  contents: `
    Convert this task into 3 to 6 short search phrases
    that describe the capabilities needed.

    Task: "I want to turn long lectures into notes"

    Return only a JSON array of strings.
    Example: ["video editing", "subtitles", "transcription"]
  `,
});

const cleanedText = response.text
  .replace(/```json/gi, "")
  .replace(/```/g, "")
  .trim();

const keywords = JSON.parse(cleanedText);

console.log(keywords);
console.log(Array.isArray(keywords));
