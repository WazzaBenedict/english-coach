// 檢查設計變數裡的文字色與底色，對比要達到 WCAG AA（一般文字 4.5:1）。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const css = fs.readFileSync(new URL('../../css/tokens.css', import.meta.url), 'utf8');

function block(selector) {
  const at = css.indexOf(selector + ' {');
  assert.ok(at >= 0, `找不到 ${selector}`);
  const body = css.slice(css.indexOf('{', at) + 1, css.indexOf('}', at));
  const vars = {};
  for (const m of body.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) vars[m[1]] = m[2];
  return vars;
}

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// [文字, 底色]
const PAIRS = [
  ['ink', 'bg'], ['ink', 'surface'], ['ink', 'surface-2'], ['ink', 'surface-3'],
  ['ink-2', 'bg'], ['ink-2', 'surface'], ['ink-2', 'surface-2'],
  ['ink-3', 'bg'], ['ink-3', 'surface'], ['ink-3', 'surface-2'],
  ['on-brand', 'brand'], ['brand', 'surface'], ['brand', 'bg'], ['brand-ink', 'brand-soft'], ['ink', 'brand-soft'],
  ['accent-ink', 'accent-soft'], ['ink', 'accent-soft'],
  ['ok-ink', 'ok-soft'], ['ok', 'surface'], ['bad-ink', 'bad-soft'], ['bad', 'surface'],
  ['hl-ink', 'hl'],
];

for (const [name, selector] of [['淺色', ':root'], ['深色', ':root[data-theme="dark"]']]) {
  test(`${name}主題的文字對比達到 4.5:1`, () => {
    const v = block(selector);
    for (const [fg, bg] of PAIRS) {
      assert.ok(v[fg] && v[bg], `${name}缺少變數 ${fg} 或 ${bg}`);
      const c = contrast(v[fg], v[bg]);
      assert.ok(c >= 4.5, `${name}：${fg} ${v[fg]} 在 ${bg} ${v[bg]} 上的對比只有 ${c.toFixed(2)}`);
    }
    for (const k of ['hero-a', 'hero-b']) assert.ok(contrast('#ffffff', v[k]) >= 4.5, `${name}：白字在 ${k} 上的對比不夠`);
    // 介面元件（邊框、圖示）要 3:1
    for (const bg of ['surface', 'bg', 'surface-2']) assert.ok(contrast(v['line-strong'], v[bg]) >= 3, `${name}：輸入框和選項的邊框在 ${bg} 上太淡`);
    assert.ok(contrast(v.end, v.surface) >= 3, `${name}：字尾底線太淡`);
  });
}

test('兩個主題的變數名稱一致', () => {
  const light = Object.keys(block(':root'));
  const dark = Object.keys(block(':root[data-theme="dark"]'));
  for (const k of dark) assert.ok(light.includes(k), `淺色主題少了 ${k}`);
  for (const k of light) assert.ok(dark.includes(k), `深色主題少了 ${k}`);
});
