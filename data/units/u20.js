// 單元 20：描述人與比較
export default {
  n: 20,
  id: 'd20',
  level: 'A2',
  icon: 'scale',
  title: '描述人與比較',
  tip: "What's she like? 問個性，What does she look like? 問長相，兩句很像但意思不同。",
  cando: '我可以描述一個人的個性和外表，並做簡單的比較。',
  grammar: 'g9',
  lines: [
    ['A', "What's your new manager like?", '你的新主管是怎樣的人？'],
    ['B', "She's really friendly, and she's very patient.", '她真的很友善，而且很有耐心。'],
    ['A', 'What does she look like?', '她長什麼樣子？'],
    ['B', "She's tall, and she's got short dark hair.", '她很高，留著深色短髮。'],
    ['A', 'Is she older than you?', '她年紀比你大嗎？'],
    ['B', "No, she's a bit younger than me.", '不，她比我年輕一點。'],
    ['A', 'Is this job better than your old one?', '這份工作比你以前的好嗎？'],
    ['B', "Yes, it's more interesting, and the office is quieter.", '是的，比較有趣，辦公室也比較安靜。'],
    ['B', 'My old office was the noisiest place in the world!', '我以前的辦公室是全世界最吵的地方！'],
  ],
  gist: { q: 'B 覺得新主管怎麼樣？', opts: ['很兇', '友善又有耐心', '不認識'], a: 1 },
  words: `
manager|n.|/ˈmænɪdʒə/|主管、經理|My manager is very kind.|我的主管人很好。|/ˈmænɪdʒər/
friendly|adj.|/ˈfrendli/|友善的|She's really friendly.|她真的很友善。
patient|adj.|/ˈpeɪʃənt/|有耐心的|Please be patient.|請有耐心。
tall|adj.|/tɔːl/|高的|He's very tall.|他很高。
short|adj.|/ʃɔːt/|短的、矮的|She's got short hair.|她留著短髮。|/ʃɔːrt/
hair|n.|/heə/|頭髮|He's got dark hair.|他的頭髮是深色的。|/her/
young|adj.|/jʌŋ/|年輕的|She's younger than me.|她比我年輕。
better|adj.|/ˈbetə/|比較好的|This one is better.|這個比較好。|/ˈbetər/
worse|adj.|/wɜːs/|比較差的|The weather is worse today.|今天天氣比較差。|/wɜːrs/
funny|adj.|/ˈfʌni/|風趣的、好笑的|He's very funny.|他很風趣。
look like|phr.|/ˈlʊk laɪk/|看起來像、長得|What does she look like?|她長什麼樣子？
a bit|phr.|/ə ˈbɪt/|有一點|I'm a bit tired.|我有點累。
`,
  frames: [
    { en: "She's really ___.", zh: '她真的很＿。', opts: [['friendly', '友善'], ['patient', '有耐心'], ['funny', '風趣'], ['quiet', '安靜']] },
    { en: "He's got ___ hair.", zh: '他留著＿頭髮。', opts: [['short dark', '深色短'], ['long', '長'], ['grey', '灰白']] },
    { en: 'This one is ___ than that one.', zh: '這個比那個＿。', opts: [['better', '好'], ['worse', '差'], ['cheaper', '便宜'], ['more interesting', '有趣'], ['quieter', '安靜']] },
  ],
  read: {
    title: 'My best friend',
    text: [
      ['My best friend is called David.', '我最好的朋友叫 David。'],
      ['He is taller than me, and he has got short hair.', '他比我高，留著短髮。'],
      ['He is the funniest person in our office.', '他是我們辦公室最風趣的人。'],
      ['He is also very patient.', '他也很有耐心。'],
      ['He always faces me when he talks.', '他說話時總是面對著我。'],
      ['That makes our conversations much easier.', '這讓我們的對話容易多了。'],
    ],
    qs: [
      { q: 'David 比作者矮。', a: false },
      { q: 'David 說話時會面對作者。', a: true },
    ],
  },
};
