// 單元 27：常用的片語動詞
export default {
  n: 27,
  id: 'd27',
  level: 'A2',
  icon: 'puzzle',
  title: '常用的片語動詞',
  tip: '片語動詞是「動詞加一個小字」，意思常常和原本的動詞不一樣，要整組一起背。後面的小字通常唸得比較重（turn it OFF），是聽懂的關鍵。代名詞要放中間：turn it off，不是 turn off it。',
  cando: '我可以用常見的片語動詞請人把聲音關小，並說出我查了資料、填了表格。',
  grammar: 'g20',
  lines: [
    ['A', 'Come in! Take off your coat and sit down.', '請進！把外套脫掉，坐下來吧。'],
    ['B', 'Thanks. Could you turn the TV down a bit?', '謝謝。可以把電視關小聲一點嗎？'],
    ['A', "Sure, I'll turn it off. Is that better?", '當然，我把它關掉。這樣好一點嗎？'],
    ['B', 'Much better, thanks. I can hear you now.', '好多了，謝謝。我現在聽得到你說話了。'],
    ['A', 'Good. Did you find out about the English course?', '很好。你打聽到英文課的事了嗎？'],
    ['B', 'Yes. I looked it up online and filled in the form.', '有。我上網查了，也填了表格。'],
    ['A', 'Well done! When does it start?', '做得好！什麼時候開始？'],
    ['B', "Next month. I'm really looking forward to it.", '下個月。我真的很期待。'],
    ['A', "Don't give up when it gets hard!", '遇到困難的時候不要放棄喔！'],
    ['B', "I won't. I'll carry on, even on bad days.", '我不會的。就算是狀況不好的日子，我也會繼續下去。'],
  ],
  gist: { q: 'B 請 A 做什麼？', opts: ['把電視關小聲', '把電視打開', '幫忙填表格'], a: 0 },
  words: `
come in|phr.|/ˌkʌm ˈɪn/|進來|Please come in.|請進。
take off|phr.|/ˌteɪk ˈɒf/|脫掉（衣物）|Take off your shoes, please.|請脫鞋。|/ˌteɪk ˈɔːf/
sit down|phr.|/ˌsɪt ˈdaʊn/|坐下|Please sit down.|請坐。
turn down|phr.|/ˌtɜːn ˈdaʊn/|關小聲|Could you turn the music down?|可以把音樂關小聲一點嗎？|/ˌtɜːrn ˈdaʊn/
turn off|phr.|/ˌtɜːn ˈɒf/|關掉|Please turn off the lights.|請關燈。|/ˌtɜːrn ˈɔːf/
find out|phr.|/ˌfaɪnd ˈaʊt/|查出、打聽到|I'll find out the price.|我去問一下價錢。
look up|phr.|/ˌlʊk ˈʌp/|查（字典、資料）|I looked the word up.|我查了這個字。
fill in|phr.|/ˌfɪl ˈɪn/|填寫|Please fill in this form.|請填寫這張表格。
look forward to|phr.|/ˌlʊk ˈfɔːwəd tə/|期待|I'm looking forward to the holiday.|我很期待假期。|/ˌlʊk ˈfɔːrwərd tə/
give up|phr.|/ˌɡɪv ˈʌp/|放棄|Don't give up!|不要放棄！
carry on|phr.|/ˌkæri ˈɒn/|繼續|Carry on, you're doing well.|繼續，你做得很好。|/ˌkæri ˈɑːn/
course|n.|/kɔːs/|課程。of course 是「當然」|I'm doing an English course.|我在上英文課。|/kɔːrs/
`,
  frames: [
    { en: 'Could you turn ___ down?', zh: '可以把＿關小聲一點嗎？', opts: [['the TV', '電視'], ['the music', '音樂'], ['the radio', '收音機']] },
    { en: "I'm looking forward to ___.", zh: '我很期待＿。', opts: [['the course', '這門課'], ['the weekend', '週末'], ['seeing you', '見到你']] },
    { en: 'I looked up ___ online.', zh: '我上網查了＿。', opts: [['the word', '這個字'], ['the address', '地址'], ['the train times', '火車時刻']] },
    { en: 'Please fill in ___.', zh: '請填寫＿。', opts: [['this form', '這張表格'], ['your name', '你的名字'], ['your address', '你的地址']] },
  ],
  read: {
    title: 'My first evening class',
    text: [
      ['My evening class started last week.', '我的夜間課程上星期開始了。'],
      ['I got there early, sat down at the front and filled in a form.', '我提早到，坐在前面，填了一張表格。'],
      ['The room was noisy, so the teacher turned off the music.', '教室很吵，所以老師把音樂關掉了。'],
      ["When I didn't know a word, I looked it up on my phone.", '遇到不會的字，我就用手機查。'],
      ["It was hard, but I didn't give up.", '很難，但我沒有放棄。'],
      ["Now I'm looking forward to the next lesson.", '現在我很期待下一堂課。'],
    ],
    qs: [
      { q: '作者坐在教室的前面。', a: true },
      { q: '老師把音樂開得更大聲。', a: false },
      { q: '作者覺得太難，所以放棄了。', a: false },
    ],
  },
};
