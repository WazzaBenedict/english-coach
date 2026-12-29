// 學習進度：讀取、升級、儲存。進度存在瀏覽器的 localStorage，同步模組會另外存一份到私人 Gist。
import { dateStr, dayNum, dayToStr, emit, notify } from './util.js';
import { PHASES } from '../../data/plan.js';

export const KEY = 'english-coach-v1';          // 沿用舊名稱，舊進度才讀得到
export const BACKUP_KEY = 'english-coach-backup'; // 升級前的原始進度
export const DEVICE_KEY = 'english-coach-device'; // 只屬於這台裝置的偏好，不同步
export const VERSION = 4;

/** 第三版的卡片代號到第四版的對應（改成英式拼字的字） */
export const CARD_RENAMES = { practice: 'practise' };

const storage = () => { try { return globalThis.localStorage || null; } catch { return null; } };

export function defaults() {
  return {
    v: VERSION,
    start: dateStr(),
    settings: { rate: 0.8, pitch: 0.9, accent: 'GB', voice: '', newPerDay: 10, showZh: true, marks: true, onboarded: false, daily: 0 },
    cards: {},      // 卡片代號 -> { due, ivl, ease, reps, t }
    custom: [],     // 自訂單字 { word, zh, ex, t }
    log: {},        // 日期 -> { done: {任務:true}, reviews, newCount, sec }
    grammar: {},    // 文法課代號 -> 最佳答對題數
    dialogs: {},    // 場景代號 -> true（上完整合課）
    essays: {},     // 題目索引 -> 文字
    cando: {},      // 場景代號 -> 自評 1 到 3
    pairs: {},      // 辨音題代號 -> { n 作答次數, ok 答對次數, t 最後作答時間 }
    answers: {},    // 題目代號 -> { n 作答次數, bad 答錯次數, run 連續答對次數, t 最後作答時間 }（見 core/answers.js）
    misses: {},     // 聽寫時漏掉或寫錯的字 -> 次數
    steps: {},      // 步驟代號 -> { n 做完次數, skip 跳過次數, sec 花的秒數 }
    lessonN: 0,     // 已完成的課數
    lessonDate: '', // 最後完成課程的日期
    lessonStep: null, // 進行中的課：{ n, i, types, v }
    week: null,     // App 以外的每週練習：{ id, done: {key:true} }
    essayT: {},     // 題目索引 -> 最後修改時間（同步用）
    removed: {},    // 已刪除的自訂單字 -> 刪除時間（同步用）
    settingsT: 0,   // 設定最後修改時間（同步用）
    updatedAt: 0,
    resetAt: 0,     // 最後一次清除全部進度的時間（同步用）
  };
}

/** 把舊版進度升級到目前版本。可以重複執行，結果一樣。 */
export function migrate(raw) {
  const s = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const from = s.v || 3;
  if (from < 4) {
    if (s.cards) {
      for (const [a, b] of Object.entries(CARD_RENAMES)) {
        if (!s.cards[a]) continue;
        if (!s.cards[b]) s.cards[b] = s.cards[a];
        delete s.cards[a];
      }
    }
    // 第三版上完 96 課後的複習課不算數，第四版從第 97 課接第三冊
    if ((s.lessonN || 0) > 96) s.lessonN = 96;
    s.lessonStep = null;
  }
  s.v = Math.max(VERSION, from);
  return s;
}

const OBJECT_FIELDS = ['cards', 'log', 'grammar', 'dialogs', 'essays', 'cando', 'pairs', 'answers', 'misses', 'steps', 'essayT', 'removed'];

/** 補齊缺少的欄位，修掉型別不對的欄位 */
export function normalize(saved) {
  const base = defaults();
  const s = Object.assign({}, base, saved);
  s.settings = Object.assign({}, base.settings, saved && typeof saved.settings === 'object' ? saved.settings : {});
  for (const k of OBJECT_FIELDS) if (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k])) s[k] = {};
  if (!Array.isArray(s.custom)) s.custom = [];
  s.lessonN = Math.max(0, Math.floor(Number(s.lessonN) || 0));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s.start || '')) s.start = base.start;
  return s;
}

