// 單元 29：規定與可能
export default {
  n: 29,
  id: 'd29',
  level: 'A2',
  icon: 'badge-check',
  title: '規定與可能',
  tip: "mustn't 是「不可以」，don't have to 是「不必」，意思差很多。mustn't 的第一個 t 不發音，和 must 聽起來很像。分不出來時一定要再確認一次，或請對方寫下來。",
  cando: '我可以問清楚哪些事必須做、哪些不可以做、哪些不必做，並請對方給我書面的規定。',
  grammar: 'g22',
  lines: [
    ['A', 'Welcome to the team! Have you got any questions?', '歡迎加入我們的團隊！你有什麼問題嗎？'],
    ['B', 'Yes, a few. Do I have to wear a uniform?', '有，有幾個。我必須穿制服嗎？'],
    ['A', "No, you don't have to. But you must wear your badge.", '不用，你不必穿。但是一定要戴識別證。'],
    ['B', 'OK. Am I allowed to work from home?', '好。我可以在家工作嗎？'],
    ['A', "Yes, on Fridays. But you mustn't share your password.", '可以，星期五可以。但是你不可以把密碼告訴別人。'],
    ['B', 'I see. I might need some help with the system.', '我明白了。我可能需要有人教我用系統。'],
    ['A', 'No problem. Tom can help you, but he might be in a meeting now.', '沒問題。Tom 可以幫你，不過他現在可能在開會。'],
    ['B', 'Thanks. One more thing. Could I have the rules in writing?', '謝謝。還有一件事。可以給我書面的規定嗎？'],
    ['A', "Of course. I'll email them to you today.", '當然。我今天就用電子郵件寄給你。'],
    ['B', "That's very helpful. Thank you.", '這樣幫助很大。謝謝你。'],
  ],
  gist: { q: 'B 最後請 A 做什麼？', opts: ['幫他買制服', '讓他每天在家工作', '把規定用書面寄給他'], a: 2 },
  words: `
uniform|n.|/ˈjuːnɪfɔːm/|制服|Do I have to wear a uniform?|我必須穿制服嗎？|/ˈjuːnɪfɔːrm/
don't have to|phr.|/ˌdəʊnt ˈhæv tə/|不必|You don't have to pay.|你不必付錢。|/ˌdoʊnt ˈhæv tə/
must|modal|/mʌst/|必須、一定要|You must wear a seat belt.|你一定要繫安全帶。
badge|n.|/bædʒ/|識別證、徽章|Please wear your badge.|請戴上識別證。
allowed|adj.|/əˈlaʊd/|被允許的|Am I allowed to park here?|我可以把車停在這裡嗎？
mustn't|modal|/ˈmʌsənt/|不可以|You mustn't smoke here.|你不可以在這裡抽菸。
share|v.|/ʃeə/|分享、共用|Can we share a taxi?|我們可以共乘一輛計程車嗎？|/ʃer/
might|modal|/maɪt/|可能|I might be late.|我可能會遲到。
system|n.|/ˈsɪstəm/|系統|The system is easy to use.|這個系統很容易用。
rule|n.|/ruːl/|規定、規則|What are the rules?|有哪些規定？
in writing|phr.|/ɪn ˈraɪtɪŋ/|用書面、白紙黑字|Can I have that in writing?|可以給我書面的嗎？
helpful|adj.|/ˈhelpfəl/|有幫助的、樂於助人的|Thank you. That's very helpful.|謝謝你。這樣幫助很大。
`,
  frames: [
    { en: 'Do I have to ___?', zh: '我必須＿嗎？', opts: [['wear a uniform', '穿制服'], ['book in advance', '事先預約'], ['bring my passport', '帶護照']] },
    { en: 'Am I allowed to ___?', zh: '我可以＿嗎？', opts: [['work from home', '在家工作'], ['park here', '在這裡停車'], ['take photos', '拍照']] },
    { en: 'I might ___.', zh: '我可能會＿。', opts: [['need some help', '需要幫忙'], ['be a bit late', '晚一點到'], ['have a few questions', '有幾個問題']] },
    { en: "You mustn't ___.", zh: '你不可以＿。', opts: [['share your password', '把密碼告訴別人'], ['smoke here', '在這裡抽菸'], ['park in front of the door', '把車停在門口']] },
  ],
  read: {
    title: 'Rules at the swimming pool',
    text: [
      ['I go to the swimming pool near my office.', '我會去公司附近的游泳池。'],
      ['There are a few rules.', '那裡有幾條規定。'],
      ['You must have a shower before you swim.', '游泳前一定要先沖澡。'],
      ["You mustn't run or eat near the water.", '不可以在水邊奔跑或吃東西。'],
      ["You don't have to book, but it might be busy at weekends.", '不必預約，但是週末可能會很多人。'],
      ['Children under eight are not allowed to swim alone.', '未滿八歲的兒童不可以自己游泳。'],
      ["I can't hear well in the pool, so I read the signs carefully.", '我在泳池裡聽不清楚，所以我會仔細看告示。'],
    ],
    qs: [
      { q: '去這個游泳池一定要先預約。', a: false },
      { q: '游泳前一定要先沖澡。', a: true },
      { q: '未滿八歲的兒童可以自己游泳。', a: false },
    ],
  },
};
