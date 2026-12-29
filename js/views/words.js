// 單字：今日複習、單字表、自訂單字、主題字包。
import { h, add, icon, mount, isEnter } from '../ui/dom.js';
import { btn, linkBtn, back, pill, pageHead, item, list, seg, empty, field, sayBtn, iconBtn } from '../ui/components.js';
import { go } from '../ui/router.js';
import { createStage } from '../ui/stage.js';
import { openSheet, confirmSheet, openWord, addCustomWord, toast } from '../ui/sheet.js';
import { S, save, markTask } from '../core/store.js';
import { LEVELS, PACK_IDS, allWords } from '../core/words.js';
import { buildQueue, freshPool, wordStats, cardStatus } from '../core/srs.js';
import { PACKS } from '../../content/packs.js';
import { cardRunner } from './steps.js';

const STATUS_TONE = { new: '', mature: 'ok', due: 'accent', wait: '' };

/** 單字表的一列：點字看詳細，右邊可以直接聽 */
export function wordRow(w, opt = {}) {
  const st = cardStatus(w.id);
  return h('div.wrow',
    h('button.wmain', { type: 'button', onclick: () => openWord(w) },
      h('span.word', { lang: 'en' }, w.word), ' ', h('span.ipa', w.ipa || ''),
      h('span.zh', w.pos ? w.pos + ' ' : '', w.zh)),
    pill(st.label, STATUS_TONE[st.key]),
    sayBtn(w.word, { label: `播放 ${w.word}` }),
    opt.ondelete ? iconBtn('trash-2', `刪除 ${w.word}`, { onclick: () => opt.ondelete(w) }) : null);
}

/** 字包裡的字，依字包的順序。在單元裡教過的字也算在內。 */
const packWords = (p) => {
  const byId = new Map(allWords().map((w) => [w.id, w]));
  return (PACK_IDS[p.id] || []).map((id) => byId.get(id)).filter(Boolean);
};
const packLearned = (p) => packWords(p).filter((w) => S.cards[w.id]).length;

// ---------- 單字首頁 ----------
export function wordsView(ctx) {
  const q = buildQueue();
  const st = wordStats();
  const due = q.due.length;
  const fresh = q.fresh.length;
  const more = q.freshTotal;
  const stat = (ico, value, label, unit) => h('div.stat', icon(ico), h('b', String(value), unit ? [' ', h('small', unit)] : null), h('span', label));

  const top = due + fresh > 0
    ? h('section.card.stack',
      h('div.due-hero', h('div.num', String(due)), h('div.grow', h('h2', due ? '張卡片今天到期' : '今天沒有到期的卡片'), h('p.small.muted', fresh ? `另外有 ${fresh} 個新字可以學。` : '今天沒有排新字。'))),
      linkBtn(due ? '開始複習' : `學 ${fresh} 個新字`, '#/review', { kind: 'primary', size: 'lg', block: true, icon: 'play' }))
    : h('section.card', empty({ name: 'circle-check', tone: 'ok' }, '今天的複習完成了', more ? '想多學一點的話，可以再學幾個新字。' : '單字庫的字都學過了。把你自己遇到的生字加進來吧。',
      more ? linkBtn('再學 5 個新字', '#/review/more', { kind: 'tonal' }) : null));

  add(ctx.root,
    pageHead('單字', '間隔複習：快要忘記的時候再看一次，記得最牢。'),
    top,
    h('div.stats', stat('layers', st.learned, '已學單字', `/ ${st.total}`), stat('badge-check', st.mature, '已經記熟'), stat('message-circle', st.chunks, '會說的句子')),
    list(
      item({ icon: 'list', title: '單字表', sub: `全部 ${allWords().length} 個字（含主題字包），可以搜尋和試聽`, href: '#/wordlist' }),
      item({ icon: 'bookmark-plus', tone: 'accent', title: '自訂單字', sub: S.custom.length ? `${S.custom.length} 個。會優先排進每日複習` : '閱讀或聊天遇到的生字加進來', href: '#/wordlist/MY' }),
      PACKS.length ? item({ icon: 'shopping-bag', tone: 'ok', title: '主題字包', sub: PACKS.map((p) => p.title).slice(0, 4).join('、') + '…', href: '#/packs' }) : null));
}

