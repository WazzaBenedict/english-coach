// IELTS：考試介紹、聽障考生安排、口說練習、寫作練習。
import { h, add, mount } from '../ui/dom.js';
import { btn, back, card, note, pageHead, seg, pill, enText, sayPair } from '../ui/components.js';
import { go } from '../ui/router.js';
import { toast } from '../ui/sheet.js';
import { S, save, markTask } from '../core/store.js';
import { TTS, SR, startListening, stopListening } from '../core/speech.js';
import { loc } from '../core/words.js';
import { normWords } from '../core/text.js';
import { fmtTime, pick } from '../core/util.js';
import { IELTS } from '../../content/ielts.js';

const TABS = [['info', '考試介紹'], ['access', '聽障安排'], ['speak', '口說'], ['write', '寫作']];

function infoTab(root) {
  add(root,
    note('研究顯示，程度還沒到 B1 時練考題的效益很低。建議先把每日課程上完，到第四階段再開始 IELTS 專項練習。', { tone: 'info', icon: 'info' }),
    card(h('table', IELTS.intro.map((r) => h('tr', h('th', { scope: 'row' }, r[0]), h('td', r[1]))))),
    h('h2', '分數對照'),
    card(h('table', h('tr', h('th', { scope: 'col' }, '分數'), h('th', { scope: 'col' }, 'CEFR'), h('th', { scope: 'col' }, '程度')),
      IELTS.bands.map((r) => h('tr', h('td', h('b', r[0])), h('td', r[1]), h('td', r[2]))))),
    note('閱讀和聽力的模擬題請使用官方資源：ielts.org 的 Sample test questions，以及劍橋出版的 Cambridge IELTS 系列。每做完一份就把生字加進自訂單字。'));
}

function accessTab(root) {
  add(root,
    card(h('ul', IELTS.access.map((t) => h('li', t)))),
    h('p.small.muted', '以上是一般情況，各考場的規定可能不同也可能更新。報名前請直接向考場確認。'));
}

function speakTab(root, ctx) {
  let part = 'Part 1';
  let q = pick(IELTS.speak[part]);
  let text = '';
  let secs = 0;
  let timer = null;
  let live = false;
  const stop = () => { clearInterval(timer); timer = null; stopListening(); };
  ctx.onLeave(stop);
  const box = h('div.stack.lg');
  add(root, box);
  const stats = () => { const n = normWords(text).length; return `${n} 個字 · 每分鐘 ${secs ? Math.round((n / secs) * 60) : 0} 字`; };

  const draw = () => {
    const en = enText(q, { cls: 'lg' });
    const clock = h('span.timer', { role: 'timer' }, fmtTime(secs));
    const words = h('div');
    const meta = h('div.small.muted');
    const out = h('div.result', { hidden: !text }, words, meta);
    words.textContent = text;
    meta.textContent = stats();
    const finish = () => { live = false; stop(); markTask('speak'); draw(); };
    const rec = btn(live ? '停止' : '開始回答', { kind: live ? 'danger' : 'primary', icon: live ? 'square' : 'mic', onclick: () => {
      if (live) { finish(); return; }
      TTS.stop();
      live = true; text = ''; secs = 0;
      draw();
    } });
    mount(box,
      seg(Object.keys(IELTS.speak).map((k) => [k, k]), part, (k) => { stop(); live = false; part = k; q = pick(IELTS.speak[part]); text = ''; secs = 0; draw(); }, '口說的部分'),
      card(h('div.stack', en,
        h('div.row', sayPair(en), btn('換一題', { size: 'sm', icon: 'shuffle', onclick: () => { stop(); live = false; q = pick(IELTS.speak[part].filter((x) => x !== q)); text = ''; secs = 0; draw(); } })),
        note(IELTS.speakTips[part]),
        h('div.row.between', clock, rec),
        out,
        h('p.small.muted', '你說的話會即時轉成文字。流利的英文大約每分鐘 120 到 150 字，初期能到 60 到 80 字就很好。', SR ? '' : '這個瀏覽器不支援語音辨識，可以只用計時器練習。'))));
    if (!live) return;
    timer = setInterval(() => { secs++; clock.textContent = fmtTime(secs); }, 1000);
    if (SR) {
      startListening({
        continuous: true,
        onfinal: (s) => { text += (text ? ' ' : '') + s; out.hidden = false; words.textContent = text; meta.textContent = stats(); },
        onstate: (on) => { if (!on && live) finish(); },
      });
    }
  };
  draw();
}

