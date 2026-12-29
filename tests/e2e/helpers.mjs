// 端對端測試的共用工具：啟動瀏覽器、假的語音朗讀、預先放好的學習進度。
import fs from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serve } from '../../tools/serve.mjs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** 啟動本機伺服器和瀏覽器 */
export async function start() {
  const { server, url, overrides, headers } = await serve(ROOT, 0);
  // 有指定瀏覽器就用指定的；這台機器預先裝好的 Chromium 也直接拿來用；都沒有就用 Playwright 自己下載的
  const preinstalled = '/opt/pw-browsers/chromium';
  const executablePath = process.env.CHROMIUM_PATH || (fs.existsSync(preinstalled) ? preinstalled : undefined);
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  return { url, browser, overrides, headers, stop: async () => { await browser.close(); server.close(); } };
}

/**
 * 無頭瀏覽器沒有語音引擎，所以換成一個會立刻「唸完」的假朗讀，並記下唸過的句子。
 * 把 window.__silentCancel 設成 true，被取消的聲音就不會通知結束（有些瀏覽器是這樣，iPhone 的 Safari 尤其常見）。
 */
export function fakeSpeech() {
  window.__spoken = [];
  const voices = [
    { name: 'Test UK Female', lang: 'en-GB', localService: true, default: true },
    { name: 'Test UK Male', lang: 'en-GB', localService: false, default: false },
    { name: 'Test US', lang: 'en-US', localService: true, default: false },
  ];
  let current = null;
  let timers = [];
  const synth = {
    getVoices: () => voices,
    addEventListener() {}, removeEventListener() {},
    cancel() {
      timers.forEach(clearTimeout); timers = [];
      const u = current; current = null;
      if (u && u.onerror && !window.__silentCancel) setTimeout(() => u.onerror({ error: 'interrupted' }), 0);
    },
    speak(u) {
      window.__spoken.push(u.text);
      current = u;
      timers.push(setTimeout(() => { if (u.onboundary) u.onboundary({ name: 'word', charIndex: 0 }); }, 5));
      timers.push(setTimeout(() => { if (current === u) current = null; if (u.onend) u.onend({}); }, 25));
    },
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = function (text) { this.text = text; this.rate = 1; this.pitch = 1; this.lang = ''; this.voice = null; };
}

/** 讓測試可以「過一天」：localStorage 的 __offsetDays 是往後移的天數 */
export function shiftDays() {
  const Real = Date;
  const offset = () => { try { return Number(localStorage.getItem('__offsetDays') || 0) * 86400000; } catch { return 0; } };
  window.Date = class extends Real {
    constructor(...args) { if (args.length) super(...args); else super(Real.now() + offset()); }
    static now() { return Real.now() + offset(); }
  };
}

/** 把等待時間縮到最短，測試才跑得快（朗讀的間隔、提示訊息的停留時間） */
export function fastTimers() {
  const real = window.setTimeout;
  window.setTimeout = (fn, ms, ...args) => real(fn, Math.min(ms || 0, 2), ...args);
}

/**
 * 在頁面裡執行：像學生一樣把目前這一堂課（或練習）做完。
 * 每一步都檢查畫面有沒有橫向捲動、有沒有印出 undefined 之類的字。
 * 作答有對有錯（由 seed 決定，可重現），這樣答對和答錯兩條路都會走到。
 * 回傳 { ok, why, seen: 經過的步驟名稱, problems: 發現的問題, actions }
 */
export async function playLesson({ seed = 1, maxActions = 1500, until = '.finish' } = {}) {
  let x = (seed >>> 0) || 1;
  const rand = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const seen = [];
  const problems = [];
  const note = (p) => { if (!problems.includes(p)) problems.push(p); };
  const ODD = new RegExp('.{0,24}(undefined|\\bnull\\b|NaN|\\[object ).{0,24}');
  let last = '';
  let idle = 0;
  let memo = { key: '', wrong: false, audio: false };
  for (let k = 0; k < maxActions; k++) {
    if ($(until)) return { ok: true, seen, problems, actions: k };
    const stage = $('.stage');
    if (!stage) { await sleep(5); if (++idle > 300) return { ok: false, why: '沒有出現練習畫面', seen, problems }; continue; }
    const kicker = ($('.stage-head .kicker') || {}).textContent || '';
    const title = ($('.stage-head h1') || {}).textContent || '';
    const where = `${kicker} / ${title}`;
    const name = kicker.split(' · ')[0];
    if (name && name !== last) { last = name; seen.push(name); }
    const over = document.documentElement.scrollWidth - window.innerWidth;
    if (over > 0) note(`橫向捲動 ${over}px：${where}`);
    const odd = stage.innerText.match(ODD);
    if (odd) note(`畫面印出奇怪的字：${where}：${odd[0]}`);
    const key = where + '|' + (($('.stage-body .prompt') || {}).textContent || '');
    if (key !== memo.key) memo = { key, wrong: rand() < 0.3, audio: false };

    const primary = $('.stage-bar .btn.primary');
    const canGo = !!primary && !primary.disabled;
    const grades = $$('.stage-bar .grades button');
    const input = $('.stage-body input[type="text"]:not([readonly])');
    const audio = $('.stage-body [data-main-audio]');
    const groups = $$('.stage-body .choices').filter((g) => g.querySelector('button:not([disabled])'));
    const slots = $('.stage-body .slots');
    const pool = $$('.stage-body .tiles .tile');
    const second = $$('.stage-bar .acts .btn:not(.primary)');
    let did = '';
    if (grades.length) {
      const r = rand();
      grades[r < 0.15 ? 0 : r < 0.3 ? 1 : r < 0.85 ? 2 : 3].click();
      did = 'grade';
    } else if (input) {
      const target = window.__spoken[window.__spoken.length - 1] || '';
      input.value = memo.wrong ? target.split(' ').slice(1).join(' ').replace(/s\b/, '') : target;
      if (rand() < 0.5 && canGo) primary.click(); else input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      did = 'type';
    } else if (slots && pool.length) {
      const prompt = ($('.stage-body .prompt') || {}).textContent;
      const target = ((window.__lines || {})[prompt] || '').split(/\s+/).map((w) => w.replace(/[.,!?]+$/, ''));
      const want = target[$$('.tile', slots).length];
      const right = pool.find((t) => t.textContent === want);
      (memo.wrong || !right ? pool[Math.floor(rand() * pool.length)] : right).click();
      did = 'tile';
    } else if (pool.length && pool[0].hasAttribute('aria-pressed') && !canGo) {
      const cur = pool.findIndex((t) => t.getAttribute('aria-pressed') === 'true');
      pool[(cur + 1) % pool.length].click();
      did = 'swap';
    } else if (audio && !memo.audio && (!canGo || rand() < 0.3)) {
      memo.audio = true;
      audio.click();
      did = 'play';
    } else if (groups.length) {
      const b = $$('button:not([disabled])', groups[0]);
      b[Math.floor(rand() * b.length)].click();
      did = 'choose';
    } else if (canGo) {
      if (second.length && rand() < 0.25) second[Math.floor(rand() * second.length)].click(); else primary.click();
      did = 'next';
    } else if (idle > 40 && $('.stage-body .bubble .acts button')) {
      $('.stage-body .bubble .acts button').click();
      did = 'play-one';
    }
    idle = did ? 0 : idle + 1;
    if (idle > 500) return { ok: false, why: `卡住了：${where}`, seen, problems };
    await sleep(did ? 1 : 4);
  }
  return { ok: false, why: '動作次數超過上限', seen, problems };
}

/**
 * 開一個新分頁。opt: { state 預先放進 localStorage 的進度, device 裝置偏好, width, height, dark, sync }
 * 回傳 { page, context, errors }，errors 會收集頁面上的錯誤。
 */
export async function open(browser, url, opt = {}) {
  const context = await browser.newContext({
    viewport: { width: opt.width || 390, height: opt.height || 844 },
    deviceScaleFactor: opt.scale || 1,
    colorScheme: opt.dark ? 'dark' : 'light',
    hasTouch: !!opt.touch,
    bypassCSP: !!opt.bypassCSP,
    acceptDownloads: true,
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  await context.addInitScript(fakeSpeech);
  if (opt.days) await context.addInitScript(shiftDays);
  if (opt.fast) await context.addInitScript(fastTimers);
  if (opt.lines) await context.addInitScript((lines) => { window.__lines = lines; }, opt.lines);
  await context.addInitScript(({ state, device, sync }) => {
    if (sessionStorage.getItem('__seeded')) return;
    sessionStorage.setItem('__seeded', '1');
    if (state) localStorage.setItem('english-coach-v1', JSON.stringify(state));
    if (device) localStorage.setItem('english-coach-device', JSON.stringify(device));
    if (sync) localStorage.setItem('english-coach-sync', JSON.stringify(sync));
  }, { state: opt.state || null, device: opt.device || null, sync: opt.sync || null });
  const page = await context.newPage();
  // E2E_CPU=4 會把頁面的執行速度放慢 4 倍，用來找出「測試動作太快、畫面還沒跟上」的問題（GitHub 上的機器比較慢）
  const slow = Number(process.env.E2E_CPU) || 0;
  if (slow > 1) await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: slow });
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  // 重新整理或換頁時，還沒下載完的檔案會被瀏覽器取消（ERR_ABORTED），那不是錯誤；其他的下載失敗才算
  page.on('requestfailed', (r) => { const why = (r.failure() || {}).errorText || ''; if (why !== 'net::ERR_ABORTED') errors.push(`requestfailed: ${r.url()} ${why}`); });
  if (opt.path !== null) await page.goto(url + (opt.path || ''));
  return { page, context, errors };
}

/**
 * 換到另一頁（改網址 # 後面的路徑），等路由把新的頁面畫完才回來。
 * 不用固定的等待時間：機器比較慢的時候（例如 GitHub 上的檢查）固定時間會不夠。
 */
export const goto = (page, route) => page.evaluate((r) => new Promise((resolve) => {
  const target = '#/' + r;
  if (location.hash === target) { resolve(); return; }
  // App 的路由比這裡早登記，所以輪到這裡的時候新的頁面已經畫好了
  window.addEventListener('hashchange', () => setTimeout(resolve, 0), { once: true });
  location.hash = target;
}), route);

/** 做一個會換頁的動作（按按鈕或連結），等路由把新的頁面畫完才回來 */
export async function nav(page, action) {
  const done = page.evaluate(() => new Promise((resolve) => { window.addEventListener('hashchange', () => setTimeout(resolve, 0), { once: true }); }));
  await action();
  await done;
}

/** 已經做完開始設定的進度 */
export const onboarded = (extra = {}) => Object.assign({ v: 4, settings: { onboarded: true, daily: 60, accent: 'GB', rate: 0.8, pitch: 0.9, voice: '', newPerDay: 10, showZh: true, marks: true } }, extra);

const dayNumber = (d = new Date()) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
const dayString = (n) => new Date(n * 86400000).toISOString().slice(0, 10);

/**
 * 一份「上到一半」的進度：上完 lessons 堂課、練習了兩個多星期、有要複習的卡片和答錯的題目。
 * 用來檢查有資料時的畫面。words 是 allWords() 的結果，units 是 UNITS。
 */
export function sampleState(words, units, lessons = 9) {
  const today = dayNumber();
  const log = {};
  for (let i = 0; i < 17; i++) {
    if (i === 5 || i === 11 || i === 12) continue;
    log[dayString(today - i)] = { done: i === 0 ? {} : { lesson: true }, reviews: i === 0 ? 0 : 8 + ((i * 7) % 15), newCount: 4, sec: i === 0 ? 0 : 600 + ((i * 211) % 1500) };
  }
  const cards = {};
  words.filter((w) => w.lesson && w.lesson <= lessons).forEach((w, i) => {
    const ivl = [1, 3, 8, 20, 25, 50][i % 6];
    cards[w.id] = { ivl, ease: 2.5 - (i % 4) * 0.2, reps: 1 + (i % 5), due: i % 5 === 0 ? today : today + 1 + (i % 9), t: 1000 + i };
    if (i % 7 === 0) cards[w.id].lapses = 1 + (i % 3);
  });
  for (let n = 1; n <= lessons; n++) {
    const u = units[Math.floor((n - 1) / 4)];
    u.lines.forEach((l, i) => { if (l[0] === 'B' && (i * 5) % 12 < n) cards[`c:${u.id}:${i}`] = { ivl: 3, ease: 2.5, reps: 2, due: i % 4 === 0 ? today : today + 2, t: 2000 + i }; });
  }
  const u1 = units[0].id;
  const u2 = units[1].id;
  return onboarded({
    start: dayString(today - 20),
    lessonN: lessons,
    lessonDate: dayString(today - 1),
    log, cards,
    grammar: { g1: 3, g2: 2 },
    dialogs: { [u1]: true, [u2]: true },
    cando: { [u1]: 3, [u2]: 2 },
    pairs: { 'sip|ship': { n: 8, ok: 3, t: 1 }, 'thin|tin': { n: 6, ok: 3, t: 1 }, 'fan|van': { n: 5, ok: 4, t: 1 }, 'ship|sheep': { n: 4, ok: 4, t: 1 } },
    answers: {
      'g:g1:0': { n: 3, bad: 2, run: 0, t: 10 }, 'g:g1:2': { n: 3, bad: 0, run: 3, t: 11 }, 'g:g2:1': { n: 2, bad: 1, run: 1, t: 12 },
      [`b:${u1}:1`]: { n: 2, bad: 1, run: 0, t: 5 }, [`d:${u1}:3`]: { n: 3, bad: 2, run: 0, t: 6 }, [`s:${u2}:1`]: { n: 4, bad: 1, run: 2, t: 7 },
      [`d:${u2}:2`]: { n: 1, bad: 1, run: 0, t: 8 }, 'n:teen': { n: 6, bad: 4, run: 0, t: 9 }, 'n:price': { n: 5, bad: 1, run: 2, t: 9 },
      'x:endings': { n: 24, bad: 9, run: 0, t: 9 },
    },
    misses: { works: 4, "i'm": 3, lives: 2, the: 2, wanted: 1 },
    steps: { dialog: { n: 9, skip: 0, sec: 1800 }, shadow: { n: 6, skip: 3, sec: 1500 }, dict: { n: 8, skip: 1, sec: 900 }, build: { n: 9, skip: 0, sec: 1100 } },
    custom: [{ word: 'deadline', zh: '截止日', ex: 'The deadline is Friday.', t: 5 }],
  });
}

/**
 * 假的 GitHub Gist 服務，用 context.route('https://api.github.com/**', gh.handler) 接上。
 * gists 是「代號 -> { 檔名: 內容 }」，測試可以直接放資料進去或讀出來；calls 記下每一次呼叫。
 */
export function fakeGitHub() {
  const gists = new Map();
  const calls = [];
  let n = 0;
  const json = (route, status, body) => route.fulfill({ status, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });
  const handler = async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    calls.push(`${req.method()} ${url.pathname}`);
    if (req.headers().authorization !== 'Bearer good-token') return json(route, 401, { message: 'Bad credentials' });
    const view = (id) => ({ id, files: Object.fromEntries(Object.entries(gists.get(id)).map(([name, content]) => [name, { filename: name, content, truncated: false }])) });
    if (url.pathname === '/gists' && req.method() === 'GET') return json(route, 200, [...gists.keys()].map(view));
    if (url.pathname === '/gists' && req.method() === 'POST') {
      const body = JSON.parse(req.postData());
      assert.equal(body.public, false, '同步檔一定是私人的');
      const id = 'gist' + (++n);
      gists.set(id, Object.fromEntries(Object.entries(body.files).map(([k, v]) => [k, v.content])));
      return json(route, 201, view(id));
    }
    const m = url.pathname.match(/^\/gists\/(\w+)$/);
    if (m && gists.has(m[1])) {
      if (req.method() === 'PATCH') { const body = JSON.parse(req.postData()); for (const [k, v] of Object.entries(body.files)) gists.get(m[1])[k] = v.content; }
      return json(route, 200, view(m[1]));
    }
    return json(route, 404, { message: 'Not Found' });
  };
  return { gists, calls, handler };
}
