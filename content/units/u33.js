// 單元 33：聊聊近況
export default {
  n: 33,
  id: 'd33',
  level: 'B1',
  icon: 'newspaper',
  title: '聊聊近況',
  tip: "說「什麼時候」發生的，用過去式（I started in March）。說「到現在為止」的結果或持續多久，用現在完成式（I've been there for three months）。for 接一段時間，since 接開始的時間點。've 很短，聽不到時看動詞是不是過去分詞。",
  cando: '我可以和好久不見的朋友聊近況，說出最近發生的事和持續了多久。',
  grammar: 'g26',
  lines: [
    ['A', "Hi! I haven't seen you for ages. What's new?", '嗨！好久不見。最近有什麼新鮮事？'],
    ['B', "Quite a lot! I've changed jobs.", '蠻多的！我換工作了。'],
    ['A', 'Congratulations! When did you start?', '恭喜！你什麼時候開始的？'],
    ['B', "I started in March, so I've been there for three months.", '我三月開始的，所以已經在那裡三個月了。'],
    ['A', "And how's it going so far?", '到目前為止還順利嗎？'],
    ['B', "Really well. I've already made some friends.", '很順利。我已經交到一些朋友了。'],
    ['A', 'Good for you! Have you moved house as well?', '真替你高興！你也搬家了嗎？'],
    ['B', "Not yet. I've lived in the same flat since I was a student.", '還沒。我從學生時代就一直住在同一間公寓。'],
    ['A', 'Well, we should celebrate your new job.', '嗯，我們應該慶祝你找到新工作。'],
    ['B', "Great idea! I haven't been out recently.", '好主意！我最近都沒有出去玩。'],
  ],
  gist: { q: 'B 最近有什麼改變？', opts: ['換了工作', '搬了家', '結婚了'], a: 0 },
  words: `
for ages|phr.|/fər ˈeɪdʒɪz/|很久（口語）|I haven't seen her for ages.|我很久沒見到她了。
what's new|phr.|/ˌwɒts ˈnjuː/|最近有什麼新鮮事|Hi! What's new?|嗨！最近有什麼新鮮事？|/ˌwʌts ˈnuː/
quite|adv.|/kwaɪt/|相當、蠻|It's quite cold today.|今天蠻冷的。
congratulations|excl.|/kənˌɡrætʃuˈleɪʃənz/|恭喜|Congratulations on your new job!|恭喜你找到新工作！
how's it going|phr.|/ˌhaʊz ɪt ˈɡəʊɪŋ/|進行得怎麼樣、最近好嗎|How's it going at work?|工作上還順利嗎？|/ˌhaʊz ɪt ˈɡoʊɪŋ/
so far|phr.|/ˌsəʊ ˈfɑː/|到目前為止|So far, so good.|到目前為止都很順利。|/ˌsoʊ ˈfɑːr/
good for you|phr.|/ˌɡʊd fə ˈjuː/|真替你高興、做得好|You passed? Good for you!|你通過了？真替你高興！|/ˌɡʊd fər ˈjuː/
move house|phr.|/ˌmuːv ˈhaʊs/|搬家（英式）|We moved house last year.|我們去年搬家了。
same|adj.|/seɪm/|同一個、相同的|We work in the same office.|我們在同一間辦公室工作。
since|prep.|/sɪns/|從…以來|I've lived here since March.|我從三月就住在這裡。
celebrate|v.|/ˈselɪbreɪt/|慶祝|Let's celebrate your birthday.|我們來慶祝你的生日吧。
recently|adv.|/ˈriːsəntli/|最近|I've been very busy recently.|我最近很忙。
`,
  frames: [
    { en: "I haven't ___ for ages.", zh: '我好久沒有＿了。', opts: [['seen you', '見到你'], ['been to the cinema', '去看電影'], ['had a holiday', '放假']] },
    { en: "I've lived here since ___.", zh: '我從＿就住在這裡。', opts: [['I was a student', '學生時代'], ['last summer', '去年夏天'], ['January', '一月']] },
    { en: "I've been there for ___.", zh: '我在那裡已經＿了。', opts: [['three months', '三個月'], ['two years', '兩年'], ['a long time', '很久']] },
    { en: "I've already ___.", zh: '我已經＿了。', opts: [['made some friends', '交到一些朋友'], ['had lunch', '吃過午餐'], ['finished my work', '做完工作']] },
  ],
  read: {
    title: 'An email to an old friend',
    text: [
      ["Dear Anna, I'm sorry I haven't written for so long.", '親愛的 Anna，很抱歉這麼久沒寫信給你。'],
      ['A lot has happened since we last met.', '自從我們上次見面之後，發生了很多事。'],
      ["I changed jobs in March, and I've been very busy since then.", '我三月換了工作，從那之後一直很忙。'],
      ['Last month I went to London for work.', '上個月我去倫敦出差。'],
      ["I've also started an evening class, and I've already learnt a lot.", '我也開始上夜間課程，已經學到很多。'],
      ['Have you been on holiday yet this year? Write soon!', '你今年去度假了嗎？盡快回信喔！'],
    ],
    qs: [
      { q: '作者是在三月換工作的。', a: true },
      { q: '作者上個月去倫敦度假。', a: false },
      { q: '作者已經開始上夜間課程了。', a: true },
    ],
  },
};
