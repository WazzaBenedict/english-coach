// 啟動：登記所有頁面、畫出外框、接上同步與離線功能。
import { $ } from './ui/dom.js';
import { initShell } from './ui/shell.js';
import { defineRoutes, initRouter, refreshIfLive, parseHash } from './ui/router.js';
import { initActivity } from './ui/activity.js';
import { initInstall } from './ui/install.js';
import { toast } from './ui/sheet.js';
import { on, emit } from './core/util.js';
import { Sync, SYNC_KEY } from './core/sync.js';
import { KEY, EPOCH_KEY, absorbStorage } from './core/store.js';
import { homeView, startView } from './views/home.js';
import { lessonView } from './views/lesson.js';
import { courseView } from './views/course.js';
import { wordsView, reviewView, wordlistView, packsView } from './views/words.js';
import { practiceView, listenView, dictationView, numbersView, talkView, soundsView, grammarView, readView, sosView } from './views/practice.js';
import { ieltsView } from './views/ielts.js';
import { meView, statsView, planView, settingsView } from './views/me.js';
import { reportView } from './views/report.js';

// tab：亮起哪個分頁；study：停留時間算不算學習時間；live：同步帶來新資料時可以直接重畫
const ROUTES = {
  '': { view: homeView, tab: 'today', title: '', live: true },
  start: { view: startView, tab: '', title: '開始設定' },
  lesson: { view: lessonView, tab: '', title: '上課', study: true },
  course: { view: courseView, tab: 'course', title: '課程', live: true },
  words: { view: wordsView, tab: 'words', title: '單字', live: true },
  review: { view: reviewView, tab: 'words', title: '複習', study: true },
  wordlist: { view: wordlistView, tab: 'words', title: '單字表' },
  packs: { view: packsView, tab: 'words', title: '主題字包', live: true },
  practice: { view: practiceView, tab: 'practice', title: '練習', live: true },
  listen: { view: listenView, tab: 'practice', title: '辨音', study: true },
  dictation: { view: dictationView, tab: 'practice', title: '聽寫', study: true },
  numbers: { view: numbersView, tab: 'practice', title: '數字聽力', study: true },
  talk: { view: talkView, tab: 'practice', title: '會話場景', study: true },
  sounds: { view: soundsView, tab: 'practice', title: '發音嘴型', study: true },
  grammar: { view: grammarView, tab: 'practice', title: '文法', study: true },
  read: { view: readView, tab: 'practice', title: '短文閱讀', study: true },
  sos: { view: sosView, tab: 'practice', title: '救急句' },
  ielts: { view: ieltsView, tab: 'practice', title: 'IELTS', study: true },
  me: { view: meView, tab: 'me', title: '我的', live: true },
  stats: { view: statsView, tab: 'me', title: '學習統計', live: true },
  report: { view: reportView, tab: 'me', title: '學習報告', live: true },
  plan: { view: planView, tab: 'me', title: '學習路線', live: true },
  settings: { view: settingsView, tab: 'me', title: '設定' },
};
defineRoutes(ROUTES);

initShell();
initActivity();
initInstall(refreshIfLive);
initRouter();

// 「跳到主要內容」：不改網址，直接把焦點移到內容
$('#skip').addEventListener('click', (e) => { e.preventDefault(); $('#app').focus(); });

// ---------- 同一台裝置的其他視窗 ----------
// 主畫面的 App 和瀏覽器分頁可能同時開著，它們共用同一份進度。
// 另一個視窗存了進度，這個視窗就把它接進來並更新畫面，免得之後用舊的蓋掉新的。
const fromOtherWindow = () => { if (absorbStorage()) emit('synced'); };
window.addEventListener('storage', (e) => {
  if (e.key === SYNC_KEY || e.key === null) Sync.reload();
  if (e.key === KEY || e.key === EPOCH_KEY || e.key === null) fromOtherWindow();
});
window.addEventListener('pageshow', (e) => { if (e.persisted) fromOtherWindow(); });

// ---------- 同步 ----------
on('synced', refreshIfLive);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') { Sync.flush(); return; }
  fromOtherWindow();   // 在背景時可能沒收到其他視窗的通知，回到前景再對一次
  Sync.run();
});
window.addEventListener('online', () => Sync.run());
window.addEventListener('pagehide', () => Sync.flush());
Sync.run();

// ---------- 沒接住的錯誤 ----------
let warned = 0;
const warn = (err) => {
  console.error(err);
  if (Date.now() - warned < 10000) return;
  warned = Date.now();
  toast('發生了一點問題。如果畫面不正常，請重新整理。', { action: { label: '重新整理', onclick: () => location.reload() } });
};
window.addEventListener('error', (e) => { if (e.error) warn(e.error); });
window.addEventListener('unhandledrejection', (e) => warn(e.reason));

// ---------- 離線功能與更新提示 ----------
// 只在正式網址（https）啟用。本機開發時不快取，改了檔案重新整理就看得到。
// 本機要測離線功能時，在瀏覽器主控台執行 localStorage.setItem('english-coach-dev-sw', '1') 再重新整理。
const swAllowed = () => { try { return location.protocol === 'https:' || localStorage.getItem('english-coach-dev-sw') === '1'; } catch { return false; } };
if ('serviceWorker' in navigator && swAllowed()) {
  const sw = navigator.serviceWorker;
  let reloading = false;
  let hadController = !!sw.controller;
  // 現在負責的是不是第三版（含）以前的離線程式：看它留下的快取名稱，和 sw.js 用同一條規則。
  // 是的話，新的離線程式會自己接手（見 tools/gen-sw.mjs），這個畫面已經是新版，不用提示也不用重新載入。
  let fromLegacy = (window.caches ? caches.keys() : Promise.resolve([])).then((keys) => keys.some((k) => /^english-coach-v\d+$/.test(k))).catch(() => false);

  /** 新版本下載好了：問使用者要不要現在換上 */
  const ready = async (worker) => {
    if (!sw.controller) return;   // 第一次安裝，不需要提示
    if (await fromLegacy) { worker.postMessage('skip-waiting'); return; }
    toast('有新版本可以用了', { ms: 0, action: { label: '更新', onclick: () => worker.postMessage('skip-waiting') } });
  };

  sw.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
    if (reg.waiting) ready(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const worker = reg.installing;
      if (!worker) return;
      worker.addEventListener('statechange', () => { if (worker.state === 'installed') ready(worker); });
    });
    // 開著不關的時候，每小時檢查一次有沒有新版本；從背景回來時也檢查
    const check = () => { reg.update().catch(() => {}); };
    setInterval(check, 3600000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
  }).catch(() => { /* 離線功能不是必要的 */ });

  sw.addEventListener('controllerchange', async () => {
    const first = !hadController;
    const legacy = await fromLegacy;
    hadController = true;
    fromLegacy = Promise.resolve(false);
    // 第一次安裝，或從第三版接手：畫面已經是新的，不用重新載入
    if (first || legacy || reloading) return;
    reloading = true;
    // 正在上課或練習時不要打斷，等離開那一頁再重新載入
    const busy = () => !!(ROUTES[parseHash()[0]] || {}).study;
    if (!busy()) { location.reload(); return; }
    window.addEventListener('hashchange', () => { if (!busy()) location.reload(); });
  });
}
