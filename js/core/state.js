// 進度的格式：預設值、舊版升級、把壞掉的資料修好、合併兩份進度。
// 這個檔案只處理資料本身，不碰瀏覽器的儲存空間，也不知道「目前的進度」是哪一份（那是 store.js 的事）。
import { dateStr, own } from './util.js';

export const VERSION = 4;

/** 第三版的卡片代號到第四版的對應（第四版的教材改用英式拼字） */
export const CARD_RENAMES = { practice: 'practise', neighbor: 'neighbour', realize: 'realise', behavior: 'behaviour', analyze: 'analyse' };

const DAY_MS = 864e5;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const isNum = (x) => typeof x === 'number' && Number.isFinite(x);
const clone = (x) => JSON.parse(JSON.stringify(x));

export function defaults() {
  return {
    v: VERSION,
    start: dateStr(),
    // 朗讀用哪個聲音不在這裡：每台裝置的聲音都不一樣，存在裝置偏好裡（見 store.js 的 device）
    settings: { rate: 0.8, pitch: 0.9, accent: 'GB', newPerDay: 10, showZh: true, marks: true, onboarded: false, daily: 0 },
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
    week: null,     // App 以外的每週練習：{ id, done: {key:true}, t: {key: 最後一次打勾或取消的時間} }
    essayT: {},     // 題目索引 -> 最後修改時間（同步用）
    removed: {},    // 已刪除的自訂單字 -> 刪除時間（同步用）
    settingsT: 0,   // 設定最後修改時間（同步用）
    updatedAt: 0,
    resetAt: 0,     // 最後一次「連同其他裝置一起清除」的時間（同步用）。只清這台裝置時不記。
  };
}

/** 把舊版進度升級到目前版本。可以重複執行，結果一樣。 */
export function migrate(raw) {
  const s = isObj(raw) ? raw : {};
  const from = Number(s.v) > 0 ? Number(s.v) : 3;
  // 卡片改名不看版本，每次都做：還沒更新的舊裝置同步時會把舊代號帶回來
  if (isObj(s.cards)) {
    for (const [a, b] of Object.entries(CARD_RENAMES)) {
      if (!(a in s.cards)) continue;
      const old = s.cards[a];
      const cur = s.cards[b];
      if (isObj(old) && (!isObj(cur) || (old.t || 0) > (cur.t || 0))) s.cards[b] = old;
      delete s.cards[a];
    }
  }
  if (from < 4) {
    // 第三版上完 96 課後的複習課不算數，第四版從第 97 課接第三冊
    if ((s.lessonN || 0) > 96) s.lessonN = 96;
    s.lessonStep = null;
  }
  s.v = Math.max(VERSION, from);
  return s;
}

// ---------- 把壞掉的資料修好 ----------
// 進度會從別的地方進來（匯入的備份檔、雲端的同步檔、舊版留下的資料）。
// 只要有一筆格式不對，畫面就可能整個打不開，所以進來的資料一律先整理過。

/** 物件的每一項用 fix 檢查，回傳 undefined 的丟掉。不是物件就當成空的。 */
const each = (o, fix) => {
  const out = {};
  if (isObj(o)) for (const [k, v] of Object.entries(o)) { if (k === '__proto__') continue; const r = fix(v, k); if (r !== undefined) out[k] = r; }
  return out;
};

/** 不是數字就當 0，再限制在範圍內 */
const num = (x, lo = 0, hi = Infinity) => (isNum(x) ? Math.min(hi, Math.max(lo, x)) : lo);

/** 數字欄位：must 裡的一定要有，may 裡的有才修 */
const fixNums = (o, must, may = []) => {
  const out = Object.assign({}, o);
  for (const k of must) out[k] = num(o[k]);
  for (const k of may) if (k in o) out[k] = num(o[k]);
  return out;
};

/**
 * 修掉格式不對的欄位，回傳新的物件。只修有出現的欄位，不補預設值（補預設值是 normalize 的事）。
 * 時間戳記比現在晚超過一天的，當成裝置時鐘不準：一般的改成現在，「清除時間」直接不算（免得把所有資料都清掉）。
 */
