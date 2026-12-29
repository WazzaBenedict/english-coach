// 文字處理：把句子切成字、找出容易聽不見的字尾、比對使用者說的或寫的和正確答案差在哪裡。
import { toUS } from './words.js';

// 「聽不見的文法」：-s、-ed 和縮寫的字尾能量集中在高頻，高頻聽損的人很可能聽不到，所以在畫面上畫底線。
const NO_S = new Set(['this', 'yes', 'was', 'always', 'sometimes', 'perhaps', 'across', 'its', 'his', 'news', 'plus', 'bus', 'gas',
  'upstairs', 'downstairs', 'towards', 'besides', 'thanks', 'alex', 'wales', 'series', 'species', 'lens', 'tennis', 'paris', 'james', 'thomas', 'christmas',
  'afterwards', 'indoors', 'outdoors', 'nowadays', 'whereas', 'yours', 'hers', 'ours', 'theirs']);
const NO_ED = new Set(['need', 'bed', 'red', 'feed', 'speed', 'hundred', 'indeed', 'seed', 'weed', 'shed', 'sled', 'bleed', 'breed', 'greed']);

/**
 * 把一個字拆成 { head, end, punct }：end 是要畫底線的字尾，沒有就是空字串。
 * 例：works -> { head: 'work', end: 's' }，I'm -> { head: 'I', end: "'m" }
 */
export function splitEnd(tok) {
  const m = tok.match(/^(.*?)([.,!?;:"”)]*)$/);
  const core = m[1];
  const punct = m[2];
  const plain = { head: core, end: '', punct };
  const x = core.match(/^(.+?)(n['’]t|['’](?:s|m|re|ll|ve|d))$/i);
  if (x) return { head: x[1], end: x[2], punct };
  const low = core.toLowerCase();
  if (!/^[a-z]+$/.test(low)) return plain;
  if (low.length > 3 && low.endsWith('ed') && !NO_ED.has(low)) return { head: core.slice(0, -2), end: core.slice(-2), punct };
  if (low.length > 2 && low.endsWith('s') && !/(ss|us|is)$/.test(low) && !NO_S.has(low)) return { head: core.slice(0, -1), end: core.slice(-1), punct };
  return plain;
}

/**
 * 把句子切成片段，保留每個字在原句的位置（朗讀時用來標示唸到哪裡）。
 * 回傳 [{ text, start, word: true|false }]，word 為 false 的是空白。
 */
export function tokenize(text) {
  let i = 0;
  return text.split(/(\s+)/).filter((t) => t !== '').map((tok) => {
    const start = i;
    i += tok.length;
    return { text: tok, start, word: /\S/.test(tok) };
  });
}

/** 比對前的正規化：小寫、去標點、去掉字母上的重音符號（café 和 cafe 算同一個字）、英美拼字視為相同 */
export const normWords = (s) => toUS(String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’‘]/g, "'"))
  .replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean);

// ---------- 數字 ----------
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const ORDINALS = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
const MONEY = { '£': 'pound', $: 'dollar', '€': 'euro' };

/** 0 到 999 的英文說法，字和字之間用空白隔開：31 -> thirty one，120 -> one hundred and twenty */
export function numberWords(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
  return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' and ' + numberWords(n % 100) : '');
}

/** 序數：1 -> first，21 -> twenty first，30 -> thirtieth */
export const ordinalWords = (n) => numberWords(n).replace(/[a-z]+$/, (w) => ORDINALS[w] || (w.endsWith('y') ? w.slice(0, -1) + 'ieth' : w + 'th'));

/**
 * 把阿拉伯數字換成英文字，比對時 31 和 thirty-one 才會算同一個答案。
 * 語音辨識常把說出來的數字寫成阿拉伯數字（£12、12:30、30th），聽寫時也可能直接打數字。
 * 只處理三位數以內的整數、序數、金額和幾點幾分。年份、四位數以上和小數不動。
 */
export const spellNumbers = (text) => String(text)
  .replace(/(\d),(?=\d{3}(?!\d))/g, '$1')
  .replace(/([£$€])(\d{1,3})(?:\.(\d\d))?(?![\d.,]*\d)/g, (m, sym, a, b) => `${a} ${MONEY[sym]}${Number(a) === 1 ? '' : 's'}${Number(b) ? ' ' + Number(b) : ''} `)
  .replace(/(^|[^\d.,:])(\d{1,2})[:.](\d\d)(?!\d|[:.,]\d)/g, (m, pre, h, mm) => `${pre}${h} ${mm === '00' ? "o'clock" : mm[0] === '0' ? 'oh ' + mm[1] : mm} `)
  .replace(/(^|[^\w.,])(\d{1,3})(?:st|nd|rd|th)\b/gi, (m, pre, n) => pre + ordinalWords(Number(n)))
  .replace(/(\d)([a-z])/gi, '$1 $2')
  .replace(/(^|[^\w.,])(\d{1,3})(?!\d|[.,]\d)/g, (m, pre, n) => pre + numberWords(Number(n)));

// 兩種寫法都對的字，比對時當成同一個
const SAME = new Map([['okay', 'ok'], ['mister', 'mr'], ['missus', 'mrs'], ['doctor', 'dr']]);

/**
 * 比對用的字。在 normWords 之上再放寬三件事，免得把「聽對了，只是寫法不同」算成錯：
 * 數字寫成英文字（31 和 thirty-one）、不管有沒有撇號（thats 和 that's）、兩種寫法都對的字（OK 和 okay）。
 */
export const matchWords = (s) => normWords(spellNumbers(s)).map((w) => w.replace(/'/g, '')).filter(Boolean).map((w) => SAME.get(w) || w);

/** 目標句的每個字有沒有被說對或寫對（最長共同子序列），以及答對的百分比 */
export function compareWords(target, said) {
  const a = matchWords(target);
  // 連字號的字寫成一個字也算對（Wi-Fi 寫成 wifi）：先拆回原來的幾個字再比
  const joined = new Map();
  for (const t of String(target).split(/\s+/)) { const w = matchWords(t); if (w.length > 1) joined.set(w.join(''), w); }
  const b = matchWords(said).flatMap((w) => joined.get(w) || [w]);
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  }
  const hit = new Array(a.length).fill(false);
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { hit[i] = true; i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++;
  }
  const n = hit.filter(Boolean).length;
  return { hit, score: a.length ? Math.round((n / a.length) * 100) : 0 };
}

/**
 * 逐字標出對錯，畫面用來上色。
 * 回傳 { parts: [{ text, ok: true|false|null, hits }], score }。ok 為 null 的是空白或純標點；
 * hits 是這個片段裡每個字的對錯（一般只有一個字，five-minute 這種有兩個）。
 */
export function diffWords(target, said) {
  const { hit, score } = compareWords(target, said);
  let k = 0;
  const parts = tokenize(target).map((t) => {
    // 一個片段可能包含不只一個字（five-minute、Wi-Fi、half-past），裡面每個字都對才算對
    const n = t.word ? matchWords(t.text).length : 0;
    if (!n) return { text: t.text, ok: null };
    const hits = hit.slice(k, k + n);
    k += n;
    return { text: t.text, ok: hits.every(Boolean), hits };
  });
  return { parts, score };
}

/** 句子有幾個字 */
export const wordCount = (s) => normWords(s).length;
