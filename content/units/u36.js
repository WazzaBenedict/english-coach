// 單元 36：同意與不同意
export default {
  n: 36,
  id: 'd36',
  level: 'B1',
  icon: 'thumbs-up',
  title: '同意與不同意',
  tip: '同意肯定句說 So do I，同意否定句說 Neither do I。不同意時先接住對方的話（I see your point），再用 On the other hand 說自己的看法。這樣聽起來有禮貌，也替自己多爭取幾秒鐘思考。',
  cando: '我可以在討論中表示同意、部分同意或不同意，並說出另一面的看法。',
  grammar: 'g29',
  lines: [
    ['A', 'I think working from home is better than going to the office.', '我覺得在家工作比進辦公室好。'],
    ['B', 'So do I. You save a lot of time.', '我也這麼覺得。可以省下很多時間。'],
    ['A', "Exactly. And I don't like travelling in the rush hour.", '沒錯。而且我不喜歡在尖峰時間通勤。'],
    ['B', 'Neither do I. But I miss seeing my colleagues.', '我也不喜歡。不過我會想念和同事見面。'],
    ['A', "That's true. Do you think people work harder at home?", '這倒是真的。你覺得大家在家工作會比較認真嗎？'],
    ['B', "It depends. Some people can't concentrate at home.", '看情況。有些人在家沒辦法專心。'],
    ['A', "I'm not sure about that. I get much more done.", '這我不太確定。我在家完成的事多很多。'],
    ['B', 'I see your point. On the other hand, meetings are easier face to face.', '我懂你的意思。可是另一方面，面對面開會比較容易。'],
    ['A', 'Fair enough. So a mix of both is best?', '有道理。所以兩種混合最好？'],
    ['B', 'Yes, I completely agree. A mix is ideal.', '對，我完全同意。兩種混合最理想。'],
  ],
  gist: { q: '兩個人最後的結論是什麼？', opts: ['兩種方式混合最好', '每天進辦公室最好', '完全在家工作最好'], a: 0 },
  words: `
so do I|phr.|/ˌsəʊ duː ˈaɪ/|我也是（同意肯定句）|I like tea. So do I.|我喜歡茶。我也是。|/ˌsoʊ duː ˈaɪ/
save|v.|/seɪv/|節省；儲存|This will save a lot of time.|這樣可以省下很多時間。
exactly|adv.|/ɪɡˈzæktli/|沒錯、正是如此|Exactly! That's what I think.|沒錯！我就是這麼想的。
rush hour|n.|/ˈrʌʃ aʊə/|尖峰時間|The trains are crowded in the rush hour.|尖峰時間的火車很擠。|/ˈrʌʃ aʊər/
neither do I|phr.|/ˌnaɪðə duː ˈaɪ/|我也不（同意否定句）|I don't like it. Neither do I.|我不喜歡。我也不喜歡。|/ˌniːðər duː ˈaɪ/
colleague|n.|/ˈkɒliːɡ/|同事|She is a colleague from work.|她是我工作上的同事。|/ˈkɑːliːɡ/
that's true|phr.|/ˌðæts ˈtruː/|這倒是真的|That's true, but it's expensive.|這倒是真的，不過很貴。
it depends|phr.|/ɪt dɪˈpendz/|看情況|It depends on the weather.|要看天氣而定。
concentrate|v.|/ˈkɒnsəntreɪt/|專心|I can't concentrate with this noise.|這麼吵我沒辦法專心。|/ˈkɑːnsəntreɪt/
I'm not sure|phr.|/aɪm ˌnɒt ˈʃɔː/|我不確定|I'm not sure about that.|這我不太確定。|/aɪm ˌnɑːt ˈʃʊr/
I see your point|phr.|/aɪ ˌsiː jɔː ˈpɔɪnt/|我懂你的意思|I see your point, but I don't agree.|我懂你的意思，但我不同意。|/aɪ ˌsiː jər ˈpɔɪnt/
on the other hand|phr.|/ɒn ði ˌʌðə ˈhænd/|另一方面|It's cheap. On the other hand, it's slow.|它很便宜。可是另一方面，它很慢。|/ɑːn ði ˌʌðər ˈhænd/
face to face|phr.|/ˌfeɪs tə ˈfeɪs/|面對面|I prefer to talk face to face.|我比較喜歡面對面談。
fair enough|phr.|/ˌfeər ɪˈnʌf/|有道理、好吧（英式口語）|You're busy? Fair enough.|你很忙？好吧。|/ˌfer ɪˈnʌf/
completely|adv.|/kəmˈpliːtli/|完全地|I completely agree with you.|我完全同意你的看法。
`,
  frames: [
    { en: 'I think ___ is a good idea.', zh: '我覺得＿是個好主意。', opts: [['working from home', '在家工作'], ['a four-day week', '一週上班四天'], ['learning online', '線上學習']] },
    { en: 'It depends on ___.', zh: '要看＿而定。', opts: [['the person', '人'], ['the job', '工作'], ['the weather', '天氣']] },
    { en: 'I see your point. On the other hand, ___.', zh: '我懂你的意思。可是另一方面，＿。', opts: [['it costs a lot', '那很花錢'], ['it saves time', '那很省時間'], ['not everyone agrees', '不是每個人都同意']] },
    { en: "I'm not sure about ___.", zh: '＿我不太確定。', opts: [['that', '這一點'], ['the price', '價錢'], ['the last part', '最後那部分']] },
  ],
  read: {
    title: 'Is online shopping a good thing?',
    text: [
      ['Many people say that online shopping is a good thing.', '很多人說網路購物是件好事。'],
      ['I agree that it saves time, and prices are often lower.', '我同意它省時間，價錢也常常比較低。'],
      ['On the other hand, small local shops are losing customers.', '可是另一方面，本地的小店正在流失顧客。'],
      ['My sister never shops online, and neither do my parents.', '我妹妹從來不在網路上買東西，我父母也不買。'],
      ['They prefer to see things before they buy them.', '他們喜歡先看到東西再買。'],
      ['In my opinion, the best answer is a mix of both.', '在我看來，最好的答案是兩種都用。'],
    ],
    qs: [
      { q: '作者同意網路購物可以省時間。', a: true },
      { q: '作者的父母常常在網路上買東西。', a: false },
    ],
  },
};
