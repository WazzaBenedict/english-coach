// 查字用的小字典：課程裡出現、但沒有排進單字卡的字。格式：單字|英式音標|中文|美式音標（不同時才寫）
// 點句子裡的字會先查單元單字和字包，再查這裡。tests/unit/data.test.js 會檢查課文裡的每個字都查得到。
export const GLOSSARY = `
I|/aɪ/|我
me|/miː/|我（受詞）
my|/maɪ/|我的
you|/juː/|你、你們
your|/jɔː/|你的、你們的|/jʊr/
yours|/jɔːz/|你的（東西）|/jʊrz/
yourself|/jɔːˈself/|你自己|/jʊrˈself/
he|/hiː/|他
him|/hɪm/|他（受詞）
his|/hɪz/|他的
she|/ʃiː/|她
her|/hɜː/|她（受詞）；她的|/hɜːr/
it|/ɪt/|它
its|/ɪts/|它的
we|/wiː/|我們
us|/ʌs/|我們（受詞）
our|/ˈaʊə/|我們的|/ˈaʊər/
they|/ðeɪ/|他們
them|/ðem/|他們（受詞）
their|/ðeə/|他們的|/ðer/
this|/ðɪs/|這個
that|/ðæt/|那個；（用來連接句子）
these|/ðiːz/|這些
those|/ðəʊz/|那些|/ðoʊz/
the|/ðə/|這個、那個（指雙方都知道的東西）
a|/ə/|一個
an|/ən/|一個（用在母音開頭的字前面）
and|/ænd/|和、而且
or|/ɔː/|或者|/ɔːr/
but|/bʌt/|但是
so|/səʊ/|所以；這麼|/soʊ/
as|/æz/|像…一樣；當作
than|/ðæn/|比
of|/əv/|…的
to|/tuː/|到、往；（放在動詞原形前面）
in|/ɪn/|在…裡面；在（月份、年）
on|/ɒn/|在…上面；在（星期幾）|/ɑːn/
at|/æt/|在（地點、幾點）
for|/fɔː/|為了、給；（接一段時間）|/fɔːr/
with|/wɪð/|和…一起；用
into|/ˈɪntuː/|進入、到…裡面
up|/ʌp/|往上
down|/daʊn/|往下
out|/aʊt/|出去、在外面
off|/ɒf/|離開；關掉|/ɔːf/
over|/ˈəʊvə/|在…上方；超過|/ˈoʊvər/
under|/ˈʌndə/|在…下面；少於|/ˈʌndər/
behind|/bɪˈhaɪnd/|在…後面
during|/ˈdjʊərɪŋ/|在…期間|/ˈdʊrɪŋ/
past|/pɑːst/|過（幾點幾分）；過去的|/pæst/
away|/əˈweɪ/|離開、不在
forward|/ˈfɔːwəd/|向前|/ˈfɔːrwərd/
be|/biː/|是（am、is、are 的原形）
am|/æm/|是（主詞是 I 的時候用）
is|/ɪz/|是（主詞是 he、she、it 的時候用）
are|/ɑː/|是（主詞是 you、we、they 的時候用）|/ɑːr/
was|/wɒz/|是（am、is 的過去式）|/wʌz/
were|/wɜː/|是（are 的過去式）|/wɜːr/
been|/biːn/|be 的過去分詞：have been|/bɪn/
do|/duː/|做；（用來造問句和否定句）
does|/dʌz/|do 的另一個形式（主詞是 he、she、it 的時候用）
did|/dɪd/|do 的過去式
done|/dʌn/|do 的過去分詞；做完了
has|/hæz/|have 的另一個形式（主詞是 he、she、it 的時候用）
had|/hæd/|have 的過去式
got|/ɡɒt/|get 的過去式；have got 是「有」|/ɡɑːt/
can|/kæn/|會、可以
could|/kʊd/|可以（比較禮貌）；can 的過去式
will|/wɪl/|將會
would|/wʊd/|會、願意（比較禮貌）
shall|/ʃæl/|要不要（用來提議）
not|/nɒt/|不|/nɑːt/
no|/nəʊ/|不、沒有|/noʊ/
yes|/jes/|是、對
I'm|/aɪm/|I am 的縮寫
I've|/aɪv/|I have 的縮寫
I'll|/aɪl/|I will 的縮寫
I'd|/aɪd/|I would 或 I had 的縮寫
you're|/jɔː/|you are 的縮寫|/jʊr/
you've|/juːv/|you have 的縮寫
you'll|/juːl/|you will 的縮寫
he's|/hiːz/|he is 或 he has 的縮寫
he'd|/hiːd/|he would 或 he had 的縮寫
he'll|/hiːl/|he will 的縮寫
she's|/ʃiːz/|she is 或 she has 的縮寫
it's|/ɪts/|it is 或 it has 的縮寫
we're|/wɪə/|we are 的縮寫|/wɪr/
we've|/wiːv/|we have 的縮寫
we'll|/wiːl/|we will 的縮寫
they're|/ðeə/|they are 的縮寫|/ðer/
they've|/ðeɪv/|they have 的縮寫
that's|/ðæts/|that is 的縮寫
what's|/wɒts/|what is 的縮寫|/wʌts/
how's|/haʊz/|how is 的縮寫
there's|/ðeəz/|there is 的縮寫|/ðerz/
where's|/weəz/|where is 的縮寫|/werz/
don't|/dəʊnt/|do not 的縮寫：不|/doʊnt/
doesn't|/ˈdʌzənt/|does not 的縮寫：不
didn't|/ˈdɪdənt/|did not 的縮寫：沒有（過去）
can't|/kɑːnt/|cannot 的縮寫：不會、不能|/kænt/
couldn't|/ˈkʊdənt/|could not 的縮寫：不能（過去）
won't|/wəʊnt/|will not 的縮寫：不會|/woʊnt/
wouldn't|/ˈwʊdənt/|would not 的縮寫
shouldn't|/ˈʃʊdənt/|should not 的縮寫：不應該
isn't|/ˈɪzənt/|is not 的縮寫：不是
aren't|/ɑːnt/|are not 的縮寫：不是|/ɑːrnt/
wasn't|/ˈwɒzənt/|was not 的縮寫：不是（過去）|/ˈwʌzənt/
weren't|/wɜːnt/|were not 的縮寫：不是（過去）|/wɜːrnt/
haven't|/ˈhævənt/|have not 的縮寫：還沒、沒有
hasn't|/ˈhæzənt/|has not 的縮寫：還沒、沒有
please|/pliːz/|請
sorry|/ˈsɒri/|對不起、抱歉|/ˈsɑːri/
thank|/θæŋk/|謝謝
thanks|/θæŋks/|謝謝（口語）
hello|/həˈləʊ/|你好|/həˈloʊ/
hi|/haɪ/|嗨
oh|/əʊ/|喔|/oʊ/
OK|/ˌəʊˈkeɪ/|好、可以|/ˌoʊˈkeɪ/
okay|/ˌəʊˈkeɪ/|好、可以|/ˌoʊˈkeɪ/
wow|/waʊ/|哇
dear|/dɪə/|親愛的（信的開頭）|/dɪr/
excuse|/ɪkˈskjuːz/|原諒。Excuse me 是「不好意思」
what|/wɒt/|什麼|/wʌt/
when|/wen/|什麼時候；當…的時候
how|/haʊ/|怎麼；多麼
very|/ˈveri/|非常
much|/mʌtʃ/|很多（不可數）；非常
many|/ˈmeni/|很多（可數）
more|/mɔː/|更多；更|/mɔːr/
most|/məʊst/|大部分；最|/moʊst/
some|/sʌm/|一些
any|/ˈeni/|任何；一些（用在問句和否定句）
lot|/lɒt/|a lot 是「很多」|/lɑːt/
few|/fjuː/|a few 是「幾個」
little|/ˈlɪtəl/|小的；a little 是「一點點」
bit|/bɪt/|a bit 是「一點點」
less|/les/|比較少
both|/bəʊθ/|兩個都|/boʊθ/
either|/ˈaɪðə/|也（用在否定句）；兩者之一|/ˈiːðər/
neither|/ˈnaɪðə/|兩個都不；也不|/ˈniːðər/
another|/əˈnʌðə/|另一個|/əˈnʌðər/
else|/els/|其他的
only|/ˈəʊnli/|只有|/ˈoʊnli/
even|/ˈiːvən/|甚至、就算
still|/stɪl/|還是、仍然
well|/wel/|好；嗯
rather|/ˈrɑːðə/|相當；rather than 是「而不是」|/ˈræðər/
own|/əʊn/|自己的|/oʊn/
alone|/əˈləʊn/|獨自、一個人|/əˈloʊn/
later|/ˈleɪtə/|稍後、晚一點|/ˈleɪtər/
used|/juːst/|used to 是「以前常常」；也是 use 的過去式 /juːzd/
something|/ˈsʌmθɪŋ/|某個東西、某件事
everything|/ˈevriθɪŋ/|每件事、全部
everyone|/ˈevriwʌn/|每個人
anyone|/ˈeniwʌn/|任何人；有人
somewhere|/ˈsʌmweə/|某個地方|/ˈsʌmwer/
let|/let/|讓
way|/weɪ/|方式；路
end|/end/|結尾、結束
front|/frʌnt/|前面
top|/tɒp/|頂端；最上面的|/tɑːp/
part|/pɑːt/|部分|/pɑːrt/
point|/pɔɪnt/|重點、論點
long|/lɒŋ/|長的；久的|/lɔːŋ/
low|/ləʊ/|低的|/loʊ/
hard|/hɑːd/|困難的；硬的；努力地|/hɑːrd/
quick|/kwɪk/|快的
wide|/waɪd/|寬的；widely 是「普遍地」
thin|/θɪn/|瘦的；薄的
sharp|/ʃɑːp/|鋒利的；急遽的。sharply 是「急遽地」|/ʃɑːrp/
dry|/draɪ/|乾的；弄乾
fresh|/freʃ/|新鮮的
fair|/feə/|公平的、合理的|/fer/
keen|/kiːn/|熱衷的、很想的
polite|/pəˈlaɪt/|有禮貌的
careful|/ˈkeəfəl/|小心的、仔細的|/ˈkerfəl/
ideal|/aɪˈdiːəl/|理想的
normal|/ˈnɔːməl/|正常的|/ˈnɔːrməl/
main|/meɪn/|主要的
major|/ˈmeɪdʒə/|主要的、重大的|/ˈmeɪdʒər/
medium|/ˈmiːdiəm/|中等的；中號
limited|/ˈlɪmɪtɪd/|有限的
positive|/ˈpɒzətɪv/|正面的、好的|/ˈpɑːzətɪv/
negative|/ˈneɡətɪv/|負面的
foreign|/ˈfɒrən/|外國的|/ˈfɔːrən/
public|/ˈpʌblɪk/|公共的、大眾的
social|/ˈsəʊʃəl/|社交的；社會的|/ˈsoʊʃəl/
global|/ˈɡləʊbəl/|全球的|/ˈɡloʊbəl/
primary|/ˈpraɪməri/|主要的。primary school 是「小學」|/ˈpraɪmeri/
secondary|/ˈsekəndri/|次要的。secondary school 是「中學」|/ˈsekənderi/
memorable|/ˈmemərəbəl/|難忘的
interested|/ˈɪntrəstɪd/|有興趣的
favourite|/ˈfeɪvərɪt/|最喜歡的
sunny|/ˈsʌni/|晴朗的、出太陽的
tiring|/ˈtaɪərɪŋ/|累人的
upward|/ˈʌpwəd/|向上的|/ˈʌpwərd/
aloud|/əˈlaʊd/|出聲地。read aloud 是「朗讀」
online|/ˌɒnˈlaɪn/|在網路上|/ˌɑːnˈlaɪn/
indoors|/ˌɪnˈdɔːz/|在室內|/ˌɪnˈdɔːrz/
afterwards|/ˈɑːftəwədz/|之後|/ˈæftərwərdz/
mind|/maɪnd/|介意；頭腦
fall|/fɔːl/|掉下來、跌倒
fill|/fɪl/|裝滿；填
mix|/mɪks/|混合
rush|/rʌʃ/|趕、匆忙
smoke|/sməʊk/|抽菸；煙|/smoʊk/
type|/taɪp/|打字；種類
care|/keə/|照顧；在乎。Take care 是「保重」|/ker/
cause|/kɔːz/|造成；原因
seem|/siːm/|似乎、看起來
rise|/raɪz/|上升
set|/set/|設定；一組
sort|/sɔːt/|種類；整理|/sɔːrt/
protect|/prəˈtekt/|保護
communicate|/kəˈmjuːnɪkeɪt/|溝通
disagree|/ˌdɪsəˈɡriː/|不同意
outweigh|/ˌaʊtˈweɪ/|比…更重要、勝過
waste|/weɪst/|浪費；廢棄物
born|/bɔːn/|出生|/bɔːrn/
news|/njuːz/|新聞、消息|/nuːz/
video|/ˈvɪdiəʊ/|影片|/ˈvɪdioʊ/
class|/klɑːs/|課；班級|/klæs/
music|/ˈmjuːzɪk/|音樂
song|/sɒŋ/|歌|/sɔːŋ/
game|/ɡeɪm/|遊戲、比賽
football|/ˈfʊtbɔːl/|足球
form|/fɔːm/|表格|/fɔːrm/
transport|/ˈtrænspɔːt/|交通運輸|/ˈtrænspɔːrt/
age|/eɪdʒ/|年齡。for ages 是「很久」
case|/keɪs/|情況；箱子。in case 是「以防萬一」
example|/ɪɡˈzɑːmpəl/|例子|/ɪɡˈzæmpəl/
noise|/nɔɪz/|噪音、聲音
voice|/vɔɪs/|嗓音、說話的聲音
speaker|/ˈspiːkə/|說話的人；喇叭|/ˈspiːkər/
pool|/puːl/|游泳池
wood|/wʊd/|木頭
plastic|/ˈplæstɪk/|塑膠
air|/eə/|空氣|/er/
sun|/sʌn/|太陽
snow|/snəʊ/|雪；下雪|/snoʊ/
grass|/ɡrɑːs/|草|/ɡræs/
dog|/dɒɡ/|狗|/dɔːɡ/
sheep|/ʃiːp/|綿羊
barbecue|/ˈbɑːbɪkjuː/|烤肉|/ˈbɑːrbɪkjuː/
bubble|/ˈbʌbəl/|泡泡。bubble tea 是「珍珠奶茶」
cream|/kriːm/|乳霜；鮮奶油
sushi|/ˈsuːʃi/|壽司
recipe|/ˈresəpi/|食譜
tin|/tɪn/|罐頭（英式）
kilo|/ˈkiːləʊ/|公斤|/ˈkiːloʊ/
cash|/kæʃ/|現金
gift|/ɡɪft/|禮物
stamp|/stæmp/|郵票
scissors|/ˈsɪzəz/|剪刀|/ˈsɪzərz/
belt|/belt/|皮帶。seat belt 是「安全帶」
aid|/eɪd/|輔助器材；幫助
radio|/ˈreɪdiəʊ/|收音機|/ˈreɪdioʊ/
telephone|/ˈtelɪfəʊn/|電話|/ˈtelɪfoʊn/
website|/ˈwebsaɪt/|網站
chip|/tʃɪp/|晶片；薯條
data|/ˈdeɪtə/|資料、數據
chart|/tʃɑːt/|圖表|/tʃɑːrt/
graph|/ɡrɑːf/|曲線圖、圖表|/ɡræf/
law|/lɔː/|法律
goal|/ɡəʊl/|目標|/ɡoʊl/
skill|/skɪl/|技能
risk|/rɪsk/|風險
sale|/seɪl/|銷售；特賣
service|/ˈsɜːvɪs/|服務|/ˈsɜːrvɪs/
team|/tiːm/|團隊、隊伍
member|/ˈmembə/|成員、會員|/ˈmembər/
visitor|/ˈvɪzɪtə/|訪客、遊客|/ˈvɪzɪtər/
architect|/ˈɑːkɪtekt/|建築師|/ˈɑːrkɪtekt/
assistant|/əˈsɪstənt/|助理；店員
receptionist|/rɪˈsepʃənɪst/|櫃台人員
area|/ˈeəriə/|地區|/ˈeriə/
world|/wɜːld/|世界|/wɜːrld/
south|/saʊθ/|南方
east|/iːst/|東方
hometown|/ˈhəʊmtaʊn/|家鄉|/ˈhoʊmtaʊn/
hostel|/ˈhɒstəl/|青年旅館|/ˈhɑːstəl/
lunchtime|/ˈlʌntʃtaɪm/|午餐時間
topic|/ˈtɒpɪk/|主題、話題|/ˈtɑːpɪk/
vocabulary|/vəˈkæbjələri/|字彙|/vəˈkæbjəleri/
conversation|/ˌkɒnvəˈseɪʃən/|對話|/ˌkɑːnvərˈseɪʃən/
decision|/dɪˈsɪʒən/|決定
action|/ˈækʃən/|行動
solution|/səˈluːʃən/|解決方法
development|/dɪˈveləpmənt/|發展
pollution|/pəˈluːʃən/|污染
energy|/ˈenədʒi/|能源；精力|/ˈenərdʒi/
exercise|/ˈeksəsaɪz/|運動；練習|/ˈeksərsaɪz/
lifestyle|/ˈlaɪfstaɪl/|生活方式
media|/ˈmiːdiə/|媒體
military|/ˈmɪlətri/|軍隊；軍事的|/ˈmɪləteri/
disability|/ˌdɪsəˈbɪləti/|身心障礙
photography|/fəˈtɒɡrəfi/|攝影|/fəˈtɑːɡrəfi/
extent|/ɪkˈstent/|程度。to what extent 是「到什麼程度」
advance|/ədˈvɑːns/|in advance 是「事先」|/ədˈvæns/
thirtieth|/ˈθɜːtiəθ/|第三十|/ˈθɜːrtiəθ/
nineteenth|/ˌnaɪnˈtiːnθ/|第十九
thirty-one|/ˌθɜːti ˈwʌn/|三十一|/ˌθɜːrti ˈwʌn/
twenty-four|/ˌtwenti ˈfɔː/|二十四|/ˌtwenti ˈfɔːr/
five-minute|/ˌfaɪv ˈmɪnɪt/|五分鐘的
four-day|/ˌfɔː ˈdeɪ/|四天的|/ˌfɔːr ˈdeɪ/
bat|/bæt/|球棒；蝙蝠
pat|/pæt/|輕拍
cab|/kæb/|計程車
cap|/kæp/|鴨舌帽
den|/den/|小房間；獸穴
dime|/daɪm/|美國的十分錢硬幣
fan|/fæn/|電風扇；粉絲
fin|/fɪn/|魚鰭
van|/væn/|廂型車
sink|/sɪŋk/|水槽；下沉
sip|/sɪp/|小口喝
Taiwan|/ˌtaɪˈwɑːn/|台灣
Taipei|/ˌtaɪˈpeɪ/|台北
Taiwanese|/ˌtaɪwəˈniːz/|台灣的；台灣人；台語
Chinese|/ˌtʃaɪˈniːz/|中文；中國的
Mandarin|/ˈmændərɪn/|華語、國語
Japan|/dʒəˈpæn/|日本
Tokyo|/ˈtəʊkiəʊ/|東京|/ˈtoʊkioʊ/
Kyoto|/kiˈəʊtəʊ/|京都|/kiˈoʊtoʊ/
Korea|/kəˈrɪə/|韓國|/kəˈriːə/
Asia|/ˈeɪʒə/|亞洲
Europe|/ˈjʊərəp/|歐洲|/ˈjʊrəp/
England|/ˈɪŋɡlənd/|英格蘭、英國
London|/ˈlʌndən/|倫敦
Oxford|/ˈɒksfəd/|牛津|/ˈɑːksfərd/
Manchester|/ˈmæntʃɪstə/|曼徹斯特|/ˈmæntʃestər/
Italy|/ˈɪtəli/|義大利
Canada|/ˈkænədə/|加拿大
Mr|/ˈmɪstə/|先生（放在姓的前面）|/ˈmɪstər/
Alex|/ˈælɪks/|（人名）
Anna|/ˈænə/|（女子名）
David|/ˈdeɪvɪd/|（男子名）
Emma|/ˈemə/|（女子名）
Sarah|/ˈseərə/|（女子名）|/ˈserə/
Sue|/suː/|（女子名）
Tom|/tɒm/|（男子名）|/tɑːm/
Chen|/tʃen/|陳（姓）
Lin|/lɪn/|林（姓）
practice|/ˈpræktɪs/|練習（名詞。動詞在英式拼字寫成 practise）
`;
