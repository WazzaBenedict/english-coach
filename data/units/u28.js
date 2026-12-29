// 單元 28：興趣與喜好
export default {
  n: 28,
  id: 'd28',
  level: 'A2',
  icon: 'heart',
  title: '興趣與喜好',
  tip: "有些動詞後面只能接 -ing（enjoy、don't mind），有些只能接 to（want、would like、decide、hope）；like、love、hate 兩種都可以。把動詞和後面的形式當成一組背：enjoy cooking、decide to learn。",
  cando: '我可以聊我的興趣，說出我喜歡、討厭和不介意做的事。',
  grammar: 'g21',
  lines: [
    ['A', 'What do you do in your free time?', '你有空的時候都做什麼？'],
    ['B', 'I enjoy cooking, and I love taking photos.', '我喜歡煮菜，也很愛拍照。'],
    ['A', 'Nice! Are you good at cooking?', '不錯耶！你很會煮菜嗎？'],
    ['B', 'Not bad, but I hate washing up! What about you?', '還可以，不過我討厭洗碗！你呢？'],
    ['A', "I'm keen on gardening. I spend hours in my garden.", '我很喜歡園藝。我在花園裡一待就是好幾個小時。'],
    ['B', "Really? I'm interested in plants, but I haven't got a garden.", '真的嗎？我對植物很有興趣，可是我沒有花園。'],
    ['A', 'You could start with a few plants indoors.', '你可以先在室內種幾盆植物。'],
    ['B', "Good idea. I've decided to learn something new this year.", '好主意。我已經決定今年要學點新東西。'],
    ['A', 'Would you like to join our gardening club?', '你想加入我們的園藝社嗎？'],
    ['B', "I'd love to. I don't mind getting my hands dirty!", '我很樂意。我不介意把手弄髒！'],
  ],
  gist: { q: 'A 邀請 B 做什麼？', opts: ['一起煮晚餐', '加入園藝社', '去拍照'], a: 1 },
  words: `
free time|n.|/ˌfriː ˈtaɪm/|空閒時間|What do you do in your free time?|你有空的時候都做什麼？
love|v.|/lʌv/|很喜歡、愛|I love taking photos.|我很愛拍照。
good at|phr.|/ˈɡʊd ət/|擅長|She's good at cooking.|她很會煮菜。
hate|v.|/heɪt/|討厭|I hate washing up.|我討厭洗碗。
keen on|phr.|/ˈkiːn ɒn/|很喜歡、熱衷（英式）|I'm keen on gardening.|我很喜歡園藝。|/ˈkiːn ɑːn/
garden|n.|/ˈɡɑːdən/|花園、院子|We sat in the garden.|我們坐在花園裡。|/ˈɡɑːrdən/
interested in|phr.|/ˈɪntrəstɪd ɪn/|對…有興趣|I'm interested in plants.|我對植物有興趣。
plant|n.|/plɑːnt/|植物|I water the plants every day.|我每天幫植物澆水。|/plænt/
join|v.|/dʒɔɪn/|加入、參加|Would you like to join us?|你想加入我們嗎？
club|n.|/klʌb/|社團、俱樂部|I joined a photography club.|我加入了攝影社。
don't mind|phr.|/ˌdəʊnt ˈmaɪnd/|不介意|I don't mind waiting.|我不介意等。|/ˌdoʊnt ˈmaɪnd/
dirty|adj.|/ˈdɜːti/|髒的|My hands are dirty.|我的手很髒。|/ˈdɜːrti/
`,
  frames: [
    { en: 'I enjoy ___.', zh: '我喜歡＿。', opts: [['cooking', '煮菜'], ['taking photos', '拍照'], ['watching films', '看電影']] },
    { en: "I'm not very good at ___.", zh: '我不太會＿。', opts: [['singing', '唱歌'], ['drawing', '畫畫'], ['remembering names', '記名字']] },
    { en: "I've decided to ___.", zh: '我已經決定要＿。', opts: [['learn something new', '學點新東西'], ['join a club', '參加社團'], ['get more exercise', '多運動']] },
    { en: "I don't mind ___.", zh: '我不介意＿。', opts: [['waiting', '等'], ['getting up early', '早起'], ['working at weekends', '週末上班']] },
  ],
  read: {
    title: 'My hobbies',
    text: [
      ['I have two hobbies. I love cooking and taking photos.', '我有兩個興趣。我很愛煮菜和拍照。'],
      ['At weekends, I enjoy trying new recipes.', '週末我喜歡嘗試新食譜。'],
      ["I'm not keen on washing up, but I don't mind doing it.", '我不太喜歡洗碗，不過我不介意洗。'],
      ['Last month I decided to join a photography club.', '上個月我決定加入一個攝影社。'],
      ['The other members are friendly, and I hope to learn a lot from them.', '其他社員很友善，我希望能向他們學到很多。'],
      ['Next year I would like to take a cooking course in Italy.', '明年我想去義大利上烹飪課。'],
    ],
    qs: [
      { q: '作者上個月決定加入攝影社。', a: true },
      { q: '作者很喜歡洗碗。', a: false },
    ],
  },
};
