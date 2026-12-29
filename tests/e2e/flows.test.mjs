// 像真的使用者一樣走過主要流程：第一次使用、從舊版升級、上課中斷再接續、查單字、設定、備份、同步、離線。
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { start, open, onboarded, sampleState, playLesson } from './helpers.mjs';
import { UNITS } from '../../data/course.js';
import { TOTAL_LESSONS } from '../../js/core/course.js';
import { allWords } from '../../js/core/words.js';

let env;
before(async () => { env = await start(); });
after(async () => { await env.stop(); });

const quiet = { seen: 4, installHint: 9e15, syncHint: 9e15 };
const rich = () => sampleState(allWords(), UNITS, 9);
const getState = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('english-coach-v1')));
const getDevice = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('english-coach-device') || '{}'));
const hash = (page) => page.evaluate(() => location.hash);
const h1 = (page) => page.locator('#app h1').first();
const toastText = (page) => page.locator('#toast.show').textContent();
/** 等提示訊息出現指定的文字 */
const waitToast = (page, re) => page.waitForFunction((src) => { const t = document.querySelector('#toast.show'); return !!t && new RegExp(src).test(t.textContent); }, re.source);
/** 等進度存成我們要的樣子 */
async function waitState(page, fn) {
  for (let k = 0; k < 200; k++) { if (fn(await getState(page))) return; await page.waitForTimeout(25); }
  assert.fail('等不到進度變成預期的樣子：' + fn.toString());
}
const goto = async (page, route) => { await page.evaluate((r) => { location.hash = '#/' + r; }, route); await page.waitForTimeout(40); };

test('第一次使用：三步設定後直接進第一課', async () => {
  const { page, context, errors } = await open(env.browser, env.url, { state: null });
  await assert.doesNotReject(page.waitForSelector('.stage'));
  assert.equal(await h1(page).textContent(), '先說清楚目標');
  assert.equal(await page.locator('#nav').isVisible(), false, '設定時不顯示導覽列');
  await page.getByRole('button', { name: '下一步' }).click();
  assert.equal(await h1(page).textContent(), '每天要花多少時間？');
  await page.getByRole('button', { name: /^30 分鐘/ }).click();
  assert.equal(await page.getByRole('button', { name: /^30 分鐘/ }).getAttribute('aria-pressed'), 'true');
  await page.getByRole('button', { name: '上一步' }).click();
  assert.equal(await h1(page).textContent(), '先說清楚目標');
  await page.getByRole('button', { name: '下一步' }).click();
  await page.getByRole('button', { name: '下一步' }).click();
  assert.equal(await h1(page).textContent(), '選一個你聽得最清楚的聲音');
  await page.getByRole('radio', { name: /Test UK Male/ }).click();
  assert.equal(await page.getByRole('radio', { name: /Test UK Male/ }).getAttribute('aria-checked'), 'true');
  assert.ok((await page.evaluate(() => window.__spoken)).length >= 1, '選聲音時會試聽');
  await page.getByRole('button', { name: '開始第一課' }).click();
  await page.waitForSelector('.stage-head .kicker');
  assert.equal(await hash(page), '#/lesson');
  assert.match(await page.locator('.stage-head .kicker').textContent(), /今日會話/);
  const s = await getState(page);
  assert.equal(s.settings.onboarded, true);
  assert.equal(s.settings.daily, 30);
  assert.equal(s.settings.voice, 'Test UK Male');
  assert.equal((await getDevice(page)).seen, 4, '新使用者不需要看「更新了」的說明');
  assert.deepEqual(errors, []);
  await context.close();
});

test('第一次使用：按略過也能開始，之後可以從設定重做', async () => {
  const { page, context, errors } = await open(env.browser, env.url, { state: null });
  await page.getByRole('button', { name: '略過設定' }).click();
  await page.waitForSelector('.hero');
  assert.equal((await getState(page)).settings.onboarded, true);
  await goto(page, 'settings');
  await page.getByRole('link', { name: '重新做一次開始設定' }).click();
  await page.waitForSelector('.stage');
  await page.getByRole('button', { name: '下一步' }).click();
  await page.getByRole('button', { name: '下一步' }).click();
  await page.getByRole('button', { name: '完成' }).click();
  await page.waitForSelector('#app h1');
  assert.equal(await hash(page), '#/settings');
  assert.deepEqual(errors, []);
  await context.close();
});

