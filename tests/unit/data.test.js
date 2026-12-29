// 內容檢查：每個單元、文法課、單字的欄位都完整，格式正確，沒有混入美式拼字。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { UNITS, BOOKS } from '../../content/course.js';
import { GRAMMAR } from '../../content/grammar.js';
import { SOUNDS, PAIRS } from '../../content/sounds.js';
import { EXTRA_WORDS } from '../../content/words-extra.js';
import { PACKS } from '../../content/packs.js';
import { GLOSSARY } from '../../content/glossary.js';
import { IELTS } from '../../content/ielts.js';
import { PHASES, TIPS, REPAIR, SHOW_CARDS } from '../../content/plan.js';
import { ICONS } from '../../js/ui/icons.js';
import { parseRows, stems, unitWords, lookup, RAW_WORDS } from '../../js/core/words.js';

const isText = (s) => typeof s === 'string' && s.trim().length > 0 && s === s.trim();
const ENDS = /[.?!]["”]?$/;

/** 全部的英文句子，附上出處，給拼字和標點檢查用 */
function allEnglish() {
  const out = [];
  for (const u of UNITS) {
    u.lines.forEach((l, i) => out.push([`單元 ${u.n} 對話 ${i + 1}`, l[1]]));
    u.read.text.forEach((t, i) => out.push([`單元 ${u.n} 短文 ${i + 1}`, t[0]]));
    u.frames.forEach((f, i) => { out.push([`單元 ${u.n} 句型 ${i + 1}`, f.en]); f.opts.forEach((o) => out.push([`單元 ${u.n} 句型 ${i + 1} 選項`, o[0]])); });
    unitWords(u).forEach((w) => out.push([`單元 ${u.n} 單字 ${w.word} 例句`, w.ex]));
  }
  for (const [lvl, text] of Object.entries(EXTRA_WORDS)) parseRows(text).forEach((w) => out.push([`補充單字 ${lvl} ${w.word} 例句`, w.ex]));
  for (const g of GRAMMAR) {
    g.examples.forEach((e, i) => out.push([`文法 ${g.id} 例句 ${i + 1}`, e[0]]));
    g.quiz.forEach((q, i) => { if (!/[\u4e00-\u9fff]/.test(q.q)) out.push([`文法 ${g.id} 第 ${i + 1} 題`, q.q]); });
  }
  REPAIR.forEach((r, i) => out.push([`救急句 ${i + 1}`, r[0]]));
  SHOW_CARDS.forEach((r, i) => out.push([`大字卡 ${i + 1}`, r[0]]));
  for (const p of PACKS) parseRows(p.words.split('\n').filter((r) => !r.startsWith('=')).join('\n')).forEach((w) => { if (w.ex) out.push([`字包 ${p.id} ${w.word} 例句`, w.ex]); });
  for (const [part, qs] of Object.entries(IELTS.speak)) qs.forEach((q, i) => out.push([`IELTS 口說 ${part} 第 ${i + 1} 題`, q]));
  IELTS.write.forEach((q, i) => out.push([`IELTS 寫作第 ${i + 1} 題`, q]));
  return out;
}

test('單元：編號連續、代號不重複、基本欄位完整', () => {
  const ids = new Set();
  UNITS.forEach((u, i) => {
    assert.equal(u.n, i + 1);
    assert.match(u.id, /^d\d+$/);
    assert.ok(!ids.has(u.id), `代號重複 ${u.id}`);
    ids.add(u.id);
    assert.ok(['A1', 'A2', 'B1'].includes(u.level), `單元 ${u.n} 的程度`);
    for (const k of ['title', 'tip', 'cando', 'icon']) assert.ok(isText(u[k]), `單元 ${u.n} 缺 ${k}`);
    assert.ok(ICONS[u.icon], `單元 ${u.n} 的圖示 ${u.icon} 不存在`);
    assert.ok(u.cando.startsWith('我可以'), `單元 ${u.n} 的目標要用「我可以」開頭`);
  });
  assert.equal(BOOKS.at(-1).to, UNITS.length);
});

test('對話：至少 8 句，A 和 B 都有台詞，每句有中文，英文句尾有標點', () => {
  for (const u of UNITS) {
    assert.ok(u.lines.length >= 8 && u.lines.length <= 12, `單元 ${u.n} 對話長度 ${u.lines.length}`);
    assert.ok(u.lines.filter((l) => l[0] === 'B').length >= 3, `單元 ${u.n} 的 B 至少 3 句`);
    u.lines.forEach((l, i) => {
      assert.equal(l.length, 3, `單元 ${u.n} 第 ${i + 1} 句`);
      assert.ok(l[0] === 'A' || l[0] === 'B');
      assert.ok(isText(l[1]) && isText(l[2]), `單元 ${u.n} 第 ${i + 1} 句`);
      assert.match(l[1], ENDS, `單元 ${u.n} 第 ${i + 1} 句：${l[1]}`);
    });
  }
});

test('大意題：選項不重複，答案在範圍內', () => {
  for (const u of UNITS) {
    assert.ok(isText(u.gist.q));
    assert.ok(u.gist.opts.length >= 3 && new Set(u.gist.opts).size === u.gist.opts.length, `單元 ${u.n}`);
    assert.ok(Number.isInteger(u.gist.a) && u.gist.a >= 0 && u.gist.a < u.gist.opts.length, `單元 ${u.n}`);
  }
});

test('單元單字：12 到 15 個，欄位完整，而且出現在這個單元的課文裡', () => {
  const seen = new Map();
  for (const u of UNITS) {
    const rows = u.words.trim().split('\n');
    assert.ok(rows.length >= 12 && rows.length <= 15, `單元 ${u.n} 有 ${rows.length} 個單字`);
    assert.equal(rows.length % 3, 0, `單元 ${u.n} 的單字要能平分給三堂課`);
    const text = [...u.lines.map((l) => l[1]), ...u.read.text.map((t) => t[0]), u.read.title, ...u.frames.flatMap((f) => [f.en, ...f.opts.map((o) => o[0])])].join(' ');
    const have = new Set(text.split(/\s+/).flatMap((t) => stems(t)));
    for (const row of rows) {
      const f = row.split('|');
      assert.ok(f.length === 6 || f.length === 7, `單元 ${u.n}：${row}`);
      const [word, pos, ipa, zh, ex, exZh, us] = f;
      assert.ok(isText(word) && isText(pos) && isText(zh) && isText(ex) && isText(exZh), `單元 ${u.n}：${row}`);
      assert.match(ipa, /^\/[^/]+\/$/, `單元 ${u.n} ${word} 的音標`);
      if (us !== undefined) { assert.match(us, /^\/[^/]+\/$/, `單元 ${u.n} ${word} 的美式音標`); assert.notEqual(us, ipa, `單元 ${u.n} ${word} 的美式音標和英式一樣就不用寫`); }
      assert.match(ex, ENDS, `單元 ${u.n} ${word} 的例句`);
      assert.ok(!seen.has(word), `${word} 同時出現在單元 ${seen.get(word)} 和單元 ${u.n}`);
      seen.set(word, u.n);
      const parts = word.split(/\s+/).filter((p) => !['a', 'to', 'the', 'of', 'i', "i'd", "i'm"].includes(p.toLowerCase()));
      const found = parts.every((p) => stems(p).some((s) => have.has(s)));
      assert.ok(found, `單元 ${u.n} 的單字 ${word} 沒有出現在課文裡`);
    }
  }
});

test('替換句型：每句一個空格，至少兩個選項', () => {
  for (const u of UNITS) {
    assert.ok(u.frames.length >= 3, `單元 ${u.n}`);
    for (const f of u.frames) {
      assert.equal(f.en.split('___').length, 2, `單元 ${u.n}：${f.en}`);
      assert.ok(f.zh.includes('＿'), `單元 ${u.n}：${f.zh}`);
      assert.ok(f.opts.length >= 2);
      for (const o of f.opts) assert.ok(o.length === 2 && isText(o[0]) && isText(o[1]), `單元 ${u.n}：${f.en}`);
      assert.equal(new Set(f.opts.map((o) => o[0])).size, f.opts.length, `單元 ${u.n}：${f.en} 選項重複`);
    }
  }
});

test('短文：至少 5 句，兩題以上是非題', () => {
  for (const u of UNITS) {
    assert.ok(isText(u.read.title));
    assert.ok(u.read.text.length >= 5, `單元 ${u.n}`);
    for (const t of u.read.text) { assert.ok(t.length === 2 && isText(t[0]) && isText(t[1])); assert.match(t[0], ENDS, `單元 ${u.n}：${t[0]}`); }
    assert.ok(u.read.qs.length >= 2);
    for (const q of u.read.qs) assert.ok(isText(q.q) && typeof q.a === 'boolean', `單元 ${u.n}`);
    assert.ok(u.read.qs.some((q) => q.a) && u.read.qs.some((q) => !q.a), `單元 ${u.n} 的是非題要有對也有錯`);
  }
});

test('文法課：代號不重複，每課 4 題，答案在範圍內', () => {
  const ids = GRAMMAR.map((g) => g.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const g of GRAMMAR) {
    assert.ok(isText(g.title));
    assert.ok(g.points.length >= 2 && g.points.every(isText), g.id);
    assert.ok(g.examples.length >= 3 && g.examples.every((e) => e.length === 2 && isText(e[0]) && isText(e[1])), g.id);
    assert.equal(g.quiz.length, 4, g.id);
    for (const q of g.quiz) {
      assert.ok(isText(q.q), `${g.id} 有空白的題目`);
      assert.ok(q.opts.length >= 2 && new Set(q.opts).size === q.opts.length, `${g.id}：${q.q}`);
      assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < q.opts.length, `${g.id}：${q.q}`);
      assert.ok(isText(q.why), `${g.id}：${q.q}`);
    }
  }
  for (const u of UNITS) if (u.grammar) assert.ok(ids.includes(u.grammar), `單元 ${u.n} 的文法 ${u.grammar} 不存在`);
});

