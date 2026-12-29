// 課程邏輯：第 n 課上什麼、有哪些步驟、上完之後記錄什麼。
// 課程依「完成了幾堂」前進，不是依日期，所以漏掉一天不會跳過內容。
import { UNITS, PER_UNIT, BOOKS } from '../../content/course.js';
import { IELTS } from '../../content/ielts.js';
import { dateStr, dayNum, pick, shuffle, own } from './util.js';
import { S, save, todayLog } from './store.js';
import { buildQueue, chunkId, lessonWords } from './srs.js';
import { weakItems } from './answers.js';

export { UNITS, PER_UNIT, BOOKS };

/** 步驟代號 -> [名稱, 預估分鐘] */
export const STEP_INFO = {
  review: ['複習', 3], weak: ['弱點加強', 2], dialog: ['今日會話', 4], fresh: ['新單字', 5], shadow: ['跟讀', 5], build: ['組句', 3],
  dict: ['聽寫', 2], pairs: ['辨音', 2], nums: ['數字聽力', 2], recall: ['看中文說英文', 3], sub: ['替換練習', 4], roleplay: ['角色扮演', 5],
  grammar: ['文法', 5], reading: ['短文閱讀', 4], cando: ['我可以', 1], ielts: ['IELTS 問答', 3],
};

/** lessonStep 的格式版本。步驟有變動時加一，進行到一半的舊課會從頭開始。 */
export const STEP_VERSION = 4;

export const TOTAL_LESSONS = UNITS.length * PER_UNIT;

export const unitOfLesson = (n) => UNITS[Math.min(UNITS.length - 1, Math.floor((n - 1) / PER_UNIT))];
export const firstLessonOf = (unit) => (unit.n - 1) * PER_UNIT + 1;
export const bookOf = (unit) => BOOKS.find((b) => unit.n >= b.from && unit.n <= b.to) || BOOKS[BOOKS.length - 1];

/** 把一個單元的對話切成 3 段，每堂一般課學一段 */
export function segsOf(unit) {
  const parts = 3;
  const base = Math.floor(unit.lines.length / parts);
  const extra = unit.lines.length % parts;
  const out = [];
  let at = 0;
  for (let p = 0; p < parts; p++) {
    const size = base + (p < extra ? 1 : 0);
    out.push({ lines: unit.lines.slice(at, at + size), offset: at });
    at += size;
  }
  return out;
}

/**
 * 第 n 課的內容。
 * mode: learn（一般課，學一段對話）、integrate（整合課，整個單元）、review（全部上完後的複習課）
 * lines 是這一課用到的對話，offset 是第一句在整段對話裡的位置。
 */
export function lessonContent(n) {
  if (n <= TOTAL_LESSONS) {
    const u = Math.floor((n - 1) / PER_UNIT);
    const k = (n - 1) % PER_UNIT;
    const unit = UNITS[u];
    if (k < 3) return Object.assign({ mode: 'learn', n, unit, u, k }, segsOf(unit)[k]);
    return { mode: 'integrate', n, unit, u, k, lines: unit.lines, offset: 0 };
  }
  const j = n - TOTAL_LESSONS - 1;
  const u = j % UNITS.length;
  const qs = IELTS.speak['Part 1'];
  return { mode: 'review', n, unit: UNITS[u], u, k: 0, lines: UNITS[u].lines, offset: 0, q: qs[j % qs.length] };
}

/** 第 n 課的步驟。會看目前的進度決定要不要加複習和新單字。 */
export function lessonTypes(n) {
  const c = lessonContent(n);
  const t = [];
  if (buildQueue().due.length) t.push('review');
  // 之前答錯的題目排回來再做一次（整合課本身已經很長，不加）
  if (c.mode !== 'integrate' && weakItems(1).length) t.push('weak');
  if (c.mode === 'learn') {
    t.push('dialog');
    if (lessonWords(n).length) t.push('fresh');
    t.push('shadow', 'build', 'dict', c.k === 1 ? 'nums' : 'pairs', 'recall');
  } else if (c.mode === 'integrate') {
    t.push('dialog', 'sub', 'roleplay');
    if (c.unit.grammar) t.push('grammar');
    t.push('reading', 'cando');
  } else t.push('dialog', 'roleplay', 'dict', 'ielts');
  return t;
}

