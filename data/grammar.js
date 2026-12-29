// 文法課：重點、例句、四題測驗
export const GRAMMAR = [
  {
    id: 'g1',
    title: 'be 動詞（am / is / are）',
    points: [
      'I 用 am，he / she / it 和單數名詞用 is，you / we / they 和複數名詞用 are。',
      "否定句在 be 動詞後面加 not：is not（isn't）、are not（aren't）。",
      '疑問句把 be 動詞搬到最前面：Are you busy?',
    ],
    examples: [['I am a student.', '我是學生。'], ['She is not at home.', '她不在家。'], ['Are they your friends?', '他們是你的朋友嗎？']],
    quiz: [
      { q: 'My brother ___ a doctor.', opts: ['am', 'is', 'are'], a: 1, why: 'My brother 是單數第三人稱，用 is。' },
      { q: 'We ___ from Taiwan.', opts: ['am', 'is', 'are'], a: 2, why: 'We 用 are。' },
      { q: '___ you tired?', opts: ['Am', 'Is', 'Are'], a: 2, why: 'you 用 are，疑問句移到句首。' },
      { q: 'I ___ not hungry.', opts: ['am', 'is', 'are'], a: 0, why: 'I 用 am。' },
    ],
  },
  {
    id: 'g2',
    title: '現在簡單式',
    points: [
      '用來說習慣、事實和經常發生的事。',
      '主詞是 he / she / it 時，動詞要加 s 或 es：He works. She watches TV.',
      "否定用 don't / doesn't 加原形動詞，疑問用 Do / Does 開頭。",
      '字尾的 s 是高頻音，很可能聽不到。聽不到時看主詞就能判斷。',
    ],
    examples: [['I work every day.', '我每天工作。'], ["She doesn't drink coffee.", '她不喝咖啡。'], ['Does he live here?', '他住這裡嗎？']],
    quiz: [
      { q: 'She ___ English every day.', opts: ['study', 'studies', 'studying'], a: 1, why: '主詞 she，動詞加 es（y 改 ies）。' },
      { q: 'They ___ like fish.', opts: ["don't", "doesn't", "isn't"], a: 0, why: "They 的否定用 don't。" },
      { q: '___ your father work here?', opts: ['Do', 'Does', 'Is'], a: 1, why: 'your father 是第三人稱單數，用 Does。' },
      { q: "He doesn't ___ meat.", opts: ['eat', 'eats', 'eating'], a: 0, why: "doesn't 後面用原形動詞。" },
    ],
  },
  {
    id: 'g3',
    title: '現在進行式',
    points: [
      '用來說現在正在做的事：be 動詞加動詞 ing。',
      'I am eating. / She is working. / They are waiting.',
      '也可以說已經安排好的未來：I am meeting him tomorrow.',
    ],
    examples: [['I am learning English now.', '我現在正在學英文。'], ['What are you doing?', '你正在做什麼？'], ['It is raining.', '正在下雨。']],
    quiz: [
      { q: 'Look! The baby ___.', opts: ['sleeps', 'is sleeping', 'sleep'], a: 1, why: '此刻正在發生，用進行式。' },
      { q: 'What ___ you doing now?', opts: ['do', 'is', 'are'], a: 2, why: 'you 搭配 are。' },
      { q: 'I ___ dinner right now.', opts: ['am cooking', 'cook', 'cooks'], a: 0, why: 'right now 表示正在進行。' },
      {
        q: 'She usually ___ tea, but today she is drinking coffee.',
        opts: ['drinks', 'is drinking', 'drink'],
        a: 0,
        why: 'usually 表示習慣，用現在簡單式。',
      },
    ],
  },
  {
    id: 'g4',
    title: '過去簡單式',
    points: [
      '用來說過去已經結束的事。規則動詞加 ed：work → worked。',
      '常見不規則動詞要背：go → went、eat → ate、see → saw、have → had、buy → bought。',
      "否定用 didn't 加原形，疑問用 Did 開頭。be 動詞的過去式是 was / were。",
      '字尾的 ed 常常很輕。聽不到時，靠 yesterday、last week 這類時間詞判斷。',
    ],
    examples: [
      ['I went to Japan last year.', '我去年去了日本。'],
      ["She didn't call me.", '她沒有打給我。'],
      ['Did you eat breakfast?', '你吃早餐了嗎？'],
    ],
    quiz: [
      { q: 'I ___ a film yesterday.', opts: ['watch', 'watched', 'watching'], a: 1, why: 'yesterday 是過去時間。' },
      { q: 'We ___ to the park last Sunday.', opts: ['go', 'goed', 'went'], a: 2, why: 'go 的過去式是 went。' },
      { q: 'Did you ___ him?', opts: ['see', 'saw', 'seen'], a: 0, why: 'Did 後面用原形動詞。' },
      { q: 'They ___ at home last night.', opts: ['was', 'were', 'are'], a: 1, why: 'They 的過去式 be 動詞是 were。' },
    ],
  },
  {
    id: 'g5',
    title: '未來式（will / be going to）',
    points: [
      'will 加原形動詞：當下的決定、預測、承諾。I will help you.',
      'be going to 加原形動詞：已經計畫好的事。I am going to visit my parents.',
      "否定：will not（won't）。",
    ],
    examples: [
      ['I will call you later.', '我晚點打給你。'],
      ['We are going to travel next month.', '我們下個月要去旅行。'],
      ["It won't rain tomorrow.", '明天不會下雨。'],
    ],
    quiz: [
      { q: 'I ___ you tomorrow.', opts: ['call', 'will call', 'called'], a: 1, why: 'tomorrow 是未來時間。' },
      { q: 'She is going to ___ a new car.', opts: ['buy', 'buys', 'buying'], a: 0, why: 'be going to 後面用原形動詞。' },
      { q: "Don't worry. I ___ help you.", opts: ['am', 'will', 'did'], a: 1, why: '當下的承諾用 will。' },
      { q: 'They ___ come to the party. They are busy.', opts: ['will', "won't", "aren't"], a: 1, why: '他們很忙，所以不會來。' },
    ],
  },
  {
    id: 'g6',
    title: '助動詞 can / could / would',
    points: [
      'can 表示能力或許可：I can swim. Can I sit here?',
      'Could you …? 和 Would you …? 是禮貌的請求，溝通時非常好用。',
      "I would like …（I'd like …）是 I want 的禮貌說法。",
      '助動詞後面一律接原形動詞。',
    ],
    examples: [
      ['Could you speak slowly?', '你可以說慢一點嗎？'],
      ["I'd like a coffee, please.", '我想要一杯咖啡，麻煩你。'],
      ["I can't hear you.", '我聽不到你說的。'],
    ],
    quiz: [
      { q: '___ you write it down, please?', opts: ['Could', 'Are', 'Do'], a: 0, why: '禮貌請求用 Could you。' },
      { q: 'She can ___ three languages.', opts: ['speaks', 'speak', 'speaking'], a: 1, why: '助動詞後面用原形。' },
      { q: 'I ___ like some water.', opts: ['will', 'would', 'can'], a: 1, why: 'would like 表示想要。' },
      { q: 'Sorry, I ___ come tomorrow. I have to work.', opts: ['can', "can't", 'could'], a: 1, why: '要工作所以不能來。' },
    ],
  },
  {
    id: 'g7',
    title: '疑問詞（what / where / when / why / how）',
    points: [
      'what 什麼、where 哪裡、when 何時、who 誰、why 為什麼、how 如何。',
      '句型：疑問詞 + 助動詞或 be 動詞 + 主詞 + 動詞。Where do you live?',
      'How much 問價錢和不可數的量，How many 問可數的數量，How long 問多久。',
      '聽不清楚對方的問題時，先抓住第一個字（疑問詞），就知道對方要問什麼類型的資訊。',
    ],
    examples: [['Where do you work?', '你在哪裡工作？'], ['How much is this?', '這個多少錢？'], ['Why are you learning English?', '你為什麼學英文？']],
    quiz: [
      { q: "___ is the station? — It's next to the bank.", opts: ['When', 'Where', 'Who'], a: 1, why: '回答是地點，用 Where。' },
      { q: '___ do you get up? — At seven.', opts: ['What time', 'Where', 'How'], a: 0, why: '回答是時間。' },
      {
        q: '___ brothers do you have?',
        opts: ['How much', 'How many', 'How long'],
        a: 1,
        why: 'brothers 可數，用 How many。',
      },
      { q: '___ are you late? — Because of the traffic.', opts: ['Why', 'What', 'When'], a: 0, why: '回答是原因，用 Why。' },
    ],
  },
  {
    id: 'g8',
    title: '介系詞（in / on / at）',
    points: [
      '時間：at 用在時刻（at 7:00），on 用在日期和星期（on Monday），in 用在月份、年份、一段時間（in May、in 2026、in the morning）。',
      '地點：at 表示一個點（at the station），on 表示在表面上（on the table），in 表示在裡面（in the room、in Taiwan）。',
    ],
    examples: [['The class starts at nine.', '課九點開始。'], ['I was born in May.', '我在五月出生。'], ['See you on Friday.', '星期五見。']],
    quiz: [
      { q: "I get up ___ six o'clock.", opts: ['in', 'on', 'at'], a: 2, why: '時刻用 at。' },
      { q: 'My birthday is ___ July.', opts: ['in', 'on', 'at'], a: 0, why: '月份用 in。' },
      { q: 'We have a meeting ___ Monday.', opts: ['in', 'on', 'at'], a: 1, why: '星期用 on。' },
      { q: 'She lives ___ Canada.', opts: ['in', 'on', 'at'], a: 0, why: '國家用 in。' },
    ],
  },
  {
    id: 'g9',
    title: '比較級與最高級',
    points: [
      '短的形容詞加 er / est：tall → taller → the tallest。',
      '長的形容詞用 more / the most：expensive → more expensive → the most expensive。',
      '不規則：good → better → the best，bad → worse → the worst。',
      '比較級後面用 than。',
    ],
    examples: [
      ['This one is cheaper than that one.', '這個比那個便宜。'],
      ['English is more useful than I thought.', '英文比我想的更有用。'],
      ['It is the best restaurant in town.', '這是鎮上最好的餐廳。'],
    ],
    quiz: [
      { q: 'My room is ___ than yours.', opts: ['small', 'smaller', 'smallest'], a: 1, why: 'than 前面用比較級。' },
      { q: 'This is the ___ film I have ever seen.', opts: ['good', 'better', 'best'], a: 2, why: 'the 後面用最高級。' },
      {
        q: 'A taxi is ___ than a bus.',
        opts: ['expensiver', 'more expensive', 'most expensive'],
        a: 1,
        why: '長形容詞用 more。',
      },
      { q: 'Today is ___ than yesterday.', opts: ['hot', 'hotter', 'hottest'], a: 1, why: 'hot 重複字尾加 er。' },
    ],
  },
  {
    id: 'g10',
    title: '現在完成式',
    points: [
      '句型：have / has 加過去分詞。用來說經驗、從過去持續到現在的事、剛完成的事。',
      '經驗：I have been to Japan. 持續：I have lived here for five years.',
      '有明確的過去時間（yesterday、last year）時用過去簡單式，不用完成式。',
      'for 加一段時間，since 加起點。',
    ],
    examples: [
      ['I have studied English for three months.', '我學英文三個月了。'],
      ['Have you ever been to Canada?', '你去過加拿大嗎？'],
      ['She has already finished.', '她已經完成了。'],
    ],
    quiz: [
      { q: 'I ___ never ___ sushi.', opts: ['have / eaten', 'did / eat', 'am / eating'], a: 0, why: '說經驗用現在完成式。' },
      { q: 'She has lived here ___ 2020.', opts: ['for', 'since', 'in'], a: 1, why: '2020 是起點，用 since。' },
      { q: 'I ___ him yesterday.', opts: ['have seen', 'saw', 'see'], a: 1, why: '有明確過去時間 yesterday，用過去簡單式。' },
      { q: '___ you ever been to Europe?', opts: ['Did', 'Have', 'Are'], a: 1, why: 'ever 加 been，用 Have。' },
    ],
  },
  {
    id: 'g11',
    title: '所有格與 have got',
    points: [
      '「誰的」用 my / your / his / her / our / their 加名詞：my sister、her job。',
      "人名或名詞後面加 's 也表示「誰的」：my sister's children（我姊姊的孩子）。",
      "英國人常用 have got 說「有」：I've got a brother. 第三人稱用 has got：She's got two children.",
      "'s 有三種意思：所有格（Tom's car）、is（She's a nurse）、has（She's got a car）。這個音很輕，用前後的字判斷。",
    ],
    examples: [
      ["I've got one sister.", '我有一個姊姊。'],
      ["This is my mother's phone.", '這是我媽媽的手機。'],
      ['Have you got any children?', '你有小孩嗎？'],
    ],
    quiz: [
      { q: 'She ___ got two brothers.', opts: ['have', 'has', 'is'], a: 1, why: '主詞是 she，用 has got。' },
      { q: 'This is my ___ car.', opts: ['father', "father's", 'fathers'], a: 1, why: "「爸爸的」要加 's。" },
      { q: '___ you got a pen?', opts: ['Have', 'Do', 'Are'], a: 0, why: 'have got 的問句把 have 放到句首。' },
      { q: 'They live with ___ parents.', opts: ['they', 'them', 'their'], a: 2, why: '名詞前面用所有格 their。' },
    ],
  },
  {
    id: 'g12',
    title: '頻率副詞與時間的說法',
    points: [
      '頻率由高到低：always（總是）、usually（通常）、often（常常）、sometimes（有時）、never（從不）。',
      '頻率副詞放在一般動詞前面、be 動詞後面：I usually get up at six. She is always late.',
      '時間：half past six（6:30）、quarter past three（3:15）、quarter to nine（8:45）、ten to eight（7:50）。',
      '聽時間時先抓 past（過了）或 to（差幾分），再抓數字。聽不清楚就說：Sorry, what time?',
    ],
    examples: [
      ['I usually get up at half past six.', '我通常六點半起床。'],
      ['He never drinks coffee.', '他從不喝咖啡。'],
      ['The train leaves at quarter to nine.', '火車八點四十五分開。'],
    ],
    quiz: [
      {
        q: 'I ___ go to bed before midnight.',
        opts: ['always', 'am always', 'always am'],
        a: 0,
        why: '頻率副詞放在一般動詞 go 前面。',
      },
      { q: 'She ___ late.', opts: ['never is', 'is never', 'never'], a: 1, why: '頻率副詞放在 be 動詞後面。' },
      { q: 'quarter past three 是幾點？', opts: ['2:45', '3:15', '3:30'], a: 1, why: 'quarter 是十五分，past 是過了。' },
      { q: 'ten to eight 是幾點？', opts: ['7:50', '8:10', '10:08'], a: 0, why: 'to 是「差幾分到」，差十分八點就是 7:50。' },
    ],
  },
  {
    id: 'g13',
    title: 'there is / there are 與 how much / how many',
    points: [
      "說「有」某個東西存在：單數用 there is（there's），複數用 there are。",
      "否定：there isn't a… / there aren't any…。問句：Is there a…? / Are there any…?",
      '可以數的東西問數量用 How many：How many rooms are there?',
      '問價錢或不可數的東西用 How much：How much is it? How much water do you need?',
    ],
    examples: [
      ["There's a bank near the station.", '車站附近有一間銀行。'],
      ["There aren't any shops here.", '這裡沒有商店。'],
      ['How much is a ticket?', '一張票多少錢？'],
    ],
    quiz: [
      { q: 'There ___ two bedrooms.', opts: ['is', 'are', 'have'], a: 1, why: 'two bedrooms 是複數，用 are。' },
      { q: '___ there a lift?', opts: ['Is', 'Are', 'Has'], a: 0, why: 'a lift 是單數，問句用 Is there。' },
      { q: 'How ___ people are there?', opts: ['much', 'many', 'long'], a: 1, why: 'people 可以數，用 many。' },
      { q: 'How ___ is this coat?', opts: ['much', 'many', 'old'], a: 0, why: '問價錢用 How much。' },
    ],
  },
  {
    id: 'g14',
    title: '建議、提議與必須',
    points: [
      "給建議：You should…（你應該…）、Why don't you…?（你何不…）。",
      "主動幫忙：Shall I…?（要我…嗎？）。一起做某事：Shall we…? / Why don't we…?",
      "必須做：have to。不必做：don't have to。第三人稱用 has to / doesn't have to。",
      'should 和 have to 後面都接原形動詞：You should rest. I have to go.',
    ],
    examples: [
      ['You should turn on the captions.', '你應該打開字幕。'],
      ['Shall I write it down?', '要我寫下來嗎？'],
      ["I don't have to work tomorrow.", '我明天不用上班。'],
    ],
    quiz: [
      { q: 'You ___ see a doctor.', opts: ['should', 'should to', 'shoulds'], a: 0, why: 'should 後面直接接原形動詞。' },
      { q: "Why don't you ___ a video call?", opts: ['using', 'use', 'to use'], a: 1, why: "Why don't you 後面接原形動詞。" },
      { q: 'She ___ to get up early.', opts: ['have', 'has', 'is'], a: 1, why: '主詞是 she，用 has to。' },
      { q: '___ I open the window?', opts: ['Shall', 'Do', 'Am'], a: 0, why: '主動提議幫忙用 Shall I…?' },
    ],
  },
  {
    id: 'g15',
    title: '連接詞與說故事的順序',
    points: [
      'and（而且）、but（但是）、because（因為）、so（所以）把兩個短句接成一句。',
      '說一連串的事：First…（首先）、Then…（然後）、After that…（之後）、Finally…（最後）。',
      "過去式的問句和否定句用 did / didn't，後面的動詞回到原形：Did you go? I didn't go.",
      '常用的不規則過去式：go → went、take → took、buy → bought、fly → flew、have → had、see → saw。',
    ],
    examples: [
      ["It was hot, but it didn't rain.", '很熱，但是沒有下雨。'],
      ['First we visited Tokyo. Then we took a train.', '我們先去了東京。然後搭火車。'],
      ['I stayed at home because I was tired.', '我待在家，因為我很累。'],
    ],
    quiz: [
      { q: 'I was tired, ___ I went to bed early.', opts: ['but', 'so', 'because'], a: 1, why: '「所以」用 so。' },
      { q: 'Did you ___ to Japan?', opts: ['went', 'go', 'going'], a: 1, why: 'did 後面的動詞用原形。' },
      { q: 'We ___ some presents yesterday.', opts: ['buy', 'buyed', 'bought'], a: 2, why: 'buy 的過去式是 bought。' },
      { q: "I like tea, ___ I don't like coffee.", opts: ['but', 'so', 'because'], a: 0, why: '前後意思相反，用 but。' },
    ],
  },
];
