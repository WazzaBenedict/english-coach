// 進度的格式：壞資料整理、舊代號改名、第一次連結、匯入備份、每週練習、自訂單字的卡片。
// 這裡的每一項都對應一個實際發生過的問題（弄丟進度、App 打不開）。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize, migrate, sanitize, mergeStates, joinStates, importStates, isBackup, CARD_RENAMES } from '../../js/core/state.js';
import { RAW_WORDS } from '../../js/core/words.js';

const st = (over = {}) => Object.assign(normalize({ v: 4 }), over);
const card = (t, extra = {}) => Object.assign({ ivl: 1, ease: 2.5, reps: 1, due: 100, t }, extra);
const DAY = 864e5;

// ---------- 壞掉的資料 ----------
test('壞掉的項目會被拿掉或修好，不會讓 App 打不開', () => {
  const s = normalize({
    v: 4,
    cards: { ok: card(5), gone: null, text: 'x', odd: { due: 'soon', ivl: -3, ease: 'hard', reps: null, t: 'now' } },
    custom: [null, 'word', { zh: '沒有英文' }, { word: '  kettle ', zh: 5 }, { word: 'Kettle', zh: '水壺', t: 9 }, { word: '   ', zh: '空的' }],
    log: { '2026-12-01': null, 'not-a-date': { done: {}, reviews: 1, newCount: 0 }, '2026-12-02': { done: 'yes', reviews: 'many' }, '2026-12-03': { done: { lesson: 1, words: 0 }, reviews: 4, newCount: 1, sec: -9 } },
    answers: { 'g:g1:0': null, 'g:g1:1': { n: 'x', bad: 2 }, 'b:d1:0': { n: 3, bad: 1, run: 1, t: 8 } },
    pairs: { 'sip|ship': 7, 'see|she': { n: 2, ok: 1 } },
    steps: { dialog: null, dict: { n: 1 } },
    grammar: { g1: 'A', g2: 3 }, cando: { d1: null, d2: 2 }, misses: { the: NaN, a: 2 },
    dialogs: { d1: 1, d2: 0 }, essays: { 0: 12, 1: 'text' }, essayT: { 1: 'x' }, removed: { a: 'x', b: 5 },
    lessonStep: { n: 3, i: 1, types: 'dialog' }, week: { id: 'this', done: {} },
    lessonN: '7.9', lessonDate: 20261201, settings: { rate: 'fast', pitch: 9, accent: 'AU', newPerDay: 500, marks: 'yes', voice: 3 },
    settingsT: 'x', updatedAt: null,
  });
  assert.deepEqual(Object.keys(s.cards).sort(), ['odd', 'ok']);
  assert.deepEqual(s.cards.odd, { due: 0, ivl: 0, ease: 2.5, reps: 0, t: 0 }, '數字不對的卡片當成新的、今天到期');
  assert.deepEqual(s.custom, [{ word: 'Kettle', zh: '水壺', ex: '', t: 9 }], '沒有英文的丟掉，重複的留比較新的');
  assert.deepEqual(Object.keys(s.log).sort(), ['2026-12-02', '2026-12-03']);
  assert.deepEqual(s.log['2026-12-02'], { done: {}, reviews: 0, newCount: 0 });
  assert.deepEqual(s.log['2026-12-03'], { done: { lesson: true }, reviews: 4, newCount: 1, sec: 0 });
  assert.deepEqual(s.answers, { 'g:g1:1': { n: 0, bad: 2 }, 'b:d1:0': { n: 3, bad: 1, run: 1, t: 8 } });
  assert.deepEqual(s.pairs, { 'see|she': { n: 2, ok: 1 } });
  assert.deepEqual(s.steps, { dict: { n: 1, skip: 0, sec: 0 } });
  assert.deepEqual([s.grammar, s.cando, s.misses], [{ g2: 3 }, { d2: 2 }, { a: 2 }]);
  assert.deepEqual([s.dialogs, s.essays, s.essayT, s.removed], [{ d1: true }, { 1: 'text' }, {}, { b: 5 }]);
  assert.equal(s.lessonStep, null);
  assert.equal(s.week, null);
  assert.equal(s.lessonN, 7);
  assert.equal(s.lessonDate, '');
  assert.deepEqual(s.settings, { rate: 0.8, pitch: 2, accent: 'GB', newPerDay: 50, showZh: true, marks: true, onboarded: false, daily: 0 });
  assert.deepEqual([s.settingsT, s.updatedAt], [0, 0]);
});

