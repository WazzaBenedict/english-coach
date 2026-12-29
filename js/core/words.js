// 單字庫：把單元單字、補充單字、主題字包、查字用小字典和自訂單字整理成同一種格式。
// 內容一律用英式拼字與音標寫；口音設成美國時，在這裡換成美式。
import { UNITS, PER_UNIT } from '../../content/course.js';
import { EXTRA_WORDS } from '../../content/words-extra.js';
import { PACKS } from '../../content/packs.js';
import { GLOSSARY } from '../../content/glossary.js';
import { PAIRS } from '../../content/sounds.js';
import { S } from './store.js';
import { own } from './util.js';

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
  apologised: 'apologized', apologises: 'apologizes', realises: 'realizes', organising: 'organizing', recognised: 'recognized',
  favourites: 'favorites', centres: 'centers', neighbourhood: 'neighborhood', programmes: 'programs', cosy: 'cozy',
};

export const toUS = (text) => String(text || '').replace(/[A-Za-z]+/g, (m) => {
  const k = m.toLowerCase();
  if (!own(US_SPELL, k)) return m;
  const r = US_SPELL[k];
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

/** 字包代號 -> 字包裡的單字代號，依字包裡的順序。包含「=單字」這種在別處教過的字。 */
export const PACK_IDS = {};

function build() {
  const out = [];
  const seen = new Set();
  const add = (w) => { if (w.word && w.zh && !seen.has(w.id)) { seen.add(w.id); out.push(w); } };
  UNITS.forEach((u) => unitWords(u).forEach(add));
  for (const [level, text] of Object.entries(EXTRA_WORDS)) parseRows(text, { level }).forEach(add);
  for (const p of PACKS) {
    PACK_IDS[p.id] = [];
    for (const row of p.words.trim().split('\n').filter(Boolean)) {
      if (row.startsWith('=')) { PACK_IDS[p.id].push(row.slice(1)); continue; }
      const [w] = parseRows(row, { level: 'A1', pack: p.id });
      PACK_IDS[p.id].push(w.id);
      add(w);
    }
  }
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
  became: 'become', bit: 'bite', bitten: 'bite', blew: 'blow', blown: 'blow', burnt: 'burn', cost: 'cost', cut: 'cut', dealt: 'deal',
  drawn: 'draw', drew: 'draw', dreamt: 'dream', drunk: 'drink', fed: 'feed', fought: 'fight', froze: 'freeze', frozen: 'freeze',
  grown: 'grow', hid: 'hide', hidden: 'hide', hung: 'hang', laid: 'lay', led: 'lead', lent: 'lend', lit: 'light', lay: 'lie',
  rang: 'ring', rung: 'ring', rode: 'ride', ridden: 'ride', rose: 'rise', risen: 'rise', shook: 'shake', shaken: 'shake',
  shone: 'shine', shot: 'shoot', shown: 'show', shut: 'shut', smelt: 'smell', spelt: 'spell', stole: 'steal', stolen: 'steal',
  stuck: 'stick', sung: 'sing', swum: 'swim', threw: 'throw', thrown: 'throw', tore: 'tear', torn: 'tear', woken: 'wake',
  mice: 'mouse', people: 'person', knives: 'knife', wives: 'wife', shelves: 'shelf',
  "i'm": 'i', "he's": 'he', "she's": 'she', "it's": 'it', "that's": 'that', "what's": 'what', "there's": 'there', "let's": 'let',
};

/** 一個字可能的原形，依可能性排列 */
export function stems(token) {
  // 頭尾的標點去掉，中間的連字號和重音字母（café）留著
  const t = token.toLowerCase().replace(/[’‘]/g, "'").replace(/^[^\p{L}]+|[^\p{L}']+$/gu, '').replace(/^'+|'+$/g, '');
  const out = [t];
  const add = (x) => { if (x && x.length > 1 && !out.includes(x)) out.push(x); };
  if (own(IRREGULAR, t)) add(IRREGULAR[t]);
  const m = t.match(/^(.+?)(n't|'s|'m|'re|'ll|'ve|'d)$/);
  if (m) add(m[1]);
  if (t.endsWith('ies')) add(t.slice(0, -3) + 'y');
  if (t.endsWith('ied')) add(t.slice(0, -3) + 'y');
  if (t.endsWith('ier')) add(t.slice(0, -3) + 'y');
  if (t.endsWith('iest')) add(t.slice(0, -4) + 'y');
  if (t.endsWith('ily')) add(t.slice(0, -3) + 'y');
  // 比較長的字根先試：ones 先試 one 再試 on，uses 先試 use 再試 us
  for (const suf of ['s', 'es', 'd', 'ed', 'ing', 'ly', 'r', 'er', 'st', 'est']) {
    if (!t.endsWith(suf) || t.length - suf.length < 2) continue;
    const root = t.slice(0, -suf.length);
    if (['ed', 'ing', 'er', 'est'].includes(suf)) {
      // 字根是「母音加一個子音」結尾時，原形多半有 e（using 是 use，不是 us），先試加 e 的
      if (/[aeiou][^aeiouwxy]$/.test(root)) { add(root + 'e'); add(root); } else { add(root); add(root + 'e'); }
      if (/(.)\1$/.test(root)) add(root.slice(0, -1));
    } else add(root);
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
  // 有連字號的複合字（five-minute）整個查不到時，查最後一段
  const parts = stems(token)[0].split('-');
  if (parts.length > 1) for (const s of stems(parts[parts.length - 1])) if (idx.has(s)) return idx.get(s);
  return null;
}
