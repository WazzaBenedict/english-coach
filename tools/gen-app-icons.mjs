// 從 icons/icon.svg 產生各種尺寸的 App 圖示（PNG）。改了圖示之後執行 npm run build:app-icons。
// 需要 Playwright 的 Chromium。產生的檔案要一起提交。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const svg = fs.readFileSync(path.join(root, 'icons/icon.svg'), 'utf8');
const inner = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const defs = (inner.match(/<defs>[\s\S]*?<\/defs>/) || [''])[0];
const glyph = inner.replace(defs, '').replace(/<rect width="512" height="512"[^>]*\/>/, '');

// 滿版：背景鋪滿整個方形，圖案縮小放中間。給會自己裁切形狀的系統用（Android 的自適應圖示、iOS）。
const fullBleed = (scale) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${defs}<rect width="512" height="512" fill="url(#g)"/><g transform="translate(256 256) scale(${scale}) translate(-256 -256)">${glyph}</g></svg>`;

const jobs = [
  ['icon-192.png', 192, svg],
  ['icon-512.png', 512, svg],
  ['icon-maskable-512.png', 512, fullBleed(0.72)],
  ['apple-touch-icon.png', 180, fullBleed(0.86)],
];

const preinstalled = '/opt/pw-browsers/chromium';
const executablePath = process.env.CHROMIUM_PATH || (fs.existsSync(preinstalled) ? preinstalled : undefined);
const browser = await chromium.launch(executablePath ? { executablePath } : {});
for (const [name, size, source] of jobs) {
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  await page.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${source}`);
  await page.screenshot({ path: path.join(root, 'icons', name), omitBackground: true });
  await page.close();
  console.log('已產生 icons/' + name);
}
await browser.close();
