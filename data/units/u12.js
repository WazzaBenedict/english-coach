// 單元 12：表達意見
export default {
  n: 12,
  id: 'd12',
  level: 'A1',
  icon: 'message-circle',
  title: '表達意見',
  tip: 'IELTS 口說暖身。學會「意見、理由、例子」三步驟。',
  cando: '我可以說出自己的意見，並給一個理由和一個例子。',
  grammar: 'g17',
  lines: [
    ['A', 'Do you think it is better to live in a city or in the countryside?', '你覺得住在城市還是鄉下比較好？'],
    ['B', 'In my opinion, living in a city is better.', '依我看，住在城市比較好。'],
    ['A', 'Why do you think so?', '為什麼你這樣想？'],
    ['B', 'Because there are more jobs and public transport is convenient.', '因為工作機會比較多，大眾運輸也方便。'],
    ['A', 'But cities are noisy and crowded.', '但是城市又吵又擠。'],
    ['B', "That's true. However, I think the advantages are greater.", '確實如此。不過我認為優點比較多。'],
    ['B', 'For example, I can see a doctor easily when I am sick.', '例如，我生病時可以很容易看到醫生。'],
    ['A', "That's a good point.", '說得有道理。'],
  ],
  gist: { q: 'B 覺得住在哪裡比較好？', opts: ['城市', '鄉下', '都一樣'], a: 0 },
  words: `
think|v.|/θɪŋk/|想、認為|I think it is good.|我覺得這很好。
live|v.|/lɪv/|居住|I live in Taiwan.|我住在台灣。
countryside|n.|/ˈkʌntrisaɪd/|鄉下|I like the countryside.|我喜歡鄉下。
opinion|n.|/əˈpɪnjən/|意見|In my opinion, it is a good idea.|依我看，這是好主意。
prefer|v.|/prɪˈfɜː/|比較喜歡|I prefer tea to coffee.|比起咖啡我更喜歡茶。|/prɪˈfɜːr/
because|conj.|/bɪˈkɒz/|因為|I am late because of the rain.|我因為下雨遲到了。|/bɪˈkɔːz/
job|n.|/dʒɒb/|工作、職業|What is your job?|你的工作是什麼？|/dʒɑːb/
convenient|adj.|/kənˈviːniənt/|方便的|The underground is convenient.|地鐵很方便。
crowded|adj.|/ˈkraʊdɪd/|擁擠的|The train is crowded.|火車很擠。
however|adv.|/haʊˈevə/|不過、然而|However, I prefer the city.|不過，我比較喜歡城市。|/haʊˈevər/
advantage|n.|/ədˈvɑːntɪdʒ/|優點|One advantage is the low cost.|一個優點是成本低。|/ədˈvæntɪdʒ/
for example|phr.|/fər ɪɡˈzɑːmpəl/|例如|For example, I can see a doctor easily.|例如，我可以很容易看到醫生。|/fər ɪɡˈzæmpəl/
easily|adv.|/ˈiːzəli/|容易地|I can find it easily.|我可以輕鬆找到它。
public transport|n.|/ˌpʌblɪk ˈtrænspɔːt/|大眾運輸|Public transport is convenient.|大眾運輸很方便。|/ˌpʌblɪk ˈtrænspɔːrt/
expensive|adj.|/ɪkˈspensɪv/|貴的|It is too expensive.|太貴了。
`,
  frames: [
    { en: 'In my opinion, ___ is better.', zh: '依我看，＿比較好。', opts: [['living in a city', '住在城市'], ['working from home', '在家工作'], ['learning with a friend', '和朋友一起學']] },
    { en: 'Because ___.', zh: '因為＿。', opts: [['there are more jobs', '工作機會比較多'], ['it is convenient', '很方便'], ['it saves time', '省時間']] },
    { en: 'However, ___.', zh: '不過，＿。', opts: [['I think the advantages are greater', '我認為優點比較多'], ['it is expensive', '它很貴'], ['some people disagree', '有些人不同意']] },
  ],
  read: {
    title: 'City or countryside?',
    text: [
      ['Some people like living in the countryside.', '有些人喜歡住在鄉下。'],
      ['It is quiet and the air is clean.', '那裡很安靜，空氣也乾淨。'],
      ['However, I prefer the city.', '不過，我比較喜歡城市。'],
      ['There are more jobs, and public transport is convenient.', '工作機會比較多，大眾運輸也方便。'],
      ['For example, I can see a doctor easily.', '例如，我可以很容易看到醫生。'],
    ],
    qs: [
      { q: '作者比較喜歡鄉下。', a: false },
      { q: '作者覺得城市的大眾運輸方便。', a: true },
    ],
  },
};
