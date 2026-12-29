// 資料安全與邊角情況：同步、清除、匯入、兩個視窗、輸入法、有重音符號的字、播放中查字。
// 每一項都是程式審查時實際重現過的問題，這裡照使用者的操作走一遍，確認修好了。
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { start, open, onboarded, sampleState, goto, nav, fakeGitHub } from './helpers.mjs';
import { UNITS } from '../../content/course.js';
import { allWords } from '../../js/core/words.js';

let env;
before(async () => { env = await start(); });
after(async () => { await env.stop(); });

const FILE = 'english-coach-progress.json';
const quiet = { seen: 4, installHint: 9e15, syncHint: 9e15 };
const rich = () => sampleState(allWords(), UNITS, 9);
const getState = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('english-coach-v1')));
const h1 = (page) => page.locator('#app h1').first();
const waitToast = (page, re) => page.waitForFunction((src) => { const t = document.querySelector('#toast.show'); return !!t && new RegExp(src).test(t.textContent); }, re.source);
async function waitState(page, fn) {
  for (let k = 0; k < 200; k++) { if (fn(await getState(page))) return; await page.waitForTimeout(25); }
  assert.fail('等不到進度變成預期的樣子：' + fn.toString());
}
const today = () => Math.round(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) / 864e5);
const dayString = (n) => new Date(n * 864e5).toISOString().slice(0, 10);
const cloudOf = (gh, id = 'gist1') => JSON.parse(gh.gists.get(id)[FILE]);
/** 在設定頁貼上權杖並連結，等到連上 */
async function link(page) {
  await goto(page, 'settings/sync');
  await page.getByLabel('GitHub 權杖').fill('good-token');
  await page.getByRole('button', { name: '連結並同步' }).click();
  await page.getByRole('button', { name: '立即同步' }).waitFor();
}
async function syncNow(page) {
  await goto(page, 'settings/sync');
  await page.getByRole('button', { name: '立即同步' }).click();
  await waitToast(page, /同步完成/);
}

// ---------- 同步與清除 ----------
test('沒開同步時清除過進度的裝置連上同步：雲端和其他裝置的進度都還在', { timeout: 120000 }, async () => {
  const gh = fakeGitHub();
  gh.gists.set('gist1', { [FILE]: JSON.stringify(rich()) });
  // 裝置 A 一直連著
  const a = await open(env.browser, env.url, { state: rich(), device: quiet, sync: { token: 'good-token', gist: 'gist1' }, path: null });
  await a.context.route('https://api.github.com/**', gh.handler);
  await a.page.goto(env.url + '#/settings/sync');
  // 裝置 B 沒開同步，先清除自己的進度
  const b = await open(env.browser, env.url, { state: rich(), device: quiet, path: null });
  await b.context.route('https://api.github.com/**', gh.handler);
  await b.page.goto(env.url + '#/settings/data');
  await b.page.getByRole('button', { name: '清除全部進度' }).click();
  assert.match(await b.page.locator('dialog[open]').textContent(), /只會清除這台裝置的進度/);
  await b.page.locator('dialog[open] .btn.danger').click();
  await b.page.waitForSelector('.stage');
  await waitState(b.page, (s) => s.lessonN === 0);
  assert.equal((await getState(b.page)).resetAt, 0, '只清這台裝置，不留清除時間');
  await b.page.getByRole('button', { name: '略過設定' }).click();
  // B 連上同步
  await link(b.page);
  assert.equal(cloudOf(gh).lessonN, 9, '雲端的進度還在');
  const sb = await getState(b.page);
  assert.equal(sb.lessonN, 9, 'B 拿到雲端的進度');
  assert.ok(Object.keys(sb.cards).length > 30);
  // A 同步後進度照舊
  await syncNow(a.page);
  const sa = await getState(a.page);
  assert.equal(sa.lessonN, 9);
  assert.ok(Object.keys(sa.cards).length > 30);
  assert.deepEqual(a.errors, []);
  assert.deepEqual(b.errors, []);
  await a.context.close();
  await b.context.close();
});

