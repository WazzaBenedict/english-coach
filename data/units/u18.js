// 單元 18：假期回憶
export default {
  n: 18,
  id: 'd18',
  level: 'A2',
  icon: 'camera',
  title: '假期回憶',
  tip: '說故事時用 first、then、finally 排順序，對方比較容易跟上。',
  cando: '我可以照順序說出一次旅行或假期的經過。',
  grammar: 'g15',
  lines: [
    ['A', 'Did you go anywhere last summer?', '你去年夏天有去哪裡嗎？'],
    ['B', 'Yes, I went to Japan for a week.', '有，我去了日本一個星期。'],
    ['A', 'How did you get there?', '你怎麼去的？'],
    ['B', 'I flew from Taipei. It took three hours.', '我從台北搭飛機。花了三個小時。'],
    ['A', 'What was the weather like?', '天氣怎麼樣？'],
    ['B', "It was hot, but it didn't rain.", '很熱，但是沒有下雨。'],
    ['A', 'What did you do?', '你做了什麼？'],
    ['B', 'First we visited Tokyo. Then we took a train to Kyoto.', '我們先去了東京。然後搭火車到京都。'],
    ['B', 'Finally, we bought some presents for my family.', '最後，我們買了一些禮物給我的家人。'],
  ],
  gist: { q: 'B 去年夏天去了哪裡？', opts: ['英格蘭', '日本', '沒有出門'], a: 1 },
  words: `
summer|n.|/ˈsʌmə/|夏天|I went to Japan last summer.|我去年夏天去了日本。|/ˈsʌmər/
holiday|n.|/ˈhɒlədeɪ/|假期（英式）|We went on holiday in July.|我們七月去度假。|/ˈhɑːlədeɪ/
fly|v.|/flaɪ/|搭飛機、飛|I flew from Taipei.|我從台北搭飛機。
rain|v./n.|/reɪn/|下雨；雨|It didn't rain.|沒有下雨。
present|n.|/ˈprezənt/|禮物|I bought a present for my mother.|我買了禮物給媽媽。
museum|n.|/mjuːˈziːəm/|博物館|We visited a museum.|我們參觀了博物館。
trip|n.|/trɪp/|旅行|How was your trip?|你的旅行如何？
first|adv./adj.|/fɜːst/|首先；第一（個）|First we visited Tokyo.|我們先去了東京。|/fɜːrst/
then|adv.|/ðen/|然後|Then we took a train.|然後我們搭了火車。
finally|adv.|/ˈfaɪnəli/|最後|Finally, we went home.|最後，我們回家了。
ago|adv.|/əˈɡəʊ/|…以前|I came here two years ago.|我兩年前來這裡。|/əˈɡoʊ/
anywhere|adv.|/ˈeniweə/|任何地方|Did you go anywhere?|你有去哪裡嗎？|/ˈeniwer/
`,
  frames: [
    { en: 'I went to ___ last year.', zh: '我去年去了＿。', opts: [['Japan', '日本'], ['Korea', '韓國'], ['the beach', '海邊']] },
    { en: 'I went there by ___.', zh: '我搭＿去的。', opts: [['plane', '飛機'], ['train', '火車'], ['bus', '公車']] },
    { en: 'First we ___.', zh: '我們先＿。', opts: [['visited a museum', '參觀了博物館'], ['had lunch', '吃了午餐'], ['went shopping', '去買了東西']] },
  ],
  read: {
    title: 'My trip',
    text: [
      ['Two years ago, I went to London on holiday with a friend.', '兩年前，我和朋友去倫敦度假。'],
      ['We flew from Taipei, and it took a long time.', '我們從台北搭飛機，花了很久的時間。'],
      ['First we visited a famous museum.', '我們先參觀了一間有名的博物館。'],
      ['Then we had fish and chips near the river.', '然後我們在河邊吃了炸魚薯條。'],
      ["It rained every day, but we didn't mind.", '每天都下雨，但是我們不在意。'],
      ['Finally, we bought presents and flew home.', '最後，我們買了禮物，搭飛機回家。'],
    ],
    qs: [
      { q: '他們先去了博物館。', a: true },
      { q: '那幾天天氣很好，沒有下雨。', a: false },
    ],
  },
};
