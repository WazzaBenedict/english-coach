// 單字庫：把單元單字、補充單字、主題字包、查字用小字典和自訂單字整理成同一種格式。
// 內容一律用英式拼字與音標寫；口音設成美國時，在這裡換成美式。
import { UNITS, PER_UNIT } from '../../data/course.js';
import { EXTRA_WORDS } from '../../data/words-extra.js';
import { PACKS } from '../../data/packs.js';
import { GLOSSARY } from '../../data/glossary.js';
import { PAIRS } from '../../data/sounds.js';
import { S } from './store.js';

export const LEVELS = [['A1', '基礎'], ['A2', '初級'], ['B1', '中級'], ['IELTS', '學術'], ['MY', '自訂']];

// ---------- 口音 ----------
export const isGB = () => S.settings.accent !== 'US';
export const accentLang = () => (isGB() ? 'en-GB' : 'en-US');
export const accentRe = () => (isGB() ? /^en[-_]GB/i : /^en[-_]US/i);

/** 英式拼字 -> 美式拼字。只列課程內容裡出現的字。 */
export const US_SPELL = {
  practise: 'practice', practised: 'practiced', practising: 'practicing', neighbour: 'neighbor', neighbours: 'neighbors',
  behaviour: 'behavior', realise: 'realize', realised: 'realized', analyse: 'analyze', centre: 'center', favourite: 'favorite',
  colour: 'color', colours: 'colors', learnt: 'learned', theatre: 'theater', programme: 'program', travelling: 'traveling',
  travelled: 'traveled', grey: 'gray', organise: 'organize', organised: 'organized', apologise: 'apologize', recognise: 'recognize',
  cancelled: 'canceled', metre: 'meter', metres: 'meters', kilometre: 'kilometer', kilometres: 'kilometers', litre: 'liter', mum: 'mom',
};

export const toUS = (text) => String(text || '').replace(/[A-Za-z]+/g, (m) => {
  const r = US_SPELL[m.toLowerCase()];
  if (!r) return m;
  return m[0] === m[0].toUpperCase() ? r[0].toUpperCase() + r.slice(1) : r;
});

/** 依目前口音調整英文拼字 */
export const loc = (text) => (isGB() ? text : toUS(text));

// ---------- 解析 ----------
/** 解析「單字|詞性|英式音標|中文|例句|例句中文|美式音標」 */
export function parseRows(text, extra = {}) {
  return text.trim().split('\n').filter(Boolean).map((row) => {
    const [word, pos = '', ipa = '', zh = '', ex = '', exZh = '', ipaUS = ''] = row.split('|');
    return Object.assign({ id: word, word, pos, ipa, ipaUS, zh, ex, exZh }, extra);
  });
}

/** 單元單字依順序平均分給三堂一般課 */
export function unitWords(unit) {
  const rows = parseRows(unit.words, { level: unit.level, unit: unit.n });
  const size = Math.ceil(rows.length / 3);
  rows.forEach((w, i) => { w.lesson = (unit.n - 1) * PER_UNIT + Math.floor(i / size) + 1; });
  return rows;
}

function build() {
  const out = [];
  const seen = new Set();
  const add = (w) => { if (w.word && w.zh && !seen.has(w.id)) { seen.add(w.id); out.push(w); } };
  UNITS.forEach((u) => unitWords(u).forEach(add));
  for (const [level, text] of Object.entries(EXTRA_WORDS)) parseRows(text, { level }).forEach(add);
  PACKS.forEach((p) => parseRows(p.words, { level: 'A1', pack: p.id }).forEach(add));
  return out;
}

/** 全部內建單字（英式）。順序就是教學順序：單元、補充、字包。 */
export const RAW_WORDS = build();

const glossary = GLOSSARY.trim().split('\n').filter(Boolean).map((row) => {
  const [word, ipa = '', zh = '', ipaUS = ''] = row.split('|');
  return { id: 'g:' + word, word, pos: '', ipa, ipaUS, zh, ex: '', exZh: '', level: 'GLOSS', gloss: true };
});

const cache = { US: null };
const localise = (w) => Object.assign({}, w, { word: toUS(w.word), ipa: w.ipaUS || w.ipa, ex: toUS(w.ex) });

/** 內建單字，依目前口音調整拼字與音標 */
export function baseWords() {
  if (isGB()) return RAW_WORDS;
  if (!cache.US) cache.US = RAW_WORDS.map(localise);
  return cache.US;
}

export const customWords = () => S.custom.map((c) => Object.assign({ level: 'MY', pos: '', ipa: '', ex: '', exZh: '' }, c, { id: 'my:' + c.word }));

/** 會排進複習的全部單字：內建加自訂 */
export const allWords = () => baseWords().concat(customWords());

export const wordById = (id) => allWords().find((w) => w.id === id) || null;

