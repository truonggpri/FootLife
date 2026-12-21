// Mỗi nhóm dùng hết một lượt mẫu trước khi quay lại. Lưu chỉ số độc lập với bảng tin.
const signingLines={
 farewell:'Cảm ơn {p} vì những ngày tháng cùng {old}! Chúc bạn thành công tại {club}.|Tạm biệt {p}! Từ hôm nay, bạn sẽ khoác áo {club}. Hẹn gặp lại trên sân cỏ.|{old} xác nhận {p} gia nhập {club}. Cảm ơn bạn vì từng phút cống hiến cho đội bóng.|Một lần là người của {old}, mãi là một phần của đội bóng. Chúc {p} may mắn ở {club}!|Gửi {p}, cảm ơn bạn đã cùng chúng tôi đi qua những ngày thắng lẫn thua. Chúc bạn thật nhiều niềm vui ở {club}!|Hành trình của {p} tại {old} khép lại. Hãy cùng gửi lời chúc đến bạn ấy trước khi lên đường tới {club}!',
 hello:'Chào mừng {p} đến với {club} từ {old}!|✍️ Đã ký! {p} chính thức rời {old} để khoác áo {club}.|Khán đài {club} ơi, cùng chào đón {p}, tân binh đến từ {old}!|Từ {old} đến {club}, hành trình mới của {p} bắt đầu hôm nay.|{club} đã hoàn tất thủ tục chiêu mộ {p} từ {old}. Hẹn gặp các bạn trong ngày ra mắt!|Áo đấu đã sẵn sàng. Cái tên mới trong phòng thay đồ là {p}, đến từ {old}!',
 lend:'{p} sẽ khoác áo {club} theo dạng cho mượn {terms}. Hẹn ngày trở lại!|{old} đồng ý cho {club} mượn {p} {terms}. Chúc bạn có thật nhiều phút thi đấu!|Tạm xa nhau nhé, {p}! Điểm đến theo hợp đồng cho mượn là {club}, {terms}.|Thêm cơ hội ra sân cho {p}. Hai đội đã thống nhất để {club} mượn bạn ấy {terms}.',
 borrow:'Chào mừng {p} đến từ {old} theo dạng cho mượn {terms}!|{club} đã mượn thành công {p} từ {old} {terms}.|Một gương mặt mới trên sân tập! {p} gia nhập đội theo hợp đồng mượn từ {old} {terms}.|Cảm ơn {old} đã đồng ý cho chúng tôi mượn {p} {terms}. Cùng chào đón bạn ấy nhé!',
 endLoan:'Cảm ơn {p}! Thời gian cho mượn đã kết thúc. Chúc bạn thành công khi trở về {club}.|Ngày chia tay đã đến. {p} trở lại {club} sau quãng thời gian thi đấu theo dạng cho mượn.|Khép lại hợp đồng mượn, {old} gửi lời cảm ơn đến {p}. Thượng lộ bình an về {club}!|Hẹn gặp lại, {p}! Hôm nay chúng tôi chia tay bạn để bạn trở về CLB chủ quản {club}.',
 return:'Chào mừng {p} trở về từ {old}{early}!|{p} đã trở lại {club}{early} sau thời gian khoác áo {old}.|Gương mặt quen thuộc đã về! {p} kết thúc thời gian cho mượn tại {old}{early}.|Lại sát cánh cùng nhau! {club} đón {p} trở về{early} từ {old}.',
 buy:'{club} chính thức mua đứt {p} từ {old}!|Từ bản hợp đồng mượn đến chữ ký dài hạn. {club} đã mua đứt {p} từ {old}.|{p} ở lại! Chúng tôi vừa hoàn tất thủ tục mua đứt với {old}.|Tin vui cho khán đài nhà! {old} đồng ý để {club} mua đứt {p} sau thời gian cho mượn.',
 academy:'Chào mừng {p} từ {old} gia nhập học viện {club}!|Học viện {club} đón thêm học viên mới từ {old}. Xin chào {p}!|Một bước tiến từ {old} tới học viện {club}. Cùng cổ vũ cho {p} nhé!|{p} sẽ tiếp tục tập luyện ở học viện {club} sau thời gian tại {old}. Chào mừng bạn!',
 goodbyeFan:'Lần tới gặp lại, khán đài {old} vẫn sẽ vỗ tay cho cậu.|Vẫn giữ chiếc áo in tên {p} trong tủ nhé.|Tập làm quen với cảnh thấy cậu mặc màu áo khác thôi.|Bật thông báo cả trang {club} để theo dõi cậu vậy.|Cảm ơn vì đã chiến đấu cho màu áo này!|Ai có ảnh {p} mặc áo đội mình gửi mình làm kỷ niệm với.',
 helloFan:'Áo số {no} in tên {p} bao giờ mở bán vậy?|Có lịch ra mắt số {no} chưa admin ơi?|Cuối tuần phải ra sân xem tận mắt mới được.|Từ nay có thêm lý do để xem {club} rồi!|Hội cổ động viên nghĩ bài hát cho {p} chưa nhỉ?|Làm ngay một video buổi tập đầu tiên đi đội ơi!',
 lendFan:'Mong bên {club} cho cậu đá chính thường xuyên.|Cho mượn thế này còn hơn ngồi dự bị cả mùa.|Nhớ cập nhật tình hình của {p} bên đó nhé admin.|Đi tích lũy kinh nghiệm rồi về giành suất nhé!',
 borrowFan:'Mong hết hạn mượn đội mình giữ được cậu ấy.|Có kèm điều khoản mua đứt không nhỉ?|Mượn được người là tốt rồi, mong hòa nhập nhanh.|Thời gian có hạn, phải tận dụng từng cơ hội nhé.',
 endFan:'Tiếc quá, muốn giữ cậu ấy thêm một mùa nữa!|Đang quen thấy {p} trong đội hình rồi mà.|Cảm ơn {club} đã cho bên mình mượn nhé.|Dù chỉ là cầu thủ đi mượn, cậu vẫn là người nhà.',
 returnFan:'Cuối cùng cũng được thấy số {no} trở lại!|Đi một thời gian chắc học được nhiều thứ nhỉ?|Mong lần này cậu có chỗ đứng ở đội nhà.|Nhớ tiếng cả sân gọi tên {p} lắm rồi!',
 buyFan:'Chờ mãi tin này, giờ thì ký hẳn rồi!|Không phải thấp thỏm ngày hết hạn mượn nữa.|Mượn trước mua sau, thế là yên tâm rồi.|Giờ mới dám đi in tên lên áo đây!',
 soldFan:'Thế là hết hy vọng đón cậu ấy về rồi.|Cứ tưởng hết hạn mượn sẽ về tranh suất chứ.|Giờ thì phải tìm người khác thật rồi.|Tiếc vì chưa được xem cậu ấy đá cho mình thêm lần nữa.',
 firstFan:'Từ sân trẻ đi xa rồi, tự hào quá!|Nhớ các thầy ở {old} nhé em!|Đàn em ở đây có thêm động lực rồi.|Mong sớm thấy em tỏa sáng ở {club}.',
 academyFan:'Mong sớm thấy cậu được đôn lên đội một!|Chúc em có buổi tập đầu tiên thật vui.|Để ý cái tên này ở giải trẻ nhé mọi người.|Học viện lại có thêm gương mặt đáng chờ đợi.',
 derbyOut:'Bao nhiêu đội mà lại chọn đối thủ cùng thành phố sao?|Đến ngày derby biết cổ vũ cậu thế nào đây?|Mai đi làm chắc bị hội fan {club} trêu cả ngày.|Ngay bên kia thành phố luôn à? Khó nuốt thật.',
 derbyIn:'Trận derby tới gặp {old} sẽ nóng lắm đây!|Hóng màn gặp lại đội cũ ở derby quá.|Cả thành phố sẽ nhắc đến {p} trước trận derby.|Ai còn vé derby nhượng mình với!',
 leagueOut:'Lượt tới gặp {club} ai kèm cậu ấy đây?|Cứ tưởng sẽ ra nước ngoài, giờ phải gặp lại trong giải rồi.|Thế là đối thủ trong giải lại mạnh thêm.|Xin nhẹ chân khi gặp lại {old} ở giải nhé!',
 leagueIn:'Quen giải rồi, chắc sẽ bắt nhịp nhanh thôi.|Xem bên {old} suốt, giờ được cổ vũ rồi.|Khỏi mất thời gian làm quen với nhịp độ giải.|Đã biết quá rõ các đối thủ trong giải, lợi thế lớn đấy!',
 freeOut:'Để cậu ấy đi miễn phí, tiếc thật.|Mất người miễn phí thế này thì khó tìm người thay.|Giá mà bán sớm hơn, giờ lại đi miễn phí.|Sao để {club} lấy được người miễn phí vậy?',
 freeIn:'Không mất phí chuyển nhượng, quá hời!|Ký miễn phí thế này còn ngân sách cho vị trí khác.|Không tốn phí mua, chỉ tò mò mức lương thôi.|Thích nhất mấy thương vụ tự do như này.',
 bigOut:'Thu về {fee} thì phải đầu tư lại vào đội hình nhé!|{fee} đủ để gia cố mấy tuyến rồi đấy.|Giá {fee} thì khó mà từ chối được.|Có {fee} trong tay, giờ chờ xem ai đến.',
 bigIn:'{fee} cho một cầu thủ, liệu có đáng không?|Áp lực từ cái giá {fee} sẽ lớn lắm đấy.|Đọc lại hai lần vẫn thấy {fee} hơi quá tay.|Bỏ {fee} ra thì mong đừng để ngồi dự bị.',
 paidOut:'Với {fee} liệu tìm được người thay thế không?|Chỉ thu về {fee} thôi à?|Tưởng đội mình sẽ đòi cao hơn {fee} chứ.|Không biết {fee} đã gồm phụ phí chưa, thấy hơi thấp.',
 paidIn:'Với giá {fee} thì đáng để chờ xem trận ra mắt.|{fee} nghe cũng hợp lý đấy.|Chốt ở {fee} là ổn, giờ chờ xem trên sân.|Tầm {fee} mà có thêm lựa chọn cho HLV là được rồi.',
 hotOut:'Đang đá hay thế mà phải chia tay!|Vừa vào phom thì lại đi rồi.|Mấy trận vừa rồi hay thế, tiếc quá.|Đang có phong độ tốt mà không giữ lại được à?',
 hotIn:'Giữ được phong độ {form} điểm gần đây là ngon rồi.|Xem mấy trận vừa rồi là hiểu vì sao đội muốn ký.|Đúng lúc đang vào phom, mong sớm được xem đá.|Điểm trung bình gần đây tận {form}, đáng chờ đấy!',
 coldOut:'Mong đổi môi trường sẽ giúp cậu tìm lại phong độ.|Bỏ lại mấy trận khó khăn phía sau nhé.|Qua đội mới làm lại từ đầu, cố lên!|Ai cũng có lúc chững lại, vẫn tin cậu.',
 coldIn:'Mấy trận gần đây hơi đuối, mong ban huấn luyện có cách.|Phong độ gần đây làm mình hơi lo.|Hy vọng hợp chiến thuật hơn, dạo này đá chưa ổn.|Trung bình {form} điểm gần đây thì cũng hơi run.',
 youngOut:'Mới {age} tuổi, còn tiến xa lắm. Cố lên!|Đường còn dài, đừng vội nản nhé em.|Vài năm nữa chắc còn nghe nhiều về cái tên này.|Ở tuổi {age} mà được thế đã đáng khen rồi.',
 youngIn:'Cho cậu ấy thời gian nhé, tiềm năng còn lớn lắm.|Mới {age} tuổi, đừng đặt áp lực quá sớm.|Có người dìu dắt thì vài mùa nữa sẽ khác hẳn.|Thích cách đội mình đầu tư cho tương lai.',
 veteranOut:'Cảm ơn người đàn anh trong phòng thay đồ.|Đám trẻ sẽ nhớ những lời chỉ bảo của anh.|Chúc anh còn nhiều mùa khỏe mạnh.|Kinh nghiệm của anh là thứ đội sẽ nhớ.',
 veteranIn:'Kinh nghiệm quý đấy, chỉ lo thể lực khi đá liên tục.|Tuổi này còn theo được lịch đấu dày không nhỉ?|Hy vọng HLV biết giữ sức cho anh ấy.|{age} tuổi rồi, xoay tua hợp lý nhé thầy.',
 starOut:'Sẽ nhớ tiếng cả sân gọi tên {p}!|Chưa quen cảnh thiếu cái tên nổi bật nhất đội.|Đi đâu cũng thấy mọi người bàn về vụ này.|Bạn bè nhắn hỏi tin này thật không suốt từ sáng.',
 starIn:'Có tên tuổi lớn thế này, trận tới chắc kín sân!|Fan của {p} sang đây điểm danh nào!|Chưa đá mà cả nhóm bạn đã rủ nhau mua vé.|Chưa bao giờ thấy trang đội nhộn nhịp thế này!',
 topOut:'Chất lượng như thế, tìm người thay đâu dễ!|Đẳng cấp này trên thị trường còn mấy người?|Lo cho chiều sâu đội hình quá.|Mất một cầu thủ giỏi thế này đau thật.',
 topIn:'Đẳng cấp này đủ sức cạnh tranh suất đá chính ngay!|Thêm một phương án chất lượng cho trận lớn.|Nhìn đội hình giờ yên tâm hơn hẳn.|Có người đủ sức tạo khác biệt rồi!',
 normalOut:'Hẹn gặp lại trên sân nhé, {p}!|Nhớ giữ sức khỏe và tránh chấn thương nhé.|Chúc cậu hợp với lối chơi của {club}.|Mong ngày gặp lại sẽ thấy cậu tiến bộ hơn.|Chúc cậu gặp được người thầy phù hợp.|Cứ chăm chỉ như thế nhé, {p}!',
 normalIn:'Để xem cậu ấy cạnh tranh vị trí thế nào đã.|Có hợp sơ đồ của thầy không nhỉ?|Mình vẫn muốn xem vài trận rồi mới đánh giá.|Hy vọng không phải ngồi dự bị dài hạn.|Liệu có chen chân được vào đội hình chính không?|Đợi xem trên sân đã, video tổng hợp thì ai cũng hay.'
}
function signingPicker(vars){
 const history=M().signingLines??={}
 return key=>{
  const pool=signingLines[key].split('|')
  const last=history[key]
  const index=Number.isSafeInteger(last)&&last>=0&&last<pool.length?(last+1)%pool.length:Math.floor(Math.random()*pool.length)
  history[key]=index
  return pool[index].replace(/\{(\w+)\}/g,(_,k)=>vars[k])
 }
}
