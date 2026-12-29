// 共用元件：按鈕、卡片、清單、英文句子與播放鍵、選項、進度。
import { h, add, icon, s } from './dom.js';
import { TTS, stopListening } from '../core/speech.js';
import { S } from '../core/store.js';
import { loc } from '../core/words.js';
import { splitEnd, tokenize, diffWords } from '../core/text.js';

export const SLOW = 0.55;

// ---------- 按鈕 ----------
/** 文字按鈕。opt: { icon, kind: primary|tonal|ghost|danger, size: sm|lg, block, onclick, ...其他屬性 } */
export function btn(label, opt = {}) {
  const { icon: ico, kind, size, block, ...rest } = opt;
  const cls = ['btn', kind, size, block && 'block'].filter(Boolean).join('.');
  return h('button.' + cls, Object.assign({ type: 'button' }, rest), ico ? icon(ico) : null, h('span', label));
}

/** 長得像按鈕的連結 */
export function linkBtn(label, href, opt = {}) {
  const { icon: ico, kind, size, block, ...rest } = opt;
  const cls = ['btn', kind, size, block && 'block'].filter(Boolean).join('.');
  return h('a.' + cls, Object.assign({ href }, rest), ico ? icon(ico) : null, h('span', label));
}

/** 只有圖示的按鈕，label 給螢幕閱讀器和滑鼠提示用 */
export function iconBtn(ico, label, opt = {}) {
  const { kind, ...rest } = opt;
  return h('button.icon-btn' + (kind ? '.' + kind : ''), Object.assign({ type: 'button', 'aria-label': label, title: label }, rest), icon(ico));
}

export const back = (label, href) => h('a.back', { href }, icon('chevron-left'), label);

// ---------- 版面 ----------
export const card = (...kids) => h('section.card', ...kids);
export const pill = (text, tone = '', ico = '') => h('span.pill' + (tone ? '.' + tone : ''), ico ? icon(ico) : null, text);
export const note = (text, opt = {}) => h('div.note' + (opt.tone ? '.' + opt.tone : ''), icon(opt.icon || 'lightbulb'), h('div', text));

/** 頁首：標題、說明、右側的動作 */
export function pageHead(title, sub, ...actions) {
  return h('header.page-head', h('div', h('h1', { tabindex: '-1' }, title), sub ? h('p.sub', sub) : null), actions.length ? h('div.row', ...actions) : null);
}

/** 清單的一列。opt: { href 或 onclick, icon, tone, title, sub, trail } */
export function item(opt) {
  const kids = [
    opt.icon ? h('span.tile-ico' + (opt.tone ? '.' + opt.tone : ''), icon(opt.icon)) : null,
    h('span.grow', h('span.title', { style: { display: 'block' } }, opt.title), opt.sub ? h('span.sub', { style: { display: 'block' } }, opt.sub) : null),
    h('span.trail', opt.trail || null, opt.href || opt.onclick ? icon('chevron-right') : null),
  ];
  if (opt.href) return h('a.item', { href: opt.href }, ...kids);
  if (opt.onclick) return h('button.item', { type: 'button', onclick: opt.onclick }, ...kids);
  return h('div.item', ...kids);
}

export const list = (...items) => h('section.card.tight.list', ...items);

/** 分段選擇。items: [[值, 文字]]，onpick(值) */
export function seg(items, current, onpick, label = '') {
  return h('div.seg', { role: 'group', 'aria-label': label || null }, items.map(([k, text]) =>
    h('button', { type: 'button', 'aria-pressed': String(k === current), onclick: () => onpick(k) }, text)));
}

export function empty(ico, title, text, ...actions) {
  return h('div.empty', h('span.big-ico' + (ico.tone ? '.' + ico.tone : ''), icon(ico.name || ico)), h('h2', title), text ? h('p.muted', text) : null, ...actions);
}

// ---------- 輸入 ----------
export const field = (label, input, help) => h('label.field', h('span', label), input, help ? h('small', help) : null);

