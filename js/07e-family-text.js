// V0.20.8 • Chữ cho family208: cột mốc gia đình theo thời gian, chạy bằng khung hội thoại của npc206.
// Các mạch được gộp vào npc206text.threads. Cùng định dạng: [lời bạn vi, en, lời đáp vi, en, hiệu ứng, lượt tiếp?].
// Hiệu ứng thêm: allow £/tháng gửi người nhắn (until: tới tuổi), heal sức khỏe người được nhắc (x), kid năng khiếu của con (x).
// Biến thêm: {kid} tên con, {age} tuổi sắp tròn, {spouse} người bạn đời của anh chị em, {n} số năm cưới.
const family208text={
 threads:{
  retire:{who:'parent',label:'Quà cho bố mẹ',steps:[{
   vi:['{Ta} chính thức nghỉ hưu rồi đấy. Bao năm đi làm, giờ được ở nhà trồng rau, chờ xem {mi} đá bóng.','Hôm nay là ngày làm việc cuối cùng của {ta}. Cơ quan tặng hoa, {ta} vui lắm.'],
   opts:[
    ['Con gửi bố mẹ ít tiền tiêu hằng tháng',null,'{Ta} có lương hưu rồi, nhưng {mi} có lòng thì {ta} nhận. Cảm ơn {mi}.',null,{b:6,t:3,j:4,allow:300}],
    ['Con tặng bố mẹ một chuyến du lịch',null,'Đi chơi xa thì {ta} thích lắm! Để {ta} rủ cả nhà.',null,{b:7,j:6,cost:2500}],
    ['Chúc mừng {ta}, giờ nghỉ ngơi thôi',null,'Ừ, nghỉ ngơi nhưng vẫn xem đủ trận của {mi}.',null,{b:2}]]}]},
  sick:{who:'remind',label:'Viện phí cho gia đình',steps:[{
   vi:['{Who} phải nhập viện rồi. Bác sĩ nói cần theo dõi thêm mấy ngày. {Mi} có về được không?','Sức khỏe {who} dạo này yếu lắm, hôm qua phải đi cấp cứu. Đừng lo quá, nhưng {mi} gọi về nhé.'],
   opts:[
    ['Về ngay, {toi} xin nghỉ tập',null,'Cả nhà chờ {mi}. {Who} thấy {mi} chắc khỏe lên nhiều.',null,{b:6,tb:10,j:2,coach:-4,cost:750,heal:15}],
    ['Chuyển {who} sang bệnh viện tốt nhất, {toi} lo chi phí',null,'Bác sĩ ở đây giỏi lắm. Cảm ơn {mi}.',null,{b:4,tb:6,cost:2500,heal:35}],
    ['{Toi} đang thi đấu, tối {toi} gọi video',null,'Ừ... nhớ gọi nhé, {who} mong lắm.',null,{b:-1,tb:-2,j:-4,p:3}]]}]},
  uniYes:{who:'sister',label:'Học phí cho em',steps:[{
   vi:['Anh ơi em đỗ đại học rồi!!! 🎉 Đúng nguyện vọng 1 luôn.'],
   again:['Anh ơi lần này em đỗ rồi!!! 🎉 Cảm ơn anh đã tin em.'],
   opts:[
    ['Anh lo học phí bốn năm cho em',null,'Thật ạ? Em sẽ học thật giỏi, không phụ lòng anh!',null,{b:8,t:4,j:5,allow:200,until:22}],
    ['Anh tặng em cái laptop mới',null,'Anh là nhất! Em dùng nó học suốt bốn năm luôn 😍',null,{b:6,j:4,cost:900}],
    ['Chúc mừng em gái!',null,'Hì, cảm ơn anh 🥰',null,{b:3,j:2}]]}]},
  uniNo:{who:'sister',steps:[{
   vi:['Em trượt nguyện vọng 1 rồi anh ạ 😢 Em buồn quá.'],
   opts:[
    ['Không sao, năm sau thi lại, anh lo phí ôn thi',null,'Em cảm ơn anh. Năm sau em nhất định đỗ!',null,{b:7,t:4,cost:400,mem:'retry'}],
    ['Học trường khác cũng tốt mà, anh tin em',null,'Vâng, em sẽ cố gắng ở trường mới.',null,{b:4,t:2}],
    ['Lần sau cố hơn nhé',null,'Vâng...',null,{b:-2}]]}]},
  grad:{who:'sister',steps:[{
   vi:['Tuần sau {ta} tốt nghiệp rồi! {Mi} có về dự lễ được không?'],
   opts:[
    ['Về dự, mua cả bó hoa to nhất',null,'Có {mi} ở đó là vui nhất rồi! 🎓',null,{b:8,j:5,cost:600,coach:-2}],
    ['Không về được, gửi quà mừng nhé',null,'Cảm ơn {mi}! Quà đẹp lắm.',null,{b:3,cost:200}],
    ['Chúc mừng nhé!',null,'Hì, cảm ơn {mi}.',null,{b:1}]]}]},
  sibWed:{who:'sister',label:'Mừng cưới',steps:[{
   vi:['{Ta} với {spouse} chuẩn bị cưới rồi! Tháng sau tổ chức ở quê, {mi} nhất định phải về đấy.'],
   opts:[
    ['Về dự và mừng một phong bì thật dày',null,'Cảm ơn {mi}! Cả họ tự hào về {mi} lắm.',null,{b:10,t:4,j:6,cost:3000,coach:-2}],
    ['Về dự cùng cả nhà',null,'Có {mi} là đủ vui rồi!',null,{b:7,j:4,cost:600,coach:-2}],
    ['Mùa giải bận quá, {toi} gửi quà nhé',null,'Ừ... tiếc thật, nhưng {ta} hiểu.',null,{b:-2,j:-2,cost:300}]]}]},
  visit:{who:'parent',label:'Vé máy bay cho bố mẹ',steps:[{
   vi:['Bố mẹ muốn sang {town} thăm {mi} một chuyến. {Mi} thấy sao?'],
   opts:[
    ['Con mua vé, bố mẹ sang ở cả tuần nhé',null,'Thế thì {ta} chuẩn bị ít đồ quê mang sang cho {mi}!',null,{b:8,t:4,j:8,m:4,tb:8,cost:2000}],
    ['Nghỉ hè con về thăm nhà nhé',null,'Ừ, thế cũng được. {Ta} chờ.',null,{b:1}],
    ['Bên này con bận lắm',null,'Ừ... thôi để dịp khác.',null,{b:-3,tb:-3,j:-2}]]}]},
  firstWord:{who:'partner',steps:[{
   vi:['Anh ơi! {kid} vừa gọi "bố" đấy 😭 Em quay video rồi, anh xem đi!'],
   opts:[
    ['Xem đi xem lại mười lần rồi ❤️',null,'Con giống anh lắm. Tối về bế con nhé.',null,{b:4,j:8,m:3}],
    ['Mai anh về sớm chơi với con',null,'Hai mẹ con chờ anh ❤️',null,{b:3,tb:5,j:6}]]}]},
  school:{who:'partner',label:'Đồ dùng học tập',steps:[{
   vi:['Mai {kid} vào lớp 1 rồi. Anh có đưa con đến trường được không?'],
   opts:[
    ['Anh xin nghỉ buổi tập sáng để đưa con đi',null,'Con vui lắm, cứ khoe với cô giáo bố là cầu thủ 😄',null,{b:5,tb:8,j:6,coach:-2}],
    ['Anh mua cặp sách và đồ dùng mới cho con',null,'Con thích cái cặp lắm!',null,{b:3,tb:4,cost:150}],
    ['Em đưa con đi nhé, anh có buổi tập',null,'Ừ, em đưa con đi.',null,{b:-1,tb:-3}]]}]},
  babyBday:{who:'partner',label:'Sinh nhật con',steps:[{
   vi:['Mai là sinh nhật {kid} tròn {age} tuổi đấy. Mình tổ chức thế nào anh?'],
   opts:[
    ['Làm tiệc thật to, mời cả họ',null,'Con chắc thích lắm!',null,{b:4,tb:6,j:6,cost:500}],
    ['Cả nhà mình ăn bánh kem thôi',null,'Ấm cúng là được rồi ❤️',null,{b:3,tb:4,j:4,cost:50}],
    ['Anh có trận, gọi video chúc con nhé',null,'Ừ... con sẽ hỏi bố đâu đấy.',null,{b:-1,tb:-2}]]}]},
  kidBday:{who:'child',label:'Sinh nhật con',steps:[{
   vi:['Bố ơi mai sinh nhật con đó! Con tròn {age} tuổi rồi 🎂 Bố nhớ không?'],
   opts:[
    ['Bố nhớ chứ! Bố mua quà to rồi 🎁',null,'Yeee! Bố là nhất!',null,{b:7,j:5,cost:300}],
    ['Bố về sớm thổi nến cùng con',null,'Con chờ bố nhé!',null,{b:5,j:4,cost:50}],
    ['Bố bận thi đấu, bố gọi video nhé',null,'Dạ... 😢',null,{b:-3,j:-2}]]}]},
  kidMatch:{who:'child',label:'Vé xem bố đá',steps:[{
   vi:['Bố ơi cuối tuần con đến sân xem bố đá được không? Bố ghi bàn tặng con nhé!','Bạn ở lớp không tin con là con của bố 😤 Bố ký tặng áo cho con mang đến lớp nhé!'],
   opts:[
    ['Bố đặt vé cho cả nhà, ghi bàn tặng con luôn',null,'Yeee! Con sẽ hô to nhất sân!',null,{b:6,j:5,m:4,cost:120}],
    ['Bố ký áo tặng con và cả lớp',null,'Cả lớp mê bố luôn! 😎',null,{b:5,j:3,cost:80,fans:200}],
    ['Lần sau nhé con',null,'Dạ...',null,{b:-2}]]}]},
  trial:{who:'child',steps:[{
   vi:['Bố ơi học viện {club} gọi con đi thử việc tuần sau! Con hồi hộp quá 😆'],
   opts:[
    ['Bố sẽ tập thêm với con mỗi tối',null,'Con sẽ cố hết sức!',null,{b:6,j:4,kid:6}],
    ['Cứ đá thoải mái như ở nhà con nhé',null,'Dạ, con không run nữa!',null,{b:4,j:2,kid:2}]]}]},
  anniv:{who:'partner',label:'Kỷ niệm ngày cưới',steps:[{
   vi:['Mai là kỷ niệm {n} năm ngày cưới của mình đấy. Anh nhớ không? 😊'],
   again:['Mai là kỷ niệm {n} năm ngày cưới. Năm ngoái anh quên rồi đấy, năm nay thì sao? 😤'],
   opts:[
    ['Anh đặt bàn ở nhà hàng đẹp nhất thành phố rồi',null,'Anh lúc nào cũng làm em bất ngờ ❤️',null,{b:7,t:4,j:6,cost:400,mem:'dinner'}],
    ['Cả nhà mình đi du lịch cuối tuần nhé',null,'Tuyệt quá! Em chuẩn bị đồ ngay.',null,{b:8,t:4,j:8,cost:2500,mem:'trip'}],
    ['Ơ... anh quên mất',null,'Năm nào anh cũng thế 😤',null,{b:-6,t:-4,j:-4,mem:'forgot'}]]}]}
 },
 spouses:{m:['Hoàng Nam','Đức Minh','Quang Huy','Tuấn Kiệt'],f:['Thanh Hương','Phương Anh','Bảo Ngọc','Khánh Linh']},
 nephews:['Bông','Bin','Su','Mít','Na']
}
Object.assign(npc206text.threads,family208text.threads)
