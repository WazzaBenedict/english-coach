// 單元 30：說不出那個字的時候
export default {
  n: 30,
  id: 'd30',
  level: 'A2',
  icon: 'circle-help',
  title: '說不出那個字的時候',
  tip: "想不起某個字時不要停下來，換個方式形容：It's a thing that…（東西）、a person who…（人）、a place where…（地方）。對方通常會幫你說出那個字，這時跟著唸一次，就記住了。",
  cando: '我可以在不知道某個字的時候，用 a thing that、a person who、a place where 把它形容出來。',
  grammar: 'g23',
  lines: [
    ['A', 'Hello. Can I help you?', '你好。需要幫忙嗎？'],
    ['B', "Yes, please. I need something, but I don't know the word.", '麻煩你。我需要一樣東西，可是我不知道那個字怎麼說。'],
    ['A', 'No problem. Can you describe it?', '沒關係。你可以形容一下嗎？'],
    ['B', "It's a machine that boils water. You use it to make tea.", '是一種把水燒開的機器。用來泡茶的。'],
    ['A', 'Oh, you mean a kettle! They are over there.', '喔，你是說快煮壺！在那邊。'],
    ['B', "A kettle. That's it! Is there one which isn't too expensive?", '快煮壺。就是那個！有沒有不會太貴的？'],
    ['A', 'Yes. This is the one that most people buy.', '有。這是大部分的人會買的那一款。'],
    ['B', "Great, I'll take it. Where's the place where I pay?", '太好了，我買這個。付錢的地方在哪裡？'],
    ['A', 'The till? It is by the door. The man who is wearing a blue shirt will help you.', '收銀台嗎？在門邊。穿藍色襯衫的那位先生會幫你。'],
    ['B', 'The till. Thank you very much!', '收銀台。非常感謝！'],
  ],
  gist: { q: 'B 想買什麼？', opts: ['快煮壺', '茶葉', '襯衫'], a: 0 },
  words: `
word|n.|/wɜːd/|字、單字|I don't know the word.|我不知道這個字。|/wɜːrd/
machine|n.|/məˈʃiːn/|機器|The coffee machine is broken.|咖啡機壞了。
boil|v.|/bɔɪl/|煮沸、燒開|Boil some water, please.|請燒一些開水。
kettle|n.|/ˈketəl/|快煮壺、水壺|I'll put the kettle on.|我去燒開水。
that's it|phr.|/ˌðæts ˈɪt/|就是那個、沒錯|That's it! Thank you.|就是那個！謝謝。
which|pron./det.|/wɪtʃ/|哪一個；…的那個（東西）|Which one do you want?|你要哪一個？
till|n.|/tɪl/|收銀台（英式）|Please pay at the till.|請到收銀台付款。
who|pron.|/huː/|誰；…的那個人|Who is that man?|那個男人是誰？
tool|n.|/tuːl/|工具|This is a useful tool.|這是一個很實用的工具。
made of|phr.|/ˈmeɪd əv/|用…做的（看得出材料）|The table is made of wood.|這張桌子是木頭做的。
metal|n.|/ˈmetəl/|金屬|The door is made of metal.|這扇門是金屬做的。
round|adj.|/raʊnd/|圓的|The table is round.|這張桌子是圓的。
`,
  frames: [
    { en: "It's a thing that you use to ___.", zh: '就是用來＿的東西。', opts: [['boil water', '燒開水'], ['open bottles', '開瓶子'], ['dry your hair', '吹乾頭髮']] },
    { en: "It's a person who ___.", zh: '就是＿的人。', opts: [['repairs cars', '修車'], ['cuts hair', '剪頭髮'], ['looks after children', '照顧小孩']] },
    { en: "It's a place where you can ___.", zh: '就是可以＿的地方。', opts: [['wash your clothes', '洗衣服'], ['borrow books', '借書'], ['buy medicine', '買藥']] },
    { en: "It's made of ___.", zh: '它是＿做的。', opts: [['metal', '金屬'], ['plastic', '塑膠'], ['wood', '木頭']] },
  ],
  read: {
    title: 'What is it?',
    text: [
      ["Let's play a game. Can you guess these things?", '我們來玩個遊戲。你猜得出這些東西嗎？'],
      ['Number one is a tool that you use to cut paper. It is made of metal.', '第一個是用來剪紙的工具。它是金屬做的。'],
      ['Number two is a person who looks after people who are ill.', '第二個是照顧病人的人。'],
      ['Number three is a place where you can borrow books.', '第三個是可以借書的地方。'],
      ['Number four is something round which shows you the time.', '第四個是圓圓的、可以告訴你時間的東西。'],
      ['The answers are scissors, a nurse, a library and a clock.', '答案是剪刀、護理師、圖書館和時鐘。'],
    ],
    qs: [
      { q: '第一個東西是用來剪紙的。', a: true },
      { q: '第三個答案是一個人。', a: false },
      { q: '第四個東西是方形的。', a: false },
    ],
  },
};
