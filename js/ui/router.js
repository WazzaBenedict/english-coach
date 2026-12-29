// 路由：網址 # 後面的路徑決定顯示哪個頁面。
// 每個頁面是一個函式 view(ctx)，把內容放進 ctx.root。
import { h, mount, $ } from './dom.js';
import { btn } from './components.js';
import { closeSheets } from './sheet.js';
import { setTab } from './shell.js';
import { flushStudyTime, setCounting } from './activity.js';
import { stopAllAudio } from '../core/speech.js';

const routes = new Map();
let cleanups = [];
let currentDef = null;
let first = true;

/**
 * 登記頁面。table: { 路徑第一段: { view, tab 所屬分頁, title 標題, study 算不算學習時間, live 同步後可不可以重畫 } }
 */
export function defineRoutes(table) { for (const [name, def] of Object.entries(table)) routes.set(name, def); }

export function parseHash(hash = location.hash) {
  return hash.replace(/^#\/?/, '').split('/').map((p) => { try { return decodeURIComponent(p); } catch { return p; } });
}

/** 前往某一頁。已經在那一頁就重畫。 */
export function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }

function runCleanups() {
  const list = cleanups;
  cleanups = [];
  for (const fn of list) { try { fn(); } catch (err) { console.error(err); } }
}

function errorView(err) {
  return h('section.card.stack', h('h1', { tabindex: '-1' }, '這一頁出了點問題'),
    h('p.muted', '你的學習進度沒有受影響。請重新整理再試一次；如果一直發生，可以到「我的」→「設定」匯出備份。'),
    h('p.small.muted', String((err && err.message) || err)),
    h('div.row', btn('重新整理', { kind: 'primary', icon: 'refresh-cw', onclick: () => location.reload() }), h('a.btn', { href: '#/' }, '回首頁')));
}

/** 畫出目前網址對應的頁面。opt.keepScroll 為 true 時保留捲動位置（同一頁重畫用）。 */
export function render(opt = {}) {
  flushStudyTime();
  runCleanups();
  stopAllAudio();
  if (!opt.keepScroll) closeSheets();
  const parts = parseHash();
  const name = parts[0] || '';
  const def = routes.get(name) || routes.get('');
  const app = $('#app');
  const root = h('div.view');
  const y = window.scrollY;
  let mode = 'page';
  const ctx = {
    root,
    name,
    args: routes.has(name) ? parts.slice(1) : [],
    onLeave: (fn) => cleanups.push(fn),
    title: (t) => { document.title = t ? `${t} · English Coach` : 'English Coach'; },
    mode: (m) => { mode = m; document.body.dataset.mode = m; },
    redraw: () => render({ keepScroll: true }),
  };
  document.body.dataset.mode = 'page';
  ctx.title(def.title || '');
  mount(app, root);
  if (opt.keepScroll) root.style.animation = 'none';
  try { def.view(ctx); } catch (err) { console.error(err); document.body.dataset.mode = 'page'; mount(root, errorView(err)); }
  currentDef = def;
  setTab(mode === 'focus' ? '' : def.tab);
  setCounting(!!def.study);
  if (opt.keepScroll) window.scrollTo(0, y);
  else {
    window.scrollTo(0, 0);
    // 換頁後把焦點移到標題，螢幕閱讀器才會唸出新頁面
    if (!first) { const h1 = $('h1', root); if (h1) h1.focus({ preventScroll: true }); }
  }
  first = false;
}

/**
 * 目前的頁面在資料更新後可以安全重畫的話就重畫。
 * 不重畫的情況：正在練習的頁面、開著面板、專注畫面（第一次開啟時首頁顯示的開始設定也是，重畫會跳回第一步）。
 */
export function refreshIfLive() {
  if (!currentDef || !currentDef.live || document.body.dataset.mode === 'focus' || document.querySelector('dialog[open]')) return;
  render({ keepScroll: true });
}

export function initRouter() {
  window.addEventListener('hashchange', () => render());
  // 點到「目前這一頁」的連結時網址不會變，瀏覽器不會通知，所以自己重畫。
  // 例如上完一課後按「再上一堂」（網址一樣是 #/lesson），或再按一次目前的分頁回到最上面。
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target instanceof Element ? e.target.closest('a[href^="#/"]') : null;
    if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); render(); }
  });
  render();
}
