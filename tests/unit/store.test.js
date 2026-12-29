import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dateStr, dayNum, dayToStr } from '../../js/core/util.js';
import * as store from '../../js/core/store.js';

const day = (offset) => dayToStr(dayNum() + offset);
const active = { done: { lesson: true }, reviews: 0, newCount: 0 };

test('日期換算可以來回', () => {
  assert.equal(dayToStr(dayNum('2026-12-29')), '2026-12-29');
  assert.equal(dayNum('2026-03-01') - dayNum('2026-02-28'), 1);
  assert.equal(dayNum('2028-03-01') - dayNum('2028-02-28'), 2);
  assert.match(dateStr(), /^\d{4}-\d{2}-\d{2}$/);
});

test('全新的進度有完整欄位', () => {
  const s = store.normalize(store.migrate({}));
  assert.equal(s.v, store.VERSION);
  assert.equal(s.lessonN, 0);
  assert.equal(s.settings.accent, 'GB');
  assert.deepEqual(s.cards, {});
  assert.deepEqual(s.pairs, {});
});

test('第三版進度升級：保留卡片、改名、清掉進行中的步驟', () => {
  const v3 = {
    start: '2026-11-01', lessonN: 20, lessonStep: { n: 21, i: 3, types: ['dialog'], v: 3 },
    settings: { rate: 0.6, accent: 'GB', onboarded: true },
    cards: { name: { ivl: 3, ease: 2.5, reps: 2, due: 100, t: 5 }, practice: { ivl: 9, ease: 2.6, reps: 4, due: 120, t: 7 }, 'c:d1:1': { ivl: 1, ease: 2.5, reps: 1, due: 90, t: 6 } },
    log: { '2026-11-02': { done: { lesson: true }, reviews: 12, newCount: 5 } },
    custom: [{ word: 'kettle', zh: '水壺', ex: '', t: 9 }],
  };
  const s = store.normalize(store.migrate(structuredClone(v3)));
  assert.equal(s.v, 4);
  assert.equal(s.lessonN, 20);
  assert.equal(s.lessonStep, null);
  assert.equal(s.settings.rate, 0.6);
  assert.equal(s.settings.newPerDay, 10, '缺少的設定補上預設值');
  assert.deepEqual(s.cards.name, v3.cards.name);
  assert.deepEqual(s.cards.practise, v3.cards.practice);
  assert.equal(s.cards.practice, undefined);
  assert.deepEqual(s.cards['c:d1:1'], v3.cards['c:d1:1']);
  assert.deepEqual(s.log, v3.log);
  assert.deepEqual(s.custom, v3.custom);
});

test('第三版上過複習課的人，從第 97 課接第三冊', () => {
  assert.equal(store.migrate({ lessonN: 101 }).lessonN, 96);
  assert.equal(store.migrate({ lessonN: 96 }).lessonN, 96);
  assert.equal(store.migrate({ v: 4, lessonN: 101 }).lessonN, 101, '第四版的進度不動');
});

test('升級可以重複執行', () => {
  const once = store.migrate({ lessonN: 30, cards: { practice: { ivl: 1 } } });
  const twice = store.migrate(structuredClone(once));
  assert.deepEqual(twice, once);
});

test('壞掉的欄位會被修好', () => {
  const s = store.normalize({ cards: null, custom: 'x', log: [], lessonN: -3, start: 'oops', settings: null });
  assert.deepEqual(s.cards, {});
  assert.deepEqual(s.custom, []);
  assert.deepEqual(s.log, {});
  assert.equal(s.lessonN, 0);
  assert.match(s.start, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(s.settings.accent, 'GB');
});

test('連續天數：今天還沒做不算中斷，休息一天不中斷，休息兩天就中斷', () => {
  store.replaceState({ v: 4, log: {} });
  assert.equal(store.streak(), 0);

  store.replaceState({ v: 4, log: { [day(-1)]: active, [day(-2)]: active } });
  assert.equal(store.streak(), 2, '今天還沒做');

  store.replaceState({ v: 4, log: { [day(0)]: active, [day(-1)]: active, [day(-3)]: active } });
  assert.equal(store.streak(), 3, '中間休息一天');

  store.replaceState({ v: 4, log: { [day(0)]: active, [day(-3)]: active } });
  assert.equal(store.streak(), 1, '休息兩天');

  store.replaceState({ v: 4, log: { [day(0)]: { done: {}, reviews: 3, newCount: 0 } } });
  assert.equal(store.streak(), 1, '只做複習也算');
});

test('連續天數：昨天休息、今天還沒做，數字不會先掉到 0 再跳回來', () => {
  const ten = (from) => Object.fromEntries(Array.from({ length: 10 }, (_, k) => [day(from - k), active]));
  store.replaceState({ v: 4, log: ten(-2) });
  assert.equal(store.streak(), 10, '昨天休息、今天還沒做：還沒中斷');
  store.replaceState({ v: 4, log: Object.assign(ten(-2), { [day(0)]: active }) });
  assert.equal(store.streak(), 11, '今天做了就接下去');
  store.replaceState({ v: 4, log: ten(-3) });
  assert.equal(store.streak(), 0, '連續兩天沒做（今天還沒做也一樣）就中斷');
  store.replaceState({ v: 4, log: Object.assign(ten(-3), { [day(0)]: active }) });
  assert.equal(store.streak(), 1);
});

test('每週練習：打勾和取消都記下時間，同步時才分得出先後', () => {
  store.replaceState({ v: 4 });
  const before = Date.now();
  store.setWeekDone('talk', true);
  store.setWeekDone('read', true);
  store.setWeekDone('talk', false);
  assert.deepEqual(store.weekDone(), { read: true });
  assert.ok(store.S.week.t.talk >= before && store.S.week.t.read >= before);
});

test('每日紀錄與學習時間', () => {
  store.replaceState({ v: 4 });
  store.markTask('words');
  store.addStudyTime(90);
  store.addStudyTime(45);
  assert.equal(store.S.log[dateStr()].done.words, true);
  assert.equal(store.S.log[dateStr()].sec, 135);
  assert.deepEqual(store.totals(), { days: 1, minutes: 2, reviews: 0 });
});

test('每週練習換週就清空', () => {
  store.replaceState({ v: 4, week: { id: store.weekId() - 1, done: { talk: true } } });
  assert.deepEqual(store.weekDone(), {});
  store.setWeekDone('read', true);
  assert.deepEqual(store.weekDone(), { read: true });
});

test('第幾週從開始日算起', () => {
  store.replaceState({ v: 4, start: day(-15) });
  assert.equal(store.currentWeek(), 3);
  assert.ok(store.currentPhase().name);
});

test('備份檔格式檢查', () => {
  assert.equal(store.isBackup({ cards: {}, settings: {} }), true);
  assert.equal(store.isBackup({ cards: {} }), false);
  assert.equal(store.isBackup(null), false);
  assert.equal(store.isBackup([]), false);
});
