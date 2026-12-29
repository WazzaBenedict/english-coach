// 單元 3：聊工作與興趣
export default {
  n: 3,
  id: 'd3',
  level: 'A1',
  icon: 'briefcase',
  title: '聊工作與興趣',
  tip: '閒聊的核心話題。準備好自己的答案。',
  cando: '我可以聊自己的興趣和平常做的事。',
  grammar: 'g2',
  lines: [
    ['A', 'What do you do in your free time?', '你有空的時候都做什麼？'],
    ['B', 'I like watching films and taking photos.', '我喜歡看電影和拍照。'],
    ['A', 'What kind of films do you like?', '你喜歡哪一種電影？'],
    ['B', 'I like action films. I always turn on the subtitles.', '我喜歡動作片。我都會開字幕。'],
    ['A', 'Me too! Do you play any sports?', '我也是！你有做什麼運動嗎？'],
    ['B', 'I go swimming twice a week.', '我一週游泳兩次。'],
    ['A', 'How long have you been learning English?', '你學英文多久了？'],
    ['B', 'I started again this month. I want to talk with people from other countries.', '我這個月重新開始學。我想和其他國家的人聊天。'],
  ],
  gist: { q: '他們在聊什麼？', opts: ['工作上的問題', '興趣和空閒時間', '明天的天氣'], a: 1 },
  words: `
like|v.|/laɪk/|喜歡|I like this song.|我喜歡這首歌。
take|v.|/teɪk/|拿、搭乘|Take the number 5 bus.|搭 5 號公車。
time|n.|/taɪm/|時間|What time is it?|現在幾點？
read|v.|/riːd/|讀|I read a book every week.|我每週讀一本書。
travel|v./n.|/ˈtrævəl/|旅行|I love to travel.|我熱愛旅行。
play|v.|/pleɪ/|玩、打（球）|Do you play any sports?|你有做什麼運動嗎？
sport|n.|/spɔːt/|運動|My favourite sport is swimming.|我最喜歡的運動是游泳。|/spɔːrt/
go|v.|/ɡəʊ/|去|I go to work by bus.|我搭公車去上班。|/ɡoʊ/
swim|v.|/swɪm/|游泳|I go swimming twice a week.|我一週游泳兩次。
week|n.|/wiːk/|星期、週|I study five days a week.|我一週讀五天。
start|v.|/stɑːt/|開始|The class starts at nine.|課九點開始。|/stɑːrt/
want|v.|/wɒnt/|想要|I want a cup of coffee.|我想要一杯咖啡。|/wɑːnt/
people|n.|/ˈpiːpəl/|人們|Many people live here.|很多人住在這裡。
other|adj.|/ˈʌðə/|其他的|I want to visit other countries.|我想去其他國家看看。|/ˈʌðər/
country|n.|/ˈkʌntri/|國家|Which country are you from?|你來自哪個國家？
`,
  frames: [
    { en: 'I like ___.', zh: '我喜歡＿。', opts: [['watching films', '看電影'], ['taking photos', '拍照'], ['cooking', '做菜'], ['reading', '閱讀']] },
    { en: 'I go ___ twice a week.', zh: '我一週＿兩次。', opts: [['swimming', '游泳'], ['running', '跑步'], ['shopping', '購物']] },
    { en: 'I want to ___.', zh: '我想要＿。', opts: [['talk with people from other countries', '和其他國家的人聊天'], ['travel', '旅行'], ['learn English', '學英文']] },
  ],
  read: {
    title: 'My free time',
    text: [
      ['I work from Monday to Friday.', '我星期一到星期五工作。'],
      ['In the evening, I study English for an hour.', '晚上我讀一小時英文。'],
      ['At the weekend, I go swimming.', '週末我去游泳。'],
      ['I also like watching films with subtitles.', '我也喜歡看有字幕的電影。'],
      ["My friend likes football, but I don't.", '我朋友喜歡足球，但我不喜歡。'],
    ],
    qs: [
      { q: '他每天晚上讀一小時英文。', a: true },
      { q: '他喜歡足球。', a: false },
    ],
  },
};
