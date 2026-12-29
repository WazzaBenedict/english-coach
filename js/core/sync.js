// 跨裝置同步：把學習進度存在使用者自己的私人 GitHub Gist，不經過其他伺服器。
// 權杖只存在這台裝置，不會進入匯出的備份檔。
import { emit, on, pad } from './util.js';
import { S, migrate, replaceState, saveLocal } from './store.js';

export const SYNC_KEY = 'english-coach-sync';
export const SYNC_FILE = 'english-coach-progress.json';
const API = 'https://api.github.com';

// ---------- 合併兩份進度 ----------
// 規則：卡片取較新的；每日紀錄取聯集與最大值；自訂單字依加入與刪除時間決定；
// 設定取較晚修改的那一份。兩台裝置各自離線練習後合併也不會遺失紀錄。

/** 某台裝置按過「清除全部進度」時，另一邊在清除之前的紀錄要丟掉，不能再合併回來 */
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

/** 合併本機進度 a 和另一份進度 b，回傳新的物件，不會改到 a 和 b */
export function mergeStates(a, b) {
  if (!b || typeof b !== 'object') return a;
  b = migrate(JSON.parse(JSON.stringify(b)));
  const r = Math.max(a.resetAt || 0, b.resetAt || 0);
  if (r) { a = dropBefore(a, r); b = dropBefore(b, r); }
  const m = JSON.parse(JSON.stringify(a));
  for (const k of ['cards', 'log', 'grammar', 'dialogs', 'essays', 'cando', 'pairs', 'answers', 'misses', 'steps', 'essayT', 'removed']) if (!m[k]) m[k] = {};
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
  for (const [w, t] of Object.entries(b.removed || {})) if (!m.removed[w] || t > m.removed[w]) m.removed[w] = t;
  const byWord = {};
  for (const c of (a.custom || []).concat(b.custom || [])) {
    const k = c.word.toLowerCase();
    if (!byWord[k] || (c.t || 0) > (byWord[k].t || 0)) byWord[k] = c;
  }
  m.custom = Object.values(byWord).filter((c) => !(m.removed[c.word.toLowerCase()] > (c.t || 0)));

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
  for (const [w, n] of Object.entries(b.misses || {})) m.misses[w] = Math.max(m.misses[w] || 0, n);
  for (const [k, sb] of Object.entries(b.steps || {})) {
    const sa = m.steps[k] || {};
    m.steps[k] = { n: Math.max(sa.n || 0, sb.n || 0), skip: Math.max(sa.skip || 0, sb.skip || 0), sec: Math.max(sa.sec || 0, sb.sec || 0) };
  }

  // 每週練習：取較新的一週，同一週就合併
  const wa = a.week;
  const wb = b.week;
  if (wb && (!wa || wb.id > wa.id)) m.week = wb;
  else if (wa && wb && wa.id === wb.id) m.week = { id: wa.id, done: Object.assign({}, wa.done, wb.done) };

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

// ---------- Gist 同步 ----------
const storage = () => { try { return globalThis.localStorage || null; } catch { return null; } };

export const Sync = {
  cfg: (() => { try { return JSON.parse((storage() && storage().getItem(SYNC_KEY)) || 'null'); } catch { return null; } })(),
  busy: false, again: false, timer: null, lastOk: 0, lastErr: '',

  get on() { return !!(this.cfg && this.cfg.token && this.cfg.gist); },

  store() {
    try { const st = storage(); if (!st) return; if (this.cfg) st.setItem(SYNC_KEY, JSON.stringify(this.cfg)); else st.removeItem(SYNC_KEY); } catch { /* 忽略 */ }
  },

  async api(path, opt = {}) {
    const res = await fetch(API + path, Object.assign({}, opt, {
      headers: Object.assign({ Authorization: 'Bearer ' + this.cfg.token, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' }, opt.headers || {}),
    }));
    if (res.status === 401) throw new Error('權杖無效或已過期，請重新連結');
    if (res.status === 403 || res.status === 404) throw new Error('權杖沒有 Gist 權限，或同步檔已被刪除');
    if (!res.ok) throw new Error('GitHub 回應錯誤 ' + res.status);
    return res.json();
  },

  /** 用權杖連結：找現有的同步檔，找不到就建立一個私人 Gist */
  async connect(token) {
    this.cfg = { token: token.trim(), gist: '' };
    try {
      let page = 1;
      let found = null;
      while (!found && page <= 5) {
        const list = await this.api(`/gists?per_page=100&page=${page}`);
        found = list.find((g) => g.files && g.files[SYNC_FILE]);
        if (list.length < 100) break;
        page++;
      }
      if (found) this.cfg.gist = found.id;
      else {
        const g = await this.api('/gists', { method: 'POST', body: JSON.stringify({ description: 'English Coach 學習進度（自動同步，請勿手動修改）', public: false, files: { [SYNC_FILE]: { content: JSON.stringify(S) } } }) });
        this.cfg.gist = g.id;
      }
      this.store();
      await this.run();
      return found ? 'merged' : 'created';
    } catch (e) { this.cfg = null; this.store(); throw e; }
  },

  disconnect() { this.cfg = null; this.store(); clearTimeout(this.timer); this.status(); },

  async pull() {
    const g = await this.api('/gists/' + this.cfg.gist);
    const f = g.files[SYNC_FILE];
    if (!f) return null;
    let text = f.content;
    if (f.truncated && f.raw_url) text = await (await fetch(f.raw_url)).text();
    try { return JSON.parse(text); } catch { return null; }
  },

  async push(state) {
    await this.api('/gists/' + this.cfg.gist, { method: 'PATCH', body: JSON.stringify({ files: { [SYNC_FILE]: { content: JSON.stringify(state) } } }) });
  },

  /** 下載、合併、上傳。overwrite 為 true 時直接用本機覆蓋雲端（清除進度用）。 */
  async run(overwrite = false) {
    if (!this.on) return;
    if (this.busy) { this.again = true; return; }
    this.busy = true; this.status();
    try {
      if (!overwrite) {
        const remote = await this.pull();
        if (remote) {
          const before = JSON.stringify(S);
          const merged = mergeStates(S, remote);
          if (JSON.stringify(merged) !== before) { replaceState(merged); saveLocal(); emit('synced'); }
        }
      }
      await this.push(S);
      this.lastOk = Date.now(); this.lastErr = '';
    } catch (e) {
      this.lastErr = e.message || '同步失敗';
    } finally {
      this.busy = false; this.status();
      if (this.again) { this.again = false; this.run(); }
    }
  },

  /** 幾秒後同步。連續儲存時只會送一次。 */
  soon() { if (!this.on) return; clearTimeout(this.timer); this.timer = setTimeout(() => { this.timer = null; this.run(); }, 4000); },

  /** 有還沒送出的變更就馬上送（切到背景時用） */
  flush() { if (this.on && this.timer) { clearTimeout(this.timer); this.timer = null; this.run(); } },

  state() { return !this.on ? 'off' : this.busy ? 'busy' : this.lastErr ? 'error' : 'ok'; },

  text() {
    if (!this.on) return '未開啟';
    if (this.busy) return '同步中…';
    if (this.lastErr) return this.lastErr;
    if (this.lastOk) { const d = new Date(this.lastOk); return `已同步 ${pad(d.getHours())}:${pad(d.getMinutes())}`; }
    return '已連結';
  },

  status() { emit('sync-status'); },
};

on('saved', () => Sync.soon());
