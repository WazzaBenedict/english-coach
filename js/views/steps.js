// 課堂上的每一種練習。
// 步驟：STEPS[代號](ctx, c, done)。ctx 是練習舞台給的畫面工具（見 js/ui/stage.js），c 是這一課的內容（見 lessonContent），做完呼叫 done()。
// 單題：ask 開頭的函式出一題，自由練習和「弱點加強」也用它們。opt.key 是題目代號，有給就會記錄作答（見 core/answers.js）。
import { h, add, icon, mount } from '../ui/dom.js';
import { btn, card, pill, note, enText, speak, sayPair, sayText, sentence, diffText, legend, choices, playAll } from '../ui/components.js';
import { toast } from '../ui/sheet.js';
import { S, save, markTask } from '../core/store.js';
import { TTS, SR, Rec, startListening, stopListening, stopAllAudio } from '../core/speech.js';
import { allWords, loc, pairsL, pairKey } from '../core/words.js';
import { buildQueue, gradeCard, nextIntervalLabel, GRADES, lessonWords, chunkId } from '../core/srs.js';
import { myLines, numQuestion, aiPrompt } from '../core/course.js';
import { logAnswer, logDictation, weakItems } from '../core/answers.js';
import { normWords } from '../core/text.js';
import { shuffle, notify } from '../core/util.js';
import { GRAMMAR } from '../../data/grammar.js';

const who = (l) => h('div.who', l[0] === 'B' ? 'B · 你' : 'A');
const finePointer = () => !!window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const blank = () => h('span.blank', { role: 'img', 'aria-label': '空格' });

/** 這一句在整段對話裡的代號，例如 s:d5:3 */
const lineKey = (kind, c, l) => `${kind}:${c.unit.id}:${c.offset + c.lines.indexOf(l)}`;

/** 對話氣泡。回傳 { box, en } */
export function bubble(l, opt = {}) {
  const en = enText(l[1], { cls: opt.cls });
  const box = h('div.bubble' + (l[0] === 'B' ? '.me' : ''), who(l), en, l[2] ? h('div.zh.t', l[2]) : null,
    h('div.acts', sayPair(en, { before: opt.before }), opt.extra || null));
  return { box, en };
}

/** 「錄下自己」按鈕：錄音只留在這個頁面，不會上傳 */
export function recButton(out) {
  const b = btn('錄下自己', { icon: 'circle', size: 'sm' });
  const label = b.querySelector('span');
  b.addEventListener('click', async () => {
    if (Rec.rec) { Rec.stop(); return; }
    TTS.stop();
    stopListening();
    try {
      await Rec.start((url) => {
        b.classList.remove('on');
        label.textContent = '重錄';
        out.hidden = false;
        mount(out, h('div.small', '你的錄音（只留在這個頁面，不會上傳）'), h('audio', { controls: true, src: url }));
      });
      b.classList.add('on');
      label.textContent = '停止錄音';
    } catch { notify('無法使用麥克風，請確認瀏覽器的麥克風權限'); }
  });
  return b;
}

/** 「跟讀檢查」按鈕：把說的話轉成文字，和目標句比對 */
export function micButton(target, out, ctx, label = '跟讀檢查') {
  const b = btn(label, { icon: 'mic', size: 'sm' });
  const text = b.querySelector('span');
  b.addEventListener('click', () => {
    if (b.classList.contains('on')) { stopListening(); return; }
    startListening({
      onfinal: (said) => {
        if (ctx && !ctx.alive()) return;
        const r = diffText(target, said);
        out.hidden = false;
        out.className = 'result' + (r.score >= 80 ? ' ok' : '');
        mount(out, r.el, h('div.small', `辨識結果：${said}（${r.score}%）${r.score >= 80 ? ' 很好！' : ''}`));
      },
      onstate: (on) => { text.textContent = on ? '請說…' : label; b.classList.toggle('on', on); },
    });
  });
  return b;
}

