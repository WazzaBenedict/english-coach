// 單元 19：計畫與邀請
export default {
  n: 19,
  id: 'd19',
  level: 'A2',
  icon: 'party-popper',
  title: '計畫與邀請',
  tip: "受邀時說 I'd love to. 不能去就說 I'm afraid I can't. 地址和時間請對方傳訊息最保險。",
  cando: '我可以說出我的計畫，並邀請別人、接受或婉拒邀請。',
  grammar: 'g5',
  lines: [
    ['A', 'What are you going to do this weekend?', '你這個週末打算做什麼？'],
    ['B', "I'm going to have a rest. I'm not going to work.", '我打算休息。我不打算工作。'],
    ['A', "We're having a barbecue on Saturday. Would you like to come?", '我們星期六要烤肉。你想來嗎？'],
    ['B', "I'd love to. What time does it start?", '我很樂意。幾點開始？'],
    ['A', "About two o'clock, at my house.", '大約兩點，在我家。'],
    ['B', 'Great. Shall I bring something?', '太好了。我要帶點什麼嗎？'],
    ['A', 'Just a drink. Is your sister free too?', '帶飲料就好。你姊姊也有空嗎？'],
    ['B', "I'm afraid she can't come. She's working on Saturday.", '她恐怕不能來。她星期六要上班。'],
    ['B', 'Could you send me the address by message?', '可以傳訊息告訴我地址嗎？'],
  ],
  gist: { q: 'A 邀請 B 做什麼？', opts: ['去烤肉', '去上班', '去看醫生'], a: 0 },
  words: `
plan|n./v.|/plæn/|計畫|What are your plans?|你有什麼計畫？
rest|n./v.|/rest/|休息|I'm going to have a rest.|我打算休息。
bring|v.|/brɪŋ/|帶來|Shall I bring something?|我要帶點什麼嗎？
free|adj.|/friː/|有空的；免費的|Are you free on Saturday?|你星期六有空嗎？
address|n.|/əˈdres/|地址|What's your address?|你的地址是什麼？
message|n.|/ˈmesɪdʒ/|訊息|Could you send me a message?|可以傳訊息給我嗎？
send|v.|/send/|寄、傳送|I'll send you the address.|我會把地址傳給你。
party|n.|/ˈpɑːti/|派對|We're having a party.|我們要辦派對。|/ˈpɑːrti/
going to|phr.|/ˈɡəʊɪŋ tə/|打算、將要|I'm going to study tonight.|我今晚打算讀書。|/ˈɡoʊɪŋ tə/
would you like|phr.|/wʊd ju ˈlaɪk/|你想要…嗎|Would you like to come?|你想來嗎？
I'd love to|phr.|/aɪd ˈlʌv tuː/|我很樂意|Thanks, I'd love to.|謝謝，我很樂意。
I'm afraid|phr.|/aɪm əˈfreɪd/|恐怕、很抱歉|I'm afraid I can't come.|我恐怕不能來。
`,
  frames: [
    { en: "I'm going to ___ this weekend.", zh: '我這個週末打算＿。', opts: [['have a rest', '休息'], ['visit my parents', '去看爸媽'], ['study English', '讀英文']] },
    { en: 'Would you like to ___?', zh: '你想＿嗎？', opts: [['come', '來'], ['come to my party', '來我的派對'], ['have dinner with us', '和我們吃晚餐'], ['go for a coffee', '去喝杯咖啡']] },
    { en: "I'm afraid I can't. I'm ___ on Saturday.", zh: '恐怕不行。我星期六＿。', opts: [['working', '要上班'], ['busy', '很忙'], ['away', '不在']] },
  ],
  read: {
    title: 'Weekend plans',
    text: [
      ['This weekend is going to be busy.', '這個週末會很忙。'],
      ["On Saturday, I'm going to a barbecue at Tom's house.", '星期六，我要去 Tom 家烤肉。'],
      ["I'm going to bring some drinks.", '我打算帶一些飲料。'],
      ["My sister isn't going to come because she is working.", '我姊姊不會來，因為她要上班。'],
      ["On Sunday, I'm going to study English in the morning.", '星期天早上，我打算讀英文。'],
      ["Then I'm going to have a rest.", '然後我打算休息。'],
    ],
    qs: [
      { q: '作者的姊姊會一起去烤肉。', a: false },
      { q: '作者星期天早上打算讀英文。', a: true },
    ],
  },
};
