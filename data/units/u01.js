// 單元 1：打招呼與自我介紹
export default {
  n: 1,
  id: 'd1',
  level: 'A1',
  icon: 'hand',
  title: '打招呼與自我介紹',
  tip: '第一次見面最常用的句子。把 B 的回答換成你自己的資料。',
  cando: '我可以打招呼，並說出自己的名字、來自哪裡、做什麼工作。',
  grammar: 'g1',
  lines: [
    ['A', "Hi, nice to meet you. I'm Sarah.", '嗨，很高興認識你。我是 Sarah。'],
    ['B', 'Nice to meet you too. My name is Alex.', '我也很高興認識你。我叫 Alex。'],
    ['A', 'Where are you from?', '你來自哪裡？'],
    ['B', "I'm from Taiwan. How about you?", '我來自台灣。你呢？'],
    ['A', "I'm from England. What do you do?", '我來自英格蘭。你做什麼工作？'],
    ['B', "I work in an office. I'm learning English now.", '我在辦公室上班。我現在正在學英文。'],
    ['A', 'Your English is good!', '你的英文很好！'],
    ['B', 'Thank you. I practise every day.', '謝謝。我每天都練習。'],
  ],
  gist: { q: '這兩個人是什麼關係？', opts: ['第一次見面', '老朋友', '店員和客人'], a: 0 },
  words: `
nice|adj.|/naɪs/|好的、令人愉快的|Nice to meet you.|很高興認識你。
meet|v.|/miːt/|見面、認識|Nice to meet you.|很高興認識你。
name|n.|/neɪm/|名字|My name is Alex.|我的名字是 Alex。
where|adv.|/weə/|哪裡|Where are you from?|你來自哪裡？|/wer/
from|prep.|/frɒm/|從、來自|I'm from Taiwan.|我來自台灣。|/frʌm/
work|v./n.|/wɜːk/|工作|I work in an office.|我在辦公室工作。|/wɜːrk/
office|n.|/ˈɒfɪs/|辦公室|I work in an office.|我在辦公室上班。|/ˈɔːfɪs/
learn|v.|/lɜːn/|學習|I am learning English.|我正在學英文。|/lɜːrn/
English|n.|/ˈɪŋɡlɪʃ/|英文|Your English is good!|你的英文很好！
now|adv.|/naʊ/|現在|I'm learning English now.|我現在正在學英文。
good|adj.|/ɡʊd/|好的|That is a good idea.|那是個好主意。
practise|v.|/ˈpræktɪs/|練習|I practise speaking every day.|我每天練習口說。
every|det.|/ˈevri/|每一個|I practise every day.|我每天都練習。
day|n.|/deɪ/|天、日子|Have a nice day!|祝你有美好的一天！
friend|n.|/frend/|朋友|She is my best friend.|她是我最好的朋友。
`,
  frames: [
    { en: 'My name is ___.', zh: '我的名字是＿。', opts: [['Alex', 'Alex'], ['Emma', 'Emma'], ['David', 'David']] },
    { en: "I'm from ___.", zh: '我來自＿。', opts: [['Taiwan', '台灣'], ['England', '英格蘭'], ['Japan', '日本']] },
    { en: 'I work in ___.', zh: '我在＿工作。', opts: [['an office', '辦公室'], ['a hospital', '醫院'], ['a shop', '商店']] },
  ],
  read: {
    title: 'My new friend',
    text: [
      ['This is my new friend, Sarah.', '這是我的新朋友 Sarah。'],
      ['She is from England.', '她來自英格蘭。'],
      ['She works in a school.', '她在學校工作。'],
      ['She is a teacher.', '她是老師。'],
      ['I am from Taiwan, and I work in an office.', '我來自台灣，我在辦公室工作。'],
      ['We are learning together.', '我們一起學習。'],
    ],
    qs: [
      { q: 'Sarah 來自英格蘭。', a: true },
      { q: 'Sarah 在辦公室工作。', a: false },
    ],
  },
};