test('從第三版升級：進度保留、舊進度有備份、看得到更新說明', async () => {
  const today = new Date().toISOString().slice(0, 10);
  const v3 = {
    start: '2026-11-11',
    settings: { rate: 0.7, pitch: 0.9, accent: 'GB', voice: '', newPerDay: 10, showZh: true, marks: true, onboarded: true, daily: 60 },
    cards: { practice: { ivl: 5, ease: 2.5, reps: 3, due: 1, t: 5 }, name: { ivl: 2, ease: 2.5, reps: 2, due: 99999, t: 6 }, 'c:d1:1': { ivl: 3, ease: 2.5, reps: 2, due: 99999, t: 7 } },
    custom: [{ word: 'deadline', zh: '截止日', ex: '', t: 3 }],
    log: { [today]: { done: { lesson: true }, reviews: 4, newCount: 2, sec: 600 } },
    grammar: { g1: 3 }, dialogs: { d1: true }, essays: { 0: 'my essay' }, cando: { d1: 3 }, pairs: { 'sip|ship': { n: 4, ok: 2 } },
    lessonN: 100, lessonDate: today, lessonStep: { n: 101, i: 2, types: ['dialog', 'roleplay'] },
    updatedAt: 1000,
  };
  const { page, context, errors } = await open(env.browser, env.url, { state: v3, device: null });
  await page.waitForSelector('.hero');
  assert.equal(await page.evaluate(() => localStorage.getItem('english-coach-backup')), JSON.stringify(v3), '升級前的進度原封不動存一份');
  assert.match(await page.locator('.banner').textContent(), /English Coach 更新了/);
  await page.getByRole('button', { name: '知道了' }).click();
  assert.equal(await page.locator('.banner').count(), 0);
  assert.equal((await getDevice(page)).seen, 4);
  // 做一件會存檔的事，確認存下來的是新格式
  await page.getByRole('checkbox').first().check();
  const s = await getState(page);
  assert.equal(s.v, 4);
  assert.equal(s.lessonN, 96, '第三版上完 96 課後多上的複習課不算，接著上新的內容');
  assert.equal(s.lessonStep, null);
  assert.ok(s.cards.practise && !s.cards.practice, '改成英式拼字的單字，複習紀錄跟著搬');
  assert.equal(s.cards.name.ivl, 2);
  assert.equal(s.settings.rate, 0.7);
  assert.equal(s.custom[0].word, 'deadline');
  assert.equal(s.essays[0], 'my essay');
  assert.deepEqual(s.answers, {});
  // 設定裡可以下載舊版進度
  await goto(page, 'settings/data');
  await page.getByText('升級到第四版之前的進度').click();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: '下載舊版進度' }).click()]);
  assert.equal(fs.readFileSync(await dl.path(), 'utf8'), JSON.stringify(v3));
  assert.deepEqual(errors, []);
  await context.close();
});

test('上課上到一半離開，回來從同一步繼續；換了一天也一樣', async () => {
  const { page, context, errors } = await open(env.browser, env.url, { state: onboarded(), device: quiet, days: true });
  await page.locator('.hero .btn').first().click();
  await page.waitForSelector('.stage');
  assert.equal(await page.locator('.stage-top .count').textContent(), '1 / 7');
  // 做完第一步（今日會話）
  await page.getByRole('button', { name: '全部播放' }).click();
  await page.locator('.stage-bar .btn.primary:not([disabled])').click();
  assert.equal(await page.locator('.stage-top .count').textContent(), '2 / 7');
  await page.getByRole('button', { name: '離開這堂課' }).click();
  await page.waitForSelector('.hero');
  assert.match(await toastText(page), /進度已保存/);
  assert.match(await page.locator('.hero .btn').first().textContent(), /繼續上課（2 \/ 7）/);
  // 重新整理、隔一天再回來
  await page.evaluate(() => localStorage.setItem('__offsetDays', '1'));
  await page.reload();
  await page.waitForSelector('.hero');
  await page.locator('.hero .btn').first().click();
  await page.waitForSelector('.stage');
  assert.equal(await page.locator('.stage-top .count').textContent(), '2 / 7');
  assert.match(await page.locator('.stage-head .kicker').textContent(), /新單字/);
  // 跳過剩下的步驟也能上完
  for (let k = 0; k < 6; k++) await page.getByRole('button', { name: '跳過' }).click();
  await page.waitForSelector('.finish');
  const s = await getState(page);
  assert.equal(s.lessonN, 1);
  assert.ok(s.steps.fresh.skip === 1 && s.steps.dialog.n === 1, '跳過和做完的步驟分開記錄');
  await page.getByRole('link', { name: '再上一堂' }).click();
  await page.waitForSelector('.stage');
  assert.match(await page.locator('.stage-head .kicker').textContent(), /今日會話 · 第 2 段/);
  assert.deepEqual(errors, []);
  await context.close();
});

