// 跨裝置同步：把學習進度存在使用者自己的私人 GitHub Gist，不經過其他伺服器。
// 權杖只存在這台裝置，不會進入匯出的備份檔。
import { emit, on, pad } from './util.js';
import { S, replaceState, saveLocal } from './store.js';
import { mergeStates, joinStates, dropBefore } from './state.js';

export { mergeStates, dropBefore };

export const SYNC_KEY = 'english-coach-sync';
export const SYNC_FILE = 'english-coach-progress.json';
const API = 'https://api.github.com';

// ---------- Gist 同步 ----------
const storage = () => { try { return globalThis.localStorage || null; } catch { return null; } };

export const Sync = {
  cfg: (() => { try { return JSON.parse((storage() && storage().getItem(SYNC_KEY)) || 'null'); } catch { return null; } })(),
  busy: false, again: false, timer: null, lastOk: 0, lastErr: '',

  get on() { return !!(this.cfg && this.cfg.token && this.cfg.gist); },

  store() {
    try { const st = storage(); if (!st) return; if (this.cfg) st.setItem(SYNC_KEY, JSON.stringify(this.cfg)); else st.removeItem(SYNC_KEY); } catch { /* 忽略 */ }
  },

  /** 這台裝置的另一個視窗連結或停止了同步：重新讀一次設定，兩個視窗才會一致 */
  reload() {
    try { this.cfg = JSON.parse((storage() && storage().getItem(SYNC_KEY)) || 'null'); } catch { this.cfg = null; }
    if (!this.on) clearTimeout(this.timer);
    this.status();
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
      if (found) {
        this.cfg.gist = found.id;
        // 第一次合併還沒完成。這個記號留到合併並上傳成功為止，中途斷線下次還是照「第一次連結」的規則合併。
        this.cfg.join = true;
      } else {
        const g = await this.api('/gists', { method: 'POST', body: JSON.stringify({ description: 'English Coach 學習進度（自動同步，請勿手動修改）', public: false, files: { [SYNC_FILE]: { content: JSON.stringify(S) } } }) });
        this.cfg.gist = g.id;
      }
      this.store();
      await this.run();
      // 第一次同步沒成功就不算連上，請使用者再試一次，免得畫面說「已連結」其實沒有合併
      if (this.lastErr) throw new Error(this.lastErr);
      return found ? 'merged' : 'created';
    } catch (e) { this.cfg = null; this.store(); throw e; }
  },

  disconnect() { this.cfg = null; this.store(); clearTimeout(this.timer); this.status(); },

  /** 讀雲端的進度。同步檔不存在時回傳 null；存在但讀不出來時丟出錯誤，這樣就不會接著用本機的進度把它蓋掉。 */
  async pull() {
    const g = await this.api('/gists/' + this.cfg.gist);
    const f = g.files && g.files[SYNC_FILE];
    if (!f) return null;
    let text = f.content;
    if (f.truncated && f.raw_url) {
      const res = await fetch(f.raw_url);
      if (!res.ok) throw new Error('GitHub 回應錯誤 ' + res.status);
      text = await res.text();
    }
    let data;
    try { data = JSON.parse(text); } catch { data = null; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('雲端的同步檔讀不出來，這次先不同步');
    return data;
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
          const merged = this.cfg.join ? joinStates(S, remote) : mergeStates(S, remote);
          if (JSON.stringify(merged) !== before) { replaceState(merged); saveLocal(); emit('synced'); }
        }
      }
      await this.push(S);
      if (this.cfg && this.cfg.join) { delete this.cfg.join; this.store(); }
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