export function sanitize(raw) {
  if (!isObj(raw)) return {};
  const s = Object.assign({}, raw);
  const now = Date.now();
  const stamp = (x) => { const t = num(x); return t > now + DAY_MS ? now : t; };
  const withT = (o) => ('t' in o ? Object.assign(o, { t: stamp(o.t) }) : o);
  const has = (k) => k in s;

  if (has('cards')) {
    s.cards = each(s.cards, (c) => (isObj(c)
      ? withT(Object.assign({}, c, { due: num(c.due), ivl: num(c.ivl), ease: isNum(c.ease) ? Math.min(5, Math.max(1.3, c.ease)) : 2.5, reps: num(c.reps) }))
      : undefined));
  }
  if (has('custom')) {
    const byWord = new Map();
    for (const c of Array.isArray(s.custom) ? s.custom : []) {
      if (!isObj(c) || typeof c.word !== 'string' || !c.word.trim()) continue;
      const w = Object.assign({}, c, { word: c.word.trim(), zh: typeof c.zh === 'string' ? c.zh : '', ex: typeof c.ex === 'string' ? c.ex : '', t: stamp(c.t) });
      const k = w.word.toLowerCase();
      if (!byWord.has(k) || w.t > byWord.get(k).t) byWord.set(k, w);
    }
    s.custom = [...byWord.values()];
  }
  if (has('log')) {
    s.log = each(s.log, (l, d) => (isObj(l) && DATE.test(d)
      ? Object.assign(fixNums(l, ['reviews', 'newCount'], ['sec']), { done: each(l.done, (v) => (v ? true : undefined)) })
      : undefined));
  }
  if (has('answers')) s.answers = each(s.answers, (a) => (isObj(a) ? withT(fixNums(a, ['n', 'bad'], ['run'])) : undefined));
  if (has('pairs')) s.pairs = each(s.pairs, (p) => (isObj(p) ? withT(fixNums(p, ['n', 'ok'])) : undefined));
  if (has('steps')) s.steps = each(s.steps, (x) => (isObj(x) ? fixNums(x, ['n', 'skip', 'sec']) : undefined));
  for (const k of ['grammar', 'cando', 'misses']) if (has(k)) s[k] = each(s[k], (v) => (isNum(v) ? v : undefined));
  for (const k of ['essayT', 'removed']) if (has(k)) s[k] = each(s[k], (v) => (isNum(v) ? stamp(v) : undefined));
  if (has('dialogs')) s.dialogs = each(s.dialogs, (v) => (v ? true : undefined));
  if (has('essays')) s.essays = each(s.essays, (v) => (typeof v === 'string' ? v : undefined));

  if (has('settings')) {
    if (!isObj(s.settings)) delete s.settings;
    else {
      const x = Object.assign({}, s.settings);
      const range = (k, lo, hi, int) => {
        if (!(k in x)) return;
        if (!isNum(x[k])) { delete x[k]; return; }
        x[k] = Math.min(hi, Math.max(lo, int ? Math.floor(x[k]) : x[k]));
      };
      range('rate', 0.1, 2); range('pitch', 0, 2); range('newPerDay', 0, 50, true); range('daily', 0, 1440, true);
      if ('accent' in x && x.accent !== 'GB' && x.accent !== 'US') delete x.accent;
      if ('voice' in x && typeof x.voice !== 'string') delete x.voice;
      for (const k of ['showZh', 'marks', 'onboarded']) if (k in x) x[k] = !!x[k];
      s.settings = x;
    }
  }

  if (has('lessonN')) s.lessonN = Math.max(0, Math.floor(Number(s.lessonN) || 0));
  if (has('lessonDate') && !(typeof s.lessonDate === 'string' && DATE.test(s.lessonDate))) s.lessonDate = '';
  if (has('lessonStep')) {
    const p = s.lessonStep;
    s.lessonStep = isObj(p) && Number.isInteger(p.n) && Number.isInteger(p.i) && p.i >= 0 && Array.isArray(p.types) && p.types.every((t) => typeof t === 'string') ? p : null;
  }
  if (has('week')) {
    const w = s.week;
    if (!isObj(w) || !isNum(w.id)) s.week = null;
    else {
      const t = each(w.t, (v) => (isNum(v) ? stamp(v) : undefined));
      s.week = Object.assign({ id: w.id, done: each(w.done, (v) => (v ? true : undefined)) }, Object.keys(t).length ? { t } : null);
    }
  }
  if (has('start') && !(typeof s.start === 'string' && DATE.test(s.start))) delete s.start;
  for (const k of ['settingsT', 'updatedAt']) if (has(k)) s[k] = stamp(s[k]);
  if (has('resetAt')) { const r = num(s.resetAt); s.resetAt = r > now + DAY_MS ? 0 : r; }
  return s;
}

