import { handler, context, generate, valid, SYSTEM, SCHEMA } from '../lib/core.js';
export const analyze = (gen = generate) => handler(async body => {
  const raw = await gen(context(body), { systemInstruction: SYSTEM, responseMimeType: 'application/json', responseJsonSchema: SCHEMA });
  let data;
  try { data = JSON.parse(raw); } catch { data = null; }
  if (!valid(data)) throw Object.assign(new Error('Incomplete AI response'), { status: 502 });
  return data;
});
export default analyze();
