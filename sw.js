// 這個檔案由 tools/gen-sw.mjs 產生，請不要手動修改。
// 離線功能：第一次開啟時把整個 App 存到裝置上，之後不用網路也能開。
// 有新版本時，新的檔案會先在背景下載好，等使用者按「更新」或下次重新開啟 App 才換上，
// 所以一堂課上到一半不會被打斷，也不會新舊檔案混用。
const VERSION = 'ffbdee6b24d5';
const CACHE = 'english-coach-' + VERSION;
const FILES = ["css/base.css","css/components.css","css/tokens.css","css/views.css","data/course.js","data/glossary.js","data/grammar.js","data/ielts.js","data/packs.js","data/plan.js","data/sounds.js","data/units/u01.js","data/units/u02.js","data/units/u03.js","data/units/u04.js","data/units/u05.js","data/units/u06.js","data/units/u07.js","data/units/u08.js","data/units/u09.js","data/units/u10.js","data/units/u11.js","data/units/u12.js","data/units/u13.js","data/units/u14.js","data/units/u15.js","data/units/u16.js","data/units/u17.js","data/units/u18.js","data/units/u19.js","data/units/u20.js","data/units/u21.js","data/units/u22.js","data/units/u23.js","data/units/u24.js","data/words-extra.js","fonts/atkinson-hyperlegible-next-latin.woff2","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/icon.svg","index.html","js/core/answers.js","js/core/course.js","js/core/report.js","js/core/speech.js","js/core/srs.js","js/core/store.js","js/core/sync.js","js/core/text.js","js/core/util.js","js/core/words.js","js/main.js","js/theme.js","js/ui/activity.js","js/ui/components.js","js/ui/dom.js","js/ui/icons.js","js/ui/install.js","js/ui/router.js","js/ui/sheet.js","js/ui/shell.js","js/ui/stage.js","js/views/course.js","js/views/home.js","js/views/ielts.js","js/views/lesson.js","js/views/me.js","js/views/practice.js","js/views/report.js","js/views/steps.js","js/views/words.js","manifest.json"];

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