test('每一課文法都有單元在教', () => {
  const used = new Set(UNITS.map((u) => u.grammar).filter(Boolean));
  for (const g of GRAMMAR) assert.ok(used.has(g.id), `${g.id} 沒有單元使用`);
});

test('發音與辨音', () => {
  for (const s of SOUNDS) { assert.match(s.sym, /^\/.+\/$/); assert.ok(isText(s.how) && isText(s.hint) && s.ex.length >= 3); }
  const keys = PAIRS.map((p) => `${p.a}|${p.b}`);
  assert.equal(new Set(keys).size, keys.length);
  for (const p of PAIRS) {
    assert.ok(isText(p.a) && isText(p.b) && isText(p.hint) && p.a !== p.b);
    assert.match(p.ia, /^\/.+\/$/); assert.match(p.ib, /^\/.+\/$/);
    assert.notEqual(p.ia, p.ib, `${p.a} 和 ${p.b} 的音標一樣`);
  }
});

test('補充單字、字包、小字典的格式', () => {
  for (const [lvl, text] of Object.entries(EXTRA_WORDS)) {
    for (const row of text.trim().split('\n')) {
      const f = row.split('|');
      assert.ok((f.length === 6 || f.length === 7) && f.slice(0, 6).every(isText), `補充單字 ${lvl}：${row}`);
      assert.match(f[2], /^\/[^/]+\/$/, row);
    }
  }
  const packIds = new Set();
  const known = new Set();
  for (const u of UNITS) unitWords(u).forEach((w) => known.add(w.word));
  for (const text of Object.values(EXTRA_WORDS)) parseRows(text).forEach((w) => known.add(w.word));
  for (const p of PACKS) {
    assert.ok(isText(p.id) && isText(p.title) && ICONS[p.icon], `字包 ${p.id}`);
    assert.ok(!packIds.has(p.id)); packIds.add(p.id);
    const inPack = new Set();
    for (const row of p.words.trim().split('\n')) {
      const word = row.startsWith('=') ? row.slice(1) : row.split('|')[0];
      assert.ok(!inPack.has(word), `字包 ${p.id} 裡 ${word} 重複了`);
      inPack.add(word);
      if (row.startsWith('=')) { assert.ok(known.has(word), `字包 ${p.id} 引用的 ${word} 不存在`); continue; }
      const f = row.split('|');
      assert.ok(f.length >= 4 && f.length <= 7 && isText(f[0]) && isText(f[1]) && isText(f[3]), `字包 ${p.id}：${row}`);
      assert.match(f[2], /^\/[^/]+\/$/, row);
      if (f[4]) { assert.ok(isText(f[5] || ''), `字包 ${p.id} 的 ${word} 有例句但沒有中文`); assert.match(f[4], ENDS, row); }
      if (f[6] !== undefined) { assert.match(f[6], /^\/[^/]+\/$/, row); assert.notEqual(f[6], f[2], `字包 ${p.id} 的 ${word} 美式音標和英式一樣就不用寫`); }
      assert.ok(!known.has(word), `字包 ${p.id} 的 ${word} 在別處已經教過，請改寫成「=${word}」`);
      known.add(word);
    }
    assert.ok(inPack.size >= 10, `字包 ${p.id} 至少 10 個字`);
  }
  for (const row of GLOSSARY.trim().split('\n').filter(Boolean)) {
    const f = row.split('|');
    assert.ok((f.length === 3 || f.length === 4) && isText(f[0]) && isText(f[2]), `小字典：${row}`);
    assert.match(f[1], /^\/[^/]+\/$/, row);
  }
});