test('整理資料不會改到原本的物件，也不會替合併用的那一份補預設值', () => {
  const raw = { cards: { a: { due: 'x' } }, lessonN: 3 };
  const copy = structuredClone(raw);
  const clean = sanitize(raw);
  assert.deepEqual(raw, copy);
  assert.deepEqual(Object.keys(clean).sort(), ['cards', 'lessonN'], '沒出現的欄位不補');
  assert.deepEqual(sanitize(null), {});
  assert.deepEqual(sanitize([1, 2]), {});
});

test('時鐘不準的裝置留下的未來時間：一般的改成現在，清除時間不算數', () => {
  const far = Date.now() + 400 * DAY;
  const s = sanitize({ cards: { a: card(far) }, resetAt: far, settingsT: far, removed: { x: far } });
  assert.ok(s.cards.a.t <= Date.now());
  assert.ok(s.settingsT <= Date.now());
  assert.ok(s.removed.x <= Date.now());
  assert.equal(s.resetAt, 0, '未來的清除時間會把所有進度都清掉，所以直接不算');
  const soon = Date.now() + 60000;
  assert.equal(sanitize({ resetAt: soon }).resetAt, soon, '差一分鐘是正常的時鐘誤差，照用');
});

test('壞掉的雲端資料或備份拿來合併也不會出錯', () => {
  const m = mergeStates(st({ lessonN: 5, cards: { a: card(3) } }), { cards: { a: null, b: 'x', c: card(9) }, custom: [null, { zh: 'x' }], log: { d: null }, answers: 5, week: 'now', lessonStep: { types: 7 }, settings: 'none', lessonN: 'abc' });
  assert.equal(m.lessonN, 5);
  assert.deepEqual(Object.keys(m.cards).sort(), ['a', 'c']);
  assert.deepEqual(m.custom, []);
  assert.equal(m.lessonStep, null);
  assert.equal(mergeStates(st(), 'oops').lessonN, 0);
  assert.equal(mergeStates(st(), [1]).lessonN, 0);
});

test('備份檔格式檢查：卡片和設定都要是物件', () => {
  assert.equal(isBackup({ cards: {}, settings: {} }), true);
  assert.equal(isBackup({ cards: [], settings: {} }), false);
  assert.equal(isBackup({ cards: {}, settings: 'x' }), false);
  assert.equal(isBackup('{}'), false);
});

// ---------- 第三版的卡片代號 ----------
test('第三版用美式拼字當代號的 5 個字，升級後接到英式拼字的那個字', () => {
  const ids = new Set(RAW_WORDS.map((w) => w.id));
  for (const [from, to] of Object.entries(CARD_RENAMES)) {
    assert.equal(ids.has(from), false, `${from} 不是第四版的單字代號`);
    assert.ok(ids.has(to), `${to} 是第四版的單字`);
  }
  const s = normalize(migrate({ cards: { neighbor: card(7), realize: card(7), behavior: card(7), analyze: card(7), practice: card(7), name: card(5) } }));
  assert.deepEqual(Object.keys(s.cards).sort(), ['analyse', 'behaviour', 'name', 'neighbour', 'practise', 'realise']);
});

test('已經是第四版的進度也會改名：還沒更新的舊裝置同步時會把舊代號帶回來', () => {
  const s = migrate({ v: 4, lessonN: 120, cards: { neighbor: card(9, { ivl: 8 }), neighbour: card(3, { ivl: 2 }), realize: card(1), realise: card(6, { ivl: 4 }) } });
  assert.deepEqual(Object.keys(s.cards).sort(), ['neighbour', 'realise']);
  assert.equal(s.cards.neighbour.ivl, 8, '兩張都有時留比較新的');
  assert.equal(s.cards.realise.ivl, 4);
  assert.equal(s.lessonN, 120, '第四版的課數不動');
  const m = mergeStates(st({ cards: { behaviour: card(2) } }), { v: 4, cards: { behavior: card(5, { ivl: 9 }) } });
  assert.deepEqual(Object.keys(m.cards), ['behaviour']);
  assert.equal(m.cards.behaviour.ivl, 9);
});

// ---------- 第一次連結 ----------
test('沒連結時按過清除的裝置連上同步：雲端的進度不會被清掉', () => {
  // 這台裝置清除時留下了清除時間（第三版和更早的第四版都會留），之後才第一次連上
  const local = st({ resetAt: 5000, updatedAt: 5000 });
  const cloud = st({ lessonN: 57, cards: { name: card(100), meet: card(200) }, log: { '2026-12-01': { done: { lesson: true }, reviews: 3, newCount: 1 } }, custom: [{ word: 'kettle', zh: '水壺', ex: '', t: 300 }] });
  assert.equal(mergeStates(local, cloud).lessonN, 0, '一般的合併會照清除時間丟掉雲端的進度，所以第一次連結不能用它');
  const m = joinStates(local, cloud);
  assert.equal(m.lessonN, 57);
  assert.deepEqual(Object.keys(m.cards).sort(), ['meet', 'name']);
  assert.equal(m.custom.length, 1);
  assert.ok(m.log['2026-12-01']);
  assert.equal(m.resetAt, 0, '清除時間跟著雲端，其他裝置同步時才不會被波及');
});

