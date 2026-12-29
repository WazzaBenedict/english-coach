// 「我的」：統計、學習路線、設定。
import { h, add, icon } from '../ui/dom.js';
import { btn, linkBtn, back, card, pill, note, pageHead, item, list, seg, field, toggle, bar, enText, speak, sayText } from '../ui/components.js';
import { go } from '../ui/router.js';
import { confirmSheet, toast } from '../ui/sheet.js';
import { setTheme, setScale } from '../ui/shell.js';
import { S, BACKUP_KEY, device, saveDevice, saveSettings, save, replaceState, restore, resetAll, isBackup, streak, totals, isActive, currentWeek, currentPhase } from '../core/store.js';
import { dateStr, dayNum, dayToStr, pad, on } from '../core/util.js';
import { wordStats } from '../core/srs.js';
import { UNITS, TOTAL_LESSONS } from '../core/course.js';
import { TTS } from '../core/speech.js';
import { isGB } from '../core/words.js';
import { Sync } from '../core/sync.js';
import { importStates } from '../core/state.js';
import { PHASES } from '../../content/plan.js';
import { weakPairs } from './practice.js';

export const APP_VERSION = '4.0.0';
const TEST_SENTENCE = 'Could you speak a little slower, please?';
const stat = (ico, value, label, unit) => h('div.stat', icon(ico), h('b', String(value), unit ? [' ', h('small', unit)] : null), h('span', label));

function summaryStats() {
  const t = totals();
  return h('div.stats.four',
    stat('flame', streak(), '連續天數'),
    stat('calendar-days', t.days, '練習天數'),
    stat('clock', t.minutes < 60 ? t.minutes : (t.minutes / 60).toFixed(1), '累計學習時間', t.minutes < 60 ? '分' : '時'),
    stat('graduation-cap', Math.min(S.lessonN || 0, TOTAL_LESSONS), '完成課數', `/ ${TOTAL_LESSONS}`));
}

// ---------- 我的 ----------
export function meView(ctx) {
  add(ctx.root,
    pageHead('我的', `第 ${currentWeek()} 週 · 階段「${currentPhase().name}」`),
    summaryStats(),
    list(
      item({ icon: 'chart-column', title: '學習統計', sub: '每天的練習紀錄、每週學習時間、辨音正確率', href: '#/stats' }),
      item({ icon: 'notebook-pen', tone: 'accent', title: '學習報告', sub: '整理你常錯的地方，可以交給 Claude 優化課程', href: '#/report' }),
      item({ icon: 'route', tone: 'ok', title: '學習路線', sub: '四個階段的目標，還有 App 以外要做的事', href: '#/plan' }),
      item({ icon: 'settings', tone: 'plain', title: '設定', sub: '外觀、聲音、提醒、同步與備份', href: '#/settings' })),
    list(
      item({ icon: Sync.on ? 'cloud' : 'cloud-off', tone: Sync.on ? 'ok' : 'plain', title: '跨裝置同步', sub: Sync.on ? Sync.text() : '未開啟。進度目前只存在這台裝置', href: '#/settings/sync' }),
      item({ icon: 'life-buoy', tone: 'bad', title: '聽不懂時的救急句', sub: '12 句，還有給對方看的大字卡', href: '#/sos' })),
    h('p.small.muted.center', `English Coach ${APP_VERSION}`));
}

// ---------- 統計 ----------
const dayInfo = (date) => {
  const l = S.log[date];
  if (!l || !isActive(date)) return { min: 0, level: 0, text: '沒有練習' };
  const min = Math.round((l.sec || 0) / 60);
  const parts = [];
  if (l.done && l.done.lesson) parts.push('上課');
  if (l.done && l.done.mini) parts.push('5 分鐘版');
  if (l.reviews) parts.push(`複習 ${l.reviews} 張`);
  if (min) parts.push(`${min} 分鐘`);
  return { min, level: min >= 25 ? 3 : min >= 10 ? 2 : 1, text: parts.join('、') || '有練習' };
};
const md = (date) => `${Number(date.slice(5, 7))}/${Number(date.slice(8, 10))}`;

