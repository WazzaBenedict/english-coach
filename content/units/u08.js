// 單元 8：天氣與週末
export default {
  n: 8,
  id: 'd8',
  level: 'A1',
  icon: 'cloud-sun',
  title: '天氣與週末',
  tip: '外國人最愛的開場話題。',
  cando: '我可以聊天氣，並說出上個週末做了什麼。',
  grammar: 'g4',
  lines: [
    ['A', "It's a beautiful day, isn't it?", '今天天氣真好，對吧？'],
    ['B', 'Yes, it is. It was raining all last week.', '對啊。上星期整週都在下雨。'],
    ['A', 'How was your weekend?', '你週末過得如何？'],
    ['B', 'It was good. I went hiking with my friends.', '很好。我和朋友去爬山。'],
    ['A', 'That sounds fun. Where did you go?', '聽起來很有趣。你們去哪裡？'],
    ['B', 'We went to a mountain near Taipei. The view was amazing.', '我們去了台北附近的一座山。風景超棒。'],
    ['A', 'Do you have any plans for next weekend?', '你下週末有什麼計畫嗎？'],
    ['B', 'Not yet. Maybe I will stay at home and study English.', '還沒有。也許我會待在家讀英文。'],
  ],
  gist: { q: 'B 上個週末做了什麼？', opts: ['待在家', '去爬山', '去上班'], a: 1 },
  words: `
beautiful|adj.|/ˈbjuːtɪfəl/|美麗的|It's a beautiful day.|今天天氣真好。
weather|n.|/ˈweðə/|天氣|How is the weather today?|今天天氣如何？|/ˈweðər/
hot|adj.|/hɒt/|熱的|It is hot today.|今天很熱。|/hɑːt/
cold|adj.|/kəʊld/|冷的|The water is cold.|水很冷。|/koʊld/
all|det.|/ɔːl/|全部、整個|It was raining all last week.|上星期整週都在下雨。
hiking|n.|/ˈhaɪkɪŋ/|健行、爬山|I went hiking with my friends.|我和朋友去爬山。
fun|n./adj.|/fʌn/|樂趣、有趣的|That sounds fun.|聽起來很有趣。
mountain|n.|/ˈmaʊntən/|山|We went to a mountain near Taipei.|我們去了台北附近的一座山。
view|n.|/vjuː/|風景、景色|The view was amazing.|風景超棒。
amazing|adj.|/əˈmeɪzɪŋ/|令人驚嘆的|The food was amazing.|食物好吃極了。
maybe|adv.|/ˈmeɪbi/|也許|Maybe we can meet next week.|也許我們下週可以見面。
home|n.|/həʊm/|家|I am going home.|我要回家了。|/hoʊm/
tired|adj.|/ˈtaɪəd/|累的|I am very tired.|我非常累。|/ˈtaɪərd/
happy|adj.|/ˈhæpi/|開心的|I am happy to see you.|很高興見到你。
hour|n.|/ˈaʊə/|小時|We walked for three hours.|我們走了三個小時。|/ˈaʊər/
`,
  frames: [
    { en: 'I went ___ with my friends.', zh: '我和朋友去＿。', opts: [['hiking', '爬山'], ['shopping', '購物'], ['swimming', '游泳']] },
    { en: 'It was ___.', zh: '那＿。', opts: [['good', '很好'], ['fun', '很好玩'], ['tiring', '很累'], ['amazing', '很棒']] },
    { en: 'It was ___ all last week.', zh: '上星期整週都＿。', opts: [['raining', '在下雨'], ['hot', '很熱'], ['cold', '很冷']] },
  ],
  read: {
    title: 'Last weekend',
    text: [
      ['Last weekend the weather was beautiful.', '上個週末天氣很好。'],
      ['I went hiking with two friends.', '我和兩個朋友去爬山。'],
      ['We walked for three hours.', '我們走了三個小時。'],
      ['We ate lunch at the top of the mountain.', '我們在山頂吃午餐。'],
      ['I was tired, but I was happy.', '我很累，但是很開心。'],
    ],
    qs: [
      { q: '上個週末下雨。', a: false },
      { q: '他們走了三個小時。', a: true },
    ],
  },
};
