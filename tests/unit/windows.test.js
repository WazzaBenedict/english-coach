// 同一台裝置開兩個視窗（例如加到主畫面的 App 和瀏覽器分頁）：它們共用同一份儲存空間，不能互相蓋掉。
// 這裡用假的 localStorage，把 store.js 載入兩次當成兩個視窗。
import { test } from 'node:test';
import assert from 'node:assert/strict';

const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => { mem.set(k, String(v)); },
  removeItem: (k) => { mem.delete(k); },
};
const KEY = 'english-coach-v1';
const stored = () => JSON.parse(mem.get(KEY));
const card = (t) => ({ ivl: 1, ease: 2.5, reps: 1, due: 100, t });

mem.set(KEY, JSON.stringify({ v: 4, lessonN: 8, settings: { onboarded: true }, cards: { name: card(5) } }));
const a = await import('../../js/core/store.js?window=a');
const b = await import('../../js/core/store.js?window=b');

test('舊視窗存檔前會先接上另一個視窗的進度，不會把它蓋掉', () => {
  assert.equal(b.S.lessonN, 8);
  // 視窗 A：上完第 9 課，加了一個自訂單字和一張卡片
  a.S.lessonN = 9;
  a.S.custom.push({ word: 'kettle', zh: '水壺', ex: '', t: Date.now() });
  a.S.cards['my:kettle'] = card(Date.now());
  a.save();
  // 視窗 B 沒收到通知（在背景被凍結時會這樣），手上還是第 8 課，然後存了別的東西
  assert.equal(b.S.lessonN, 8);
  b.markTask('words');
  assert.equal(stored().lessonN, 9, '第 9 課還在');
  assert.deepEqual(stored().custom.map((c) => c.word), ['kettle']);
  assert.ok(stored().cards['my:kettle']);
  assert.ok(Object.values(stored().log)[0].done.words, 'B 自己的紀錄也存進去了');
  assert.equal(b.S.lessonN, 9, 'B 的畫面資料也跟上了');
});

test('收到另一個視窗的通知時接上進度，回傳有沒有改變', () => {
  a.S.lessonN = 10;
  a.save();
  assert.equal(b.absorbStorage(), true);
  assert.equal(b.S.lessonN, 10);
  assert.equal(b.absorbStorage(), false, '沒有新東西時不動');
});

test('一個視窗清除全部進度，另一個視窗不會把舊進度存回來', () => {
  a.resetAll(false);
  assert.equal(stored().lessonN, 0);
  assert.equal(b.S.lessonN, 10, 'B 還沒發現');
  b.markTask('words');
  assert.equal(stored().lessonN, 0, 'B 存檔時發現進度被清除，改用清除後的那一份');
  assert.deepEqual(stored().cards, {});
  assert.equal(b.S.lessonN, 0);
});

test('沒開同步時清除不留清除時間；開著同步時才留', () => {
  a.S.resetAt = 1234;
  a.save();
  a.resetAll(false);
  assert.equal(a.S.resetAt, 1234, '沿用原本的，這次清除只算這台裝置的');
  const before = Date.now();
  a.resetAll(true);
  assert.ok(a.S.resetAt >= before);
  assert.equal(stored().resetAt, a.S.resetAt);
});

test('匯入備份整份取代：另一個視窗跟著換，不會把匯入前的進度混回來', () => {
  b.absorbStorage();
  b.S.lessonN = 3;
  b.S.cards.old = card(7);
  b.save();
  a.restore({ v: 4, lessonN: 40, settings: { onboarded: true }, cards: { name: card(9) } });
  assert.equal(stored().lessonN, 40);
  assert.deepEqual(Object.keys(stored().cards), ['name'], '匯入是整份取代');
  assert.equal(b.absorbStorage(), true);
  assert.equal(b.S.lessonN, 40);
  assert.deepEqual(Object.keys(b.S.cards), ['name']);
});

test('第三版格式的備份匯入時會先升級', () => {
  a.restore({ lessonN: 101, settings: { rate: 0.7 }, cards: { neighbor: card(3) } });
  assert.equal(a.S.v, 4);
  assert.equal(a.S.lessonN, 96);
  assert.ok(a.S.cards.neighbour);
});

test('朗讀的聲音跟著裝置：第一次沿用以前存在進度裡的選擇', async () => {
  mem.clear();
  mem.set(KEY, JSON.stringify({ v: 4, settings: { voice: 'Daniel', onboarded: true } }));
  const c = await import('../../js/core/store.js?window=c');
  assert.equal(c.device.voice, 'Daniel');
  assert.equal(JSON.parse(mem.get('english-coach-device')).voice, 'Daniel', '存在裝置偏好裡，不跟著同步');
  assert.equal(c.defaults().settings.voice, undefined, '新的進度不再有這個設定');
});

test('第三版的進度：開啟時升級成新格式並馬上存好，升級前的原樣另外留一份', async () => {
  mem.clear();
  const v3 = JSON.stringify({ lessonN: 30, start: '2026-11-11', settings: { rate: 0.7, onboarded: true }, cards: { practice: card(5), name: card(6) }, custom: [{ word: 'deadline', zh: '截止日', ex: '', t: 3 }] });
  mem.set(KEY, v3);
  const c = await import('../../js/core/store.js?window=v3');
  assert.equal(c.S.lessonN, 30);
  assert.equal(stored().v, 4, '儲存空間裡已經是新格式');
  assert.equal(stored().lessonN, 30);
  assert.ok(stored().cards.practise && !stored().cards.practice, '拼法不同的單字卡接到新的字');
  assert.equal(stored().settings.rate, 0.7);
  assert.equal(mem.get('english-coach-backup'), v3, '備份和升級前一模一樣');
  // 再開一次：已經是新格式，不會再動備份
  mem.set('english-coach-backup', 'KEEP');
  await import('../../js/core/store.js?window=v3again');
  assert.equal(mem.get('english-coach-backup'), 'KEEP');
});

test('讀不出來的進度：照樣開得起來，原本的內容先留著不覆寫', async () => {
  mem.clear();
  mem.set(KEY, '{"lessonN": 12, "cards": {');
  const c = await import('../../js/core/store.js?window=broken');
  assert.equal(c.S.lessonN, 0);
  assert.equal(mem.get(KEY), '{"lessonN": 12, "cards": {', '還沒有新進度之前不動它');
  assert.equal(mem.get('english-coach-backup'), '{"lessonN": 12, "cards": {', '並且另外留了一份');
  mem.clear();
  mem.set(KEY, '[1,2,3]');
  const d = await import('../../js/core/store.js?window=array');
  assert.equal(d.S.lessonN, 0);
  assert.equal(mem.get(KEY), '[1,2,3]');
});
