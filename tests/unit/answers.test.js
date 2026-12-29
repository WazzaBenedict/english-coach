import { test } from 'node:test';
import assert from 'node:assert/strict';
import { S, replaceState, normalize } from '../../js/core/store.js';
import { logAnswer, isWeak, logDictation, logStep, resolveAnswer, weakItems } from '../../js/core/answers.js';
import { buildReport, reportHasData, reportText, REPORT_SCHEMA } from '../../js/core/report.js';
import { lessonTypes } from '../../js/core/course.js';
import { gradeCard } from '../../js/core/srs.js';
import { mergeStates, dropBefore } from '../../js/core/sync.js';
import { UNITS } from '../../content/course.js';
import { GRAMMAR } from '../../content/grammar.js';

const fresh = (over = {}) => replaceState(Object.assign({ v: 4 }, over));
const st = (over = {}) => Object.assign(normalize({ v: 4 }), over);

test('記錄作答：次數、答錯次數、連續答對次數', () => {
  fresh();
  logAnswer('g:g1:0', true);
  assert.deepEqual([S.answers['g:g1:0'].n, S.answers['g:g1:0'].bad, S.answers['g:g1:0'].run], [1, 0, 1]);
  logAnswer('g:g1:0', false);
  assert.deepEqual([S.answers['g:g1:0'].n, S.answers['g:g1:0'].bad, S.answers['g:g1:0'].run], [2, 1, 0]);
  logAnswer('g:g1:0', true);
  assert.equal(S.answers['g:g1:0'].run, 1);
  assert.ok(S.answers['g:g1:0'].t > 0);
  logAnswer('', false);
  logAnswer(undefined, false);
  assert.equal(Object.keys(S.answers).length, 1, '沒有代號的題目不記錄');
});

test('弱點：答錯過，而且還沒連續答對兩次', () => {
  assert.equal(isWeak(undefined), false);
  assert.equal(isWeak({ n: 3, bad: 0, run: 3 }), false, '從沒答錯的不算');
  assert.equal(isWeak({ n: 1, bad: 1, run: 0 }), true);
  assert.equal(isWeak({ n: 2, bad: 1, run: 1 }), true, '只答對一次還不算熟');
  assert.equal(isWeak({ n: 3, bad: 1, run: 2 }), false, '連續答對兩次就畢業');
});

test('題目代號可以還原成題目，教材裡沒有的回傳 null', () => {
  const u = UNITS[0];
  const g = GRAMMAR[0];
  assert.equal(resolveAnswer(`g:${g.id}:1`).q, g.quiz[1]);
  assert.equal(resolveAnswer(`b:${u.id}:2`).line, u.lines[2]);
  assert.equal(resolveAnswer(`s:${u.id}:0`).text, u.lines[0][1]);
  assert.equal(resolveAnswer(`d:${u.id}:r1`).text, u.read.text[1][0]);
  assert.equal(resolveAnswer(`d:${u.id}:r1`).line[2], u.read.text[1][1]);
  for (const key of ['g:g999:0', `g:${g.id}:99`, 'b:d999:0', `b:${u.id}:99`, `d:${u.id}:r99`, 'n:teen', 'x:endings', `r:${u.id}:0`, 'nonsense']) {
    assert.equal(resolveAnswer(key), null, key);
  }
});

test('弱點題目：最久沒練的排前面，數量有上限，還原不了的略過', () => {
  const u = UNITS[0].id;
  fresh({ answers: {
    [`b:${u}:0`]: { n: 1, bad: 1, run: 0, t: 300 },
    [`d:${u}:1`]: { n: 1, bad: 1, run: 0, t: 100 },
    [`s:${u}:2`]: { n: 2, bad: 1, run: 1, t: 200 },
    'g:g1:0': { n: 3, bad: 1, run: 2, t: 50 },
    'b:gone:0': { n: 1, bad: 1, run: 0, t: 1 },
    'n:teen': { n: 4, bad: 4, run: 0, t: 2 },
  } });
  assert.deepEqual(weakItems(5).map((x) => x.key), [`d:${u}:1`, `s:${u}:2`, `b:${u}:0`]);
  assert.equal(weakItems(2).length, 2);
  assert.equal(weakItems().length, 3);
});

test('有弱點題目時，一般課會多一個「弱點加強」步驟，整合課不加', () => {
  fresh();
  assert.equal(lessonTypes(1).includes('weak'), false);
  logAnswer(`b:${UNITS[0].id}:0`, false);
  const t = lessonTypes(2);
  assert.equal(t.includes('weak'), true);
  assert.ok(t.indexOf('weak') < t.indexOf('dialog'), '排在今天的新內容之前');
  assert.equal(lessonTypes(4).includes('weak'), false);
  logAnswer(`b:${UNITS[0].id}:0`, true);
  logAnswer(`b:${UNITS[0].id}:0`, true);
  assert.equal(lessonTypes(2).includes('weak'), false, '連續答對兩次後不再出現');
});