test('新裝置做完開始設定再連上同步：原本的開始日、語速和其他設定都不變', { timeout: 120000 }, async () => {
  const gh = fakeGitHub();
  const old = rich();
  Object.assign(old, { start: dayString(today() - 56), settingsT: Date.now() - 30 * 864e5 });
  Object.assign(old.settings, { rate: 0.6, newPerDay: 5, daily: 90, marks: false });
  gh.gists.set('gist1', { [FILE]: JSON.stringify(old) });
  // 全新的裝置：照畫面做完三步開始設定
  const b = await open(env.browser, env.url, { device: quiet });
  await b.context.route('https://api.github.com/**', gh.handler);
  await b.page.getByRole('button', { name: '下一步' }).click();
  await b.page.getByRole('button', { name: /30 分鐘/ }).click();
  await b.page.getByRole('button', { name: '下一步' }).click();
  await nav(b.page, () => b.page.getByRole('button', { name: '開始第一課' }).click());
  const mine = await getState(b.page);
  assert.ok(mine.settingsT > old.settingsT, '新裝置的設定時間比較新（以前會因此蓋掉舊設定）');
  await link(b.page);
  const sb = await getState(b.page);
  assert.equal(sb.start, old.start, '開始日沒有變成今天');
  assert.deepEqual([sb.settings.rate, sb.settings.newPerDay, sb.settings.daily, sb.settings.marks], [0.6, 5, 90, false]);
  const c = cloudOf(gh);
  assert.equal(c.start, old.start);
  assert.equal(c.settings.rate, 0.6);
  await goto(b.page, '');
  await b.page.waitForSelector('.hero');
  assert.match(await b.page.locator('.greet .date').textContent(), /第 9 週/, '首頁顯示的是原本的週數，不是第 1 週');
  assert.deepEqual(b.errors, []);
  await b.context.close();
});

test('同步開著時清除後匯入備份：進度救得回來，雲端也拿到', { timeout: 120000 }, async () => {
  const gh = fakeGitHub();
  gh.gists.set('gist1', { [FILE]: JSON.stringify(rich()) });
  const { page, context, errors } = await open(env.browser, env.url, { state: rich(), device: quiet, sync: { token: 'good-token', gist: 'gist1' }, path: null });
  await context.route('https://api.github.com/**', gh.handler);
  await page.goto(env.url + '#/settings/data');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: '匯出備份' }).click()]);
  const file = await dl.path();
  assert.equal(JSON.parse(fs.readFileSync(file, 'utf8')).lessonN, 9);
  await page.getByRole('button', { name: '清除全部進度' }).click();
  await page.locator('dialog[open] .btn.danger').click();
  await page.waitForSelector('.stage');
  for (let k = 0; k < 100 && cloudOf(gh).lessonN !== 0; k++) await page.waitForTimeout(50);
  assert.equal(cloudOf(gh).lessonN, 0, '雲端也清掉了');
  await page.getByRole('button', { name: '略過設定' }).click();
  await goto(page, 'settings/data');
  await page.locator('input[type="file"]').setInputFiles(file);
  assert.match(await page.locator('dialog[open]').textContent(), /合併/);
  await page.locator('dialog[open] .btn.primary').click();
  await waitToast(page, /已匯入。現在完成 9 課/);
  const s = await getState(page);
  assert.equal(s.lessonN, 9);
  assert.ok(Object.keys(s.cards).length > 30);
  for (let k = 0; k < 100 && cloudOf(gh).lessonN !== 9; k++) await page.waitForTimeout(50);
  assert.equal(cloudOf(gh).lessonN, 9, '匯入的進度也同步到雲端');
  assert.deepEqual(errors, []);
  await context.close();
});

