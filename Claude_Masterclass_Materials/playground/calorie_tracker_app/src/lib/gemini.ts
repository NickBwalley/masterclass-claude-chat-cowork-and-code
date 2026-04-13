import { GoogleGenerativeAI } from "@google/generative-ai";
import { NutritionResult } from "./types";

const NUTRITION_PROMPT = `You are a nutrition expert. Analyze the food described or shown and return ONLY a valid JSON object — no markdown, no explanation, no code fences. Use this exact schema:
{ "name": string, "calories": number, "protein": number, "carbs": number, "fat": number, "servingSize": string }
All macro values are in grams. calories is a number (kcal). servingSize is a human-readable string like "1 plate" or "350g".
If you cannot identify the food, return exactly: { "error": "Could not identify food" }`;

let client: GoogleGenerativeAI | null = null;

function getClient(): GoogleGenerativeAI {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not set");
  }
  if (!client) {
    client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return client;
}

function getModel() {
  return getClient().getGenerativeModel({ model: "gemini-2.5-flash-lite" });
}

function parseNutritionResponse(text: string): NutritionResult {
  const parsed = JSON.parse(text.trim());
  if (parsed.error) {
    throw { isUserError: true, message: parsed.error };
  }
  return parsed as NutritionResult;
}

export async function getNutritionFromText(query: string): Promise<NutritionResult> {
  const model = getModel();
  const result = await model.generateContent([NUTRITION_PROMPT, query]);
  return parseNutritionResponse(result.response.text());
}

export async function getNutritionFromImage(
  imageBuffer: Buffer,
  mimeType: string
): Promise<NutritionResult> {
  const model = getModel();
  const result = await model.generateContent([
    NUTRITION_PROMPT,
    {
      inlineData: {
        data: imageBuffer.toString("base64"),
        mimeType,
      },
    },
  ]);
  return parseNutritionResponse(result.response.text());
}
