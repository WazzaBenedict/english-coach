// 開發用的靜態檔案伺服器：npm run serve，然後開 http://localhost:8000
// 測試也用它。不需要安裝任何套件。
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8',
};

/**
 * 啟動伺服器，回傳 { server, port, url, overrides, headers }。port 給 0 會自動挑一個空的。
 * overrides 是「路徑 -> 內容」的對照表，測試用它來假裝伺服器上的檔案換了（例如新版的 /sw.js）。
 * headers 是每個回應都會帶的標頭，預設不讓瀏覽器快取；測試可以改成 max-age 來模擬正式網站。
 */
export function serve(root, port = 0) {
  const base = path.resolve(root);
  const overrides = new Map();
  const headers = { 'Cache-Control': 'no-cache' };
  const server = http.createServer((req, res) => {
    let rel;
    try { rel = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
    if (rel.endsWith('/')) rel += 'index.html';
    const file = path.join(base, rel);
    if (file !== base && !file.startsWith(base + path.sep)) { res.writeHead(403).end(); return; }
    const send = (data) => res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', ...headers }).end(data);
    if (overrides.has(rel)) { send(overrides.get(rel)); return; }
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found'); return; }
      send(data);
    });
  });
  return new Promise((resolve) => {
    server.listen(port, '127.0.0.1', () => resolve({ server, overrides, headers, port: server.address().port, url: `http://127.0.0.1:${server.address().port}/` }));
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const { url } = await serve(root, Number(process.env.PORT) || 8000);
  console.log(`English Coach 已啟動：${url.replace('127.0.0.1', 'localhost')}`);
}
