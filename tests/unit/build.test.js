// 檢查產生出來的檔案和設定檔：離線清單、App 資訊檔、圖示、首頁用到的檔案。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { appFiles, buildSW } from '../../tools/gen-sw.mjs';
import { ICONS } from '../../js/ui/icons.js';
import { UNITS } from '../../content/course.js';
import { PACKS } from '../../content/packs.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const exists = (f) => fs.existsSync(path.join(root, f));

test('sw.js 是最新的（改了檔案要執行 npm run build:sw）', () => {
  assert.equal(read('sw.js'), buildSW());
});

test('離線清單包含首頁用到的每個檔案，而且檔案都存在', () => {
  const files = appFiles();
  for (const f of files) assert.ok(exists(f), f);
  const html = read('index.html');
  const refs = [...html.matchAll(/(?:href|src)="([^"#]+)"/g)].map((m) => m[1]).filter((u) => !/^https?:/.test(u));
  assert.ok(refs.length >= 8);
  for (const r of refs) assert.ok(files.includes(r), `index.html 用到 ${r}，但它不在離線清單裡`);
  for (const dev of ['package.json', 'README.md', 'sw.js']) assert.equal(files.includes(dev), false, dev);
  assert.equal(files.some((f) => /^(tests|tools|docs|node_modules)\//.test(f)), false);
});

// 第三版上線時的檔案（git ls-tree 5633203）。第三版的程式是一般 script，第四版是模組：
// 升級的那幾分鐘瀏覽器可能還留著舊檔案，同一個路徑新舊混用，整個 App 就打不開。
const V3_FILES = ['README.md', 'css/style.css', 'data/book2.js', 'data/dialogues.js', 'data/grammar.js', 'data/ielts.js', 'data/ipa-gb.js', 'data/plan.js',
  'data/sounds.js', 'data/units.js', 'data/words.js', 'docs/PLAN.md', 'icon.svg', 'index.html', 'js/core.js', 'js/home.js', 'js/lesson.js', 'js/sync.js', 'js/views.js', 'manifest.json', 'sw.js'];

test('新版的檔案不和第三版撞路徑，只有首頁和 App 資訊檔沿用舊路徑', () => {
  assert.deepEqual(appFiles().filter((f) => V3_FILES.includes(f)), ['index.html', 'manifest.json']);
});

test('每個模組匯入的檔案都存在，而且都在離線清單裡', () => {
  const files = new Set(appFiles());
  for (const f of files) {
    if (!f.endsWith('.js')) continue;
    for (const m of read(f).matchAll(/(?:from|import)\s+'(\.[^']+)'/g)) {
      const target = path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1]));
      assert.ok(files.has(target), `${f} 匯入了 ${m[1]}，但找不到 ${target}`);
    }
  }
});

test('樣式表用到的字型檔都存在', () => {
  for (const css of appFiles().filter((f) => f.endsWith('.css'))) {
    for (const m of read(css).matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
      if (m[1].startsWith('data:')) continue;
      assert.ok(exists(path.posix.normalize(path.posix.join(path.posix.dirname(css), m[1]))), `${css} 用到 ${m[1]}`);
    }
  }
});

test('App 資訊檔：名稱、起始網址和第三版相同，圖示都存在', () => {
  const m = JSON.parse(read('manifest.json'));
  assert.equal(m.start_url, './');
  assert.equal(m.scope, './');
  assert.equal(m.id, undefined, '不設 id，沿用第三版的身分，已安裝的 App 才會被當成同一個');
  assert.equal(m.display, 'standalone');
  assert.ok(m.name && m.short_name && m.theme_color && m.background_color);
  const sizes = m.icons.map((i) => `${i.sizes}/${i.purpose}`);
  for (const need of ['192x192/any', '512x512/any', '512x512/maskable']) assert.ok(sizes.includes(need), need);
  for (const i of m.icons) assert.ok(exists(i.src), i.src);
  for (const s of m.shortcuts) { assert.match(s.url, /^\.\/#\//); for (const i of s.icons) assert.ok(exists(i.src), i.src); }
  assert.ok(read('index.html').includes('href="manifest.json"'));
});

test('首頁有安全性設定：只執行自己的程式，只連到 GitHub', () => {
  const html = read('index.html');
  const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
  assert.match(csp, /default-src 'self'/);
  assert.match(csp, /script-src 'self'(;|$)/);
  assert.match(csp, /style-src 'self'(;|$)/);
  assert.match(csp, /object-src 'none'/);
  assert.equal(/unsafe-inline|unsafe-eval/.test(csp), false);
  const connect = csp.match(/connect-src ([^;]+)/)[1].split(' ');
  assert.deepEqual(connect.sort(), ["'self'", 'https://api.github.com', 'https://gist.githubusercontent.com']);
  assert.equal(/<script(?![^>]*\bsrc=)[^>]*>/.test(html), false, '不能有寫在頁面裡的程式');
  assert.equal(/\sstyle="/.test(html), false, '不能有寫在標籤上的樣式');
});

test('教材用到的圖示都有', () => {
  for (const u of UNITS) assert.ok(ICONS[u.icon], `單元 ${u.n} 的圖示 ${u.icon}`);
  for (const p of PACKS) assert.ok(ICONS[p.icon], `字包 ${p.id} 的圖示 ${p.icon}`);
});

test('程式裡用到的圖示都有', () => {
  const pats = [/\bicon\('([a-z0-9-]+)'/g, /\bicon: '([a-z0-9-]+)'/g, /\biconBtn\('([a-z0-9-]+)'/g, /\bempty\('([a-z0-9-]+)'/g, /\bname: '([a-z0-9-]+)', tone/g, /\btile\('[^']*', '([a-z0-9-]+)'/g];
  let count = 0;
  for (const f of appFiles().filter((x) => x.startsWith('js/') && x !== 'js/ui/icons.js')) {
    const text = read(f);
    for (const re of pats) for (const m of text.matchAll(re)) { count++; assert.ok(ICONS[m[1]], `${f} 用到圖示 ${m[1]}`); }
  }
  assert.ok(count > 80);
});