test('聽寫：記下漏掉的字和聽不見的字尾', () => {
  fresh();
  // works 寫成 work：字尾漏掉。bank 整個字沒寫：只算漏字，不算漏字尾。
  const score = logDictation('d:d1:0', 'She works in a bank.', 'she work in a');
  assert.equal(score, 60);
  assert.deepEqual(S.misses, { works: 1, bank: 1 });
  assert.deepEqual([S.answers['x:endings'].n, S.answers['x:endings'].bad], [1, 1]);
  assert.deepEqual([S.answers['d:d1:0'].n, S.answers['d:d1:0'].bad], [1, 1]);
  // 全對：不新增漏字，字尾出現次數加一
  assert.equal(logDictation('d:d1:0', 'She works in a bank.', 'She works in a bank'), 100);
  assert.deepEqual(S.misses, { works: 1, bank: 1 });
  assert.deepEqual([S.answers['x:endings'].n, S.answers['x:endings'].bad], [2, 1]);
  assert.equal(S.answers['d:d1:0'].run, 1);
  // 縮寫也算字尾：I'm 寫成 I
  logDictation('d:d1:1', "I'm from Taiwan.", 'I from Taiwan');
  assert.deepEqual([S.answers['x:endings'].n, S.answers['x:endings'].bad], [3, 2]);
  assert.equal(S.misses["i'm"], 1);
});

test('聽寫：寫法不同不算漏字，連字號的字只記真的漏掉的那一半', () => {
  fresh();
  assert.equal(logDictation('d:d5:5', "No, it's about a five-minute walk.", 'no its about a five minit walk'), 86);
  assert.deepEqual(S.misses, { minute: 1 }, '記的是 minute，不是 five');
  fresh();
  assert.equal(logDictation('d:d15:7', "That's thirty-one pounds altogether.", 'thats £31 altogether'), 100);
  assert.deepEqual(S.misses, {});
  assert.deepEqual([S.answers['x:endings'].n, S.answers['x:endings'].bad], [2, 0], "That's 和 pounds 兩個字尾都寫到了");
  fresh();
  logDictation('d:d15:7', "That's thirty-one pounds altogether.", 'that 31 pound altogether');
  assert.deepEqual(S.misses, { "that's": 1, pounds: 1 });
  assert.deepEqual([S.answers['x:endings'].n, S.answers['x:endings'].bad], [2, 2]);
});

test('聽寫：漏字的清單不會無限變長', () => {
  const misses = {};
  for (let i = 0; i < 301; i++) misses['w' + i] = i + 1;
  fresh({ misses });
  logDictation('d:d1:0', 'Hello there.', '');
  const kept = Object.keys(S.misses);
  assert.equal(kept.length, 200);
  assert.equal(kept.includes('w300'), true, '保留最常漏的');
  assert.equal(kept.includes('w0'), false);
});

test('步驟紀錄：做完的次數、跳過的次數、花的秒數', () => {
  fresh();
  logStep('shadow', { sec: 120.4 });
  logStep('shadow', { sec: 99999 });
  logStep('shadow', { skip: true, sec: 5 });
  logStep('dict');
  assert.deepEqual(S.steps.shadow, { n: 2, skip: 1, sec: 1020 }, '單次最多算 15 分鐘，跳過的不算時間');
  assert.deepEqual(S.steps.dict, { n: 1, skip: 0, sec: 0 });
});

test('複習時按「忘記」會累計次數', () => {
  fresh();
  gradeCard('name', 2);
  assert.equal(S.cards.name.lapses, undefined);
  gradeCard('name', 0);
  gradeCard('name', 0);
  assert.equal(S.cards.name.lapses, 2);
});

test('學習報告：整理出文法、句子、單字、聽寫、辨音的弱點', () => {
  const u = UNITS[0];
  const g = GRAMMAR[0];
  fresh({
    lessonN: 5,
    answers: {
      [`g:${g.id}:0`]: { n: 4, bad: 3, run: 0, t: 1 },
      [`g:${g.id}:1`]: { n: 4, bad: 1, run: 2, t: 1 },
      [`b:${u.id}:1`]: { n: 2, bad: 2, run: 0, t: 1 },
      [`s:${u.id}:3`]: { n: 5, bad: 1, run: 2, t: 1 },
      [`d:${u.id}:0`]: { n: 1, bad: 0, run: 1, t: 1 },
      'n:teen': { n: 4, bad: 3, run: 0, t: 1 },
      [`r:${u.id}:0`]: { n: 1, bad: 1, run: 0, t: 1 },
      'x:endings': { n: 10, bad: 4, run: 0, t: 1 },
    },
    misses: { works: 3, the: 1 },
    pairs: { 'ship|sheep': { n: 4, ok: 1 }, 'sip|ship': { n: 2, ok: 2 } },
    steps: { shadow: { n: 2, skip: 3, sec: 240 } },
    cards: { name: { ivl: 1, ease: 2.5, reps: 1, due: 0, lapses: 4 }, [`c:${u.id}:1`]: { ivl: 1, ease: 2.5, reps: 1, due: 0, lapses: 9 } },
    cando: { [u.id]: 2 },
    custom: [{ word: 'deadline', zh: '截止日' }],
  });
  const r = buildReport();
  assert.equal(r.app, 'english-coach');
  assert.equal(r.schema, REPORT_SCHEMA);
  assert.equal(r.progress.lessons, 5);
  assert.equal(r.progress.unit, 2);
  assert.deepEqual(r.grammar, [{ id: g.id, title: g.title, n: 8, bad: 4, wrong: 50, best: null }]);
  assert.deepEqual(r.sentences.map((s) => [s.type, s.en, s.bad]), [['組句', u.lines[1][1], 2], ['說句子', u.lines[3][1], 1]], '沒答錯過的句子不列');
  assert.deepEqual(r.words, [{ word: 'name', unit: 1, lapses: 4 }], '句子卡不算單字');
  assert.deepEqual(r.misses, [{ word: 'works', n: 3 }, { word: 'the', n: 1 }]);
  assert.deepEqual(r.endings, { seen: 10, dropped: 4, droppedRate: 40 });
  assert.deepEqual(r.pairs.map((p) => [p.pair, p.wrong]), [['ship / sheep', 75], ['sip / ship', 0]]);
  assert.deepEqual(r.numbers, [{ type: 'teen', n: 4, wrong: 75 }]);
  assert.deepEqual(r.reading, [{ unit: 1, q: '0', n: 1, bad: 1 }]);
  assert.deepEqual(r.steps, [{ type: 'shadow', done: 2, skipped: 3, avgSec: 120 }]);
  assert.deepEqual(r.cando, [{ unit: 1, level: 2 }]);
  assert.deepEqual(r.customWords, ['deadline']);
  assert.equal(reportHasData(r), true);
});

