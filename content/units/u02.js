// 單元 2：告訴對方我聽力不好
export default {
  n: 2,
  id: 'd2',
  level: 'A1',
  icon: 'ear',
  title: '告訴對方我聽力不好',
  tip: '最重要的一課。先把這幾句練到不用想就能說出口，之後每次對話都用得到。',
  cando: '我可以在聽不清楚時，請對方說慢一點、再說一次，或寫下來。',
  grammar: 'g6',
  lines: [
    ['B', "Excuse me, I'm hard of hearing.", '不好意思，我有聽力障礙。'],
    ['B', 'Could you speak a little slower, please?', '可以請你說慢一點嗎？'],
    ['A', 'Of course. Is this better?', '當然。這樣有比較好嗎？'],
    ['B', 'Yes, thank you. Please face me when you talk.', '有，謝謝。說話時請面對我。'],
    ['B', "Sorry, I didn't catch that. Could you say it again?", '抱歉，我沒聽清楚。可以再說一次嗎？'],
    ['B', 'Could you write it down for me?', '可以幫我寫下來嗎？'],
    ['B', 'Can you type it on your phone?', '你可以用手機打字給我看嗎？'],
    ['B', 'Do you mean the station is on the left?', '你的意思是車站在左邊嗎？'],
    ['A', "Yes, that's right.", '對，沒錯。'],
    ['B', "It's noisy here. Can we move somewhere quieter?", '這裡很吵。我們可以換個安靜一點的地方嗎？'],
  ],
  gist: { q: 'B 想請對方做什麼？', opts: ['幫忙買東西', '配合他的聽力狀況', '一起吃飯'], a: 1 },
  words: `
hard of hearing|phr.|/ˌhɑːd əv ˈhɪərɪŋ/|聽力不好的、重聽的|I'm hard of hearing.|我有聽力障礙。|/ˌhɑːrd əv ˈhɪrɪŋ/
speak|v.|/spiːk/|說（語言）|Can you speak slowly?|你可以說慢一點嗎？
slow|adj.|/sləʊ/|慢的|The train is slow today.|今天的火車很慢。|/sloʊ/
face|n./v.|/feɪs/|臉；面對|Please face me when you talk.|說話時請面對我。
talk|v.|/tɔːk/|說話、聊天|Can we talk now?|我們現在可以談談嗎？
catch|v.|/kætʃ/|聽清楚、接住|Sorry, I didn't catch that.|抱歉，我沒聽清楚。
say|v.|/seɪ/|說|Please say that again.|請再說一次。
again|adv.|/əˈɡen/|再一次|Could you say it again?|你可以再說一次嗎？
write|v.|/raɪt/|寫|Could you write it down?|你可以寫下來嗎？
phone|n.|/fəʊn/|電話、手機|This is my phone number.|這是我的電話號碼。|/foʊn/
mean|v.|/miːn/|意思是|What do you mean?|你的意思是什麼？
hear|v.|/hɪə/|聽見|I can't hear you well.|我聽不太清楚你說的。|/hɪr/
noisy|adj.|/ˈnɔɪzi/|吵雜的|It is too noisy here.|這裡太吵了。
quiet|adj.|/ˈkwaɪət/|安靜的|Can we go somewhere quiet?|我們可以去安靜一點的地方嗎？
understand|v.|/ˌʌndəˈstænd/|了解、聽懂|I don't understand.|我不懂。|/ˌʌndərˈstænd/
`,
  frames: [
    { en: 'Could you ___, please?', zh: '可以請你＿嗎？', opts: [['speak slowly', '說慢一點'], ['say it again', '再說一次'], ['write it down', '寫下來'], ['spell that', '拼出來']] },
    { en: "Sorry, I didn't catch ___.", zh: '抱歉，我沒聽清楚＿。', opts: [['that', '那句話'], ['your name', '你的名字'], ['the number', '那個數字']] },
    { en: 'Did you say ___?', zh: '你是說＿嗎？', opts: [['fifteen or fifty', '十五還是五十'], ['Tuesday or Thursday', '星期二還是星期四'], ['left or right', '左邊還是右邊']] },
  ],
  read: {
    title: 'Talking with people',
    text: [
      ['I am hard of hearing.', '我有聽力障礙。'],
      ["Sometimes I can't hear people well.", '有時候我聽不清楚別人說話。'],
      ['So I ask them to speak slowly.', '所以我請他們說慢一點。'],
      ['I look at their faces when they talk.', '他們說話時我看著他們的臉。'],
      ["If I still don't understand, I ask them to write it down.", '如果我還是不懂，我請他們寫下來。'],
      ['Most people are happy to help.', '大多數人都很樂意幫忙。'],
    ],
    qs: [
      { q: '他請別人說快一點。', a: false },
      { q: '聽不懂時他會請對方寫下來。', a: true },
    ],
  },
};
