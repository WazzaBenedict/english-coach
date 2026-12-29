import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from '../../js/core/store.js';
import { mergeStates, dropBefore } from '../../js/core/sync.js';

const st = (over = {}) => Object.assign(normalize({ v: 4 }), over);
const card = (t, extra = {}) => Object.assign({ ivl: 1, ease: 2.5, reps: 1, due: 100, t }, extra);

test('沒有遠端資料時回傳本機進度', () => {
  const a = st({ lessonN: 3 });
  assert.equal(mergeStates(a, null), a);
});

test('合併不會改到原本的兩份', () => {
  const a = st({ cards: { x: card(1) } });
  const b = st({ cards: { y: card(2) } });
  const ja = JSON.stringify(a);
  const jb = JSON.stringify(b);
  mergeStates(a, b);
  assert.equal(JSON.stringify(a), ja);
  assert.equal(JSON.stringify(b), jb);
});

test('卡片取較新的那一張', () => {
  const m = mergeStates(st({ cards: { x: card(10, { ivl: 3 }), y: card(5) } }), st({ cards: { x: card(20, { ivl: 7 }), z: card(1) } }));
  assert.equal(m.cards.x.ivl, 7);
  assert.ok(m.cards.y && m.cards.z);
  const back = mergeStates(st({ cards: { x: card(20, { ivl: 7 }) } }), st({ cards: { x: card(10, { ivl: 3 }) } }));
  assert.equal(back.cards.x.ivl, 7);
});

test('每日紀錄取聯集與最大值', () => {
  const m = mergeStates(
    st({ log: { '2026-12-01': { done: { lesson: true }, reviews: 10, newCount: 2, sec: 600 } } }),
    st({ log: { '2026-12-01': { done: { words: true }, reviews: 4, newCount: 5 }, '2026-12-02': { done: {}, reviews: 3, newCount: 0 } } }),
  );
  assert.deepEqual(m.log['2026-12-01'], { done: { lesson: true, words: true }, reviews: 10, newCount: 5, sec: 600 });
  assert.equal(m.log['2026-12-02'].reviews, 3);
});

test('課程進度取上得比較多的那一邊', () => {
  const m = mergeStates(st({ lessonN: 5, lessonDate: '2026-12-01' }), st({ lessonN: 8, lessonDate: '2026-12-03', lessonStep: { n: 9, i: 2, types: ['dialog'], v: 4 } }));
  assert.equal(m.lessonN, 8);
  assert.equal(m.lessonDate, '2026-12-03');
  assert.equal(m.lessonStep.i, 2);
  const same = mergeStates(st({ lessonN: 8, lessonStep: { n: 9, i: 1, types: [], v: 4 } }), st({ lessonN: 8, lessonStep: { n: 9, i: 4, types: [], v: 4 } }));
  assert.equal(same.lessonStep.i, 4, '同一課取做得比較多的步驟');
});

test('自訂單字：刪除比加入晚就刪掉，重新加入就留著', () => {
  const a = st({ custom: [{ word: 'Kettle', zh: '水壺', t: 10 }] });
  const b = st({ custom: [], removed: { kettle: 20 } });
  assert.deepEqual(mergeStates(a, b).custom, []);
  const again = st({ custom: [{ word: 'Kettle', zh: '水壺', t: 30 }] });
  assert.equal(mergeStates(again, b).custom.length, 1);
});

test('設定取較晚修改的', () => {
  const a = st({ settingsT: 10, start: '2026-11-01' }); a.settings.rate = 0.6;
  const b = st({ settingsT: 20, start: '2026-11-05' }); b.settings.rate = 1;
  assert.equal(mergeStates(a, b).settings.rate, 1);
  assert.equal(mergeStates(a, b).start, '2026-11-05');
  assert.equal(mergeStates(b, a).settings.rate, 1);
});

test('文法、自評取最高分；完成的會話取聯集', () => {
  const m = mergeStates(st({ grammar: { g1: 2 }, cando: { d1: 3 }, dialogs: { d1: true } }), st({ grammar: { g1: 4, g2: 1 }, cando: { d1: 1, d2: 2 }, dialogs: { d2: true } }));
  assert.deepEqual(m.grammar, { g1: 4, g2: 1 });
  assert.deepEqual(m.cando, { d1: 3, d2: 2 });
  assert.deepEqual(m.dialogs, { d1: true, d2: true });
});