export function loadState() {
  const st = storage();
  let saved;
  let text = null;
  try { text = st ? st.getItem(KEY) : null; saved = JSON.parse(text || '{}') || {}; } catch { saved = {}; }
  if (text && typeof saved === 'object' && (saved.v || 3) < VERSION) {
    try { if (!st.getItem(BACKUP_KEY)) st.setItem(BACKUP_KEY, text); } catch { /* 備份放不下就略過 */ }
  }
  return normalize(migrate(saved));
}

/** 目前的進度。會被整個換掉（同步合併、匯入、清除），所以一律用 S.xxx 讀，不要另外存參考。 */
export let S = loadState();

export function replaceState(next) { S = normalize(migrate(next)); }

export function saveLocal() {
  const st = storage();
  try { if (st) st.setItem(KEY, JSON.stringify(S)); } catch { notify('無法儲存進度，請檢查瀏覽器的儲存空間或隱私設定'); }
}

export function save() {
  S.updatedAt = Date.now();
  saveLocal();
  emit('saved');
}

export function saveSettings() { S.settingsT = Date.now(); save(); }

/** 清除全部進度。同步開啟時，其他裝置也會跟著清除。 */
export function resetAll() {
  const st = storage();
  try { if (st) st.removeItem(KEY); } catch { /* 忽略 */ }
  S = normalize({});
  S.resetAt = S.updatedAt = Date.now();
  saveLocal();
}

export const isBackup = (data) => !!data && typeof data === 'object' && !!data.cards && typeof data.cards === 'object' && !!data.settings;

// ---------- 這台裝置的偏好（主題、字體大小），不跟著同步 ----------
export const device = Object.assign({ theme: 'auto', scale: 0, installHint: 0 }, (() => {
  try { return JSON.parse((storage() && storage().getItem(DEVICE_KEY)) || '{}') || {}; } catch { return {}; }
})());

export function saveDevice() {
  try { const st = storage(); if (st) st.setItem(DEVICE_KEY, JSON.stringify(device)); } catch { /* 忽略 */ }
  emit('device');
}

// ---------- 每日紀錄 ----------
export function todayLog() {
  const d = dateStr();
  if (!S.log[d]) S.log[d] = { done: {}, reviews: 0, newCount: 0, sec: 0 };
  return S.log[d];
}

export function markTask(id, onOff = true) {
  const l = todayLog();
  if (onOff) l.done[id] = true; else delete l.done[id];
  save();
}

/** 累計今天的學習秒數 */
export function addStudyTime(sec) {
  if (!(sec > 0)) return;
  const l = todayLog();
  l.sec = Math.round((l.sec || 0) + sec);
  save();
}

/** 這一天有沒有練習 */
export const isActive = (date) => {
  const l = S.log[date];
  return !!l && (Object.keys(l.done || {}).length > 0 || l.reviews > 0);
};

/** 連續天數。今天還沒做不算中斷；中間休息一天也不中斷（研究顯示漏一天對習慣影響很小）。 */
export function streak() {
  const active = (n) => isActive(dayToStr(n));
  let n = dayNum();
  let count = 0;
  if (!active(n)) n--;
  for (;;) {
    if (active(n)) { count++; n--; } else if (count && active(n - 1)) n--; else break;
  }
  return count;
}

export function totals() {
  const days = Object.keys(S.log).filter(isActive);
  const sec = Object.values(S.log).reduce((sum, l) => sum + (l.sec || 0), 0);
  const reviews = Object.values(S.log).reduce((sum, l) => sum + (l.reviews || 0), 0);
  return { days: days.length, minutes: Math.round(sec / 60), reviews };
}

// ---------- App 以外的每週練習（星期一換新的一週） ----------
export const weekId = () => Math.floor((dayNum() + 3) / 7);

export function weekDone() { return S.week && S.week.id === weekId() ? S.week.done : {}; }

export function setWeekDone(key, onOff) {
  if (!S.week || S.week.id !== weekId()) S.week = { id: weekId(), done: {} };
  if (onOff) S.week.done[key] = true; else delete S.week.done[key];
  save();
}

// ---------- 第幾週、哪個階段 ----------
export function currentWeek() { return Math.max(1, Math.floor((dayNum() - dayNum(S.start)) / 7) + 1); }

export function currentPhase() {
  const w = currentWeek();
  return PHASES.find((p) => w >= p.weeks[0] && w <= p.weeks[1]) || PHASES[PHASES.length - 1];
}
