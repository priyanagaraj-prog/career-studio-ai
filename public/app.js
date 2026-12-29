const $ = id => document.getElementById(id);
const fields = ['resume', 'title', 'company', 'description', 'skills'];
let current = null;
const el = (tag, content, cls) => { const n = document.createElement(tag); if (content !== undefined) n.textContent = content; if (cls) n.className = cls; return n; };
const say = m => $('status').textContent = m;
const label = k => k.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());
const load = () => { try { return JSON.parse(localStorage.getItem('csai')) || []; } catch { return []; } };
const save = items => { try { localStorage.setItem('csai', JSON.stringify(items.slice(0, 20))); } catch { say('Could not save history in this browser.'); } history_(); };

async function post(url, body) {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || 'Request failed. Try again.');
  return data;
}
function block(name, value) {
  const box = el('div', undefined, 'card');
  box.append(el('h3', label(name)));
  if (typeof value === 'string') box.append(el('p', value));
  else if (Array.isArray(value)) {
    const ul = el('ul'); value.forEach(v => ul.append(el('li', v)));
    box.append(value.length ? ul : el('p', 'Nothing to list.'));
  } else for (const [k, v] of Object.entries(value)) {
    if (typeof v === 'number') { const p = el('progress'); p.max = 100; p.value = v; box.append(el('div', `${label(k)}: ${v}/100`), p); }
    else box.append(block(k, v));
  }
  return box;
}
function show(item) {
  current = item;
  fields.forEach(f => $(f).value = item.input[f]);
  $('report').replaceChildren(el('h3', `${item.input.title} ${item.input.company}`), ...Object.entries(item.result).map(([k, v]) => block(k, v)));
  $('log').replaceChildren(...item.chat.map(m => el('p', `${m.role === 'ai' ? 'Advisor' : 'You'}: ${m.text}`)));
  $('results').hidden = false;
}
function history_() {
  const items = load();
  $('clear').disabled = !items.length;
  $('history').replaceChildren(...items.map(item => {
    const li = el('li', `${item.input.title}, ${item.result.scores.overall}/100, ${new Date(item.id).toLocaleDateString()} `);
    const open = el('button', 'Open'), del = el('button', 'Delete');
    open.onclick = () => { show(item); $('results').scrollIntoView(); };
    del.onclick = () => save(load().filter(x => x.id !== item.id));
    li.append(open, del); return li;
  }));
  if (!items.length) $('history').append(el('li', 'No analyses yet. Your first one will appear here.'));
}
$('analyzer').onsubmit = async e => {
  e.preventDefault();
  const input = Object.fromEntries(fields.map(f => [f, $(f).value]));
  $('go').disabled = true; say('Analyzing. This can take up to a minute…');
  try {
    const item = { id: Date.now(), input, result: await post('/api/analyze', input), chat: [] };
    show(item); say('Analysis saved.'); save([item, ...load()]);
    $('results').scrollIntoView();
  } catch (err) { say(err.message); } finally { $('go').disabled = false; }
};
$('chat').onsubmit = async e => {
  e.preventDefault();
  const item = current, question = $('question').value;
  $('ask').disabled = true; say('Thinking…');
  try {
    const { answer } = await post('/api/chat', { ...item.input, question, history: item.chat });
    item.chat.push({ role: 'you', text: question }, { role: 'ai', text: answer });
    save(load().map(x => x.id === item.id ? item : x));
    if (current.id === item.id) show(item);
    $('question').value = ''; say('');
  } catch (err) { say(err.message); } finally { $('ask').disabled = false; }
};
$('pdf').onchange = async e => {
  const file = e.target.files[0]; if (!file) return;
  try {
    if (file.type !== 'application/pdf' || file.size > 3e6) throw new Error('Choose a PDF up to 3 MB.');
    say('Reading PDF…');
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const doc = await pdfjsLib.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false }).promise;
    let out = '';
    for (let i = 1; i <= doc.numPages; i++) out += (await (await doc.getPage(i)).getTextContent()).items.map(t => t.str + (t.hasEOL ? '\n' : ' ')).join('') + '\n';
    if (!out.trim()) throw new Error('No text found. This may be a scanned PDF, so paste the text instead.');
    $('resume').value = out.slice(0, 20000);
    say(out.length > 20000 ? 'Text was cut at 20,000 characters. Review it.' : 'Text extracted. Review it before analyzing.');
  } catch (err) { say(err.message); }
};
$('print').onclick = () => print();
$('clear').onclick = () => { if (confirm('Delete all saved analyses?')) save([]); };
history_();
