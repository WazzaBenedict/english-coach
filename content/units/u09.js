// 單元 9：機場與入境
export default {
  n: 9,
  id: 'd9',
  level: 'A1',
  icon: 'plane',
  title: '機場與入境',
  tip: '入境審查的問題很固定，先背好答案就不怕聽不清楚。',
  cando: '我可以回答入境審查的基本問題。',
  grammar: 'g7',
  lines: [
    ['A', 'May I see your passport, please?', '請出示你的護照。'],
    ['B', 'Here you are.', '在這裡。'],
    ['A', 'What is the purpose of your visit?', '你此行的目的是什麼？'],
    ['B', "I'm here on holiday.", '我來度假。'],
    ['A', 'How long will you stay?', '你會停留多久？'],
    ['B', 'For one week.', '一個星期。'],
    ['A', 'Where will you be staying?', '你會住在哪裡？'],
    ['B', 'At a hotel in the city centre. Here is the address.', '住在市中心的飯店。這是地址。'],
    ['A', 'Okay. Enjoy your stay.', '好的。祝你旅途愉快。'],
  ],
  gist: { q: '這段對話發生在哪裡？', opts: ['飯店櫃台', '機場入境', '餐廳'], a: 1 },
  words: `
passport|n.|/ˈpɑːspɔːt/|護照|May I see your passport, please?|請出示你的護照。|/ˈpæspɔːrt/
see|v.|/siː/|看見|See you tomorrow.|明天見。
purpose|n.|/ˈpɜːpəs/|目的|What is the purpose of your visit?|你此行的目的是什麼？|/ˈpɜːrpəs/
visit|v.|/ˈvɪzɪt/|拜訪、參觀|I will visit Japan next year.|我明年會去日本。
airport|n.|/ˈeəpɔːt/|機場|I am at the airport.|我在機場。|/ˈerpɔːrt/
business|n.|/ˈbɪznəs/|商務、生意|I'm here on business.|我來出差。
question|n.|/ˈkwestʃən/|問題|I have a question.|我有一個問題。
answer|v./n.|/ˈɑːnsə/|回答、答案|I answer slowly.|我慢慢地回答。|/ˈænsər/
officer|n.|/ˈɒfɪsə/|官員、警官|The officer asks me four questions.|那位官員問了我四個問題。|/ˈɔːfɪsər/
why|adv.|/waɪ/|為什麼|Why are you here?|你為什麼來這裡？
hotel|n.|/həʊˈtel/|飯店|I'm staying at a hotel.|我住在飯店。|/hoʊˈtel/
city|n.|/ˈsɪti/|城市|Taipei is a big city.|台北是一個大城市。
centre|n.|/ˈsentə/|中心|The hotel is in the city centre.|飯店在市中心。|/ˈsentər/
enjoy|v.|/ɪnˈdʒɔɪ/|享受、喜歡|I enjoy cooking.|我喜歡做菜。
smile|v./n.|/smaɪl/|微笑|He smiles at me.|他對我微笑。
`,
  frames: [
    { en: "I'm here ___.", zh: '我來這裡＿。', opts: [['on holiday', '度假'], ['on business', '出差'], ['to visit a friend', '拜訪朋友'], ['to study', '念書']] },
    { en: 'For ___.', zh: '停留＿。', opts: [['one week', '一個星期'], ['ten days', '十天'], ['two months', '兩個月']] },
    { en: "I'm staying at ___.", zh: '我住在＿。', opts: [['a hotel', '飯店'], ["my friend's house", '朋友家'], ['a hostel', '青年旅館']] },
  ],
  read: {
    title: 'At the airport',
    text: [
      ['The officer asks me four questions.', '官員問了我四個問題。'],
      ['Why are you here?', '你為什麼來這裡？'],
      ['How long will you stay?', '你會停留多久？'],
      ['Where will you stay?', '你會住在哪裡？'],
      ['I answer slowly and show him the hotel address.', '我慢慢回答，並把飯店地址給他看。'],
      ['He smiles and says, "Enjoy your stay."', '他微笑著說：「祝你旅途愉快。」'],
    ],
    qs: [
      { q: '他把飯店地址給官員看。', a: true },
      { q: '官員很生氣。', a: false },
    ],
  },
};