test('每週練習取消打勾、刪掉自訂單字：同步後不會又跑回來', { timeout: 120000 }, async () => {
  const gh = fakeGitHub();
  const state = rich();
  const week = Math.floor((today() + 3) / 7);
  state.week = { id: week, done: { talk: true, read: true } };
  state.cards['my:deadline'] = { ivl: 1, ease: 2.5, reps: 1, due: today(), t: 3000 };
  gh.gists.set('gist1', { [FILE]: JSON.stringify(state) });
  const { page, context, errors } = await open(env.browser, env.url, { state, device: quiet, sync: { token: 'good-token', gist: 'gist1' }, path: null });
  await context.route('https://api.github.com/**', gh.handler);
  await page.goto(env.url);
  await page.waitForSelector('.hero');
  const talk = page.getByRole('checkbox', { name: /和真人或 AI 用英文/ });
  assert.equal(await talk.isChecked(), true);
  await talk.uncheck();
  // 刪掉自訂單字
  await goto(page, 'wordlist/MY');
  const dueBefore = await page.evaluate(() => Number((document.querySelector('#nav .badge') || {}).textContent || 0));
  await page.getByRole('button', { name: '刪除 deadline' }).click();
  await page.locator('dialog[open] .btn.danger').click();
  await waitToast(page, /已刪除 deadline/);
  await syncNow(page);
  await syncNow(page);
  const s = await getState(page);
  assert.deepEqual(s.week.done, { read: true }, '取消的那一項沒有被勾回來');
  assert.deepEqual(s.custom, []);
  assert.equal(s.cards['my:deadline'], undefined, '卡片沒有從雲端跑回來');
  assert.deepEqual(cloudOf(gh).week.done, { read: true });
  assert.equal(cloudOf(gh).cards['my:deadline'], undefined);
  await goto(page, '');
  await page.waitForSelector('.hero');
  assert.equal(await talk.isChecked(), false);
  const dueAfter = await page.evaluate(() => Number((document.querySelector('#nav .badge') || {}).textContent || 0));
  assert.equal(dueAfter, dueBefore - 1, '待複習的數字少了被刪掉的那一張');
  assert.deepEqual(errors, []);
  await context.close();
});

test('設定頁開著時同步帶進新資料，之後調語速還是存得進去', { timeout: 120000 }, async () => {
  const gh = fakeGitHub();
  const remote = rich();
  remote.lessonN = 12;   // 雲端比這台裝置新，同步時這台裝置的進度會整份換掉
  gh.gists.set('gist1', { [FILE]: JSON.stringify(remote) });
  const { page, context, errors } = await open(env.browser, env.url, { state: rich(), device: quiet, sync: { token: 'good-token', gist: 'gist1' }, path: null });
  await context.route('https://api.github.com/**', gh.handler);
  await page.goto(env.url + '#/settings/voice');
  await waitState(page, (s) => s.lessonN === 12);
  const slider = page.locator('#set-voice input[type="range"]').first();
  await slider.evaluate((el) => { el.value = '0.5'; el.dispatchEvent(new Event('input', { bubbles: true })); });
  await waitState(page, (s) => s.settings.rate === 0.5);
  assert.equal(await page.locator('#set-voice output').first().textContent(), '0.5');
  // 實際唸出來也用新的語速
  await page.evaluate(() => { window.__rates = []; const real = window.speechSynthesis.speak; window.speechSynthesis.speak = (u) => { window.__rates.push(u.rate); real(u); }; });
  await page.locator('#set-voice').getByRole('button', { name: '試聽' }).click();
  assert.deepEqual(await page.evaluate(() => window.__rates), [0.5]);
  // 開關和數字欄位也一樣
  await page.getByRole('switch', { name: /標出容易聽不見的字尾/ }).click();
  await waitState(page, (s) => s.settings.marks === false);
  assert.deepEqual(errors, []);
  await context.close();
});

