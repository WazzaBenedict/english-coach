// 首頁（今日）與第一次開啟時的開始設定。
import { h, add, icon } from '../ui/dom.js';
import { btn, linkBtn, card, note, segs, bar, enText, speak, sayText } from '../ui/components.js';
import { go } from '../ui/router.js';
import { createStage } from '../ui/stage.js';
import { canInstall, isIOS, isStandalone, promptInstall } from '../ui/install.js';
import { S, device, saveDevice, saveSettings, streak, isActive, currentWeek, weekDone, setWeekDone } from '../core/store.js';
import { dateStr, dayNum, dayToStr, on } from '../core/util.js';
import { wordStats } from '../core/srs.js';
import { TOTAL_LESSONS, UNITS, lessonState, lessonContent, lessonMinutes, lessonKind, bookOf } from '../core/course.js';
import { TTS } from '../core/speech.js';
import { isGB } from '../core/words.js';
import { Sync } from '../core/sync.js';
import { TIPS } from '../../content/plan.js';

/** 每週在 App 以外要做的三件事（依據：延伸閱讀、字幕影片、對話練習的統合研究，以及學成者的共同經驗） */
export const WEEKLY = [
  ['talk', '和真人或 AI 用英文「說」一次', '線上家教、語言交換或 AI 語音對話，視訊優先。先說明你的聽力狀況。'],
  ['read', '邊聽邊讀簡單的英文 3 次', '例如 British Council LearnEnglish 的 A1 文章，或 BBC Learning English 附逐字稿的節目。'],
  ['video', '看開英文字幕的短片 3 次', '先看字幕懂內容，再看一次注意說話的人的嘴型。'],
];

const TEST_SENTENCE = 'Could you speak a little slower, please?';
const DAILY = [
  [30, '30 分鐘', '只上核心課。進度會比三個月開口的目標慢一些。'],
  [60, '1 小時', '核心課加複習和自由練習。'],
  [90, '1.5 小時', '跟得上三個月開口的目標。'],
  [120, '2 小時以上', '核心課加閱讀、字幕影片和真人對話。'],
];