// ---------- 閃卡：單字卡是「看英文想中文」，句子卡是「看中文說英文」 ----------
/** opt: { label 標題前綴, onprogress(已完成, 總數) } */
export function cardRunner(ctx, queue, done, opt = {}) {
  const total = queue.length;
  let cleared = 0;
  let flipped = false;
  const draw = (justFlipped) => {
    if (!queue.length) { done(); return; }
    if (opt.onprogress) opt.onprogress(cleared, total);
    const w = queue[0];
    const chunk = w.kind === 'chunk';
    const isNew = !S.cards[w.id];
    ctx.head({ kicker: `${opt.label || '複習'} · 剩 ${queue.length} 張`, title: chunk ? '用英文怎麼說？' : '這個字是什麼意思？' });
    const face = h('div.card.flash');
    let answer = null;
    if (chunk) {
      add(face, h('div.prompt', w.zh));
      if (flipped) {
        answer = enText(w.en, { cls: 'lg' });
        add(face, h('hr'), answer, h('div.row.centered', sayPair(answer, { main: true })));
      } else add(face, h('p.muted', '先大聲說出來，再看答案'));
    } else {
      add(face, isNew ? pill('新字', 'accent') : null, h('div.word', { lang: 'en' }, w.word),
        h('div', h('span.ipa', w.ipa || ''), w.pos ? h('span.muted', ' ', w.pos) : null),
        h('div.row.centered', sayPair(w.word, { main: true })));
      if (flipped) {
        add(face, h('hr'), h('div.mean', w.zh));
        if (w.ex) {
          const ex = enText(w.ex);
          add(face, ex, w.exZh ? h('div.zh', w.exZh) : null, h('div.row.centered', sayPair(ex)));
        }
      } else add(face, h('p.muted', '先想中文意思，並試著唸出來'));
    }
    ctx.set(face);
    if (!flipped) {
      ctx.bar({ primary: { label: '顯示答案', onclick: () => { flipped = true; draw(true); } } });
      return;
    }
    if (justFlipped) { if (answer) speak(answer); else TTS.speak(loc(w.word)); }
    ctx.bar({
      custom: h('div.grades', { role: 'group', 'aria-label': '記得多少？' }, GRADES.map((t, g) =>
        h('button.btn.g' + g, { type: 'button', onclick: () => {
          gradeCard(w.id, g);
          const cur = queue.shift();
          if (g === 0) queue.push(cur); else cleared++;
          flipped = false;
          TTS.stop();
          draw(false);
        } }, h('span', t), h('small', nextIntervalLabel(w.id, g))))),
    });
  };
  draw(false);
}

// ---------- 單題 ----------
/** 一題文法選擇題。opt: { kicker, nextLabel, onnext(答對了嗎) } */
export function askGrammar(ctx, g, qi, opt) {
  const q = g.quiz[qi];
  ctx.head({ kicker: opt.kicker, title: '選出正確的答案', hint: opt.hint });
  const parts = loc(q.q).split('___');
  const stem = parts.length > 1
    ? h('div.en.lg', { lang: 'en' }, parts.map((p, k) => [p, k < parts.length - 1 ? blank() : null]))
    : h('div.prompt', q.q);
  const ch = choices(q.opts.map((o) => loc(o)), (k, api) => {
    api.mark(q.a, k);
    const good = k === q.a;
    logAnswer(`g:${g.id}:${qi}`, good);
    ctx.bar({
      fb: { tone: good ? 'ok' : 'bad', title: good ? '正確' : `答案是 ${loc(q.opts[q.a])}`, text: q.why },
      primary: { label: opt.nextLabel || '下一題', onclick: () => opt.onnext(good) },
    });
  }, { en: true, label: '答案' });
  ctx.set(card(stem), ch.el);
  ctx.bar(null);
}

/** 把打散的字排回一句。opt: { kicker, key, nextLabel, onnext() } */
export function askBuild(ctx, l, opt) {
  const strip = (w) => w.replace(/[.,!?]+$/, '');
  const target = loc(l[1]).split(/\s+/).map(strip);
  let pool = [];
  let picked = [];
  let state = null;
  const reset = () => {
    pool = shuffle(target.map((w, k) => ({ w, k })));
    for (let tries = 0; tries < 5 && target.length > 2 && pool.every((t, k) => t.k === k); tries++) pool = shuffle(pool);
    picked = [];
    state = null;
  };
  const draw = () => {
    ctx.head({ kicker: opt.kicker, title: '把字排成正確的句子', hint: opt.hint ?? '看中文，依序點下面的英文字。點錯了，再點一次上面的字就能拿掉。' });
    const slots = h('div.slots', { role: 'group', 'aria-label': '你排的句子', lang: 'en' },
      picked.length ? picked.map((t, k) => h('button.tile', { type: 'button', disabled: state !== null, onclick: () => { pool.push(picked.splice(k, 1)[0]); draw(); } }, t.w)) : h('span.muted', { lang: 'zh-Hant' }, '點下面的字'));
    const kids = [h('div.card.stack', h('div.prompt', l[2]), slots)];
    if (state === null) {
      kids.push(h('div.tiles', { role: 'group', 'aria-label': '可以用的字', lang: 'en' }, pool.map((t, k) => h('button.tile', { type: 'button', onclick: () => {
        picked.push(pool.splice(k, 1)[0]);
        if (!pool.length) {
          state = picked.map((x) => x.w.toLowerCase()).join(' ') === target.join(' ').toLowerCase();
          logAnswer(opt.key, state);
        }
        draw();
      } }, t.w))));
      ctx.set(...kids);
      ctx.bar(null);
      return;
    }
    const en = enText(l[1], { cls: 'lg' });
    kids.push(h('div.card', h('div.sent', h('div.grow', en), h('div.acts', sayPair(en, { main: true })))));
    ctx.set(...kids);
    ctx.bar({
      fb: state ? { tone: 'ok', title: '正確' } : { tone: 'bad', title: '順序不對', text: '正確的句子在上面，聽一次再排一次。' },
      secondary: state ? [] : [{ label: '再排一次', icon: 'rotate-ccw', onclick: () => { TTS.stop(); reset(); draw(); } }],
      primary: { label: opt.nextLabel || '下一句', onclick: () => { TTS.stop(); opt.onnext(); } },
    });
    speak(en);
  };
  reset();
  draw();
}