// ---------- 升級後的卡片 ----------
test('第三版學過、第四版改成英式拼字的字：紀錄接得上，待複習的數字和實際的卡片一致', async () => {
  const due = (k) => ({ ivl: 3, ease: 2.5, reps: 2, due: today() - k, t: 5 + k });
  const v3 = {
    start: dayString(today() - 30), lessonN: 60, lessonDate: dayString(today() - 1),
    settings: { onboarded: true, accent: 'GB', rate: 0.8, pitch: 0.9, voice: '', newPerDay: 0, showZh: true, marks: true, daily: 60 },
    cards: { name: due(1), practice: due(1), neighbor: due(1), realize: due(-3), behavior: due(2), analyze: due(0) },
    custom: [], log: {},
  };
  const { page, context, errors } = await open(env.browser, env.url, { state: v3, device: quiet });
  await page.waitForSelector('.hero');
  assert.equal(await page.locator('#nav .badge').textContent(), '5', '5 張到期（realise 還沒到期）');
  await goto(page, 'words');
  assert.equal(await page.locator('.due-hero .num').textContent(), '5');
  await goto(page, 'wordlist');
  for (const w of ['neighbour', 'realise', 'behaviour', 'analyse', 'practise']) {
    await page.getByLabel('搜尋單字').fill(w);
    const row = page.locator('.wrow').filter({ has: page.locator('.word', { hasText: new RegExp(`^${w}$`) }) });
    assert.equal(/未學/.test(await row.textContent()), false, `${w} 的學習紀錄接上了`);
  }
  // 把 5 張複習完，數字歸零
  await goto(page, 'review');
  for (let k = 0; k < 5; k++) {
    await page.locator('.stage-bar .btn.primary').click();
    await page.locator('.grades button').nth(2).click();
  }
  await page.waitForSelector('.finish');
  assert.match(await h1(page).textContent(), /複習完成了/);
  await goto(page, '');
  await page.waitForSelector('.hero');
  assert.equal(await page.locator('#nav .badge').count(), 0, '複習完之後沒有殘留的數字');
  assert.deepEqual(errors, []);
  await context.close();
});

// ---------- 兩個視窗 ----------
test('同一台裝置開兩個視窗：互相看得到對方的進度，舊的不會蓋掉新的', { timeout: 120000 }, async () => {
  const a = await open(env.browser, env.url, { state: rich(), device: quiet });
  await a.page.waitForSelector('.hero');
  const b = await a.context.newPage();   // 同一個瀏覽器的第二個分頁，共用儲存空間
  const errs = [];
  b.on('pageerror', (e) => errs.push(e.message));
  await b.goto(env.url + '#/words');
  await b.waitForSelector('.due-hero, .empty');
  // 視窗 A 加一個自訂單字
  await goto(a.page, 'wordlist');
  await a.page.getByRole('button', { name: '加入' }).click();
  await a.page.locator('dialog[open]').getByLabel('英文單字').fill('zeitgeist');
  await a.page.locator('dialog[open]').getByLabel('中文意思').fill('時代精神');
  await a.page.locator('dialog[open]').getByRole('button', { name: '加入' }).click();
  await waitState(a.page, (s) => s.custom.some((c) => c.word === 'zeitgeist'));
  // 視窗 B 的畫面自己更新（自訂單字從 1 個變 2 個）
  await b.getByText('2 個。會優先排進每日複習').waitFor();
  // 視窗 B 做一件會存檔的事：到首頁把每週練習打勾
  await goto(b, '');
  await b.waitForSelector('.hero');
  await b.getByRole('checkbox', { name: /看開英文字幕的短片/ }).check();
  await waitState(b, (s) => !!(s.week && s.week.done.video));
  const s = await getState(b);
  assert.ok(s.custom.some((c) => c.word === 'zeitgeist'), 'A 加的單字還在');
  assert.equal(s.lessonN, 9);
  // 視窗 A 清除全部進度，視窗 B 不會把舊進度存回來
  await goto(a.page, 'settings/data');
  await a.page.getByRole('button', { name: '清除全部進度' }).click();
  await a.page.locator('dialog[open] .btn.danger').click();
  await a.page.waitForSelector('.stage');
  await b.getByRole('heading', { name: '先說清楚目標' }).waitFor();   // B 的首頁跟著回到開始設定
  await b.getByRole('button', { name: '略過設定' }).click();
  await b.waitForSelector('.hero');
  const wiped = await getState(b);
  assert.equal(wiped.lessonN, 0);
  assert.deepEqual(wiped.cards, {});
  assert.deepEqual(wiped.custom, []);
  assert.deepEqual(a.errors, []);
  assert.deepEqual(errs, []);
  await a.context.close();
});