const OBJECT_FIELDS = ['cards', 'log', 'grammar', 'dialogs', 'essays', 'cando', 'pairs', 'answers', 'misses', 'steps', 'essayT', 'removed'];

/** 把一份進度整理成完整、格式正確的樣子：修掉壞掉的欄位，補齊缺少的欄位 */
export function normalize(saved) {
  const base = defaults();
  const s = Object.assign({}, base, sanitize(saved));
  s.settings = Object.assign({}, base.settings, s.settings);
  for (const k of OBJECT_FIELDS) if (!isObj(s[k])) s[k] = {};
  if (!Array.isArray(s.custom)) s.custom = [];
  s.lessonN = Math.max(0, Math.floor(Number(s.lessonN) || 0));
  if (!DATE.test(s.start || '')) s.start = base.start;
  return s;
}

/** 這個檔案看起來是不是這個 App 的備份 */
export const isBackup = (data) => isObj(data) && isObj(data.cards) && isObj(data.settings);

// ---------- 合併兩份進度 ----------
// 規則：卡片取較新的；每日紀錄取聯集與最大值；自訂單字依加入與刪除時間決定；
// 設定取較晚修改的那一份。兩台裝置各自離線練習後合併也不會遺失紀錄。

/** 某台裝置按過「清除全部進度」（同步開著）時，另一邊在清除之前的紀錄要丟掉，不能再合併回來 */
export function dropBefore(x, r) {
  if ((x.resetAt || 0) >= r) return x;
  const keep = (o, ok) => Object.fromEntries(Object.entries(o || {}).filter(ok));
  return Object.assign({}, x, {
    resetAt: r,
    cards: keep(x.cards, ([, c]) => (c.t || 0) > r),
    custom: (x.custom || []).filter((c) => (c.t || 0) > r),
    essays: keep(x.essays, ([k]) => ((x.essayT || {})[k] || 0) > r),
    pairs: keep(x.pairs, ([, p]) => (p.t || 0) > r),
    answers: keep(x.answers, ([, a]) => (a.t || 0) > r),
    log: {}, grammar: {}, dialogs: {}, cando: {}, misses: {}, steps: {}, lessonN: 0, lessonDate: '', lessonStep: null,
  });
}

const KNOWN = new Set(['v', 'start', 'settings', 'cards', 'custom', 'log', 'grammar', 'dialogs', 'essays', 'cando', 'pairs', 'answers', 'misses', 'steps', 'lessonN',
  'lessonDate', 'lessonStep', 'week', 'essayT', 'removed', 'settingsT', 'updatedAt', 'resetAt']);

/** 同一週的每週練習：每一項聽比較晚改的那一邊，這樣取消打勾才不會被另一台裝置勾回來 */
function mergeWeek(wa, wb) {
  const done = {};
  const t = {};
  const [da, db, ta, tb] = [wa.done || {}, wb.done || {}, wa.t || {}, wb.t || {}];
  for (const k of new Set([...Object.keys(da), ...Object.keys(db), ...Object.keys(ta), ...Object.keys(tb)])) {
    const x = ta[k] || 0;
    const y = tb[k] || 0;
    // 兩邊時間一樣（包含舊資料都沒有時間）時，有一邊打勾就算
    if (x === y ? da[k] || db[k] : x > y ? da[k] : db[k]) done[k] = true;
    if (x || y) t[k] = Math.max(x, y);
  }
  return Object.assign({ id: wa.id, done }, Object.keys(t).length ? { t } : null);
}

