import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitEnd, tokenize, normWords, compareWords, diffWords, wordCount } from '../../js/core/text.js';
import { replaceState, S } from '../../js/core/store.js';
import { stems, lookup, toUS, loc, parseRows, RAW_WORDS, allWords, pairsL, baseWords } from '../../js/core/words.js';

const end = (w) => splitEnd(w).end;

test('字尾標示：複數與第三人稱的 s、過去式的 ed、縮寫', () => {
  assert.deepEqual(splitEnd('works'), { head: 'work', end: 's', punct: '' });
  assert.deepEqual(splitEnd('visited.'), { head: 'visit', end: 'ed', punct: '.' });
  assert.deepEqual(splitEnd("I'm"), { head: 'I', end: "'m", punct: '' });
  assert.deepEqual(splitEnd("didn't,"), { head: 'did', end: "n't", punct: ',' });
  assert.equal(end("she's"), "'s");
  assert.equal(end("we'll"), "'ll");
  assert.equal(end('friends?'), 's');
  assert.equal(end('has'), 's');
});

test('字尾標示：不是文法字尾的不標', () => {
  for (const w of ['this', 'yes', 'bus', 'was', 'always', 'glass', 'his', 'is', 'us', 'need', 'bed', 'red', 'hundred', 'Alex', 'as', 'Mr.', '12', '£15.50', 'Wi-Fi']) {
    assert.equal(end(w), '', w);
  }
});

test('切字時保留每個字在原句的位置', () => {
  const t = tokenize('Go straight  on.');
  assert.deepEqual(t.filter((x) => x.word).map((x) => [x.text, x.start]), [['Go', 0], ['straight', 3], ['on.', 13]]);
  assert.equal(t.map((x) => x.text).join(''), 'Go straight  on.');
});

test('比對前的正規化：大小寫、標點、彎引號、英美拼字都不影響', () => {
  assert.deepEqual(normWords("I’m from Taiwan!"), ["i'm", 'from', 'taiwan']);
  assert.deepEqual(normWords('I practise every day.'), normWords('i practice every day'));
  assert.equal(wordCount('Could you say it again?'), 5);
});

test('比對：全對、漏字、多字、順序錯', () => {
  assert.equal(compareWords('Nice to meet you.', 'nice to meet you').score, 100);
  const miss = compareWords('Could you say it again?', 'could you say again');
  assert.deepEqual(miss.hit, [true, true, true, false, true]);
  assert.equal(miss.score, 80);
  assert.equal(compareWords('I work in an office.', 'I really work in an office').score, 100, '多說的字不扣分');
  assert.equal(compareWords('Where are you from?', '').score, 0);
  assert.equal(compareWords('', 'hello').score, 0);
});

test('逐字標出對錯，標點和空白不算字', () => {
  const d = diffWords('Sorry, I did not catch that.', 'sorry I did catch');
  assert.deepEqual(d.parts.filter((p) => p.ok !== null).map((p) => [p.text, p.ok]), [['Sorry,', true], ['I', true], ['did', true], ['not', false], ['catch', true], ['that.', false]]);
  assert.equal(d.parts.map((p) => p.text).join(''), 'Sorry, I did not catch that.');
  assert.equal(d.score, 67);
});

test('單字格式解析', () => {
  const [w] = parseRows('work|v./n.|/wɜːk/|工作|I work in an office.|我在辦公室工作。|/wɜːrk/', { level: 'A1' });
  assert.deepEqual(w, { id: 'work', word: 'work', pos: 'v./n.', ipa: '/wɜːk/', ipaUS: '/wɜːrk/', zh: '工作', ex: 'I work in an office.', exZh: '我在辦公室工作。', level: 'A1' });
});

test('單字代號不重複，每個字都有中文和音標', () => {
  const ids = RAW_WORDS.map((w) => w.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const w of RAW_WORDS) {
    assert.ok(w.zh, `${w.id} 缺中文`);
    assert.match(w.ipa, /^\/.+\/$/, `${w.id} 的音標格式`);
  }
});

test('查字：原形、字尾變化、不規則變化、縮寫', () => {
  replaceState({ v: 4 });
  const cases = { name: 'name', Works: 'work', learning: 'learn', 'practised.': 'practise', films: 'film', countries: 'country', went: 'go', "didn't": null, sisters: 'sister', bigger: 'big', easily: 'easily', "sister's": 'sister' };
  for (const [tok, want] of Object.entries(cases)) {
    if (want === null) continue;
    const hit = lookup(tok);
    assert.ok(hit, `查不到 ${tok}`);
    assert.equal(hit.word, want, tok);
  }
  assert.equal(lookup('xyzzy'), null);
  assert.ok(stems('stopped').includes('stop'));
  assert.ok(stems('making').includes('make'));
  assert.ok(stems('studies').includes('study'));
});