// ---------- 複習（專注模式） ----------
export function reviewView(ctx) {
  ctx.mode('focus');
  ctx.title('複習');
  const [kind, id] = ctx.args;
  const pack = kind === 'pack' ? PACKS.find((p) => p.id === id) : null;
  if (kind === 'pack' && !pack) { go('#/packs'); return; }
  let queue;
  let label = '複習';
  if (kind === 'more') { queue = freshPool().slice(0, 5); label = '新單字'; }
  else if (pack) { queue = packWords(pack).filter((w) => !S.cards[w.id]).slice(0, 10); label = pack.title; }
  else { const q = buildQueue(); queue = [...q.due, ...q.fresh]; }
  const had = queue.length;
  const home = pack ? '#/packs/' + pack.id : '#/words';
  const stage = createStage(ctx.root, { label: '單字複習', closeLabel: '離開複習', onclose: () => go(home) });
  ctx.onLeave(() => stage.destroy());

  const finish = () => {
    if (had) markTask('words');
    const st = wordStats();
    const left = pack ? packWords(pack).filter((w) => !S.cards[w.id]).length : freshPool().length;
    stage.replace(h('div.finish',
      h('div.burst', icon(had ? 'party-popper' : 'circle-check')),
      h('h1', { tabindex: '-1' }, had ? '複習完成了' : '目前沒有要複習的卡片'),
      h('p.muted', `已學 ${st.learned} / ${st.total} 個單字，其中 ${st.mature} 個已經記熟。會說的句子 ${st.chunks} 句。`),
      h('div.acts',
        left ? btn(pack ? `再學這個字包的 ${Math.min(10, left)} 個字` : '再學 5 個新字', { kind: 'primary', size: 'lg', block: true, onclick: () => go(pack ? '#/review/pack/' + pack.id : '#/review/more') }) : null,
        linkBtn(pack ? '回字包' : '回單字', home, { kind: left ? '' : 'primary', size: left ? '' : 'lg', block: true }),
        linkBtn('回首頁', '#/', { block: true, kind: 'ghost' }))));
    const h1 = ctx.root.querySelector('h1');
    if (h1) h1.focus({ preventScroll: true });
  };
  if (!had) { finish(); return; }
  stage.step((sc) => cardRunner(sc, queue, finish, { label, onprogress: (done, total) => stage.progress(done, total, `${done} / ${total}`) }));
}

// ---------- 單字表 ----------
function openAddWord(onadded) {
  const word = h('input', { type: 'text', lang: 'en', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: '例如 deadline' });
  const zh = h('input', { type: 'text', autocomplete: 'off', placeholder: '例如 截止日' });
  const ex = h('input', { type: 'text', lang: 'en', autocomplete: 'off', placeholder: '可以不填' });
  const submit = () => {
    if (!word.value.trim()) { word.focus(); return; }
    if (!zh.value.trim()) { zh.focus(); return; }
    if (addCustomWord(word.value, zh.value, ex.value)) { sheet.close(); onadded(); }
  };
  const sheet = openSheet({
    title: '加入自訂單字',
    body: [h('p.small.muted', '閱讀或聊天時遇到的生字加進來，會優先排進每日複習。'), field('英文單字', word), field('中文意思', zh), field('例句', ex)],
    actions: [btn('加入', { kind: 'primary', icon: 'plus', onclick: submit })],
  });
  [word, zh, ex].forEach((el) => el.addEventListener('keydown', (e) => { if (isEnter(e)) { e.preventDefault(); submit(); } }));
  word.focus();
}

const PAGE = 100;

