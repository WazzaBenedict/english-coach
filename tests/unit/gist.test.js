// 同步的流程：連結、第一次合併、清除、雲端檔案讀不出來。GitHub 的 Gist API 用假的代替。
import { test } from 'node:test';
import assert from 'node:assert/strict';

const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => { mem.set(k, String(v)); },
  removeItem: (k) => { mem.delete(k); },
};

const FILE = 'english-coach-progress.json';
const gists = new Map();   // 代號 -> 同步檔的內容（文字）
let calls = [];
let broken = null;         // (方法, 路徑) => 要回傳的狀態碼，沒有就照常
const reply = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body, text: async () => JSON.stringify(body) });
const view = (id) => ({ id, files: { [FILE]: { filename: FILE, content: gists.get(id), truncated: false } } });
globalThis.fetch = async (url, opt = {}) => {
  const u = new URL(url);
  const method = opt.method || 'GET';
  calls.push(`${method} ${u.pathname}`);
  const bad = broken && broken(method, u.pathname);
  if (bad) return reply(bad, { message: 'error' });
  if (opt.headers.Authorization !== 'Bearer good-token') return reply(401, {});
  if (u.pathname === '/gists' && method === 'GET') return reply(200, [...gists.keys()].map(view));
  if (u.pathname === '/gists' && method === 'POST') { const id = 'gist' + (gists.size + 1); gists.set(id, JSON.parse(opt.body).files[FILE].content); return reply(201, view(id)); }
  const id = u.pathname.replace('/gists/', '');
  if (!gists.has(id)) return reply(404, {});
  if (method === 'PATCH') gists.set(id, JSON.parse(opt.body).files[FILE].content);
  return reply(200, view(id));
};

const store = await import('../../js/core/store.js');
const { Sync } = await import('../../js/core/sync.js');
const card = (t) => ({ ivl: 1, ease: 2.5, reps: 1, due: 100, t });
const rich = () => store.normalize({ v: 4, lessonN: 57, start: '2026-11-03', settingsT: 1000, settings: { rate: 0.6, onboarded: true },
  cards: { name: card(100), meet: card(200) }, log: { '2026-12-01': { done: { lesson: true }, reviews: 3, newCount: 1 } } });
const cloud = (id = 'gist1') => JSON.parse(gists.get(id));
const begin = (state) => { gists.clear(); calls = []; broken = null; Sync.cfg = null; Sync.lastErr = ''; mem.clear(); store.restore(state); };

test('沒連結時按過清除的裝置，連上已經有進度的雲端：雲端和這台裝置都保有進度', async () => {
  begin({ v: 4 });
  store.S.resetAt = Date.now();   // 第三版和更早的第四版，沒開同步時清除也會留下清除時間
  store.saveLocal();
  gists.set('gist1', JSON.stringify(rich()));
  assert.equal(await Sync.connect('good-token'), 'merged');
  assert.equal(cloud().lessonN, 57, '雲端的進度還在');
  assert.equal(store.S.lessonN, 57, '這台裝置拿到雲端的進度');
  assert.deepEqual(Object.keys(store.S.cards).sort(), ['meet', 'name']);
  assert.equal(store.S.settings.rate, 0.6, '設定用學得比較多的那一邊');
  assert.equal(store.S.start, '2026-11-03');
  assert.equal(Sync.cfg.join, undefined, '第一次合併完成');
  assert.equal(JSON.parse(mem.get('english-coach-sync')).join, undefined);
});

test('沒開同步時按清除，之後連上同步：雲端不受影響', async () => {
  begin(rich());
  store.resetAll(false);
  assert.equal(store.S.lessonN, 0);
  gists.set('gist1', JSON.stringify(rich()));
  await Sync.connect('good-token');
  assert.equal(cloud().lessonN, 57);
  assert.equal(store.S.lessonN, 57);
});

test('同步開著時按清除：雲端清掉，其他裝置同步後也清掉', async () => {
  begin(rich());
  assert.equal(await Sync.connect('good-token'), 'created');
  assert.equal(cloud().lessonN, 57);
  store.resetAll(true);
  await Sync.run(true);
  assert.equal(cloud().lessonN, 0);
  assert.ok(cloud().resetAt > 0);
  // 另一台一直連著的裝置還留著舊進度，同步一次
  const cfg = Sync.cfg;
  store.restore(rich());
  Sync.cfg = cfg;
  await Sync.run();
  assert.equal(store.S.lessonN, 0, '另一台裝置的進度也清掉了');
  assert.deepEqual(store.S.cards, {});
  assert.equal(cloud().lessonN, 0);
});

test('第一次同步失敗就不算連上，雲端不會被動到；再試一次就好', async () => {
  begin({ v: 4 });
  const before = JSON.stringify(rich());
  gists.set('gist1', before);
  broken = (method, p) => (method === 'GET' && p === '/gists/gist1' ? 500 : 0);
  await assert.rejects(Sync.connect('good-token'), /GitHub 回應錯誤 500/);
  assert.equal(Sync.on, false);
  assert.equal(mem.has('english-coach-sync'), false);
  assert.equal(gists.get('gist1'), before);
  assert.equal(calls.some((c) => c.startsWith('PATCH')), false, '沒有上傳');
  broken = null;
  assert.equal(await Sync.connect('good-token'), 'merged');
  assert.equal(store.S.lessonN, 57);
});

test('連結到一半 App 被關掉：下次開啟還是照第一次連結的規則合併', async () => {
  begin({ v: 4 });
  store.S.resetAt = Date.now();
  store.saveLocal();
  gists.set('gist1', JSON.stringify(rich()));
  Sync.cfg = { token: 'good-token', gist: 'gist1', join: true };   // 找到同步檔之後、合併之前被關掉時留下的狀態
  await Sync.run();
  assert.equal(Sync.lastErr, '');
  assert.equal(cloud().lessonN, 57);
  assert.equal(store.S.lessonN, 57);
  assert.equal(Sync.cfg.join, undefined);
});

test('雲端的同步檔讀不出來時不上傳，免得用這台裝置的進度把它蓋掉', async () => {
  begin({ v: 4 });
  for (const text of ['not json', '[]', '"text"', 'null']) {
    gists.set('gist1', text);
    calls = [];
    Sync.cfg = { token: 'good-token', gist: 'gist1' };
    await Sync.run();
    assert.match(Sync.lastErr, /讀不出來/, text);
    assert.equal(gists.get('gist1'), text);
    assert.equal(calls.some((c) => c.startsWith('PATCH')), false);
  }
});

test('權杖錯誤有清楚的訊息，而且不會留下半連結的狀態', async () => {
  begin({ v: 4 });
  await assert.rejects(Sync.connect('bad-token'), /權杖無效或已過期/);
  assert.equal(Sync.on, false);
});

test('另一個視窗連結或停止同步後，重新讀設定就會一致', () => {
  begin({ v: 4 });
  mem.set('english-coach-sync', JSON.stringify({ token: 'good-token', gist: 'gist1' }));
  Sync.reload();
  assert.equal(Sync.on, true);
  mem.delete('english-coach-sync');
  Sync.reload();
  assert.equal(Sync.on, false);
});
