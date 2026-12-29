// 底部面板與確認對話框（用瀏覽器內建的 <dialog>，自動處理焦點和 Esc 鍵）、提示訊息、查單字面板。
import { h, add, mount, $ } from './dom.js';
import { btn, iconBtn, pill, enText, sayPair } from './components.js';
import { on, dayNum } from '../core/util.js';
import { S, save } from '../core/store.js';
import { lookup, allWords } from '../core/words.js';
import { cardStatus, gradeCard } from '../core/srs.js';
import { TTS } from '../core/speech.js';

let seq = 0;

/**
 * 開一個面板。opt: { title, body 節點或陣列, actions 按鈕陣列, onclose() }
 * 回傳 { el, body, close() }。
 */
export function openSheet(opt) {
  const id = 'sheet-title-' + (++seq);
  const body = h('div.sheet-body', opt.body);
  const dlg = h('dialog.sheet', { 'aria-labelledby': id },
    h('div.sheet-head', h('h2', { id }, opt.title), iconBtn('x', '關閉', { onclick: () => dlg.close() })),
    body,
    opt.actions && opt.actions.length ? h('div.sheet-acts', opt.actions) : null);
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { dlg.remove(); if (opt.onclose) opt.onclose(); });
  add(document.body, dlg);
  dlg.showModal();
  return { el: dlg, body, close: () => { if (dlg.open) dlg.close(); } };
}

/** 確認對話框。回傳 Promise<boolean>。opt: { title, text, ok, cancel, danger } */
export function confirmSheet(opt) {
  return new Promise((resolve) => {
    let answer = false;
    const sheet = openSheet({
      title: opt.title,
      body: h('p', opt.text),
      actions: [
        btn(opt.cancel || '取消', { onclick: () => sheet.close() }),
        btn(opt.ok || '確定', { kind: opt.danger ? 'danger' : 'primary', onclick: () => { answer = true; sheet.close(); } }),
      ],
      onclose: () => resolve(answer),
    });
  });
}

/** 關掉所有開著的面板（換頁時用） */
export function closeSheets() { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); }

// ---------- 提示訊息 ----------
let toastTimer = null;

/** 顯示一則提示。opt: { action: { label, onclick }, ms 顯示多久（0 表示不自動消失） } */
export function toast(msg, opt = {}) {
  const el = $('#toast');
  if (!el) return;
  mount(el, h('span', msg), opt.action ? h('button', { type: 'button', onclick: () => { el.classList.remove('show'); opt.action.onclick(); } }, opt.action.label) : null);
  el.classList.add('show');
  clearTimeout(toastTimer);
  const ms = opt.ms ?? (opt.action ? 8000 : 2600);
  if (ms) toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

on('toast', (msg) => toast(msg));

// ---------- 查單字 ----------
// 頭尾的標點去掉。字母用 \p{L} 判斷，café 這種有重音符號的字才不會被切成 caf。
const clean = (token) => token.replace(/[’‘]/g, "'").replace(/^[^\p{L}]+|[^\p{L}']+$/gu, '').replace(/^'+|'+$/g, '');

/** 把單字加入自訂單字（會排進每日複習） */
export function addCustomWord(word, zh, ex = '') {
  const w = word.trim();
  if (!w || !zh.trim()) return false;
  if (allWords().some((x) => x.word.toLowerCase() === w.toLowerCase())) { toast('這個字已經在單字表裡了'); return false; }
  S.custom.push({ word: w, zh: zh.trim(), ex: ex.trim(), t: Date.now() });
  delete S.removed[w.toLowerCase()];
  save();
  toast(`已加入 ${w}`);
  return true;
}

/** 顯示一個字的音標、意思和例句。token 可以是句子裡點到的字，也可以是單字物件。 */
export function openWord(target) {
  const raw = typeof target === 'string' ? clean(target) : target.word;
  if (!raw) return;
  const w = typeof target === 'string' ? lookup(raw) : target;
  const shown = w ? w.word : raw;
  const body = [];
  const head = h('div.row.between.nowrap',
    h('div', h('div.flash-word', { lang: 'en' }, shown), w && w.ipa ? h('span.ipa', w.ipa) : null, w && w.pos ? h('span.muted', ' ', w.pos) : null),
    h('div.row.nowrap', sayPair(shown)));
  body.push(head);

  let actions = [];
  let sheet = null;
  if (w) {
    if (w.word.toLowerCase() !== raw.toLowerCase()) body.push(h('p.small.muted', `「${raw}」是 ${w.word} 的變化形。`));
    body.push(h('p.mean', w.zh));
    if (w.ex) {
      const ex = enText(w.ex, { tap: false });
      body.push(h('div.sent', h('div.grow', ex, w.exZh ? h('div.zh', w.exZh) : null), h('div.acts', sayPair(ex))));
    }
    if (w.gloss) {
      body.push(h('p.small.muted', '這個字不在課程單字裡。想記住它，可以加入自訂單字。'));
      actions = [btn('加入自訂單字', { icon: 'bookmark-plus', kind: 'tonal', onclick: () => { if (addCustomWord(w.word, w.zh)) sheet.close(); } })];
    } else {
      const st = cardStatus(w.id);
      const c = S.cards[w.id];
      body.push(h('div.row', pill(st.key === 'new' ? '還沒學' : st.label, st.key === 'mature' ? 'ok' : st.key === 'due' ? 'accent' : ''),
        c ? h('span.small.muted', c.due <= dayNum() ? '今天要複習' : `下次複習：${c.due - dayNum()} 天後`) : null));
      if (!c) actions = [btn('加入複習', { icon: 'bookmark-plus', kind: 'tonal', onclick: () => { gradeCard(w.id, 1); toast(`已加入 ${w.word}，明天開始複習`); sheet.close(); } })];
    }
  } else {
    const zh = h('input', { type: 'text', placeholder: '中文意思', autocomplete: 'off', 'aria-label': '中文意思' });
    body.push(h('p.muted', '內建的小字典沒有這個字。查到意思後可以自己加進單字表。'), zh);
    actions = [btn('加入自訂單字', { icon: 'bookmark-plus', kind: 'tonal', onclick: () => { if (!zh.value.trim()) { zh.focus(); toast('請先填中文意思'); return; } if (addCustomWord(raw.toLowerCase(), zh.value)) sheet.close(); } })];
  }
  sheet = openSheet({ title: '單字', body, actions, onclose: () => TTS.stop() });
  TTS.speak(shown);
}

// 句子裡的每個字都能點來查
document.addEventListener('click', (e) => {
  const t = e.target instanceof Element ? e.target.closest('.en.tap .w') : null;
  if (!t) return;
  const text = t.textContent || '';
  if (!/\p{L}/u.test(text)) return;
  openWord(text);
});
