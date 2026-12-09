
// use server'

/**
 * @fileOverview Generates initial cards for a project board based on a high-level description.
 *
 * - generateInitialCards - A function that generates initial cards for a project board.
 * - GenerateInitialCardsInput - The input type for the generateInitialCards function.
 * - GenerateInitialCardsOutput - The return type for the generateInitialCards function.
 */

import { generateJson, projectSafetySettings } from '../gemini.ts';
import { z } from 'zod';

const GenerateInitialCardsInputSchema = z.object({
  projectDescription: z
    .string()
    .describe('A high-level description of the project.'),
});
export type GenerateInitialCardsInput = z.infer<typeof GenerateInitialCardsInputSchema>;

const GenerateInitialCardsOutputSchema = z.object({
  cards: z
    .array(z.string())
    .describe('A list of initial cards for the project.'),
});
export type GenerateInitialCardsOutput = z.infer<typeof GenerateInitialCardsOutputSchema>;

export async function generateInitialCards(input: GenerateInitialCardsInput): Promise<GenerateInitialCardsOutput> {
  const { projectDescription } = GenerateInitialCardsInputSchema.parse(input);
  return generateJson(
    `Generate specific, actionable initial cards for this project.

Project description: ${projectDescription}`,
    GenerateInitialCardsOutputSchema,
    projectSafetySettings,
  );
}
