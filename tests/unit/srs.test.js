import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dateStr, dayNum } from '../../js/core/util.js';
import { S, replaceState } from '../../js/core/store.js';
import { gradeCard, nextIntervalLabel, freshPool, lessonWords, buildQueue, wordStats, chunkItems, cardStatus, dueCount, liveCards } from '../../js/core/srs.js';
import { RAW_WORDS, unitWords } from '../../js/core/words.js';
import { UNITS } from '../../content/course.js';

const fresh = (over = {}) => replaceState(Object.assign({ v: 4 }, over));

test('第一次評分：記得隔 1 天，簡單隔 3 天，忘記今天再看', () => {
  fresh();
  const today = dayNum();
  assert.equal(gradeCard('name', 2).due, today + 1);
  assert.equal(gradeCard('meet', 3).due, today + 3);
  const c = gradeCard('nice', 0);
  assert.equal(c.due, today);
  assert.equal(c.reps, 0);
  assert.equal(S.log[dateStr()].reviews, 3);
  assert.equal(S.log[dateStr()].newCount, 3);
});

test('間隔逐次拉長，忘記就歸零並降低難度係數', () => {
  fresh();
  const seq = [];
  for (let i = 0; i < 5; i++) seq.push(gradeCard('name', 2).ivl);
  assert.deepEqual(seq, [1, 3, 8, 20, 50]);
  const lapsed = gradeCard('name', 0);
  assert.equal(lapsed.ivl, 0);
  assert.equal(lapsed.ease, 2.3);
  assert.equal(S.log[dateStr()].newCount, 1, '同一張卡只算一次新字');
});

test('困難的間隔比記得短，難度係數不會低於 1.3', () => {
  fresh({ cards: { a: { ivl: 10, ease: 2.5, reps: 3, due: 0 }, b: { ivl: 10, ease: 2.5, reps: 3, due: 0 }, c: { ivl: 2, ease: 1.3, reps: 3, due: 0 } } });
  assert.equal(gradeCard('a', 1).ivl, 12);
  assert.equal(gradeCard('b', 2).ivl, 25);
  assert.equal(gradeCard('c', 1).ease, 1.3);
  assert.equal(gradeCard('c', 1).ivl >= 3, true, '間隔至少加一天');
});

test('評分按鈕上的間隔文字', () => {
  fresh({ cards: { a: { ivl: 20, ease: 2.5, reps: 4, due: 0 } } });
  assert.equal(nextIntervalLabel('zzz', 0), '馬上再看');
  assert.equal(nextIntervalLabel('zzz', 2), '1 天後');
  assert.equal(nextIntervalLabel('zzz', 3), '3 天後');
  assert.equal(nextIntervalLabel('a', 2), '2 個月後');
});

test('每堂一般課教的是那個單元的字，三堂剛好教完', () => {
  fresh();
  for (const u of UNITS) {
    const words = unitWords(u);
    const first = (u.n - 1) * 4 + 1;
    const taught = [0, 1, 2].flatMap((k) => lessonWords(first + k).map((w) => w.id));
    assert.deepEqual(taught, words.map((w) => w.id), `單元 ${u.n}`);
    assert.equal(lessonWords(first + 3).length, 0, '整合課沒有新字');
    for (const k of [0, 1, 2]) assert.ok(lessonWords(first + k).length >= 3 && lessonWords(first + k).length <= 6, `單元 ${u.n} 第 ${k + 1} 堂的新字數量`);
  }
});

test('已經有卡片的字不會再當新字教', () => {
  fresh({ cards: { nice: { ivl: 1, ease: 2.5, reps: 1, due: 0 } } });
  assert.ok(!lessonWords(1).some((w) => w.id === 'nice'));
});

