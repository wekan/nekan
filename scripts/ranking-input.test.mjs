import assert from 'node:assert/strict';
import test from 'node:test';
import { assertRankingInput } from '../src/ai/ranking-input.ts';

test('ranking accepts arrays up to the item limit', () => {
  assert.doesNotThrow(() => assertRankingInput([]));
  assert.doesNotThrow(() => assertRankingInput(Array(1000)));
});

test('ranking rejects invalid or oversized collections before visiting their contents', () => {
  const oversized = Array(1001);
  Object.defineProperty(oversized, 0, {
    get() { assert.fail('an oversized collection must not be traversed'); },
  });
  assert.throws(() => assertRankingInput(oversized), /at most 1,000 items/);
  assert.throws(() => assertRankingInput({ length: 1 }), /requires an array/);
  assert.throws(() => assertRankingInput(undefined), /requires an array/);
});
