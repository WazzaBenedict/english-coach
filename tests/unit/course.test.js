import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dateStr, dayNum } from '../../js/core/util.js';
import { S, replaceState } from '../../js/core/store.js';
import * as course from '../../js/core/course.js';
import { UNITS, PER_UNIT, BOOKS } from '../../content/course.js';

const fresh = (over = {}) => replaceState(Object.assign({ v: 4 }, over));

test('每個單元 4 堂：3 堂一般課各學一段對話，加 1 堂整合課', () => {
  assert.equal(course.TOTAL_LESSONS, UNITS.length * 4);
  for (const unit of UNITS) {
    const first = course.firstLessonOf(unit);
    const segs = [0, 1, 2].map((k) => course.lessonContent(first + k));
    segs.forEach((c, k) => {
      assert.equal(c.mode, 'learn');
      assert.equal(c.unit, unit);
      assert.equal(c.k, k);
      assert.ok(c.lines.length >= 2, `單元 ${unit.n} 第 ${k + 1} 段至少兩句`);
    });
    assert.deepEqual(segs.flatMap((c) => c.lines), unit.lines, '三段合起來是完整對話');
    assert.deepEqual(segs.map((c) => c.offset), [0, segs[0].lines.length, segs[0].lines.length + segs[1].lines.length]);
    const whole = course.lessonContent(first + 3);
    assert.equal(whole.mode, 'integrate');
    assert.equal(whole.lines, unit.lines);
  }
});

test('全部上完後是複習課，輪流複習每個單元並附一題 IELTS 問答', () => {
  const c = course.lessonContent(course.TOTAL_LESSONS + 1);
  assert.equal(c.mode, 'review');
  assert.equal(c.unit, UNITS[0]);
  assert.equal(typeof c.q, 'string');
  assert.equal(course.lessonContent(course.TOTAL_LESSONS + UNITS.length + 2).unit, UNITS[1]);
});

test('每一課的步驟都是已知的步驟，而且不重複', () => {
  fresh();
  for (let n = 1; n <= course.TOTAL_LESSONS + 3; n++) {
    const types = course.lessonTypes(n);
    assert.ok(types.length >= 4, `第 ${n} 課`);
    assert.equal(new Set(types).size, types.length);
    for (const t of types) assert.ok(course.STEP_INFO[t], `未知步驟 ${t}`);
    assert.ok(course.lessonMinutes(types) >= 10);
    assert.ok(course.lessonTitle(n).length > 4);
  }
});

test('一般課的步驟：第二堂用數字聽力，其他用辨音；有到期的卡片才加複習', () => {
  fresh();
  assert.deepEqual(course.lessonTypes(1), ['dialog', 'fresh', 'shadow', 'build', 'dict', 'pairs', 'recall']);
  assert.deepEqual(course.lessonTypes(2), ['dialog', 'fresh', 'shadow', 'build', 'dict', 'nums', 'recall']);
  assert.deepEqual(course.lessonTypes(4).slice(0, 3), ['dialog', 'sub', 'roleplay']);
  assert.equal(course.lessonTypes(4).at(-1), 'cando');
  fresh({ cards: { name: { ivl: 1, ease: 2.5, reps: 1, due: dayNum() } } });
  assert.equal(course.lessonTypes(1)[0], 'review');
  assert.deepEqual(course.miniTypes(), ['review', 'recall']);
});

test('有文法的單元，整合課才有文法步驟', () => {
  fresh();
  for (const unit of UNITS) {
    const types = course.lessonTypes(course.firstLessonOf(unit) + 3);
    assert.equal(types.includes('grammar'), !!unit.grammar, `單元 ${unit.n}`);
  }
});

test('進行到一半的課可以接續；舊版留下的步驟不採用', () => {
  fresh({ lessonN: 4, lessonStep: { n: 5, i: 3, types: ['dialog', 'fresh', 'shadow', 'build'], v: course.STEP_VERSION } });
  assert.deepEqual(course.lessonState(), { n: 5, i: 3, types: ['dialog', 'fresh', 'shadow', 'build'], started: true });
  fresh({ lessonN: 4, lessonStep: { n: 5, i: 3, types: ['dialog'], v: 3 } });
  assert.equal(course.lessonState().i, 0);
  fresh({ lessonN: 4, lessonStep: { n: 3, i: 3, types: ['dialog'], v: course.STEP_VERSION } });
  assert.equal(course.lessonState().started, false, '別堂課的步驟不算');
});

test('存下來的步驟有這一版不認得的名稱時，這一課從頭開始，不會卡在打不開的步驟', () => {
  fresh({ lessonN: 4, lessonStep: { n: 5, i: 1, types: ['dialog', 'hologram'], v: course.STEP_VERSION } });
  const st = course.lessonState();
  assert.equal(st.i, 0);
  assert.ok(st.types.length > 0 && st.types.every((t) => course.STEP_INFO[t]));
  fresh({ lessonN: 4, lessonStep: { n: 5, i: 0, types: [], v: course.STEP_VERSION } });
  assert.ok(course.lessonState().types.length > 0, '空的步驟清單也不採用');
  fresh({ lessonN: 4, lessonStep: { n: 5, i: 1, types: ['dialog', 'constructor'], v: course.STEP_VERSION } });
  assert.equal(course.lessonState().i, 0, '名稱剛好是程式內建的字也不採用');
  assert.ok(!course.lessonState().types.includes('constructor'));
});