function heatmap() {
  const today = dayNum();
  const monday = today - ((today + 3) % 7);
  const weeks = 12;
  const cells = [];
  for (let w = weeks - 1; w >= 0; w--) {
    for (let d = 0; d < 7; d++) {
      const dn = monday - w * 7 + d;
      if (dn > today) { cells.push(h('i.future')); continue; }
      const date = dayToStr(dn);
      const info = dayInfo(date);
      cells.push(h('i' + (info.level ? '.l' + info.level : '') + (dn === today ? '.today' : ''), { title: `${md(date)}：${info.text}` }));
    }
  }
  const recent = [];
  for (let dn = today; dn > today - 14; dn--) {
    const date = dayToStr(dn);
    recent.push(h('tr', h('th', { scope: 'row' }, md(date)), h('td', dayInfo(date).text)));
  }
  return card(h('div.stack',
    h('h2', '最近 12 週'),
    h('div.heat-wrap',
      h('div.heat-days', { 'aria-hidden': 'true' }, ['一', '', '三', '', '五', '', '日'].map((t) => h('span', t))),
      h('div.heat', { role: 'img', 'aria-label': '最近 12 週每天的練習量，顏色越深表示練習越久。下面有最近 14 天的文字紀錄。' }, cells)),
    h('div.heat-legend', { 'aria-hidden': 'true' }, '少', h('i'), h('i.l1'), h('i.l2'), h('i.l3'), '多'),
    h('details', h('summary', icon('chevron-right', 'chev'), '最近 14 天的紀錄'), h('table', recent))));
}

function weeklyBars() {
  const today = dayNum();
  const monday = today - ((today + 3) % 7);
  const weeks = [];
  for (let w = 7; w >= 0; w--) {
    let sec = 0;
    for (let d = 0; d < 7; d++) sec += (S.log[dayToStr(monday - w * 7 + d)] || {}).sec || 0;
    weeks.push({ start: dayToStr(monday - w * 7), min: Math.round(sec / 60), now: w === 0 });
  }
  const max = Math.max(1, ...weeks.map((w) => w.min));
  const top = weeks.reduce((a, b) => (b.min > a.min ? b : a), weeks[0]);
  return card(h('div.stack',
    h('h2', '每週學習時間'),
    h('p.small.muted', '只計算在 App 裡上課和練習的時間，單位是分鐘。'),
    h('div.bars', { role: 'img', 'aria-label': `最近 8 週每週的學習分鐘數。這一週 ${weeks[7].min} 分鐘。下面有完整數字。` }, weeks.map((w) =>
      h('div.col', { title: `${md(w.start)} 這一週：${w.min} 分鐘` },
        (w.now || w === top) && w.min ? h('b', String(w.min)) : null,
        h('i', { style: { height: `${Math.round((w.min / max) * 100)}%` } }),
        h('span', w.now ? '本週' : md(w.start))))),
    h('details', h('summary', icon('chevron-right', 'chev'), '顯示數字'),
      h('table', weeks.map((w) => h('tr', h('th', { scope: 'row' }, `${md(w.start)} 起`), h('td', `${w.min} 分鐘`)))))));
}

export function statsView(ctx) {
  const ws = wordStats();
  const weak = weakPairs(6);
  add(ctx.root,
    back('我的', '#/me'),
    pageHead('學習統計'),
    summaryStats(),
    heatmap(),
    weeklyBars(),
    card(h('div.stack',
      h('h2', '單字'),
      h('div.kv', h('span', '已學'), h('output', `${ws.learned} / ${ws.total}`)),
      bar(ws.total ? ws.learned / ws.total : 0, '已學單字的比例'),
      h('div.kv', h('span', '已經記熟（間隔 21 天以上）'), h('output', String(ws.mature))),
      h('div.kv', h('span', '會說的句子'), h('output', String(ws.chunks))),
      h('div.kv', h('span', '今天待複習'), h('output', String(ws.due))))),
    card(h('div.stack.sm',
      h('h2', '最需要練的辨音'),
      weak.length
        ? weak.map((w) => h('div.meter', h('span', { lang: 'en' }, `${w.p.a} / ${w.p.b}`), bar(w.rate, `${w.p.a} 和 ${w.p.b} 的答對率`), h('span.val', `${Math.round(w.rate * 100)}%`)))
        : h('p.muted', '每一組至少答過 3 次後，這裡會列出答對率最低的組合。'),
      linkBtn('去練辨音', '#/listen', { size: 'sm', icon: 'ear' }))),
    linkBtn('看學習報告', '#/report', { block: true, icon: 'notebook-pen' }));
}

