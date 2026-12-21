// V0.18.4 • Bình luận mạng xã hội đa dạng, đúng chủ đề.
// Trước đây nhiều bài dùng chung 5 câu khen/5 câu chê (social()), tài khoản CLB/cầu thủ thế giới chọn bình luận theo tên tác giả nên luôn ra cùng câu,
// bài kết quả trận lặp lại 4 câu mẫu mỗi vòng. Module này viết lại bình luận của bài MỚI một lần (đánh dấu t184), theo chủ đề của bài:
// kết quả trận, thread trận, tài khoản CLB (thắng đậm, địa chấn, đầu bảng, vô địch, chào tân binh), cầu thủ thế giới, cột mốc, quỹ từ thiện, nhãn hàng, kình địch, chào mừng gia nhập.
// Giữ nguyên số bình luận và tỉ lệ khen/chê đã tính (dư luận, tranh cãi). Chọn câu theo hạt giống của bài, tránh câu đã có trong ~40 bài gần nhất và tránh trùng trong cùng bài.
// Người bình luận lấy từ kho tên lớn hơn, đúng ngôn ngữ của bài.
// g.talk184 = {from: id bài cuối cùng trước khi bật V0.18.4 (bài cũ giữ nguyên), n: số bài đã viết lại}
const talk184=(()=>{
 const RECENT=40
 const seed=s=>[...String(s)].reduce((x,ch)=>x*31+ch.charCodeAt(0)>>>0,7)
 const viChars=/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i
 const names={
  vi:['Minh Quân','Tú Anh','Duy Khang','Anh Thư','Hà Vy','Long Đen','Bảo Ngọc','Quang Huy','Thảo Mê Bóng','Hùng Đồng Hương','Ngọc Khán Đài A','Minh Béo FC','Linh Chill','Tuấn Ultras','Phương Nghi','Đức Anh 2008','Hội mê bóng','Góc chiến thuật','Sân cỏ 24h','Nam khán đài B','Chú Ba Cà Phê','Khánh Vy','Thành Trung','Bác Tư Xem Bóng','Mai Phương','Việt Hoàng','Trâm Anh','Gia Bảo','Lan Hương','Đạt Sún'],
  en:['Kev_1987','Ultras Ben','Sophie FC','Football Tom','Raj Gooner','Lena 9','Tactics Lab','Mo the Fan','Jake Hughes','Ana Silva','@xg_dave','@away_end_ali','@tifo_tom','@scarf_and_flask','Big Sam Fan','Chloe Terrace','Matchday Mike','Paulo Ultras','Hannah Kop','Dan Stats','Liam Block 7','Priya Footy','Old Firm Fred','Nina Nutmeg','Theo Wing','Grace on Tour','Ollie Pressbox','Sven Supporter','Marta Mendes','Kofi Kicks']
 }
 // Kho câu: chủ đề → ngôn ngữ → [khen, chê]. {p} tên, {s} tên gọi, {no} số áo, {club} CLB, {city} quê, {r} điểm, {n} số pha, {feat} đơn vị, {rv} đối thủ, {fund} quỹ.
 const B={
  resultWin:{vi:[[
   'Thắng là được, 3 điểm về nhà rồi anh em ơi!','{club} hôm nay chơi có tổ chức thật sự.','Bầu không khí trên khán đài hôm nay đỉnh quá.','Chuỗi phong độ này mà giữ được thì mùa này vui đấy.',
   'Số {no} đá chăm chỉ, chạy không biết mệt.','Trận này xem sướng mắt, không phí tiền vé.','Đội hình này càng đá càng ăn ý.','Cuối tuần trọn vẹn nhờ {club} 🙌',
   'Lối chơi pressing hôm nay rất đáng khen.','Nhìn cách cả đội ăn mừng là biết tinh thần đang lên.','HLV đọc trận quá chuẩn.','Bảng xếp hạng bắt đầu đẹp rồi đấy.'
  ],[
   'Thắng nhưng hàng thủ vẫn còn lỏng.','Ăn may là chính, hiệp hai bị ép quá.','Thắng đội này thì chưa nói lên điều gì.','Đá vậy gặp đội mạnh là toang.',
   'Phung phí cơ hội quá, đáng lẽ phải thắng đậm hơn.','Số {no} còn vài pha xử lý vội.','Kết quả tốt, lối chơi chưa thuyết phục.','10 phút cuối tim tôi muốn rớt ra ngoài.'
  ]]},
  resultDraw:{vi:[[
   'Một điểm trên sân này cũng không tệ.','Tiếc nhưng cả đội đã cố hết sức.','Kết quả hòa nhưng thế trận không tệ.','Vẫn còn nhiều vòng, bình tĩnh anh em.',
   'Đối thủ chơi phòng ngự khó chịu thật.','Không thua là còn giữ được mạch.','Hòa mà vẫn thấy đội có bản lĩnh.','Trận sau phải lấy lại 2 điểm đã mất.'
  ],[
   'Đá thế này thì hòa là may.','Tấn công bế tắc quá, thiếu ý tưởng.','Đội cần thêm một tiền đạo biết ghi bàn.','Thay người hơi muộn, tiếc thật.',
   'Dẫn trước mà để gỡ hòa thì không chấp nhận được.','Hai điểm rơi rớt đáng tiếc.','Không có sự đột biến nào cả.','Khán giả về sớm cũng phải.'
  ]]},
  resultLoss:{vi:[[
   'Buồn nhưng vẫn ủng hộ {club} đến cùng.','Thua trận này, thắng trận sau. Cố lên!','Đối thủ hôm nay mạnh hơn, phải chấp nhận.','Không sao, vẫn còn cả mùa giải phía trước.',
   'Cả đội đã chạy đến kiệt sức rồi.','Tôi vẫn tin vào nhóm cầu thủ này.','Đứng dậy sau thất bại mới là đội lớn.','Ngày buồn, nhưng CĐV vẫn ở đây.'
  ],[
   'Hàng thủ hôm nay như đi chợ.','HLV phải chịu trách nhiệm trận này.','Đá thiếu lửa, thua là xứng đáng.','Giữa sân bị lấn lướt hoàn toàn.',
   'Phòng thay đồ cần một cuộc họp nghiêm túc.','Thua không đáng buồn bằng cách thua.','Ra sân như chưa khởi động xong.','Mùa này mà cứ thế thì khó lắm.'
  ]]},
  // Câu nói về cá nhân bạn sau trận, theo điểm.
  mineHigh:{vi:[['Điểm {r} là quá xứng đáng cho số {no}.','{n} {feat}, {s} đang vào form!','Hôm nay {s} là người hay nhất sân, không bàn cãi.','Cầu thủ xuất sắc trận phải là số {no}.','{s} chơi như lên đồng 🔥','Ai còn nghi ngờ {s} không?','Tôi đã nói từ đầu mùa rồi, {s} sẽ bùng nổ.','Đội tuyển nên gọi {s} ngay.'],
   ['Điểm {r} hơi cao, tôi chấm thấp hơn chút.','Hay đấy, nhưng để xem có duy trì được không.','Một trận hay chưa đủ, cần ổn định hơn.','Hay nhưng vẫn còn vài pha giữ bóng lâu.']]},
  mineMid:{vi:[['{r} điểm là đúng sức, không hơn không kém.','Số {no} chơi tròn vai.','Không nổi bật nhưng làm tốt việc của mình.','Một trận ổn của {s}, chờ màn bùng nổ.','{s} chạy nhiều, ít ai để ý thôi.','Vẫn đang tìm lại cảm giác bóng, bình thường.'],
   ['{r} điểm, hơi nhạt so với kỳ vọng.','Số {no} hôm nay hơi mờ nhạt.','{s} cần dám đột phá hơn.','Chưa thấy {s} tạo khác biệt.']]},
  mineLow:{vi:[['Ai cũng có ngày không vui, {s} sẽ trở lại.','Đừng vội chê, số {no} còn trẻ mà.','Hôm nay không phải ngày của {s}, thế thôi.','Vẫn tin {s}, trận sau làm lại.'],
   ['Điểm {r} là còn nương tay.','Số {no} hôm nay như đi dạo.','{s} mất bóng quá nhiều.','HLV nên cho {s} ngồi dự bị trận tới.','{s} ơi, bớt lên mạng, tập nhiều vào.','Đá thế này thì khó giữ suất đá chính.']]},
  mineSub:{vi:[['Vào sân muộn nhưng {s} vẫn tạo được dấu ấn.','Cho {s} đá chính đi HLV ơi!','{s} xứng đáng có nhiều phút hơn.'],['Vào sân mà không tạo được gì.','Dự bị là hợp lý với phong độ này.','Chưa đủ để thuyết phục HLV.']]},
  thread:{
   win:{vi:[['3 điểm ngọt ngào! 🔥','Đá vậy thì ai cản nổi','Hôm nay xứng đáng','Hiệp hai bùng nổ quá','Hàng tiền vệ làm chủ hoàn toàn','Bàn thắng đẹp nhất tuần đây rồi','Thắng thuyết phục, không cãi được','Cổ động viên đáng được món quà này','Khán đài rung chuyển luôn','Ngủ ngon đêm nay anh em ơi'],['Thắng nhưng vẫn thót tim','Trọng tài hôm nay hơi lạ','Đáng lẽ phải ghi nhiều hơn']],
    en:[['Massive three points 🔥','Proper performance that','Deserved win','Second half was electric','Midfield ran the show','Goal of the week contender right there','Statement win','The fans earned that one','The away end went silent','Sleeping well tonight'],['Nervy finish though','Ref had a strange day','Should have been more goals']]},
   draw:{vi:[['Một điểm cũng là điểm','Kết quả chấp nhận được','Đối thủ phòng ngự quá kỹ','Thủ môn hôm nay cứu cả đội'],['Tiếc thật sự, ăn được mà','Bế tắc quá anh em ơi','Thay người quá muộn','Không có ý tưởng tấn công','Hai điểm bay mất','Dứt điểm như tập bắn']],
    en:[['A point is a point','Fair result in the end','Their low block was hard to break','Keeper saved us today'],['Should have won that','Lacked ideas today','Subs came far too late','No creativity at all','Two points dropped','Finishing was awful']]},
   loss:{vi:[['Buồn nhưng vẫn ủng hộ','Đứng dậy thôi anh em','Vẫn còn nhiều trận phía trước'],['Thôi, làm lại từ đầu 😞','Hàng thủ hôm nay như đi chợ','Thua không có gì để bàn','Ai chịu trách nhiệm đây?','Giữa sân bị bỏ xa','Hiệp một ngủ gật hết à','Đá thiếu lửa hoàn toàn']],
    en:[['Gutted, but we go again','Heads up lads','Long season, plenty to play for'],['Back to the drawing board 😞','Defending was shambolic','Nothing to say about that','Who takes responsibility?','Overrun in midfield','Asleep for the whole first half','No fight at all']]}},
  rate:{vi:['Số {no} hôm nay {r} điểm, các ông thấy sao?','{r} điểm cho {s}, hợp lý không?','Chấm {s} {r}/10, mọi người đồng ý chứ?','{s} được {r} điểm. Tôi thấy {verdict}.'],
   en:['Number {no} rated {r}. Fair?','{r}/10 for {s}. Thoughts?','{s} getting a {r}. Agree?','{r} for {s}. Feels {verdict}.']},
  club:{
   rout:{vi:[['Đội bóng chơi như lên đồng!','Tỉ số này đi vào lịch sử luôn','Hủy diệt không thương tiếc 💥','Xem lại highlight 10 lần rồi 😂','Hàng công hôm nay không thể cản','Đối thủ chắc muốn về sớm','Mùa này ai cản nổi?','Đá thế này là ứng viên vô địch'],['Đối thủ yếu quá thôi','Thắng đậm nhưng đừng ảo tưởng']],
    en:[['Absolute demolition 💥','That scoreline is going in the history books','Watched the highlights ten times 😂','Unstoppable today','They wanted to go home at half-time','Title contenders, no doubt','Who stops them now?','Ruthless'],['The opposition were dreadful though','Big win, but stay grounded']]},
   upset:{vi:[['Không gì là không thể! 🔥','Địa chấn thật sự!','Đây là lý do tôi yêu bóng đá','Không ai tin, trừ CĐV chúng tôi','Ngày lịch sử của CLB','Khóc luôn rồi anh em ơi 😭'],['Đội kia đá như đi dạo','Ăn may thôi, lượt về biết tay']],
    en:[['Believe! 🔥','What a shock!','This is why we love football','Nobody gave us a chance','A historic day for the club','Not crying, you are 😭'],['They did not turn up','Pure luck, wait for the return game']]},
   lead:{vi:[['Đứng đầu bảng rồi! 🔝','Cứ thế mà tiến lên','Mùa này có mùi chức vô địch','Nhìn bảng xếp hạng thôi cũng sướng','Chụp màn hình lại làm kỷ niệm'],['Còn dài lắm, đừng vội mừng','Đầu bảng tháng này chưa là gì']],
    en:[['Top of the league 🔝','Keep believing!','Smells like a title season','Screenshotting this table','Enjoy the view from the top'],['Long way to go, calm down','Top in autumn means nothing']]},
   title:{vi:[['VÔ ĐỊCH! 🏆 Nhà vua đây rồi!','Chờ mãi mới có ngày này','Cả thành phố sẽ không ngủ đêm nay','Mùa giải hoàn hảo','Nhà vô địch xứng đáng nhất','Đi diễu hành thôi anh em!'],['Đối thủ năm nay quá yếu','Vô địch nhưng phải nâng cấp đội hình']],
    en:[['CHAMPIONS! 🏆','Waited so long for this','The whole city is partying tonight','A perfect season','Deserved champions','Parade time!'],['Weak competition this year','Need to strengthen even after this']]},
   move:{vi:[['Chào mừng tân binh! ✍️','Bản hợp đồng của mùa hè','Mong cậu ấy hòa nhập nhanh','Ban lãnh đạo làm việc tốt quá','Số áo nào vậy admin?'],['Giá này hơi đắt','Liệu có phù hợp lối chơi không?']],
    en:[['Welcome to the club! ✍️','Signing of the summer','Hope he settles in quickly','The board have done brilliantly','What shirt number, admin?'],['Overpaid if you ask me','Not sure he fits the system']]}},
  star:{vi:[['Xứng đáng lắm! 🔥','Ngôi sao thật sự','Đêm của anh ấy','Huyền thoại đang được viết','Chúc mừng nhé, tiếp tục bùng nổ!','Fan cứng từ ngày đầu đây'],['Một trận hay thôi mà','Chờ xem có duy trì được không']],
   en:[['Deserved! 🔥','A proper star','His night','Writing his own legend','Congrats, keep it going!','Day-one fan here'],['One good game, relax','Let us see if he keeps it up']]},
  milestone:{vi:[['Chúc mừng {s}! Mốc tiếp theo không xa đâu.','Theo dõi từ hồi còn vài trăm người, tự hào ghê.','{s} xứng đáng được nhiều người biết hơn nữa.','Cộng đồng fan {s} ngày càng đông 💪','Mới follow hôm nay, chào cả nhà!','Từ {city} gửi lời chúc mừng!','Nổi tiếng rồi nhớ giữ chất nhé {s}.','Tốc độ tăng follow này khủng thật.'],
   ['Follow nhiều thì ra sân cũng phải hay chứ.','Mạng xã hội không ghi bàn hộ đâu.','Nổi tiếng nhanh quá, mong đừng sao nhãng.']],
   en:[['Congrats {s}! Next milestone soon.','Followed since the early days, so proud.','{s} deserves even more love.','The {s} fan club keeps growing 💪','Just followed, hi everyone!','Stay humble {s}!','Rocket growth on this account.'],['Followers do not score goals.','Hope the fame does not distract him.']]},
  charity:{vi:[['Cầu thủ có tâm, ủng hộ hết mình ❤️','Đây mới là hình mẫu cho tụi nhỏ.','Bóng đá đẹp nhất khi biết sẻ chia.','Quê {city} tự hào về {s}!','Nể {s} thật sự, kiếm tiền và biết cho đi.','Tôi muốn góp một phần vào {fund}, có tài khoản không admin?','Hành động nói lên tất cả 👏','Sau này con tôi sẽ học ở ngôi trường như vậy.','Ước gì cầu thủ nào cũng như {s}.','Lan tỏa điều tốt đẹp, cảm ơn {s}!'],
   ['Làm từ thiện thì cứ làm, đăng lên làm gì?','Mong quỹ minh bạch sao kê đầy đủ.','Lại PR à? Thôi xem trên sân đã.','Hy vọng không phải để đánh bóng tên tuổi.']],
   en:[['Class act ❤️','A true role model for the kids.','Football at its best is about giving back.','Respect to {s} for this.','Actions speak louder than words 👏','Wish every player did this.'],['Nice, but is it just PR?','Hope the foundation stays transparent.']]},
  relief:{vi:[['Hướng về miền lũ ❤️ Cảm ơn {s}!','Đúng lúc bà con cần nhất.','Lá lành đùm lá rách, đáng quý quá.','Tôi cũng vừa chuyển khoản ủng hộ, cùng chung tay nhé.','Người nổi tiếng lên tiếng thế này mới lan tỏa được.','Mong bà con vùng lũ sớm ổn định.'],['Mong tiền đến đúng tay bà con.','Ủng hộ thì tốt, nhưng cần minh bạch.']],
   en:[['Thoughts with everyone affected ❤️','Right when people need it most.','Respect for stepping up.'],['Hope the money reaches the right people.']]},
  brand:{vi:[['Chúc mừng {s}! Hợp đồng xịn quá.','Mua ngay một đôi để ủng hộ!','Nhãn hàng chọn đúng người rồi.','Gương mặt đại diện quá hợp.','Bao giờ có bản giới hạn có chữ ký vậy?','Đẳng cấp ngôi sao là đây.','Đi ra đường thấy biển quảng cáo của {s} là biết đã nổi.','Đôi giày này mà ghi bàn thì bán hết veo.'],
   ['Tập trung đá bóng trước đã, quảng cáo sau.','Lại quảng cáo, thôi lướt qua.','Giá sản phẩm chắc lại tăng 😅']],
   en:[['Congrats {s}! Huge deal.','Buying a pair right now!','The brand picked the right guy.','Perfect face for the campaign.','When is the signed limited edition dropping?','Proper superstar stuff.'],['Football first, ads later.','Another ad, scrolling past.']]},
  rival:{vi:[['Cuộc đua này hấp dẫn quá!','{s} sẽ thắng, tin tôi đi.','Hai người này đẩy nhau lên đấy.','Lượt đối đầu tới phải xem trực tiếp.','Phe {s} điểm danh! 🙋','Kình địch thế này mới vui.'],['{rv} đang hơn hẳn đấy.','Để xem {s} có trụ nổi không.','So sánh thế nào được, khác đẳng cấp.']],
   en:[['This race is brilliant!','{s} will win this, trust me.','They push each other to new levels.','Cannot wait for the next head-to-head.','Team {s} checking in! 🙋'],['{rv} is clearly ahead.','Let us see if {s} can keep up.','Not even close.']]},
  welcome:{vi:[['Chào mừng {s} đến với {club}!','Số {no} nhé, nhớ tên rồi!','Mong em sớm có bàn thắng đầu tiên.','Cả khán đài đang chờ em đấy.','Tân binh này nhìn sáng sủa ghê.','Từ {city} lên đây, cố lên em!','Trận tới phải ra sân xem em đá.'],['Để xem có được ra sân không đã.','Còn trẻ, chưa biết thế nào.']],
   en:[['Welcome to {club}, {s}!','Number {no}, remember the name!','Hope you score soon.','The fans are waiting for you.'],['Let us see if he even plays.']]},
  general:{vi:[['Cứ giữ tinh thần này nhé {s}!','Lúc nào cũng ủng hộ số {no}.','{s} đang có một mùa giải đáng nhớ.','Theo dõi {s} từ học viện, tiến bộ từng ngày.','Cả hội ở {city} vẫn dõi theo bạn!','Cố lên, cả nhà mình sẽ xem trận tới.'],['Chưa thấy thuyết phục lắm.','Để xem khi gặp đội mạnh thế nào.','Hy vọng trên sân cũng tự tin như trên mạng.']],
   en:[['Keep it up {s}!','Always backing number {no}.','What a season for {s}.','Watching {s} grow every week.'],['Not convinced yet.','Wait until the big games.']]},
  nt:{
   win:{vi:[['Thắng rồi! Tự hào quá 🇻🇳','Cả nước ăn mừng đêm nay!','Màu cờ sắc áo, đá cháy hết mình.','Đi bão thôi anh em ơi!','Các chiến binh sao vàng quá đỉnh.','Đội tuyển ngày càng trưởng thành.'],['Thắng nhưng lối chơi còn nhiều vấn đề.','Gặp đội mạnh hơn là khó đấy.']]},
   draw:{vi:[['Một điểm quý giá cho đội tuyển.','Các cầu thủ đã chiến đấu hết mình.','Không thua là còn hy vọng.'],['Tiếc quá, đáng lẽ phải thắng.','Hàng công đội tuyển còn thiếu sắc bén.','Thầy cần thay đổi đấu pháp.']]},
   loss:{vi:[['Buồn nhưng vẫn tự hào về đội tuyển 🇻🇳','Thua đội mạnh hơn, các em đã cố hết sức.','Đứng dậy thôi, trận sau làm lại.'],['Khoảng cách trình độ vẫn còn xa.','Hàng thủ đội tuyển mắc lỗi quá nhiều.','Thầy phải xem lại cách dùng người.','Đá thế này thì khó đi tiếp.']]}},
  cup:{
   win:{vi:[['Đêm cúp tuyệt vời, cả đội chơi quá hay 🏆','Đá cúp phải có bản lĩnh thế này.','Đội này đá cúp ngày càng lì.','Chiến thắng xứng đáng với nỗ lực cả đội!','Đêm cúp đáng nhớ trên khán đài.','Mùa này mơ đến trận chung kết được rồi.','Đá cúp mà như đá chung kết, quá máu lửa.'],['Thắng nhưng đá hơi chật vật.','Suýt nữa thì bị loại, thót tim.','Đội hình xoay vòng nhìn chưa ăn ý.']]},
   draw:{vi:[['Kết quả chấp nhận được.','Một trận hòa không tệ trước đối thủ này.','Cảm ơn cả đội đã chiến đấu đến cùng.'],['Đá cúp mà thiếu quyết tâm quá.','Lượt về phải chơi khác hẳn.','Tiếc, cơ hội nhiều mà không ghi bàn.']]},
   loss:{vi:[['Thua trận này nhưng vẫn còn cơ hội.','Thua đội mạnh hơn, không có gì phải xấu hổ.','Làm lại ở trận sau nhé cả đội.'],['Còn nhiều điều cần cải thiện.','Đội hình phụ đá cúp là sai lầm.','Hy vọng cả đội học được bài học.','Hàng thủ hôm nay quá nhiều sai sót.']]},
   out:{vi:[['Dừng bước nhưng vẫn tự hào về cả đội.','Cúp năm sau làm lại nhé.','Hành trình cúp mùa này đến đây là hết, cảm ơn cả đội.'],['Bị loại thế này thì buồn quá.','Đội hình phụ đá cúp là sai lầm.','Một mùa cúp đáng quên.']]},
   title:{vi:[['NÂNG CÚP RỒI! 🏆🏆🏆','Cả thành phố sẽ thức trắng đêm nay!','Danh hiệu xứng đáng cho mùa giải này.','Khoảnh khắc này chờ bao lâu rồi!','Diễu hành thôi anh em ơi!'],['Vô địch rồi, giờ nâng cấp đội hình thôi.']]}},
  meme:{vi:[['😂😂😂','Chuẩn không cần chỉnh','Admin lầy quá','Cười đau bụng','Lưu ảnh làm hình nền luôn','Tag ngay thằng bạn fan đội kia 😂','Admin trả lương bao nhiêu mà sáng tạo vậy','Chế ảnh đỉnh của chóp','Đọc xong sặc cà phê ☕😂','Cái meme này sẽ sống mãi'],['Hơi quá rồi admin ơi','Không vui lắm đâu 😐']],
   en:[['😂😂😂','Spot on','Admin is cooking','I am crying','Saving this as my wallpaper','Tagging my mate who supports them 😂','Give the admin a pay rise','Meme of the season','Spat out my coffee ☕😂','This will live forever'],['Bit harsh that','Not funny 😐']]},
  vote:{win:{vi:['Bầu cho {p} từ phút đầu tiên 🗳️','Không có cửa cho ai khác','Số {no} xứng đáng 1000%','Cả nhóm chat tôi bầu cho {p} 😂','Kết quả không bất ngờ chút nào','Bàn này đáng lên top cả mùa','Đã bầu 3 tài khoản cho {s} 😅','Chiến thắng áp đảo, đúng như dự đoán','Xem lại góc quay sau khung thành mới thấy đẹp'],
    en:['Voted {p} the second I saw it 🗳️','Was never in doubt','Number {no} deserved that 1000%','My whole group chat voted {p} 😂','No surprise at all','Goal of the season contender','Landslide, as expected','The angle from behind the goal is unreal']},
   lose:{vi:['Bị xử ép rồi, bàn của {p} đẹp hơn!','Đòi kiểm phiếu lại 😤','Không sao, tuần sau {p} lại làm siêu phẩm khác','Bàn kia đẹp thật, nhưng tôi vẫn bầu số {no}','Thua sát nút, tiếc thật','Lần sau phải huy động cả xóm đi bầu','Fan đội kia đông quá 😅'],
    en:['Robbed! {p} had the better goal','Recount please 😤','No worries, {p} will produce another one next week','Fair play to the winner, still voted number {no}','So close, gutted','Their fanbase is just bigger 😅']}},
  clip:{vi:[['Xem đi xem lại không chán','Pha này phải lên top tuần','Kỹ thuật đẳng cấp thật sự','Khán đài nổ tung luôn','Số {no} đang chơi trên một tầm khác','Đưa pha này vào sách giáo khoa','Ai đứng gần đó chắc sướng lắm','Clip này chia sẻ cho cả nhóm rồi'],['Hậu vệ đứng nhìn thì ai chẳng làm được','Một pha thôi mà, đừng thổi phồng']],
   en:[['Cannot stop rewatching this','Top of the weekly highlights for sure','Pure class','The stadium erupted','Number {no} is on another level','Put that in the coaching manual','Sending this to the group chat'],['Defending was non-existent','One clip, calm down']]},
  celeb:{vi:[['Ăn mừng cháy quá 🔥','Màn ăn mừng này phải lưu lại','Khoảnh khắc của trận đấu','Nhìn số {no} vui là cả khán đài vui','Ảnh này mà in áo thì bán hết','Năng lượng tích cực lan cả sân'],['Ăn mừng hơi lố rồi','Ghi bàn thì ăn mừng, nhưng đừng quá đà']],
   en:[['Scenes 🔥','Frame this photo','Moment of the match','When number {no} is happy, we are all happy','Put this on a shirt and it sells out'],['Bit over the top','Calm down, it is one goal']]},
  war:{
   buy:{
    vi:['Mua ngay đi chủ tịch!','Đưa {s} về sân nhà thôi!','Số 10 vẫn đang chờ.','Ký trước khi đối thủ nhảy vào!','Chốt giá luôn được không?','Đã để dành tiền mua áo {s}.','Mở két đi ban lãnh đạo!','Tôi chờ ảnh cầm áo đây.','Cần đúng mẫu cầu thủ này.','Chốt xong là tôi mua vé mùa.','Cho {s} đá chính ngay nhé.','Đặt lịch khám y tế thôi!'],
    en:['Sign him already!','Bring {s} home!','The number ten is waiting.','Get this done before our rivals do!','Pay the asking price!','Saving up for a {s} shirt.','Open the chequebook!','Waiting for the shirt reveal.','Just what our squad needs.','Sign him and I’ll renew my season ticket.','Straight into our starting XI.','Book the medical!']},
   home:{
    vi:['Đừng hòng!','Ở lại làm huyền thoại đi {s}!','Cậu ấy là của chúng tôi.','Không bán với bất cứ giá nào.','Gia hạn ngay đi!','Đừng lấy đi niềm tự hào của chúng tôi!','Cả khán đài muốn cậu ở lại.','Màu áo này hợp với cậu nhất.','Xây đội hình quanh {s} đi.','Tiền đâu mua được người thay thế.','Ở lại cùng chúng tôi nâng cúp nhé!','Sân nhà vẫn sẽ hát tên cậu.'],
    en:['Hands off!','Stay and become a legend, {s}!','He’s one of our own.','Not for any price.','Give him a new contract!','Leave our pride and joy alone!','The whole stand wants you to stay.','These colours suit you best.','Build the team around {s}.','Money won’t replace him.','Stay and lift the cup with us!','We’ll keep singing your name at home.']},
   neutral:{
    vi:['Chờ Fabrizio xác nhận 😂','Thương vụ thế kỷ đây rồi.','Ai đang theo dõi chuyến bay thế?','Đại diện chắc đang cười tươi.','Kỳ chuyển nhượng còn dài mà.','Lại phải thức đêm hóng tin rồi!','Tôi chỉ vào đây đọc bình luận 🍿','Đếm xem bao nhiêu đội tham gia nào.','Chắc phải bán cả sân mới đủ.','Tin này có cả phần hai à?','Đợi ảnh ký hợp đồng đã.','Thêm một tập phim chuyển nhượng!'],
    en:['Waiting for Fabrizio 😂','Deal of the century?','Who’s tracking the flights?','His agent must be smiling.','Long window ahead.','Another night refreshing the feed!','Just here for the comments 🍿','How many clubs are in this race?','Might have to sell the stadium.','Is there a sequel to this story?','Show me the signed contract first.','Another episode of transfer season!']}
  },
  late:{vi:['Hôm nay mới đọc được, gửi lời chúc từ {city}!','Giờ mới thấy bài, vẫn kịp thả tim ❤️','Đọc lại vẫn thấy vui.','Bài này ai đi qua cũng phải dừng lại.','Hôm qua bận, giờ mới vào cổ vũ.','Chia sẻ cho cả nhóm rồi nhé.'],
   lateNeg:['Cả sáng nay mọi người chỉ bàn chuyện này thôi!','Chuyện này chắc còn lâu mới lắng xuống.','Đọc bình luận còn hay hơn bài 😅']}
 }
 const fresh=()=>({from:Math.max(0,...(M()?.feed||[]).filter(p=>(p.day??0)<g.day).map(p=>p.id)),n:0})
 const state=()=>g.talk184??=fresh()
 const langOf=p=>p.comments?.find(c=>c.lang)?.lang||(viChars.test(p.text||'')?'vi':'en')
 const surname=()=>String(g.name).trim().split(/\s+/).slice(-1)[0]
 function vars(p,extra={}){
  return {p:g.name,s:surname(),no:g.no,club:homeClub(),city:g.city,fund:'Quỹ '+g.name,...extra}
 }
 const fill=(s,v)=>s.replace(/\{(\w+)\}/g,(m,k)=>v[k]??m)
 // Câu còn chứa {..} chưa điền thì bỏ.
 const ok=s=>!/\{\w+\}/.test(s)
 function recent(p){
  const out=new Set()
  for(const q of M().feed.slice(0,RECENT))if(q!==p)for(const c of q.comments||[])out.add(c.msg)
  return out
 }
 // Chọn câu từ danh sách theo hạt giống, tránh câu đã dùng gần đây và trong bài.
 function pick(list,key,v,used,seen){
  const lines=list.map(s=>fill(s,v)).filter(ok)
  if(!lines.length)return null
  const start=seed(key)%lines.length
  for(const strict of [true,false])for(let i=0;i<lines.length;i++){
   const s=lines[(start+i)%lines.length]
   if(used.has(s)||strict&&seen.has(s))continue
   used.add(s);return s
  }
  return null
 }
 function who(lang,key,taken){
  const list=names[lang]
  let i=seed(key)%list.length
  for(let k=0;k<list.length&&taken.has(list[i]);k++)i=(i+1)%list.length
  taken.add(list[i]);return list[i]
 }
 // Viết lại bình luận theo kho [khen, chê], giữ số lượng và cực tính.
 function rewrite(p,bank,v,lang,from=0){
  const used=new Set(),seen=recent(p),taken=new Set()
  p.comments.slice(0,from).forEach(c=>{used.add(c.msg);taken.add(c.name)})
  p.comments=p.comments.map((c,i)=>{
   if(i<from)return c
   const msg=pick(bank[c.neg?1:0],p.id+'-'+i+'-'+state().n,v,used,seen)??pick(bank[c.neg?0:1],p.id+'+'+i,v,used,seen)
   return msg?{...c,name:who(lang,p.id*7+i,taken),msg,lang}:c
  })
 }
 // Bài kết quả trận của khán đài CLB: đọc tỉ số, điểm, số pha từ chính nội dung bài.
 function result(p){
  const t=p.text,score=t.match(/(\d+) – (\d+)/),r=+(t.match(/(\d+(?:[.,]\d+)?)\/10/)?.[1]||'0').replace(',','.'),n=+(t.match(/có (\d+) /)?.[1]||0)
  if(!score)return false
  const home=t.startsWith(homeClub()),us=+score[home?1:2],them=+score[home?2:1]
  const sub=/vào sân từ ghế dự bị/.test(t)
  const v=vars(p,{r,n:n||undefined,feat:['bàn thắng','kiến tạo','pha cản phá','pha cứu thua'][g.pos]})
  const team=us>them?B.resultWin:us<them?B.resultLoss:B.resultDraw
  const mine=sub?B.mineSub:r>=7.8||n>=2?B.mineHigh:r>=6.3?B.mineMid:B.mineLow
  const used=new Set(),seen=recent(p),taken=new Set(),k=p.id+'-'+state().n
  const negs=p.comments.filter(c=>c.neg).length
  const out=[]
  // Câu về cá nhân bạn trước, sau đó là câu về cả đội.
  const personal=(mine===B.mineLow?negs>0:negs>1)?1:0
  out.push({neg:!!personal,msg:pick(mine.vi[personal],k+'m',v,used,seen)})
  const count=Math.max(3,p.comments.length)
  for(let i=1;i<count;i++){
   const neg=i<=negs-(personal?1:0)&&i>0
   out.push({neg,msg:pick(team.vi[neg?1:0],k+'t'+i,v,used,seen)})
  }
  p.comments=out.filter(c=>c.msg).map((c,i)=>({name:who('vi',p.id*7+i,taken),msg:c.msg,neg:c.neg,lang:'vi'}))
  return true
 }
 function thread(p,lang){
  const mood=p.tone>0?'win':p.tone<0?'loss':'draw',bank=B.thread[mood][lang]
  const rated=p.comments.findIndex(c=>/rated|điểm, các ông|\/10|\d\.\d/.test(c.msg)&&!/^\d+(′| m) • /.test(c.msg))
  const used=new Set(),seen=recent(p),taken=new Set(),k=p.id+'-'+state().n
  p.comments.forEach(c=>{if(/^\d+(′| m) • /.test(c.msg)){used.add(c.msg);taken.add(c.name)}})
  p.comments=p.comments.map((c,i)=>{
   if(/^\d+(′| m) • /.test(c.msg))return c
   if(i===rated){
    const r=+(c.msg.match(/(\d+(?:\.\d+)?)/g)||[]).filter(x=>x!==String(g.no)).at(-1)||0
    const verdict=lang==='vi'?(r>=7.5?'xứng đáng':r>=6?'cũng được':'còn nhẹ tay'):(r>=7.5?'deserved':r>=6?'about right':'generous')
    return {...c,name:who(lang,p.id*7+i,taken),msg:pick(B.rate[lang],k+'r',vars(p,{r,verdict}),used,seen)||c.msg,lang}
   }
   return {...c,name:who(lang,p.id*7+i,taken),msg:pick(bank[c.neg?1:0],k+'c'+i,vars(p),used,seen)||c.msg,lang}
  })
 }
 // Bài kết quả trận cúp: '{cúp} • {vòng} • {tỉ số} • {n} {đơn vị} • {điểm}/10'.
 function cup(p){
  const t=p.text,r=+(t.match(/(\d+(?:\.\d+)?)\/10$/)?.[1]||0),n=+(t.match(/ • (\d+) [^•]+ • [\d.]+\/10$/)?.[1]||0)
  const said=p.comments.map(c=>c.msg).join(' '),nt=/Việt Nam/.test(p.author||'')
  const bank=nt?(p.tone>0?B.nt.win:p.tone<0?B.nt.loss:B.nt.draw):/thức trắng/.test(said)?B.cup.title:/Dừng bước|bị loại/i.test(said)?B.cup.out:p.tone>0?B.cup.win:p.tone<0?B.cup.loss:B.cup.draw
  const v=vars(p,{r,n:n||undefined,feat:['bàn thắng','kiến tạo','pha cản phá','pha cứu thua'][g.pos]})
  const mine=r>=7.8||n>=2?B.mineHigh:r>=6.3?B.mineMid:B.mineLow
  const used=new Set(),seen=recent(p),taken=new Set(),k=p.id+'-'+state().n
  const out=[{neg:mine===B.mineLow,msg:pick(mine.vi[mine===B.mineLow?1:0],k+'m',v,used,seen)},{neg:p.tone<0,msg:pick(bank.vi[p.tone<0?1:0],k+'a',v,used,seen)}]
  if(seed(k)%2)out.push({neg:false,msg:pick(bank.vi[0],k+'b',v,used,seen)})
  p.comments=out.filter(c=>c.msg).map((c,i)=>({name:who('vi',p.id*7+i,taken),msg:c.msg,neg:c.neg,lang:'vi'}))
 }
 function vote(p,lang){
  const bank=B.vote[p.vote171?'win':'lose'][lang],used=new Set(),seen=recent(p),taken=new Set(),k=p.id+'-'+state().n
  p.comments=p.comments.map((c,i)=>({...c,name:who(lang,p.id*7+i,taken),msg:pick(bank,k+i,vars(p),used,seen)||c.msg,lang}))
 }
 // Giữ câu riêng theo ngữ cảnh của module gốc, chỉ thay câu đã xuất hiện ở các bài gần đây (và câu trùng trong bài).
 function refresh(p,bank,lang){
  const seen=recent(p),used=new Set(),k=p.id+'-'+state().n
  p.comments=p.comments.map((c,i)=>{
   if(c.msg.startsWith('📊')||!seen.has(c.msg)&&!used.has(c.msg)){used.add(c.msg);return c}
   const msg=pick(bank[c.neg?1:0],k+i,vars(p),used,seen)
   return msg?{...c,msg}:c
  })
 }
 function clubKind(t){
  if(/🏆/.test(t))return 'title'
  if(/✍️/.test(t))return 'move'
  if(/🔝/.test(t))return 'lead'
  if(/Believe|Không gì là không thể/.test(t))return 'upset'
  return 'rout'
 }
 // Một số bình luận của fan đội đối thủ dưới bài CLB thế giới.
 function world(p,lang){
  const kind=p.world152==='star'?null:clubKind(p.text)
  const bank=kind?B.club[kind][lang]:B.star[lang]
  if(seed(p.id+'jab')%3===0&&p.comments.length)p.comments[p.comments.length-1].neg=true
  rewrite(p,bank,vars(p),lang)
 }
 function fix(p){
  if(p.loyalty215||p.signing||p.personal214)return
  if(!p.comments?.length)return
  if(p.war197){
   const lang=p.lang,k=p.war197.k,home=k==='reply'||k==='loyal'
   const groups=home?['home','neutral','buy']:['buy','neutral','home']
   const used=new Set(),taken=new Set(),seen=recent(p)
   p.comments=p.comments.map((c,i)=>{
    const side=groups[i%3]
    return {...c,side,lang,name:who(lang,p.id*7+i,taken),msg:pick(B.war[side][lang],p.id+'war'+i,vars(p),used,seen)}
   })
   return
  }
  const lang=langOf(p)
  if(p.thread152)return thread(p,lang)
  if(p.world152)return world(p,lang)
  if(p.art==='result'&&!p.mine)return result(p)
  if(p.charity183)return rewrite(p,(/🌊/.test(p.text)?B.relief:B.charity)[lang],vars(p),lang)
  if(p.art==='kit'&&/\/10$/.test(p.text||''))return cup(p)
  if(p.meme152)return rewrite(p,B.meme[lang],vars(p),lang)
  if(p.vote171!=null)return vote(p,lang)
  if(p.clip171)return refresh(p,B.clip[lang],lang)
  if(p.celeb181!=null)return refresh(p,B.celeb[lang],lang)
  if(p.ms180)return rewrite(p,B.milestone[lang],vars(p),lang)
  if(p.brand182!=null)return rewrite(p,B.brand[lang],vars(p),lang)
  if(p.rival160){const rv=p.text.match(/vs\.? ([^:•\n]+?)(?::|•|$)/)?.[1]?.trim();return rewrite(p,B.rival[lang],vars(p,rv?{rv}:{}),lang)}
  if(p.art==='kit'&&/chào đón|welcome/i.test(p.text))return rewrite(p,B.welcome[lang],vars(p),lang)
  // Bài khác của người khác còn dùng câu chung chung cũ thì thay bằng kho chung đúng ngôn ngữ.
  if(!p.mine){
   const generic=new Set([...supporter,...critic,...crowd184()])
   if(p.comments.some(c=>generic.has(c.msg)))rewrite(p,B.general[lang],vars(p),lang)
  }
 }
 function crowd184(){return ['Cả hội ở '+g.city+' vẫn dõi theo bạn đấy!','Tôi thích xem số '+g.no+' ra sân hơn là trả lời báo chí.','Đọc xong lại muốn tới sân cổ vũ '+homeClub()+'.']}
 // Chạy trong render(): viết lại bài mới một lần.
 function sync(){
  if(!g||!M())return
  const s=state()
  for(const p of [...M().feed].reverse()){
   if(p.t184||p.id<=s.from)continue
   p.t184=1
   try{fix(p)}catch{}
   s.n++
  }
 }
 // Bình luận đến muộn (ngày hôm sau) dưới bài của bạn.
 function late(p){
  if(p.personal214)return personal214.late(p)
  const used=new Set(p.comments.map(c=>c.msg)),seen=recent(p),taken=new Set(p.comments.map(c=>c.name))
  if(p.war197)return {name:who(p.lang,p.id*13+g.day,taken),msg:pick(B.war.home[p.lang],p.id+'late',vars(p),used,seen),lang:p.lang,side:'home',neg:false}
  const msg=pick(p.tone<0?B.late.lateNeg:B.late.vi,p.id+'late'+g.day,vars(p),used,seen)
  return {name:who('vi',p.id*13+g.day,taken),msg,neg:p.tone<0}
 }
 function validate(p){
  const s=p.talk184;if(s===undefined)return
  if(!s||typeof s!=='object'||!Number.isSafeInteger(s.from)||s.from<0||!Number.isSafeInteger(s.n)||s.n<0)throw Error()
 }
 return {sync,fix,late,validate,state,banks:B,names}
})()
