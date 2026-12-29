// 單元 5：問路
export default {
  n: 5,
  id: 'd5',
  level: 'A1',
  icon: 'signpost',
  title: '問路',
  tip: '聽不清楚方向時，請對方在手機地圖上指給你看：Could you show me on the map?',
  cando: '我可以問路，並重複確認對方說的方向。',
  grammar: 'g8',
  lines: [
    ['B', 'Excuse me, how do I get to the train station?', '不好意思，請問火車站怎麼走？'],
    ['A', 'Go straight on, then take the second left.', '直走，然後在第二個路口左轉。'],
    ['B', 'Straight on, then the second left?', '直走，然後第二個路口左轉嗎？'],
    ['A', "That's right. It's next to the bank.", '沒錯。它就在銀行旁邊。'],
    ['B', 'Is it far from here?', '離這裡遠嗎？'],
    ['A', "No, it's about a five-minute walk.", '不遠，走路大約五分鐘。'],
    ['B', 'Could you show me on the map?', '你可以在地圖上指給我看嗎？'],
    ['A', 'Sure. We are here, and the station is there.', '當然。我們在這裡，車站在那裡。'],
    ['B', 'Thank you so much.', '非常謝謝你。'],
  ],
  gist: { q: 'B 想去哪裡？', opts: ['銀行', '火車站', '咖啡店'], a: 1 },
  words: `
excuse me|phr.|/ɪkˈskjuːz mi/|不好意思、借過|Excuse me, where is the station?|不好意思，車站在哪裡？
station|n.|/ˈsteɪʃən/|車站|Where is the station?|車站在哪裡？
straight|adv.|/streɪt/|直直地|Go straight on.|直走。
second|adj.|/ˈsekənd/|第二的|Take the second left.|在第二個路口左轉。
left|adj./n.|/left/|左邊|It is on your left.|在你的左手邊。
right|adj./n.|/raɪt/|對的；右邊|Turn right at the corner.|在轉角右轉。
next to|prep.|/ˈnekst tə/|在…旁邊|It's next to the bank.|它在銀行旁邊。
far|adj./adv.|/fɑː/|遠的|Is it far from here?|離這裡遠嗎？|/fɑːr/
about|prep./adv.|/əˈbaʊt/|大約、關於|It's about a five-minute walk.|走路大約五分鐘。
walk|v./n.|/wɔːk/|走路|I walk to work.|我走路上班。
map|n.|/mæp/|地圖|Could you show me on the map?|你可以在地圖上指給我看嗎？
here|adv.|/hɪə/|這裡|We are here.|我們在這裡。|/hɪr/
there|adv.|/ðeə/|那裡|The station is there.|車站在那裡。|/ðer/
street|n.|/striːt/|街道|Go down this street.|沿著這條街走。
turn|v.|/tɜːn/|轉彎|Turn left at the corner.|在轉角左轉。|/tɜːrn/
`,
  frames: [
    { en: 'Excuse me, how do I get to ___?', zh: '不好意思，請問＿怎麼走？', opts: [['the train station', '火車站'], ['the bank', '銀行'], ['the hospital', '醫院'], ['this hotel', '這家飯店']] },
    { en: "It's ___ the bank.", zh: '它在銀行＿。', opts: [['next to', '旁邊'], ['opposite', '對面'], ['behind', '後面']] },
    { en: 'Turn ___ at the corner.', zh: '在轉角＿。', opts: [['left', '左轉'], ['right', '右轉']] },
  ],
  read: {
    title: 'Finding the station',
    text: [
      ['I want to go to the train station.', '我想去火車站。'],
      ['I ask a woman in the street.', '我問街上的一位女士。'],
      ['She says it is next to the bank.', '她說它在銀行旁邊。'],
      ['I repeat the directions to check.', '我重複一次方向來確認。'],
      ['Then she shows me on the map.', '然後她在地圖上指給我看。'],
      ['It is only a five-minute walk.', '走路只要五分鐘。'],
    ],
    qs: [
      { q: '火車站在銀行旁邊。', a: true },
      { q: '走路要十五分鐘。', a: false },
    ],
  },
};