/** 5 分鐘版：只複習，加上最近一課的看中文說英文 */
export const miniTypes = () => (buildQueue().due.length ? ['review', 'recall'] : ['recall']);

export const lessonMinutes = (types) => types.reduce((m, t) => m + STEP_INFO[t][1], 0);

export function lessonTitle(n) {
  const c = lessonContent(n);
  if (c.mode === 'learn') return `單元 ${c.u + 1}：${c.unit.title}（第 ${c.k + 1} / ${PER_UNIT} 堂）`;
  if (c.mode === 'integrate') return `單元 ${c.u + 1}：${c.unit.title}（整合課）`;
  return `複習課：${c.unit.title}`;
}

export const lessonKind = (n) => { const c = lessonContent(n); return c.mode === 'learn' ? `第 ${c.k + 1} 堂` : c.mode === 'integrate' ? '整合課' : '複習課'; };

/** 目前這一課的狀態。不同裝置同步後可以接續。 */
export function lessonState() {
  const n = (S.lessonN || 0) + 1;
  const p = S.lessonStep;
  // 存下來的步驟要是這一課的、格式是現在的版本，而且每個步驟都認得（別的版本同步過來的可能有這一版沒有的步驟）
  const st = p && p.n === n && p.v === STEP_VERSION && p.types.length > 0 && p.types.every((t) => own(STEP_INFO, t)) ? p : null;
  return { n, i: st ? st.i : 0, types: st ? st.types : lessonTypes(n), started: !!st && st.i > 0 };
}

export function saveLessonStep(n, i, types) { S.lessonStep = { n, i, types, v: STEP_VERSION }; save(); }

/** 使用者在這一課要說的句子（B 的台詞） */
export const myLines = (c) => { const b = c.lines.filter((l) => l[0] === 'B'); return b.length ? b : c.lines; };

/** 組句用的句子：先用自己的台詞；都太長或太短時，用這一段裡長度適合的其他句子；還是沒有才用全部。 */
export function buildLines(c) {
  const fits = (l) => { const n = l[1].split(/\s+/).length; return n >= 3 && n <= 10; };
  return [myLines(c), c.lines].map((list) => list.filter(fits)).find((list) => list.length) || c.lines;
}

/** 把今天學的句子加入複習卡（明天開始出現） */
export function addChunkCards(c) {
  c.lines.forEach((l, i) => {
    if (l[0] !== 'B') return;
    const id = chunkId(c.unit, c.offset + i);
    if (!S.cards[id]) S.cards[id] = { ivl: 1, ease: 2.5, reps: 1, due: dayNum() + 1, t: Date.now() };
  });
}

/**
 * 記錄一堂課上完了。
 * kind: 'next' 是照順序的下一課（會推進課程）、'redo' 是重上以前的課、'mini' 是 5 分鐘版。
 */
export function finishLesson(n, kind = 'next') {
  const c = lessonContent(n);
  const l = todayLog();
  if (kind === 'mini') l.done.mini = true;
  else {
    if (kind === 'next') { S.lessonN = n; S.lessonDate = dateStr(); S.lessonStep = null; }
    if (c.mode === 'learn') addChunkCards(c); else S.dialogs[c.unit.id] = true;
    l.done.lesson = true;
  }
  save();
}

/** 從某個單元開始：把前面的課都當作上過。只會往前跳，不會讓進度倒退。 */
export function startFromUnit(unit) {
  const target = firstLessonOf(unit) - 1;
  if (target <= (S.lessonN || 0)) return false;
  S.lessonN = target; S.lessonStep = null;
  save();
  return true;
}

/** 單元的狀態：done 上完了、current 正在上、locked 還沒到 */
export function unitProgress(unit) {
  const first = firstLessonOf(unit);
  const done = Math.max(0, Math.min(PER_UNIT, (S.lessonN || 0) - first + 1));
  return { done, total: PER_UNIT, state: done >= PER_UNIT ? 'done' : (S.lessonN || 0) + 1 >= first ? 'current' : 'locked' };
}

