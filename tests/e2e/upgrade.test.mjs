// 從第三版升級：瀏覽器裡還留著舊版的離線程式和舊檔案時，換成新版會發生什麼事。
// 這裡用一個很小的「假舊版」重現舊版的做法：先連網路的離線程式、快取叫 english-coach-v5、進度是舊格式。
// 伺服器用 max-age=600 模擬正式網站（瀏覽器會把檔案留 10 分鐘，這段時間內不會再問伺服器）。
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { start, fakeSpeech } from './helpers.mjs';

let env;
before(async () => { env = await start(); });
after(async () => { await env.stop(); });

const VERSION = fs.readFileSync(new URL('../../sw.js', import.meta.url), 'utf8').match(/const VERSION = '([0-9a-f]{12})'/)[1];

const OLD_HTML = '<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><title>舊版</title><main id="app"><div class="card"><h1 id="old">第三版</h1></div></main><script src="old.js"></script></html>';
const OLD_SW = `
const CACHE = 'english-coach-v5';
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', 'index.html', 'old.js'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return res; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
});`;

const today = new Date().toISOString().slice(0, 10);
/** 第三版格式的進度（沒有版本號、卡片用美式拼字、上完 30 課） */
const OLD_STATE = {
  start: '2026-11-11',
  settings: { rate: 0.7, pitch: 0.9, accent: 'GB', voice: '', newPerDay: 10, showZh: true, marks: true, onboarded: true, daily: 60 },
  cards: { practice: { ivl: 5, ease: 2.5, reps: 3, due: 1, t: 5 }, name: { ivl: 2, ease: 2.5, reps: 2, due: 99999, t: 6 } },
  custom: [{ word: 'deadline', zh: '截止日', ex: '', t: 3 }],
  log: { [today]: { done: { lesson: true }, reviews: 4, newCount: 2, sec: 600 } },
  grammar: { g1: 3 }, dialogs: { d1: true }, essays: { 0: 'my essay' }, cando: { d1: 3 }, pairs: {},
  lessonN: 30, lessonDate: today, lessonStep: null, updatedAt: 1000,
};

/** 一直試到條件成立。換頁的瞬間 evaluate 會失敗，當成還沒成立。 */
async function until(page, fn, what, ms = 30000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await page.evaluate(fn).catch(() => false)) return;
    await page.waitForTimeout(100);
  }
  assert.fail(`等不到：${what}`);
}

/**
 * 先當一個舊版使用者：開過舊版、有舊格式的進度、舊的離線程式在控制頁面。
 * 回傳的時候伺服器已經換成新版。extra 是舊版時期伺服器上的其他檔案（會留在瀏覽器快取裡）。
 */
async function oldUser({ maxAge, extra = {} }) {
  env.overrides.clear();
  env.headers['Cache-Control'] = maxAge ? `max-age=${maxAge}` : 'no-cache';
  env.overrides.set('/index.html', OLD_HTML);
  env.overrides.set('/old.js', `navigator.serviceWorker.register('sw.js'); ${Object.keys(extra).map((k) => `fetch(${JSON.stringify(k.slice(1))});`).join(' ')}`);
  env.overrides.set('/sw.js', OLD_SW);
  for (const [file, text] of Object.entries(extra)) env.overrides.set(file, text);
  const context = await env.browser.newContext({ viewport: { width: 390, height: 844 } });
  await context.addInitScript(fakeSpeech);
  const page = await context.newPage();
  const errors = [];
  const count = { navs: 0 };
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('framenavigated', (f) => { if (f === page.mainFrame()) count.navs++; });
  await page.goto(env.url);
  // 本機是 http，要有 dev-sw 這個開關新版的頁面才會啟用離線功能；正式網址是 https，不需要
  await page.evaluate((s) => { localStorage.setItem('english-coach-v1', JSON.stringify(s)); localStorage.setItem('english-coach-dev-sw', '1'); }, OLD_STATE);
  await until(page, () => !!navigator.serviceWorker.controller, '舊的離線程式接管頁面');
  await page.goto(env.url);
  await page.waitForSelector('#old');
  assert.deepEqual(await page.evaluate(() => caches.keys()), ['english-coach-v5']);
  env.overrides.clear();   // 伺服器換成新版
  return { context, page, errors, count };
}