test('5 分鐘版和重上舊課不會推進課程', async () => {
  const { page, context, errors } = await open(env.browser, env.url, { state: rich(), device: quiet, fast: true, path: '#/lesson/mini' });
  let r = await page.evaluate(playLesson, { seed: 5 });
  assert.ok(r.ok, r.why);
  assert.equal(await h1(page).textContent(), '今天的 5 分鐘完成了');
  let s = await getState(page);
  assert.equal(s.lessonN, 9);
  assert.equal(Object.values(s.log).filter((l) => l.done.mini).length, 1);
  await goto(page, 'course/1');
  await page.getByRole('link', { name: /第 4 堂/ }).click();
  await page.waitForSelector('.stage');
  assert.equal(await hash(page), '#/lesson/redo/4');
  r = await page.evaluate(playLesson, { seed: 6 });
  assert.ok(r.ok, r.why);
  assert.deepEqual(r.problems, []);
  s = await getState(page);
  assert.equal(s.lessonN, 9, '重上不會改變進度');
  await page.getByRole('link', { name: '回課程地圖' }).click();
  assert.equal(await hash(page), '#/course');
  // 還沒上到的課不能重上
  await goto(page, 'lesson/redo/40');
  await page.waitForSelector('#app h1');
  assert.equal(await hash(page), '#/course');
  assert.deepEqual(errors, []);
  await context.close();
});

test('課程地圖：從後面的單元開始，前面的課當作上過', async () => {
  const { page, context, errors } = await open(env.browser, env.url, { state: onboarded(), device: quiet, path: '#/course' });
  await page.getByRole('link', { name: /單元 5/ }).click();
  await page.waitForSelector('#app h1');
  assert.equal(await hash(page), '#/course/5');
  await page.getByRole('button', { name: '從這個單元開始' }).click();
  await page.locator('dialog[open]').getByRole('button', { name: '取消' }).click();
  assert.equal((await getState(page)).lessonN || 0, 0);
  await page.getByRole('button', { name: '從這個單元開始' }).click();
  await page.locator('dialog[open] .btn.primary').click();
  await waitState(page, (st) => st.lessonN === 16);
  await goto(page, '');
  assert.match(await page.locator('.hero').textContent(), /第 17 課/);
  assert.deepEqual(errors, []);
  await context.close();
});

test('點句子裡的字可以查意思，並加入複習', async () => {
  const { page, context, errors } = await open(env.browser, env.url, { state: onboarded(), device: quiet, path: '#/talk/d1' });
  await page.locator('.en.tap .w', { hasText: 'nice' }).first().click();
  const sheet = page.locator('dialog[open]');
  await sheet.waitFor();
  assert.equal(await sheet.locator('.flash-word').textContent(), 'nice');
  assert.ok((await sheet.locator('.mean').textContent()).length > 0);
  assert.ok((await page.evaluate(() => window.__spoken)).includes('nice'), '打開時會唸出這個字');
  await sheet.getByRole('button', { name: '加入複習' }).click();
  assert.match(await toastText(page), /已加入 nice/);
  assert.ok((await getState(page)).cards.nice);
  // 變化形會找回原形
  await page.locator('.en.tap .w', { hasText: "I'm" }).first().click();
  await sheet.waitFor();
  assert.ok((await sheet.textContent()).length > 10);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('dialog[open]').count(), 0, '按 Esc 關閉');
  assert.deepEqual(errors, []);
  await context.close();
});

