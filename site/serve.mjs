// Serves the built demo (dist/) with node:http only: no package, no outside request. Every path that is not
// a file answers the app's page. POST /api/upload takes a file and keeps nothing: it answers what an upload
// endpoint answers, and refuses (500) a file whose name has "fail" in it, so the suite can see a failed
// upload. GET /api/health answers {"ok":true}. PORT (6143) and HOST (0.0.0.0) change where it listens;
// ROOT the folder it serves.
import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';

const root = resolve(process.env.ROOT || 'dist');
const port = Number(process.env.PORT || 6143);
const host = process.env.HOST || '0.0.0.0';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function json(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }).end(JSON.stringify(body));
}

createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  if (url.pathname === '/api/health') return json(res, 200, { ok: true });
  if (url.pathname === '/api/upload') {
    if (req.method !== 'POST') return json(res, 405, { error: 'POST a file.' });
    let head = '';
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (head.length < 4096) head += chunk.toString('latin1', 0, Math.min(chunk.length, 4096));
    });
    req.on('end', () => {
      const name = (head.match(/filename="([^"]*)"/) || [])[1] || '';
      if (!name) return json(res, 400, { error: 'No file in the request.' });
      if (/fail/i.test(name)) return json(res, 500, { error: `The server refused ${name}.` });
      return json(res, 200, { name, status: 'done', size, url: `/files/${encodeURIComponent(name)}` });
    });
    return undefined;
  }
  let path = normalize(join(root, decodeURIComponent(url.pathname)));
  if (!path.startsWith(root)) return res.writeHead(403).end('Forbidden');
  try {
    if (statSync(path).isDirectory()) path = join(path, 'index.html');
    statSync(path);
  } catch {
    path = join(root, 'index.html');
  }
  res.writeHead(200, { 'content-type': types[extname(path)] || 'application/octet-stream', 'cache-control': 'no-cache' });
  createReadStream(path).pipe(res);
  return undefined;
}).listen(port, host, () => console.log(`Serving ${root} on http://${host}:${port}`));
