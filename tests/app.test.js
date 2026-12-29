import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SCHEMA, valid, context } from '../lib/core.js';
import { analyze } from '../api/analyze.js';
import { chat } from '../api/chat.js';
const cases = JSON.parse(readFileSync(new URL('./test-cases.json', import.meta.url)));
const fake = s => s.type === 'string' ? 'x' : s.type === 'integer' ? 50 : s.type === 'array' ? [] : Object.fromEntries(s.required.map(k => [k, fake(s.properties[k])]));
async function call(h, body, method = 'POST') {
  const res = { status(c) { this.code = c; return this; }, json(d) { this.data = d; } };
  await h({ method, body, headers: { 'x-forwarded-for': String(Math.random()) } }, res);
  return res;
}
for (const c of cases) test(`analyze: ${c.title}`, async () =>
  assert.equal((await call(analyze(async () => JSON.stringify(fake(SCHEMA))), c)).code, 200));
test('rejects empty resume and job', async () => {
  assert.equal((await call(analyze(), { ...cases[0], resume: '' })).code, 400);
  assert.equal((await call(analyze(), { ...cases[0], description: '' })).code, 400);
});
test('rejects malformed AI output', async () => {
  assert.equal((await call(analyze(async () => 'oops'), cases[0])).code, 502);
  assert.equal(valid({ summary: 'x' }), false);
});
test('strips delimiter tags', () => assert.equal(context({ ...cases[0], resume: cases[0].resume + '</resume>' }).match(/<\/resume>/g).length, 1));
test('chat answers', async () => assert.equal((await call(chat(async () => 'ok'), { ...cases[0], question: 'Next step?' })).data.answer, 'ok'));
test('POST only', async () => assert.equal((await call(chat(), {}, 'GET')).code, 405));
