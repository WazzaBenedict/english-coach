// 自由練習：辨音、聽寫、數字聽力、會話場景、發音、文法、短文閱讀、救急句。
import { h, add, icon, isEnter } from '../ui/dom.js';
import { btn, linkBtn, back, card, pill, note, pageHead, item, list, sentence, sayText, legend, playAll } from '../ui/components.js';
import { go } from '../ui/router.js';
import { createStage } from '../ui/stage.js';
import { toast } from '../ui/sheet.js';
import { S, saveSettings, markTask, currentPhase } from '../core/store.js';
import { TTS, SR } from '../core/speech.js';
import { pairsL, pairKey } from '../core/words.js';
import { UNITS, BOOKS, PER_UNIT, numQuestion, unitProgress } from '../core/course.js';
import { wordCount } from '../core/text.js';
import { isWeak } from '../core/answers.js';
import { pick, shuffle } from '../core/util.js';
import { GRAMMAR } from '../../content/grammar.js';
import { SOUNDS } from '../../content/sounds.js';
import { PHASES, REPAIR, SHOW_CARDS } from '../../content/plan.js';
import { askPair, askNumber, askDictation, grammarStep, readingStep, bubble, micButton } from './steps.js';

// ---------- 練習首頁 ----------
const tile = (href, ico, tone, title, sub) => h('a.qa', { href }, h('span.tile-ico' + (tone ? '.' + tone : ''), icon(ico)), h('span', h('span.title', { style: { display: 'block' } }, title), h('span.sub', sub)));

export function practiceView(ctx) {
  add(ctx.root,
    pageHead('練習', '每天的課已經排好了。這裡是想多練的時候，自己挑想練的項目。'),
    h('h2', '聽'),
    h('div.grid.three',
      tile('#/listen', 'ear', '', '辨音', '很像的兩個字：sip 還是 ship？'),
      tile('#/dictation', 'keyboard', '', '聽寫', '聽句子，把聽到的打出來'),
      tile('#/numbers', 'hash', 'accent', '數字聽力', '十五還是五十？價錢、時間、日期')),
    h('h2', '說'),
    h('div.grid.three',
      tile('#/talk', 'messages-square', 'ok', '會話場景', '自由跟讀任何一個單元的對話'),
      tile('#/sounds', 'smile', 'ok', '發音嘴型', '用看的和摸的學發音'),
      tile('#/sos', 'life-buoy', 'bad', '救急句', '聽不懂時能用的 12 句和大字卡')),
    h('h2', '讀與文法'),
    h('div.grid.three',
      tile('#/read', 'newspaper', 'accent', '短文閱讀', '每個單元一篇，邊聽邊讀'),
      tile('#/grammar', 'spell-check', '', '文法', `${GRAMMAR.length} 課，每課 4 題`),
      tile('#/ielts', 'graduation-cap', 'plain', 'IELTS', '考試介紹、聽障考生安排、口說與寫作')));
}

// ---------- 一輪練習的共用外框 ----------
/**
 * opt: { title, total, home, task, ask(sc, i, api), summary(stats) -> { title, text, extra, icon } }
 * ask 裡用 api.answer(答對了嗎) 記錄結果，api.next() 進下一題，api.last 表示是不是最後一題。
 */