/** 合併本機進度 a 和另一份進度 b，回傳新的物件，不會改到 a 和 b */
export function mergeStates(a, b) {
  if (!isObj(b)) return a;
  b = sanitize(migrate(clone(b)));
  const r = Math.max(a.resetAt || 0, b.resetAt || 0);
  if (r) { a = dropBefore(a, r); b = dropBefore(b, r); }
  const m = clone(a);
  for (const k of OBJECT_FIELDS) if (!m[k]) m[k] = {};
  const newer = (x, y) => (x || 0) >= (y || 0);

  // 設定與開始日
  if (!newer(a.settingsT, b.settingsT)) { m.settings = Object.assign({}, a.settings, b.settings); m.start = b.start || a.start; m.settingsT = b.settingsT; }

  // 單字卡
  for (const [id, cb] of Object.entries(b.cards || {})) {
    const ca = m.cards[id];
    if (!ca || (cb.t || 0) > (ca.t || 0) || (!cb.t && !ca.t && (cb.reps || 0) > (ca.reps || 0))) m.cards[id] = cb;
  }

  // 每日紀錄
  for (const [d, lb] of Object.entries(b.log || {})) {
    const la = m.log[d] || { done: {}, reviews: 0, newCount: 0 };
    m.log[d] = {
      done: Object.assign({}, la.done, lb.done),
      reviews: Math.max(la.reviews || 0, lb.reviews || 0),
      newCount: Math.max(la.newCount || 0, lb.newCount || 0),
      sec: Math.max(la.sec || 0, lb.sec || 0),
    };
  }

  // 自訂單字（含刪除紀錄）
  m.removed = Object.assign({}, a.removed);
  for (const [w, t] of Object.entries(b.removed || {})) if (!own(m.removed, w) || t > m.removed[w]) m.removed[w] = t;
  const byWord = new Map();   // 用 Map：自訂單字可能剛好是 constructor 這種物件內建的名稱
  for (const c of (a.custom || []).concat(b.custom || [])) {
    const k = c.word.toLowerCase();
    if (!byWord.has(k) || (c.t || 0) > (byWord.get(k).t || 0)) byWord.set(k, c);
  }
  m.custom = [...byWord.values()].filter((c) => { const w = c.word.toLowerCase(); return !(own(m.removed, w) && m.removed[w] > (c.t || 0)); });
  // 自訂單字的卡片跟著單字走：單字刪掉了，另一邊留著的卡片也要拿掉，不然會變成永遠複習不到的卡片
  const idOf = new Map(m.custom.map((c) => [c.word.toLowerCase(), 'my:' + c.word]));
  for (const [id, c] of Object.entries(m.cards)) {
    if (!id.startsWith('my:')) continue;
    const want = idOf.get(id.slice(3).toLowerCase());
    if (want === id) continue;
    delete m.cards[id];
    if (want && (!m.cards[want] || (c.t || 0) > (m.cards[want].t || 0))) m.cards[want] = c;
  }

  // 文法最高分、完成的會話、自評
  for (const [id, s] of Object.entries(b.grammar || {})) m.grammar[id] = Math.max(m.grammar[id] || 0, s);
  m.dialogs = Object.assign({}, b.dialogs, a.dialogs);
  m.cando = Object.assign({}, a.cando);
  for (const [id, l] of Object.entries(b.cando || {})) m.cando[id] = Math.max(m.cando[id] || 0, l);

  // 辨音統計：取作答次數多的那一份
  for (const [k, pb] of Object.entries(b.pairs || {})) {
    const pa = m.pairs[k];
    if (!pa || (pb.n || 0) > (pa.n || 0) || ((pb.n || 0) === (pa.n || 0) && (pb.t || 0) > (pa.t || 0))) m.pairs[k] = pb;
  }

  // 作答紀錄：和辨音一樣，取作答次數多的那一份
  for (const [k, ab] of Object.entries(b.answers || {})) {
    const aa = m.answers[k];
    if (!aa || (ab.n || 0) > (aa.n || 0) || ((ab.n || 0) === (aa.n || 0) && (ab.t || 0) > (aa.t || 0))) m.answers[k] = ab;
  }
  // 聽寫漏字與步驟統計：每一項取較大的數字
  for (const [w, n] of Object.entries(b.misses || {})) m.misses[w] = Math.max(own(m.misses, w) ? m.misses[w] : 0, n);
  for (const [k, sb] of Object.entries(b.steps || {})) {
    const sa = m.steps[k] || {};
    m.steps[k] = { n: Math.max(sa.n || 0, sb.n || 0), skip: Math.max(sa.skip || 0, sb.skip || 0), sec: Math.max(sa.sec || 0, sb.sec || 0) };
  }

  // 每週練習：取較新的一週，同一週就合併
  const wa = a.week;
  const wb = b.week;
  if (wb && (!wa || wb.id > wa.id)) m.week = wb;
  else if (wa && wb && wa.id === wb.id) m.week = mergeWeek(wa, wb);

  // 課程進度：取上得比較多的那一邊
  const an = a.lessonN || 0;
  const bn = b.lessonN || 0;
  if (bn > an) { m.lessonN = bn; m.lessonDate = b.lessonDate || ''; m.lessonStep = b.lessonStep || null; }
  else if (bn === an && b.lessonStep && (!a.lessonStep || (b.lessonStep.n === an + 1 && b.lessonStep.i > (a.lessonStep.n === an + 1 ? a.lessonStep.i : -1)))) m.lessonStep = b.lessonStep;

  // 作文：取較新的版本
  m.essayT = Object.assign({}, a.essayT);
  for (const [k, txt] of Object.entries(b.essays || {})) {
    const tb = (b.essayT || {})[k] || 0;
    const ta = (a.essayT || {})[k] || 0;
    if (!(k in (a.essays || {})) || tb > ta) { m.essays[k] = txt; m.essayT[k] = tb; }
  }

  // 較新版本才有的欄位先原樣保留，免得舊版 App 同步時把它們弄丟
  for (const k of Object.keys(b)) if (!KNOWN.has(k) && !(k in m)) m[k] = b[k];

  m.v = Math.max(a.v || 0, b.v || 0);
  m.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0);
  return m;
}