/** 看中文說英文。opt: { kicker, key, nextLabel, onnext(還不熟嗎) } */
export function askRecall(ctx, l, opt) {
  let shown = false;
  const draw = () => {
    ctx.head({ kicker: opt.kicker, title: '用英文怎麼說？', hint: opt.hint ?? '看中文，把英文大聲說出來，再看答案。這是真正對話時要用的能力。' });
    const face = h('div.card.flash', h('div.prompt', l[2]));
    if (!shown) {
      add(face, h('p.muted', '先自己說一次'));
      ctx.set(face);
      ctx.bar({ primary: { label: '顯示答案', onclick: () => { shown = true; draw(); } } });
      return;
    }
    const en = enText(l[1], { cls: 'lg' });
    add(face, h('hr'), en, h('div.row.centered', sayPair(en, { main: true })));
    ctx.set(face);
    const next = (again) => { TTS.stop(); logAnswer(opt.key, !again); opt.onnext(again); };
    ctx.bar({ equal: true, secondary: [{ label: '還不熟', onclick: () => next(true) }], primary: { label: '說對了', onclick: () => next(false) } });
    speak(en);
  };
  draw();
}

/**
 * 出一題辨音。cur 是一組最小對比（見 data/sounds.js）。
 * opt: { kicker, hint, nextLabel, onnext(), onanswer(答對了嗎), voice }
 */
export function askPair(ctx, cur, opt) {
  const ans = Math.random() < 0.5 ? 'a' : 'b';
  const word = cur[ans];
  ctx.head({ kicker: opt.kicker, title: '聽到的是哪一個字？', hint: opt.hint ?? '可以一直重播。這一步不計分，聽不出來很正常，重點是答案後面的嘴型提示。' });
  const after = h('div.row.centered', { hidden: true }, sayText(cur.a, cur.a, { voice: opt.voice }), sayText(cur.b, cur.b, { voice: opt.voice }));
  const ch = choices([{ label: cur.a, sub: cur.ia }, { label: cur.b, sub: cur.ib }], (k, api) => {
    const good = (k === 0 ? 'a' : 'b') === ans;
    api.mark(ans === 'a' ? 0 : 1, k);
    const key = pairKey(cur);
    const st = S.pairs[key] || { n: 0, ok: 0 };
    S.pairs[key] = { n: st.n + 1, ok: st.ok + (good ? 1 : 0), t: Date.now() };
    save();
    after.hidden = false;
    if (opt.onanswer) opt.onanswer(good);
    ctx.bar({
      fb: { tone: good ? 'ok' : '', title: good ? '答對了' : `答案是 ${word}`, text: cur.hint },
      primary: { label: opt.nextLabel || '下一題', onclick: opt.onnext },
    });
  }, { two: true, en: true, label: '聽到的字' });
  ctx.set(h('div.row.centered', sayText('播放題目', word, { main: true, kind: 'tonal', size: 'lg', voice: opt.voice }), sayText('慢速', word, { slow: true, size: 'lg', voice: opt.voice })), ch.el, after);
  ctx.bar(null);
  TTS.speak(loc(word), opt.voice ? { voice: opt.voice } : {});
}