export function wordlistView(ctx) {
  const levels = [['all', '全部']].concat(LEVELS);
  let level = levels.some((l) => l[0] === ctx.args[0]) ? ctx.args[0] : 'all';
  let kw = '';
  let shown = PAGE;
  const rows = h('section.card.tight');
  const count = h('p.small.muted', { role: 'status' });
  const segBox = h('div');

  const remove = async (w) => {
    const ok = await confirmSheet({ title: `刪除「${w.word}」？`, text: '這個自訂單字和它的複習紀錄會一起刪除。', ok: '刪除', danger: true });
    if (!ok) return;
    S.custom = S.custom.filter((c) => c.word !== w.word);
    S.removed[w.word.toLowerCase()] = Date.now();
    delete S.cards[w.id];
    save();
    toast(`已刪除 ${w.word}`);
    draw();
  };

  function draw() {
    mount(segBox, seg(levels, level, (k) => { level = k; shown = PAGE; draw(); }, '程度'));
    const all = allWords().filter((w) => (level === 'all' || w.level === level) && (!kw || w.word.toLowerCase().includes(kw) || w.zh.includes(kw)));
    count.textContent = `${all.length} 個字`;
    if (!all.length) {
      mount(rows, level === 'MY' && !kw
        ? empty('bookmark-plus', '還沒有自訂單字', '閱讀或聊天時遇到的生字，按右上角的「加入」放進來。')
        : empty('search', '沒有符合的單字', '換個關鍵字試試看。'));
      return;
    }
    mount(rows, all.slice(0, shown).map((w) => wordRow(w, { ondelete: w.level === 'MY' ? remove : null })),
      all.length > shown ? h('div.row.centered', { style: { padding: '12px' } }, btn(`顯示更多（還有 ${all.length - shown} 個）`, { size: 'sm', onclick: () => { shown += PAGE; draw(); } })) : null);
  }

  const search = h('input', { type: 'search', placeholder: '搜尋英文或中文', 'aria-label': '搜尋單字', autocomplete: 'off', oninput: (e) => { kw = e.target.value.trim().toLowerCase(); shown = PAGE; draw(); } });
  add(ctx.root,
    back('單字', '#/words'),
    pageHead('單字表', null, btn('加入', { icon: 'plus', kind: 'tonal', size: 'sm', onclick: () => openAddWord(() => { level = 'MY'; draw(); }) })),
    h('div.search', icon('search'), search),
    segBox, count, rows);
  draw();
}

// ---------- 主題字包 ----------
export function packsView(ctx) {
  const pack = PACKS.find((p) => p.id === ctx.args[0]);
  if (!pack) {
    add(ctx.root,
      back('單字', '#/words'),
      pageHead('主題字包', '課程以外的基本字，依主題分組。想學哪一包就學哪一包，學過的字會排進每日複習。'),
      PACKS.length ? list(...PACKS.map((p) => {
        const total = packWords(p).length;
        const learned = packLearned(p);
        return item({ icon: p.icon, tone: learned >= total ? 'ok' : '', title: p.title, sub: p.sub || `${total} 個字`, href: '#/packs/' + p.id, trail: pill(`${learned} / ${total}`, learned >= total ? 'ok' : '') });
      })) : empty('shopping-bag', '還沒有字包', ''));
    return;
  }
  ctx.title(pack.title);
  const words = packWords(pack);
  const left = words.filter((w) => !S.cards[w.id]).length;
  add(ctx.root,
    back('主題字包', '#/packs'),
    pageHead(pack.title, `${words.length} 個字，已學 ${words.length - left} 個。`),
    left ? linkBtn(`學 ${Math.min(10, left)} 個新字`, '#/review/pack/' + pack.id, { kind: 'primary', size: 'lg', block: true, icon: 'play' }) : h('p', pill('全部學過了', 'ok', 'check')),
    h('section.card.tight', words.map((w) => wordRow(w))));
}
