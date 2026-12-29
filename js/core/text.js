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

/** 目標句的每個字有沒有被說對或寫對（最長共同子序列），以及答對的百分比 */
export function compareWords(target, said) {
  const a = normWords(target);
  const b = normWords(said);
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
 * 回傳 { parts: [{ text, ok: true|false|null }], score }，ok 為 null 的是空白或純標點。
 */
export function diffWords(target, said) {
  const { hit, score } = compareWords(target, said);
  let k = 0;
  const parts = tokenize(target).map((t) => {
    // 一個片段可能包含不只一個字（five-minute、Wi-Fi、half-past），裡面每個字都對才算對
    const n = t.word ? normWords(t.text).length : 0;
    if (!n) return { text: t.text, ok: null };
    const ok = hit.slice(k, k + n).every(Boolean);
    k += n;
    return { text: t.text, ok };
  });
  return { parts, score };
}

/** 句子有幾個字 */
export const wordCount = (s) => normWords(s).length;