test('自由練習的新字：自訂單字最先，還沒上到的課的字不出現，學術單字等課程上完', () => {
  fresh({ custom: [{ word: 'kettle', zh: '水壺', t: 1 }] });
  let pool = freshPool();
  assert.equal(pool[0].id, 'my:kettle');
  assert.ok(!pool.some((w) => w.unit), '一課都還沒上，單元單字都留給課程教');
  assert.ok(!pool.some((w) => w.level === 'IELTS'));
  assert.ok(!pool.some((w) => w.pack));

  fresh({ lessonN: 2 });
  pool = freshPool();
  const unitIds = pool.filter((w) => w.unit).map((w) => w.id);
  assert.deepEqual(unitIds, RAW_WORDS.filter((w) => w.lesson <= 2).map((w) => w.id), '上過的課跳過沒學的字會補回來');
  assert.ok(pool.findIndex((w) => !w.unit) >= unitIds.length, '單元單字排在補充單字前面');

  fresh({ lessonN: UNITS.length * 4 });
  assert.ok(freshPool().some((w) => w.level === 'IELTS'));
});

test('今天的複習：到期的卡片加上每日上限內的新字', () => {
  const today = dayNum();
  fresh({ lessonN: 1, cards: { name: { ivl: 1, ease: 2.5, reps: 1, due: today }, meet: { ivl: 5, ease: 2.5, reps: 2, due: today + 3 }, 'c:d1:1': { ivl: 1, ease: 2.5, reps: 1, due: today - 1 } } });
  S.settings.newPerDay = 2;
  const q = buildQueue();
  assert.deepEqual(q.due.map((w) => w.id).sort(), ['c:d1:1', 'name']);
  assert.equal(q.fresh.length, 2);
  assert.equal(dueCount(), 2);
  S.log[dateStr()] = { done: {}, reviews: 2, newCount: 2 };
  assert.equal(buildQueue().fresh.length, 0, '今天的新字額度用完了');
});

test('句子卡來自對話裡的句子', () => {
  fresh({ cards: { 'c:d1:1': { ivl: 1, ease: 2.5, reps: 1, due: 0 } } });
  const items = chunkItems();
  assert.equal(items.length, 1);
  assert.equal(items[0].en, UNITS[0].lines[1][1]);
  assert.equal(items[0].kind, 'chunk');
});

test('統計與卡片狀態', () => {
  const today = dayNum();
  fresh({ cards: { name: { ivl: 30, ease: 2.5, reps: 5, due: today + 9 }, meet: { ivl: 2, ease: 2.5, reps: 2, due: today }, 'c:d1:1': { ivl: 1, ease: 2.5, reps: 1, due: today + 1 } } });
  const st = wordStats();
  assert.equal(st.learned, 2);
  assert.equal(st.chunks, 1);
  assert.equal(st.mature, 1);
  assert.equal(st.due, 1);
  assert.equal(cardStatus('name').key, 'mature');
  assert.equal(cardStatus('meet').key, 'due');
  assert.equal(cardStatus('zzz').key, 'new');
  assert.equal(cardStatus('c:d1:1').label, '1 天後');
});

test('對不到單字或句子的卡片不算數：待複習的數字和實際排出來的卡片一致', () => {
  const today = dayNum();
  const due = { ivl: 3, ease: 2.5, reps: 2, due: today - 1, t: 5 };
  fresh({
    custom: [{ word: 'kettle', zh: '水壺', ex: '', t: 1 }],
    cards: { name: due, 'my:kettle': due, 'c:d1:0': due, 'old-word': due, 'my:deleted': due, 'c:d99:0': due, 'c:d1:999': due },
  });
  assert.deepEqual(liveCards().map(([id]) => id).sort(), ['c:d1:0', 'my:kettle', 'name']);
  assert.equal(dueCount(), 3);
  assert.equal(buildQueue().due.length, 3, '排進複習的也是這 3 張');
  const ws = wordStats();
  assert.deepEqual([ws.learned, ws.chunks, ws.due], [2, 1, 3]);
});