// ---------- 學習路線 ----------
const CANDO = { 3: ['可以', 'ok'], 2: ['差不多', 'ok'], 1: ['再練', 'accent'] };

export function planView(ctx) {
  const w = currentWeek();
  const cur = currentPhase();
  add(ctx.root,
    back('我的', '#/me'),
    pageHead('學習路線'),
    card(h('div.stack.sm', h('div.kv', h('b', `第 ${w} 週 / 52 週`), h('span.small.muted', `開始日 ${S.start}`)), bar(Math.min(1, w / 52), '一年計畫的進度'))),
    note(h('span', h('b', '誠實的時間表：'), '劍橋英語公布的參考時數是從零到 A2 約 180 到 200 小時、到 B1 約 350 到 400 小時（有引導的學習，僅供參考，中文母語者通常要更久）。每天 1.5 到 2 小時，三個月約 135 到 180 小時，達到慢速日常對話是做得到的。一年後的務實落點是 A2+ 到 B1，約 IELTS 4.5 到 5.5。IELTS 8.5 相當於 C2，從基礎出發通常需要好幾年。這個 App 把 8.5 當方向，用每個階段的小目標帶你往前。'), { icon: 'info', tone: 'info' }),
    ...PHASES.map((p, i) => card(h('div.stack.sm',
      h('div.row.between', h('h2', `階段 ${i + 1}：${p.name}`), pill(`第 ${p.weeks[0]}–${p.weeks[1]} 週`, p === cur ? 'brand' : '')),
      h('p.small.muted', p.cefr, p === cur ? ' · 目前階段' : ''),
      h('p', p.goal),
      h('ul', p.focus.map((f) => h('li', f)))))),
    card(h('div.stack.sm', h('h2', '之後：第二年起'), h('p.small.muted', 'B2 → C1 → C2'), h('p', '學術單字、計時模擬考、對照評分標準練寫作和口說。階段目標依序是 IELTS 5.5、6.5、7、8、8.5。'))),
    h('h2', 'App 以外一定要做的事'),
    card(h('ul',
      h('li', h('b', '找人開口說。'), '第 2 週就開始，每週至少一次。學成的人最常後悔的是太晚開口，而且都說「約第一堂課」最難。線上家教請選一對一、安靜、看得到臉的視訊，並先說明聽力狀況；也請對方糾正你。'),
      h('li', h('b', '沒有人可以練時，用 AI 語音對話。'), '每個單元整合課的最後有可以複製的提示詞。'),
      h('li', h('b', '看開英文字幕的短片。'), '先讀文字，再邊看字邊聽，最後不看字再聽一次。'),
      h('li', h('b', '邊聽邊讀簡單的文章。'), '可以從 British Council LearnEnglish 的 A1 文章開始，生字加進自訂單字。'),
      h('li', h('b', '錄下自己的聲音。'), '跟讀時按「錄下自己」再聽一次，這是學成者最常提到的習慣。'),
      h('li', h('b', '問聽力師。'), '帶著聽力圖詢問助聽器能不能加強高頻，這會直接影響你聽得到哪些英文音。'),
      h('li', h('b', '考 IELTS 前三個月聯絡考場'), '（British Council 或 IDP）申請聽障考生安排。'))),
    h('h2', '我可以做到的事'),
    h('section.card.tight.list', UNITS.map((u) => {
      const r = CANDO[S.cando[u.id]];
      return h('a.item', { href: '#/course/' + u.n },
        h('span.grow', h('span.sub', { style: { display: 'block' } }, `單元 ${u.n}`), h('span', u.cando)),
        h('span.trail', r ? pill(r[0], r[1]) : S.dialogs[u.id] ? pill('已上完') : null));
    })));
}