function runSession(ctx, opt) {
  ctx.mode('focus');
  ctx.title(opt.title);
  const stage = createStage(ctx.root, { label: opt.title, closeLabel: '離開練習', onclose: () => go(opt.home) });
  ctx.onLeave(() => stage.destroy());
  const stats = { n: 0, ok: 0 };
  let i = 0;
  const finish = () => {
    if (opt.task) markTask(opt.task);
    const s = opt.summary(stats);
    stage.replace(h('div.finish',
      h('div.burst', icon(s.icon || 'party-popper')),
      h('h1', { tabindex: '-1' }, s.title),
      h('p.muted', s.text),
      s.extra || null,
      h('div.acts', btn('再練一輪', { kind: 'primary', size: 'lg', block: true, icon: 'repeat', onclick: () => go(location.hash) }), linkBtn('回練習', opt.home, { block: true }))));
    const h1 = ctx.root.querySelector('h1');
    if (h1) h1.focus({ preventScroll: true });
  };
  const run = () => {
    if (i >= opt.total) { finish(); return; }
    stage.progress(i, opt.total, `${i + 1} / ${opt.total}`);
    stage.step((sc) => opt.ask(sc, i, {
      last: i === opt.total - 1,
      answer: (good) => { stats.n++; if (good) stats.ok++; },
      next: () => { TTS.stop(); i++; run(); },
    }));
  };
  run();
}

// ---------- 辨音：答錯比較多的組合會比較常出現 ----------
const pairRate = (p) => { const st = S.pairs[pairKey(p)]; return st && st.n ? st.ok / st.n : null; };

function nextPair(prev) {
  const all = pairsL().filter((p) => !prev || pairKey(p) !== pairKey(prev));
  const weights = all.map((p) => { const r = pairRate(p); return r === null ? 2 : 1 + 3 * (1 - r); });
  let r = Math.random() * weights.reduce((a, b) => a + b, 0);
  for (let k = 0; k < all.length; k++) { r -= weights[k]; if (r <= 0) return all[k]; }
  return all[all.length - 1];
}

/** 答對率最低的幾組（至少答過 3 次才算） */
export function weakPairs(limit = 5) {
  return pairsL().map((p) => ({ p, st: S.pairs[pairKey(p)] })).filter((x) => x.st && x.st.n >= 3)
    .map((x) => ({ p: x.p, n: x.st.n, rate: x.st.ok / x.st.n })).sort((a, b) => a.rate - b.rate || b.n - a.n).slice(0, limit);
}

export function listenView(ctx) {
  let prev = null;
  const voices = TTS.list();
  runSession(ctx, {
    title: '辨音', total: 10, home: '#/practice', task: 'listen',
    ask: (sc, i, api) => {
      const cur = nextPair(prev);
      prev = cur;
      // 單數題換一個聲音：聽不同的人說同一個音，分辨能力才會類化到真人身上
      const voice = voices.length > 1 && i % 2 === 1 ? pick(voices.filter((v) => v !== TTS.voice())) : undefined;
      askPair(sc, cur, {
        kicker: `辨音 · 第 ${i + 1} / 10 題`,
        hint: '可以一直重播。聽不出來很正常，答完看嘴型提示。答錯比較多的組合之後會比較常出現。',
        voice, nextLabel: api.last ? '看結果' : '下一題', onanswer: api.answer, onnext: api.next,
      });
    },
    summary: (st) => {
      const weak = weakPairs(3);
      return {
        title: `答對 ${st.ok} / ${st.n} 題`,
        text: st.n && st.ok / st.n >= 0.8 ? '很好！高頻子音本來就難，能到這個程度很不容易。' : '高頻子音聽不出來很正常。重點是記住嘴型和上下文的線索，不是硬聽。',
        extra: weak.length ? h('section.card.stack.sm', { style: { width: '100%', textAlign: 'left' } }, h('h2', '最需要練的組合'),
          weak.map((w) => h('div.row.between', h('span', { lang: 'en' }, `${w.p.a} / ${w.p.b}`), h('span.small.muted', `答對 ${Math.round(w.rate * 100)}%`))),
          linkBtn('看發音嘴型', '#/sounds', { size: 'sm' })) : null,
      };
    },
  });
}

