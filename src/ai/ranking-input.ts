// Bound the work before the schema validator visits each item.
export function assertRankingInput(items: unknown): void {
  if (!Array.isArray(items) || items.length > 1000) {
    throw new Error('Ranking requires an array of at most 1,000 items.');
  }
}