/** 換版完成後一定要成立的事：新版畫面、新的離線程式、舊快取清掉、進度還在而且有備份 */
async function checkUpgraded(page) {
  await until(page, () => !!document.querySelector('#app > .view .hero'), '新版的首頁');
  await until(page, async () => { const k = await caches.keys(); return k.length === 1 && !/-v\d+$/.test(k[0]); }, '舊快取清掉');
  assert.deepEqual(await page.evaluate(() => caches.keys()), [`english-coach-${VERSION}`]);
  const answer = await page.evaluate(() => new Promise((resolve) => {
    const ch = new MessageChannel();
    const timer = setTimeout(() => resolve('沒有回答'), 5000);
    ch.port1.onmessage = (e) => { clearTimeout(timer); resolve(e.data); };
    navigator.serviceWorker.controller.postMessage({ type: 'version' }, [ch.port2]);
  }));
  assert.equal(answer, VERSION, '控制頁面的是新版的離線程式');
  assert.match(await page.locator('.hero').innerText(), /單元 8/, '接著上第 31 課');
  assert.equal(await page.evaluate(() => localStorage.getItem('english-coach-backup')), JSON.stringify(OLD_STATE), '升級前的進度原封不動留了一份');
  await page.getByRole('checkbox').first().check();   // 有變動才會存檔
  const s = await page.evaluate(() => JSON.parse(localStorage.getItem('english-coach-v1')));
  assert.equal(s.v, 4);
  assert.equal(s.lessonN, 30);
  assert.ok(s.cards.practise && !s.cards.practice, '卡片改成英式拼字');
  assert.equal(s.custom[0].word, 'deadline');
  assert.equal(s.essays[0], 'my essay');
  assert.equal(s.settings.rate, 0.7);
}

const cleanup = async (context) => {
  env.overrides.clear();
  env.headers['Cache-Control'] = 'no-cache';
  await context.close();
};

test('已經是新版的畫面：新的離線程式安靜接手，不重新載入也不跳提示', { timeout: 90000 }, async () => {
  const { context, page, errors, count } = await oldUser({ maxAge: 0 });
  try {
    await page.reload();
    await page.waitForSelector('.hero');
    count.navs = 0;
    await checkUpgraded(page);
    await page.waitForTimeout(1500);
    assert.equal(count.navs, 0, '畫面已經是新版，不需要重新載入');
    assert.equal(await page.locator('#toast.show').count(), 0, '不跳「有新版本」');
    assert.deepEqual(errors, []);
    // 斷網也能用
    await context.setOffline(true);
    await page.reload();
    await page.waitForSelector('.hero');
  } finally { await cleanup(context); }
});

test('瀏覽器還留著舊版的首頁：新的離線程式接手後，自動換成新版', { timeout: 90000 }, async () => {
  const { context, page, count } = await oldUser({ maxAge: 600 });
  try {
    count.navs = 0;
    await page.goto(env.url + '#/words');   // 舊版的網址帶著 #，照樣要能換過去
    await page.waitForSelector('#old');     // 10 分鐘內再開：瀏覽器給的還是舊的首頁
    await checkUpgraded(page);
    assert.equal(count.navs, 2, '開啟一次，加上離線程式幫忙重新載入一次');
    await page.waitForTimeout(1500);
    assert.equal(count.navs, 2, '之後不會再重新載入');
  } finally { await cleanup(context); }
});

test('新版的首頁配到瀏覽器留著的舊檔案：先顯示說明，新的離線程式接手後自動好', { timeout: 90000 }, async () => {
  const { context, page, count } = await oldUser({ maxAge: 600, extra: { '/js/main.js': "throw new Error('這是舊檔案');" } });
  try {
    count.navs = 0;
    await page.reload();   // 重新整理：首頁是新的，但 js/main.js 還是瀏覽器留著的舊檔案
    await page.waitForSelector('#app > .card');
    assert.match(await page.locator('#app > .card').innerText(), /App 沒有順利開啟[\s\S]*學習進度都還在/);
    assert.equal(await page.getByRole('button', { name: '重新載入' }).count(), 1);
    await checkUpgraded(page);
    assert.equal(count.navs, 2, '重新整理一次，加上自動重新載入一次');
    await page.waitForTimeout(1500);
    assert.equal(count.navs, 2, '之後不會再重新載入');
  } finally { await cleanup(context); }
});

test('開不起來而且沒有離線程式可以接手：顯示說明和重新載入的按鈕，不會自己一直重新載入', { timeout: 60000 }, async () => {
  env.overrides.clear();
  env.headers['Cache-Control'] = 'no-cache';
  env.overrides.set('/js/main.js', "throw new Error('壞掉的檔案');");
  const context = await env.browser.newContext({ viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    let navs = 0;
    page.on('framenavigated', (f) => { if (f === page.mainFrame()) navs++; });
    await page.goto(env.url);
    await page.waitForSelector('#app > .card');
    assert.match(await page.locator('#app > .card h1').innerText(), /App 沒有順利開啟/);
    await page.waitForTimeout(1500);
    assert.equal(navs, 1, '不會自己重新載入');
    env.overrides.clear();   // 問題排除之後按「重新載入」
    await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: '重新載入' }).click()]);
    await page.waitForSelector('#app > .view');
  } finally { await cleanup(context); }
});