export function toggle(label, checked, onchange, help) {
  return h('label.switch', h('span', h('span', { style: { display: 'block', fontWeight: '650' } }, label), help ? h('small.muted', help) : null),
    h('input', { type: 'checkbox', role: 'switch', checked, onchange: (e) => onchange(e.target.checked) }));
}

// ---------- 進度 ----------
export function bar(value, label = '進度') {
  const pct = Math.round(Math.max(0, Math.min(1, value || 0)) * 100);
  return h('div.bar', { role: 'progressbar', 'aria-label': label, 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(pct) }, h('i', { style: { width: pct + '%' } }));
}

export function segs(total, done, now = -1) {
  return h('div.segs', { 'aria-hidden': 'true' }, Array.from({ length: total }, (_, i) => h('i' + (i < done ? '.done' : i === now ? '.now' : ''))));
}

/** 圓形進度。value 0 到 1，中間放 inner。 */
export function ring(value, size = 48, inner = null, tone = '') {
  const r = (size - 6) / 2;
  const c = 2 * Math.PI * r;
  return h('span.ring' + (tone ? '.' + tone : ''), { style: { width: size + 'px', height: size + 'px' } },
    s('svg', { width: size, height: size, viewBox: `0 0 ${size} ${size}`, 'aria-hidden': 'true' },
      s('circle', { class: 'track', cx: size / 2, cy: size / 2, r }),
      s('circle', { class: 'value', cx: size / 2, cy: size / 2, r, 'stroke-dasharray': c, 'stroke-dashoffset': c * (1 - Math.max(0, Math.min(1, value))) })),
    h('span', inner));
}

// ---------- 英文句子 ----------
/**
 * 把英文句子變成逐字的元素：朗讀時逐字標示，容易聽不見的字尾畫底線，每個字都能點來查。
 * opt: { tag, cls, tap 可以點字查詢（預設開）, marks 畫字尾底線（預設依設定） }
 */
export function enText(text, opt = {}) {
  const say = loc(text);
  const marks = opt.marks ?? S.settings.marks !== false;
  const el = h((opt.tag || 'div') + '.en' + (opt.cls ? '.' + opt.cls : '') + (opt.tap === false ? '' : '.tap'), { lang: 'en' });
  el.dataset.say = say;
  for (const tok of tokenize(say)) {
    if (!tok.word) { add(el, tok.text); continue; }
    const w = h('span.w', { dataset: { i: tok.start } });
    const p = marks ? splitEnd(tok.text) : null;
    if (p && p.end) add(w, p.head, h('u.end', p.end), p.punct); else w.textContent = tok.text;
    add(el, w);
  }
  return el;
}

/** 朗讀並逐字標示。target 可以是 enText 產生的元素，或一段文字。 */
export function speak(target, opt = {}) {
  const el = typeof target === 'string' ? null : target;
  const text = el ? el.dataset.say : loc(target);
  const spans = el ? [...el.querySelectorAll('.w')] : [];
  const clear = () => spans.forEach((x) => x.classList.remove('now'));
  stopListening();
  TTS.speak(text, {
    rate: opt.rate,
    voice: opt.voice,
    onword: (ci) => {
      clear();
      let cur = null;
      for (const x of spans) { if (Number(x.dataset.i) <= ci) cur = x; else break; }
      if (cur) cur.classList.add('now');
    },
    onend: (done) => { clear(); if (opt.onend) opt.onend(done); },
  });
}

function wireSay(b, target, opt) {
  b.addEventListener('click', () => {
    if (opt.before) opt.before();
    b.classList.add('playing');
    speak(typeof target === 'function' ? target() : target, { rate: opt.slow ? SLOW : opt.rate, voice: opt.voice, onend: () => b.classList.remove('playing') });
  });
  return b;
}

/** 播放鍵（圖示）。opt: { slow, label, main 這一步的主要聲音（空白鍵會觸發）, before() } */
export function sayBtn(target, opt = {}) {
  const b = iconBtn(opt.slow ? 'turtle' : 'volume-2', opt.label || (opt.slow ? '慢速播放' : '播放'), { kind: opt.kind || '' });
  if (opt.main) b.dataset.mainAudio = '1';
  return wireSay(b, target, opt);
}

