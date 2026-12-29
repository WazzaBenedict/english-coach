// 模擬一個學生每天上一堂課，從第一課上到全部課程結束再多上幾堂複習課。
// 每一步都檢查：沒有程式錯誤、畫面沒有橫向捲動、沒有印出 undefined。最後檢查進度紀錄正確。
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { start, open, onboarded, playLesson } from './helpers.mjs';
import { UNITS, PER_UNIT } from '../../data/course.js';
import { TOTAL_LESSONS, STEP_INFO } from '../../js/core/course.js';
import { allWords } from '../../js/core/words.js';
import { resolveAnswer } from '../../js/core/answers.js';

let env;
before(async () => { env = await start(); });
after(async () => { await env.stop(); });

const lines = {};
for (const u of UNITS) for (const l of u.lines) lines[l[2]] = l[1];
const getState = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('english-coach-v1')));
const EXTRA = 6;   // 全部上完後再上幾堂複習課
const ODD = String.raw`.{0,24}(undefined|\bnull\b|NaN|\[object ).{0,24}`;

test(`從第 1 課上到第 ${TOTAL_LESSONS + EXTRA} 課，每天一課`, { timeout: 900000 }, async () => {
  const { page, errors, context } = await open(env.browser, env.url, {
    state: onboarded(), device: { seen: 4, installHint: 9e15, syncHint: 9e15 }, days: true, fast: true, lines, width: 360, height: 740,
  });
  const seen = new Set();
  let actions = 0;
  for (let n = 1; n <= TOTAL_LESSONS + EXTRA; n++) {
    await page.evaluate((d) => { localStorage.setItem('__offsetDays', String(d)); location.hash = '#/'; }, n - 1);
    await page.locator('.hero .btn').first().click();
    const r = await page.evaluate(playLesson, { seed: n * 7919 });
    actions += r.actions || 0;
    r.seen.forEach((s) => seen.add(s));
    assert.deepEqual(errors, [], `第 ${n} 課有程式錯誤`);
    assert.deepEqual(r.problems, [], `第 ${n} 課的畫面有問題`);
    assert.ok(r.ok, `第 ${n} 課沒有上完：${r.why}（經過 ${r.seen.join('、')}）`);
    const s = await getState(page);
    assert.equal(s.lessonN, n, `第 ${n} 課上完後進度應該是 ${n}`);
    assert.equal(s.lessonStep, null);
    // 每隔一陣子逛一下其他頁面，確認有真實資料時也正常
    if (n % 24 === 0) {
      for (const route of ['', 'course', `course/${Math.min(UNITS.length, Math.ceil(n / PER_UNIT))}`, 'words', 'wordlist', 'stats', 'report', 'me', 'plan', 'practice', 'talk', 'grammar', 'read']) {
        await page.evaluate((hash) => { location.hash = '#/' + hash; }, route);
        await page.waitForTimeout(30);
        const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        assert.ok(over <= 0, `上完第 ${n} 課後，#/${route} 有橫向捲動 ${over}px`);
        const odd = await page.evaluate((re) => (document.querySelector('#app').innerText.match(new RegExp(re)) || [null])[0], ODD);
        assert.equal(odd, null, `上完第 ${n} 課後，#/${route} 印出奇怪的字`);
        assert.deepEqual(errors, [], `上完第 ${n} 課後，#/${route} 有程式錯誤`);
      }
    }
  }

  const s = await getState(page);
  // 每一種步驟都走過
  for (const type of Object.keys(STEP_INFO)) assert.ok(s.steps[type] && s.steps[type].n > 0, `步驟「${STEP_INFO[type][0]}」沒有出現過`);
  // 課程裡的每個單字都教過，每句自己要說的話都進了複習卡
  const taught = allWords().filter((w) => w.lesson);
  assert.ok(taught.length > 250);
  for (const w of taught) assert.ok(s.cards[w.id], `單字 ${w.word}（第 ${w.lesson} 課）沒有教到`);
  for (const u of UNITS) {
    u.lines.forEach((l, i) => { if (l[0] === 'B') assert.ok(s.cards[`c:${u.id}:${i}`], `單元 ${u.n} 第 ${i + 1} 句沒有進複習卡`); });
    assert.equal(s.dialogs[u.id], true, `單元 ${u.n} 沒有標成完成`);
    assert.ok(s.cando[u.id] >= 1, `單元 ${u.n} 沒有自我評估`);
    if (u.grammar) assert.ok(u.grammar in s.grammar, `單元 ${u.n} 的文法沒有做`);
  }
  // 作答紀錄的代號都對得上教材
  const keys = Object.keys(s.answers);
  assert.ok(keys.length > 100);
  for (const k of keys) {
    assert.match(k, /^(g|b|d|s|r|n|x):/, k);
    if (/^[gbds]:/.test(k)) assert.ok(resolveAnswer(k), `作答紀錄 ${k} 對不上教材`);
    const a = s.answers[k];
    assert.ok(a.n >= 1 && a.bad >= 0 && a.bad <= a.n, `${k} 的次數不合理`);
  }
  assert.ok(keys.some((k) => s.answers[k].bad > 0), '應該有答錯的紀錄');
  // 每天都有紀錄
  const days = Object.values(s.log).filter((l) => l.done && l.done.lesson).length;
  assert.equal(days, TOTAL_LESSONS + EXTRA);
  console.log(`    共 ${actions} 個動作，經過的步驟：${[...seen].join('、')}`);
  await context.close();
});