// ---------- 設定 ----------
function download(name, text, type) {
  const a = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  add(document.body, a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/** 每天提醒的行事曆檔（.ics）：不需要通知權限，用手機內建的行事曆提醒 */
export function reminderICS(time, now = new Date()) {
  const [hh, mm] = time.split(':').map(Number);
  const day = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//English Coach//Daily reminder//ZH', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    'UID:daily-lesson@english-coach', `DTSTAMP:${stamp}`, `DTSTART:${day}T${pad(hh)}${pad(mm)}00`, 'DURATION:PT20M', 'RRULE:FREQ=DAILY',
    'SUMMARY:English Coach：今天的英文課', 'DESCRIPTION:打開 English Coach，上今天的課。忙的話做 5 分鐘版也可以。',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:今天的英文課', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}

const section = (id, ico, title, ...kids) => h('section.card.setting', { id: 'set-' + id }, h('h2', icon(ico), title), ...kids);

function appearance(ctx) {
  return section('look', 'palette', '外觀',
    h('div.field', h('span.field-label', '主題'), seg([['auto', '跟隨系統'], ['light', '淺色'], ['dark', '深色']], device.theme || 'auto', (k) => { setTheme(k); ctx.redraw(); }, '主題')),
    h('div.field', h('span.field-label', '字體大小'), seg([[0, '標準'], [1, '大'], [2, '特大']], device.scale || 0, (k) => { setScale(k); ctx.redraw(); }, '字體大小'),
      h('small.muted', '外觀設定只套用在這台裝置，不會同步。')));
}

function voiceSection(ctx) {
  // 設定一律從 S.settings 讀寫，不另外存參考：同步合併後 S 會整個換掉，存著的舊參考寫了也沒用
  const sample = enText(TEST_SENTENCE, { tap: false });
  const voices = TTS.list();
  const out = (v) => h('output', String(v));
  const rateOut = out(S.settings.rate);
  const pitchOut = out(S.settings.pitch);
  return section('voice', 'volume-2', '聲音',
    h('p.small.muted', '建議戴耳機或助聽器。每個語音的清晰度不同，逐一試聽，選你聽得最清楚的。'),
    h('div.field', h('span.field-label', '口音'), seg([['GB', '英國'], ['US', '美國']], isGB() ? 'GB' : 'US', (k) => { S.settings.accent = k; device.voice = ''; saveDevice(); saveSettings(); ctx.redraw(); TTS.speak(TEST_SENTENCE); }, '口音'),
      h('small.muted', '口音會一起改變朗讀的聲音、語音辨識、音標和拼字。IELTS 的聽力以英國口音為主。')),
    TTS.ok && TTS.voices.length && !voices.length ? note(`這台裝置沒有安裝${isGB() ? '英國' : '美國'}口音的語音，瀏覽器可能會用其他口音朗讀。電腦請改用 Edge 或 Chrome；手機請到系統的「文字轉語音」設定下載 English (${isGB() ? 'United Kingdom' : 'United States'}) 語音。`, { icon: 'info', tone: 'info' }) : null,
    TTS.ok ? null : note('這個瀏覽器不支援語音朗讀，請改用 Chrome、Edge 或 Safari。', { icon: 'triangle-alert' }),
    field('語音', h('select', { onchange: (e) => { device.voice = e.target.value; saveDevice(); speak(sample); } },
      h('option', { value: '' }, '自動選擇'), voices.map((v) => h('option', { value: v.name, selected: v.name === device.voice }, `${v.name}（${v.lang}）`))),
      '每台裝置有的語音不一樣，所以這一項只套用在這台裝置。'),
    h('label.field', h('span.kv', h('span.field-label', '語速'), rateOut),
      h('input', { type: 'range', min: '0.4', max: '1.2', step: '0.05', value: String(S.settings.rate), oninput: (e) => { S.settings.rate = Number(e.target.value); rateOut.textContent = String(S.settings.rate); saveSettings(); } })),
    h('label.field', h('span.kv', h('span.field-label', '音高'), pitchOut),
      h('input', { type: 'range', min: '0.5', max: '1.5', step: '0.05', value: String(S.settings.pitch), oninput: (e) => { S.settings.pitch = Number(e.target.value); pitchOut.textContent = String(S.settings.pitch); saveSettings(); } }),
      h('small.muted', '音高調低會讓聲音比較低沉，有些高頻聽損的人覺得比較清楚。')),
    h('div.stack.sm', sample, h('div.row', sayText('試聽', sample, { kind: 'tonal' }), sayText('慢速', sample, { slow: true }))));
}

function learning(ctx) {
  const time = h('input', { type: 'time', value: device.remind || '20:00', 'aria-label': '提醒時間', onchange: (e) => { device.remind = e.target.value || '20:00'; } });
  return section('learn', 'graduation-cap', '學習',
    toggle('標出容易聽不見的字尾', S.settings.marks !== false, (v) => { S.settings.marks = v; saveSettings(); ctx.redraw(); }, '在 -s、-ed 和縮寫下面畫底線'),
    field('每天新單字數', h('input', { type: 'number', min: '0', max: '50', inputmode: 'numeric', value: String(S.settings.newPerDay), onchange: (e) => { S.settings.newPerDay = Math.max(0, Math.min(50, Math.floor(Number(e.target.value)) || 0)); e.target.value = String(S.settings.newPerDay); saveSettings(); } }),
      '自由複習時每天最多加入幾個新字。每天的課另外會教那一課的單字。'),
    field('開始日期', h('input', { type: 'date', value: S.start, max: dateStr(), onchange: (e) => { if (e.target.value && e.target.value <= dateStr()) { S.start = e.target.value; saveSettings(); toast(`現在是第 ${currentWeek()} 週`); } } }), '用來計算現在是第幾週、哪個階段。'),
    h('div.field', h('span.field-label', '每天提醒'), h('div.row.nowrap', h('div.grow', time), btn('加入行事曆', { icon: 'bell', onclick: () => { download('english-coach-reminder.ics', reminderICS(time.value || '20:00'), 'text/calendar'); toast('用行事曆開啟下載的檔案，就會每天提醒'); } })),
      h('small.muted', '會下載一個行事曆檔。用手機或電腦的行事曆開啟後，每天這個時間會提醒你上課。要取消時，在行事曆裡刪除這個活動。')),
    h('p', h('a', { href: '#/start' }, '重新做一次開始設定'), h('span.muted', '（目標說明、每日時間、聲音試聽）')));
}

function syncSection(ctx) {
  if (Sync.on) {
    return section('sync', 'cloud', '跨裝置同步',
      h('p', pill(Sync.text(), Sync.state() === 'error' ? 'bad' : 'ok')),
      h('p.small.muted', '進度會自動存到你 GitHub 帳號裡的私人 Gist。開啟 App、切回 App 和每次練習後都會同步。在另一台裝置貼上同一組權杖就能接續進度。'),
      h('div.row',
        btn('立即同步', { kind: 'primary', icon: 'refresh-cw', onclick: async () => { await Sync.run(); toast(Sync.lastErr ? Sync.lastErr : '同步完成'); ctx.redraw(); } }),
        btn('在這台裝置停止同步', { onclick: async () => {
          if (!await confirmSheet({ title: '停止同步？', text: '停止後這台裝置的進度不會再同步，雲端的資料會保留。', ok: '停止同步' })) return;
          Sync.disconnect();
          ctx.redraw();
        } })));
  }
  const tok = h('input', { type: 'password', placeholder: '貼上 GitHub 權杖（ghp_ 開頭）', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'GitHub 權杖' });
  const connect = btn('連結並同步', { kind: 'primary', icon: 'cloud', onclick: async () => {
    const value = tok.value.trim();
    if (!value) { toast('請先貼上權杖'); tok.focus(); return; }
    connect.disabled = true;
    connect.querySelector('span').textContent = '連結中…';
    try {
      const r = await Sync.connect(value);
      toast(r === 'merged' ? '已連結，並和雲端進度合併' : '已建立雲端進度，其他裝置貼上同一組權杖即可');
    } catch (e) { toast(e.message || '連結失敗'); }
    ctx.redraw();
  } });
  return section('sync', 'cloud-off', '跨裝置同步',
    h('p.small.muted', '讓手機和電腦共用同一份進度。進度會存在你自己 GitHub 帳號的私人 Gist，不經過其他伺服器。'),
    h('ol.steps',
      h('li', '打開 ', h('a', { href: 'https://github.com/settings/tokens/new?scopes=gist&description=English%20Coach%20sync', target: '_blank', rel: 'noopener noreferrer' }, '建立 GitHub 權杖'), '（已預先勾選 gist 權限）。Expiration 建議選 No expiration 或一年，按最下面的 Generate token。'),
      h('li', '複製產生的權杖，貼到下面。'),
      h('li', '在每一台裝置都貼上同一組權杖。第一次連結時，兩邊的進度會自動合併。')),
    tok, h('div.row', connect),
    h('p.small.muted', '權杖只存在這台裝置的瀏覽器，不會包含在匯出的備份檔裡。這個權杖只能讀寫你的 Gist，不能動你的程式碼儲存庫。'));
}

function backup(ctx) {
  const file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true, 'aria-label': '選擇備份檔', onchange: async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    let data;
    try { data = JSON.parse(await f.text()); } catch { data = null; }
    if (!isBackup(data)) { toast('這不是有效的備份檔'); return; }
    const ok = await confirmSheet({ title: '匯入備份？', text: Sync.on ? '匯入的進度會和目前的進度合併，並同步到雲端。' : '匯入會覆蓋這台裝置目前的進度。', ok: '匯入' });
    if (!ok) return;
    if (Sync.on) { replaceState(importStates(S, data)); save(); Sync.run(); } else restore(data);
    // 把匯入後的結果說出來，使用者才知道真的進來了
    toast(`已匯入。現在完成 ${S.lessonN} 課，有 ${Object.keys(S.cards).length} 張複習卡`);
    ctx.redraw();
  } });
  let old = null;
  try { old = localStorage.getItem(BACKUP_KEY); } catch { old = null; }
  return section('data', 'download', '資料備份',
    h('p.small.muted', Sync.on ? '已開啟同步，進度在雲端也有一份。匯出備份可以額外留存。' : '沒有開啟同步時，進度只存在這台裝置的瀏覽器裡。換裝置或清除瀏覽資料前，先匯出備份。'),
    h('div.row',
      btn('匯出備份', { icon: 'download', onclick: () => download(`english-coach-${dateStr()}.json`, JSON.stringify(S, null, 2), 'application/json') }),
      btn('匯入備份', { icon: 'upload', onclick: () => file.click() }), file),
    old ? h('details', h('summary', icon('chevron-right', 'chev'), '升級到第四版之前的進度'),
      h('div.stack.sm', h('p.small.muted', '升級時自動留了一份舊版進度。新版用起來沒問題的話不用理它；需要時可以下載保存。'),
        h('div.row', btn('下載舊版進度', { size: 'sm', icon: 'download', onclick: () => download('english-coach-v3-backup.json', old, 'application/json') })))) : null,
    h('div.row', btn('清除全部進度', { kind: 'danger', icon: 'trash-2', onclick: async () => {
      const ok = await confirmSheet({ title: '清除全部學習進度？', text: Sync.on ? '所有已同步裝置和雲端的進度都會清除，無法復原。建議先匯出備份。' : '只會清除這台裝置的進度，無法復原。建議先匯出備份。', ok: '清除', danger: true });
      if (!ok) return;
      resetAll(Sync.on);
      if (Sync.on) Sync.run(true);
      toast('已清除');
      go('#/');
    } })));
}

