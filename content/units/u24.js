// 單元 24：把話聊下去
export default {
  n: 24,
  id: 'd24',
  level: 'A2',
  icon: 'coffee',
  title: '把話聊下去',
  tip: '聊天靠的是短短的固定用語：Really? I think… What do you think? as well、at the moment。整句背起來用。',
  cando: '我可以開始一段閒聊、用問題把話接下去，並有禮貌地結束。',
  grammar: 'g7',
  lines: [
    ['A', "Hi! We met at the language café, didn't we?", '嗨！我們在語言交換咖啡館見過，對吧？'],
    ['B', "Yes, that's right. How are things?", '對，沒錯。最近怎麼樣？'],
    ['A', "Not bad, thanks. I'm a bit busy at the moment.", '還不錯，謝謝。我最近有點忙。'],
    ['B', 'Really? What are you working on?', '真的嗎？你在忙什麼？'],
    ['A', 'A new project. What do you think of the café?', '一個新專案。你覺得那家咖啡館怎麼樣？'],
    ['B', "I think it's great. I like the people as well.", '我覺得很棒。我也喜歡那裡的人。'],
    ['A', 'Me too. Are you coming next week?', '我也是。你下星期會來嗎？'],
    ['B', "I don't know yet. I'll have a look at my diary.", '我還不知道。我看一下我的行事曆。'],
    ['B', 'Anyway, it was nice talking to you. See you soon!', '總之，很高興和你聊天。再見！'],
  ],
  gist: { q: '這兩個人是什麼關係？', opts: ['第一次見面', '之前見過面', '家人'], a: 1 },
  words: `
really|adv.|/ˈrɪəli/|真的（表示有興趣）|Really? That's great.|真的嗎？太好了。|/ˈriːəli/
project|n.|/ˈprɒdʒekt/|專案、計畫|I'm working on a new project.|我在做一個新專案。|/ˈprɑːdʒekt/
diary|n.|/ˈdaɪəri/|行事曆、日記（英式）|I'll check my diary.|我查一下行事曆。
soon|adv.|/suːn/|很快|See you soon!|再見！
anyway|adv.|/ˈeniweɪ/|總之、反正|Anyway, I have to go.|總之，我得走了。
at the moment|phr.|/ət ðə ˈməʊmənt/|目前、最近|I'm busy at the moment.|我最近很忙。|/ət ðə ˈmoʊmənt/
I think|phr.|/aɪ ˈθɪŋk/|我覺得|I think it's great.|我覺得很棒。
I don't know|phr.|/aɪ ˌdəʊnt ˈnəʊ/|我不知道|I don't know yet.|我還不知道。|/aɪ ˌdoʊnt ˈnoʊ/
what do you think|phr.|/ˌwɒt də ju ˈθɪŋk/|你覺得呢|What do you think of it?|你覺得它怎麼樣？|/ˌwʌt də ju ˈθɪŋk/
have a look|phr.|/ˌhæv ə ˈlʊk/|看一下|Can I have a look?|我可以看一下嗎？
how are things|phr.|/ˌhaʊ ə ˈθɪŋz/|最近怎麼樣|Hi! How are things?|嗨！最近怎麼樣？|/ˌhaʊ ər ˈθɪŋz/
me too|phr.|/ˌmiː ˈtuː/|我也是|I like it. Me too.|我喜歡。我也是。
`,
  frames: [
    { en: "I'm a bit ___ at the moment.", zh: '我最近有點＿。', opts: [['busy', '忙'], ['tired', '累'], ['worried', '擔心']] },
    { en: 'What do you think of ___?', zh: '你覺得＿怎麼樣？', opts: [['the café', '那家咖啡館'], ['this film', '這部電影'], ['your new job', '你的新工作']] },
    { en: "I think it's ___.", zh: '我覺得它＿。', opts: [['great', '很棒'], ['a bit expensive', '有點貴'], ['very interesting', '很有趣']] },
  ],
  read: {
    title: 'Small talk',
    text: [
      ['Small talk was very difficult for me.', '閒聊以前對我來說很難。'],
      ['Now I use a few easy questions.', '現在我會用幾個簡單的問題。'],
      ['I ask, "How are things?" or "What do you think?"', '我會問「最近怎麼樣？」或「你覺得呢？」'],
      ['When I don\'t understand, I say, "Sorry?"', '聽不懂的時候，我會說「Sorry?」'],
      ['People are usually kind, and they say it again.', '大家通常很友善，會再說一次。'],
      ['At the end, I say, "It was nice talking to you."', '最後，我會說「很高興和你聊天」。'],
    ],
    qs: [
      { q: '作者聽不懂時會說 "Sorry?"', a: true },
      { q: '作者覺得大家通常不願意再說一次。', a: false },
    ],
  },
};
