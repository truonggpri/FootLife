// V0.20.6 • Chữ cho npc206: mạch hội thoại đời thường của NPC.
// Mỗi mạch: who (người nhắn), steps (các lượt). Mỗi lượt có lời nhắn theo ngôn ngữ (mảng biến thể) và tối đa 3 lựa chọn.
// Lựa chọn: [lời bạn vi, lời bạn en | null, lời đáp vi, lời đáp en | null, hiệu ứng, lượt tiếp theo?]
// Hiệu ứng: b gắn bó, t tin tưởng, j hạnh phúc, m tinh thần, p áp lực, a niềm tin người đại diện, g cả nhóm chat,
//   tb gắn bó với người được nhắc tới (x), cost £ (nhân theo mức sống), rep uy tín, fans, coach, mem: điều NPC nhớ.
// Biến: {ta} {Ta} {mi} {Mi} {nick} {name} {who} (người được nhắc) {club} {town} {home} {n} {buyer} {budget} {pos} {fine} {mate}.
const npc206text={
 threads:{
  tet:{who:'parent',steps:[{
   vi:['Còn {n} ngày nữa là Tết rồi. Năm nay {mi} có về ăn Tết với cả nhà không?','Nhà mình gói bánh chưng rồi đấy. Tết này {mi} về được không?'],
   again:['Năm ngoái {mi} không về, năm nay {ta} để phần bánh chưng riêng cho {mi} rồi. {Mi} về được không?'],
   opts:[
    ['Con sẽ cố về, dù chỉ một ngày',null,'Thật hả? {Ta} báo cả nhà luôn! Nhớ mặc ấm nhé.',null,{b:6,t:4,j:6,p:3,mem:'yes'}],
    ['Con phải thi đấu, giao thừa con gọi video nhé',null,'Ừ, công việc quan trọng. Giao thừa nhớ gọi, cả nhà chờ.',null,{b:2,j:1,mem:'call'},1],
    ['Năm nay con bận lắm',null,'Ừ... thôi {mi} giữ sức khỏe.',null,{b:-4,t:-2,j:-3,mem:'no'}]]},
   {vi:['Giao thừa rồi! Cả nhà đang quây quần, {mi} gọi chưa?'],opts:[
    ['Gọi ngay, con gửi thêm tiền lì xì cho cả nhà',null,'Năm mới {mi} khỏe, đá hay nhé! Cả nhà thương {mi}.',null,{b:6,j:6,cost:400}],
    ['Con gọi rồi đây, chúc cả nhà năm mới an khang',null,'Chúc {mi} một năm thật nhiều bàn thắng!',null,{b:4,j:4}]]}]},
  bday:{who:'remind',steps:[{
   vi:['Mai là sinh nhật {who} đó, {mi} nhớ chưa?','Sắp sinh nhật {who} rồi. {Mi} định tặng gì không?'],
   again:['Mai sinh nhật {who} đó. Năm ngoái {mi} quên rồi, năm nay đừng quên nha 😤'],
   opts:[
    ['Gửi quà và hoa về nhà',null,'Chắc chắn {who} sẽ vui lắm!',null,{b:2,tb:7,j:3,cost:300,mem:'gift'}],
    ['Mai con gọi chúc mừng',null,'Ừ, nhớ gọi sớm nhé.',null,{b:1,tb:3,mem:'call'}],
    ['Suýt nữa thì quên mất',null,'Biết ngay mà 😅',null,{tb:-2,mem:'forgot'}]]}]},
  mateBday:{who:'group',steps:[{
   vi:['{mate}: Hôm nay sinh nhật mình đó anh em 🎂','Hôm nay sinh nhật {mate} 🎂 Tối nay ai góp tiền bánh?'],
   en:['{mate}: It is my birthday today lads 🎂','It is {mate}’s birthday today 🎂 Who is chipping in for the cake?'],
   opts:[
    ['Mình bao bánh kem cả đội!','Cake is on me tonight!','Huyền thoại! 🎉','Legend! 🎉',{g:3,j:2,cost:80}],
    ['Chúc mừng sinh nhật {mate}!','Happy birthday {mate}!','Cảm ơn nhé 🙌','Cheers mate 🙌',{g:1}],
    ['🎂🎈','🎂🎈','😂','😂',{}]]}]},
  welcome:{who:'mate',steps:[{
   vi:['Chào {nick}, mình là {name}. Cần tìm nhà, quán ăn hay chỗ cắt tóc ở {town} cứ hỏi mình nhé.'],
   en:['Hey {nick}, {name} here. If you need a flat, a decent restaurant or a barber in {town}, just ask.'],
   opts:[
    ['Cảm ơn! Tối nay chỉ mình chỗ ăn ngon nhé','Thanks! Show me a good place to eat tonight?','Ok, 7 giờ mình qua đón. Cậu ăn cay được không?','Sure, I will pick you up at seven. Can you handle spicy food?',{b:5,t:3},1],
    ['Cảm ơn nhé, mình ổn','Thanks, I am all good','Ok, có gì cứ nhắn.','No worries, give me a shout anytime.',{b:1}]]},
   {vi:['Ăn xong rồi đi dạo một vòng trung tâm nhé?'],en:['Fancy a walk around the centre after dinner?'],opts:[
    ['Ok, lần sau mình dẫn cậu ăn đồ Việt','Deal. Next time I take you for Vietnamese food','Chốt! Mình chưa ăn đồ Việt bao giờ 😄','Deal! Never tried Vietnamese food 😄',{b:5,j:3,m:4}],
    ['Thôi, mai còn tập sớm','I will pass, early session tomorrow','Chuẩn chuyên nghiệp 😂','Proper professional 😂',{b:1}]]}]},
  homesick:{who:'parent',steps:[{
   vi:['Bên đó trời lạnh không {mi}? Ăn uống quen chưa?','{Ta} xem dự báo thời tiết ở {town} mà lo. {Mi} có đủ áo ấm không?'],
   opts:[
    ['Con quen rồi, đồng đội tốt lắm',null,'Thế thì {ta} yên tâm rồi.',null,{b:2,j:2}],
    ['Con hơi nhớ nhà',null,'{Ta} cũng nhớ {mi}. Để {ta} gửi sang ít đồ khô với gói gia vị phở nhé.',null,{b:5,j:2,p:-4},1],
    ['Con đang bận, nói sau nhé',null,'Ừ, {mi} làm việc đi.',null,{b:-3}]]},
   {vi:['Thùng đồ gửi rồi đấy. Có cả mứt gừng {mi} thích.'],opts:[
    ['Con cảm ơn, nấu bát phở cho đỡ nhớ',null,'Nấu xong chụp ảnh {ta} xem nhé!',null,{b:4,j:5,m:5}],
    ['Lần sau {ta} đừng tốn tiền gửi nhé',null,'Có đáng là bao. Con ăn đủ là được.',null,{b:2}]]}]},
  hometown:{who:'parent',steps:[{
   vi:['Quán phở đầu ngõ treo ảnh {mi} to lắm, ai đi qua cũng chỉ trỏ.','Hội bạn cấp 3 của {mi} rủ nhau ra quán xem {mi} đá đấy.','Sân bóng hồi bé {mi} hay đá sắp được làm lại cỏ nhân tạo.','Bà ngoại xem {mi} trên tivi mà khóc mãi.'],
   opts:[
    ['Gửi lời cảm ơn mọi người giúp con',null,'Ừ, cả xóm tự hào về {mi} lắm.',null,{b:3,j:2}],
    ['Con gửi tiền ủng hộ sân bóng ở quê',null,'Mọi người cảm ơn {mi} nhiều lắm!',null,{b:4,j:3,rep:3,cost:1500}],
    ['Haha, vui quá',null,'😄',null,{b:1}]]}]},
  exam:{who:'sister',steps:[{
   vi:['Tháng sau em thi đại học rồi, lo quá anh ơi 😭'],
   opts:[
    ['Em làm được mà, anh tin em',null,'Hì, có anh động viên em đỡ lo hẳn.',null,{b:4,t:3,mem:'cheer'}],
    ['Anh gửi tiền em đi học thêm',null,'Anh là nhất! Em sẽ cố gắng.',null,{b:6,j:2,cost:600,mem:'paid'}],
    ['Thi trượt thì đi đá bóng như anh 😂',null,'Anh này! 😤 Nhưng mà cười được một chút rồi.',null,{b:1,j:1}]]}]},
  wedding:{who:'former',steps:[{
   vi:['Mình cưới vào cuối tháng. Cậu về dự được không?','Tin vui này: mình sắp cưới! Cậu nhất định phải có mặt đấy.'],
   en:['I am getting married at the end of the month. Any chance you can make it?','Big news: I am getting married! You have to be there.'],
   opts:[
    ['Chắc chắn rồi, mình sẽ có mặt','Of course, I will be there','Tuyệt quá! Chỗ của cậu ở bàn đầu đấy.','Brilliant! You are on the top table.',{b:7,j:5,cost:500}],
    ['Mình vướng lịch đấu, gửi quà mừng nhé','I have games that week, sending a gift','Hiểu mà, cảm ơn cậu nhiều!','Totally understand, thank you!',{b:3,cost:300}],
    ['Xin lỗi, chắc mình không đi được','Sorry, I cannot make it','Ừ, không sao.','Ah, no worries.',{b:-3}]]}]},
  xmas:{who:'mate',steps:[{
   vi:['Giáng sinh này cậu không về nhà phải không? Sang nhà mình ăn tối với gia đình mình đi.'],
   en:['You are not flying home for Christmas, right? Come to ours for dinner with my family.'],
   opts:[
    ['Có chứ, mình mang quà cho bọn trẻ','I would love to, I will bring presents for the kids','Bọn trẻ sẽ phấn khích lắm!','The kids will go mad!',{b:7,j:6,m:6,cost:120}],
    ['Cảm ơn, mình có hẹn rồi','Thanks, I already have plans','Ok, Giáng sinh vui vẻ nhé!','No problem, happy Christmas!',{b:1}]]}]},
  market:{who:'agent',steps:[{
   vi:['{buyer} còn {budget} để chi và đang thiếu {pos}. Tên {mi} có trong danh sách của họ.','{buyer} còn {budget} để chi. Họ vừa hỏi {ta} về thời hạn hợp đồng của {mi}.'],
   en:['{buyer} have {budget} left to spend and need a {posEn}. Your name is on their list.','{buyer} have {budget} left to spend. They just asked me how long your contract runs.'],
   opts:[
    ['Theo dõi giúp em nhé','Keep an eye on it for me','Được, {ta} sẽ giữ liên lạc với họ.','Will do, I will keep talking to them.',{a:4}],
    ['Em chỉ muốn tập trung ở {club}','I just want to focus on {club}','Hiểu rồi. Cứ đá tốt, phần còn lại để {ta}.','Understood. Keep performing, I will handle the rest.',{a:-1,coach:2,p:-3}],
    ['Dùng tin này để đòi tăng lương','Use it to push for a better contract','Khôn đấy. Nhưng đừng để lộ ra ngoài.','Smart. Just keep it quiet.',{a:2,p:3}]]}]},
  banter:{who:'group',steps:[{
   vi:['{mate}: Ai đến muộn sáng nay? Quỹ phạt đã lên {fine} rồi đấy 😂','{mate}: Giải FIFA phòng thay đồ tối nay, ai dám đấu với tôi?','{mate}: Bếp CLB hôm nay có món mới, dở thật sự 😩','{mate}: Mẫu áo mùa sau lộ rồi kìa, anh em thấy sao?','{mate}: Ai lấy nhầm giày của tôi trả lại đi, size 44 😤'],
   en:['{mate}: Who was late this morning? The fines pot is up to {fine} 😂','{mate}: Dressing room FIFA tournament tonight. Who wants it?','{mate}: New dish in the canteen today. Shocking 😩','{mate}: Next season’s kit has leaked. Thoughts lads?','{mate}: Whoever took my boots, bring them back. Size 10 😤'],
   opts:[
    ['Tham gia cho vui','Get involved','😂😂😂','😂😂😂',{g:1,j:2}],
    ['Cà khịa lại một câu','Fire back a joke','Chuẩn bài, không cãi được 😂','No comeback for that one 😂',{g:2,j:2,p:-2}],
    ['Tắt thông báo nhóm','Mute the chat','…','…',{}]]}]},
  // V0.20.7: tin tài chính của CLB đang khoác áo.
  takeover:{who:'group',steps:[{
   vi:['{mate}: Đọc tin chưa anh em? {club} đổi chủ rồi, nghe nói hè này sắm cả loạt tân binh 👀'],
   en:['{mate}: Seen the news lads? New owners at {club}. Word is they are splashing out this summer 👀'],
   opts:[
    ['Tốt, cạnh tranh cho đá chính càng gắt','Good. Fight for places just got tougher','Vậy thì tập cho đàng hoàng 😤','Better start training properly then 😤',{g:1,m:2,p:2}],
    ['Miễn lương về đúng hạn là được 😂','As long as wages land on time 😂','Chuẩn 😂','Fair 😂',{g:2,j:1}]]}]},
  austerity:{who:'group',steps:[{
   vi:['{mate}: Chủ sở hữu rút vốn rồi. Ban lãnh đạo bảo hè này phải bán trước khi mua 😬'],
   en:['{mate}: The owners are pulling their money out. Board says we sell before we buy this summer 😬'],
   opts:[
    ['Mình ở lại, cùng nhau vượt qua','I am staying. We get through this together','Đó mới là đồng đội 💪','That is what a teammate says 💪',{g:3,m:2,j:1}],
    ['Để xem người đại diện nói gì đã','Let me hear what my agent says first','Ừ, ai cũng có lựa chọn riêng.','Fair, everyone has to think about themselves.',{g:-1,p:-1}]]}]},
  debt:{who:'group',steps:[{
   vi:['{mate}: CLB đang nợ {fine2}. Nghe nói ai có giá tốt cũng có thể bị bán đấy 😟'],
   en:['{mate}: Club is {fine2} in debt. Rumour is anyone with a good price tag could be sold 😟'],
   opts:[
    ['Chỉ cần đá tốt, chuyện đó để ban lãnh đạo lo','Just play well. Leave that to the board','Đúng, tập trung vào sân cỏ 💪','Right, focus on the pitch 💪',{g:2,m:2}],
    ['Có khi đến lúc mình phải đi','Maybe it is time for me to move on','Đừng nói thế chứ 😢','Do not say that 😢',{g:-2,p:-2}]]}]},
  partner:{who:'partner',steps:[{
   vi:['Hôm nay em nấu món mới, tối về ăn thử nhé?','Em vừa xem lại bàn thắng của anh mười lần rồi 😍','Cuối tuần này mình đi xem phim không anh?','Anh có mệt không? Tối nay em xoa bóp vai cho.'],
   opts:[
    ['Anh về ngay đây',null,'Em chờ anh ❤️',null,{b:4,t:2,j:4,m:3}],
    ['❤️',null,'❤️',null,{b:2}],
    ['Tối nay anh tập muộn, mai nhé',null,'Ừ… mai nhé.',null,{b:-1}]]}]}
 },
 // Ngày Tết âm lịch (năm dương lịch → tháng-ngày).
 tet:{2028:'01-26',2029:'02-13',2030:'02-03',2031:'01-23',2032:'02-11',2033:'01-31',2034:'02-19',2035:'02-08',2036:'01-28',2037:'02-15',2038:'02-04',2039:'01-24',2040:'02-12',2041:'02-01',2042:'01-22',2043:'02-10',2044:'01-30',2045:'02-17',2046:'02-06',2047:'01-26',2048:'02-14',2049:'02-02',2050:'01-23'},
 posEn:['striker','midfielder','defender','goalkeeper']
}