/** 辨音題，依目前口音調整 */
export const pairsL = () => (isGB() ? PAIRS : PAIRS.map((p) => Object.assign({}, p, p.us || {})));
export const pairKey = (p) => `${p.a}|${p.b}`;

// ---------- 查字 ----------
const IRREGULAR = {
  am: 'be', is: 'be', are: 'be', was: 'be', were: 'be', been: 'be', has: 'have', had: 'have', does: 'do', did: 'do', done: 'do',
  went: 'go', gone: 'go', said: 'say', saw: 'see', seen: 'see', took: 'take', taken: 'take', made: 'make', got: 'get', came: 'come',
  ate: 'eat', eaten: 'eat', bought: 'buy', flew: 'fly', flown: 'fly', felt: 'feel', met: 'meet', spoke: 'speak', spoken: 'speak',
  told: 'tell', thought: 'think', gave: 'give', given: 'give', knew: 'know', known: 'know', wrote: 'write', written: 'write',
  heard: 'hear', learnt: 'learn', found: 'find', lost: 'lose', sent: 'send', spent: 'spend', built: 'build', broke: 'break',
  broken: 'break', drove: 'drive', driven: 'drive', forgot: 'forget', forgotten: 'forget', grew: 'grow', kept: 'keep', left: 'leave',
  meant: 'mean', paid: 'pay', ran: 'run', sat: 'sit', slept: 'sleep', stood: 'stand', taught: 'teach', understood: 'understand',
  wore: 'wear', worn: 'wear', won: 'win', began: 'begin', begun: 'begin', brought: 'bring', caught: 'catch', chose: 'choose',
  chosen: 'choose', drank: 'drink', fell: 'fall', fallen: 'fall', held: 'hold', sold: 'sell', sang: 'sing', swam: 'swim',
  woke: 'wake', children: 'child', men: 'man', women: 'woman', feet: 'foot', teeth: 'tooth', better: 'good', best: 'good',
  worse: 'bad', worst: 'bad', "can't": 'can', "won't": 'will', "don't": 'do', "doesn't": 'do', "didn't": 'do', "isn't": 'be',
  "aren't": 'be', "wasn't": 'be', "weren't": 'be', "haven't": 'have', "hasn't": 'have', "couldn't": 'could', "shouldn't": 'should',
  "wouldn't": 'would', "mustn't": 'must',
};

/** 一個字可能的原形，依可能性排列 */
export function stems(token) {
  const t = token.toLowerCase().replace(/[’‘]/g, "'").replace(/^[^a-z]+|[^a-z']+$/g, '').replace(/^'+|'+$/g, '');
  const out = [t];
  const add = (x) => { if (x && x.length > 1 && !out.includes(x)) out.push(x); };
  if (IRREGULAR[t]) add(IRREGULAR[t]);
  const m = t.match(/^(.+?)(n't|'s|'m|'re|'ll|'ve|'d)$/);
  if (m) add(m[1]);
  if (t.endsWith('ies')) add(t.slice(0, -3) + 'y');
  if (t.endsWith('ied')) add(t.slice(0, -3) + 'y');
  if (t.endsWith('ier')) add(t.slice(0, -3) + 'y');
  if (t.endsWith('iest')) add(t.slice(0, -4) + 'y');
  if (t.endsWith('ily')) add(t.slice(0, -3) + 'y');
  for (const suf of ['es', 's', 'ed', 'd', 'ing', 'ly', 'er', 'est', 'r', 'st']) {
    if (!t.endsWith(suf) || t.length - suf.length < 2) continue;
    const root = t.slice(0, -suf.length);
    add(root);
    if (['ed', 'ing', 'er', 'est'].includes(suf)) {
      add(root + 'e');
      if (/(.)\1$/.test(root)) add(root.slice(0, -1));
    }
  }
  return out;
}

let index = null;
let indexFor = '';
function wordIndex() {
  const stamp = `${S.settings.accent}|${S.custom.length}|${S.custom.map((c) => c.word).join(',')}`;
  if (index && indexFor === stamp) return index;
  index = new Map();
  const put = (w) => { const k = w.word.toLowerCase(); if (!index.has(k)) index.set(k, w); };
  customWords().forEach(put);
  baseWords().forEach(put);
  (isGB() ? glossary : glossary.map(localise)).forEach(put);
  // 英式和美式拼字都查得到同一個條目
  for (const [gb, us] of Object.entries(US_SPELL)) {
    if (index.has(gb) && !index.has(us)) index.set(us, index.get(gb));
    if (index.has(us) && !index.has(gb)) index.set(gb, index.get(us));
  }
  indexFor = stamp;
  return index;
}

/** 查一個字（會試著還原字尾變化）。找不到回傳 null。 */
export function lookup(token) {
  const idx = wordIndex();
  for (const s of stems(token)) if (idx.has(s)) return idx.get(s);
  return null;
}