/** 播放和慢速兩顆圖示鍵 */
export const sayPair = (target, opt = {}) => [sayBtn(target, opt), sayBtn(target, Object.assign({}, opt, { slow: true, main: false }))];

/** 有文字的播放鍵，例如「▶ 播放題目」 */
export function sayText(label, target, opt = {}) {
  const b = btn(label, { icon: opt.slow ? 'turtle' : 'volume-2', size: opt.size || 'sm', kind: opt.kind });
  if (opt.main) b.dataset.mainAudio = '1';
  return wireSay(b, target, opt);
}

/** 一列句子：英文、中文、播放鍵。回傳 { el, en }。 */
export function sentence(enStr, zh, opt = {}) {
  const en = enText(enStr, { cls: opt.cls });
  const el = h('div.sent', h('div.grow', en, zh ? h('div.zh.t', zh) : null), h('div.acts', sayPair(en, opt)));
  return { el, en };
}

/** 逐字標出對錯（聽寫、跟讀檢查用） */
export function diffText(target, said) {
  const { parts, score } = diffWords(loc(target), said);
  const el = h('div.en', { lang: 'en' }, parts.map((p) => (p.ok === null ? p.text : h('span.w.' + (p.ok ? 'hit' : 'miss'), p.text))));
  return { el, score };
}

export const legend = () => (S.settings.marks === false ? null
  : h('p.legend', icon('ear'), h('span', '畫', h('u.end', '底線'), '的是容易聽不見的字尾（-s、-ed、縮寫），用眼睛記住它們。')));

// ---------- 選項 ----------
/**
 * 一組選項。options: [{ label, sub }] 或字串陣列。
 * onpick(index, api) 在使用者第一次選的時候呼叫一次；api.mark(正確的, 選的) 標出對錯。
 */
export function choices(options, onpick, opt = {}) {
  let locked = false;
  const btns = options.map((o, i) => {
    const label = typeof o === 'string' ? o : o.label;
    return h('button.choice', { type: 'button', lang: opt.en ? 'en' : null, onclick: () => { if (locked) return; locked = true; onpick(i, api); } },
      opt.two ? null : h('span.key', { 'aria-hidden': 'true' }, String(i + 1)),
      h('span', label), o.sub ? h('small.ipa', o.sub) : null);
  });
  const api = {
    el: h('div.choices' + (opt.two ? '.two' : '') + (opt.en ? '.en' : ''), { role: 'group', 'aria-label': opt.label || '選項' }, btns),
    mark(correct, picked) {
      locked = true;
      btns.forEach((b, i) => { b.disabled = true; if (i === correct) b.classList.add('right'); else if (i === picked) b.classList.add('wrong'); });
    },
  };
  return api;
}

/** 讓「全部播放」可以一句接一句唸，並標出目前唸到哪一句 */
export function playAll(button, items, opt = {}) {
  let token = 0;
  let playing = false;
  const label = button.querySelector('span');
  const idle = label.textContent;
  const mark = (i) => items.forEach((it, k) => { if (it.box) it.box.classList.toggle('now', k === i); });
  const stop = (silent) => {
    playing = false; token++;
    if (!silent) TTS.stop();
    mark(-1);
    label.textContent = opt.again || idle;
    button.classList.remove('playing');
  };
  button.addEventListener('click', () => {
    if (playing) { stop(); return; }
    playing = true;
    const my = ++token;
    label.textContent = '停止';
    button.classList.add('playing');
    const step = (i) => {
      if (my !== token) return;
      if (i >= items.length) { stop(); if (opt.ondone) opt.ondone(); return; }
      mark(i);
      if (items[i].box && items[i].box.scrollIntoView) items[i].box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      // 被別的聲音插隊（例如點了句子裡的字來查）就整個停下來，不要在查字面板後面繼續唸
      speak(items[i].en, { onend: (done) => { if (my !== token) return; if (!done) { stop(true); return; } setTimeout(() => step(i + 1), opt.gap || 450); } });
    };
    step(0);
  });
  return { stop, get playing() { return playing; }, interrupt() { if (playing) stop(true); } };
}
