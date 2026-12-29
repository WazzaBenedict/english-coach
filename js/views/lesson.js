// 上課畫面：把這一課的步驟一個一個放上練習舞台，最後顯示完成畫面。
import { h, icon } from '../ui/dom.js';
import { linkBtn, note } from '../ui/components.js';
import { createStage } from '../ui/stage.js';
import { go } from '../ui/router.js';
import { toast } from '../ui/sheet.js';
import { flushStudyTime } from '../ui/activity.js';
import { S, streak, todayLog } from '../core/store.js';
import { wordStats } from '../core/srs.js';
import { BOOKS, PER_UNIT, lessonContent, lessonTypes, miniTypes, lessonState, saveLessonStep, finishLesson, lessonTitle } from '../core/course.js';
import { logStep } from '../core/answers.js';
import { STEPS } from './steps.js';

const stat = (ico, value, unit, label) => h('div.stat', icon(ico), h('b', String(value), unit ? h('small', unit) : null), h('span', label));

function finishView({ n, c, types, mini, redo }) {
  flushStudyTime();
  const ws = wordStats();
  const minutes = Math.max(1, Math.round((todayLog().sec || 0) / 60));
  const unitDone = !mini && c.mode === 'integrate';
  // 這一課是不是某一冊的最後一課
  const book = unitDone && !redo ? BOOKS.find((b) => b.to * PER_UNIT === n) : null;
  const bookDone = !!book;
  const title = mini ? '今天的 5 分鐘完成了' : book ? `${book.title}完成！` : unitDone ? `單元 ${c.u + 1} 完成！` : redo ? '重上完成' : `第 ${n} 課完成`;
  const text = mini ? '忙的日子也沒有中斷，這比偶爾念很久更有用。'
    : unitDone ? `「${c.unit.title}」的四堂課都上完了。${c.unit.cando}`
      : `你做完了 ${types.length} 個練習。${c.mode === 'learn' ? '今天的句子已經加入複習卡，明天開始出現。' : ''}`;
  const hasNext = !mini && !redo;
  return h('div.finish',
    h('div.burst', icon(bookDone ? 'trophy' : unitDone ? 'award' : 'party-popper')),
    h('h1', { tabindex: '-1' }, title),
    h('p.muted', text),
    h('div.stats', stat('flame', streak(), '天', '連續學習'), stat('clock', minutes, '分', '今天學習'), stat('layers', ws.learned, '字', '已學單字')),
    hasNext ? h('p.small.muted', `下一課：${lessonTitle(n + 1)}`) : null,
    h('div.acts',
      linkBtn('回首頁', '#/', { kind: 'primary', size: 'lg', block: true }),
      hasNext ? linkBtn('再上一堂', '#/lesson', { block: true }) : redo ? linkBtn('回課程地圖', '#/course', { block: true }) : null),
    note('今天找機會把學到的句子說出口，對鏡子說也可以。說過的句子才會變成你的。'));
}

export function lessonView(ctx) {
  if (!S.settings.onboarded) { go('#/start'); return; }
  const [kind, arg] = ctx.args;
  const mini = kind === 'mini';
  const redoN = kind === 'redo' ? Math.floor(Number(arg)) : 0;
  const redo = redoN >= 1 && redoN <= (S.lessonN || 0);
  if (kind === 'redo' && !redo) { go('#/course'); return; }
  ctx.mode('focus');

  const st = lessonState();
  // 5 分鐘版只複習最近一課，不推進課程；重上以前的課也不推進
  const n = mini ? Math.max(1, S.lessonN || 0) : redo ? redoN : st.n;
  const c = lessonContent(n);
  const types = mini ? miniTypes() : redo ? lessonTypes(n) : st.types;
  let i = mini || redo ? 0 : Math.min(st.i, types.length);
  const tracked = !mini && !redo;
  ctx.title(mini ? '5 分鐘版' : lessonTitle(n));
  if (tracked && !st.started) saveLessonStep(n, i, types);

  const label = mini ? '5 分鐘版' : redo ? `重上第 ${n} 課` : `第 ${n} 課`;
  const stage = createStage(ctx.root, {
    label,
    closeLabel: '離開這堂課',
    onclose: () => { if (tracked && i > 0 && i < types.length) toast('進度已保存，下次從這一步繼續'); go(redo ? '#/course/' + (c.u + 1) : '#/'); },
    onskip: () => next(true),
  });
  ctx.onLeave(() => stage.destroy());

  function finish() {
    finishLesson(n, mini ? 'mini' : redo ? 'redo' : 'next');
    stage.replace(finishView({ n, c, types, mini, redo }));
    ctx.title('完成');
    const h1 = ctx.root.querySelector('h1');
    if (h1) h1.focus({ preventScroll: true });
  }

  let startedAt = Date.now();

  function run() {
    if (i >= types.length) { finish(); return; }
    const type = types[i];
    startedAt = Date.now();
    stage.progress(i, types.length, `${i + 1} / ${types.length}`);
    stage.step((sctx) => STEPS[type](sctx, c, () => next(false)));
  }

  /** 進下一步。skipped 為 true 表示是按「跳過」離開這一步的。 */
  function next(skipped) {
    if (i < types.length) logStep(types[i], { skip: skipped, sec: (Date.now() - startedAt) / 1000 });
    i++;
    flushStudyTime();
    if (tracked && i < types.length) saveLessonStep(n, i, types);
    run();
  }

  run();
}
