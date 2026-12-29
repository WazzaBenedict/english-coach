// 單元 25：發生了什麼事
export default {
  n: 25,
  id: 'd25',
  level: 'A2',
  icon: 'triangle-alert',
  title: '發生了什麼事',
  tip: '說一件事的經過：用 was / were 加動詞-ing 講「當時正在做什麼」，用過去式講「突然發生的事」。was 和 were 常唸得很輕，聽不清楚時，注意後面的 -ing。',
  cando: '我可以說出一件意外是怎麼發生的，包括當時我正在做什麼。',
  grammar: 'g18',
  lines: [
    ['A', 'What happened to your knee?', '你的膝蓋怎麼了？'],
    ['B', 'I had a small accident yesterday.', '我昨天出了一點小意外。'],
    ['A', 'Oh no! What were you doing?', '糟糕！你當時在做什麼？'],
    ['B', 'I was cycling home when it started to rain.', '我騎腳踏車回家的時候，開始下雨了。'],
    ['B', 'The road was wet, and suddenly I fell off my bike.', '路面是濕的，我突然從腳踏車上摔下來。'],
    ['A', 'Did you hurt yourself badly?', '你傷得很重嗎？'],
    ['B', "No, it wasn't serious. I only hurt my knee.", '沒有，不嚴重。我只傷到膝蓋。'],
    ['A', 'Was anyone with you?', '當時有人跟你在一起嗎？'],
    ['B', 'No, but a kind driver stopped while I was getting up.', '沒有，不過我爬起來的時候，有一位好心的駕駛停了下來。'],
    ['A', 'You were lucky. Take care!', '你運氣不錯。保重！'],
  ],
  gist: { q: 'B 發生了什麼事？', opts: ['被車撞了', '騎腳踏車時摔倒', '錯過了公車'], a: 1 },
  words: `
happen|v.|/ˈhæpən/|發生|What happened?|發生了什麼事？
knee|n.|/niː/|膝蓋|I hurt my knee.|我傷到膝蓋。
accident|n.|/ˈæksɪdənt/|意外、事故|I had a small accident.|我出了一點小意外。
cycle|v.|/ˈsaɪkəl/|騎腳踏車|I cycle to work.|我騎腳踏車上班。
road|n.|/rəʊd/|馬路、道路|The road was wet.|路面是濕的。|/roʊd/
wet|adj.|/wet/|濕的|My shoes are wet.|我的鞋子濕了。
suddenly|adv.|/ˈsʌdənli/|突然|Suddenly it started to rain.|突然開始下雨。
fall off|phr.|/ˌfɔːl ˈɒf/|從…摔下來|I fell off my bike.|我從腳踏車上摔下來。|/ˌfɔːl ˈɔːf/
hurt|v.|/hɜːt/|弄傷；痛|Did you hurt yourself?|你受傷了嗎？|/hɜːrt/
serious|adj.|/ˈsɪəriəs/|嚴重的|It wasn't serious.|不嚴重。|/ˈsɪriəs/
driver|n.|/ˈdraɪvə/|駕駛、司機|The bus driver was kind.|公車司機很親切。|/ˈdraɪvər/
lucky|adj.|/ˈlʌki/|幸運的|You were lucky.|你運氣不錯。
`,
  frames: [
    { en: 'I was ___ when it started to rain.', zh: '開始下雨的時候，我正在＿。', opts: [['cycling home', '騎車回家'], ['walking to work', '走路去上班'], ['waiting for the bus', '等公車']] },
    { en: 'I hurt my ___.', zh: '我傷到了＿。', opts: [['knee', '膝蓋'], ['hand', '手'], ['back', '背']] },
    { en: 'What were you doing when ___?', zh: '＿的時候，你在做什麼？', opts: [['it happened', '事情發生'], ['I called', '我打電話'], ['the lights went out', '停電']] },
  ],
  read: {
    title: 'A wet day',
    text: [
      ['Last Monday it was raining hard.', '上星期一雨下得很大。'],
      ['I was walking to the station when I saw an accident.', '我走路去車站的時候，看到一起意外。'],
      ['A man was cycling too fast, and he fell off his bike.', '有個男人騎車騎得太快，從腳踏車上摔下來。'],
      ["Luckily, he wasn't badly hurt.", '幸好他傷得不重。'],
      ['A driver stopped and helped him.', '一位駕駛停下來幫他。'],
      ['While we were helping him, the rain stopped.', '我們幫他的時候，雨停了。'],
    ],
    qs: [
      { q: '意外發生時，作者正走路去車站。', a: true },
      { q: '那個男人傷得很嚴重。', a: false },
      { q: '有一位駕駛停下來幫忙。', a: true },
    ],
  },
};