test('自訂單字：加入、搜尋、複習時出現、刪除', async () => {
  const { page, context, errors } = await open(env.browser, env.url, { state: onboarded(), device: quiet, path: '#/wordlist' });
  await page.getByRole('button', { name: '加入' }).click();
  const sheet = page.locator('dialog[open]');
  await sheet.getByLabel('英文單字').fill('deadline');
  await sheet.getByLabel('中文意思').fill('截止日');
  await sheet.getByLabel('例句').fill('The deadline is Friday.');
  await sheet.getByLabel('例句').press('Enter');
  await page.waitForSelector('dialog[open]', { state: 'detached' });
  let s = await getState(page);
  assert.equal(s.custom.length, 1);
  await page.getByLabel('搜尋單字').fill('deadl');
  assert.equal(await page.locator('.wrow').count(), 1);
  await page.getByLabel('搜尋單字').fill('截止日');
  assert.equal(await page.locator('.wrow').count(), 1);
  // 重複的字不能再加
  await page.getByRole('button', { name: '加入' }).click();
  await sheet.getByLabel('英文單字').fill('Deadline');
  await sheet.getByLabel('中文意思').fill('x');
  await sheet.getByRole('button', { name: '加入' }).click();
  assert.match(await toastText(page), /已經在單字表裡/);
  await page.keyboard.press('Escape');
  // 自訂單字會出現在今天的複習
  await goto(page, 'review');
  await page.waitForSelector('.stage');
  assert.equal(await page.locator('.flash .word').textContent(), 'deadline');
  await page.keyboard.press('Enter');
  assert.match(await page.locator('.flash').textContent(), /截止日/);
  await page.keyboard.press('3');
  s = await getState(page);
  assert.equal(s.cards['my:deadline'].reps, 1);
  // 刪除
  await goto(page, 'wordlist/MY');
  await page.getByRole('button', { name: '刪除 deadline' }).click();
  await page.locator('dialog[open] .btn.danger').click();
  await waitState(page, (st) => st.custom.length === 0);
  s = await getState(page);
  assert.equal(s.cards['my:deadline'], undefined);
  assert.ok(s.removed.deadline > 0, '記下刪除時間，同步時其他裝置才不會把它加回來');
  assert.deepEqual(errors, []);
  await context.close();
});

test('設定：主題、字體大小、口音、字尾底線都會生效並記住', async () => {
  const { page, context, errors } = await open(env.browser, env.url, { state: onboarded(), device: quiet, path: '#/settings' });
  const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
  assert.equal(await theme(), 'light');
  await page.getByRole('button', { name: '深色' }).click();
  assert.equal(await theme(), 'dark');
  assert.equal(await page.getByRole('button', { name: '深色' }).getAttribute('aria-pressed'), 'true');
  await page.getByRole('button', { name: '特大', exact: true }).click();
  assert.equal(await page.evaluate(() => document.documentElement.dataset.scale), '2');
  const size = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
  assert.ok(size > 18, `特大字體的基準字級應該大於 18px，現在是 ${size}`);
  await page.reload();
  await page.waitForSelector('#app h1');
  assert.equal(await theme(), 'dark', '重新整理後還是深色');
  assert.equal(await page.evaluate(() => document.documentElement.dataset.scale), '2');
  assert.equal((await getState(page)).settings.theme, undefined, '外觀設定只屬於這台裝置，不會跟著同步');
  // 口音：美式會換拼字和音標
  await goto(page, 'wordlist');
  await page.getByLabel('搜尋單字').fill('neighbour');
  assert.equal(await page.locator('.wrow').count() >= 1, true);
  await goto(page, 'settings');
  await page.getByRole('button', { name: '美國' }).click();
  assert.equal((await getState(page)).settings.accent, 'US');
  await goto(page, 'wordlist');
  await page.getByLabel('搜尋單字').fill('neighbor');
  assert.match(await page.locator('.wrow').first().textContent(), /neighbor/);
  assert.equal(/neighbour/.test(await page.locator('.wrow').first().textContent()), false);
  // 字尾底線可以關掉
  await goto(page, 'talk/d1');
  assert.ok(await page.locator('.en u.end').count() > 0);
  await goto(page, 'settings');
  await page.getByRole('switch', { name: /標出容易聽不見的字尾/ }).click();
  await goto(page, 'talk/d1');
  assert.equal(await page.locator('.en u.end').count(), 0);
  // 每天提醒：下載行事曆檔
  await goto(page, 'settings');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: '加入行事曆' }).click()]);
  const ics = fs.readFileSync(await dl.path(), 'utf8');
  assert.match(ics, /BEGIN:VCALENDAR[\s\S]*RRULE:FREQ=DAILY[\s\S]*END:VCALENDAR/);
  assert.deepEqual(errors, []);
  await context.close();
});

