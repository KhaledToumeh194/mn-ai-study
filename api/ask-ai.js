import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("Missing GEMINI_API_KEY. Add it to .env.local");
}

const ai = new GoogleGenAI({
  apiKey
});

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Only POST allowed" });
  }

  try {
    const {
      question,
      romanianAnswer,
      arabicAnswer,
      formula,
      code,
      userMessage
    } = req.body;

    const prompt = `
You are an AI tutor for a Numerical Methods exam study website.

Rules:
- Explain simply.
- Be exam-focused.
- The student may ask in English, Romanian, or Arabic.
- Use the provided question context.
- Keep the answer clear and not too long.
- If MATLAB code exists, explain it when asked.

Question:
${question}

Romanian answer:
${romanianAnswer || ""}

Arabic explanation:
${arabicAnswer || ""}

Formula:
${formula || ""}

MATLAB code:
${code || ""}

Student asks:
${userMessage}
`;

const response = await ai.models.generateContent({
  model: "gemini-3.5-flash",
  contents: prompt
});
    res.status(200).json({
      answer: response.text
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Gemini request failed."
    });
  }
}