function about() {
  return section('about', 'info', '關於',
    h('p', `English Coach ${APP_VERSION}`),
    h('p.small.muted', '學習進度只存在這台裝置的瀏覽器；開啟同步後，另外存一份在你自己 GitHub 帳號的私人 Gist。App 不會把資料傳到其他地方，也沒有廣告和追蹤。'),
    h('p.small.muted', '朗讀、語音辨識和錄音都是瀏覽器內建的功能。使用語音辨識時，瀏覽器會把聲音送到它自己的語音服務；錄音只留在頁面裡，不會上傳。'),
    h('p.small.muted', '字體：Atkinson Hyperlegible Next（Braille Institute，SIL Open Font License）。圖示：Lucide（ISC License）。'));
}

export function settingsView(ctx) {
  add(ctx.root, back('我的', '#/me'), pageHead('設定'), appearance(ctx), voiceSection(ctx), learning(ctx), syncSection(ctx), backup(ctx), about());
  ctx.onLeave(on('voices', () => { if (!document.activeElement || document.activeElement === document.body) ctx.redraw(); }));
  ctx.onLeave(on('sync-status', () => { const p = ctx.root.querySelector('#set-sync .pill'); if (p && Sync.on) p.textContent = Sync.text(); }));
  // 用 id 比對，不把網址裡的字拼進選擇器（網址有特殊符號時 querySelector 會出錯）
  const target = ctx.args[0] ? [...ctx.root.querySelectorAll('section.setting')].find((x) => x.id === 'set-' + ctx.args[0]) : null;
  if (target) requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
}