test('備份：匯出、清除、匯入後進度回來', async () => {
  const state = rich();
  const { page, context, errors } = await open(env.browser, env.url, { state, device: quiet, path: '#/settings/data' });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: '匯出備份' }).click()]);
  const file = await dl.path();
  const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.equal(saved.lessonN, 9);
  assert.equal(JSON.stringify(saved).includes('token'), false, '備份檔不含同步權杖');
  await page.getByRole('button', { name: '清除全部進度' }).click();
  await page.locator('dialog[open]').getByRole('button', { name: '取消' }).click();
  assert.equal((await getState(page)).lessonN, 9, '按取消不會清除');
  await page.getByRole('button', { name: '清除全部進度' }).click();
  await page.locator('dialog[open] .btn.danger').click();
  await page.waitForSelector('.stage');
  await waitState(page, (st) => st.lessonN === 0);
  let s = await getState(page);
  assert.deepEqual(s.cards, {});
  // 清除後回到開始設定；略過後匯入
  await page.getByRole('button', { name: '略過設定' }).click();
  await goto(page, 'settings/data');
  await page.locator('input[type="file"]').setInputFiles(file);
  await page.locator('dialog[open] .btn.primary').click();
  await waitToast(page, /已匯入/);
  s = await getState(page);
  assert.equal(s.lessonN, 9);
  assert.equal(Object.keys(s.cards).length, Object.keys(state.cards).length);
  // 亂七八糟的檔案不會弄壞進度
  await page.locator('input[type="file"]').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{"hello": 1}') });
  await waitToast(page, /不是有效的備份檔/);
  assert.equal((await getState(page)).lessonN, 9);
  assert.deepEqual(errors, []);
  await context.close();
});

test('學習報告：複製的內容是不含個資的統計，下載也可以', async () => {
  const state = rich();
  state.essays = { 0: 'PRIVATE ESSAY TEXT' };
  const { page, context, errors } = await open(env.browser, env.url, { state, device: quiet, path: '#/me' });
  await page.getByRole('link', { name: /學習報告/ }).click();
  await page.waitForSelector('#app h1');
  assert.equal(await hash(page), '#/report');
  await page.getByRole('button', { name: '複製報告' }).click();
  assert.match(await toastText(page), /已複製/);
  const text = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(text, /^這是我的 English Coach 學習報告/);
  const json = JSON.parse(text.slice(text.indexOf('{')));
  assert.equal(json.app, 'english-coach');
  assert.equal(json.progress.lessons, 9);
  assert.ok(json.grammar.length >= 1 && json.sentences.length >= 1 && json.pairs.length >= 1);
  assert.equal(text.includes('PRIVATE ESSAY'), false);
  assert.equal(text.includes('截止日'), false, '自訂單字只帶英文');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: '下載檔案' }).click()]);
  assert.equal(fs.readFileSync(await dl.path(), 'utf8'), text);
  assert.deepEqual(errors, []);
  await context.close();
});

