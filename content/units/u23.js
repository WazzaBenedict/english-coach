// 單元 23：聊經驗
export default {
  n: 23,
  id: 'd23',
  level: 'A2',
  icon: 'globe',
  title: '聊經驗',
  tip: "Have you ever…? 問「有沒有過」的經驗。回答 Yes, I have. 或 No, I haven't.",
  cando: '我可以問別人有沒有做過某件事，並說出自己的經驗。',
  grammar: 'g10',
  lines: [
    ['A', 'Have you ever been to England?', '你去過英格蘭嗎？'],
    ['B', "No, I haven't, but I've always wanted to go.", '沒有，但是我一直很想去。'],
    ['A', 'Have you tried English food?', '你吃過英國食物嗎？'],
    ['B', "Yes, I have. I've had fish and chips twice.", '吃過。我吃過兩次炸魚薯條。'],
    ['A', 'How long have you studied English?', '你學英文多久了？'],
    ['B', "I've studied for six months.", '我學了六個月。'],
    ['A', "Really? You've learnt a lot!", '真的嗎？你學了好多！'],
    ['B', "Thanks. I've never spoken to so many people before.", '謝謝。我以前從來沒有和這麼多人說過話。'],
    ['B', 'I went to a language café last week, and I loved it.', '我上星期去了語言交換咖啡館，我很喜歡。'],
  ],
  gist: { q: 'B 去過英格蘭嗎？', opts: ['去過兩次', '沒去過，但很想去', '住在那裡'], a: 1 },
  words: `
ever|adv.|/ˈevə/|曾經（用在問句）|Have you ever been to England?|你去過英格蘭嗎？|/ˈevər/
twice|adv.|/twaɪs/|兩次|I've been there twice.|我去過那裡兩次。
once|adv.|/wʌns/|一次|I've tried it once.|我試過一次。
before|adv./prep.|/bɪˈfɔː/|以前；在…之前|I've never done this before.|我以前從來沒做過這件事。|/bɪˈfɔːr/
yet|adv.|/jet/|還（沒）|I haven't finished yet.|我還沒做完。
just|adv.|/dʒʌst/|剛剛；只是|I've just arrived.|我剛到。
month|n.|/mʌnθ/|月|I've studied for six months.|我學了六個月。
abroad|adv.|/əˈbrɔːd/|在國外|I've never been abroad.|我從來沒出過國。
café|n.|/ˈkæfeɪ/|咖啡館|Let's meet at the café.|我們在咖啡館見面吧。|/kæˈfeɪ/
how long|phr.|/ˌhaʊ ˈlɒŋ/|多久|How long have you lived here?|你住在這裡多久了？|/ˌhaʊ ˈlɔːŋ/
have been to|phr.|/həv ˈbiːn tə/|去過|I've been to Japan.|我去過日本。
so many|phr.|/ˌsəʊ ˈmeni/|這麼多|There are so many people.|人好多。|/ˌsoʊ ˈmeni/
`,
  frames: [
    { en: 'Have you ever ___?', zh: '你有沒有＿？', opts: [['been to England', '去過英格蘭'], ['tried English food', '吃過英國食物'], ['seen snow', '看過雪']] },
    { en: "I've never ___.", zh: '我從來沒有＿。', opts: [['been abroad', '出過國'], ['eaten that', '吃過那個'], ['done that before', '做過那件事']] },
    { en: "I've studied English for ___.", zh: '我學英文學了＿。', opts: [['six months', '六個月'], ['three weeks', '三個星期'], ['a year', '一年']] },
  ],
  read: {
    title: 'New experiences',
    text: [
      ['I have studied English for six months.', '我學英文六個月了。'],
      ['I have learnt a lot of new words.', '我學了很多新單字。'],
      ['I have never been to England, but I want to go.', '我從來沒去過英格蘭，但是我想去。'],
      ['Last week, I went to a language café for the first time.', '上星期，我第一次去語言交換咖啡館。'],
      ['I spoke to three people in English.', '我用英文和三個人說了話。'],
      ['I have only been there once.', '我只去過那裡一次。'],
      ['I have just decided to go again.', '我剛剛決定要再去一次。'],
      ["I haven't told my teacher yet.", '我還沒告訴我的老師。'],
      ['I have never felt so happy about my English.', '我從來沒有對自己的英文這麼開心過。'],
    ],
    qs: [
      { q: '作者去過英格蘭。', a: false },
      { q: '作者上星期用英文和三個人說了話。', a: true },
    ],
  },
};