test('組句只出長度適合的句子：自己的台詞都太長時，改用同一段裡適合的句子', () => {
  const fits = (l) => { const n = l[1].split(/\s+/).length; return n >= 3 && n <= 10; };
  let borrowed = 0;
  for (let n = 1; n <= course.TOTAL_LESSONS; n++) {
    const c = course.lessonContent(n);
    if (!course.lessonTypes(n).includes('build')) continue;
    const pool = course.buildLines(c);
    assert.ok(pool.length > 0, `第 ${n} 課有句子可以組`);
    assert.ok(pool.every(fits), `第 ${n} 課組句的句子長度都在 3 到 10 個字`);
    if (!course.myLines(c).some(fits)) borrowed++;
    else assert.ok(pool.every((l) => course.myLines(c).includes(l)), `第 ${n} 課優先用自己的台詞`);
  }
  assert.ok(borrowed > 0, '課程裡確實有要借用其他句子的課，這項檢查才有意義');
  const long = 'one two three four five six seven eight nine ten eleven';
  assert.deepEqual(course.buildLines({ lines: [['A', long, ''], ['B', long, '']] }).length, 2, '整段都沒有適合的句子時才用全部');
});

test('上完一般課：課數加一，B 的句子加入複習卡，明天到期', () => {
  fresh();
  course.finishLesson(1);
  assert.equal(S.lessonN, 1);
  assert.equal(S.lessonDate, dateStr());
  assert.equal(S.log[dateStr()].done.lesson, true);
  const c = course.lessonContent(1);
  const mine = c.lines.map((l, i) => [l, i]).filter(([l]) => l[0] === 'B').map(([, i]) => `c:${c.unit.id}:${c.offset + i}`);
  assert.deepEqual(Object.keys(S.cards).sort(), mine.sort());
  assert.ok(Object.values(S.cards).every((x) => x.due === dayNum() + 1));
});

test('上完整合課會記錄這個場景完成；重上和 5 分鐘版不會推進課程', () => {
  fresh({ lessonN: 3 });
  course.finishLesson(4);
  assert.equal(S.lessonN, 4);
  assert.equal(S.dialogs.d1, true);
  course.finishLesson(2, 'redo');
  assert.equal(S.lessonN, 4);
  course.finishLesson(4, 'mini');
  assert.equal(S.lessonN, 4);
  assert.equal(S.log[dateStr()].done.mini, true);
});

test('從某個單元開始只會往前跳', () => {
  fresh({ lessonN: 10 });
  assert.equal(course.startFromUnit(UNITS[1]), false);
  assert.equal(S.lessonN, 10);
  assert.equal(course.startFromUnit(UNITS[5]), true);
  assert.equal(S.lessonN, 20);
  assert.equal(course.lessonState().n, 21);
  assert.deepEqual(course.unitProgress(UNITS[4]), { done: 4, total: 4, state: 'done' });
  assert.equal(course.unitProgress(UNITS[5]).state, 'current');
  assert.equal(course.unitProgress(UNITS[6]).state, 'locked');
});

test('每個單元都屬於某一冊，冊的範圍連續不重疊', () => {
  let next = 1;
  for (const b of BOOKS) { assert.equal(b.from, next); next = b.to + 1; }
  assert.equal(next - 1, UNITS.length);
  UNITS.forEach((u, i) => { assert.equal(u.n, i + 1); assert.ok(course.bookOf(u)); });
  assert.equal(PER_UNIT, 4);
});

test('數字聽力題：答案一定在選項裡，選項不重複', () => {
  for (const kind of ['teen', 'price', 'time', 'date']) {
    for (let i = 0; i < 200; i++) {
      const q = course.numQuestion(kind);
      assert.ok(q.opts.includes(q.answer), `${kind}: ${q.say} -> ${q.answer} 不在 ${q.opts}`);
      assert.equal(new Set(q.opts).size, q.opts.length, `${kind}: 選項重複 ${q.opts}`);
      assert.ok(q.say && q.tip);
      assert.ok(!/undefined|NaN/.test(q.say + q.answer + q.opts.join()), `${kind}: ${q.say}`);
    }
  }
  assert.equal(course.numWord(15), 'fifteen');
  assert.equal(course.numWord(50), 'fifty');
  assert.equal(course.numWord(99), 'ninety-nine');
});

test('AI 提示詞只包含課文', () => {
  const p = course.aiPrompt(UNITS[0]);
  assert.ok(p.includes(UNITS[0].lines[0][1]));
  assert.ok(p.includes('hard of hearing'));
});
