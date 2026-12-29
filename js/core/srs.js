// 間隔複習：卡片評分、今天要複習哪些、還有哪些新字可以學。
// 卡片有兩種：單字卡（代號就是單字，自訂單字是 my:單字）和句子卡（c:場景代號:第幾句）。
import { dayNum, shuffle } from './util.js';
import { S, save, todayLog } from './store.js';
import { RAW_WORDS, allWords, loc } from './words.js';
import { UNITS, PER_UNIT } from '../../content/course.js';

export const GRADES = ['忘記', '困難', '記得', '簡單'];

const nextInterval = (c, g) => {
  if (c.ivl === 0) return g === 3 ? 3 : 1;
  return Math.max(c.ivl + 1, Math.round(c.ivl * (g === 1 ? 1.2 : g === 2 ? c.ease : c.ease * 1.3)));
};

/** 評分：g = 0 忘記、1 困難、2 記得、3 簡單。回傳更新後的卡片。 */
export function gradeCard(id, g) {
  const today = dayNum();
  const isNew = !S.cards[id];
  const c = S.cards[id] || { ivl: 0, ease: 2.5, reps: 0, due: today };
  if (g === 0) {
    c.ivl = 0; c.reps = 0; c.ease = Math.max(1.3, c.ease - 0.2); c.due = today;
    c.lapses = (c.lapses || 0) + 1; // 忘記的次數，學習報告用
  } else {
    c.ivl = nextInterval(c, g);
    if (g === 1) c.ease = Math.max(1.3, c.ease - 0.15);
    if (g === 3) c.ease += 0.15;
    c.reps++; c.due = today + c.ivl;
  }
  c.t = Date.now();
  S.cards[id] = c;
  const l = todayLog();
  l.reviews++;
  if (isNew) l.newCount++;
  save();
  return c;
}

/** 評分按鈕上顯示的「下次什麼時候再看」 */
export function nextIntervalLabel(id, g) {
  if (g === 0) return '馬上再看';
  const ivl = nextInterval(S.cards[id] || { ivl: 0, ease: 2.5 }, g);
  return ivl >= 30 ? `${Math.round(ivl / 30)} 個月後` : `${ivl} 天後`;
}

export const chunkId = (unit, lineIndex) => `c:${unit.id}:${lineIndex}`;

/** 已經加入複習的句子卡 */
export function chunkItems() {
  const out = [];
  UNITS.forEach((u) => u.lines.forEach((l, i) => {
    const id = chunkId(u, i);
    if (S.cards[id]) out.push({ id, kind: 'chunk', en: loc(l[1]), zh: l[2] });
  }));
  return out;
}

/**
 * 還沒學的字，依教學順序排列：自訂單字、已經上過的課的單元單字、補充單字、學術單字。
 * 還沒上到的課的單字不會出現，留給那一課教。字包裡的字要到字包頁面才學。
 */
export function freshPool() {
  const done = S.lessonN || 0;
  const finished = done >= UNITS.length * PER_UNIT;
  const rank = (w) => (w.level === 'MY' ? 0 : w.unit ? 1 : w.level === 'IELTS' ? 3 : 2);
  return allWords()
    .filter((w) => !S.cards[w.id] && !w.pack && !(w.unit && w.lesson > done) && !(w.level === 'IELTS' && !finished))
    .map((w, i) => [w, i])
    .sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1])
    .map((x) => x[0]);
}

/** 第 n 課要教的新字（已經有卡片的跳過） */
export const lessonWords = (n) => allWords().filter((w) => w.lesson === n && !S.cards[w.id]);

/** 今天的複習：到期的卡片，加上每日上限內的新字 */
export function buildQueue() {
  const today = dayNum();
  const due = allWords().concat(chunkItems()).filter((w) => S.cards[w.id] && S.cards[w.id].due <= today);
  const left = Math.max(0, S.settings.newPerDay - todayLog().newCount);
  const fresh = freshPool();
  return { due: shuffle(due), fresh: fresh.slice(0, left), freshTotal: fresh.length };
}

let builtIn = null;

/**
 * 還對得到單字或句子的卡片，回傳 [代號, 卡片] 的陣列。
 * 教材改版或自訂單字刪掉後對不到的卡片不算數：算進去的話，「待複習」會一直有數字，卻永遠複習不到。
 */
export function liveCards() {
  if (!builtIn) {
    builtIn = new Set(RAW_WORDS.map((w) => w.id));
    UNITS.forEach((u) => u.lines.forEach((l, i) => builtIn.add(chunkId(u, i))));
  }
  const mine = new Set(S.custom.map((c) => 'my:' + c.word));
  return Object.entries(S.cards).filter(([id]) => builtIn.has(id) || mine.has(id));
}

export function dueCount() {
  const today = dayNum();
  return liveCards().filter(([, c]) => c.due <= today).length;
}

export function wordStats() {
  const today = dayNum();
  const all = liveCards();
  const cards = all.filter(([id]) => !id.startsWith('c:')).map(([, c]) => c);
  return {
    total: allWords().filter((w) => !w.pack || S.cards[w.id]).length,
    chunks: all.length - cards.length,
    learned: cards.length,
    mature: cards.filter((c) => c.ivl >= 21).length,
    due: all.filter(([, c]) => c.due <= today).length,
  };
}

/** 卡片狀態的文字，單字表用 */
export function cardStatus(id) {
  const c = S.cards[id];
  const today = dayNum();
  if (!c) return { key: 'new', label: '未學' };
  if (c.ivl >= 21) return { key: 'mature', label: '記熟' };
  if (c.due <= today) return { key: 'due', label: '待複習' };
  return { key: 'wait', label: `${c.due - today} 天後` };
}
