import { handler, context, text, generate, SYSTEM } from '../lib/core.js';
export const chat = (gen = generate) => handler(async body => {
  const ctx = context(body), q = text(body?.question, 'Question', 2, 1000);
  const past = (Array.isArray(body.history) ? body.history : []).slice(-6)
    .map(m => `${m?.role === 'ai' ? 'Advisor' : 'Candidate'}: ${String(m?.text).slice(0, 1500)}`).join('\n');
  const answer = await gen(`${ctx}\n${past}\nCandidate asks: ${q}`,
    { systemInstruction: SYSTEM + ' Answer the follow-up question in plain text, under 200 words.' });
  return { answer };
});
export default chat();