test('學習報告：沒有資料時是空的', () => {
  fresh();
  const r = buildReport();
  assert.equal(reportHasData(r), false);
  assert.deepEqual([r.grammar, r.sentences, r.words, r.misses, r.pairs, r.numbers, r.reading, r.steps, r.cando, r.customWords], [[], [], [], [], [], [], [], [], [], []]);
});

test('學習報告：不含個人資料、作文內容或同步權杖', () => {
  fresh({
    lessonN: 3,
    essays: { 'Task 1': '我寫的作文內容 my secret essay' },
    essayT: { 'Task 1': 5 },
    custom: [{ word: 'salary', zh: '我的薪水是祕密', ex: 'My salary is private.' }],
    settings: { voice: 'My Private Voice Name' },
  });
  const text = reportText(buildReport());
  for (const bad of ['secret essay', '作文內容', '我的薪水', 'My salary is private', 'Private Voice', 'token', 'gist']) {
    assert.equal(text.includes(bad), false, `報告不該出現「${bad}」`);
  }
  assert.ok(text.includes('salary'), '自訂單字只列英文');
  const json = JSON.parse(text.slice(text.indexOf('{')));
  assert.deepEqual(Object.keys(json).sort(), ['app', 'cando', 'customWords', 'date', 'endings', 'grammar', 'misses', 'numbers', 'pairs', 'progress', 'reading', 'schema', 'sentences', 'settings', 'steps', 'words']);
  assert.deepEqual(Object.keys(json.settings).sort(), ['accent', 'daily', 'marks', 'newPerDay', 'rate']);
});

test('同步：作答紀錄取作答次數多的那一份，漏字和步驟取較大的數字', () => {
  const a = st({
    answers: { x: { n: 3, bad: 1, run: 2, t: 10 }, y: { n: 1, bad: 1, run: 0, t: 5 }, same: { n: 2, bad: 1, run: 0, t: 9 } },
    misses: { works: 2, the: 5 },
    steps: { shadow: { n: 4, skip: 0, sec: 100 } },
  });
  const b = st({
    answers: { x: { n: 2, bad: 1, run: 1, t: 99 }, z: { n: 1, bad: 0, run: 1, t: 7 }, same: { n: 2, bad: 0, run: 2, t: 20 } },
    misses: { works: 3, bank: 1 },
    steps: { shadow: { n: 2, skip: 3, sec: 60 }, dict: { n: 1, skip: 0, sec: 30 } },
  });
  for (const m of [mergeStates(a, b), mergeStates(b, a)]) {
    assert.equal(m.answers.x.n, 3, '次數多的贏');
    assert.equal(m.answers.x.run, 2);
    assert.equal(m.answers.same.run, 2, '次數一樣時取較新的');
    assert.ok(m.answers.y && m.answers.z);
    assert.deepEqual(m.misses, { works: 3, the: 5, bank: 1 });
    assert.deepEqual(m.steps, { shadow: { n: 4, skip: 3, sec: 100 }, dict: { n: 1, skip: 0, sec: 30 } });
  }
});

test('同步：重設之後，重設前的作答紀錄不會從別台裝置帶回來', () => {
  const old = st({ answers: { x: { n: 3, bad: 1, run: 0, t: 10 }, later: { n: 1, bad: 1, run: 0, t: 200 } }, misses: { works: 2 }, steps: { shadow: { n: 1, skip: 0, sec: 9 } } });
  const d = dropBefore(old, 100);
  assert.deepEqual(Object.keys(d.answers), ['later']);
  assert.deepEqual(d.misses, {});
  assert.deepEqual(d.steps, {});
});
