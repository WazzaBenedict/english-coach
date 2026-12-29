// 每一個頁面在各種螢幕寬度、淺色和深色下：沒有程式錯誤、沒有橫向捲動、有標題，而且通過無障礙檢查（axe，WCAG 2.1 AA）。
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { start, open, onboarded, sampleState, ROOT } from './helpers.mjs';
import { UNITS } from '../../content/course.js';
import { allWords } from '../../js/core/words.js';

let env;
before(async () => { env = await start(); });
after(async () => { await env.stop(); });

const rich = sampleState(allWords(), UNITS, 9);
const quiet = { seen: 4, installHint: 9e15, syncHint: 9e15 };
const last = UNITS.length;

// [網址, 要用的進度]。null 表示全新的使用者。
const PAGES = [
  ['', rich], ['', onboarded()], ['start', null],
  ['lesson', rich], ['lesson', onboarded()], ['lesson/mini', rich], ['lesson/redo/4', rich],
  ['course', rich], ['course/1', rich], ['course/3', rich], [`course/${last}`, rich],
  ['words', rich], ['words', onboarded()], ['review', rich], ['review', onboarded()], ['review/more', rich],
  ['wordlist', rich], ['wordlist/A2', rich], ['wordlist/MY', rich], ['wordlist/MY', onboarded()], ['packs', rich],
  ['practice', rich], ['listen', rich], ['dictation', rich], ['numbers', rich],
  ['talk', rich], ['talk/d1', rich], [`talk/${UNITS[last - 1].id}`, rich], ['sounds', rich],
  ['grammar', rich], ['grammar/g1', rich], ['grammar/g1/quiz', rich], ['read', rich], ['read/1', rich], [`read/${last}`, rich], ['sos', rich],
  ['ielts', rich], ['ielts/access', rich], ['ielts/speak', rich], ['ielts/write', rich],
  ['me', rich], ['stats', rich], ['stats', onboarded()], ['report', rich], ['report', onboarded()], ['plan', rich],
  ['settings', rich], ['settings/sync', rich], ['settings/data', rich],
  ['no-such-page', rich],
];

const ODD = String.raw`.{0,24}(undefined|\bnull\b|NaN|\[object ).{0,24}`;
const label = (route, state) => `#/${route}${state === rich ? '' : state ? '（剛開始）' : '（全新）'}`;

async function visit(route, state, opt) {
  const { page, context, errors } = await open(env.browser, env.url, Object.assign({ state, device: quiet, path: '#/' + route }, opt));
  await page.waitForSelector('#app h1');
  await page.waitForTimeout(60);
  return { page, context, errors };
}

for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1280, 800]]) {
  test(`每個頁面在 ${width}px 寬的螢幕上正常顯示`, { timeout: 300000 }, async () => {
    for (const [route, state] of PAGES) {
      const name = `${label(route, state)} @${width}`;
      const { page, context, errors } = await visit(route, state, { width, height });
      assert.deepEqual(errors, [], `${name} 有程式錯誤`);
      const info = await page.evaluate((re) => ({
        over: document.documentElement.scrollWidth - window.innerWidth,
        h1: [...document.querySelectorAll('#app h1')].filter((x) => x.offsetParent !== null).length,
        odd: (document.querySelector('#app').innerText.match(new RegExp(re)) || [null])[0],
        title: document.title,
        clipped: [...document.querySelectorAll('#app button, #app a.btn, #app .pill')].filter((b) => b.offsetParent !== null && b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent.trim().slice(0, 30)),
      }), ODD);
      assert.ok(info.over <= 0, `${name} 有橫向捲動 ${info.over}px`);
      assert.equal(info.h1, 1, `${name} 應該剛好有一個大標題`);
      assert.equal(info.odd, null, `${name} 印出奇怪的字`);
      assert.match(info.title, /English Coach/, `${name} 的分頁標題`);
      assert.deepEqual(info.clipped, [], `${name} 有文字被按鈕切掉`);
      await context.close();
    }
  });
}

for (const dark of [false, true]) {
  for (const width of [390, 1280]) {
    test(`無障礙檢查：${dark ? '深色' : '淺色'}，${width}px`, { timeout: 300000 }, async () => {
      const problems = [];
      for (const [route, state] of PAGES) {
        const { page, context } = await visit(route, state, { width, height: 844, dark, bypassCSP: true });
        await page.addScriptTag({ path: path.join(ROOT, 'node_modules/axe-core/axe.min.js') });
        // 等進場動畫結束再檢查，不然半透明的文字會被誤判成對比不足
        await page.waitForTimeout(320);
        const result = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } }));
        for (const v of result.violations) {
          problems.push(`${label(route, state)}：${v.id}（${v.impact}）${v.nodes.slice(0, 2).map((n) => n.target.join(' ') + ' ' + (n.failureSummary || '').split('\n').slice(1, 2).join(' ').trim().slice(0, 140)).join(' ｜ ')}`);
        }
        await context.close();
      }
      assert.deepEqual(problems, []);
    });
  }
}

test('小按鈕也夠大：可以點的東西至少 24px，主要按鈕至少 44px', async () => {
  const small = [];
  for (const [route, state] of [['', rich], ['lesson', rich], ['review', rich], ['course', rich], ['wordlist', rich], ['talk/d1', rich], ['settings', rich], ['stats', rich]]) {
    const { page, context } = await visit(route, state, { width: 390, height: 844 });
    const found = await page.evaluate(() => [...document.querySelectorAll('a[href], button, input, select, summary, [role="button"]')]
      .filter((el) => el.offsetParent !== null && !el.closest('.skip-link'))
      .map((el) => { const r = el.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), text: (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 24), inline: getComputedStyle(el).display === 'inline', main: el.matches('.btn.primary, .btn.lg, #nav a') }; })
      .filter((x) => (x.main ? x.h < 44 : !x.inline && (x.w < 24 || x.h < 24))));
    found.forEach((x) => small.push(`#/${route}：「${x.text}」${x.w}×${x.h}`));
    await context.close();
  }
  assert.deepEqual(small, []);
});

test('字體放到特大、螢幕最窄時，版面不會破', async () => {
  for (const route of ['', 'lesson', 'review', 'course', 'course/1', 'wordlist', 'stats', 'settings', 'talk/d1', 'grammar/g1/quiz', 'ielts/write']) {
    const { page, context, errors } = await visit(route, rich, { width: 320, height: 568, device: Object.assign({ scale: 2 }, quiet) });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(over <= 0, `#/${route} 特大字體時有橫向捲動 ${over}px`);
    assert.deepEqual(errors, []);
    await context.close();
  }
});
