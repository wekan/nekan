import assert from 'node:assert/strict';
import test from 'node:test';
import { generateInitialCards } from '../src/ai/flows/generate-initial-cards.ts';
import { generateInitialTasks } from '../src/ai/flows/generate-initial-tasks.ts';
import { rankCards } from '../src/ai/flows/rank-cards.ts';
import { rankTasks } from '../src/ai/flows/rank-tasks.ts';

function mockGemini(t, reply) {
  const oldKey = process.env.GEMINI_API_KEY;
  const oldModel = process.env.GEMINI_MODEL;
  process.env.GEMINI_API_KEY = 'fixture-key';
  delete process.env.GEMINI_MODEL;
  t.after(() => {
    if (oldKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = oldKey;
    if (oldModel === undefined) delete process.env.GEMINI_MODEL;
    else process.env.GEMINI_MODEL = oldModel;
  });
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.match(String(url), /generativelanguage\.googleapis\.com\/.*gemini-3\.6-flash:generateContent/);
    assert.equal(new Headers(init.headers).get('x-goog-api-key'), 'fixture-key');
    const body = JSON.parse(init.body);
    assert.equal(body.generationConfig.responseMimeType, 'application/json');
    const text = JSON.stringify(reply(body));
    return Response.json({ candidates: [{ content: { role: 'model', parts: [{ text }] }, finishReason: 'STOP' }] });
  });
}

test('ranking and generation use Gemini structured output with compatible schemas', async t => {
  let calls = 0;
  const ranked = [{ id: 'item-1', rank: 1, reason: 'Deadline' }];
  mockGemini(t, body => {
    calls += 1;
    const schema = body.generationConfig.responseJsonSchema;
    if (schema.type === 'array') {
      assert.deepEqual(schema.items.required, ['id', 'rank', 'reason']);
      assert.match(body.contents[0].parts[0].text, /item-1/);
      return ranked;
    }
    const [key] = schema.required;
    assert.deepEqual(schema.properties[key].items, { type: 'string' });
    assert.equal(body.safetySettings.length, 4);
    return { [key]: ['Prepare a draft'] };
  });
  const item = { id: 'item-1', description: 'Draft' };
  assert.deepEqual(await rankCards({ cards: [item] }), ranked);
  assert.deepEqual(await rankTasks({ tasks: [item] }), ranked);
  assert.deepEqual(await generateInitialCards({ projectDescription: 'Draft project' }), { cards: ['Prepare a draft'] });
  assert.deepEqual(await generateInitialTasks({ projectDescription: 'Draft project' }), { tasks: ['Prepare a draft'] });
  await assert.rejects(rankCards({ cards: Array(1001) }), /at most 1,000 items/);
  await assert.rejects(rankTasks({ tasks: [{ id: 'item-1' }] }), /description/);
  assert.equal(calls, 4);
});

test('ranking rejects provider output that violates its response schema', async t => {
  mockGemini(t, () => [{ id: 'item-1', rank: 'first', reason: 'Deadline' }]);
  await assert.rejects(rankCards({ cards: [{ id: 'item-1', description: 'Draft' }] }), /expected number/i);
});
