// 單元 11：看醫生
export default {
  n: 11,
  id: 'd11',
  level: 'A1',
  icon: 'stethoscope',
  title: '看醫生',
  tip: '看診時一開始就說明聽力狀況，並請醫生把重點寫下來。',
  cando: '我可以向醫生說明症狀，並確認吃藥的方式。',
  grammar: 'g10',
  lines: [
    ['A', 'What seems to be the problem?', '哪裡不舒服？'],
    ['B', 'I have a sore throat and a headache.', '我喉嚨痛，還有頭痛。'],
    ['A', 'How long have you had these symptoms?', '這些症狀持續多久了？'],
    ['B', 'For about three days.', '大約三天。'],
    ['A', 'Do you have a fever?', '你有發燒嗎？'],
    ['B', 'Yes, a little. I also feel very tired.', '有一點。我也覺得很累。'],
    ['A', 'Take this medicine three times a day after meals.', '這個藥一天三次，飯後吃。'],
    ['B', 'Three times a day, after meals. Could you write that down, please?', '一天三次，飯後。可以請你寫下來嗎？'],
    ['A', 'Of course. Get some rest and drink lots of water.', '當然。多休息，多喝水。'],
  ],
  gist: { q: 'B 怎麼了？', opts: ['腳受傷', '喉嚨痛和頭痛', '牙痛'], a: 1 },
  words: `
problem|n.|/ˈprɒbləm/|問題、麻煩|No problem.|沒問題。|/ˈprɑːbləm/
sore throat|n.|/ˌsɔː ˈθrəʊt/|喉嚨痛|I have a sore throat.|我喉嚨痛。|/ˌsɔːr ˈθroʊt/
headache|n.|/ˈhedeɪk/|頭痛|I have a headache.|我頭痛。
symptom|n.|/ˈsɪmptəm/|症狀|What are your symptoms?|你有哪些症狀？
doctor|n.|/ˈdɒktə/|醫生|I need to see a doctor.|我需要看醫生。|/ˈdɑːktər/
fever|n.|/ˈfiːvə/|發燒|Do you have a fever?|你有發燒嗎？|/ˈfiːvər/
feel|v.|/fiːl/|覺得、感覺|I feel very tired.|我覺得很累。
also|adv.|/ˈɔːlsəʊ/|也|I also like tea.|我也喜歡茶。|/ˈɔːlsoʊ/
a little|phr.|/ə ˈlɪtəl/|一點點|I speak a little English.|我會說一點英文。
ill|adj.|/ɪl/|生病的|I have been ill for three days.|我已經病了三天。
medicine|n.|/ˈmedsən/|藥|Take this medicine twice a day.|這個藥一天吃兩次。|/ˈmedɪsən/
meal|n.|/miːl/|一餐|Take it after meals.|飯後服用。
cough|n./v.|/kɒf/|咳嗽|I have a cough.|我咳嗽。|/kɔːf/
sick|adj.|/sɪk/|生病的、想吐的|I feel sick.|我覺得不舒服。
give|v.|/ɡɪv/|給|Please give me the menu.|請給我菜單。
`,
  frames: [
    { en: 'I have ___.', zh: '我＿。', opts: [['a headache', '頭痛'], ['a sore throat', '喉嚨痛'], ['a fever', '發燒'], ['a cough', '咳嗽']] },
    { en: 'For about ___.', zh: '大約＿了。', opts: [['three days', '三天'], ['a week', '一個星期'], ['two hours', '兩個小時']] },
    { en: 'I feel very ___.', zh: '我覺得很＿。', opts: [['tired', '累'], ['cold', '冷'], ['sick', '不舒服']] },
  ],
  read: {
    title: 'Seeing the doctor',
    text: [
      ['I have been ill for three days.', '我已經生病三天了。'],
      ['I have a sore throat and a headache.', '我喉嚨痛，還有頭痛。'],
      ['The doctor gives me some medicine.', '醫生給我一些藥。'],
      ['I take it three times a day after meals.', '我一天吃三次，飯後吃。'],
      ['The doctor has written everything down for me.', '醫生已經幫我把所有事情寫下來。'],
    ],
    qs: [
      { q: '他已經生病一個星期。', a: false },
      { q: '藥是飯後吃。', a: true },
    ],
  },
};