// ---------- 開始設定 ----------
export function startView(ctx) {
  ctx.mode('focus');
  ctx.title('開始設定');
  // 設定一律從 S.settings 讀寫，不另外存參考：同步合併後 S 會整個換掉
  const again = !!S.settings.onboarded;
  let step = 0;

  const finish = (toLesson) => {
    TTS.stop();
    S.settings.onboarded = true;
    if (!S.settings.daily) S.settings.daily = 60;
    saveSettings();
    device.seen = 4;
    saveDevice();
    go(again ? '#/settings' : toLesson ? '#/lesson' : '#/');
  };
  const stage = createStage(ctx.root, { label: '開始設定', closeLabel: again ? '回設定' : '略過設定', onclose: () => finish(false) });
  ctx.onLeave(() => stage.destroy());

  const pick = (label, desc, pressed, onclick, role) => h('button.pick', { type: 'button', [role ? 'aria-checked' : 'aria-pressed']: String(pressed), role: role || null, onclick },
    h('span.grow', h('span.t', label), desc ? h('span.d', desc) : null), h('span.mark', icon('check')));

  const pages = [
    (sc) => {
      sc.head({ kicker: '開始設定 1 / 3', title: '先說清楚目標', hint: '這個 App 每天帶你上一堂課，照順序做完就好，不用自己挑功能。' });
      sc.set(
        card(
          h('div.goal', h('div.when', '3 個月'), h('div', '能用慢速、簡單的句子和有耐心的外國人對話。', h('b', '做得到。'))),
          h('div.goal', h('div.when', '1 年'), h('div', '日常話題大致能溝通，約 IELTS 4.5 到 5.5。')),
          h('div.goal', h('div.when', '之後'), h('div', 'IELTS 8.5 等於接近母語者的程度，從基礎出發通常需要好幾年。它是方向，每個階段的小目標才是每天的動力。'))),
        h('p.small.muted', '依據：劍橋英語的參考時數，從零到 A2 約 180 到 200 小時，到 B1 約 350 到 400 小時。這只是參考值，中文母語者通常要更久。'),
        note('這套課程特別照顧聽力：所有聲音都有文字，容易聽不見的字尾會畫底線，辨音不計分，語音辨識只當參考。', { icon: 'ear', tone: 'info' }));
      sc.bar({ primary: { label: '下一步', onclick: () => show(1) } });
    },
    (sc) => {
      sc.head({ kicker: '開始設定 2 / 3', title: '每天要花多少時間？', hint: '選一個做得到的。固定時間、固定地點最容易養成習慣。休息一天不會中斷紀錄。' });
      const draw = () => sc.set(h('div.stack', { role: 'group', 'aria-label': '每天的學習時間' },
        DAILY.map(([m, t, d]) => pick(t, d, (S.settings.daily || 60) === m, () => { S.settings.daily = m; saveSettings(); draw(); }))));
      draw();
      sc.bar({ secondary: [{ label: '上一步', onclick: () => show(0) }], primary: { label: '下一步', onclick: () => { if (!S.settings.daily) { S.settings.daily = 60; saveSettings(); } show(2); } } });
    },
    (sc) => {
      sc.head({ kicker: '開始設定 3 / 3', title: '選一個你聽得最清楚的聲音', hint: '請先戴上耳機或助聽器。每個聲音都試聽，選最清楚的；低沉的聲音通常比較容易聽到 s 這類高頻音。之後可以在設定裡更改。' });
      const draw = () => {
        const sample = enText(TEST_SENTENCE, { cls: 'lg', tap: false });
        const list = TTS.list();
        const rateOut = h('output', String(S.settings.rate));
        const rate = h('input', { type: 'range', min: '0.4', max: '1.2', step: '0.05', value: String(S.settings.rate), 'aria-label': '語速',
          oninput: (e) => { S.settings.rate = Number(e.target.value); rateOut.textContent = String(S.settings.rate); saveSettings(); },
          onchange: () => speak(sample) });
        const voices = list.length
          ? h('div.stack', { role: 'radiogroup', 'aria-label': '語音' }, list.map((v) => pick(v.name, v.localService ? '裝置內建，離線也能用' : '需要網路', v.name === TTS.voice()?.name, () => { device.voice = v.name; saveDevice(); draw(); speak(sample); }, 'radio')))
          : note(TTS.ok
            ? `這台裝置沒有找到${isGB() ? '英國' : '美國'}口音的語音，會由瀏覽器自動選擇。電腦建議用 Edge 或 Chrome；手機可到系統的「文字轉語音」設定下載 English (${isGB() ? 'United Kingdom' : 'United States'})。`
            : '這個瀏覽器不支援語音朗讀，請改用 Chrome、Edge 或 Safari。', { icon: 'info', tone: 'info' });
        sc.set(
          card(sample, h('div.row', sayText('試聽', sample, { kind: 'tonal', main: true }), sayText('慢速', sample, { slow: true }))),
          voices,
          card(h('label.field', h('span.kv', h('span', '語速'), rateOut), rate, h('small', '數字越小越慢。聽懂之後再慢慢加快。'))));
      };
      draw();
      sc.onLeave(on('voices', () => { if (sc.alive()) draw(); }));
      sc.bar({ secondary: [{ label: '上一步', onclick: () => show(1) }], primary: { label: again ? '完成' : '開始第一課', onclick: () => finish(true) } });
    },
  ];

  function show(k) {
    step = k;
    stage.progress(step, pages.length, `${step + 1} / ${pages.length}`);
    stage.step(pages[step]);
  }
  show(0);
}

// ---------- 首頁 ----------
function greeting() {
  const d = new Date();
  const hr = d.getHours();
  const hello = hr < 5 ? '夜深了' : hr < 11 ? '早安' : hr < 18 ? '午安' : '晚安';
  return { hello, date: `${d.getMonth() + 1} 月 ${d.getDate()} 日 星期${'日一二三四五六'[d.getDay()]}` };
}

