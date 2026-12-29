// 學習進度：讀取、儲存、清除。進度存在瀏覽器的 localStorage，同步模組會另外存一份到私人 Gist。
// 進度的格式、升級與合併規則在 state.js。
import { dateStr, dayNum, dayToStr, emit, notify } from './util.js';
import { VERSION, CARD_RENAMES, defaults, migrate, normalize, isBackup, mergeStates } from './state.js';
import { PHASES } from '../../content/plan.js';

export { VERSION, CARD_RENAMES, defaults, migrate, normalize, isBackup };

export const KEY = 'english-coach-v1';          // 沿用舊名稱，舊進度才讀得到
export const BACKUP_KEY = 'english-coach-backup'; // 升級前的原始進度
export const DEVICE_KEY = 'english-coach-device'; // 只屬於這台裝置的偏好，不同步
export const EPOCH_KEY = 'english-coach-epoch';   // 這台裝置最後一次把進度「整份換掉」（清除、匯入覆蓋）的時間

const storage = () => { try { return globalThis.localStorage || null; } catch { return null; } };

// 同一台裝置可能同時開著兩個視窗（例如加到主畫面的 App 和瀏覽器分頁），它們共用同一份儲存空間。
// lastText 是這個視窗最後一次讀到或寫進去的內容，用來發現「另一個視窗存過新的進度」。
// epoch 是這個視窗看到的「整份換掉」記號，另一個視窗清除或匯入後會變。
let lastText = null;
let epoch = '';

export function loadState() {
  const st = storage();
  let saved;
  let text = null;
  let readable = true;
  try { text = st ? st.getItem(KEY) : null; saved = JSON.parse(text || '{}') || {}; } catch { saved = {}; readable = false; }
  const older = !!text && typeof saved === 'object' && (saved.v || 3) < VERSION;
  if (older) {
    try { if (!st.getItem(BACKUP_KEY)) st.setItem(BACKUP_KEY, text); } catch { /* 備份放不下就略過 */ }
  }
  lastText = text;
  try { epoch = (st && st.getItem(EPOCH_KEY)) || ''; } catch { epoch = ''; }
  const state = normalize(migrate(saved));
  // 舊版的進度升級後馬上存成新格式（升級前的原樣已經另外備份）。讀不出來的內容不動它，等真的有新進度才覆寫。
  if (older && readable && !Array.isArray(saved)) {
    try { const next = JSON.stringify(state); st.setItem(KEY, next); lastText = next; } catch { /* 存不進去就等下一次存檔 */ }
  }
  return state;
}

/** 目前的進度。會被整個換掉（同步合併、匯入、清除、另一個視窗存檔），所以一律用 S.xxx 讀，不要另外存參考。 */
export let S = loadState();

export function replaceState(next) { S = normalize(migrate(next)); }

/**
 * 把另一個視窗存的進度接進來，免得這個視窗用舊的蓋掉新的。
 * 平常是合併；另一個視窗清除過進度或整份匯入時，這個視窗手上的作廢，直接換成儲存空間裡的那一份。
 * 回傳這個視窗的進度有沒有因此改變。
 */
export function absorbStorage() {
  const st = storage();
  if (!st) return false;
  let text;
  let mark;
  try { text = st.getItem(KEY); mark = st.getItem(EPOCH_KEY) || ''; } catch { return false; }
  if (mark !== epoch) { S = loadState(); return true; }
  if (!text || text === lastText) return false;
  let other;
  try { other = JSON.parse(text); } catch { return false; }
  lastText = text;
  const before = JSON.stringify(S);
  S = normalize(mergeStates(S, other));
  return JSON.stringify(S) !== before;
}

export function saveLocal() {
  const st = storage();
  if (!st) return;
  try {
    absorbStorage();
    lastText = JSON.stringify(S);
    st.setItem(KEY, lastText);
  } catch { notify('無法儲存進度，請檢查瀏覽器的儲存空間或隱私設定'); }
}

export function save() {
  S.updatedAt = Date.now();
  saveLocal();
  emit('saved');
}

export function saveSettings() { S.settingsT = Date.now(); save(); }

/** 整份換掉之前先做：清掉儲存空間裡的舊進度，並讓這台裝置的其他視窗知道手上的那份作廢了 */
function wipe() {
  const st = storage();
  epoch = Date.now() + '-' + Math.random().toString(36).slice(2, 8);   // 加亂數：同一毫秒內換兩次也分得出來
  lastText = null;
  try { if (st) { st.removeItem(KEY); st.setItem(EPOCH_KEY, epoch); } } catch { /* 忽略 */ }
}

/**
 * 清除全部進度。
 * shared 為 true（同步開著）時記下清除時間，其他裝置同步後也會跟著清除。
 * 沒開同步時只清這台裝置，不留清除時間：之後連上同步時，雲端的進度會合併回來，不會被這次清除波及。
 */
export function resetAll(shared = false) {
  const resetAt = shared ? Date.now() : (S.resetAt || 0);
  wipe();
  S = normalize({});
  S.resetAt = resetAt;
  S.updatedAt = Date.now();
  saveLocal();
}

/** 用匯入的備份整份取代目前的進度（沒開同步時用） */
export function restore(data) {
  wipe();
  S = normalize(migrate(data));
  saveLocal();
}

// ---------- 這台裝置的偏好（主題、字體大小、朗讀的聲音），不跟著同步 ----------
export const device = Object.assign({ theme: 'auto', scale: 0, installHint: 0 }, (() => {
  try { return JSON.parse((storage() && storage().getItem(DEVICE_KEY)) || '{}') || {}; } catch { return {}; }
})());

const writeDevice = () => { try { const st = storage(); if (st) st.setItem(DEVICE_KEY, JSON.stringify(device)); } catch { /* 忽略 */ } };

export function saveDevice() {
  writeDevice();
  emit('device');
}

// 朗讀用哪個聲音：每台裝置、每個瀏覽器有的聲音都不一樣，所以跟著裝置走，不同步。
// 以前存在進度的設定裡，第一次先沿用那個選擇。
if (typeof device.voice !== 'string') {
  device.voice = typeof S.settings.voice === 'string' ? S.settings.voice : '';
  if (device.voice) writeDevice();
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

/**
 * 連續天數。中間休息一天不中斷（研究顯示漏一天對習慣影響很小），連續兩天沒做才歸零。
 * 今天還沒做不算；昨天休息、今天還沒做時也還沒中斷，照樣顯示原本的天數。
 */
export function streak() {
  const active = (n) => isActive(dayToStr(n));
  let n = dayNum();
  let count = 0;
  if (!active(n)) n--;
  if (!active(n) && n === dayNum() - 1) n--;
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
  // 記下最後一次改的時間：同步時才分得出「後來取消了」和「另一台裝置還沒打勾」
  S.week.t = Object.assign({}, S.week.t, { [key]: Date.now() });
  save();
}

// ---------- 第幾週、哪個階段 ----------
export function currentWeek() { return Math.max(1, Math.floor((dayNum() - dayNum(S.start)) / 7) + 1); }

export function currentPhase() {
  const w = currentWeek();
  return PHASES.find((p) => w >= p.weeks[0] && w <= p.weeks[1]) || PHASES[PHASES.length - 1];
}
