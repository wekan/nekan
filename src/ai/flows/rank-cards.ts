
'use server';

/**
 * @fileOverview Ranks cards on a kanban board according to description and deadline.
 *
 * - rankCards - A function that handles the card ranking process.
 * - RankCardsInput - The input type for the rankCards function.
 * - RankCardsOutput - The return type for the rankCards function.
 */

import { generateJson } from '../gemini.ts';
import { assertRankingInput } from '../ranking-input.ts';
import { z } from 'zod';

const RankCardsInputSchema = z.object({
  cards: z.array(
    z.object({
      id: z.string().describe('The unique identifier of the card.'),
      description: z.string().describe('A detailed description of the card.'),
      deadline: z.string().optional().describe('The deadline of the card in ISO 8601 format (YYYY-MM-DD).'),
    })
  ).describe('An array of cards to be ranked.'),
});
export type RankCardsInput = z.infer<typeof RankCardsInputSchema>;

const RankCardsOutputSchema = z.array(
  z.object({
    id: z.string().describe('The unique identifier of the card.'),
    rank: z.number().describe('The rank of the card, with lower numbers indicating higher priority.'),
    reason: z.string().describe('The reason for the assigned rank.'),
  })
);
export type RankCardsOutput = z.infer<typeof RankCardsOutputSchema>;

export async function rankCards(input: RankCardsInput): Promise<RankCardsOutput> {
  assertRankingInput(input?.cards);
  const { cards } = RankCardsInputSchema.parse(input);
  return generateJson(
    `Rank these cards by importance and urgency. Give earlier deadlines and detailed descriptions higher priority.
Return the same IDs, with a numeric rank (lower is higher priority) and a short reason for each card.

${JSON.stringify(cards)}`,
    RankCardsOutputSchema,
  );
}
