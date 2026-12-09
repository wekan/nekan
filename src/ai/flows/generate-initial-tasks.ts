/**
 * @fileOverview Generates initial tasks for a project board based on a high-level description.
 *
 * - generateInitialTasks - A function that generates initial tasks for a project board.
 * - GenerateInitialTasksInput - The input type for the generateInitialTasks function.
 * - GenerateInitialTasksOutput - The return type for the generateInitialTasks function.
 */

import { generateJson, projectSafetySettings } from '../gemini.ts';
import { z } from 'zod';

const GenerateInitialTasksInputSchema = z.object({
  projectDescription: z
    .string()
    .describe('A high-level description of the project.'),
});
export type GenerateInitialTasksInput = z.infer<typeof GenerateInitialTasksInputSchema>;

const GenerateInitialTasksOutputSchema = z.object({
  tasks: z
    .array(z.string())
    .describe('A list of initial tasks for the project.'),
});
export type GenerateInitialTasksOutput = z.infer<typeof GenerateInitialTasksOutputSchema>;

export async function generateInitialTasks(input: GenerateInitialTasksInput): Promise<GenerateInitialTasksOutput> {
  const { projectDescription } = GenerateInitialTasksInputSchema.parse(input);
  return generateJson(
    `Generate specific, actionable initial tasks for this project.

Project description: ${projectDescription}`,
    GenerateInitialTasksOutputSchema,
    projectSafetySettings,
  );
}
