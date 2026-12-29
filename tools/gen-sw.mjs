// 產生 sw.js（離線功能）。App 要用到的每個檔案都列在裡面，版本號是全部檔案內容的雜湊值。
// 改了任何會上線的檔案之後都要執行 npm run build:sw，測試會檢查 sw.js 是不是最新的。
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** App 執行時會用到的檔案（相對路徑，已排序） */
export function appFiles() {
  const out = ['index.html', 'manifest.json'];
  const walk = (dir, keep) => {
    for (const f of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
      const rel = dir + '/' + f.name;
      if (f.isDirectory()) walk(rel, keep);
      else if (keep(f.name)) out.push(rel);
    }
  };
  walk('css', (n) => n.endsWith('.css'));
  walk('js', (n) => n.endsWith('.js'));
  walk('data', (n) => n.endsWith('.js'));
  walk('fonts', (n) => n.endsWith('.woff2'));
  walk('icons', (n) => /\.(svg|png)$/.test(n));
  return out.sort();
}

export function buildSW() {
  const files = appFiles();
  const hash = crypto.createHash('sha256');
  for (const f of files) { hash.update(f); hash.update(fs.readFileSync(path.join(root, f))); }
  const version = hash.digest('hex').slice(0, 12);
  return `// 這個檔案由 tools/gen-sw.mjs 產生，請不要手動修改。
// 離線功能：第一次開啟時把整個 App 存到裝置上，之後不用網路也能開。
// 有新版本時，新的檔案會先在背景下載好，等使用者按「更新」或下次重新開啟 App 才換上，
// 所以一堂課上到一半不會被打斷，也不會新舊檔案混用。
const VERSION = '${version}';
const CACHE = 'english-coach-' + VERSION;
const FILES = ${JSON.stringify(files)};

self.addEventListener('install', (e) => {
  // cache: 'reload' 會略過瀏覽器的 HTTP 快取，確保拿到的是伺服器上最新的檔案
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('english-coach-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('message', (e) => {
  if (e.data === 'skip-waiting') self.skipWaiting();
  else if (e.data && e.data.type === 'version' && e.ports[0]) e.ports[0].postMessage(VERSION);
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  // 只處理 App 自己的檔案。同步用的 GitHub API 一律直接連網路。
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const fromCache = e.request.mode === 'navigate' ? caches.match('index.html') : caches.match(e.request, { ignoreSearch: true });
  e.respondWith(fromCache.then((hit) => hit || fetch(e.request)));
});
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const target = path.join(root, 'sw.js');
  const next = buildSW();
  if (process.argv.includes('--check')) {
    const same = fs.existsSync(target) && fs.readFileSync(target, 'utf8') === next;
    console.log(same ? 'sw.js 是最新的' : 'sw.js 不是最新的，請執行 npm run build:sw');
    process.exit(same ? 0 : 1);
  }
  fs.writeFileSync(target, next);
  console.log(`已產生 sw.js（${appFiles().length} 個檔案）`);
}
