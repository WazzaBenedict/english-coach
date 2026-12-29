// 單元 35：轉達留言
export default {
  n: 35,
  id: 'd35',
  level: 'B1',
  icon: 'megaphone',
  title: '轉達留言',
  tip: "轉述別人的話：He said (that)…、She told me (that)…、He asked me to…。原本的現在式通常往過去退一格：I'm late 變成 He said he was late。電話聽不清楚時，請對方重複並寫下來，再把重點唸一次確認。",
  cando: '我可以把別人說的話或電話留言轉達給第三個人。',
  grammar: 'g28',
  lines: [
    ['A', 'Did anyone call while I was out?', '我不在的時候有人打電話來嗎？'],
    ['B', 'Yes, Mr Brown called. I took a message.', '有，Brown 先生打來。我記下了留言。'],
    ['A', 'Great. What did he say?', '太好了。他說了什麼？'],
    ['B', 'He said he was running late.', '他說他會晚一點到。'],
    ['A', 'Oh dear. What time will he get here?', '糟糕。他幾點會到？'],
    ['B', "He told me he'd be here by three.", '他跟我說他三點前會到。'],
    ['A', 'OK. Anything else?', '好。還有別的嗎？'],
    ['B', 'Yes. He asked me to remind you about the contract.', '有。他請我提醒你合約的事。'],
    ['A', 'Thanks for passing that on. Was the line clear?', '謝謝你轉告。電話聽得清楚嗎？'],
    ['B', 'Not really, so I asked him to say it twice.', '不太清楚，所以我請他說了兩次。'],
  ],
  gist: { q: 'Brown 先生打電話來說什麼？', opts: ['他今天不來了', '會議取消了', '他會晚一點到'], a: 2 },
  words: `
while|conj.|/waɪl/|在…的時候|Did anyone call while I was out?|我不在的時候有人打電話來嗎？
take a message|phr.|/ˌteɪk ə ˈmesɪdʒ/|記下留言|Can I take a message?|需要我幫您留言嗎？
running late|phr.|/ˌrʌnɪŋ ˈleɪt/|會晚到、來不及了|Sorry, I'm running late.|抱歉，我會晚一點到。
oh dear|excl.|/ˌəʊ ˈdɪə/|糟糕、哎呀（英式）|Oh dear, I forgot my keys.|糟糕，我忘了帶鑰匙。|/ˌoʊ ˈdɪr/
by|prep.|/baɪ/|在…之前（期限）；被、由；搭、用（方式）；在…旁邊|I'll finish it by Friday.|我星期五之前會完成。
anything else|phr.|/ˌeniθɪŋ ˈels/|還有別的嗎|Would you like anything else?|您還需要別的嗎？
remind|v.|/rɪˈmaɪnd/|提醒|Please remind me tomorrow.|請明天提醒我。
contract|n.|/ˈkɒntrækt/|合約|Please sign the contract.|請在合約上簽名。|/ˈkɑːntrækt/
pass on|phr.|/ˌpɑːs ˈɒn/|轉告、轉交|I'll pass on your message.|我會轉達你的留言。|/ˌpæs ˈɑːn/
line|n.|/laɪn/|電話線路；線|It's a bad line.|電話線路很差。
promise|v.|/ˈprɒmɪs/|答應、承諾|I promise to call you.|我答應會打給你。|/ˈprɑːmɪs/
exam|n.|/ɪɡˈzæm/|考試|I have an exam next week.|我下星期有考試。
`,
  frames: [
    { en: 'He said he was ___.', zh: '他說他＿。', opts: [['running late', '會晚一點到'], ['very busy', '很忙'], ['on his way', '在路上了']] },
    { en: 'She told me to ___.', zh: '她要我＿。', opts: [['call back later', '晚點再回電'], ['wait here', '在這裡等'], ['read aloud every day', '每天朗讀']] },
    { en: 'He asked me to ___.', zh: '他請我＿。', opts: [['remind you about the contract', '提醒你合約的事'], ['send him an email', '寄電子郵件給他'], ['say it twice', '說兩次']] },
    { en: "He'll be here by ___.", zh: '他＿之前會到。', opts: [['three', '三點'], ['lunchtime', '午餐時間'], ['the end of the day', '下班']] },
  ],
  read: {
    title: 'What my teacher said',
    text: [
      ['Yesterday I spoke to my English teacher after class.', '昨天下課後，我和我的英文老師談了一下。'],
      ['She said that my speaking was getting better.', '她說我的口說進步了。'],
      ['She told me to read aloud for ten minutes every day.', '她要我每天朗讀十分鐘。'],
      ['I asked her if I should take the exam this year.', '我問她我今年該不該去考試。'],
      ['She said I needed more practice first.', '她說我需要先多練習。'],
      ['She also promised to send me some useful websites.', '她也答應寄一些實用的網站給我。'],
    ],
    qs: [
      { q: '老師說作者的口說進步了。', a: true },
      { q: '老師建議作者今年就去考試。', a: false },
      { q: '老師要作者每天朗讀。', a: true },
    ],
  },
};
