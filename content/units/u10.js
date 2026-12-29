// 單元 10：飯店入住
export default {
  n: 10,
  id: 'd10',
  level: 'A1',
  icon: 'bed-double',
  title: '飯店入住',
  tip: '可以請櫃台把房號和 Wi-Fi 密碼寫下來。',
  cando: '我可以辦理飯店入住，並詢問早餐和 Wi-Fi。',
  grammar: 'g16',
  lines: [
    ['B', 'Hi, I have a reservation under the name Alex.', '嗨，我有訂房，名字是 Alex。'],
    ['A', 'Welcome. Can I see your ID, please?', '歡迎。可以看一下你的證件嗎？'],
    ['B', 'Sure. Here it is.', '當然。在這裡。'],
    ['A', 'You have a single room for three nights.', '你訂的是單人房三晚。'],
    ['B', "That's right. Is breakfast included?", '沒錯。有含早餐嗎？'],
    ['A', 'Yes, breakfast is from seven to ten.', '有，早餐是七點到十點。'],
    ['B', 'Great. What is the Wi-Fi password?', '太好了。Wi-Fi 密碼是什麼？'],
    ['A', "It's on this card. Your room is on the fifth floor.", '寫在這張卡片上。你的房間在五樓。'],
    ['B', 'Thank you. Could you write down the room number?', '謝謝。可以幫我寫下房號嗎？'],
  ],
  gist: { q: 'B 正在做什麼？', opts: ['辦理入住', '退房', '訂機票'], a: 0 },
  words: `
reservation|n.|/ˌrezəˈveɪʃən/|預訂|I have a reservation.|我有訂房。|/ˌrezərˈveɪʃən/
welcome|excl.|/ˈwelkəm/|歡迎|Welcome to London.|歡迎來到倫敦。
have|v.|/hæv/|有|I have two tickets.|我有兩張票。
ID|n.|/ˌaɪ ˈdiː/|身分證件|Can I see your ID, please?|可以看一下你的證件嗎？
parking|n.|/ˈpɑːkɪŋ/|停車、停車位|Is parking included?|有含停車嗎？|/ˈpɑːrkɪŋ/
room|n.|/ruːm/|房間|My room is small.|我的房間很小。
night|n.|/naɪt/|晚上|Good night.|晚安。
include|v.|/ɪnˈkluːd/|包含|Is breakfast included?|有含早餐嗎？
clean|adj.|/kliːn/|乾淨的|The room is clean and quiet.|房間乾淨又安靜。
Wi-Fi|n.|/ˈwaɪ faɪ/|無線網路|Is there Wi-Fi in the room?|房間裡有無線網路嗎？
password|n.|/ˈpɑːswɜːd/|密碼|What is the Wi-Fi password?|Wi-Fi 密碼是什麼？|/ˈpæswɜːrd/
floor|n.|/flɔː/|樓層、地板|Your room is on the fifth floor.|你的房間在五樓。|/flɔːr/
number|n.|/ˈnʌmbə/|號碼、數字|What is your room number?|你的房號是幾號？|/ˈnʌmbər/
fifth|adj.|/fɪfθ/|第五的|It is on the fifth floor.|在五樓。
write down|phr.|/ˌraɪt ˈdaʊn/|寫下來|Could you write down the room number?|可以幫我寫下房號嗎？
`,
  frames: [
    { en: 'I have a reservation under the name ___.', zh: '我有訂房，名字是＿。', opts: [['Alex', 'Alex'], ['Chen', '陳'], ['Lin', '林']] },
    { en: 'Is ___ included?', zh: '有包含＿嗎？', opts: [['breakfast', '早餐'], ['Wi-Fi', 'Wi-Fi'], ['parking', '停車']] },
    { en: 'Could you write down ___?', zh: '可以幫我寫下＿嗎？', opts: [['the room number', '房號'], ['the password', '密碼'], ['the time', '時間']] },
  ],
  read: {
    title: 'My hotel',
    text: [
      ['My hotel is in the city centre.', '我的飯店在市中心。'],
      ['My room is on the fifth floor.', '我的房間在五樓。'],
      ['It is small, but it is clean and quiet.', '它很小，但是乾淨又安靜。'],
      ['Breakfast is from seven to ten.', '早餐是七點到十點。'],
      ['The Wi-Fi password is on a card.', 'Wi-Fi 密碼寫在一張卡片上。'],
    ],
    qs: [{ q: '房間在五樓。', a: true }, { q: '房間很吵。', a: false }],
  },
};