// ---------- 輸入 ----------
test('用注音輸入法選字時按 Enter 是確認選字，不會把表單送出', async () => {
  const { page, context, errors } = await open(env.browser, env.url, { state: onboarded(), device: quiet, path: '#/wordlist' });
  await page.getByRole('button', { name: '加入' }).click();
  const dlg = page.locator('dialog[open]');
  await dlg.getByLabel('英文單字').fill('deadline');
  const zh = dlg.getByLabel('中文意思');
  await zh.fill('ㄐㄧㄝˊ');
  // 選字中的 Enter：瀏覽器會標記 isComposing，有些瀏覽器只給 keyCode 229
  const prevented = await zh.evaluate((el) => [
    new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true }),
    new KeyboardEvent('keydown', { key: 'Enter', keyCode: 229, bubbles: true, cancelable: true }),
  ].map((e) => !el.dispatchEvent(e)));
  assert.deepEqual(prevented, [false, false], '沒有被當成送出');
  assert.equal(await dlg.count(), 1, '面板還開著');
  assert.deepEqual(((await getState(page)) || {}).custom || [], []);
  await zh.fill('截止日');
  await zh.press('Enter');
  await waitToast(page, /已加入 deadline/);
  assert.deepEqual((await getState(page)).custom.map((c) => [c.word, c.zh]), [['deadline', '截止日']]);
  // 聽寫也一樣：選字中的 Enter 不會提早對答案
  await goto(page, 'dictation');
  const input = page.getByLabel('你聽到的句子');
  await input.fill('ㄏㄜ');
  await input.evaluate((el) => { el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true })); });
  assert.equal(await page.locator('.result:not([hidden])').count(), 0, '還沒對答案');
  assert.equal(await input.evaluate((el) => el.readOnly), false);
  await input.press('Enter');
  await page.locator('.result:not([hidden])').waitFor();
  assert.deepEqual(errors, []);
  await context.close();
});

test('有重音符號的字：聽寫時打 cafe 算對，點 café 查得到整個字', async () => {
  // 找一篇 café 後面直接接標點或空白的短文（é 在字尾時最容易被當成標點切掉）
  const END = /café(?![a-z])/;
  const unit = UNITS.find((u) => u.read.text.some((t) => END.test(t[0])));
  assert.ok(unit, '有一篇短文裡出現 café');
  const { page, context, errors } = await open(env.browser, env.url, { state: onboarded({ lessonN: 96 }), device: quiet, path: '#/read/' + unit.n });
  await page.waitForSelector('.stage');
  const word = page.locator('.en.tap .w', { hasText: END }).first();
  await word.click();
  const dlg = page.locator('dialog[open]');
  await dlg.waitFor();
  assert.equal(await dlg.locator('.flash-word').textContent(), 'café');
  assert.equal(/內建的小字典沒有這個字/.test(await dlg.textContent()), false);
  assert.equal((await page.evaluate(() => window.__spoken)).at(-1), 'café', '唸的是整個字，不是 caf');
  // 核對聽寫用的比對：畫面上的對錯標示
  const marks = await page.evaluate(async () => {
    const { diffText } = await import('./js/ui/components.js');
    const r = diffText('The supermarket is between a café and a bank.', 'the supermarket is between a cafe and a bank');
    return { score: r.score, miss: r.el.querySelectorAll('.miss').length };
  });
  assert.deepEqual(marks, { score: 100, miss: 0 });
  assert.deepEqual(errors, []);
  await context.close();
});