/** 學得多不多：完成的課數、卡片數、有紀錄的天數，依序比較 */
const progress = (x) => [x.lessonN || 0, Object.keys(x.cards || {}).length, Object.keys(x.log || {}).length];

/**
 * 第一次把這台裝置連上雲端：兩邊的進度都留著。
 * 「清除」只對一直連著的裝置有效。這台裝置還沒連上時按過的清除只算它自己的，不能拿來清掉雲端；
 * 雲端以前清除過，也不會清掉這台裝置連上之前自己累積的進度。
 * 設定和開始日用學得比較多的那一邊：新裝置剛做完開始設定，時間比較新，不能因此蓋掉用了很久的設定。
 */
export function joinStates(local, remote) {
  if (!isObj(remote)) return local;
  const cloud = sanitize(migrate(clone(remote)));
  const m = mergeStates(Object.assign({}, local, { resetAt: cloud.resetAt || 0 }), cloud);
  const [p, q] = [progress(local), progress(cloud)];
  const i = p.findIndex((x, k) => x !== q[k]);
  if (i >= 0) {
    const [win, lose] = p[i] > q[i] ? [local, cloud] : [cloud, local];
    const [tw, tl] = [win.settingsT || 0, lose.settingsT || 0];
    m.settings = Object.assign({}, lose.settings, win.settings);
    m.settings.onboarded = !!((local.settings || {}).onboarded || (cloud.settings || {}).onboarded);
    m.start = win.start || lose.start || m.start;
    // 時間要比輸的那一邊新，其他裝置同步時才會跟著用這份設定
    m.settingsT = tw > tl ? tw : Math.max(tw, tl) + 1;
  }
  return m;
}

/**
 * 匯入備份並和目前的進度合併：備份裡的進度一律留著，就算它比上一次「清除」還早。
 * 匯入就是想把它救回來。
 */
export function importStates(local, data) {
  if (!isObj(data)) return local;
  return mergeStates(local, Object.assign({}, data, { resetAt: local.resetAt || 0 }));
}