test('自訂單字查得到', () => {
  replaceState({ v: 4, custom: [{ word: 'Kettle', zh: '水壺', ex: '', t: 1 }] });
  assert.equal(lookup('kettle').zh, '水壺');
  assert.equal(allWords().at(-1).id, 'my:Kettle');
});

test('美式口音：拼字和音標換成美式，代號不變', () => {
  assert.equal(toUS('I practise at the city centre. My favourite colour is grey.'), 'I practice at the city center. My favorite color is gray.');
  assert.equal(toUS('Practise!'), 'Practice!');
  replaceState({ v: 4 });
  assert.equal(loc('centre'), 'centre');
  S.settings.accent = 'US';
  assert.equal(loc('centre'), 'center');
  const work = baseWords().find((w) => w.id === 'work');
  assert.equal(work.ipa, '/wɜːrk/');
  const practise = baseWords().find((w) => w.id === 'practise');
  assert.equal(practise.word, 'practice');
  assert.ok(lookup('practise') && lookup('practice'));
  const cant = pairsL().find((p) => p.b === "can't");
  assert.equal(cant.ib, '/kænt/');
  S.settings.accent = 'GB';
  assert.equal(pairsL().find((p) => p.b === "can't").ib, '/kɑːnt/');
});

test('有重音符號的字：café 和 cafe 算同一個字，查字時不會被切成 caf', () => {
  assert.deepEqual(normWords('The café is open.'), ['the', 'cafe', 'is', 'open']);
  assert.equal(compareWords('Let us meet at the café.', 'let us meet at the cafe').score, 100);
  assert.equal(compareWords('Let us meet at the café.', 'let us meet at the café').score, 100);
  assert.equal(compareWords('Let us meet at the café.', 'let us meet at the caf').score, 83, '少打一個字母還是算錯');
  assert.deepEqual(diffWords('A café.', 'a cafe').parts.filter((p) => p.ok !== null).map((p) => p.ok), [true, true]);
  assert.equal(stems('café,')[0], 'café');
  const hit = lookup('café');
  assert.ok(hit && /caf/.test(hit.word), '教材裡出現的 café 查得到');
});

test('一個片段裡有兩個字（five-minute、half-past）：漏掉後面的字時，標錯的是真的漏掉的那個字', () => {
  const marks = (target, said) => Object.fromEntries(diffWords(target, said).parts.filter((p) => p.ok !== null).map((p) => [p.text, p.ok]));
  assert.deepEqual(marks("No, it's about a five-minute walk.", "No, it's about a five-minute xxxx"),
    { 'No,': true, "it's": true, about: true, a: true, 'five-minute': true, 'walk.': false });
  assert.deepEqual(marks('The meeting is at half-past nine.', 'The meeting is at past nine.'),
    { The: true, meeting: true, is: true, at: true, 'half-past': false, 'nine.': true });
  assert.equal(diffWords('The Wi-Fi password is on a card.', 'the wifi password is on a card').parts.find((p) => p.text === 'Wi-Fi').ok, false);
  assert.equal(diffWords('The Wi-Fi password is on a card.', 'the wi fi password is on a card').score, 100, '分開打也算對');
});

test('打的字剛好是程式內建的名稱（constructor）也不會出錯', () => {
  assert.equal(toUS('constructor'), 'constructor');
  assert.equal(toUS('Constructor toString valueOf'), 'Constructor toString valueOf');
  assert.deepEqual(normWords('A constructor.'), ['a', 'constructor']);
  assert.equal(compareWords('I like it.', 'I like the constructor').score, 67);
  assert.equal(stems('constructor')[0], 'constructor');
  assert.ok(stems('constructor').every((x) => typeof x === 'string'));
  assert.equal(lookup('constructor'), null);
});

test('不是文法字尾的 s 不畫底線：afterwards、nowadays、whereas、yours', () => {
  for (const w of ['afterwards', 'indoors', 'nowadays', 'whereas', 'yours', 'Nowadays,']) assert.equal(end(w), '', w);
  for (const w of ['stairs', 'clothes', 'goes', 'has']) assert.equal(end(w), 's', w);
});