// ---------- 畫面不被打斷 ----------
test('開始設定做到一半，瀏覽器通知可以安裝或同步帶進資料，不會跳回第一步', async () => {
  const { page, context, errors } = await open(env.browser, env.url, { device: quiet });
  await page.getByRole('button', { name: '下一步' }).click();
  assert.match(await page.locator('.stage-head .kicker').textContent(), /2 \/ 3/);
  await page.evaluate(() => { window.dispatchEvent(new Event('beforeinstallprompt')); });
  await page.waitForTimeout(50);
  assert.match(await page.locator('.stage-head .kicker').textContent(), /2 \/ 3/, '收到可安裝通知後還在第二步');
  // 另一個視窗存了進度（也會讓首頁重畫）
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('english-coach-v1') || '{}');
    window.dispatchEvent(new StorageEvent('storage', { key: 'english-coach-v1', newValue: JSON.stringify(s) }));
  });
  await page.waitForTimeout(50);
  assert.match(await page.locator('.stage-head .kicker').textContent(), /2 \/ 3/);
  await page.getByRole('button', { name: '下一步' }).click();
  assert.match(await page.locator('.stage-head .kicker').textContent(), /3 \/ 3/);
  assert.deepEqual(errors, []);
  await context.close();
});

test('全部播放時點字查意思：播放停下來，不會在查字面板後面繼續唸', async () => {
  const { page, context, errors } = await open(env.browser, env.url, { state: onboarded(), device: quiet, path: '#/talk/d1' });
  await page.waitForSelector('.chat');
  const all = page.getByRole('button', { name: '全部播放' });
  // 按下全部播放，第一句還在唸的時候馬上點句子裡的字
  await page.evaluate(() => {
    [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === '全部播放').click();
    document.querySelector('.chat .en.tap .w').click();
  });
  const dlg = page.locator('dialog[open]');
  await dlg.waitFor();
  await page.waitForTimeout(1200);   // 夠原本的程式再唸好幾句
  const spoken = await page.evaluate(() => window.__spoken);
  assert.equal(spoken.length, 2, `只唸了第一句和被點的字，實際：${JSON.stringify(spoken)}`);
  assert.equal(await all.count(), 1, '按鈕回到「全部播放」');
  assert.equal(await page.locator('.chat .now').count(), 0, '沒有句子還標著「正在唸」');
  await dlg.getByRole('button', { name: '關閉' }).click();
  // 關掉面板後再按一次，可以從頭播放到完
  await all.click();
  await page.getByRole('button', { name: '停止' }).waitFor();
  await all.waitFor({ timeout: 15000 });
  assert.ok((await page.evaluate(() => window.__spoken)).length >= 2 + UNITS[0].lines.length);
  // 有些瀏覽器不會通知「被取消的聲音結束了」：播放一樣要停下來，按鈕不能卡在「停止」
  const spokenBefore = await page.evaluate(() => { window.__silentCancel = true; return window.__spoken.length; });
  await page.evaluate(() => {
    [...document.querySelectorAll('button')].find((b) => b.textContent.trim() === '全部播放').click();
    document.querySelector('.chat .en.tap .w').click();
  });
  await dlg.waitFor();
  await page.waitForTimeout(600);
  assert.equal((await page.evaluate(() => window.__spoken)).length, spokenBefore + 2);
  assert.equal(await all.count(), 1, '按鈕回到「全部播放」');
  assert.equal(await page.locator('.playing').count(), 0, '沒有按鈕還顯示成播放中');
  assert.deepEqual(errors, []);
  await context.close();
});
