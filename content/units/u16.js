// 單元 16：我的家與附近
export default {
  n: 16,
  id: 'd16',
  level: 'A1',
  icon: 'house',
  title: '我的家與附近',
  tip: 'there is 接單數，there are 接複數。英國說 flat（公寓）和 lift（電梯）。',
  cando: '我可以描述我住的地方和附近有什麼。',
  grammar: 'g13',
  lines: [
    ['A', 'Where do you live?', '你住在哪裡？'],
    ['B', 'I live in a small flat near the station.', '我住在車站附近的一間小公寓。'],
    ['A', 'Is there a supermarket near your flat?', '你的公寓附近有超市嗎？'],
    ['B', "Yes, there's one opposite my building.", '有，我那棟樓對面有一間。'],
    ['A', 'How many rooms are there?', '有幾個房間？'],
    ['B', 'There are two bedrooms and a small kitchen.', '有兩間臥室和一間小廚房。'],
    ['A', 'Is it quiet?', '安靜嗎？'],
    ['B', "Yes, it is. There aren't any noisy neighbours.", '很安靜。沒有吵鬧的鄰居。'],
    ['B', "But there isn't a lift, so I use the stairs.", '但是沒有電梯，所以我走樓梯。'],
  ],
  gist: { q: 'B 住的地方怎麼樣？', opts: ['又大又吵', '小而安靜', '離車站很遠'], a: 1 },
  words: `
flat|n.|/flæt/|公寓（英式）|I live in a small flat.|我住在一間小公寓。
supermarket|n.|/ˈsuːpəmɑːkɪt/|超市|Is there a supermarket near here?|這附近有超市嗎？|/ˈsuːpərmɑːrkɪt/
opposite|prep.|/ˈɒpəzɪt/|在…對面|The bank is opposite the station.|銀行在車站對面。|/ˈɑːpəzɪt/
building|n.|/ˈbɪldɪŋ/|建築物、大樓|It's a tall building.|那是一棟高樓。
bedroom|n.|/ˈbedruːm/|臥室|There are two bedrooms.|有兩間臥室。
kitchen|n.|/ˈkɪtʃɪn/|廚房|The kitchen is small.|廚房很小。
bathroom|n.|/ˈbɑːθruːm/|浴室|Where is the bathroom?|浴室在哪裡？|/ˈbæθruːm/
lift|n.|/lɪft/|電梯（英式）|There isn't a lift.|沒有電梯。
stairs|n.|/steəz/|樓梯|I use the stairs.|我走樓梯。|/sterz/
near|prep.|/nɪə/|在…附近|I live near the station.|我住在車站附近。|/nɪr/
between|prep.|/bɪˈtwiːn/|在…之間|It's between the bank and the café.|它在銀行和咖啡館之間。
there is|phr.|/ðeər ɪz/|有（某個東西）|There's a park near my flat.|我的公寓附近有一座公園。|/ðer ɪz/
`,
  frames: [
    { en: 'I live in ___.', zh: '我住在＿。', opts: [['a small flat', '一間小公寓'], ['a house', '一棟房子'], ['the city centre', '市中心']] },
    { en: "There's a ___ near my home.", zh: '我家附近有一間＿。', opts: [['supermarket', '超市'], ['park', '公園'], ['bank', '銀行'], ['café', '咖啡館']] },
    { en: "There isn't a ___.", zh: '沒有＿。', opts: [['lift', '電梯'], ['garden', '花園'], ['car park', '停車場']] },
  ],
  read: {
    title: 'My street',
    text: [
      ['I live in a quiet street.', '我住在一條安靜的街上。'],
      ['There is a park opposite my flat.', '我的公寓對面有一座公園。'],
      ['There are two cafés and a small supermarket.', '有兩間咖啡館和一間小超市。'],
      ['The supermarket is between a café and a bank.', '超市在一間咖啡館和一間銀行中間。'],
      ['My flat has two bedrooms and one bathroom.', '我的公寓有兩間臥室和一間浴室。'],
      ['The station is ten minutes from my home.', '車站離我家十分鐘。'],
      ["There aren't any big shops here.", '這裡沒有大商店。'],
      ['I like my street because it is quiet.', '我喜歡我住的街，因為很安靜。'],
    ],
    qs: [
      { q: '公寓對面有一座公園。', a: true },
      { q: '這條街上有很多大商店。', a: false },
    ],
  },
};
