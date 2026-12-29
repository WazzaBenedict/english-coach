// 主題字包：基本字依主題整理。可以瀏覽，也可以整包加入複習。
// 格式和單元單字相同：單字|詞性|英式音標|中文|例句|例句中文|美式音標（不同時才寫）。例句可以留空。
// 「=單字」表示這個字已經在單元或其他字包教過，這裡只是把它列進這個主題，內容以原本的為準。
export const PACKS = [
  {
    id: 'numbers',
    title: '數字',
    icon: 'hash',
    words: `
zero|num.|/ˈzɪərəʊ/|零|||/ˈzɪroʊ/
one|num.|/wʌn/|一；一個
two|num.|/tuː/|二
three|num.|/θriː/|三
four|num.|/fɔː/|四|||/fɔːr/
five|num.|/faɪv/|五
six|num.|/sɪks/|六
seven|num.|/ˈsevən/|七
eight|num.|/eɪt/|八
nine|num.|/naɪn/|九
ten|num.|/ten/|十
eleven|num.|/ɪˈlevən/|十一
twelve|num.|/twelv/|十二
thirteen|num.|/ˌθɜːˈtiːn/|十三|||/ˌθɜːrˈtiːn/
fourteen|num.|/ˌfɔːˈtiːn/|十四|||/ˌfɔːrˈtiːn/
fifteen|num.|/ˌfɪfˈtiːn/|十五
sixteen|num.|/ˌsɪksˈtiːn/|十六
seventeen|num.|/ˌsevənˈtiːn/|十七
eighteen|num.|/ˌeɪˈtiːn/|十八
nineteen|num.|/ˌnaɪnˈtiːn/|十九
twenty|num.|/ˈtwenti/|二十
thirty|num.|/ˈθɜːti/|三十|||/ˈθɜːrti/
forty|num.|/ˈfɔːti/|四十|||/ˈfɔːrti/
fifty|num.|/ˈfɪfti/|五十
sixty|num.|/ˈsɪksti/|六十
seventy|num.|/ˈsevənti/|七十
eighty|num.|/ˈeɪti/|八十
ninety|num.|/ˈnaɪnti/|九十
=hundred
thousand|num.|/ˈθaʊzənd/|千
million|num.|/ˈmɪljən/|百萬
=first
=second
third|num.|/θɜːd/|第三|||/θɜːrd/
half|n./det.|/hɑːf/|一半|Half a kilo, please.|請給我半公斤。|/hæf/
=quarter
`,
  },
  {
    id: 'time',
    title: '星期、月份與時間',
    icon: 'calendar-days',
    words: `
Monday|n.|/ˈmʌndeɪ/|星期一
Tuesday|n.|/ˈtjuːzdeɪ/|星期二|||/ˈtuːzdeɪ/
Wednesday|n.|/ˈwenzdeɪ/|星期三
Thursday|n.|/ˈθɜːzdeɪ/|星期四|||/ˈθɜːrzdeɪ/
Friday|n.|/ˈfraɪdeɪ/|星期五
=Saturday
=Sunday
January|n.|/ˈdʒænjuəri/|一月|||/ˈdʒænjueri/
February|n.|/ˈfebruəri/|二月|||/ˈfebrueri/
March|n.|/mɑːtʃ/|三月|||/mɑːrtʃ/
April|n.|/ˈeɪprəl/|四月
May|n.|/meɪ/|五月；（小寫 may）可以、可能
June|n.|/dʒuːn/|六月
July|n.|/dʒuˈlaɪ/|七月
August|n.|/ˈɔːɡəst/|八月
September|n.|/sepˈtembə/|九月|||/sepˈtembər/
October|n.|/ɒkˈtəʊbə/|十月|||/ɑːkˈtoʊbər/
November|n.|/nəʊˈvembə/|十一月|||/noʊˈvembər/
December|n.|/dɪˈsembə/|十二月|||/dɪˈsembər/
spring|n.|/sprɪŋ/|春天
=summer
autumn|n.|/ˈɔːtəm/|秋天（英式）
=winter
minute|n.|/ˈmɪnɪt/|分鐘|Wait a minute, please.|請等一下。
=hour
=day
=week
weekday|n.|/ˈwiːkdeɪ/|平日（星期一到星期五）
=weekend
=month
year|n.|/jɪə/|年|I started two years ago.|我兩年前開始的。|/jɪr/
century|n.|/ˈsentʃəri/|世紀
birthday|n.|/ˈbɜːθdeɪ/|生日|Happy birthday!|生日快樂！|/ˈbɜːrθdeɪ/
tonight|adv.|/təˈnaɪt/|今晚
midnight|n.|/ˈmɪdnaɪt/|午夜、半夜十二點
future|n.|/ˈfjuːtʃə/|未來|||/ˈfjuːtʃər/
`,
  },
  {
    id: 'colours',
    title: '顏色',
    icon: 'palette',
    words: `
colour|n.|/ˈkʌlə/|顏色|What colour is it?|它是什麼顏色？|/ˈkʌlər/
red|adj.|/red/|紅色
blue|adj.|/bluː/|藍色
green|adj.|/ɡriːn/|綠色
yellow|adj.|/ˈjeləʊ/|黃色|||/ˈjeloʊ/
orange|adj./n.|/ˈɒrɪndʒ/|橘色；柳橙|||/ˈɔːrɪndʒ/
pink|adj.|/pɪŋk/|粉紅色
purple|adj.|/ˈpɜːpəl/|紫色|||/ˈpɜːrpəl/
brown|adj.|/braʊn/|棕色；（大寫 Brown）姓氏
black|adj.|/blæk/|黑色
white|adj.|/waɪt/|白色
grey|adj.|/ɡreɪ/|灰色
gold|adj./n.|/ɡəʊld/|金色；黃金|||/ɡoʊld/
dark|adj.|/dɑːk/|深色的；暗的|I like dark blue.|我喜歡深藍色。|/dɑːrk/
light|n./adj.|/laɪt/|燈；淺色的；輕的|Turn on the light, please.|請開燈。
`,
  },
  {
    id: 'food',
    title: '食物與飲料',
    icon: 'apple',
    words: `
tea|n.|/tiː/|茶|A cup of tea, please.|請給我一杯茶。
=coffee
=water
milk|n.|/mɪlk/|牛奶
juice|n.|/dʒuːs/|果汁
beer|n.|/bɪə/|啤酒|||/bɪr/
wine|n.|/waɪn/|葡萄酒
bread|n.|/bred/|麵包
rice|n.|/raɪs/|米飯
noodles|n.|/ˈnuːdəlz/|麵
egg|n.|/eɡ/|蛋
meat|n.|/miːt/|肉
beef|n.|/biːf/|牛肉
pork|n.|/pɔːk/|豬肉|||/pɔːrk/
=chicken
fish|n.|/fɪʃ/|魚
vegetable|n.|/ˈvedʒtəbəl/|蔬菜
fruit|n.|/fruːt/|水果
apple|n.|/ˈæpəl/|蘋果
banana|n.|/bəˈnɑːnə/|香蕉|||/bəˈnænə/
cheese|n.|/tʃiːz/|起司
soup|n.|/suːp/|湯
salt|n.|/sɔːlt/|鹽
=sugar
cake|n.|/keɪk/|蛋糕
=sandwich
=salad
=chips
menu|n.|/ˈmenjuː/|菜單|Can I see the menu, please?|可以給我看菜單嗎？
bill|n.|/bɪl/|帳單（英式）|Can I have the bill, please?|可以結帳嗎？
cup|n.|/kʌp/|杯子（有把手的）
glass|n.|/ɡlɑːs/|玻璃杯；玻璃|A glass of water, please.|請給我一杯水。|/ɡlæs/
bottle|n.|/ˈbɒtəl/|瓶子|||/ˈbɑːtəl/
hungry|adj.|/ˈhʌŋɡri/|餓的|I'm hungry.|我餓了。
thirsty|adj.|/ˈθɜːsti/|渴的|||/ˈθɜːrsti/
delicious|adj.|/dɪˈlɪʃəs/|好吃的|This is delicious!|這個好好吃！
`,
  },
  {
    id: 'body',
    title: '身體',
    icon: 'hand',
    words: `
body|n.|/ˈbɒdi/|身體|||/ˈbɑːdi/
head|n.|/hed/|頭
=face
=hair
eye|n.|/aɪ/|眼睛
ear|n.|/ɪə/|耳朵|My left ear is better.|我的左耳比較好。|/ɪr/
hearing aid|n.|/ˈhɪərɪŋ eɪd/|助聽器|I wear a hearing aid.|我戴助聽器。|/ˈhɪrɪŋ eɪd/
nose|n.|/nəʊz/|鼻子|||/noʊz/
mouth|n.|/maʊθ/|嘴巴
tooth|n.|/tuːθ/|牙齒（複數是 teeth）
neck|n.|/nek/|脖子
throat|n.|/θrəʊt/|喉嚨|||/θroʊt/
shoulder|n.|/ˈʃəʊldə/|肩膀|||/ˈʃoʊldər/
arm|n.|/ɑːm/|手臂|||/ɑːrm/
hand|n.|/hænd/|手
finger|n.|/ˈfɪŋɡə/|手指|||/ˈfɪŋɡər/
back|n./adv.|/bæk/|背；回來|My back hurts.|我的背很痛。
stomach|n.|/ˈstʌmək/|胃、肚子
leg|n.|/leɡ/|腿
=knee
foot|n.|/fʊt/|腳（複數是 feet）
heart|n.|/hɑːt/|心臟；心|||/hɑːrt/
sore|adj.|/sɔː/|痛的、痠痛的|My feet are sore.|我的腳很痠。|/sɔːr/
`,
  },
  {
    id: 'clothes',
    title: '衣物',
    icon: 'shirt',
    words: `
clothes|n.|/kləʊðz/|衣服|I need some new clothes.|我需要一些新衣服。|/kloʊðz/
shirt|n.|/ʃɜːt/|襯衫|||/ʃɜːrt/
T-shirt|n.|/ˈtiː ʃɜːt/|T 恤|||/ˈtiː ʃɜːrt/
jumper|n.|/ˈdʒʌmpə/|毛衣（英式）|||/ˈdʒʌmpər/
=jacket
coat|n.|/kəʊt/|外套、大衣|||/koʊt/
trousers|n.|/ˈtraʊzəz/|長褲（英式）|||/ˈtraʊzərz/
jeans|n.|/dʒiːnz/|牛仔褲
skirt|n.|/skɜːt/|裙子|||/skɜːrt/
dress|n.|/dres/|洋裝
shoe|n.|/ʃuː/|鞋子
trainers|n.|/ˈtreɪnəz/|運動鞋（英式）|||/ˈtreɪnərz/
sock|n.|/sɒk/|襪子|||/sɑːk/
hat|n.|/hæt/|帽子
scarf|n.|/skɑːf/|圍巾|||/skɑːrf/
glasses|n.|/ˈɡlɑːsɪz/|眼鏡|I can't find my glasses.|我找不到我的眼鏡。|/ˈɡlæsɪz/
bag|n.|/bæɡ/|包包、袋子
pocket|n.|/ˈpɒkɪt/|口袋|||/ˈpɑːkɪt/
=umbrella
`,
  },
  {
    id: 'home',
    title: '家裡的東西',
    icon: 'bed-double',
    words: `
house|n.|/haʊs/|房子
door|n.|/dɔː/|門|Could you open the door?|可以請你開門嗎？|/dɔːr/
window|n.|/ˈwɪndəʊ/|窗戶|||/ˈwɪndoʊ/
key|n.|/kiː/|鑰匙|I can't find my keys.|我找不到我的鑰匙。
table|n.|/ˈteɪbəl/|桌子
chair|n.|/tʃeə/|椅子|||/tʃer/
bed|n.|/bed/|床
sofa|n.|/ˈsəʊfə/|沙發|||/ˈsoʊfə/
=light
=switch
fridge|n.|/frɪdʒ/|冰箱
=kettle
TV|n.|/ˌtiː ˈviː/|電視
computer|n.|/kəmˈpjuːtə/|電腦|||/kəmˈpjuːtər/
clock|n.|/klɒk/|時鐘|||/klɑːk/
shower|n.|/ˈʃaʊə/|淋浴、蓮蓬頭|I have a shower every morning.|我每天早上沖澡。|/ˈʃaʊər/
bath|n.|/bɑːθ/|浴缸；泡澡|||/bæθ/
toilet|n.|/ˈtɔɪlət/|廁所、馬桶|Where is the toilet, please?|請問廁所在哪裡？
heating|n.|/ˈhiːtɪŋ/|暖氣
plate|n.|/pleɪt/|盤子
knife|n.|/naɪf/|刀子
fork|n.|/fɔːk/|叉子|||/fɔːrk/
spoon|n.|/spuːn/|湯匙
pen|n.|/pen/|筆|Have you got a pen?|你有筆嗎？
paper|n.|/ˈpeɪpə/|紙|||/ˈpeɪpər/
book|n./v.|/bʊk/|書；預訂|I'd like to book a table.|我想訂位。
picture|n.|/ˈpɪktʃə/|圖片、照片|||/ˈpɪktʃər/
`,
  },
  {
    id: 'places',
    title: '城市裡的地方',
    icon: 'signpost',
    words: `
town|n.|/taʊn/|城鎮、市區|I'm going into town.|我要去市區。
park|n./v.|/pɑːk/|公園；停車|Can I park here?|我可以把車停在這裡嗎？|/pɑːrk/
library|n.|/ˈlaɪbrəri/|圖書館|||/ˈlaɪbreri/
post office|n.|/ˈpəʊst ɒfɪs/|郵局|||/ˈpoʊst ɔːfɪs/
chemist's|n.|/ˈkemɪsts/|藥局（英式）|Is there a chemist's near here?|這附近有藥局嗎？
market|n.|/ˈmɑːkɪt/|市場|||/ˈmɑːrkɪt/
gym|n.|/dʒɪm/|健身房
swimming pool|n.|/ˈswɪmɪŋ puːl/|游泳池
temple|n.|/ˈtempəl/|寺廟
church|n.|/tʃɜːtʃ/|教堂|||/tʃɜːrtʃ/
zoo|n.|/zuː/|動物園
factory|n.|/ˈfæktəri/|工廠
bridge|n.|/brɪdʒ/|橋
river|n.|/ˈrɪvə/|河|||/ˈrɪvər/
corner|n.|/ˈkɔːnə/|轉角、角落|It's on the corner.|它在轉角。|/ˈkɔːrnər/
reception|n.|/rɪˈsepʃən/|櫃台、接待處|Please ask at reception.|請到櫃台詢問。
=station
=airport
=hotel
=hospital
=bank
=school
=supermarket
=museum
=cinema
=café
`,
  },
  {
    id: 'transport',
    title: '交通',
    icon: 'bus',
    words: `
bus|n.|/bʌs/|公車|I go to work by bus.|我搭公車上班。
car|n.|/kɑː/|汽車|||/kɑːr/
taxi|n.|/ˈtæksi/|計程車
bike|n.|/baɪk/|腳踏車
=train
underground|n.|/ˈʌndəɡraʊnd/|地鐵（英式）|||/ˈʌndərɡraʊnd/
plane|n.|/pleɪn/|飛機
ship|n.|/ʃɪp/|大船
boat|n.|/bəʊt/|小船|||/boʊt/
seat|n.|/siːt/|座位|Is this seat free?|這個位子有人坐嗎？
traffic|n.|/ˈtræfɪk/|交通、車流|The traffic is bad today.|今天交通很糟。
journey|n.|/ˈdʒɜːni/|旅程、路程|How long is the journey?|路程要多久？|/ˈdʒɜːrni/
queue|n./v.|/kjuː/|隊伍；排隊（英式）|Is this the queue for tickets?|這是買票的隊伍嗎？
petrol|n.|/ˈpetrəl/|汽油（英式）
=ticket
=platform
=driver
=road
=luggage
`,
  },
  {
    id: 'people',
    title: '人與工作',
    icon: 'users',
    words: `
person|n.|/ˈpɜːsən/|人（複數是 people）|||/ˈpɜːrsən/
man|n.|/mæn/|男人（複數是 men）
woman|n.|/ˈwʊmən/|女人（複數是 women）
boy|n.|/bɔɪ/|男孩
girl|n.|/ɡɜːl/|女孩|||/ɡɜːrl/
baby|n.|/ˈbeɪbi/|嬰兒
child|n.|/tʃaɪld/|小孩（複數是 children）
son|n.|/sʌn/|兒子
daughter|n.|/ˈdɔːtə/|女兒|||/ˈdɔːtər/
uncle|n.|/ˈʌŋkəl/|叔叔、伯伯、舅舅
aunt|n.|/ɑːnt/|阿姨、姑姑|||/ænt/
teacher|n.|/ˈtiːtʃə/|老師|||/ˈtiːtʃər/
student|n.|/ˈstjuːdənt/|學生|||/ˈstuːdənt/
nurse|n.|/nɜːs/|護理師|||/nɜːrs/
engineer|n.|/ˌendʒɪˈnɪə/|工程師|||/ˌendʒɪˈnɪr/
waiter|n.|/ˈweɪtə/|服務生|||/ˈweɪtər/
shop assistant|n.|/ˈʃɒp əsɪstənt/|店員（英式）|||/ˈʃɑːp əsɪstənt/
boss|n.|/bɒs/|老闆、上司|||/bɔːs/
customer|n.|/ˈkʌstəmə/|顧客|||/ˈkʌstəmər/
tourist|n.|/ˈtʊərɪst/|觀光客|||/ˈtʊrɪst/
foreigner|n.|/ˈfɒrənə/|外國人|||/ˈfɔːrənər/
=friend
=colleague
=manager
=doctor
=driver
`,
  },
  {
    id: 'feelings',
    title: '感覺與形容',
    icon: 'smile',
    words: `
=happy
sad|adj.|/sæd/|難過的
angry|adj.|/ˈæŋɡri/|生氣的
afraid|adj.|/əˈfreɪd/|害怕的|I'm afraid of dogs.|我怕狗。
worried|adj.|/ˈwʌrid/|擔心的|I'm worried about the exam.|我很擔心考試。|/ˈwɜːrid/
nervous|adj.|/ˈnɜːvəs/|緊張的|||/ˈnɜːrvəs/
excited|adj.|/ɪkˈsaɪtɪd/|興奮的、期待的
surprised|adj.|/səˈpraɪzd/|驚訝的|||/sərˈpraɪzd/
bored|adj.|/bɔːd/|覺得無聊的|I'm bored.|我好無聊。|/bɔːrd/
boring|adj.|/ˈbɔːrɪŋ/|無聊的、乏味的|The film was boring.|那部電影很無聊。
=tired
=hungry
=thirsty
warm|adj.|/wɔːm/|溫暖的|||/wɔːrm/
cool|adj.|/kuːl/|涼的；很酷的
strong|adj.|/strɒŋ/|強壯的；濃的|||/strɔːŋ/
weak|adj.|/wiːk/|虛弱的；弱的
loud|adj.|/laʊd/|大聲的|The music is too loud.|音樂太大聲了。
healthy|adj.|/ˈhelθi/|健康的
famous|adj.|/ˈfeɪməs/|有名的
simple|adj.|/ˈsɪmpəl/|簡單的
useful|adj.|/ˈjuːsfəl/|有用的、實用的
true|adj.|/truː/|真的、正確的
wrong|adj.|/rɒŋ/|錯的、不對的|Sorry, wrong number.|抱歉，打錯電話了。|/rɔːŋ/
`,
  },
  {
    id: 'verbs',
    title: '常用動詞',
    icon: 'footprints',
    words: `
get|v.|/ɡet/|得到；到達；變得|What time do you get home?|你幾點到家？
put|v.|/pʊt/|放|Put your bag here.|把你的包包放這裡。
find|v.|/faɪnd/|找到|I can't find my phone.|我找不到我的手機。
sit|v.|/sɪt/|坐|Can I sit here?|我可以坐這裡嗎？
stand|v.|/stænd/|站|Please stand here.|請站在這裡。
run|v.|/rʌn/|跑|I run every morning.|我每天早上跑步。
sleep|v.|/sliːp/|睡覺|Did you sleep well?|你睡得好嗎？
wash|v.|/wɒʃ/|洗|Wash your hands, please.|請洗手。|/wɑːʃ/
carry|v.|/ˈkæri/|拿、提、搬|Can I carry your bag?|我可以幫你提包包嗎？
move|v.|/muːv/|移動；搬家|Could you move your car?|可以請你移一下車嗎？
stop|v.|/stɒp/|停止、停下來|The bus stops here.|公車停在這裡。|/stɑːp/
cut|v.|/kʌt/|切、剪|Can you cut the bread?|你可以切麵包嗎？
hold|v.|/həʊld/|拿著、握住|Can you hold this for me?|你可以幫我拿一下嗎？|/hoʊld/
lose|v.|/luːz/|弄丟；輸|Don't lose your ticket.|別把票弄丟了。
drive|v.|/draɪv/|開車|Can you drive?|你會開車嗎？
ride|v.|/raɪd/|騎|I ride my bike to work.|我騎腳踏車上班。
sing|v.|/sɪŋ/|唱歌|She sings very well.|她唱得很好。
draw|v.|/drɔː/|畫畫|Can you draw a map for me?|你可以幫我畫一張地圖嗎？
spell|v.|/spel/|拼字|How do you spell that?|那個字怎麼拼？
guess|v.|/ɡes/|猜|Can you guess?|你猜得到嗎？
check|v.|/tʃek/|檢查、確認|Let me check.|我確認一下。
pass|v.|/pɑːs/|通過；經過；遞|I passed the exam.|我通過考試了。|/pæs/
win|v.|/wɪn/|贏|Who won the game?|比賽誰贏了？
break|v.|/breɪk/|打破、弄壞|Be careful. Don't break it.|小心。不要弄壞了。
teach|v.|/tiːtʃ/|教|She teaches English.|她教英文。
begin|v.|/bɪˈɡɪn/|開始|The film begins at eight.|電影八點開始。
cost|v.|/kɒst/|花費、價錢是|How much does it cost?|這個多少錢？|/kɔːst/
sign|v./n.|/saɪn/|簽名；告示牌|Please sign here.|請在這裡簽名。
repair|v.|/rɪˈpeə/|修理|Can you repair my phone?|你可以修我的手機嗎？|/rɪˈper/
`,
  },
];
