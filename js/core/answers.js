// 作答紀錄：記下每一題答對或答錯。用途有兩個：
// 1. 把常錯的題目排回每天的課（「弱點加強」步驟）。
// 2. 整理成學習報告（見 report.js），讓使用者交給 Claude 來改進教材。
//
// 題目代號的格式：
//   g:文法課代號:第幾題     文法測驗，例 g:g3:1
//   b:場景代號:第幾句       組句，例 b:d5:3
//   d:場景代號:第幾句       聽寫（短文的句子是 d:d5:r2）
//   s:場景代號:第幾句       看中文說英文、角色扮演
//   r:場景代號:第幾題       短文閱讀的是非題（r:d5:g 是會話的理解題）
//   n:題型                  數字聽力，例 n:teen
//   x:endings               聽寫時「聽不見的字尾」：n 是出現次數，bad 是漏掉的次數
import { S, save } from './store.js';
import { UNITS } from '../../content/course.js';
import { GRAMMAR } from '../../content/grammar.js';
import { splitEnd, diffWords, normWords } from './text.js';
import { own } from './util.js';

/** 記錄一次作答 */
export function logAnswer(key, good) {
  if (!key) return;
  const a = S.answers[key] || { n: 0, bad: 0, run: 0 };
  a.n++;
  if (good) a.run = (a.run || 0) + 1; else { a.bad++; a.run = 0; }
  a.t = Date.now();
  S.answers[key] = a;
  save();
}

/** 答錯過，而且之後還沒有連續答對兩次 */
export const isWeak = (a) => !!a && a.bad > 0 && (a.run || 0) < 2;

const MAX_MISSES = 300;

/**
 * 記錄一次聽寫：哪些字漏掉或寫錯，以及聽不見的字尾（-s、-ed、縮寫）有沒有寫出來。
 * 回傳答對的百分比。
 */
export function logDictation(key, target, typed) {
  const { parts, score } = diffWords(target, typed);
  const typedWords = new Set(normWords(typed));
  const ends = S.answers['x:endings'] || { n: 0, bad: 0, run: 0 };
  for (const p of parts) {
    if (p.ok === null) continue;
    const words = normWords(p.text);
    if (!words.length) continue;
    const { head, end } = splitEnd(p.text);
    if (end) {
      ends.n++;
      // 字尾算漏掉：整個字沒寫對，但寫了沒有字尾的那個字（例如 works 寫成 work）
      if (!p.ok && typedWords.has(normWords(head)[0])) ends.bad++;
    }
    if (p.ok) continue;
    // 連字號的字（five-minute）只記真的漏掉的那一半
    const missed = words.length > 1 && words.length === p.hits.length ? words.filter((w, i) => !p.hits[i]) : words.slice(0, 1);
    for (const word of missed) S.misses[word] = (own(S.misses, word) ? S.misses[word] : 0) + 1;
  }
  ends.t = Date.now();
  S.answers['x:endings'] = ends;
  const words = Object.entries(S.misses);
  if (words.length > MAX_MISSES) S.misses = Object.fromEntries(words.sort((a, b) => b[1] - a[1]).slice(0, MAX_MISSES - 100));
  logAnswer(key, score === 100);
  return score;
}

/** 記錄一個步驟做完或跳過，以及花了幾秒 */
export function logStep(type, { skip = false, sec = 0 } = {}) {
  const st = S.steps[type] || { n: 0, skip: 0, sec: 0 };
  if (skip) st.skip++; else { st.n++; st.sec += Math.max(0, Math.min(900, Math.round(sec))); }
  S.steps[type] = st;
}

/** 把題目代號還原成題目內容。找不到（例如教材改過）就回傳 null。 */
export function resolveAnswer(key) {
  const [kind, id, idx = ''] = key.split(':');
  if (kind === 'g') {
    const g = GRAMMAR.find((x) => x.id === id);
    const qi = Number(idx);
    return g && g.quiz[qi] ? { key, kind, g, qi, q: g.quiz[qi], text: g.quiz[qi].q } : null;
  }
  if (kind === 'b' || kind === 'd' || kind === 's') {
    const unit = UNITS.find((x) => x.id === id);
    if (!unit) return null;
    if (idx[0] === 'r') {
      const t = unit.read.text[Number(idx.slice(1))];
      return t ? { key, kind, unit, line: ['', t[0], t[1]], text: t[0] } : null;
    }
    const line = unit.lines[Number(idx)];
    return line ? { key, kind, unit, line, text: line[1] } : null;
  }
  return null;
}

/** 要排回課程的弱點題目：答錯過、還沒連續答對兩次的，最久沒練的排前面 */
export function weakItems(limit = 3) {
  const out = [];
  const list = Object.entries(S.answers).filter(([, a]) => isWeak(a)).sort((x, y) => (x[1].t || 0) - (y[1].t || 0));
  for (const [key] of list) {
    const item = resolveAnswer(key);
    if (item) out.push(item);
    if (out.length >= limit) break;
  }
  return out;
}
