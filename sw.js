// 這個檔案由 tools/gen-sw.mjs 產生，請不要手動修改。
// 離線功能：第一次開啟時把整個 App 存到裝置上，之後不用網路也能開。
// 有新版本時，新的檔案會先在背景下載好，等使用者按「更新」或下次重新開啟 App 才換上，
// 所以一堂課上到一半不會被打斷，也不會新舊檔案混用。
const VERSION = '7d8bb6c2aa40';
const CACHE = 'english-coach-' + VERSION;
const FILES = ["content/course.js","content/glossary.js","content/grammar.js","content/ielts.js","content/packs.js","content/plan.js","content/sounds.js","content/units/u01.js","content/units/u02.js","content/units/u03.js","content/units/u04.js","content/units/u05.js","content/units/u06.js","content/units/u07.js","content/units/u08.js","content/units/u09.js","content/units/u10.js","content/units/u11.js","content/units/u12.js","content/units/u13.js","content/units/u14.js","content/units/u15.js","content/units/u16.js","content/units/u17.js","content/units/u18.js","content/units/u19.js","content/units/u20.js","content/units/u21.js","content/units/u22.js","content/units/u23.js","content/units/u24.js","content/units/u25.js","content/units/u26.js","content/units/u27.js","content/units/u28.js","content/units/u29.js","content/units/u30.js","content/units/u31.js","content/units/u32.js","content/units/u33.js","content/units/u34.js","content/units/u35.js","content/units/u36.js","content/words-extra.js","css/base.css","css/components.css","css/tokens.css","css/views.css","fonts/atkinson-hyperlegible-next-latin.woff2","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/icon.svg","index.html","js/boot.js","js/core/answers.js","js/core/course.js","js/core/report.js","js/core/speech.js","js/core/srs.js","js/core/state.js","js/core/store.js","js/core/sync.js","js/core/text.js","js/core/util.js","js/core/words.js","js/main.js","js/ui/activity.js","js/ui/components.js","js/ui/dom.js","js/ui/icons.js","js/ui/install.js","js/ui/router.js","js/ui/sheet.js","js/ui/shell.js","js/ui/stage.js","js/views/course.js","js/views/home.js","js/views/ielts.js","js/views/lesson.js","js/views/me.js","js/views/practice.js","js/views/report.js","js/views/steps.js","js/views/words.js","manifest.json"];

// ---------- 從第三版（含）以前升級 ----------
// 舊版的離線程式每次都先連網路，中間又隔著瀏覽器自己的快取，換版的那幾分鐘可能拿到新舊混在一起的檔案。
// 所以看到舊版留下的快取（名字像 english-coach-v5）時不等使用者按「更新」：
// 檔案下載好就直接接手，並把還停在舊版畫面的分頁重新載入。
const LEGACY = /^english-coach-v\d+$/;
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
