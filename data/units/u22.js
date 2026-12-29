// 單元 22：電話與視訊
export default {
  n: 22,
  id: 'd22',
  level: 'A2',
  icon: 'video',
  title: '電話與視訊',
  tip: '電話最難聽清楚。可以直接請對方改用視訊或傳訊息，最後重複一次重點來確認。',
  cando: '我可以在電話上請對方改用視訊或訊息，並重複重點來確認。',
  grammar: 'g3',
  lines: [
    ['A', 'Hello, this is Tom from the language school.', '你好，我是語言學校的 Tom。'],
    ['B', "Hello. I'm sorry, I can't hear you very well.", '你好。抱歉，我聽不太清楚。'],
    ['B', 'Could we do a video call instead?', '我們可以改用視訊通話嗎？'],
    ['A', "Of course. I'm calling about your lesson on Monday.", '當然。我打來是要談你星期一的課。'],
    ['B', "Just a moment, please. I'm turning on the captions.", '請等一下。我正在打開字幕。'],
    ['A', 'The lesson is now at four, not three.', '課現在改到四點，不是三點。'],
    ['B', "So the new time is four o'clock on Monday. Is that right?", '所以新的時間是星期一四點。對嗎？'],
    ['A', "Yes, that's right.", '對，沒錯。'],
    ['B', 'Could you send me a message to confirm?', '可以傳訊息跟我確認嗎？'],
  ],
  gist: { q: '這通電話的重點是什麼？', opts: ['上課時間改了', '學費漲價了', '老師換人了'], a: 0 },
  words: `
call|v./n.|/kɔːl/|打電話；通話|I'll call you tomorrow.|我明天打給你。
video call|phr.|/ˈvɪdiəʊ kɔːl/|視訊通話|Could we do a video call?|我們可以用視訊通話嗎？|/ˈvɪdioʊ kɔːl/
school|n.|/skuːl/|學校|She works in a school.|她在學校工作。
lesson|n.|/ˈlesən/|課|My lesson is on Monday.|我的課在星期一。
moment|n.|/ˈməʊmənt/|片刻|Just a moment, please.|請等一下。|/ˈmoʊmənt/
confirm|v.|/kənˈfɜːm/|確認|Could you confirm the time?|可以確認時間嗎？|/kənˈfɜːrm/
mobile|n.|/ˈməʊbaɪl/|手機（英式）|What's your mobile number?|你的手機號碼是幾號？|/ˈmoʊbəl/
ring|v.|/rɪŋ/|打電話（英式）|I'll ring you later.|我晚點打給你。
information|n.|/ˌɪnfəˈmeɪʃən/|資訊|I need some information.|我需要一些資訊。|/ˌɪnfərˈmeɪʃən/
of course|phr.|/əv ˈkɔːs/|當然|Of course. No problem.|當然。沒問題。|/əv ˈkɔːrs/
is that right|phr.|/ɪz ðæt ˈraɪt/|這樣對嗎|Four o'clock. Is that right?|四點。對嗎？
speak up|phr.|/ˌspiːk ˈʌp/|說大聲一點|Could you speak up, please?|可以請你說大聲一點嗎？
`,
  frames: [
    { en: 'Could we ___ instead?', zh: '我們可以改成＿嗎？', opts: [['do a video call', '視訊通話'], ['use messages', '傳訊息'], ['meet in person', '當面談']] },
    { en: "I'm calling about ___.", zh: '我打來是要談＿。', opts: [['my lesson', '我的課'], ['my appointment', '我的預約'], ['my order', '我的訂單']] },
    { en: 'So the new time is ___. Is that right?', zh: '所以新的時間是＿。對嗎？', opts: [["four o'clock on Monday", '星期一四點'], ['half past two', '兩點半'], ['Friday morning', '星期五早上']] },
  ],
  read: {
    title: 'Phone calls',
    text: [
      ['Phone calls are difficult for me.', '打電話對我來說很難。'],
      ["I can't see the person's face.", '我看不到對方的臉。'],
      ["When my mobile rings, I often don't answer.", '手機響的時候，我常常不接。'],
      ['If I answer, I ask the person to speak up.', '如果我接了，我會請對方說大聲一點。'],
      ['So I usually ask for a video call.', '所以我通常會請對方改用視訊。'],
      ['I am turning on the captions more often now.', '我現在更常打開字幕。'],
      ['At the end, I repeat the important information.', '最後，我會重複一次重要的資訊。'],
      ['Then I ask the person to send a message.', '然後請對方傳訊息給我。'],
    ],
    qs: [
      { q: '作者覺得打電話很容易。', a: false },
      { q: '作者最後會重複重要的資訊。', a: true },
    ],
  },
};
