import { GoogleGenAI, HarmBlockThreshold, HarmCategory, type SafetySetting } from '@google/genai';
import { z } from 'zod';

export const projectSafetySettings: SafetySetting[] = [
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE },
];

export async function generateJson<T>(
  contents: string,
  schema: z.ZodType<T>,
  safetySettings?: SafetySetting[],
): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) throw new Error('Set GEMINI_API_KEY or GOOGLE_API_KEY to use Gemini.');
  const client = new GoogleGenAI({
    apiKey,
    enterprise: false,
    httpOptions: { baseUrl: 'https://generativelanguage.googleapis.com' },
  });
  const { $schema: _schema, ...responseJsonSchema } = z.toJSONSchema(schema, { target: 'draft-07' });
  const response = await client.models.generateContent({
    model: process.env.GEMINI_MODEL || 'gemini-3.6-flash',
    contents,
    config: { responseMimeType: 'application/json', responseJsonSchema, safetySettings },
  });
  const text = response.text;
  if (!text) throw new Error('Gemini returned no structured output.');
  return schema.parse(JSON.parse(text));
}