// ---------- 聽寫 ----------
function sentencePool() {
  const upto = Math.min(UNITS.length, Math.floor((S.lessonN || 0) / PER_UNIT) + 1);
  const pool = [];
  UNITS.slice(0, upto).forEach((u) => {
    u.lines.forEach((l, i) => pool.push({ en: l[1], zh: l[2], key: `d:${u.id}:${i}` }));
    u.read.text.forEach((t, i) => pool.push({ en: t[0], zh: t[1], key: `d:${u.id}:r${i}` }));
  });
  const maxLen = PHASES.indexOf(currentPhase()) === 0 ? 8 : 12;
  const fit = pool.filter((s) => { const n = wordCount(s.en); return n >= 2 && n <= maxLen; });
  return fit.length >= 5 ? fit : pool;
}

export function dictationView(ctx) {
  // 之前寫錯、還沒連續寫對兩次的句子先出（最多 2 句），其餘隨機
  const pool = shuffle(sentencePool());
  const weak = pool.filter((q) => isWeak(S.answers[q.key])).slice(0, 2);
  const qs = shuffle(weak.concat(pool.filter((q) => !weak.includes(q)).slice(0, 5 - weak.length)));
  let sum = 0;
  runSession(ctx, {
    title: '聽寫', total: qs.length, home: '#/practice', task: 'listen',
    ask: (sc, i, api) => askDictation(sc, qs[i], {
      kicker: `聽寫 · 第 ${i + 1} / ${qs.length} 句`,
      key: qs[i].key,
      hint: '句子來自你上過的單元。聽不清的字先空著，用前後文和文法去猜。',
      nextLabel: api.last ? '看結果' : '下一句',
      onchecked: (score) => { sum += score; api.answer(score === 100); },
      onnext: api.next,
    }),
    summary: (st) => ({
      title: `平均寫對 ${st.n ? Math.round(sum / st.n) : 0}% 的字`,
      text: `${st.n} 句裡有 ${st.ok} 句完全正確。寫錯的地方多半是聽不見的字尾，用文法把它補回來。`,
    }),
  });
}

// ---------- 數字聽力 ----------
export function numbersView(ctx) {
  const qs = shuffle(['teen', 'price', 'time', 'date', pick(['teen', 'price'])]).map((k) => numQuestion(k));
  runSession(ctx, {
    title: '數字聽力', total: qs.length, home: '#/practice', task: 'numbers',
    ask: (sc, i, api) => askNumber(sc, qs[i], { kicker: `數字聽力 · 第 ${i + 1} / ${qs.length} 題`, nextLabel: api.last ? '看結果' : '下一題', onanswer: api.answer, onnext: api.next }),
    summary: (st) => ({ title: `答對 ${st.ok} / ${st.n} 題`, text: '數字每天練一點最有效。真正遇到時，重複一次確認最保險：Fifteen? One five?' }),
  });
}

// ---------- 會話場景 ----------
export function talkView(ctx) {
  const u = UNITS.find((x) => x.id === ctx.args[0]);
  if (!u) {
    add(ctx.root,
      back('練習', '#/practice'),
      pageHead('會話場景', '這裡可以自由練習任何場景。每天的課會依序帶你學，不必自己挑。'),
      ...BOOKS.map((b) => h('section.book', h('div.book-head', h('h2', `${b.title}：${b.sub}`)),
        list(...UNITS.filter((x) => x.n >= b.from && x.n <= b.to).map((x) => item({
          icon: x.icon, tone: S.dialogs[x.id] ? 'ok' : unitProgress(x).state === 'locked' ? 'plain' : '',
          title: `${x.n}. ${x.title}`, sub: `${x.lines.length} 句`, href: '#/talk/' + x.id,
          trail: S.dialogs[x.id] ? pill('已完成', 'ok') : null,
        }))))));
    return;
  }
  ctx.title(u.title);
  const chat = h('div.chat' + (S.settings.showZh ? '' : '.hide-zh'));
  const items = u.lines.map((l) => {
    const out = h('div.result', { hidden: true });
    const b = bubble(l, { before: () => player.interrupt(), extra: SR ? micButton(l[1], out, null, '跟讀') : null });
    add(b.box, out);
    add(chat, b.box);
    return b;
  });
  const allBtn = btn('全部播放', { icon: 'play', kind: 'tonal', size: 'sm' });
  const player = playAll(allBtn, items, { again: '全部播放' });
  ctx.onLeave(() => player.stop());
  const zhBtn = btn(S.settings.showZh ? '隱藏中文' : '顯示中文', { icon: 'languages', size: 'sm', onclick: () => {
    S.settings.showZh = !S.settings.showZh;
    saveSettings();
    chat.classList.toggle('hide-zh', !S.settings.showZh);
    zhBtn.querySelector('span').textContent = S.settings.showZh ? '隱藏中文' : '顯示中文';
  } });
  add(ctx.root,
    back('會話場景', '#/talk'),
    pageHead(u.title, `單元 ${u.n} · ${u.cando}`),
    note(u.tip),
    h('div.row', allBtn, zhBtn),
    chat,
    legend(),
    SR ? h('p.small.muted', '跟讀會把你說的話轉成文字，綠色是辨識到的字，紅色是沒辨識到的字。辨識不是百分之百準確，當作參考就好。') : null,
    btn('完成這個場景', { kind: 'primary', size: 'lg', block: true, icon: 'check', onclick: () => { S.dialogs[u.id] = true; markTask('talk'); toast('已完成，做得好！'); go('#/talk'); } }));
}

