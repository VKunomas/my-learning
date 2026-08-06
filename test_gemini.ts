import { GoogleGenAI } from "@google/genai";
import * as dotenv from "dotenv";
dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
async function test() {
  const models = ["gemini-2.5-pro", "gemini-3.5-flash", "gemini-flash-latest"];
  for (const m of models) {
    try {
      const response = await ai.models.generateContent({
        model: m,
        contents: "hello",
      });
      console.log(`${m} Success:`, !!response.text);
    } catch (e) {
      console.log(`${m} Error:`, e.status, e.message);
    }
  }
}
test();
