'use server';

/**
 * @fileOverview Ranks tasks on a kanban board according to description and deadline.
 *
 * - rankTasks - A function that handles the task ranking process.
 * - RankTasksInput - The input type for the rankTasks function.
 * - RankTasksOutput - The return type for the rankTasks function.
 */

import { generateJson } from '../gemini.ts';
import { assertRankingInput } from '../ranking-input.ts';
import { z } from 'zod';

const RankTasksInputSchema = z.object({
  tasks: z.array(
    z.object({
      id: z.string().describe('The unique identifier of the task.'),
      description: z.string().describe('A detailed description of the task.'),
      deadline: z.string().optional().describe('The deadline of the task in ISO 8601 format (YYYY-MM-DD).'),
    })
  ).describe('An array of tasks to be ranked.'),
});
export type RankTasksInput = z.infer<typeof RankTasksInputSchema>;

const RankTasksOutputSchema = z.array(
  z.object({
    id: z.string().describe('The unique identifier of the task.'),
    rank: z.number().describe('The rank of the task, with lower numbers indicating higher priority.'),
    reason: z.string().describe('The reason for the assigned rank.'),
  })
);
export type RankTasksOutput = z.infer<typeof RankTasksOutputSchema>;

export async function rankTasks(input: RankTasksInput): Promise<RankTasksOutput> {
  assertRankingInput(input?.tasks);
  const { tasks } = RankTasksInputSchema.parse(input);
  return generateJson(
    `Rank these tasks by importance and urgency. Give earlier deadlines and detailed descriptions higher priority.
Return the same IDs, with a numeric rank (lower is higher priority) and a short reason for each task.

${JSON.stringify(tasks)}`,
    RankTasksOutputSchema,
  );
}
