// 單元 13：家人
export default {
  n: 13,
  id: 'd13',
  level: 'A1',
  icon: 'users',
  title: '家人',
  tip: '聊家人是最常見的閒聊話題。have got 是英國人說「有」的常用說法。',
  cando: '我可以介紹我的家人，並問對方的家庭狀況。',
  grammar: 'g11',
  lines: [
    ['A', 'Have you got any brothers or sisters?', '你有兄弟姊妹嗎？'],
    ['B', "Yes, I've got one sister. She's a nurse.", '有，我有一個姊姊。她是護理師。'],
    ['B', 'She works in a hospital.', '她在醫院工作。'],
    ['A', 'Are you married?', '你結婚了嗎？'],
    ['B', "No, I'm not. I live with my parents.", '沒有。我和爸媽住在一起。'],
    ['A', 'Is this your family in the photo?', '照片裡是你的家人嗎？'],
    ['B', "Yes. This is my mother, and that's my father.", '對。這是我媽媽，那是我爸爸。'],
    ['A', 'Who are the children?', '這些小孩是誰？'],
    ['B', "They're my sister's children.", '他們是我姊姊的孩子。'],
  ],
  gist: { q: '他們在聊什麼？', opts: ['工作', '家人', '天氣'], a: 1 },
  words: `
brother|n.|/ˈbrʌðə/|兄弟|I've got one brother.|我有一個兄弟。|/ˈbrʌðər/
sister|n.|/ˈsɪstə/|姊妹|My sister is a nurse.|我的姊姊是護理師。|/ˈsɪstər/
mother|n.|/ˈmʌðə/|媽媽|This is my mother.|這是我媽媽。|/ˈmʌðər/
father|n.|/ˈfɑːðə/|爸爸|My father is a driver.|我爸爸是司機。|/ˈfɑːðər/
parents|n.|/ˈpeərənts/|父母|I live with my parents.|我和爸媽住在一起。|/ˈperənts/
children|n.|/ˈtʃɪldrən/|孩子們|They have two children.|他們有兩個孩子。
married|adj.|/ˈmærid/|已婚的|Are you married?|你結婚了嗎？
husband|n.|/ˈhʌzbənd/|丈夫|Her husband is a teacher.|她的先生是老師。
wife|n.|/waɪf/|妻子|His wife works in a bank.|他的太太在銀行工作。
photo|n.|/ˈfəʊtəʊ/|照片|Is this your family in the photo?|照片裡是你的家人嗎？|/ˈfoʊtoʊ/
hospital|n.|/ˈhɒspɪtəl/|醫院|She works in a hospital.|她在醫院工作。|/ˈhɑːspɪtəl/
have got|phr.|/hæv ˈɡɒt/|有（英式）|I've got one sister.|我有一個姊姊。|/hæv ˈɡɑːt/
`,
  frames: [
    { en: "I've got ___.", zh: '我有＿。', opts: [['one sister', '一個姊妹'], ['two brothers', '兩個兄弟'], ['a big family', '一個大家庭']] },
    { en: 'My ___ works in a hospital.', zh: '我的＿在醫院工作。', opts: [['sister', '姊妹'], ['father', '爸爸'], ['friend', '朋友']] },
    { en: 'I live with my ___.', zh: '我和我的＿住在一起。', opts: [['parents', '爸媽'], ['family', '家人'], ['husband', '先生'], ['wife', '太太']] },
  ],
  read: {
    title: 'My family',
    text: [
      ["I've got a small family.", '我的家庭很小。'],
      ['My father is a driver, and my mother is a teacher.', '我爸爸是司機，我媽媽是老師。'],
      ["I've got one sister, but I haven't got any brothers.", '我有一個姊姊，但是沒有兄弟。'],
      ["My sister's name is Emma.", '我姊姊的名字是 Emma。'],
      ['She has got two children.', '她有兩個小孩。'],
      ['We have dinner together every Sunday.', '我們每個星期天一起吃晚餐。'],
    ],
    qs: [
      { q: '作者有一個兄弟。', a: false },
      { q: 'Emma 有兩個小孩。', a: true },
    ],
  },
};
