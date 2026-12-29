// 練習舞台：上課和各種練習共用的專注畫面。
// 上方是離開鍵和進度，中間是這一步的內容，下方固定一條動作列（回饋訊息和主要按鈕）。
//
// 每個步驟是一個函式 step(ctx)：
//   ctx.head({ kicker, title, hint })   標題區
//   ctx.set(...節點)                     換掉內容
//   ctx.bar({ fb, hint, custom, secondary, primary, equal })   換掉下方動作列
//   ctx.onLeave(fn)                      離開這一步時要做的清理
//   ctx.alive()                          這一步還在不在（給非同步的回呼檢查）
//
// 鍵盤：Enter 按主要按鈕，空白鍵播放這一步的主要聲音，數字鍵 1 到 4 選選項，Esc 離開。
import { h, add, icon, mount, isEnter } from './dom.js';
import { btn, iconBtn, segs, bar as progressBar } from './components.js';
import { stopAllAudio } from '../core/speech.js';

const FB_ICON = { ok: 'circle-check', bad: 'circle-x' };

/**
 * 建立舞台。opt: { onclose() 按離開, closeLabel, onskip() 按跳過（不給就沒有跳過鍵）, label 無障礙名稱 }
 */
export function createStage(root, opt = {}) {
  const progress = h('div.grow');
  const count = h('span.count');
  const top = h('div.stage-top',
    iconBtn('x', opt.closeLabel || '離開', { onclick: () => opt.onclose && opt.onclose() }),
    progress, count,
    opt.onskip ? h('button.btn.ghost.sm', { type: 'button', onclick: () => opt.onskip() }, '跳過') : null);
  let body = h('div.stage-body');
  const barEl = h('div.stage-bar', { hidden: true });
  const el = h('div.stage', { role: 'region', 'aria-label': opt.label || '練習' }, top, body, barEl);
  mount(root, el);

  let leave = [];
  let token = 0;

  const runLeave = () => {
    const list = leave;
    leave = [];
    for (const fn of list) { try { fn(); } catch (err) { console.error(err); } }
  };

  function drawBar(spec) {
    if (!spec) { barEl.hidden = true; mount(barEl); return; }
    barEl.hidden = false;
    barEl.className = 'stage-bar' + (spec.fb && spec.fb.tone ? ' ' + spec.fb.tone : '');
    const kids = [];
    if (spec.fb) {
      kids.push(h('div.fb', { role: 'status' }, icon(FB_ICON[spec.fb.tone] || 'info'),
        h('div.grow', h('div.t', spec.fb.title), spec.fb.text ? h('div.d', spec.fb.text) : null)));
    }
    if (spec.hint) kids.push(h('p.small.muted.center.bar-hint', spec.hint));
    if (spec.custom) kids.push(spec.custom);
    const acts = h('div.acts' + (spec.equal ? '.equal' : ''));
    for (const s of spec.secondary || []) add(acts, btn(s.label, { icon: s.icon, kind: s.kind, size: 'lg', onclick: s.onclick }));
    if (spec.primary) add(acts, btn(spec.primary.label, { icon: spec.primary.icon, kind: 'primary', size: 'lg', disabled: !!spec.primary.disabled, onclick: spec.primary.onclick }));
    if (acts.children.length) kids.push(acts);
    mount(barEl, kids);
  }

  /** 換到新的一步 */
  function step(render) {
    runLeave();
    stopAllAudio();
    const my = ++token;
    const fresh = h('div.stage-body');
    body.replaceWith(fresh);
    body = fresh;
    const headEl = h('header.stage-head');
    const content = h('div.stack.lg');
    add(body, headEl, content);
    drawBar(null);
    const ctx = {
      body: content,
      set: (...kids) => mount(content, ...kids),
      head: ({ kicker, title, hint, lang }) => mount(headEl, kicker ? h('div.kicker', kicker) : null, h('h1', { tabindex: '-1', lang: lang || null }, title), hint ? h('p.hint', hint) : null),
      bar: drawBar,
      onLeave: (fn) => leave.push(fn),
      alive: () => my === token,
    };
    render(ctx);
    window.scrollTo(0, 0);
    const h1 = headEl.querySelector('h1');
    if (h1 && token > 1) h1.focus({ preventScroll: true });
  }

  function onKey(e) {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (document.querySelector('dialog[open]')) return;
    const t = e.target instanceof HTMLElement ? e.target : null;
    const typing = !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
    if (e.key === 'Escape') { if (typing) t.blur(); else if (opt.onclose) opt.onclose(); return; }
    if (typing) return;
    const onControl = !!t && (t.tagName === 'BUTTON' || t.tagName === 'A' || t.tagName === 'SUMMARY' || t.tagName === 'AUDIO');
    if (isEnter(e) && !onControl) {
      const p = barEl.querySelector('.btn.primary:not([disabled])');
      if (p) { e.preventDefault(); p.click(); }
    } else if (e.key === ' ' && !onControl) {
      const a = el.querySelector('[data-main-audio]');
      if (a) { e.preventDefault(); a.click(); }
    } else if (/^[1-4]$/.test(e.key)) {
      const group = [...el.querySelectorAll('.choices, .grades')].find((g) => g.querySelector('button:not([disabled])'));
      const b = group ? group.querySelectorAll('button')[Number(e.key) - 1] : null;
      if (b && !b.disabled) { e.preventDefault(); b.click(); }
    }
  }
  document.addEventListener('keydown', onKey);

  return {
    el,
    step,
    /** 上方的進度。parts 給數字就畫成一段一段，不給就畫成一條。 */
    progress(done, total, text = '') {
      mount(progress, total <= 12 ? segs(total, done, done) : progressBar(total ? done / total : 0, '這次練習的進度'));
      count.textContent = text;
    },
    /** 用整頁內容取代舞台（例如完成畫面） */
    replace(...kids) { runLeave(); stopAllAudio(); token++; mount(root, ...kids); window.scrollTo(0, 0); },
    destroy() { runLeave(); token++; document.removeEventListener('keydown', onKey); },
  };
}
