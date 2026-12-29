import http from 'node:http';
import { readFile } from 'node:fs/promises';
import analyze from './api/analyze.js';
import chat from './api/chat.js';
const api = { '/api/analyze': analyze, '/api/chat': chat };
const files = { '/': ['index.html', 'text/html'], '/app.js': ['app.js', 'text/javascript'], '/styles.css': ['styles.css', 'text/css'] };
http.createServer(async (req, res) => {
  res.status = c => (res.statusCode = c, res);
  res.json = d => (res.setHeader('Content-Type', 'application/json'), res.end(JSON.stringify(d)));
  const path = req.url.split('?')[0];
  if (api[path]) {
    let raw = '';
    for await (const c of req) { raw += c; if (raw.length > 1e5) return res.status(413).json({ error: 'Input too large.' }); }
    try { req.body = JSON.parse(raw || '{}'); } catch { return res.status(400).json({ error: 'Invalid JSON.' }); }
    return api[path](req, res);
  }
  if (!files[path]) return res.status(404).end('Not found');
  res.setHeader('Content-Type', files[path][1]);
  res.end(await readFile(new URL('./public/' + files[path][0], import.meta.url)));
}).listen(3000, () => console.log('http://localhost:3000'));
