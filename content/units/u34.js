// 單元 34：東西有問題時
export default {
  n: 34,
  id: 'd34',
  level: 'B1',
  icon: 'wrench',
  title: '東西有問題時',
  tip: "反映問題時先講事實，再講你要什麼：It doesn't work. I'd like a refund, please. 語氣平穩，加上 please，對方比較願意幫忙。too 是「太…」，放在形容詞前面；enough 是「夠…」，放在形容詞後面。",
  cando: '我可以有禮貌地說出東西哪裡有問題，並要求退款、換貨或換房間。',
  grammar: 'g27',
  lines: [
    ['A', 'Good morning. How can I help?', '早安。有什麼可以幫您的嗎？'],
    ['B', "I bought this kettle yesterday, but it doesn't work.", '我昨天買了這個快煮壺，可是它不能用。'],
    ['A', "Oh, I'm sorry about that. What's wrong with it?", '喔，真抱歉。它有什麼問題？'],
    ['B', "It doesn't get hot enough, and the switch is broken.", '它不夠熱，而且開關壞了。'],
    ['A', 'I see. Have you got the receipt?', '我明白了。您有收據嗎？'],
    ['B', "Yes, here it is. I'd like a refund, please.", '有，在這裡。我想要退款，麻煩你。'],
    ['A', 'Of course. Or would you like to exchange it?', '當然。還是您想要換一個？'],
    ['B', 'No, thanks. The other ones are too expensive.', '不用了，謝謝。其他的太貴了。'],
    ['A', 'No problem. The money will be back on your card in three days.', '沒問題。款項三天後會退回您的卡片。'],
    ['B', "That's fine. Thank you for sorting it out.", '可以。謝謝你幫我處理好。'],
  ],
  gist: { q: 'B 最後決定怎麼處理？', opts: ['換一個新的', '退款', '找人修理'], a: 1 },
  words: `
doesn't work|phr.|/ˌdʌzənt ˈwɜːk/|壞了、不能用|The lift doesn't work.|電梯壞了。|/ˌdʌzənt ˈwɜːrk/
what's wrong|phr.|/ˌwɒts ˈrɒŋ/|怎麼了、有什麼問題|What's wrong with your phone?|你的手機怎麼了？|/ˌwʌts ˈrɔːŋ/
enough|adv.|/ɪˈnʌf/|足夠|The room isn't big enough.|這個房間不夠大。
switch|n.|/swɪtʃ/|開關|Where is the light switch?|電燈的開關在哪裡？
broken|adj.|/ˈbrəʊkən/|壞掉的、破的|My phone is broken.|我的手機壞了。|/ˈbroʊkən/
receipt|n.|/rɪˈsiːt/|收據|Can I have a receipt, please?|可以給我收據嗎？
refund|n.|/ˈriːfʌnd/|退款|I'd like a refund, please.|我想要退款，麻煩你。
exchange|v.|/ɪksˈtʃeɪndʒ/|更換、交換|Can I exchange this shirt?|我可以換這件襯衫嗎？
too|adv.|/tuː/|太…；也（放句尾）|This coffee is too hot.|這杯咖啡太燙了。
sort out|phr.|/ˌsɔːt ˈaʊt/|處理好、解決（英式口語）|Don't worry, I'll sort it out.|別擔心，我會處理好。|/ˌsɔːrt ˈaʊt/
complain|v.|/kəmˈpleɪn/|抱怨、投訴|I complained to the manager.|我向經理反映了。
apologise|v.|/əˈpɒlədʒaɪz/|道歉|I apologise for being late.|很抱歉我遲到了。|/əˈpɑːlədʒaɪz/
`,
  frames: [
    { en: "It's too ___.", zh: '它太＿了。', opts: [['expensive', '貴'], ['noisy', '吵'], ['small', '小']] },
    { en: "It isn't ___ enough.", zh: '它不夠＿。', opts: [['hot', '熱'], ['big', '大'], ['quiet', '安靜']] },
    { en: "I'd like ___, please.", zh: '我想要＿，麻煩你。', opts: [['a refund', '退款'], ['a different room', '換一間房間'], ['to speak to the manager', '和經理談談']] },
    { en: "The ___ doesn't work.", zh: '＿壞了，不能用。', opts: [['heating', '暖氣'], ['shower', '蓮蓬頭'], ['Wi-Fi', '無線網路']] },
  ],
  read: {
    title: 'A noisy hotel room',
    text: [
      ['Last week I stayed in a hotel in Manchester.', '上星期我住在曼徹斯特的一家飯店。'],
      ['My room was next to the lift, and it was too noisy to sleep.', '我的房間在電梯旁邊，吵得睡不著。'],
      ["The heating didn't work, so the room wasn't warm enough.", '暖氣壞了，所以房間不夠暖。'],
      ['I went to reception and complained politely.', '我去櫃台，很有禮貌地反映了問題。'],
      ['The receptionist apologised and gave me a quieter room.', '櫃台人員向我道歉，幫我換了一間比較安靜的房間。'],
      ['In the end, I was happy with the service.', '最後，我對他們的服務很滿意。'],
    ],
    qs: [
      { q: '作者原本的房間太吵了。', a: true },
      { q: '櫃台人員拒絕幫作者換房間。', a: false },
      { q: '房間的暖氣運作正常。', a: false },
    ],
  },
};
