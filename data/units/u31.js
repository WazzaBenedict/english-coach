// 單元 31：以前和現在
export default {
  n: 31,
  id: 'd31',
  level: 'B1',
  icon: 'history',
  title: '以前和現在',
  tip: "used to 講「以前常常這樣，現在不是了」。它唸成 /ˈjuːst tə/，d 聽不到。問句和否定句有 did 的時候，used 要改回 use：Did you use to…? I didn't use to…",
  cando: '我可以說出我以前的生活和習慣，並和現在做比較。',
  grammar: 'g24',
  lines: [
    ['A', 'Where did you grow up?', '你是在哪裡長大的？'],
    ['B', 'In a small village. We used to live on a farm.', '在一個小村莊。我們以前住在農場。'],
    ['A', 'Really? What was your childhood like?', '真的嗎？你的童年是什麼樣子？'],
    ['B', 'It was peaceful. We used to play outside all day.', '很寧靜。我們以前整天都在外面玩。'],
    ['A', 'Did you use to have a mobile phone?', '你以前有手機嗎？'],
    ['B', "No, I didn't. We didn't use to have the internet either.", '沒有。我們以前也沒有網路。'],
    ['A', 'How has your life changed since then?', '從那之後，你的生活有什麼改變？'],
    ['B', "A lot! I used to be shy, but now I'm more confident.", '變了很多！我以前很害羞，但現在比較有自信了。'],
    ['A', "That's great. Do you miss the old days?", '真好。你懷念以前的日子嗎？'],
    ['B', 'Sometimes, but life is easier nowadays.', '有時候會，不過現在的生活比較方便。'],
  ],
  gist: { q: 'B 小時候住在哪裡？', opts: ['大城市', '鄉下的小村莊', '國外'], a: 1 },
  words: `
grow up|phr.|/ˌɡrəʊ ˈʌp/|長大|I grew up in Taiwan.|我在台灣長大。|/ˌɡroʊ ˈʌp/
village|n.|/ˈvɪlɪdʒ/|村莊|She lives in a small village.|她住在一個小村莊。
used to|phr.|/ˈjuːst tə/|以前常常、以前是|I used to live in Taipei.|我以前住在台北。
farm|n.|/fɑːm/|農場|My uncle works on a farm.|我叔叔在農場工作。|/fɑːrm/
childhood|n.|/ˈtʃaɪldhʊd/|童年|I had a happy childhood.|我的童年很快樂。
peaceful|adj.|/ˈpiːsfəl/|寧靜的、平靜的|It's very peaceful here.|這裡非常寧靜。
outside|adv.|/ˌaʊtˈsaɪd/|在外面、在戶外|The children are playing outside.|孩子們在外面玩。
internet|n.|/ˈɪntənet/|網路|I read the news on the internet.|我上網看新聞。|/ˈɪntərnet/
life|n.|/laɪf/|生活、人生|Life is easier now.|現在的生活比較方便。
shy|adj.|/ʃaɪ/|害羞的|Don't be shy.|不要害羞。
confident|adj.|/ˈkɒnfɪdənt/|有自信的|She is a confident speaker.|她說話很有自信。|/ˈkɑːnfɪdənt/
nowadays|adv.|/ˈnaʊədeɪz/|現在、如今|Nowadays, most people have a mobile phone.|現在大部分的人都有手機。
`,
  frames: [
    { en: 'I used to ___.', zh: '我以前＿。', opts: [['live in a village', '住在村莊'], ['be very shy', '很害羞'], ['play football every day', '每天踢足球']] },
    { en: "I didn't use to ___.", zh: '我以前不＿。', opts: [['like vegetables', '喜歡吃蔬菜'], ['drink coffee', '喝咖啡'], ['speak any English', '會說英文']] },
    { en: 'Did you use to ___?', zh: '你以前＿嗎？', opts: [['have long hair', '留長頭髮'], ['walk to school', '走路上學'], ['live abroad', '住在國外']] },
    { en: 'Nowadays, I ___.', zh: '現在我＿。', opts: [['work from home', '在家工作'], ['get up early', '很早起床'], ['read the news online', '上網看新聞']] },
  ],
  read: {
    title: 'How I have changed',
    text: [
      ['Ten years ago, my life was very different.', '十年前，我的生活很不一樣。'],
      ["I used to work in a factory, and I didn't use to speak any English.", '我以前在工廠工作，也完全不會說英文。'],
      ['I used to be afraid of talking to foreigners.', '我以前很怕和外國人說話。'],
      ['Then I started learning a little every day.', '後來我開始每天學一點。'],
      ['Nowadays, I use English at work, and I have friends from five countries.', '現在我在工作上用英文，還有來自五個國家的朋友。'],
      ["I'm still a bit shy, but I'm much more confident than before.", '我還是有點害羞，但比以前有自信多了。'],
    ],
    qs: [
      { q: '作者以前在工廠工作。', a: true },
      { q: '作者以前就很喜歡和外國人說話。', a: false },
      { q: '作者現在一點都不害羞了。', a: false },
    ],
  },
};
