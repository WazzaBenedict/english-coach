// 小工具：日期、亂數、事件。這一層不碰畫面，Node 裡也能跑。

export const pad = (n) => String(n).padStart(2, '0');

/** 今天（或指定日期）的 YYYY-MM-DD，用裝置的本地時區 */
export const dateStr = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** 把 YYYY-MM-DD 換成從 1970-01-01 起算的天數，方便做日期加減 */
export const dayNum = (s = dateStr()) => {
  const [y, m, d] = s.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 864e5);
};

/** dayNum 的反函式 */
export const dayToStr = (n) => {
  const d = new Date(n * 864e5);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
};

export const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const pick = (a) => a[Math.floor(Math.random() * a.length)];

export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

/**
 * 表裡真的有這一項。用使用者打的字當索引時要用它：
 * 字可能剛好是物件內建的名稱（例如 constructor），直接寫 obj[key] 會查到不相干的東西。
 */
export const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

export const fmtTime = (s) => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;

/** 把分鐘數寫成「1 小時 20 分」 */
export const fmtMinutes = (min) => {
  const m = Math.round(min);
  if (m < 60) return `${m} 分鐘`;
  return m % 60 ? `${Math.floor(m / 60)} 小時 ${m % 60} 分` : `${m / 60} 小時`;
};

// ---------- 事件 ----------
// core 層用事件通知畫面（例如要顯示提示訊息、進度已儲存），不直接依賴 ui 層。
const bus = new EventTarget();

export const emit = (name, detail) => { bus.dispatchEvent(Object.assign(new Event(name), { detail })); };

/** 訂閱事件，回傳取消訂閱的函式 */
export const on = (name, fn) => {
  const h = (e) => fn(e.detail);
  bus.addEventListener(name, h);
  return () => bus.removeEventListener(name, h);
};

/** 請畫面顯示一則提示訊息 */
export const notify = (msg) => emit('toast', msg);
