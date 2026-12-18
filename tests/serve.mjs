// Local smoke-test server: serves the current workspace userscript to a logged-in browser
// without installing it. Loopback only; no API key or user data is served.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const file = path.resolve(here, '../unipus-ai-assistant.user.js');
const port = parseInt(process.argv[2] || '8766', 10);

http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  res.setHeader('Access-Control-Allow-Private-Network', 'true');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }
  if (req.url && req.url.startsWith('/unipus-ai-assistant.user.js')) {
    const body = fs.readFileSync(file);
    res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Content-Length': body.length });
    res.end(body);
  } else { res.writeHead(404); res.end('Not found'); }
}).listen(port, '127.0.0.1', () => console.log(`Smoke test server: http://127.0.0.1:${port}/unipus-ai-assistant.user.js`));