test('英文內容用英式拼字', () => {
  const US = /\b(color|colors|favorite|center|neighbor|neighbors|behavior|realize|analyze|traveling|traveled|gray|theater|organize|apologize|recognize|canceled|learned|mom|math|vacation|apartment|elevator)\b/i;
  const VERB_PRACTICE = /\b(to|I|you|we|they|can|should|must|will) practice\b/;
  for (const [where, en] of allEnglish()) {
    assert.ok(!US.test(en), `${where} 有美式用字：${en}`);
    assert.ok(!VERB_PRACTICE.test(en), `${where} 的動詞要拼成 practise：${en}`);
  }
});

test('英文句子的標點和空白', () => {
  for (const [where, en] of allEnglish()) {
    assert.ok(!/ {2,}/.test(en), `${where} 有連續空白：${en}`);
    assert.ok(!/ [,.?!;:]/.test(en), `${where} 標點前有空白：${en}`);
    assert.ok(!/[，。？！、；：「」]/.test(en), `${where} 有全形標點：${en}`);
    assert.ok(!/\b(one|two|three|four|five|six|seven|eight|nine|ten|\d+) (minute|hour|day|week|year|mile|pound) (walk|drive|ride|trip|holiday|break|note|flight|course)\b/i.test(en), `${where} 的複合形容詞要加連字號：${en}`);
  }
});

