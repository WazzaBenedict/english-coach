// 單元 32：向外國朋友介紹台灣
export default {
  n: 32,
  id: 'd32',
  level: 'B1',
  icon: 'landmark',
  title: '向外國朋友介紹台灣',
  tip: "介紹東西和地方時常用被動：It was built…、It's made from…、It's known for…。重點是「東西怎麼了」，不必說是誰做的。is 和 was 常唸得很輕，聽後面的過去分詞來判斷。",
  cando: '我可以向外國朋友介紹台灣的建築、飲料和特產，說出它們是什麼時候蓋的、用什麼做的。',
  grammar: 'g25',
  lines: [
    ['A', 'Wow, this building is huge! When was it built?', '哇，這棟建築好巨大！它是什麼時候蓋的？'],
    ['B', 'About twenty years ago. It was designed by a local architect.', '大約二十年前。它是本地的建築師設計的。'],
    ['A', 'Amazing. And what is this drink? Everyone is holding one.', '好厲害。那這個飲料是什麼？大家手上都拿著一杯。'],
    ['B', "It's bubble tea. It was invented in Taiwan.", '這是珍珠奶茶。它是在台灣發明的。'],
    ['A', 'Really? What is it made from?', '真的嗎？它是用什麼做的？'],
    ['B', "It's made from tea, milk and sugar.", '是用茶、牛奶和糖做的。'],
    ['A', 'Is the tea grown here?', '茶是這裡種的嗎？'],
    ['B', 'Yes, a lot of tea is grown in the mountains.', '對，很多茶都種在山上。'],
    ['A', "I'd like to try some. Where is it sold?", '我想喝喝看。哪裡有賣？'],
    ['B', "It's sold everywhere! Come on, I'll show you.", '到處都有賣！走吧，我帶你去。'],
  ],
  gist: { q: '珍珠奶茶是在哪裡發明的？', opts: ['英國', '日本', '台灣'], a: 2 },
  words: `
huge|adj.|/hjuːdʒ/|巨大的|The airport is huge.|這座機場非常大。
build|v.|/bɪld/|建造|They are building a new station.|他們正在蓋新的車站。
design|v.|/dɪˈzaɪn/|設計|Who designed this building?|這棟建築是誰設計的？
local|adj.|/ˈləʊkəl/|本地的、當地的|I like to try local food.|我喜歡嘗試當地的食物。|/ˈloʊkəl/
invent|v.|/ɪnˈvent/|發明|Who invented the telephone?|電話是誰發明的？
made from|phr.|/ˈmeɪd frəm/|用…做成的（材料已經變了樣）|Paper is made from wood.|紙是用木頭做成的。
sugar|n.|/ˈʃʊɡə/|糖|No sugar for me, thanks.|我不加糖，謝謝。|/ˈʃʊɡər/
grow|v.|/ɡrəʊ/|種植；生長|We grow vegetables in the garden.|我們在院子裡種菜。|/ɡroʊ/
sell|v.|/sel/|賣|Do you sell stamps?|你們有賣郵票嗎？
everywhere|adv.|/ˈevriweə/|到處|I looked everywhere for my keys.|我到處找我的鑰匙。|/ˈevriwer/
island|n.|/ˈaɪlənd/|島嶼|Taiwan is a beautiful island.|台灣是一座美麗的島嶼。
known for|phr.|/ˈnəʊn fə/|以…聞名|Taiwan is known for its food.|台灣以美食聞名。|/ˈnoʊn fər/
`,
  frames: [
    { en: 'It was built ___.', zh: '它是＿蓋的。', opts: [['about twenty years ago', '大約二十年前'], ['in the nineteenth century', '十九世紀'], ['last year', '去年']] },
    { en: "It's made from ___.", zh: '它是用＿做的。', opts: [['tea, milk and sugar', '茶、牛奶和糖'], ['rice', '米'], ['fresh fruit', '新鮮水果']] },
    { en: 'Taiwan is known for its ___.', zh: '台灣以＿聞名。', opts: [['night markets', '夜市'], ['mountains', '高山'], ['friendly people', '友善的人']] },
    { en: '___ is grown in the south.', zh: '南部有種＿。', opts: [['Rice', '稻米'], ['Tea', '茶'], ['A lot of fruit', '很多水果']] },
  ],
  read: {
    title: 'About Taiwan',
    text: [
      ['Taiwan is an island in East Asia.', '台灣是東亞的一座島嶼。'],
      ['It is known for its mountains, its night markets and its friendly people.', '它以高山、夜市和友善的人聞名。'],
      ['Mandarin Chinese is spoken by most people, and Taiwanese is also widely used.', '大部分的人說華語，台語也很普遍。'],
      ["Many of the world's computer chips are made here.", '世界上很多電腦晶片是在這裡製造的。'],
      ['A lot of fruit is grown in the south.', '南部種了很多水果。'],
      ['Every year, the island is visited by millions of tourists.', '每年有數百萬名觀光客造訪這座島。'],
    ],
    qs: [
      { q: '台灣以高山和夜市聞名。', a: true },
      { q: '短文說水果主要種在北部。', a: false },
      { q: '每年有很多觀光客來台灣。', a: true },
    ],
  },
};
