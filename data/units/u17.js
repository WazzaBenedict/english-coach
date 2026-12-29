// 單元 17：上個週末
export default {
  n: 17,
  id: 'd17',
  level: 'A1',
  icon: 'clapperboard',
  title: '上個週末',
  tip: '過去式的 -ed 字尾很輕，常常聽不到。看到 yesterday、last 這類字，動詞就是過去式。',
  cando: '我可以說出上個週末做了什麼，並問對方。',
  grammar: 'g4',
  lines: [
    ['A', 'How was your weekend?', '你的週末過得如何？'],
    ['B', 'It was great, thanks. I visited my grandparents.', '很棒，謝謝。我去看了我的祖父母。'],
    ['A', 'Lovely. What did you do there?', '真好。你們在那裡做了什麼？'],
    ['B', 'We cooked lunch together and talked a lot.', '我們一起煮午餐，聊了很多。'],
    ['A', 'Did you go out on Sunday?', '你星期天有出門嗎？'],
    ['B', "No, I didn't. I stayed at home and watched a film.", '沒有。我待在家看了一部電影。'],
    ['A', 'Was it good?', '好看嗎？'],
    ['B', 'Yes, it was. I turned on the subtitles.', '好看。我開了字幕。'],
    ['B', 'What about you? What did you do?', '你呢？你做了什麼？'],
  ],
  gist: { q: 'B 星期天做了什麼？', opts: ['去上班', '待在家看電影', '去旅行'], a: 1 },
  words: `
weekend|n.|/ˌwiːkˈend/|週末|How was your weekend?|你的週末過得如何？
grandparents|n.|/ˈɡrænpeərənts/|祖父母|I visited my grandparents.|我去看了祖父母。|/ˈɡrænperənts/
cook|v.|/kʊk/|煮、烹飪|We cooked lunch together.|我們一起煮了午餐。
lunch|n.|/lʌntʃ/|午餐|What did you have for lunch?|你午餐吃了什麼？
stay|v.|/steɪ/|停留、待|I stayed at home.|我待在家。
watch|v.|/wɒtʃ/|觀看|I watched a film.|我看了一部電影。|/wɑːtʃ/
film|n.|/fɪlm/|電影（英式）|It's a good film.|那是一部好電影。
subtitles|n.|/ˈsʌbtaɪtəlz/|字幕|I turned on the subtitles.|我開了字幕。
last|adj.|/lɑːst/|上一個；最後的|I saw him last week.|我上星期見過他。|/læst/
great|adj.|/ɡreɪt/|很棒的|It was great.|很棒。
turn on|phr.|/ˌtɜːn ˈɒn/|打開（電器、功能）|Can you turn on the light?|你可以開燈嗎？|/ˌtɜːrn ˈɑːn/
a lot|phr.|/ə ˈlɒt/|很多|We talked a lot.|我們聊了很多。|/ə ˈlɑːt/
`,
  frames: [
    { en: 'Last weekend, I ___.', zh: '上個週末，我＿。', opts: [['visited my family', '去看了家人'], ['stayed at home', '待在家'], ['watched a film', '看了一部電影'], ['cooked dinner', '煮了晚餐']] },
    { en: 'It was ___.', zh: '那＿。', opts: [['great', '很棒'], ['boring', '很無聊'], ['very busy', '很忙']] },
    { en: 'Did you ___ on Sunday?', zh: '你星期天有＿嗎？', opts: [['go out', '出門'], ['work', '工作'], ['study', '讀書']] },
  ],
  read: {
    title: 'A quiet Sunday',
    text: [
      ['Last Sunday, I stayed at home.', '上星期天，我待在家。'],
      ['In the morning, I cleaned my flat.', '早上，我打掃了公寓。'],
      ['Then I cooked lunch and called my mother.', '然後我煮了午餐，打電話給媽媽。'],
      ['We talked for an hour.', '我們聊了一個小時。'],
      ['In the evening, I watched a film with subtitles.', '晚上，我看了一部有字幕的電影。'],
      ["I didn't go out, but I enjoyed the day.", '我沒有出門，但是那天過得很開心。'],
    ],
    qs: [
      { q: '作者星期天出門了。', a: false },
      { q: '作者和媽媽聊了一個小時。', a: true },
    ],
  },
};