function hero(st, c, doneToday) {
  const title = c.mode === 'review' ? `複習課：${c.unit.title}` : `單元 ${c.u + 1}：${c.unit.title}`;
  return h('section.hero', { 'aria-label': '今天的課' },
    doneToday ? h('span.done-chip', icon('check'), '今天的課完成了') : null,
    h('div.kicker', `${doneToday ? '下一課' : '今天的課'} · 第 ${st.n} 課`),
    h('h2', title),
    h('p', c.unit.cando),
    h('div.meta', h('span', icon('book-open'), lessonKind(st.n)), h('span', icon('clock'), `約 ${lessonMinutes(st.types)} 分鐘`), h('span', icon('list-checks'), `${st.types.length} 個練習`)),
    st.started ? segs(st.types.length, st.i) : null,
    linkBtn(st.started ? `繼續上課（${st.i + 1} / ${st.types.length}）` : doneToday ? '再上一堂' : '開始上課', '#/lesson', { kind: 'go', size: 'lg', block: true, icon: 'play' }),
    doneToday ? null : h('a.sub-link', { href: '#/lesson/mini' }, '今天很忙？做 5 分鐘版'));
}

function weekStrip() {
  const today = dayNum();
  const monday = today - ((today + 3) % 7);
  const days = ['一', '二', '三', '四', '五', '六', '日'].map((label, k) => ({ label, dn: monday + k, on: isActive(dayToStr(monday + k)) }));
  const count = days.filter((d) => d.on).length;
  return h('section.card.stack',
    h('div.row.between', h('h2', '這一週'), h('span.small.muted', `練習了 ${count} 天`)),
    h('div.week', { role: 'img', 'aria-label': `這一週練習了 ${count} 天` }, days.map((d) =>
      h('div.day' + (d.on ? '.on' : '') + (d.dn === today ? '.today' : ''), h('span.dot', d.on ? icon('check') : null), h('span', d.label)))));
}

const stat = (href, ico, value, label) => h('a.stat', { href }, icon(ico), h('b', String(value)), h('span', label));
const tile = (href, ico, tone, title, sub) => h('a.qa', { href }, h('span.tile-ico' + (tone ? '.' + tone : ''), icon(ico)), h('span', h('span.title', { style: { display: 'block' } }, title), h('span.sub', sub)));

// 關掉一個提示之後，這次開啟 App 期間不再接著跳下一個，免得一直被打擾
let bannersQuiet = false;

function banners(ctx) {
  const out = [];
  if (bannersQuiet) return out;
  const dismiss = (key, value) => () => { device[key] = value; saveDevice(); bannersQuiet = true; ctx.redraw(); };
  if (device.seen !== 4) {
    out.push(h('section.banner', icon('sparkles'), h('div.grow',
      h('b', 'English Coach 更新了'),
      h('p.small', '新的畫面、課程地圖、學習統計、深色模式，句子裡的每個英文字都能點來查意思。課程多了第三冊和 12 個主題字包，答錯的題目會自動排回來再練。你的進度都還在。'),
      h('div.acts', btn('知道了', { size: 'sm', kind: 'primary', onclick: dismiss('seen', 4) }), linkBtn('看課程地圖', '#/course', { size: 'sm', onclick: () => { device.seen = 4; saveDevice(); } })))));
    return out;
  }
  if (!Sync.on && (S.lessonN || 0) >= 4 && !device.syncHint) {
    out.push(h('section.banner', icon('cloud'), h('div.grow',
      h('b', '開啟同步，換裝置也不怕進度不見'),
      h('p.small', '目前進度只存在這台裝置的瀏覽器裡。同步會把進度存到你自己的 GitHub 私人空間。'),
      h('div.acts', linkBtn('去設定', '#/settings/sync', { size: 'sm', kind: 'primary' }), btn('先不用', { size: 'sm', onclick: dismiss('syncHint', 1) })))));
  } else if (!isStandalone() && !device.installHint && (S.lessonN || 0) >= 1 && (canInstall() || isIOS())) {
    out.push(h('section.banner', icon('smartphone'), h('div.grow',
      h('b', '把 App 加到主畫面'),
      h('p.small', canInstall() ? '像一般 App 一樣從主畫面開啟，沒有網路也能上課。' : '在 Safari 按下方的分享鍵，再選「加入主畫面」。之後就能像一般 App 一樣開啟，沒有網路也能上課。'),
      h('div.acts', canInstall() ? btn('安裝', { size: 'sm', kind: 'primary', onclick: async () => { await promptInstall(); device.installHint = 1; saveDevice(); ctx.redraw(); } }) : null, btn(canInstall() ? '先不用' : '知道了', { size: 'sm', onclick: dismiss('installHint', 1) })))));
  }
  return out;
}

