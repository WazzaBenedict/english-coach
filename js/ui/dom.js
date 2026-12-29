// 產生畫面元素的小工具。畫面一律用 h() 建立，文字會自動當成純文字處理，不會被當成 HTML。
import { ICONS } from './icons.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const PROPS = new Set(['hidden', 'disabled', 'checked', 'selected', 'open', 'required', 'readOnly', 'value', 'multiple', 'indeterminate']);

function append(el, kids) {
  for (const k of kids) {
    if (k === null || k === undefined || k === false || k === true) continue;
    if (Array.isArray(k)) append(el, k);
    else el.append(k instanceof Node ? k : document.createTextNode(String(k)));
  }
}

/**
 * 建立元素。
 * h('button.btn.primary', { onclick: fn, disabled: true }, '開始')
 * 第一個參數是「標籤.類別.類別#代號」；props 裡 on 開頭的是事件，dataset 和 style 給物件。
 */
export function h(spec, props, ...kids) {
  const [tagAndClass, id] = spec.split('#');
  const [tag, ...classes] = tagAndClass.split('.');
  const el = document.createElement(tag || 'div');
  if (id) el.id = id;
  if (classes.length) el.className = classes.join(' ');
  if (props instanceof Node || typeof props === 'string' || typeof props === 'number' || Array.isArray(props)) { kids.unshift(props); props = null; }
  for (const [k, v] of Object.entries(props || {})) {
    if (v === null || v === undefined || v === false) { if (PROPS.has(k)) el[k] = false; continue; }
    if (k === 'class') { if (v) el.className = (el.className + ' ' + v).trim(); }
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k === 'style') Object.assign(el.style, v);
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (PROPS.has(k)) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  append(el, kids);
  return el;
}

/**
 * 把東西加到元素裡。和內建的 el.append() 不同：null、false 會略過（內建的會印出「null」），陣列會攤平。
 * 畫面的程式一律用這個，不直接呼叫 el.append()。
 */
export function add(el, ...kids) {
  append(el, kids);
  return el;
}

export function frag(...kids) {
  const f = document.createDocumentFragment();
  append(f, kids);
  return f;
}

/** 把元素的內容換成新的 */
export function mount(el, ...kids) {
  el.replaceChildren();
  append(el, kids);
  return el;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

/** 線條圖示（Lucide）。裝飾用，所以對螢幕閱讀器隱藏；按鈕要另外給文字或 aria-label。 */
export function icon(name, cls = '') {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', ('icon ' + cls).trim());
  for (const [tag, attrs] of ICONS[name] || ICONS['circle-help']) {
    const shape = document.createElementNS(SVG_NS, tag);
    for (const k in attrs) shape.setAttribute(k, attrs[k]);
    svg.append(shape);
  }
  return svg;
}

/** 建立 SVG 元素（圖表、嘴型示意圖用） */
export function s(tag, attrs = {}, ...kids) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== null && v !== undefined && v !== false) el.setAttribute(k, v);
  append(el, kids);
  return el;
}

/**
 * 這次按鍵是不是「按 Enter 送出」。
 * 用注音、倉頡這類輸入法選字時也會按 Enter，那是在確認選字，不是要送出，要排除。
 */
export const isEnter = (e) => e.key === 'Enter' && !e.isComposing && e.keyCode !== 229;