test('雲端以前清除過，新裝置連上之前自己累積的進度也留著', () => {
  const local = st({ lessonN: 10, cards: { name: card(100) }, log: { '2026-12-05': { done: { lesson: true }, reviews: 2, newCount: 2 } } });
  const cloud = st({ resetAt: 9000, lessonN: 2, cards: { meet: card(9500) } });
  const m = joinStates(local, cloud);
  assert.equal(m.lessonN, 10);
  assert.deepEqual(Object.keys(m.cards).sort(), ['meet', 'name']);
  assert.ok(m.log['2026-12-05']);
  assert.equal(m.resetAt, 9000);
});

test('第一次連結後，一直連著的裝置按清除，還是會清到其他裝置', () => {
  const joined = joinStates(st({ resetAt: 5000 }), st({ lessonN: 57, cards: { name: card(100) } }));
  const wiped = st({ resetAt: 8000, updatedAt: 8000 });
  const m = mergeStates(joined, wiped);
  assert.equal(m.lessonN, 0);
  assert.deepEqual(m.cards, {});
});

test('剛做完開始設定的新裝置連上同步：用了很久的設定和開始日不會被蓋掉', () => {
  const old = st({ start: '2026-11-03', settingsT: 1000, lessonN: 9, cards: { name: card(50) } });
  Object.assign(old.settings, { rate: 0.6, accent: 'US', newPerDay: 5, daily: 90, marks: false, onboarded: true });
  const fresh = st({ start: '2026-12-29', settingsT: 9000 });
  Object.assign(fresh.settings, { daily: 30, onboarded: true });

  // 新裝置連上舊的雲端
  const a = joinStates(fresh, old);
  assert.equal(a.start, '2026-11-03');
  assert.deepEqual([a.settings.rate, a.settings.accent, a.settings.newPerDay, a.settings.daily, a.settings.marks], [0.6, 'US', 5, 90, false]);
  assert.ok(a.settingsT > 9000, '時間比新裝置的新');
  const back = mergeStates(old, a);
  assert.equal(back.start, '2026-11-03', '舊裝置同步回來，設定和開始日照舊');
  assert.equal(back.settings.rate, 0.6);

  // 反過來：雲端是新裝置剛建立的，用了很久的裝置後來才連上
  const b = joinStates(old, fresh);
  assert.equal(b.start, '2026-11-03');
  assert.equal(b.settings.rate, 0.6);
  assert.ok(b.settingsT > 9000, '新裝置同步時會改用這份設定');
  assert.equal(mergeStates(fresh, b).settings.rate, 0.6);
  assert.equal(mergeStates(fresh, b).start, '2026-11-03');
});

test('兩邊學得一樣多時，第一次連結的設定照一般規則取較晚修改的', () => {
  const a = st({ settingsT: 10 }); a.settings.rate = 0.5;
  const b = st({ settingsT: 20 }); b.settings.rate = 1;
  assert.equal(joinStates(a, b).settings.rate, 1);
  assert.equal(joinStates(b, a).settings.rate, 1);
  assert.equal(joinStates(a, null), a);
});

// ---------- 匯入備份 ----------
test('清除之後匯入備份：備份裡的進度救得回來', () => {
  const backup = st({ lessonN: 57, cards: { name: card(100) }, custom: [{ word: 'kettle', zh: '水壺', ex: '', t: 300 }], log: { '2026-12-01': { done: { lesson: true }, reviews: 3, newCount: 1 } }, grammar: { g1: 4 } });
  const wiped = st({ resetAt: 8000, updatedAt: 8000 });
  assert.equal(mergeStates(wiped, backup).lessonN, 0, '一般的合併會把清除之前的進度丟掉，所以匯入不能用它');
  const m = importStates(wiped, backup);
  assert.equal(m.lessonN, 57);
  assert.ok(m.cards.name && m.log['2026-12-01']);
  assert.deepEqual(m.custom.map((c) => c.word), ['kettle']);
  assert.equal(m.grammar.g1, 4);
  assert.equal(m.resetAt, 8000);
  // 匯入後同步：雲端和其他裝置都清除過了，匯入的進度要能留下來並傳過去
  const cloud = st({ resetAt: 8000 });
  assert.equal(mergeStates(m, cloud).lessonN, 57);
  assert.equal(mergeStates(cloud, m).lessonN, 57);
});