/** 給 AI 語音對話用的提示詞。內容只有課文，不含使用者的個人資料。 */
const AI_LEVEL = { A1: 'an adult beginner (CEFR A1)', A2: 'an adult learner (CEFR A2)', B1: 'an adult learner (CEFR A2 to B1)' };
export const aiPrompt = (unit) => `Please be my English conversation partner. I am ${AI_LEVEL[unit.level] || AI_LEVEL.A1} learning British English, and I am hard of hearing.
Let's role-play a conversation like this model:
${unit.lines.map((l) => `${l[0]}: ${l[1]}`).join('\n')}
Rules: You are A and I am B. Change the details so it is a new conversation. Say one short, simple sentence at a time, then wait for me. Always show your words as text too. If I make a mistake, reply naturally first, then show the correct sentence on one line. After about eight turns, tell me two things I did well and one thing to practise. Use Traditional Chinese only if I ask for help.`;

// ---------- 數字聽力題：十幾與幾十、價錢、時間、日期 ----------
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const ORD = { 13: 'thirteenth', 14: 'fourteenth', 15: 'fifteenth', 16: 'sixteenth', 17: 'seventeenth', 18: 'eighteenth', 19: 'nineteenth', 30: 'thirtieth' };

export const numWord = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''));

/** 隨機出一題。回傳 { say 要唸的英文, answer 正確選項, opts 選項, tip 答題後的提示 } */
export function numQuestion(kind = pick(['teen', 'price', 'time', 'date'])) {
  const teen = pick([13, 14, 15, 16, 17, 18, 19]);
  const ty = (teen - 10) * 10;
  const useTeen = Math.random() < 0.5;
  const teenTip = `-teen 的重音在後面，尾巴有 n；-ty 的重音在前面。聽不清楚就問：One ${ONES[teen - 10]}, or ${ONES[teen - 10]} zero?`;
  if (kind === 'teen') {
    const n = useTeen ? teen : ty;
    return { kind, say: numWord(n), answer: String(n), opts: [String(teen), String(ty)], tip: teenTip };
  }
  if (kind === 'price') {
    const a = useTeen ? teen : ty;
    const p = pick([20, 50, 99]);
    const f = (x) => `£${x}.${p}`;
    return { kind, say: `${numWord(a)} pounds ${numWord(p)}`, answer: f(a), opts: [f(teen), f(ty)], tip: `英國人說價錢常省略 pence：${numWord(a)} pounds ${numWord(p)}。${teenTip}` };
  }
  if (kind === 'time') {
    const h = pick([2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const form = pick(['half', 'qp', 'qt', 'tt']);
    const T = { half: [`half past ${ONES[h]}`, `${h}:30`], qp: [`quarter past ${ONES[h]}`, `${h}:15`], qt: [`quarter to ${ONES[h]}`, `${h - 1}:45`], tt: [`ten to ${ONES[h]}`, `${h - 1}:50`] }[form];
    const wrong = { half: [`${h - 1}:30`, `${h}:15`], qp: [`${h - 1}:45`, `${h}:45`], qt: [`${h}:45`, `${h}:15`], tt: [`${h}:10`, `${h}:50`] }[form];
    return { kind, say: T[0], answer: T[1], opts: shuffle([T[1]].concat(wrong)), tip: 'past 是「過了」，to 是「差幾分到」。half past 是 30 分，quarter 是 15 分。' };
  }
  const d = useTeen ? teen : 30;
  const alt = useTeen ? 30 : pick([13, 14, 15]);
  const month = pick(['May', 'June', 'July', 'March']);
  const useD = Math.random() < 0.5 ? d : alt;
  return { kind: 'date', say: `the ${ORD[useD]} of ${month}`, answer: `${useD} ${month}`, opts: [d, alt].sort((x, y) => x - y).map((x) => `${x} ${month}`), tip: '日期用序數：thirteenth（13 日）和 thirtieth（30 日）很像。最保險的做法是請對方寫下來。' };
}
