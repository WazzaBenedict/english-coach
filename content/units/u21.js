// 單元 21：建議與幫忙
export default {
  n: 21,
  id: 'd21',
  level: 'A2',
  icon: 'lightbulb',
  title: '建議與幫忙',
  tip: "給建議用 Why don't you…? 或 You should…。主動幫忙用 Shall I…?",
  cando: '我可以說出我的困難、請人幫忙，並給別人簡單的建議。',
  grammar: 'g14',
  lines: [
    ['B', "I've got a problem. I can't hear people on the phone.", '我有個問題。我在電話上聽不清楚別人說話。'],
    ['A', "Why don't you use video calls?", '你何不用視訊通話？'],
    ['B', "That's a good idea. I can see people's faces.", '好主意。我看得到對方的臉。'],
    ['A', 'You should turn on the captions as well.', '你也應該打開字幕。'],
    ['B', 'Could you show me how to do that?', '你可以教我怎麼做嗎？'],
    ['A', 'Sure. Shall I set it up for you now?', '當然。要我現在幫你設定嗎？'],
    ['B', "Yes, please. That's very kind of you.", '好，麻煩你。你人真好。'],
    ['A', 'No problem. Do you have to phone the bank today?', '沒問題。你今天一定要打電話給銀行嗎？'],
    ['B', "No, I don't have to. I'll send them an email instead.", '不用。我改寄電子郵件給他們。'],
  ],
  gist: { q: 'A 建議 B 怎麼做？', opts: ['不要打電話', '改用視訊並打開字幕', '換一支手機'], a: 1 },
  words: `
should|modal|/ʃʊd/|應該|You should have a rest.|你應該休息一下。
idea|n.|/aɪˈdɪə/|主意、想法|That's a good idea.|好主意。|/aɪˈdiːə/
use|v.|/juːz/|使用|Why don't you use video calls?|你何不用視訊通話？
captions|n.|/ˈkæpʃənz/|即時字幕|Can you turn on the captions?|你可以打開字幕嗎？
show|v.|/ʃəʊ/|給…看、示範|Could you show me?|可以示範給我看嗎？|/ʃoʊ/
kind|adj.|/kaɪnd/|親切的|That's very kind of you.|你人真好。
bank|n.|/bæŋk/|銀行|I have to go to the bank.|我必須去銀行。
email|n./v.|/ˈiːmeɪl/|電子郵件|I'll send you an email.|我會寄電子郵件給你。
have to|phr.|/ˈhæv tə/|必須|I have to go now.|我現在必須走了。
why don't you|phr.|/ˈwaɪ dəʊnt ju/|你何不…|Why don't you ask him?|你何不問他？|/ˈwaɪ doʊnt ju/
shall I|phr.|/ˈʃæl aɪ/|要我…嗎|Shall I help you?|要我幫你嗎？
as well|phr.|/əz ˈwel/|也（放句尾）|I'd like a tea as well.|我也要一杯茶。
`,
  frames: [
    { en: "Why don't you ___?", zh: '你何不＿？', opts: [['use video calls', '用視訊通話'], ['send an email', '寄電子郵件'], ['ask your teacher', '問你的老師']] },
    { en: 'You should ___.', zh: '你應該＿。', opts: [['turn on the captions', '打開字幕'], ['have a rest', '休息一下'], ['see a doctor', '去看醫生']] },
    { en: 'Shall I ___?', zh: '要我＿嗎？', opts: [['write it down', '寫下來'], ['help you', '幫你'], ['say it again', '再說一次']] },
  ],
  read: {
    title: 'Good advice',
    text: [
      ["I can't hear well on the phone.", '我在電話上聽不清楚。'],
      ['My friend said, "Why don\'t you use video calls?"', '我朋友說：「你何不用視訊通話？」'],
      ["Now I can see people's faces.", '現在我看得到對方的臉。'],
      ['I also turn on the captions.', '我也會打開字幕。'],
      ["I don't have to guess the words any more.", '我不用再猜對方說了什麼。'],
      ['You should ask for help when you need it.', '需要的時候就應該開口請人幫忙。'],
    ],
    qs: [
      { q: '朋友建議作者用視訊通話。', a: true },
      { q: '作者現在還是要猜對方說的話。', a: false },
    ],
  },
};
