// 學習報告：整理常錯的地方給自己看，也可以複製後交給 Claude 來改進教材。
import { h, add, icon } from '../ui/dom.js';
import { btn, back, card, pill, note, pageHead, empty, linkBtn, bar } from '../ui/components.js';
import { toast } from '../ui/sheet.js';
import { dateStr, own } from '../core/util.js';
import { STEP_INFO } from '../core/course.js';
import { buildReport, reportHasData, reportText } from '../core/report.js';

const NUM_KIND = { teen: '十幾與幾十', price: '價錢', time: '時間', date: '日期' };

function download(name, text) {
  const a = h('a', { href: URL.createObjectURL(new Blob([text], { type: 'application/json' })), download: name });
  add(document.body, a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/** 一列答對率：名稱、長條、百分比 */
const meter = (label, pct) => h('div.meter', h('span', label), bar(pct / 100, `${typeof label === 'string' ? label : label.textContent} 的答對率`), h('span.val', `${pct}%`));
const row = (left, right) => h('div.kv', h('span.grow', left), h('output', right));
const block = (title, sub, ...kids) => card(h('div.stack.sm', h('h2', title), sub ? h('p.small.muted', sub) : null, ...kids));

export function reportView(ctx) {
  const r = buildReport();
  const head = [back('我的', '#/me'), pageHead('學習報告', 'App 會記下你每一題的作答，把常錯的題目自動排回每天的課。這裡是整理後的結果。')];
  if (!reportHasData(r)) {
    add(ctx.root, ...head, card(empty('notebook-pen', '還沒有足夠的紀錄', '上幾堂課之後，這裡會整理出你常錯的地方。', linkBtn('去上課', '#/lesson', { kind: 'primary' }))));
    return;
  }
  const text = reportText(r);
  const copy = () => {
    const fail = () => { download(`english-coach-report-${dateStr()}.json`, text); toast('無法複製，已改成下載檔案'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => toast('已複製，貼給 Claude 就可以了'), fail); else fail();
  };
  const p = r.progress;
  const skipped = r.steps.filter((s) => s.skipped > 0).sort((a, b) => b.skipped - a.skipped);

  add(ctx.root, ...head,
    card(h('div.stack',
      h('h2', '交給 Claude 優化課程'),
      h('p.small.muted', '按下面的按鈕複製報告，貼到你和 Claude 的對話裡，它會依你的弱點修改或加強課程內容。'),
      h('div.row', btn('複製報告', { kind: 'primary', icon: 'copy', onclick: copy }), btn('下載檔案', { icon: 'download', onclick: () => download(`english-coach-report-${dateStr()}.json`, text) })),
      h('details', h('summary', icon('chevron-right', 'chev'), '報告裡有什麼'),
        h('div.stack.sm',
          h('p.small.muted', '只有學習統計：上到第幾課、答錯的題目和次數、常忘的單字、聽寫漏掉的字、辨音正確率、跳過的步驟、自我評估，以及你自己加的單字（只有英文）。'),
          h('p.small.muted', '不包含：姓名、帳號、同步權杖、作文內容、錄音。'))))),
    block('總覽', null,
      row('完成課數', `${p.lessons} 課（單元 ${p.unit}）`),
      row('練習天數', `${p.activeDays} 天`),
      row('累計學習時間', `${p.minutes} 分鐘`),
      row('已學單字', `${p.wordsLearned} 個，記熟 ${p.wordsMature} 個`)),
    r.grammar.length ? block('文法', '每一課的答對率，最低的排前面。',
      r.grammar.slice(0, 8).map((g) => meter(g.title, 100 - g.wrong))) : null,
    r.words.length ? block('最常忘記的單字', '複習時按「忘記」的次數。',
      h('div.row', r.words.slice(0, 20).map((w) => pill(`${w.word} × ${w.lapses}`)))) : null,
    r.sentences.length ? block('最常出錯的句子', null,
      r.sentences.slice(0, 8).map((s) => h('div.kv', h('span.grow', h('span', { lang: 'en' }, s.en), ' ', pill(s.type)), h('output', `錯 ${s.bad} 次`)))) : null,
    r.misses.length || r.endings.seen ? block('聽寫', r.endings.seen ? `聽不見的字尾（-s、-ed、縮寫）出現 ${r.endings.seen} 次，漏掉 ${r.endings.dropped} 次（${r.endings.droppedRate}%）。` : null,
      r.misses.length ? h('div.row', r.misses.slice(0, 20).map((m) => pill(`${m.word} × ${m.n}`))) : null) : null,
    r.pairs.length ? block('辨音', '每一組的答對率，最低的排前面。',
      r.pairs.slice(0, 8).map((x) => meter(h('span', { lang: 'en' }, x.pair), 100 - x.wrong))) : null,
    r.numbers.length ? block('數字聽力', '每一種題型的答對率。',
      r.numbers.map((x) => meter(NUM_KIND[x.type] || x.type, 100 - x.wrong))) : null,
    skipped.length ? block('常跳過的步驟', '常跳過代表這個練習可能太難、太長或不好用，值得調整。',
      skipped.map((s) => row(own(STEP_INFO, s.type) ? STEP_INFO[s.type][0] : s.type, `跳過 ${s.skipped} 次，做完 ${s.done} 次`))) : null,
    note('答錯過的題目會出現在每天課程的「弱點加強」。連續答對兩次後就不會再出現。'));
}
