// 單元 14：每天的作息
export default {
  n: 14,
  id: 'd14',
  level: 'A1',
  icon: 'alarm-clock',
  title: '每天的作息',
  tip: '時間的說法要多練：half past six 是六點半，quarter past 是十五分，quarter to 是差十五分。',
  cando: '我可以說出每天的作息，並說出和聽懂時間。',
  grammar: 'g12',
  lines: [
    ['A', 'What time do you get up?', '你幾點起床？'],
    ['B', 'I usually get up at half past six.', '我通常六點半起床。'],
    ['A', "That's early! When do you start work?", '好早！你幾點開始上班？'],
    ['B', 'I start at nine and finish at six.', '我九點開始，六點下班。'],
    ['A', 'What do you do in the evening?', '你晚上做什麼？'],
    ['B', 'I have dinner at home. Then I study English.', '我在家吃晚餐。然後讀英文。'],
    ['A', 'Do you ever go out on weekdays?', '你平日會出門嗎？'],
    ['B', 'Not often. I sometimes go to the gym on Fridays.', '不常。我星期五有時候去健身房。'],
    ['B', 'I always go to bed before midnight.', '我總是在午夜前上床睡覺。'],
  ],
  gist: { q: 'B 晚上通常做什麼？', opts: ['去健身房', '在家吃晚餐、讀英文', '上班'], a: 1 },
  words: `
get up|phr.|/ˌɡet ˈʌp/|起床|I get up at seven.|我七點起床。
early|adj./adv.|/ˈɜːli/|早的、早|That's early!|好早！|/ˈɜːrli/
late|adj./adv.|/leɪt/|晚的、遲到|Sorry I'm late.|抱歉我遲到了。
evening|n.|/ˈiːvnɪŋ/|晚上|What do you do in the evening?|你晚上做什麼？
breakfast|n.|/ˈbrekfəst/|早餐|I have breakfast at home.|我在家吃早餐。
dinner|n.|/ˈdɪnə/|晚餐|We have dinner at seven.|我們七點吃晚餐。|/ˈdɪnər/
always|adv.|/ˈɔːlweɪz/|總是|I always go to bed early.|我總是很早睡。
often|adv.|/ˈɒfən/|常常|I often walk to work.|我常常走路上班。|/ˈɔːfən/
never|adv.|/ˈnevə/|從不|He never drinks coffee.|他從不喝咖啡。|/ˈnevər/
half past|phr.|/ˌhɑːf ˈpɑːst/|…點半|It's half past six.|現在六點半。|/ˌhæf ˈpæst/
go to bed|phr.|/ˌɡəʊ tə ˈbed/|上床睡覺|I go to bed at eleven.|我十一點上床睡覺。|/ˌɡoʊ tə ˈbed/
study|v.|/ˈstʌdi/|學習、讀書|I study English every day.|我每天讀英文。
`,
  frames: [
    { en: 'I usually get up at ___.', zh: '我通常＿起床。', opts: [['half past six', '六點半'], ["seven o'clock", '七點'], ['quarter to eight', '七點四十五分']] },
    { en: 'I ___ go to the gym.', zh: '我＿去健身房。', opts: [['always', '總是'], ['sometimes', '有時候'], ['never', '從不']] },
    { en: 'In the evening, I ___.', zh: '晚上我＿。', opts: [['study English', '讀英文'], ['watch TV', '看電視'], ['cook dinner', '煮晚餐']] },
  ],
  read: {
    title: 'A normal day',
    text: [
      ["Emma gets up at seven o'clock.", 'Emma 七點起床。'],
      ['She always has breakfast at home.', '她總是在家吃早餐。'],
      ['She starts work at half past eight.', '她八點半開始上班。'],
      ['She usually has lunch with her friends.', '她通常和朋友一起吃午餐。'],
      ['After work, she sometimes goes to the gym.', '下班後，她有時候去健身房。'],
      ['She never goes to bed late.', '她從不晚睡。'],
    ],
    qs: [
      { q: 'Emma 八點半開始上班。', a: true },
      { q: 'Emma 常常很晚睡。', a: false },
    ],
  },
};
