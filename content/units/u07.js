// 單元 7：約時間
export default {
  n: 7,
  id: 'd7',
  level: 'A1',
  icon: 'calendar',
  title: '約時間',
  tip: '確認時間地點時，重複一次對方說的，再請對方傳訊息給你。',
  cando: '我可以和朋友約時間地點，並請對方把地址傳給我。',
  grammar: 'g5',
  lines: [
    ['A', 'Are you free this Saturday?', '你這個星期六有空嗎？'],
    ['B', "Yes, I am. What's up?", '有啊。怎麼了？'],
    ['A', 'Do you want to have lunch together?', '要不要一起吃午餐？'],
    ['B', 'Sounds great. What time?', '聽起來很棒。幾點？'],
    ['A', 'How about twelve thirty?', '十二點半如何？'],
    ['B', 'Twelve thirty is fine. Where should we meet?', '十二點半可以。我們在哪裡碰面？'],
    ['A', "Let's meet at the coffee shop near the station.", '在車站附近的咖啡店見吧。'],
    ['B', 'Okay. Could you text me the address?', '好。你可以把地址傳給我嗎？'],
    ['A', "Sure, I'll send it now.", '當然，我現在傳。'],
  ],
  gist: { q: '他們約好做什麼？', opts: ['一起吃午餐', '一起看電影', '一起上課'], a: 0 },
  words: `
Saturday|n.|/ˈsætədeɪ/|星期六|Are you free this Saturday?|你這個星期六有空嗎？|/ˈsætərdeɪ/
together|adv.|/təˈɡeðə/|一起|Let's have lunch together.|我們一起吃午餐吧。|/təˈɡeðər/
tomorrow|n./adv.|/təˈmɒrəʊ/|明天|I will call you tomorrow.|我明天打給你。|/təˈmɑːroʊ/
morning|n.|/ˈmɔːnɪŋ/|早上|Good morning!|早安！|/ˈmɔːrnɪŋ/
o'clock|adv.|/əˈklɒk/|…點鐘|How about six o'clock?|六點如何？|/əˈklɑːk/
sound|v.|/saʊnd/|聽起來|That sounds great.|聽起來很棒。
how about|phr.|/ˈhaʊ əbaʊt/|…怎麼樣？|How about twelve thirty?|十二點半如何？
fine|adj.|/faɪn/|可以的、很好的|Twelve thirty is fine.|十二點半可以。
Sunday|n.|/ˈsʌndeɪ/|星期日|See you on Sunday.|星期日見。
restaurant|n.|/ˈrestrɒnt/|餐廳|The restaurant is near the station.|餐廳在車站附近。|/ˈrestrɑːnt/
let's|phr.|/lets/|我們…吧|Let's meet at the coffee shop.|我們在咖啡店見吧。
coffee|n.|/ˈkɒfi/|咖啡|A coffee, please.|一杯咖啡，謝謝。|/ˈkɔːfi/
shop|n.|/ʃɒp/|商店|The shop is closed.|那家店關了。|/ʃɑːp/
text|v./n.|/tekst/|傳訊息、簡訊|Could you text me the address?|你可以把地址傳給我嗎？
after|prep.|/ˈɑːftə/|在…之後|After lunch, we will go for a walk.|午餐後我們會去散步。|/ˈæftər/
`,
  frames: [
    { en: 'Are you free ___?', zh: '你＿有空嗎？', opts: [['this Saturday', '這個星期六'], ['tomorrow evening', '明天晚上'], ['next week', '下星期']] },
    { en: 'How about ___?', zh: '＿如何？', opts: [['twelve thirty', '十二點半'], ["six o'clock", '六點'], ['Sunday morning', '星期天早上']] },
    { en: "Let's meet at ___.", zh: '我們在＿見吧。', opts: [['the coffee shop', '咖啡店'], ['the station', '車站'], ['my office', '我的辦公室']] },
  ],
  read: {
    title: 'Plans for Saturday',
    text: [
      ['On Saturday I am going to meet my friend.', '星期六我要和朋友見面。'],
      ['We are going to have lunch at twelve thirty.', '我們要在十二點半吃午餐。'],
      ['The restaurant is near the station.', '餐廳在車站附近。'],
      ['She will send me the address.', '她會把地址傳給我。'],
      ['After lunch, we will go for a walk.', '午餐後我們會去散步。'],
    ],
    qs: [
      { q: '他們要在十二點半吃午餐。', a: true },
      { q: '餐廳離車站很遠。', a: false },
    ],
  },
};
