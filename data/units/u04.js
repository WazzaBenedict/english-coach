// 單元 4：餐廳點餐
export default {
  n: 4,
  id: 'd4',
  level: 'A1',
  icon: 'utensils',
  title: '餐廳點餐',
  tip: "英國的 chips 是薯條。看菜單指著點也完全沒問題：I'll have this one, please.",
  cando: '我可以在餐廳點餐、回答店員的問題並結帳。',
  grammar: 'g3',
  lines: [
    ['A', 'Hi, are you ready to order?', '嗨，可以點餐了嗎？'],
    ['B', "Yes. I'd like the chicken sandwich, please.", '可以。我想要雞肉三明治，麻煩你。'],
    ['A', 'Would you like chips or salad with that?', '要搭配薯條還是沙拉？'],
    ['B', 'Salad, please.', '沙拉，謝謝。'],
    ['A', 'Anything to drink?', '要喝點什麼嗎？'],
    ['B', 'Just water, please.', '水就好，謝謝。'],
    ['A', 'Eat in or take away?', '內用還是外帶？'],
    ['B', 'Eat in, please. Can I pay by card?', '內用。我可以刷卡嗎？'],
    ['A', 'Sure. That will be twelve pounds.', '當然。一共十二英鎊。'],
  ],
  gist: { q: '這段對話發生在哪裡？', opts: ['餐廳', '車站', '飯店'], a: 0 },
  words: `
ready|adj.|/ˈredi/|準備好的|Are you ready to order?|可以點餐了嗎？
order|v./n.|/ˈɔːdə/|點餐、訂單|I'd like to order now.|我想現在點餐。|/ˈɔːrdər/
chicken|n.|/ˈtʃɪkɪn/|雞肉|I'd like the chicken sandwich.|我想要雞肉三明治。
sandwich|n.|/ˈsænwɪdʒ/|三明治|A cheese sandwich, please.|一個起司三明治，謝謝。|/ˈsænwɪtʃ/
chips|n.|/tʃɪps/|薯條（英式說法）；晶片|Would you like chips or salad?|要薯條還是沙拉？
salad|n.|/ˈsæləd/|沙拉|Salad, please.|沙拉，謝謝。
drink|v./n.|/drɪŋk/|喝；飲料|Would you like a drink?|你想喝點什麼嗎？
water|n.|/ˈwɔːtə/|水|Can I have some water?|可以給我一些水嗎？|/ˈwɔːtər/
anything|pron.|/ˈeniθɪŋ/|任何東西|Anything to drink?|要喝點什麼嗎？
food|n.|/fuːd/|食物|The food is delicious.|這食物很好吃。
eat|v.|/iːt/|吃|What do you want to eat?|你想吃什麼？
take away|phr.|/ˈteɪk əweɪ/|外帶|Eat in or take away?|內用還是外帶？
pay|v.|/peɪ/|付錢|Can I pay by card?|我可以刷卡嗎？
card|n.|/kɑːd/|卡片、信用卡|Can I pay by card?|我可以刷卡嗎？|/kɑːrd/
sure|adj.|/ʃɔː/|確定的|Are you sure?|你確定嗎？|/ʃʊr/
`,
  frames: [
    { en: "I'd like ___, please.", zh: '我想要＿，麻煩你。', opts: [['the chicken sandwich', '雞肉三明治'], ['a cup of tea', '一杯茶'], ['fish and chips', '炸魚薯條'], ['the bill', '帳單']] },
    { en: 'Can I pay by ___?', zh: '我可以用＿付款嗎？', opts: [['card', '卡'], ['cash', '現金'], ['phone', '手機']] },
    { en: 'Just ___, please.', zh: '＿就好，謝謝。', opts: [['water', '水'], ['a coffee', '一杯咖啡'], ['a small one', '小的']] },
  ],
  read: {
    title: 'Lunch at a café',
    text: [
      ['Today I am having lunch at a small café.', '今天我在一家小咖啡館吃午餐。'],
      ['I am eating a chicken sandwich and a salad.', '我正在吃雞肉三明治和沙拉。'],
      ['My friend is drinking tea.', '我朋友正在喝茶。'],
      ['The food is cheap and delicious.', '食物便宜又好吃。'],
      ['Lunch costs twelve pounds.', '午餐要十二英鎊。'],
      ['I pay by card.', '我刷卡付錢。'],
    ],
    qs: [{ q: '他正在吃雞肉三明治。', a: true }, { q: '他付現金。', a: false }],
  },
};
