// 單元 6：購物
export default {
  n: 6,
  id: 'd6',
  level: 'A1',
  icon: 'shopping-bag',
  title: '購物',
  tip: '數字很容易聽錯（fifteen 和 fifty）。請店員把價錢給你看：Could you show me the price?',
  cando: '我可以買衣服：說尺寸、試穿、問價錢並確認數字。',
  grammar: 'g9',
  lines: [
    ['A', 'Hello, can I help you?', '你好，需要幫忙嗎？'],
    ['B', "Yes, I'm looking for a jacket.", '是的，我在找一件夾克。'],
    ['A', 'What size do you wear?', '你穿什麼尺寸？'],
    ['B', 'Medium. Can I try this on?', '中號。我可以試穿這件嗎？'],
    ['A', 'Of course. The fitting room is over there.', '當然。試衣間在那邊。'],
    ['B', "It's a little small. Do you have a larger one?", '有點小。你們有大一號的嗎？'],
    ['A', 'Here you are.', '給你。'],
    ['B', 'This one fits. How much is it?', '這件合身。多少錢？'],
    ['A', "It's fifty pounds.", '五十英鎊。'],
    ['B', "Fifty, five zero? Okay, I'll take it.", '五十，五和零嗎？好，我買了。'],
  ],
  gist: { q: 'B 想買什麼？', opts: ['一雙鞋', '一件夾克', '一本書'], a: 1 },
  words: `
help|v./n.|/help/|幫助|Can you help me?|你可以幫我嗎？
look for|phr.|/ˈlʊk fɔː/|尋找|I'm looking for a jacket.|我在找一件夾克。|/ˈlʊk fɔːr/
jacket|n.|/ˈdʒækɪt/|夾克、外套|I need a new jacket.|我需要一件新夾克。
size|n.|/saɪz/|尺寸|What size do you wear?|你穿什麼尺寸？
wear|v.|/weə/|穿、戴|I wear glasses.|我戴眼鏡。|/wer/
try|v.|/traɪ/|嘗試|Let me try again.|讓我再試一次。
fitting room|n.|/ˈfɪtɪŋ ruːm/|試衣間|The fitting room is over there.|試衣間在那邊。
small|adj.|/smɔːl/|小的|Do you have a small size?|你們有小號的嗎？
large|adj.|/lɑːdʒ/|大的|Do you have a larger one?|你們有大一號的嗎？|/lɑːrdʒ/
here you are|phr.|/ˌhɪə ju ˈɑː/|給你（把東西遞給對方時說）|Here you are.|給你。|/ˌhɪr ju ˈɑːr/
fit|v.|/fɪt/|合身|This one fits.|這件合身。
need|v.|/niːd/|需要|I need your help.|我需要你的幫忙。
price|n.|/praɪs/|價格|What is the price?|價格是多少？
comfortable|adj.|/ˈkʌmftəbəl/|舒服的|This chair is comfortable.|這張椅子很舒服。|/ˈkʌmftərbəl/
winter|n.|/ˈwɪntə/|冬天|It is cold in winter.|冬天很冷。|/ˈwɪntər/
`,
  frames: [
    { en: "I'm looking for ___.", zh: '我在找＿。', opts: [['a jacket', '一件夾克'], ['a shirt', '一件襯衫'], ['some shoes', '鞋子'], ['a gift', '禮物']] },
    { en: 'Do you have a ___ one?', zh: '你們有＿的嗎？', opts: [['larger', '大一點'], ['smaller', '小一點'], ['cheaper', '便宜一點'], ['blue', '藍色']] },
    { en: 'How much is ___?', zh: '＿多少錢？', opts: [['it', '這個'], ['this one', '這一個'], ['the jacket', '這件夾克']] },
  ],
  read: {
    title: 'A new jacket',
    text: [
      ['I need a new jacket for winter.', '我需要一件冬天穿的新夾克。'],
      ['The first one is too small.', '第一件太小。'],
      ['The second one is larger and more comfortable.', '第二件比較大也比較舒服。'],
      ['It is fifty pounds, not fifteen.', '它是五十英鎊，不是十五。'],
      ['I ask the assistant to show me the price.', '我請店員把價錢給我看。'],
      ['I take the second one.', '我買了第二件。'],
    ],
    qs: [
      { q: '第一件夾克太大。', a: false },
      { q: '夾克的價錢是五十英鎊。', a: true },
    ],
  },
};
