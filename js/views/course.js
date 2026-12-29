// 課程地圖與單元頁：看得到全部單元、目前上到哪裡，可以重上以前的課，或直接從後面的單元開始。
import { h, add, icon } from '../ui/dom.js';
import { btn, linkBtn, back, pill, note, pageHead, item, list, segs } from '../ui/components.js';
import { go } from '../ui/router.js';
import { confirmSheet, toast } from '../ui/sheet.js';
import { S } from '../core/store.js';
import { allWords } from '../core/words.js';
import { UNITS, BOOKS, PER_UNIT, TOTAL_LESSONS, firstLessonOf, bookOf, unitProgress, startFromUnit, lessonState } from '../core/course.js';
import { GRAMMAR } from '../../content/grammar.js';
import { wordRow } from './words.js';

const CANDO = { 3: ['可以', 'ok'], 2: ['差不多', 'ok'], 1: ['再練', 'accent'] };

function unitRow(u) {
  const p = unitProgress(u);
  const rate = CANDO[S.cando[u.id]];
  return h('a.unit.' + p.state, { href: '#/course/' + u.n, 'aria-current': p.state === 'current' ? 'step' : null },
    h('span.node', icon(p.state === 'done' ? 'check' : u.icon)),
    h('span.grow',
      h('span.kick', { style: { display: 'block' } }, `單元 ${u.n}${p.state === 'current' ? ' · 目前進度' : ''}`),
      h('span.title', { style: { display: 'block' } }, u.title),
      p.state === 'locked' ? null : segs(p.total, p.done)),
    h('span.trail', rate ? pill(rate[0], rate[1]) : null, p.state === 'locked' ? icon('lock') : icon('chevron-right')));
}

export function courseView(ctx) {
  if (ctx.args[0]) { unitView(ctx, Number(ctx.args[0])); return; }
  const doneLessons = Math.min(S.lessonN || 0, TOTAL_LESSONS);
  const sections = BOOKS.map((b) => {
    const units = UNITS.filter((u) => u.n >= b.from && u.n <= b.to);
    const finished = units.filter((u) => unitProgress(u).state === 'done').length;
    const el = h('section.book',
      h('div.book-head', h('div', h('h2', `${b.title}：${b.sub}`), h('div.small.muted', `${b.level} · 單元 ${b.from} 到 ${b.to}`)), h('span.small.muted.nowrap', `${finished} / ${units.length} 單元`)),
      h('div.card.tight', units.map(unitRow)));
    return { b, el };
  });
  const scrollTo = (el) => el.scrollIntoView({ block: 'start', behavior: 'smooth' });
  const current = () => ctx.root.querySelector('.unit.current');
  add(ctx.root,
    pageHead('課程', `${UNITS.length} 個單元，每個單元 4 堂課。照順序每天上一堂就好。`),
    doneLessons >= TOTAL_LESSONS ? note('全部單元都上完了。現在每天的課是複習課：整段角色扮演、聽寫和 IELTS 問答。', { tone: 'ok', icon: 'trophy' }) : null,
    h('div.jump', { role: 'group', 'aria-label': '跳到' },
      doneLessons < TOTAL_LESSONS ? btn('目前進度', { size: 'sm', kind: 'tonal', icon: 'target', onclick: () => { const c = current(); if (c) c.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }) : null,
      sections.map((s) => btn(s.b.title, { size: 'sm', onclick: () => scrollTo(s.el) }))),
    ...sections.map((s) => s.el));
}

const LEARN_STEPS = '會話、新單字、跟讀、組句、聽寫';
const INTEGRATE_STEPS = '替換練習、角色扮演、文法、短文閱讀';

function unitView(ctx, n) {
  const u = UNITS[n - 1];
  if (!u || !Number.isInteger(n)) { go('#/course'); return; }
  ctx.title(`單元 ${u.n}：${u.title}`);
  const p = unitProgress(u);
  const first = firstLessonOf(u);
  const book = bookOf(u);
  const st = lessonState();
  const g = GRAMMAR.find((x) => x.id === u.grammar);
  const words = allWords().filter((w) => w.unit === u.n);

  const lessons = Array.from({ length: PER_UNIT }, (_, k) => {
    const ln = first + k;
    const done = ln <= (S.lessonN || 0);
    const isNext = ln === st.n;
    return item({
      icon: k < 3 ? 'book-open' : 'puzzle',
      tone: done ? 'ok' : isNext ? '' : 'plain',
      title: k < 3 ? `第 ${k + 1} 堂` : '第 4 堂（整合課）',
      sub: k < 3 ? LEARN_STEPS : INTEGRATE_STEPS,
      href: done ? `#/lesson/redo/${ln}` : isNext ? '#/lesson' : null,
      trail: done ? pill('重上', '') : isNext ? pill(st.started ? '繼續' : '下一堂', 'brand') : icon('lock'),
    });
  });

  const jump = async () => {
    const skipped = first - 1 - (S.lessonN || 0);
    const ok = await confirmSheet({
      title: `從單元 ${u.n} 開始？`,
      text: `前面的 ${skipped} 堂課會當作上過，進度不能退回，但前面的單元隨時可以重上。跳過的單字會出現在單字複習的新字裡。`,
      ok: '從這裡開始',
    });
    if (!ok) return;
    if (startFromUnit(u)) { toast(`已經跳到單元 ${u.n}`); go('#/lesson'); }
  };

  add(ctx.root,
    back('課程', '#/course'),
    h('header.unit-hero', h('span.node', icon(u.icon)),
      h('div.grow', h('div.kicker', `單元 ${u.n} · ${book.title} · ${u.level}`), h('h1', { tabindex: '-1' }, u.title), h('p.muted', u.cando))),
    note(u.tip),
    p.state === 'current' ? linkBtn(st.started ? '繼續上課' : '開始上課', '#/lesson', { kind: 'primary', size: 'lg', block: true, icon: 'play' }) : null,
    p.state === 'locked' ? h('div.stack.sm', btn('從這個單元開始', { block: true, icon: 'skip-forward', onclick: jump }), h('p.small.muted.center', '已經會前面的內容？可以直接跳到這裡。')) : null,
    h('h2', '四堂課'),
    list(...lessons),
    h('h2', '這個單元的內容'),
    list(
      item({ icon: 'messages-square', tone: 'ok', title: '會話全文', sub: `${u.lines.length} 句，可以自由跟讀`, href: '#/talk/' + u.id }),
      item({ icon: 'newspaper', tone: 'accent', title: '短文閱讀', sub: u.read.title, href: '#/read/' + u.n }),
      g ? item({ icon: 'spell-check', title: '文法', sub: g.title, href: '#/grammar/' + g.id }) : null),
    h('h2', `單字（${words.length} 個）`),
    h('section.card.tight', words.map((w) => wordRow(w))));
}