/** 出一題數字聽力。q 來自 numQuestion()。opt: { kicker, nextLabel, onnext(), onanswer(答對了嗎) } */
export function askNumber(ctx, q, opt) {
  ctx.head({ kicker: opt.kicker, title: '聽到的是哪一個？', hint: '可以一直重播。數字是最容易聽錯的地方，這一步不計分。' });
  const after = h('div', { hidden: true });
  const ch = choices(q.opts, (k, api) => {
    const good = q.opts[k] === q.answer;
    api.mark(q.opts.indexOf(q.answer), k);
    logAnswer('n:' + q.kind, good);
    const en = enText(q.say);
    mount(after, h('div.sent', h('div.grow', en), h('div.acts', sayPair(en))));
    after.hidden = false;
    if (opt.onanswer) opt.onanswer(good);
    ctx.bar({
      fb: { tone: good ? 'ok' : '', title: good ? '答對了' : `答案是 ${q.answer}`, text: q.tip },
      primary: { label: opt.nextLabel || '下一題', onclick: opt.onnext },
    });
  }, { two: q.opts.length === 2, label: '聽到的數字' });
  ctx.set(h('div.row.centered', sayText('播放題目', q.say, { main: true, kind: 'tonal', size: 'lg' }), sayText('慢速', q.say, { slow: true, size: 'lg' })), ch.el, after);
  ctx.bar(null);
  TTS.speak(q.say);
}

/** 聽寫一句。line 是 [說話的人, 英文, 中文] 或 { en, zh }。opt: { kicker, key, nextLabel, onnext(), onchecked(分數) } */
export function askDictation(ctx, line, opt) {
  const enStr = Array.isArray(line) ? line[1] : line.en;
  const zh = Array.isArray(line) ? line[2] : line.zh;
  const words = loc(enStr).split(/\s+/);
  ctx.head({ kicker: opt.kicker, title: '把聽到的句子打出來', hint: opt.hint ?? '聽不清的字用前後文和文法去猜，例如主詞是 she 時動詞要加 s。' });
  const hintBox = h('p.small.muted', { hidden: true }, `共 ${words.length} 個字：${words.map((w) => w[0] + '＿').join(' ')}`, h('br'), `中文：${zh || ''}`);
  const input = h('input', { type: 'text', lang: 'en', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', 'aria-label': '你聽到的句子', placeholder: '在這裡輸入你聽到的句子' });
  const result = h('div.result', { hidden: true });
  const check = () => {
    if (input.readOnly) return;
    input.readOnly = true;
    const r = diffText(enStr, input.value);
    if (opt.key) logDictation(opt.key, loc(enStr), input.value);
    result.hidden = false;
    result.className = 'result' + (r.score === 100 ? ' ok' : '');
    mount(result, r.el, zh ? h('div.zh', zh) : null);
    if (opt.onchecked) opt.onchecked(r.score);
    ctx.bar({
      fb: r.score === 100 ? { tone: 'ok', title: '完全正確！' } : { tone: '', title: `答對 ${r.score}% 的字`, text: '紅色是漏掉或寫錯的字，再聽一次確認。' },
      primary: { label: opt.nextLabel || '下一句', onclick: opt.onnext },
    });
  };
  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.repeat) return;
    e.preventDefault();
    if (input.readOnly) opt.onnext(); else check();
  });
  ctx.set(card(h('div.stack',
    h('div.row', sayText('播放', enStr, { main: true, kind: 'tonal' }), sayText('慢速', enStr, { slow: true }), btn('提示', { icon: 'lightbulb', size: 'sm', kind: 'ghost', onclick: () => { hintBox.hidden = false; } })),
    hintBox, input, result)));
  ctx.bar({ primary: { label: '檢查', onclick: check } });
  TTS.speak(loc(enStr));
  if (finePointer()) input.focus({ preventScroll: true });
}

// ---------- 文法：先看重點和例句，再一題一題做 ----------
/** opt: { quizOnly 只做題目, hint }。done(答對題數) */
export function grammarStep(ctx, g, done, opt = {}) {
  let qi = 0;
  let score = 0;
  const ask = () => askGrammar(ctx, g, qi, {
    kicker: `文法 · 第 ${qi + 1} / ${g.quiz.length} 題`,
    nextLabel: qi < g.quiz.length - 1 ? '下一題' : '看結果',
    onnext: (good) => {
      if (good) score++;
      qi++;
      if (qi < g.quiz.length) { ask(); return; }
      S.grammar[g.id] = Math.max(S.grammar[g.id] || 0, score);
      markTask('grammar');
      done(score);
    },
  });
  if (opt.quizOnly) { ask(); return; }
  ctx.head({ kicker: '文法', title: g.title, hint: opt.hint ?? '你在這個單元已經用過這些句子，現在看規則。' });
  ctx.set(card(h('ul', g.points.map((p) => h('li', p)))), h('section.card', g.examples.map((ex) => sentence(ex[0], ex[1]).el)));
  ctx.bar({ primary: { label: `做 ${g.quiz.length} 題小測驗`, onclick: ask } });
}