test('辨音統計取作答次數多的', () => {
  const m = mergeStates(st({ pairs: { 'sip|ship': { n: 4, ok: 2, t: 5 } } }), st({ pairs: { 'sip|ship': { n: 9, ok: 6, t: 3 }, 'see|she': { n: 1, ok: 1, t: 1 } } }));
  assert.deepEqual(m.pairs['sip|ship'], { n: 9, ok: 6, t: 3 });
  assert.ok(m.pairs['see|she']);
});

test('每週練習：同一週合併，較新的一週蓋掉舊的', () => {
  assert.deepEqual(mergeStates(st({ week: { id: 5, done: { talk: true } } }), st({ week: { id: 5, done: { read: true } } })).week, { id: 5, done: { talk: true, read: true } });
  assert.deepEqual(mergeStates(st({ week: { id: 5, done: { talk: true } } }), st({ week: { id: 6, done: {} } })).week, { id: 6, done: {} });
});

test('作文取較新的版本', () => {
  const m = mergeStates(st({ essays: { 0: 'old' }, essayT: { 0: 5 } }), st({ essays: { 0: 'new', 1: 'other' }, essayT: { 0: 9, 1: 2 } }));
  assert.equal(m.essays[0], 'new');
  assert.equal(m.essays[1], 'other');
});

test('一台裝置清除全部進度後，另一台在清除之前的紀錄不會合併回來', () => {
  const wiped = st({ resetAt: 1000, updatedAt: 1000 });
  const other = st({ lessonN: 12, cards: { old: card(500), fresh: card(1500) }, custom: [{ word: 'a', zh: '一', t: 400 }, { word: 'b', zh: '二', t: 1600 }], log: { '2026-12-01': { done: { lesson: true }, reviews: 1, newCount: 1 } } });
  const m = mergeStates(wiped, other);
  assert.equal(m.lessonN, 0);
  assert.deepEqual(Object.keys(m.cards), ['fresh']);
  assert.deepEqual(m.custom.map((c) => c.word), ['b']);
  assert.deepEqual(m.log, {});
  assert.equal(m.resetAt, 1000);
  assert.equal(dropBefore(wiped, 1000), wiped);
});

test('遠端是第三版格式時先升級再合併', () => {
  const m = mergeStates(st({ lessonN: 40 }), { lessonN: 101, cards: { practice: card(9) }, settings: { rate: 0.7 }, log: {} });
  assert.equal(m.lessonN, 96, '第三版的複習課不算進第四版的課數');
  assert.ok(m.cards.practise && !m.cards.practice);
  assert.equal(m.v, 4);
});

test('較新版本才有的欄位會保留', () => {
  const m = mergeStates(st(), Object.assign(st(), { v: 5, badges: { first: 1 } }));
  assert.deepEqual(m.badges, { first: 1 });
  assert.equal(m.v, 5);
});

test('兩台裝置各自離線練習後互相合併，結果一致', () => {
  const base = st({ lessonN: 4, cards: { a: card(1) } });
  const phone = Object.assign(structuredClone(base), { lessonN: 5, cards: { a: card(50, { ivl: 4 }), b: card(60) }, log: { '2026-12-10': { done: { lesson: true }, reviews: 6, newCount: 3, sec: 900 } } });
  const laptop = Object.assign(structuredClone(base), { lessonN: 4, cards: { a: card(40, { ivl: 2 }), c: card(70) }, log: { '2026-12-10': { done: { words: true }, reviews: 9, newCount: 1, sec: 300 } } });
  const m1 = mergeStates(phone, laptop);
  const m2 = mergeStates(laptop, phone);
  for (const m of [m1, m2]) {
    assert.equal(m.lessonN, 5);
    assert.equal(m.cards.a.ivl, 4);
    assert.deepEqual(Object.keys(m.cards).sort(), ['a', 'b', 'c']);
    assert.deepEqual(m.log['2026-12-10'], { done: m.log['2026-12-10'].done, reviews: 9, newCount: 3, sec: 900 });
    assert.deepEqual(Object.keys(m.log['2026-12-10'].done).sort(), ['lesson', 'words']);
  }
});
