// 單元 26：如果下雨怎麼辦
export default {
  n: 26,
  id: 'd26',
  level: 'A2',
  icon: 'split',
  title: '如果下雨怎麼辦',
  tip: "談「如果」：If 加現在式，另一半用 will。句子裡的 'll 很短，常常聽不到，所以要靠開頭的 if 判斷對方在講「如果」。",
  cando: '我可以用 if 說出「如果…就…」的計畫，並和別人約好備案。',
  grammar: 'g19',
  lines: [
    ['A', 'Are you coming to the beach on Saturday?', '你星期六要來海邊嗎？'],
    ['B', "I'd love to. But what if it rains?", '我很想去。可是萬一下雨呢？'],
    ['A', "If it rains, we'll go to the cinema instead.", '如果下雨，我們就改去看電影。'],
    ['B', 'Good idea. What time shall we meet?', '好主意。我們幾點碰面？'],
    ['A', "At nine. If we miss the train, we'll have to wait an hour.", '九點。如果沒趕上火車，我們就得等一個小時。'],
    ['B', "I'll be on time. If there's a problem, I'll text you.", '我會準時到。如果有問題，我會傳訊息給你。'],
    ['A', "Great. Don't forget your sun cream!", '太好了。別忘了帶防曬乳！'],
    ['B', "I won't. I'll bring an umbrella too, just in case.", '不會忘的。我也會帶把傘，以防萬一。'],
    ['A', "Good thinking. Unless it rains, we'll have a picnic on the beach.", '想得真周到。除非下雨，不然我們就在海邊野餐。'],
    ['B', 'Lovely. See you on Saturday!', '太好了。星期六見！'],
  ],
  gist: { q: '如果星期六下雨，他們會做什麼？', opts: ['還是去海邊野餐', '待在家裡', '改去看電影'], a: 2 },
  words: `
beach|n.|/biːtʃ/|海邊、海灘|Let's go to the beach.|我們去海邊吧。
what if|phr.|/ˌwɒt ˈɪf/|萬一…怎麼辦|What if it rains?|萬一下雨呢？|/ˌwʌt ˈɪf/
if|conj.|/ɪf/|如果|If it rains, I'll stay at home.|如果下雨，我就待在家。
cinema|n.|/ˈsɪnəmə/|電影院|We went to the cinema.|我們去看了電影。
miss|v.|/mɪs/|錯過；想念|Don't miss the train.|別錯過火車。
on time|phr.|/ˌɒn ˈtaɪm/|準時|The train was on time.|火車很準時。|/ˌɑːn ˈtaɪm/
sun cream|n.|/ˈsʌn kriːm/|防曬乳（英式）|Don't forget your sun cream.|別忘了帶防曬乳。
umbrella|n.|/ʌmˈbrelə/|雨傘|Take an umbrella.|帶把傘。
just in case|phr.|/ˌdʒʌst ɪn ˈkeɪs/|以防萬一|I'll bring a jacket, just in case.|我會帶件外套，以防萬一。
unless|conj.|/ənˈles/|除非|I'll walk unless it rains.|除非下雨，不然我會走路去。
picnic|n.|/ˈpɪknɪk/|野餐|We had a picnic in the park.|我們在公園野餐。
lovely|adj.|/ˈlʌvli/|很棒的、可愛的|What a lovely day!|天氣真好！
`,
  frames: [
    { en: "If it rains, we'll ___.", zh: '如果下雨，我們就＿。', opts: [['go to the cinema', '去看電影'], ['stay at home', '待在家'], ['take an umbrella', '帶傘']] },
    { en: "If I'm late, I'll ___.", zh: '如果我遲到，我會＿。', opts: [['text you', '傳訊息給你'], ['call you', '打電話給你'], ['let you know', '跟你說一聲']] },
    { en: "I'll bring ___, just in case.", zh: '我會帶＿，以防萬一。', opts: [['an umbrella', '一把傘'], ['a jacket', '一件外套'], ['some cash', '一些現金']] },
    { en: 'What if ___?', zh: '萬一＿呢？', opts: [['it rains', '下雨'], ['we miss the train', '我們沒趕上火車'], ['the shop is closed', '店沒開']] },
  ],
  read: {
    title: 'A good day out',
    text: [
      ['I love day trips, but I always make a plan first.', '我很喜歡一日遊，但我總是先做好計畫。'],
      ['If you buy train tickets early, they are cheaper.', '如果早點買火車票，票會比較便宜。'],
      ['If the weather is bad, I take an umbrella and go anyway.', '如果天氣不好，我就帶把傘，照樣出門。'],
      ["If I miss my train, I don't worry.", '如果沒趕上火車，我不會擔心。'],
      ['I just have a coffee and wait for the next one.', '我就喝杯咖啡，等下一班。'],
      ['This Saturday, if it is sunny, I will have a picnic on the beach.', '這個星期六如果出太陽，我會去海邊野餐。'],
    ],
    qs: [
      { q: '作者覺得早點買火車票比較便宜。', a: true },
      { q: '沒趕上火車時，作者會很擔心。', a: false },
      { q: '天氣不好時，作者就不出門。', a: false },
    ],
  },
};