export function homeView(ctx) {
  if (!S.settings.onboarded) { startView(ctx); return; }
  const st = lessonState();
  const c = lessonContent(st.n);
  const ws = wordStats();
  const doneToday = S.lessonDate === dateStr();
  const done = Math.min(S.lessonN || 0, TOTAL_LESSONS);
  const g = greeting();
  const run = streak();
  const book = bookOf(c.unit);
  const weekly = weekDone();

  add(ctx.root,
    h('header.greet',
      h('div', h('h1', { tabindex: '-1' }, g.hello), h('div.date', `${g.date} · 第 ${currentWeek()} 週`)),
      h('a.chip' + (run ? '' : '.off'), { href: '#/stats', 'aria-label': `連續學習 ${run} 天，看統計` }, icon('flame'), `${run} 天`)),
    ...banners(ctx),
    hero(st, c, doneToday),
    weekStrip(),
    h('div.stats', stat('#/stats', 'flame', run, '連續天數'), stat('#/words', 'layers', ws.learned, '已學單字'), stat('#/words', 'message-circle', ws.chunks, '會說的句子')),
    h('div.section-title', h('h2', doneToday ? '還有時間？延伸練習' : '自由練習'), h('a.small', { href: '#/practice' }, '全部練習')),
    h('div.grid',
      tile(ws.due ? '#/review' : '#/words', 'layers', '', '單字複習', ws.due ? `待複習 ${ws.due} 張` : '今天沒有要複習的卡片'),
      tile('#/sos', 'life-buoy', 'bad', '救急句', '聽不懂時馬上能用的 12 句'),
      tile('#/numbers', 'hash', 'accent', '數字聽力', '十五還是五十？價錢、時間、日期'),
      tile('#/talk', 'messages-square', 'ok', '會話場景', '自由跟讀任何場景')),
    h('section.card.stack',
      h('div.row.between', h('h2', `${book.title}：${book.sub}`), h('span.small.muted', `${done} / ${TOTAL_LESSONS} 課`)),
      bar(done / TOTAL_LESSONS, '課程進度'),
      h('p.small.muted', done >= TOTAL_LESSONS ? `${UNITS.length} 個單元都上完了，現在每天是複習課。` : `共 ${UNITS.length} 個單元 ${TOTAL_LESSONS} 課。每天一課，大約 ${Math.ceil((TOTAL_LESSONS - done) / 6)} 週後全部完成。`, ' ', h('a', { href: '#/course' }, '看課程地圖'))),
    h('section.card.stack.sm',
      h('h2', '這週在 App 以外'),
      h('p.small.muted', 'App 只是一部分。學成的人都靠大量接觸和開口，每週把這三件事做完。'),
      h('div', WEEKLY.map(([k, t, d]) => h('label.check', h('input', { type: 'checkbox', checked: !!weekly[k], onchange: (e) => setWeekDone(k, e.target.checked) }), h('span', h('span', { style: { display: 'block', fontWeight: '650' } }, t), h('span.small.muted', d)))))),
    note(TIPS[dayNum() % TIPS.length]));
}