test('中文內容用全形標點，不用破折號', () => {
  const zh = [];
  for (const u of UNITS) { zh.push(u.tip, u.cando, ...u.lines.map((l) => l[2]), ...u.read.text.map((t) => t[1]), ...u.read.qs.map((q) => q.q)); }
  for (const g of GRAMMAR) zh.push(...g.points, ...g.quiz.map((q) => q.why));
  zh.push(...TIPS);
  for (const s of zh) assert.ok(!/—|──/.test(s), `不要用破折號：${s}`);
});

test('IELTS、路線、救急句的資料', () => {
  assert.ok(IELTS.speak['Part 1'].length >= 5 && IELTS.write.length >= 3);
  let next = 1;
  for (const p of PHASES) { assert.equal(p.weeks[0], next, `階段 ${p.name} 的週次要接續`); next = p.weeks[1] + 1; assert.ok(isText(p.goal) && p.focus.length >= 2); }
  assert.ok(TIPS.length >= 7 && TIPS.every(isText));
  assert.ok(REPAIR.length >= 10 && REPAIR.every((r) => isText(r[0]) && isText(r[1])));
  assert.ok(SHOW_CARDS.length >= 3);
});

test('小字典：條目不重複，也不和單字卡重複', () => {
  const cards = new Set(RAW_WORDS.map((w) => w.word.toLowerCase()));
  const seen = new Set();
  for (const row of GLOSSARY.trim().split('\n').filter(Boolean)) {
    const key = row.split('|')[0].toLowerCase();
    assert.ok(!seen.has(key), `小字典裡 ${key} 重複了`);
    assert.ok(!cards.has(key), `${key} 已經是單字卡，不用再放進小字典`);
    seen.add(key);
  }
});

test('課文裡的每個字都查得到（單字卡、字包或小字典）', () => {
  // 文法題裡故意寫錯的選項不算
  const wrongOnPurpose = new Set(['buyed', 'goed', 'expensiver', 'shoulds', 'downs']);
  const texts = allEnglish().map(([where, en]) => [where, en.replace(/___/g, ' ')]);
  for (const g of GRAMMAR) g.quiz.forEach((q) => q.opts.forEach((o) => texts.push([`文法 ${g.id} 的選項`, o])));
  for (const u of UNITS) texts.push([`單元 ${u.n} 短文標題`, u.read.title]);
  SOUNDS.forEach((s) => s.ex.forEach((x) => texts.push([`發音 ${s.sym} 的例字`, x])));
  PAIRS.forEach((x) => { texts.push(['辨音', x.a]); texts.push(['辨音', x.b]); });
  const missing = new Map();
  for (const [where, en] of texts) {
    for (const tok of en.split(/[\s/–—…]+/)) {
      const key = stems(tok)[0];
      if (!key || !/[a-z]/.test(key) || wrongOnPurpose.has(key)) continue;
      if (!lookup(tok)) missing.set(key, where);
    }
  }
  assert.deepEqual([...missing].map(([k, where]) => `${k}（${where}）`), [], '這些字點了會查不到，請加進 content/glossary.js');
});
