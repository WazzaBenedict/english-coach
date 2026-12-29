// 外框：導覽列、頂列按鈕、同步狀態、主題與字體大小。
import { h, add, icon, mount, $, $$ } from './dom.js';
import { iconBtn } from './components.js';
import { toast } from './sheet.js';
import { on } from '../core/util.js';
import { device, saveDevice } from '../core/store.js';
import { dueCount } from '../core/srs.js';
import { Sync } from '../core/sync.js';

export const TABS = [
  ['today', '#/', '今日', 'house'],
  ['course', '#/course', '課程', 'map'],
  ['words', '#/words', '單字', 'layers'],
  ['practice', '#/practice', '練習', 'dumbbell'],
  ['me', '#/me', '我的', 'user'],
];

// ---------- 主題與字體大小（只存在這台裝置） ----------
const darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

export function applyDevice() {
  const root = document.documentElement;
  const dark = device.theme === 'dark' || (device.theme !== 'light' && !!darkQuery && darkQuery.matches);
  root.dataset.theme = dark ? 'dark' : 'light';
  if (device.scale) root.dataset.scale = String(device.scale); else delete root.dataset.scale;
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#0c111d' : '#f4f6fb');
}

export function setTheme(theme) { device.theme = theme; saveDevice(); }
export function setScale(scale) { device.scale = scale; saveDevice(); }

// ---------- 同步狀態 ----------
function syncLabel() {
  const st = Sync.state();
  return st === 'off' ? '同步未開啟' : st === 'busy' ? '同步中' : st === 'error' ? '同步失敗：' + Sync.lastErr : Sync.text();
}

let syncBtn = null;
let syncLink = null;

function drawActions() {
  syncBtn = iconBtn('cloud-off', '同步', {
    onclick: async () => {
      if (!Sync.on) { location.hash = '#/settings/sync'; return; }
      await Sync.run();
      toast(Sync.lastErr ? '同步失敗：' + Sync.lastErr : '同步完成');
    },
  });
  syncLink = h('a.side-link', { href: '#/settings/sync' });
  const bar = $('#appbar-actions');
  if (bar) mount(bar, syncBtn, h('a.icon-btn', { href: '#/sos', 'aria-label': '聽不懂時的救急句', title: '聽不懂時的救急句' }, icon('life-buoy')));
  const foot = $('#side-foot');
  if (foot) mount(foot, h('a.side-link', { href: '#/sos' }, icon('life-buoy'), h('span', '救急句')), syncLink);
  updateSync();
}

/** 更新同步圖示。只改內容不換掉按鈕，鍵盤焦點才不會跑掉。 */
function updateSync() {
  const st = Sync.state();
  if (syncBtn) {
    const label = syncLabel();
    mount(syncBtn, icon(st === 'off' ? 'cloud-off' : 'cloud'), st === 'off' ? null : h('span.dot' + (st === 'busy' ? '.busy' : st === 'error' ? '.error' : '')));
    syncBtn.setAttribute('aria-label', label);
    syncBtn.title = label;
  }
  if (syncLink) mount(syncLink, icon(st === 'off' ? 'cloud-off' : st === 'error' ? 'triangle-alert' : 'cloud'), h('span', st === 'off' ? '同步未開啟' : st === 'error' ? '同步失敗' : Sync.text()));
}

// ---------- 導覽 ----------
let currentTab = '';

function drawNav() {
  mount($('#nav'), TABS.map(([key, href, label, ico]) =>
    h('a', { href, dataset: { tab: key }, 'aria-current': key === currentTab ? 'page' : null }, h('span.tab-ico', icon(ico)), h('span', label))));
  updateBadge();
}

/** 單字分頁上的待複習張數。只換數字，不重畫整列，免得鍵盤焦點跑掉。 */
function updateBadge() {
  const slot = $('#nav a[data-tab="words"] .tab-ico');
  if (!slot) return;
  const due = dueCount();
  const old = $('.badge', slot);
  const text = due > 99 ? '99+' : String(due);
  if (!due) { if (old) old.remove(); return; }
  if (old) { old.textContent = text; old.setAttribute('aria-label', `${due} 張待複習`); } else add(slot, h('span.badge', { 'aria-label': `${due} 張待複習` }, text));
}

/** 標出目前所在的分頁 */
export function setTab(tab) {
  currentTab = tab || '';
  $$('#nav a').forEach((a) => { if (a.dataset.tab === currentTab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
}

export function initShell() {
  applyDevice();
  drawNav();
  drawActions();
  on('device', applyDevice);
  if (darkQuery) darkQuery.addEventListener('change', applyDevice);
  on('saved', updateBadge);
  on('synced', updateBadge);
  on('sync-status', updateSync);
  const bar = $('#appbar');
  const onScroll = () => { if (bar) bar.classList.toggle('scrolled', window.scrollY > 4); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}