function writeTab(root, ctx) {
  let idx = 0;
  let left = 40 * 60;
  let timer = null;
  ctx.onLeave(() => clearInterval(timer));
  const box = h('div.stack.lg');
  add(root, box);

  const draw = () => {
    const prompt = loc(IELTS.write[idx]);
    const clock = h('span.timer', { role: 'timer' }, fmtTime(Math.max(0, left)));
    const wc = pill('0 字');
    const ta = h('textarea', { lang: 'en', spellcheck: 'true', placeholder: '在這裡寫作，內容會自動儲存。目標 250 字以上。', 'aria-label': '你的文章' });
    ta.value = S.essays[idx] || '';
    const count = () => { const n = normWords(ta.value).length; wc.textContent = `${n} 字`; wc.classList.toggle('ok', n >= 250); };
    ta.addEventListener('input', () => { S.essays[idx] = ta.value; S.essayT[idx] = Date.now(); save(); count(); });
    count();
    const tm = btn(timer ? '暫停' : left < 40 * 60 ? '繼續計時' : '開始計時 40 分鐘', { size: 'sm', icon: 'timer', onclick: () => {
      if (timer) { clearInterval(timer); timer = null; }
      else {
        if (left <= 0) left = 40 * 60;
        timer = setInterval(() => {
          left--;
          clock.textContent = fmtTime(Math.max(0, left));
          if (left <= 0) { clearInterval(timer); timer = null; toast('時間到'); tm.querySelector('span').textContent = '重新計時'; }
        }, 1000);
      }
      tm.querySelector('span').textContent = timer ? '暫停' : '繼續計時';
    } });
    const select = h('select', { 'aria-label': '題目', onchange: (e) => { idx = Number(e.target.value); draw(); } },
      IELTS.write.map((p, i) => h('option', { value: String(i), selected: i === idx }, `${i + 1}. ${loc(p).slice(0, 60)}…`)));
    const copy = () => {
      const all = `IELTS Writing Task 2\n\n${prompt}\n\n${ta.value}`;
      const fail = () => toast('複製失敗，請手動選取');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(all).then(() => toast('已複製題目和文章'), fail); else fail();
    };
    mount(box,
      h('label.field', h('span', '題目（Task 2）'), select),
      card(h('div.stack', h('p.en', { lang: 'en' }, prompt),
        h('details', h('summary', '四段式結構與句型'),
          h('table', IELTS.writeTemplate.map((r) => h('tr', h('td', h('b', r[0]), h('br'), r[1], h('br'), h('span.muted', { lang: 'en' }, r[2])))))))),
      h('div.row.between', clock, h('div.row', tm, wc)),
      ta,
      h('div.row', btn('完成並標記今日任務', { kind: 'primary', onclick: () => { markTask('write'); toast('已標記完成'); } }), btn('複製文章', { icon: 'copy', onclick: copy })),
      h('p.small.muted', '寫完後可以把文章貼給 AI，請它依 IELTS 評分標準給分數和修改建議。'));
  };
  draw();
}

export function ieltsView(ctx) {
  const tab = TABS.some((t) => t[0] === ctx.args[0]) ? ctx.args[0] : 'info';
  add(ctx.root,
    back('練習', '#/practice'),
    pageHead('IELTS'),
    seg(TABS, tab, (k) => go('#/ielts/' + k), 'IELTS 的內容'));
  ({ info: infoTab, access: accessTab, speak: speakTab, write: writeTab })[tab](ctx.root, ctx);
}