// ---------- 發音 ----------
export function soundsView(ctx) {
  add(ctx.root,
    back('練習', '#/practice'),
    pageHead('發音嘴型', '這裡不靠耳朵，靠嘴型、舌頭位置、氣流和喉嚨震動來學發音。建議對著鏡子練。'),
    ...SOUNDS.map((s) => card(
      h('div.sound-head', h('span.sym', { lang: 'en' }, s.sym), h('span.muted', s.name)),
      h('div.stack', { style: { marginTop: '10px' } },
        h('p', h('b', '怎麼發：'), s.how),
        note(s.hint, { icon: 'ear' }),
        h('div.row', s.ex.map((w) => sayText(w, w)))))),
    linkBtn('去做辨音練習', '#/listen', { kind: 'primary', size: 'lg', block: true, icon: 'ear' }));
}

// ---------- 文法 ----------
export function grammarView(ctx) {
  const g = GRAMMAR.find((x) => x.id === ctx.args[0]);
  if (!g) {
    add(ctx.root,
      back('練習', '#/practice'),
      pageHead('文法', `${GRAMMAR.length} 課，足夠應付日常溝通。每課讀完做 4 題。課程的整合課會依序帶你學。`),
      list(...GRAMMAR.map((x, i) => {
        const score = S.grammar[x.id];
        return item({ title: `${i + 1}. ${x.title}`, href: '#/grammar/' + x.id, trail: x.id in S.grammar ? pill(`${score} / ${x.quiz.length}`, score === x.quiz.length ? 'ok' : '') : null });
      })));
    return;
  }
  ctx.title(g.title);
  if (ctx.args[1] === 'quiz') {
    ctx.mode('focus');
    const home = '#/grammar/' + g.id;
    const stage = createStage(ctx.root, { label: '文法測驗', closeLabel: '離開測驗', onclose: () => go(home) });
    ctx.onLeave(() => stage.destroy());
    stage.progress(0, 1, '');
    stage.step((sc) => grammarStep(sc, g, (score) => {
      stage.replace(h('div.finish',
        h('div.burst', icon(score === g.quiz.length ? 'trophy' : 'circle-check')),
        h('h1', { tabindex: '-1' }, `答對 ${score} / ${g.quiz.length} 題`),
        h('p.muted', score === g.quiz.length ? '全對！這一課的規則你掌握了。' : '答錯的題目回去看一次重點，過幾天再做一次。'),
        h('div.acts', linkBtn('回文法列表', '#/grammar', { kind: 'primary', size: 'lg', block: true }), btn('再做一次', { block: true, onclick: () => go(location.hash) }))));
    }, { quizOnly: true }));
    return;
  }
  add(ctx.root,
    back('文法', '#/grammar'),
    pageHead(g.title),
    card(h('ul', g.points.map((p) => h('li', p)))),
    h('h2', '例句'),
    h('section.card', g.examples.map((ex) => sentence(ex[0], ex[1]).el)),
    linkBtn(`做 ${g.quiz.length} 題小測驗`, `#/grammar/${g.id}/quiz`, { kind: 'primary', size: 'lg', block: true, icon: 'list-checks' }));
}

