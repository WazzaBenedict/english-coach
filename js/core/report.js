// 學習報告：把作答紀錄整理成一份摘要。畫面顯示給使用者看，也可以複製後交給 Claude 來改進教材。
// 報告只有學習統計：不含權杖、作文內容、裝置或帳號資料。自訂單字只列英文。
import { S, streak, totals, currentWeek } from './store.js';
import { dateStr } from './util.js';
import { wordStats } from './srs.js';
import { allWords } from './words.js';
import { resolveAnswer } from './answers.js';
import { UNITS, PER_UNIT } from '../../content/course.js';
import { GRAMMAR } from '../../content/grammar.js';

export const REPORT_SCHEMA = 1;
const rate = (bad, n) => (n ? Math.round((bad / n) * 100) : 0);

/** 產生報告物件。內容都是可以公開的學習統計。 */
export function buildReport() {
  const t = totals();
  const ws = wordStats();
  const entries = Object.entries(S.answers);
  const kind = (k) => entries.filter(([key]) => key.startsWith(k + ':'));

  // 文法：以課為單位加總
  const grammar = GRAMMAR.map((g) => {
    const qs = kind('g').filter(([key]) => key.split(':')[1] === g.id);
    const n = qs.reduce((s, [, a]) => s + a.n, 0);
    const bad = qs.reduce((s, [, a]) => s + a.bad, 0);
    return { id: g.id, title: g.title, n, bad, wrong: rate(bad, n), best: S.grammar[g.id] ?? null };
  }).filter((g) => g.n > 0).sort((a, b) => b.wrong - a.wrong || b.bad - a.bad);

  // 句子：組句、聽寫、說句子
  const sentences = entries.filter(([key, a]) => /^[bds]:/.test(key) && a.bad > 0)
    .map(([key, a]) => { const it = resolveAnswer(key); return it ? { key, type: { b: '組句', d: '聽寫', s: '說句子' }[it.kind], unit: it.unit.n, en: it.text, n: a.n, bad: a.bad } : null; })
    .filter(Boolean).sort((a, b) => b.bad - a.bad || b.n - a.n).slice(0, 30);

  // 單字：忘記次數最多的
  const byId = new Map(allWords().map((w) => [w.id, w]));
  const words = Object.entries(S.cards).filter(([id, c]) => !id.startsWith('c:') && (c.lapses || 0) > 0 && byId.has(id))
    .map(([id, c]) => ({ word: byId.get(id).word, unit: byId.get(id).unit || null, lapses: c.lapses }))
    .sort((a, b) => b.lapses - a.lapses).slice(0, 40);

  const misses = Object.entries(S.misses).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([word, n]) => ({ word, n }));
  const ends = S.answers['x:endings'] || { n: 0, bad: 0 };
  const pairs = Object.entries(S.pairs).filter(([, p]) => p.n > 0).map(([key, p]) => ({ pair: key.replace('|', ' / '), n: p.n, wrong: rate(p.n - p.ok, p.n) })).sort((a, b) => b.wrong - a.wrong || b.n - a.n);
  const numbers = kind('n').map(([key, a]) => ({ type: key.slice(2), n: a.n, wrong: rate(a.bad, a.n) })).sort((a, b) => b.wrong - a.wrong);
  const reading = kind('r').filter(([, a]) => a.bad > 0).map(([key, a]) => { const [, id, q] = key.split(':'); const u = UNITS.find((x) => x.id === id); return { unit: u ? u.n : null, q, n: a.n, bad: a.bad }; });
  const steps = Object.entries(S.steps).map(([type, s]) => ({ type, done: s.n, skipped: s.skip, avgSec: s.n ? Math.round(s.sec / s.n) : 0 }));
  const cando = UNITS.filter((u) => S.cando[u.id]).map((u) => ({ unit: u.n, level: S.cando[u.id] }));

  return {
    app: 'english-coach',
    schema: REPORT_SCHEMA,
    date: dateStr(),
    progress: {
      week: currentWeek(), lessons: S.lessonN || 0, unit: Math.min(UNITS.length, Math.floor((S.lessonN || 0) / PER_UNIT) + 1),
      activeDays: t.days, minutes: t.minutes, streak: streak(), reviews: t.reviews,
      wordsLearned: ws.learned, wordsMature: ws.mature, sentences: ws.chunks,
    },
    settings: { accent: S.settings.accent, rate: S.settings.rate, marks: S.settings.marks !== false, newPerDay: S.settings.newPerDay, daily: S.settings.daily || 0 },
    grammar, sentences, words, misses,
    endings: { seen: ends.n, dropped: ends.bad, droppedRate: rate(ends.bad, ends.n) },
    pairs, numbers, reading, steps, cando,
    customWords: S.custom.map((c) => c.word).slice(0, 100),
  };
}

/** 有沒有足夠的資料可以看 */
export const reportHasData = (r) => r.progress.lessons > 0 || r.grammar.length > 0 || r.sentences.length > 0 || r.pairs.length > 0 || r.words.length > 0;

/** 複製給 Claude 的文字 */
export const reportText = (r) => `這是我的 English Coach 學習報告（${r.date}）。請依報告找出我的弱點，並優化課程內容。\n\n${JSON.stringify(r)}`;