test('匯入會和目前的進度合併，目前比較新的不會被舊備份蓋掉', () => {
  const now = st({ lessonN: 60, cards: { name: card(900, { ivl: 12 }) } });
  const backup = st({ lessonN: 57, cards: { name: card(100, { ivl: 2 }), meet: card(100) } });
  const m = importStates(now, backup);
  assert.equal(m.lessonN, 60);
  assert.equal(m.cards.name.ivl, 12);
  assert.ok(m.cards.meet);
  assert.equal(importStates(now, 'x'), now);
});

// ---------- 每週練習 ----------
test('每週練習：取消打勾之後，同步不會被另一台裝置勾回來', () => {
  const cloud = st({ week: { id: 5, done: { talk: true, read: true }, t: { talk: 100, read: 100 } } });
  const local = st({ week: { id: 5, done: { read: true }, t: { talk: 200, read: 100 } } });
  assert.deepEqual(mergeStates(local, cloud).week, { id: 5, done: { read: true }, t: { talk: 200, read: 100 } });
  assert.deepEqual(mergeStates(cloud, local).week.done, { read: true }, '反方向合併結果一樣');
  // 後來又勾回去
  const again = st({ week: { id: 5, done: { talk: true, read: true }, t: { talk: 300, read: 100 } } });
  assert.deepEqual(mergeStates(local, again).week.done, { talk: true, read: true });
});

test('每週練習：沒有時間紀錄的舊資料，有一邊打勾就算', () => {
  assert.deepEqual(mergeStates(st({ week: { id: 5, done: { talk: true } } }), st({ week: { id: 5, done: { read: true } } })).week, { id: 5, done: { talk: true, read: true } });
  const mixed = mergeStates(st({ week: { id: 5, done: {}, t: { talk: 50 } } }), st({ week: { id: 5, done: { talk: true, video: true } } }));
  assert.deepEqual(mixed.week.done, { video: true }, '有時間的那一邊比較新');
});

// ---------- 自訂單字的卡片 ----------
test('刪掉自訂單字後，另一邊留著的卡片不會合併回來', () => {
  const cloud = st({ custom: [{ word: 'kettle', zh: '水壺', ex: '', t: 1000 }], cards: { 'my:kettle': card(1100), name: card(5) } });
  const local = st({ custom: [], removed: { kettle: 2000 }, cards: { name: card(5) } });
  for (const m of [mergeStates(local, cloud), mergeStates(cloud, local)]) {
    assert.deepEqual(m.custom, []);
    assert.deepEqual(Object.keys(m.cards), ['name']);
  }
});

test('刪掉又重新加入的自訂單字，卡片留著；大小寫不同的同一個字，卡片接到留下來的那個字', () => {
  const cloud = st({ custom: [{ word: 'kettle', zh: '水壺', ex: '', t: 1000 }], removed: { kettle: 2000 }, cards: { 'my:kettle': card(1100) } });
  const local = st({ custom: [{ word: 'Kettle', zh: '水壺', ex: '', t: 3000 }], cards: {} });
  const m = mergeStates(local, cloud);
  assert.deepEqual(m.custom.map((c) => c.word), ['Kettle']);
  assert.deepEqual(Object.keys(m.cards), ['my:Kettle']);
});

test('自訂單字剛好是程式內建的名稱（constructor）也照樣合併、刪除', () => {
  const a = st({ custom: [{ word: 'constructor', zh: '建構子', ex: '', t: 0 }], misses: { constructor: 2 } });
  const b = st({ custom: [{ word: 'toString', zh: '轉成文字', ex: '', t: 5 }], misses: { constructor: 5, valueOf: 1 } });
  const m = mergeStates(a, b);
  assert.deepEqual(m.custom.map((c) => c.word).sort(), ['constructor', 'toString']);
  assert.deepEqual(m.misses, { constructor: 5, valueOf: 1 });
  const gone = mergeStates(m, st({ removed: { constructor: 9 } }));
  assert.deepEqual(gone.custom.map((c) => c.word), ['toString']);
});

test('備份檔裡有 __proto__ 這種名稱的項目會被丟掉，不會動到其他資料', () => {
  const raw = JSON.parse('{"v":4,"cards":{"__proto__":{"due":1,"ivl":9,"ease":2.5,"reps":1},"go":{"due":1,"ivl":1,"ease":2.5,"reps":1}},"misses":{"__proto__":3,"the":2}}');
  const s = normalize(raw);
  assert.deepEqual(Object.keys(s.cards), ['go']);
  assert.equal(Object.getPrototypeOf(s.cards), Object.prototype);
  assert.equal(s.cards.ivl, undefined);
  assert.deepEqual(s.misses, { the: 2 });
  assert.equal({}.ivl, undefined);
});
