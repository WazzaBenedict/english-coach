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
  walk('content', (n) => n.endsWith('.js'));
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

// ---------- 從第三版（含）以前升級 ----------
// 舊版的離線程式每次都先連網路，中間又隔著瀏覽器自己的快取，換版的那幾分鐘可能拿到新舊混在一起的檔案。
// 所以看到舊版留下的快取（名字像 english-coach-v5）時不等使用者按「更新」：
// 檔案下載好就直接接手，並把還停在舊版畫面的分頁重新載入。
const LEGACY = /^english-coach-v\\d+$/;
const hasLegacy = (keys) => keys.some((k) => LEGACY.test(k));
const fresh = new Set();   // 已經是新版畫面的分頁，不用重新載入

/** 問一個分頁「你是新版的畫面嗎」。新版的 js/boot.js 會馬上回答；舊版不會，等 3 秒就不等了。 */
const hello = (client) => new Promise((resolve) => {
  const ch = new MessageChannel();
  const timer = setTimeout(resolve, 3000);
  ch.port1.onmessage = () => { clearTimeout(timer); fresh.add(client.id); resolve(); };
  client.postMessage({ type: 'hello' }, [ch.port2]);
});

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // cache: 'reload' 會略過瀏覽器的 HTTP 快取，確保拿到的是伺服器上最新的檔案
    await cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })));
    if (!hasLegacy(await caches.keys())) return;
    const pages = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    await Promise.all(pages.map(hello));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('english-coach-') && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
    if (!hasLegacy(keys)) return;
    for (const page of await self.clients.matchAll({ type: 'window' })) {
      if (fresh.has(page.id) || !page.navigate) continue;
      // 網址去掉 # 之後的部分，瀏覽器才會真的重新載入（只差 # 的話它只會捲動畫面）。
      // 不等它載入完：新的畫面要等這裡結束才拿得到檔案。
      const url = new URL(page.url);
      url.hash = '';
      try { page.navigate(url.href).catch(() => {}); } catch { /* 舊的 Safari 不支援，下次開啟 App 就會是新版 */ }
    }
  })());
});

self.addEventListener('message', (e) => {
  if (e.data === 'skip-waiting') self.skipWaiting();
  else if (e.data && e.data.type === 'version' && e.ports[0]) e.ports[0].postMessage(VERSION);
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  // 只處理 App 自己的檔案。同步用的 GitHub API 一律直接連網路。
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // 只從這一版自己的快取拿。新版在背景下載的時候，裝置上會同時有兩版的快取，不能拿錯。
  const wanted = e.request.mode === 'navigate' ? 'index.html' : e.request;
  e.respondWith(caches.open(CACHE).then((c) => c.match(wanted, { ignoreSearch: true })).then((hit) => hit || fetch(e.request)));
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