// ---------- 短文閱讀 ----------
export function readingStep(ctx, unit, done, opt = {}) {
  const r = unit.read;
  const answered = new Set();
  ctx.head({ kicker: opt.kicker || '短文閱讀', title: r.title, lang: 'en', hint: '邊聽邊讀。這篇短文只用你學過的句型。先不看中文，讀完回答下面的問題。點任何一個字可以查意思。' });
  const text = h('section.card.hide-zh');
  const items = r.text.map((l) => {
    const sent = sentence(l[0], l[1], { before: () => player.interrupt() });
    add(text, sent.el);
    return { en: sent.en, box: null };
  });
  const allBtn = btn('全部播放', { icon: 'play', kind: 'tonal', size: 'sm' });
  allBtn.dataset.mainAudio = '1';
  const player = playAll(allBtn, items, { again: '再播一次', gap: 400 });
  ctx.onLeave(() => player.stop());
  const zhBtn = btn('顯示中文', { icon: 'languages', size: 'sm', onclick: () => {
    const hidden = text.classList.toggle('hide-zh');
    zhBtn.querySelector('span').textContent = hidden ? '顯示中文' : '隱藏中文';
  } });
  const update = () => {
    const ready = answered.size === r.qs.length;
    ctx.bar({ hint: ready ? '' : `讀完後回答下面 ${r.qs.length} 題`, primary: { label: opt.doneLabel || '完成閱讀', disabled: !ready, onclick: () => { player.stop(); done(); } } });
  };
  const qs = r.qs.map((q, i) => {
    const ch = choices(['對', '不對'], (k, api) => {
      const right = q.a ? 0 : 1;
      api.mark(right, k);
      logAnswer(`r:${unit.id}:${i}`, k === right);
      answered.add(i);
      update();
    }, { two: true, label: `第 ${i + 1} 題` });
    return card(h('p', h('b', `${i + 1}. `), q.q), ch.el);
  });
  ctx.set(h('div.row', allBtn, zhBtn), text, legend(), ...qs);
  update();
}