test('答錯的題目會回到下一堂課的「弱點加強」，連續答對兩次後消失', async () => {
  const u = UNITS[0];
  const state = onboarded({ lessonN: 1, answers: { [`b:${u.id}:1`]: { n: 1, bad: 1, run: 0, t: 5 }, 'g:g1:0': { n: 1, bad: 1, run: 1, t: 6 } } });
  const { page, context, errors } = await open(env.browser, env.url, { state, device: quiet, fast: true, path: '#/lesson' });
  await page.waitForSelector('.stage');
  assert.match(await page.locator('.stage-head .kicker').textContent(), /弱點加強 · 第 1 \/ 2 題/);
  assert.match(await page.locator('.stage-head .hint').textContent(), /之前答錯/);
  // 第一題是組句：照正確順序排
  const words = u.lines[1][1].split(/\s+/).map((w) => w.replace(/[.,!?]+$/, ''));
  for (const w of words) await page.locator('.tiles .tile', { hasText: new RegExp(`^${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }).first().click();
  assert.match(await page.locator('.stage-bar .fb').textContent(), /正確/);
  await page.keyboard.press('Enter');
  // 第二題是文法：選正確答案
  assert.match(await page.locator('.stage-head .kicker').textContent(), /弱點加強 · 第 2 \/ 2 題/);
  const { GRAMMAR } = await import('../../data/grammar.js');
  await page.keyboard.press(String(GRAMMAR[0].quiz[0].a + 1));
  await page.keyboard.press('Enter');
  assert.match(await page.locator('.stage-head .kicker').textContent(), /今日會話/);
  const s = await getState(page);
  assert.equal(s.answers[`b:${u.id}:1`].run, 1);
  assert.equal(s.answers['g:g1:0'].run, 2);
  assert.deepEqual(errors, []);
  await context.close();
});

test('自由練習：辨音、聽寫、數字聽力都能做完，再練一輪也可以', async () => {
  const { page, context, errors } = await open(env.browser, env.url, { state: rich(), device: quiet, fast: true, path: '#/practice' });
  for (const [name, route, title] of [['辨音', 'listen', /答對 \d+ \/ 10/], ['聽寫', 'dictation', /平均寫對/], ['數字聽力', 'numbers', /答對 \d+ \/ 5/]]) {
    await goto(page, 'practice');
    await page.locator(`a.qa[href="#/${route}"]`).click();
    await page.waitForSelector('.stage');
    const r = await page.evaluate(playLesson, { seed: name.length });
    assert.ok(r.ok, `${name}：${r.why}`);
    assert.deepEqual(r.problems, []);
    assert.match(await h1(page).textContent(), title);
    await page.getByRole('button', { name: '再練一輪' }).click();
    await page.waitForSelector('.stage');
    assert.equal(await page.locator('.stage-top .count').textContent(), route === 'listen' ? '1 / 10' : '1 / 5');
    await page.keyboard.press('Escape');
    await page.waitForSelector('#app h1');
    assert.equal(await hash(page), '#/practice');
  }
  const s = await getState(page);
  assert.ok(Object.keys(s.pairs).length >= 4);
  assert.ok(Object.keys(s.answers).some((k) => k.startsWith('n:')));
  assert.deepEqual(errors, []);
  await context.close();
});

test('鍵盤操作：Tab 可以走到主要按鈕，Enter、數字鍵、空白鍵、Esc 都有作用', async () => {
  const { page, context, errors } = await open(env.browser, env.url, { state: rich(), device: quiet, fast: true, width: 1280, height: 800, path: '#/grammar/g1/quiz' });
  await page.waitForSelector('.stage');
  await page.keyboard.press('2');
  assert.ok(await page.locator('.choice.right, .choice.wrong').count() >= 1, '數字鍵選答案');
  await page.keyboard.press('Enter');
  assert.match(await page.locator('.stage-head .kicker').textContent(), /第 2 \/ 4 題/);
  await page.keyboard.press('Escape');
  await page.waitForSelector('#app h1');
  assert.equal(await hash(page), '#/grammar/g1');
  // 跳到主要內容
  await goto(page, 'course');
  await page.reload();
  await page.waitForSelector('#app h1');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'skip', '一進頁面，第一個 Tab 是「跳到主要內容」');
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'app');
  assert.equal(await hash(page), '#/course', '跳到主要內容不會改變頁面');
  // 換頁後焦點在新頁面的標題上
  await page.locator('a.unit[href="#/course/1"]').click();
  await page.waitForTimeout(50);
  assert.equal(await page.evaluate(() => document.activeElement.tagName), 'H1');
  // 空白鍵播放主要聲音
  await goto(page, 'review');
  await page.waitForSelector('.stage');
  // 複習的順序是隨機的。抽到「看中文說英文」的卡片時，正面沒有聲音，要先翻面才有播放鈕。
  if (await page.locator('.stage [data-main-audio]').count() === 0) {
    await page.keyboard.press('Enter');
    await page.waitForSelector('.stage [data-main-audio]');
    await page.waitForTimeout(100);   // 翻面時會自動唸一次，等它唸完再開始算
  }
  const spokenBefore = (await page.evaluate(() => window.__spoken)).length;
  await page.keyboard.press(' ');
  assert.ok((await page.evaluate(() => window.__spoken)).length > spokenBefore, '空白鍵會播放');
  assert.deepEqual(errors, []);
  await context.close();
});

test('網址打錯、進度資料壞掉，App 都還開得起來', async () => {
  const { page, context, errors } = await open(env.browser, env.url, { state: onboarded(), device: quiet, path: '#/nothing/here' });
  await page.waitForSelector('.hero');
  await goto(page, 'course/999');
  await page.waitForSelector('#app h1');
  await goto(page, 'talk/zzz');
  await page.waitForSelector('#app h1');
  await goto(page, 'grammar/g999');
  await page.waitForSelector('#app h1');
  await goto(page, 'read/abc');
  await page.waitForSelector('#app h1');
  await goto(page, 'wordlist/%E0%A4%A');
  await page.waitForSelector('#app h1');
  assert.deepEqual(errors, []);
  await context.close();
  for (const broken of ['not json at all', '[]', '{"cards": 5, "log": "x", "settings": null, "lessonN": "abc", "custom": {}}', 'null']) {
    const ctx = await env.browser.newContext();
    await ctx.addInitScript((text) => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', '1'); localStorage.setItem('english-coach-v1', text); } }, broken);
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(env.url);
    await p.waitForSelector('#app h1');
    assert.deepEqual(errs, [], `進度是 ${broken.slice(0, 20)} 時`);
    await ctx.close();
  }
});

// ---------- 同步：用假的 GitHub 伺服器，兩台裝置共用同一份雲端資料 ----------
function fakeGitHub() {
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

test('同步：兩台裝置用同一組權杖，進度會合併；權杖錯誤有清楚的訊息', { timeout: 120000 }, async () => {
  const gh = fakeGitHub();
  const a = await open(env.browser, env.url, { state: rich(), device: quiet, path: '#/settings/sync' });
  await a.context.route('https://api.github.com/**', gh.handler);
  // 錯的權杖
  await a.page.getByLabel('GitHub 權杖').fill('bad-token');
  await a.page.getByRole('button', { name: '連結並同步' }).click();
  await waitToast(a.page, /權杖無效/);
  assert.equal(await a.page.evaluate(() => localStorage.getItem('english-coach-sync')), null, '連結失敗不會留下權杖');
  // 對的權杖：建立雲端進度
  await a.page.getByLabel('GitHub 權杖').fill('good-token');
  await a.page.getByRole('button', { name: '連結並同步' }).click();
  await a.page.getByRole('button', { name: '立即同步' }).waitFor();
  assert.equal(gh.gists.size, 1);
  const cloud = () => JSON.parse([...gh.gists.values()][0]['english-coach-progress.json']);
  assert.equal(cloud().lessonN, 9);
  assert.equal(JSON.stringify(cloud()).includes('good-token'), false, '權杖不會上傳');

  // 第二台裝置：全新，連上後拿到進度
  const b = await open(env.browser, env.url, { state: onboarded(), device: quiet, path: '#/settings/sync' });
  await b.context.route('https://api.github.com/**', gh.handler);
  await b.page.getByLabel('GitHub 權杖').fill('good-token');
  await b.page.getByRole('button', { name: '連結並同步' }).click();
  await b.page.getByRole('button', { name: '立即同步' }).waitFor();
  assert.equal(gh.gists.size, 1, '第二台裝置用同一個同步檔，不會另外建立');
  const sb = await getState(b.page);
  assert.equal(sb.lessonN, 9);
  assert.ok(Object.keys(sb.cards).length > 30);
  assert.ok(Object.keys(sb.answers).length >= 5, '作答紀錄也會同步');

  // B 上完一課，A 按立即同步後看得到
  await goto(b.page, 'lesson');
  const r = await b.page.evaluate(playLesson, { seed: 11 });
  assert.ok(r.ok, r.why);
  await goto(b.page, 'settings/sync');
  await b.page.getByRole('button', { name: '立即同步' }).click();
  await waitToast(b.page, /同步完成/);
  assert.equal(cloud().lessonN, 10);
  // 同時 A 自己加了一個自訂單字（兩邊都有新東西）
  await goto(a.page, 'wordlist');
  await a.page.getByRole('button', { name: '加入' }).click();
  await a.page.locator('dialog[open]').getByLabel('英文單字').fill('zeitgeist');
  await a.page.locator('dialog[open]').getByLabel('中文意思').fill('時代精神');
  await a.page.locator('dialog[open]').getByRole('button', { name: '加入' }).click();
  await goto(a.page, 'settings/sync');
  await a.page.getByRole('button', { name: '立即同步' }).click();
  await waitToast(a.page, /同步完成/);
  const sa = await getState(a.page);
  assert.equal(sa.lessonN, 10, 'A 拿到 B 的進度');
  assert.ok(sa.custom.some((c) => c.word === 'zeitgeist'));
  assert.ok(cloud().custom.some((c) => c.word === 'zeitgeist'), 'A 的新單字也上傳了');
  // 首頁的同步按鈕顯示狀態
  await goto(a.page, '');
  assert.match(await a.page.locator('#appbar-actions a, #appbar-actions button').first().getAttribute('aria-label'), /同步/);

  // 停止同步：權杖從這台裝置移除，雲端資料還在
  await goto(a.page, 'settings/sync');
  await a.page.getByRole('button', { name: '在這台裝置停止同步' }).click();
  await a.page.locator('dialog[open] .btn.primary').click();
  await a.page.getByLabel('GitHub 權杖').waitFor();
  assert.equal(await a.page.evaluate(() => localStorage.getItem('english-coach-sync')), null);
  assert.equal(gh.gists.size, 1);
  assert.deepEqual(a.errors.filter((e) => !/401/.test(e)), []);
  assert.deepEqual(b.errors, []);
  await a.context.close();
  await b.context.close();
});

test('同步：一台裝置清除全部進度，另一台同步後也會清除', { timeout: 120000 }, async () => {
  const gh = fakeGitHub();
  const sync = { token: 'good-token', gist: 'gist1' };
  gh.gists.set('gist1', { 'english-coach-progress.json': JSON.stringify(rich()) });
  const a = await open(env.browser, env.url, { state: rich(), device: quiet, sync, path: null });
  await a.context.route('https://api.github.com/**', gh.handler);
  await a.page.goto(env.url + '#/settings/data');
  const b = await open(env.browser, env.url, { state: rich(), device: quiet, sync, path: null });
  await b.context.route('https://api.github.com/**', gh.handler);
  await b.page.goto(env.url + '#/settings/sync');
  await a.page.getByRole('button', { name: '清除全部進度' }).click();
  assert.match(await a.page.locator('dialog[open]').textContent(), /所有已同步裝置和雲端/);
  await a.page.locator('dialog[open] .btn.danger').click();
  await a.page.waitForSelector('.stage');
  // 等 A 把「已清除」送上雲端
  for (let k = 0; k < 100 && JSON.parse(gh.gists.get('gist1')['english-coach-progress.json']).lessonN !== 0; k++) await a.page.waitForTimeout(50);
  assert.equal(JSON.parse(gh.gists.get('gist1')['english-coach-progress.json']).lessonN, 0, '雲端的進度也清掉了');
  await b.page.getByRole('button', { name: '立即同步' }).click();
  await waitToast(b.page, /同步完成/);
  const sb = await getState(b.page);
  assert.equal(sb.lessonN, 0, '另一台裝置的進度也清掉了');
  assert.deepEqual(sb.cards, {});
  await a.context.close();
  await b.context.close();
});

// ---------- 離線 ----------
test('離線：開過一次之後沒有網路也能用；有新版本會提示更新', { timeout: 120000 }, async () => {
  const { page, context, errors } = await open(env.browser, env.url, { state: rich(), device: quiet, path: null });
  await context.addInitScript(() => localStorage.setItem('english-coach-dev-sw', '1'));
  await page.goto(env.url);
  await page.waitForSelector('.hero');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  assert.equal(await page.locator('#toast.show').count(), 0, '第一次安裝不需要提示');
  const cached = await page.evaluate(async () => { const keys = await caches.keys(); const c = await caches.open(keys[0]); return { keys, n: (await c.keys()).length }; });
  assert.equal(cached.keys.length, 1);
  assert.ok(cached.n >= 70, `應該快取全部檔案，現在只有 ${cached.n} 個`);
  // 斷網後重新整理、換頁、上課
  await context.setOffline(true);
  await page.reload();
  await page.waitForSelector('.hero');
  for (const route of ['course', 'course/2', 'wordlist', 'talk/d5', 'grammar/g3', 'read/7', 'sounds', 'stats', 'settings', 'ielts/speak']) {
    await goto(page, route);
    await page.waitForSelector('#app h1');
  }
  await goto(page, 'lesson');
  await page.waitForSelector('.stage');
  const fontOk = await page.evaluate(() => document.fonts.ready.then(() => document.fonts.check('16px "Atkinson Hyperlegible Next"')));
  assert.equal(fontOk, true, '離線時字型也在');
  assert.deepEqual(errors, [], '離線時不該有載入失敗');
  await context.setOffline(false);

  // 新版本：伺服器上的 sw.js 換了
  const swText = fs.readFileSync(new URL('../../sw.js', import.meta.url), 'utf8').replace(/const VERSION = '[^']+'/, "const VERSION = 'next-version'");
  env.overrides.set('/sw.js', swText);
  await goto(page, '');
  await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r.update()));
  await page.getByRole('button', { name: '更新' }).waitFor({ timeout: 15000 });
  assert.match(await toastText(page), /有新版本/);
  await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: '更新' }).click()]);
  await page.waitForSelector('.hero');
  const keys = await page.evaluate(() => caches.keys());
  assert.deepEqual(keys, ['english-coach-next-version'], '舊的快取會清掉');
  assert.equal((await getState(page)).lessonN, 9, '更新不會動到進度');
  env.overrides.delete('/sw.js');
  await context.close();
});

test('課程的總課數和首頁顯示一致', async () => {
  const { page, context } = await open(env.browser, env.url, { state: onboarded(), device: quiet });
  await page.waitForSelector('.hero');
  assert.match(await page.locator('#app').textContent(), new RegExp(`0 / ${TOTAL_LESSONS} 課`));
  await context.close();
});
