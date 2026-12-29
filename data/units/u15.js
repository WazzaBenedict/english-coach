// 單元 15：數字、價錢與日期
export default {
  n: 15,
  id: 'd15',
  level: 'A1',
  icon: 'ticket',
  title: '數字、價錢與日期',
  tip: 'fifteen 和 fifty 很容易聽錯。聽不清楚就請對方一個數字一個數字說：One five, or five zero?',
  cando: '我可以問價錢、時間和日期，聽不清楚數字時會確認。',
  grammar: 'g8',
  lines: [
    ['B', 'Excuse me, how much is a ticket to Oxford?', '請問，到牛津的車票多少錢？'],
    ['A', 'A single is fifteen pounds fifty.', '單程票是十五鎊五十。'],
    ['B', 'Sorry, did you say fifteen or fifty?', '抱歉，你是說十五還是五十？'],
    ['A', 'Fifteen. One, five. Fifteen pounds fifty.', '十五。一、五。十五鎊五十。'],
    ['B', 'Thank you. What time is the next train?', '謝謝。下一班火車是幾點？'],
    ['A', 'It leaves at quarter past three, from platform two.', '三點十五分開，在第二月台。'],
    ['B', 'Can I have two tickets for the thirtieth of June, please?', '請給我兩張六月三十日的票。'],
    ['A', "That's thirty-one pounds altogether.", '總共三十一鎊。'],
    ['B', 'Here you are. Could I have a receipt, please?', '給你。可以給我收據嗎？'],
  ],
  gist: { q: 'B 在做什麼？', opts: ['買火車票', '訂飯店', '點餐'], a: 0 },
  words: `
pound|n.|/paʊnd/|英鎊|It's ten pounds.|十英鎊。
single|n./adj.|/ˈsɪŋɡəl/|單程票；單一的|A single to Oxford, please.|一張到牛津的單程票。
return|n./v.|/rɪˈtɜːn/|來回票；返回|A return is twenty pounds.|來回票二十鎊。|/rɪˈtɜːrn/
train|n.|/treɪn/|火車|The next train is at three.|下一班火車是三點。
platform|n.|/ˈplætfɔːm/|月台|It leaves from platform two.|它從第二月台出發。|/ˈplætfɔːrm/
leave|v.|/liːv/|離開、出發|The train leaves at ten.|火車十點開。
next|adj.|/nekst/|下一個|What time is the next bus?|下一班公車是幾點？
altogether|adv.|/ˌɔːltəˈɡeðə/|總共|That's thirty pounds altogether.|總共三十鎊。|/ˌɔːltəˈɡeðər/
quarter|n.|/ˈkwɔːtə/|四分之一、十五分鐘|It's quarter past three.|現在三點十五分。|/ˈkwɔːrtər/
hundred|num.|/ˈhʌndrəd/|一百|It costs two hundred pounds.|要兩百鎊。
date|n.|/deɪt/|日期|What's the date today?|今天幾月幾號？
how much|phr.|/ˌhaʊ ˈmʌtʃ/|多少錢、多少|How much is it?|這個多少錢？
`,
  frames: [
    { en: 'How much is ___?', zh: '＿多少錢？', opts: [['a ticket to Oxford', '到牛津的票'], ['this coat', '這件外套'], ['a cup of tea', '一杯茶']] },
    { en: 'Did you say ___?', zh: '你是說＿嗎？', opts: [['fifteen or fifty', '十五還是五十'], ['thirteen or thirty', '十三還是三十'], ['platform two or ten', '第二還是第十月台']] },
    { en: 'The train leaves at ___.', zh: '火車＿開。', opts: [['quarter past three', '三點十五分'], ['half past ten', '十點半'], ['ten to six', '五點五十分']] },
  ],
  read: {
    title: 'At the station',
    text: [
      ['The train to Oxford leaves at ten past two.', '到牛津的火車兩點十分開。'],
      ['A single ticket is fifteen pounds.', '單程票十五鎊。'],
      ['A return ticket is twenty-four pounds.', '來回票二十四鎊。'],
      ['The train leaves from platform four.', '火車從第四月台出發。'],
      ["It arrives in Oxford at three o'clock.", '三點到牛津。'],
      ['There is another train at half past two.', '兩點半還有一班車。'],
      ["Today's date is the thirtieth of June.", '今天的日期是六月三十日。'],
      ['A monthly ticket costs two hundred pounds.', '月票要兩百鎊。'],
    ],
    qs: [
      { q: '來回票是十五鎊。', a: false },
      { q: '火車從第四月台出發。', a: true },
    ],
  },
};