// ---------- 各步驟 ----------
export const STEPS = {
  review(ctx, c, done) { cardRunner(ctx, buildQueue().due.slice(0, 15), done, { label: '複習' }); },

  // 之前答錯的題目再做一次。連續答對兩次就不再出現。
  weak(ctx, c, done) {
    const items = weakItems(3);
    if (!items.length) { done(); return; }
    let i = 0;
    const next = () => { TTS.stop(); i++; if (i < items.length) ask(); else done(); };
    const ask = () => {
      const it = items[i];
      const opt = { kicker: `弱點加強 · 第 ${i + 1} / ${items.length} 題`, key: it.key, nextLabel: i < items.length - 1 ? '下一題' : '完成', onnext: next };
      const hint = '這是你之前答錯的題目。連續答對兩次，它就不會再出現。';
      if (it.kind === 'g') askGrammar(ctx, it.g, it.qi, Object.assign(opt, { hint }));
      else if (it.kind === 'b') askBuild(ctx, it.line, Object.assign(opt, { hint: hint + '看中文，依序點下面的英文字。' }));
      else if (it.kind === 'd') askDictation(ctx, it.line, Object.assign(opt, { hint: hint + '把聽到的句子打出來。' }));
      else askRecall(ctx, it.line, Object.assign(opt, { hint: hint + '看中文，把英文大聲說出來，再看答案。' }));
    };
    ask();
  },

  dialog(ctx, c, done) {
    const learn = c.mode === 'learn';
    const gist = learn && c.k === 0 ? c.unit.gist : null;
    ctx.head({
      kicker: '今日會話' + (learn ? ` · 第 ${c.k + 1} 段` : ''),
      title: c.unit.title,
      hint: learn ? '先看著字聽一遍。右邊的 B 是你的角色。' : '這個場景你學過了。先不看中文聽一遍，看看懂多少。',
    });
    let ready = false;
    const reveal = () => { if (ready) return; ready = true; ctx.bar({ primary: { label: '下一步', onclick: done } }); };
    const chat = h('div.chat' + (learn ? '' : '.hide-zh'));
    const items = c.lines.map((l) => {
      const b = bubble(l, { before: () => { player.interrupt(); reveal(); } });
      add(chat, b.box);
      return b;
    });
    const allBtn = btn('全部播放', { icon: 'play', kind: 'tonal', size: 'sm' });
    allBtn.dataset.mainAudio = '1';
    const player = playAll(allBtn, items, { again: '再播一次', ondone: reveal });
    ctx.onLeave(() => player.stop());
    const zhBtn = btn(learn ? '隱藏中文' : '顯示中文', { icon: 'languages', size: 'sm', onclick: () => {
      const hidden = chat.classList.toggle('hide-zh');
      zhBtn.querySelector('span').textContent = hidden ? '顯示中文' : '隱藏中文';
    } });
    let gistCard = null;
    if (gist) {
      const ch = choices(gist.opts, (k, api) => { api.mark(gist.a, k); logAnswer(`r:${c.unit.id}:g`, k === gist.a); reveal(); }, { label: '答案' });
      gistCard = card(h('h2', gist.q), h('p.small.muted', '聽完整段再回答。這一題不計分。'), ch.el);
    }
    ctx.set(note(c.unit.tip), h('div.row', allBtn, zhBtn), chat, legend(), gistCard);
    ctx.bar({ hint: '先播放一次，再進下一步', primary: { label: '下一步', disabled: true } });
    if (!TTS.ok) reveal();
  },

  fresh(ctx, c, done) {
    const ws = lessonWords(c.n);
    if (!ws.length) { done(); return; }
    const order = shuffle(ws);
    let i = 0;
    let qi = 0;
    const quiz = () => {
      TTS.stop();
      if (qi >= order.length) { done(); return; }
      const w = order[qi];
      const others = allWords().filter((x) => x.id !== w.id && x.zh !== w.zh && !x.pack);
      const same = others.filter((x) => x.pos === w.pos);
      const opts = shuffle([w].concat(shuffle(same.length >= 3 ? same : others).slice(0, 3)));
      ctx.head({ kicker: `新單字 · 小測驗 ${qi + 1} / ${order.length}`, title: '這個字是什麼意思？' });
      const ch = choices(opts.map((o) => o.zh), (k, api) => {
        const good = opts[k].id === w.id;
        api.mark(opts.findIndex((o) => o.id === w.id), k);
        gradeCard(w.id, good ? 2 : 0);
        ctx.bar({
          fb: good ? { tone: 'ok', title: '答對了' } : { tone: 'bad', title: `${w.word} 是「${w.zh}」`, text: '這個字下次會再出現。' },
          primary: { label: qi < order.length - 1 ? '下一題' : '完成', onclick: () => { qi++; quiz(); } },
        });
      }, { label: '中文意思' });
      ctx.set(h('div.card.flash', h('div.word', { lang: 'en' }, w.word), h('div.ipa', w.ipa || ''), h('div.row.centered', sayPair(w.word, { main: true }))), ch.el);
      ctx.bar(null);
      TTS.speak(loc(w.word));
    };
    const learn = () => {
      const w = ws[i];
      ctx.head({ kicker: `新單字 ${i + 1} / ${ws.length}`, title: '看字、聽聲音、跟著唸兩次' });
      const face = h('div.card.flash', h('div.word', { lang: 'en' }, w.word),
        h('div', h('span.ipa', w.ipa || ''), w.pos ? h('span.muted', ' ', w.pos) : null),
        h('div.row.centered', sayPair(w.word, { main: true })), h('div.mean', w.zh));
      if (w.ex) {
        const ex = enText(w.ex);
        add(face, h('hr'), ex, w.exZh ? h('div.zh', w.exZh) : null, h('div.row.centered', sayPair(ex)));
      }
      ctx.set(face);
      ctx.bar({ primary: { label: i < ws.length - 1 ? '記住了，下一個' : '開始小測驗', onclick: () => { i++; if (i < ws.length) learn(); else quiz(); } } });
      TTS.speak(loc(w.word));
    };
    learn();
  },

  shadow(ctx, c, done) {
    const lines = c.lines;
    let i = 0;
    const draw = () => {
      const l = lines[i];
      ctx.head({ kicker: `跟讀 · 第 ${i + 1} / ${lines.length} 句`, title: '聽一次，再大聲唸 3 次', hint: '先看字聽一次，停一下，在腦中重播剛才的聲音，再開口。嘴型做大，速度放慢，字尾要唸出來。' });
      const en = enText(l[1], { cls: 'lg' });
      const srOut = h('div.result', { hidden: true });
      const recOut = h('div.result', { hidden: true });
      ctx.set(
        h('div.card.stack', who(l), en, h('div.zh', l[2]),
          h('div.row', sayPair(en, { main: true }), SR ? micButton(l[1], srOut, ctx) : null, Rec.ok ? recButton(recOut) : null),
          srOut, recOut),
        SR ? h('p.small.muted', '跟讀檢查會把你說的話轉成文字，只當參考。機器聽錯很常見，你覺得說對了就繼續。') : null);
      ctx.bar({ primary: { label: i < lines.length - 1 ? '我唸了 3 次，下一句' : '我唸了 3 次', onclick: () => { stopAllAudio(); i++; if (i < lines.length) draw(); else done(); } } });
      speak(en);
    };
    draw();
  },

  build(ctx, c, done) {
    const fits = (l) => { const n = l[1].split(/\s+/).length; return n >= 3 && n <= 10; };
    const pool = myLines(c).filter(fits);
    const lines = shuffle(pool.length ? pool : c.lines).slice(0, 2);
    let i = 0;
    const ask = () => askBuild(ctx, lines[i], {
      kicker: `組句 · 第 ${i + 1} / ${lines.length} 句`,
      key: lineKey('b', c, lines[i]),
      nextLabel: i < lines.length - 1 ? '下一句' : '完成',
      onnext: () => { i++; if (i < lines.length) ask(); else done(); },
    });
    ask();
  },

  dict(ctx, c, done) {
    const qs = shuffle(c.lines).slice(0, c.mode === 'learn' ? 1 : 2);
    let i = 0;
    const ask = () => askDictation(ctx, qs[i], {
      kicker: '聽寫' + (qs.length > 1 ? ` · 第 ${i + 1} / ${qs.length} 句` : ''),
      key: lineKey('d', c, qs[i]),
      hint: '這是會話裡的句子。聽不清的字用前後文和文法去猜，例如主詞是 she 時動詞要加 s。',
      nextLabel: i < qs.length - 1 ? '下一句' : '完成',
      onnext: () => { TTS.stop(); i++; if (i < qs.length) ask(); else done(); },
    });
    ask();
  },

  pairs(ctx, c, done) {
    const qs = shuffle(pairsL()).slice(0, 2);
    let i = 0;
    const ask = () => askPair(ctx, qs[i], {
      kicker: `辨音 · 第 ${i + 1} / ${qs.length} 題`,
      nextLabel: i < qs.length - 1 ? '下一題' : '完成',
      onnext: () => { TTS.stop(); i++; if (i < qs.length) ask(); else done(); },
    });
    ask();
  },

  nums(ctx, c, done) {
    const qs = [numQuestion(), numQuestion(), numQuestion()];
    let i = 0;
    const ask = () => askNumber(ctx, qs[i], {
      kicker: `數字聽力 · 第 ${i + 1} / ${qs.length} 題`,
      nextLabel: i < qs.length - 1 ? '下一題' : '完成',
      onnext: () => { TTS.stop(); i++; if (i < qs.length) ask(); else done(); },
    });
    ask();
  },

  recall(ctx, c, done) {
    const lines = shuffle(c.mode === 'learn' ? c.lines : myLines(c)).slice(0, 3);
    let i = 0;
    const ask = () => askRecall(ctx, lines[i], {
      kicker: `看中文說英文 · 第 ${i + 1} / ${lines.length} 句`,
      key: lineKey('s', c, lines[i]),
      onnext: (again) => {
        if (again && lines.length < 6) lines.push(lines[i]);
        i++;
        if (i < lines.length) ask(); else done();
      },
    });
    ask();
  },

  sub(ctx, c, done) {
    const frames = c.unit.frames;
    let i = 0;
    const ask = () => {
      const f = frames[i];
      const tried = new Set();
      let cur = null;
      const draw = (say) => {
        const [head, tail = ''] = loc(f.en).split('___');
        const full = cur === null ? null : head + loc(f.opts[cur][0]) + tail;
        ctx.head({ kicker: `替換練習 · 句型 ${i + 1} / ${frames.length}`, title: '換一個詞，再說一次', hint: '點一個詞放進空格，聽完大聲說一次。至少試兩個，最後換成你自己的資料說一句。' });
        const en = full ? enText(full, { cls: 'lg' }) : h('div.en.lg', { lang: 'en' }, head, blank(), tail);
        const need = Math.min(2, f.opts.length);
        ctx.set(
          h('div.card.stack', en, h('div.zh', full ? f.zh.replace('＿', f.opts[cur][1]) : f.zh), full ? h('div.row', sayPair(en, { main: true })) : null),
          h('div.tiles', { role: 'group', 'aria-label': '可以替換的詞', lang: 'en' }, f.opts.map((o, k) =>
            h('button.tile', { type: 'button', 'aria-pressed': String(k === cur), onclick: () => { cur = k; tried.add(k); draw(true); } }, loc(o[0])))));
        ctx.bar({
          hint: tried.size >= need ? '' : `至少試 ${need} 個詞`,
          primary: { label: i < frames.length - 1 ? '下一個句型' : '完成', disabled: tried.size < need, onclick: () => { TTS.stop(); i++; if (i < frames.length) ask(); else done(); } },
        });
        if (say && full) speak(en);
      };
      draw(false);
    };
    ask();
  },

  roleplay(ctx, c, done) {
    const lines = c.lines;
    let i = 0;
    let shown = false;
    const draw = () => {
      const l = lines[i];
      const mine = l[0] === 'B';
      ctx.head({ kicker: `角色扮演 · 第 ${i + 1} / ${lines.length} 句`, title: 'App 說 A，你說 B', hint: '輪到你時先看中文自己說，再看答案。' });
      const chat = h('div.chat');
      lines.slice(Math.max(0, i - 2), i).forEach((p) => add(chat, h('div.bubble.dim' + (p[0] === 'B' ? '.me' : ''), who(p), h('div.en.sm', { lang: 'en' }, loc(p[1])))));
      const next = () => { TTS.stop(); i++; shown = false; if (i < lines.length) draw(); else done(); };
      if (mine && !shown) {
        add(chat, h('div.turn', h('div.kicker', '輪到你說'), h('div.prompt', l[2])));
        ctx.set(chat);
        ctx.bar({ primary: { label: '我說了，顯示答案', onclick: () => { shown = true; draw(); } } });
        return;
      }
      const b = bubble(l, { cls: 'lg' });
      b.box.classList.add('now');
      add(chat, b.box);
      ctx.set(chat);
      if (mine) {
        const rate = (good) => {
          logAnswer(lineKey('s', c, l), good);
          const id = chunkId(c.unit, c.offset + i);
          if (!good && S.cards[id]) gradeCard(id, 0);
          next();
        };
        ctx.bar({ equal: true, secondary: [{ label: '還不熟', onclick: () => rate(false) }], primary: { label: '說對了', onclick: () => rate(true) } });
      } else ctx.bar({ primary: { label: i < lines.length - 1 ? '下一句' : '完成', onclick: next } });
      speak(b.en);
    };
    draw();
  },

  grammar(ctx, c, done) {
    const g = GRAMMAR.find((x) => x.id === c.unit.grammar);
    if (!g) { done(); return; }
    grammarStep(ctx, g, () => done());
  },

  reading(ctx, c, done) { readingStep(ctx, c.unit, done); },

  cando(ctx, c, done) {
    ctx.head({ kicker: `我可以 · 單元 ${c.u + 1}`, title: '這個單元的目標，你做到了嗎？', hint: '誠實評估就好。還不行的話，之後的複習會再帶你練。' });
    const rate = (level) => { S.cando[c.unit.id] = Math.max(S.cando[c.unit.id] || 0, level); save(); done(); };
    const ch = choices(['可以，不用看字也說得出來', '差不多，偶爾要看一下', '還不行，需要再練'], (k) => rate(3 - k), { label: '自我評估' });
    const prompt = h('textarea', { readOnly: true, rows: '6', lang: 'en', 'aria-label': '給 AI 的提示詞' });
    prompt.value = aiPrompt(c.unit);
    const copy = btn('複製提示詞', { icon: 'copy', size: 'sm', onclick: () => {
      const fallback = () => { prompt.select(); toast('請手動複製選取的文字'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(prompt.value).then(() => toast('已複製'), fallback); else fallback();
    } });
    ctx.set(
      h('div.card.flash', icon('target'), h('div.prompt', c.unit.cando)),
      ch.el,
      h('details.card', h('summary', icon('chevron-right', 'chev'), '想多練？用 AI 語音對話練這個場景'),
        h('div.stack', h('p.small.muted', '研究顯示和對話系統練習對初學者的口說有幫助，而且要用「說的」才會進步到口說。複製下面的提示詞，貼到任何有語音對話功能的 AI，打開語音和字幕一起用。這段文字不含你的個人資料。'), prompt, h('div.row', copy))));
    ctx.bar(null);
  },

  ielts(ctx, c, done) {
    ctx.head({ kicker: 'IELTS 問答', title: '用 2 到 3 句回答', hint: '直接回答，加一個理由，再加一個例子。' });
    const en = enText(c.q, { cls: 'lg' });
    const out = h('div.result', { hidden: true });
    let text = '';
    let micBtn = null;
    if (SR) {
      micBtn = btn('開始回答', { icon: 'mic', size: 'sm' });
      const label = micBtn.querySelector('span');
      micBtn.addEventListener('click', () => {
        if (micBtn.classList.contains('on')) { stopListening(); return; }
        text = '';
        startListening({
          continuous: true,
          onfinal: (s) => { if (!ctx.alive()) return; text += (text ? ' ' : '') + s; out.hidden = false; out.textContent = `${text}（${normWords(text).length} 個字）`; },
          onstate: (on) => { label.textContent = on ? '停止' : '開始回答'; micBtn.classList.toggle('on', on); },
        });
      });
    }
    ctx.set(h('div.card.stack', en, h('div.row', sayPair(en, { main: true }), micBtn), out));
    ctx.bar({ primary: { label: '我回答了', onclick: done } });
    speak(en);
  },
};