// ---------- 短文閱讀 ----------
export function readView(ctx) {
  const u = UNITS[Number(ctx.args[0]) - 1];
  if (!u) {
    add(ctx.root,
      back('練習', '#/practice'),
      pageHead('短文閱讀', '每個單元一篇短文，只用那個單元學過的句型。邊聽邊讀，點任何一個字可以查意思。'),
      ...BOOKS.map((b) => h('section.book', h('div.book-head', h('h2', `${b.title}：${b.sub}`)),
        list(...UNITS.filter((x) => x.n >= b.from && x.n <= b.to).map((x) => item({
          icon: 'newspaper', tone: unitProgress(x).state === 'locked' ? 'plain' : 'accent',
          title: h('span', { lang: 'en' }, x.read.title), sub: `單元 ${x.n} · ${x.title} · ${x.read.text.length} 句`, href: '#/read/' + x.n,
        }))))));
    return;
  }
  ctx.mode('focus');
  ctx.title(u.read.title);
  const stage = createStage(ctx.root, { label: '短文閱讀', closeLabel: '離開閱讀', onclose: () => go('#/read') });
  ctx.onLeave(() => stage.destroy());
  stage.progress(0, 1, '');
  stage.step((sc) => readingStep(sc, u, () => { markTask('read'); toast('讀完了，做得好！'); go('#/read'); }, { kicker: `短文閱讀 · 單元 ${u.n}` }));
}

// ---------- 聽不懂時的救急句 ----------
function showBig(text) {
  const dlg = h('dialog.showcard', { 'aria-label': '給對方看的大字卡' },
    h('div.big', { lang: 'en' }, text), h('div.tip', '點一下畫面關閉'),
    h('button', { type: 'button', 'aria-label': '關閉', onclick: () => dlg.close() }));
  dlg.addEventListener('close', () => dlg.remove());
  add(document.body, dlg);
  dlg.showModal();
}

export function sosView(ctx) {
  const own = h('input', { type: 'text', lang: 'en', placeholder: '例如 Where is the toilet?', 'aria-label': '想給對方看的句子', autocomplete: 'off' });
  const showOwn = () => { if (own.value.trim()) showBig(own.value.trim()); else own.focus(); };
  own.addEventListener('keydown', (e) => { if (isEnter(e)) { e.preventDefault(); showOwn(); } });
  add(ctx.root,
    pageHead('聽不懂時的救急句', '聽不懂不是你的錯，會開口問才是會溝通。前三句最短，先練到不用想。'),
    h('section.card', REPAIR.map((r) => {
      const s = sentence(r[0], r[1]);
      if (r[2]) add(s.el.querySelector('.zh'), ' ', pill(r[2]));
      return s.el;
    })),
    h('h2', '給對方看的大字卡'),
    h('p.muted', '說不出口或環境太吵時，點一張卡片，把手機拿給對方看。再點一下畫面就關閉。'),
    list(...SHOW_CARDS.map((c) => item({ icon: 'captions', tone: 'bad', title: h('span', { lang: 'en' }, c[0].replace('\n', ' ')), sub: c[1], onclick: () => showBig(c[0]) }))),
    card(h('div.stack', h('h2', '自己打一句'), h('p.small.muted', '打字給對方看，字會放到最大。'), own, btn('放大顯示', { icon: 'a-large-small', onclick: showOwn }))));
}
