// V0.20.1 • Chữ cho heat201 (04r-heat.js): sóng tin, tin đồn leo thang, khẩu chiến dưới bài, câu trả lời sau trận lên báo sáng hôm sau.
// Biến: {p} tên, {no} số áo, {club} CLB, {rival} đối thủ, {line} tỉ số, {r} điểm, {feat} đóng góp, {city} quê, {outlet} tòa soạn, {q} câu trả lời.
// Câu còn biến chưa có giá trị sẽ bị bỏ.
const heat201text={
 // Nhóm sự kiện lớn tạo sóng tin.
 groups:{star:'good',trophy:'good',nationHero:'good',streak:'good',slump:'bad',nationFlop:'bad',poor:'bad',scandal:'drama'},
 // Sóng 1: báo lá cải đưa tin nhanh ngay lập tức.
 flash:{
  vi:{
   good:[['⚡ NÓNG: {p} vừa làm nổ tung mạng xã hội','Chưa đầy một giờ sau trận {line}, tên số {no} đã lên đầu xu hướng. Bài phân tích chi tiết sẽ có vào sáng mai.'],
    ['⚡ VỪA XONG: {feat}, {r}/10 cho {p}','Tin nhanh từ sân: {p} là cái tên được nhắc nhiều nhất sau trận {line}. Fan {club} đang ăn mừng khắp các hội nhóm.'],
    ['⚡ CẢ MẠNG ĐANG GỌI TÊN SỐ {no}','Clip của {p} vượt mặt mọi tin tức khác trong tối nay. Chúng tôi sẽ cập nhật thêm phản ứng của người hâm mộ.']],
   bad:[['⚡ NÓNG: {p} hứng bão chỉ trích','Vừa hết trận {line}, phần bình luận dưới các trang của {club} đã ngập tiếng chê. Số {no} chỉ được {r}/10.'],
    ['⚡ VỪA XONG: đêm đáng quên của số {no}','{r}/10 cho {p} sau trận {line}. Các diễn đàn đang mổ xẻ từng pha bóng hỏng.'],
    ['⚡ BÁO ĐỘNG ĐỎ: phong độ {p} chạm đáy?','Tin nhanh từ sân: khán đài {club} không giấu nổi thất vọng. Phân tích đầy đủ sẽ có trong số báo tới.']],
   drama:[['⚡ NÓNG: lùm xùm quanh {p} đang lan rất nhanh','Câu chuyện mới xuất hiện vài giờ nhưng đã có hàng nghìn lượt chia sẻ. Phía {club} chưa lên tiếng.'],
    ['⚡ VỪA RÒ RỈ: {p} vướng tranh cãi','Một nguồn tin thân cận với {club} xác nhận nội bộ đang “nóng”. Chúng tôi sẽ cập nhật liên tục.'],
    ['⚡ CHƯA AI KỊP ĐÍNH CHÍNH: số {no} lại gây chuyện?','Mạng xã hội chia làm hai phe chỉ trong một buổi tối. Mời bạn đọc theo dõi các diễn biến tiếp theo.']]
  },
  en:{
   good:[['⚡ BREAKING: {p} sets social media alight','Less than an hour after {line}, the number {no} is trending. Full analysis tomorrow morning.'],
    ['⚡ JUST IN: {feat}, {r}/10 for {p}','{p} is the only name anyone is talking about after {line}. {club} fans are celebrating everywhere.'],
    ['⚡ EVERYONE IS TALKING ABOUT NO. {no}','The {p} clips are outpacing every other story tonight. More fan reaction to follow.']],
   bad:[['⚡ BREAKING: {p} under fire','The final whistle in {line} had barely gone before the criticism started. Just {r}/10 for the number {no}.'],
    ['⚡ JUST IN: a night to forget for no. {no}','{r}/10 for {p} after {line}. The forums are replaying every mistake.'],
    ['⚡ RED ALERT: has {p} hit rock bottom?','{club} supporters are not hiding their frustration. Full analysis in our next edition.']],
   drama:[['⚡ BREAKING: the {p} row is spreading fast','The story is a few hours old and already has thousands of shares. {club} have not commented.'],
    ['⚡ LEAKED: {p} in the middle of a storm','A source close to {club} says the dressing room is tense. Live updates to follow.'],
    ['⚡ NO DENIAL YET: has no. {no} done it again?','Social media split into two camps in a single evening. Stay with us for the next twist.']]
  }
 },
 // Sóng 2: báo chuyên môn phân tích vào hôm sau.
 analysis:{
  vi:{
   good:[['Phân tích: vì sao {p} đang chơi hay đến vậy?','Một ngày sau trận {line}, nhìn lại băng hình mới thấy số {no} chọn vị trí rất thông minh. {feat} không đến từ may mắn.'],
    ['Sau cơn sốt: {p} có giữ được phong độ?','Điểm {r}/10 là con số đẹp. Câu hỏi bây giờ là {club} xây lối chơi quanh số {no} thế nào cho những trận khó.'],
    ['Mổ băng: ba điều làm nên trận đấu của {p}','Di chuyển không bóng, quyết định nhanh và sự bình tĩnh. {p} cho thấy cả ba trong trận {line}.']],
   bad:[['Phân tích: chuyện gì đang xảy ra với {p}?','Xem lại trận {line}, vấn đề của số {no} nằm ở khoảng cách đội hình hơn là ở đôi chân. {club} cần sửa từ hệ thống.'],
    ['Đừng vội kết luận về {p}','Một đêm {r}/10 không xóa đi cả quá trình. Nhưng ban huấn luyện {club} cần một câu trả lời trước trận tới.'],
    ['Mổ băng: những pha bóng khiến {p} bị chê','Các pha hỏng của số {no} đến từ việc nhận bóng trong thế bị kèm sát. Đây là chuyện chiến thuật nhiều hơn là thái độ.']],
   drama:[['Phân tích: lùm xùm của {p} ảnh hưởng thế nào tới {club}?','Phòng thay đồ cần sự yên tĩnh. Nếu câu chuyện kéo dài, người thiệt nhất vẫn là số {no}.'],
    ['Bình tĩnh nhìn lại câu chuyện của {p}','Một ngày sau, nhiều chi tiết lan truyền trên mạng không có nguồn rõ ràng. Người hâm mộ nên chờ lời giải thích chính thức.'],
    ['Khủng hoảng truyền thông: {p} nên làm gì lúc này?','Im lặng đôi khi là vàng, nhưng {club} cần lên tiếng trước khi tin đồn tự viết tiếp câu chuyện.']]
  },
  en:{
   good:[['Analysis: why is {p} playing this well?','A day after {line}, the tape shows how cleverly the number {no} found space. {feat} was no accident.'],
    ['After the hype: can {p} keep it going?','{r}/10 is a lovely number. The question is how {club} build around their number {no} in the tougher games.'],
    ['Tape study: three things behind the {p} show','Movement off the ball, quick decisions and calm. {p} showed all three in {line}.']],
   bad:[['Analysis: what is wrong with {p}?','Rewatch {line} and the problem is the spacing around the number {no}, not the legs. {club} need a system fix.'],
    ['Do not write off {p} just yet','One {r}/10 night does not erase a body of work. But the {club} staff need an answer before the next game.'],
    ['Tape study: the moments that cost {p}','Most of the errors came from receiving under heavy pressure. This is more tactical than attitude.']],
   drama:[['Analysis: how does the {p} row affect {club}?','Dressing rooms need calm. If this drags on, the number {no} loses most.'],
    ['A calmer look at the {p} story','A day later, many of the viral claims have no clear source. Fans should wait for an official word.'],
    ['Crisis PR: what should {p} do now?','Silence can be golden, but {club} need to speak before the rumours write the next chapter.']]
  }
 },
 // Sóng 3: trang CĐV phản ứng (bài mạng xã hội hôm sau).
 fans:{
  vi:{
   author:['Hội CĐV {club}','Khán Đài {club}','Góc Fan {club}'],
   good:['Ngủ một giấc dậy vẫn chưa hết sướng. Cảm ơn {p} vì trận {line}! 💚','Cả hội đang đặt in áo số {no}. Ai đăng ký thì bình luận nhé! 🙌','Sáng nay quán cà phê nào ở {city} cũng chiếu lại bàn của {p}.'],
   bad:['Trận {line} buồn thật. Nhưng hội mình không bỏ {p} đâu, cứ cố lên.','Hôm qua tệ, nói thẳng vậy. Mong số {no} tập luyện lại và trả lời trên sân.','Thôi đừng ném đá nữa anh em, {p} cần thời gian. Ai có ý kiến xây dựng thì góp nhé.'],
   drama:['Hội mình sẽ chờ {p} lên tiếng trước khi phán xét. Đừng tin vội mấy trang câu view.','Chuyện ngoài sân để CLB xử lý. Cuối tuần mình vẫn ra sân cổ vũ {club}.','Ai cũng có lúc sai. Nhưng {p} nợ người hâm mộ một lời giải thích.'],
   pos:['Chuẩn luôn, hội mình mãi ủng hộ!','Đi xem trận tới không anh em?','Thương số {no} quá 😭','Đọc mà nổi da gà.'],
   neg:['Thôi đừng tô hồng nữa.','Fan cuồng quá rồi đấy.','Tôi vẫn thấy chưa ổn đâu.','Để trận sau rồi nói.']
  },
  en:{
   author:['{club} Supporters Club','The {club} Stand','{club} Fan Zone'],
   good:['Slept on it and still buzzing. Thank you {p} for {line}! 💚','We are printing number {no} shirts for the whole group. Comment if you want one! 🙌','Every pub near the ground is still replaying that {p} moment.'],
   bad:['{line} hurt. But we do not abandon {p}. Keep going.','That was poor, no hiding from it. Train hard and answer on the pitch, number {no}.','Enough with the abuse, lads. {p} needs time. Constructive opinions only.'],
   drama:['We wait for {p} to speak before we judge. Ignore the clickbait pages.','Off-pitch stuff is for the club to handle. We are still at the ground this weekend.','Everyone makes mistakes. But {p} owes the fans an explanation.'],
   pos:['Spot on, we stay loyal!','Who is coming to the next game?','Love this number {no} 😭','Goosebumps reading this.'],
   neg:['Stop sugar-coating it.','Bit too blinkered for me.','Still not convinced.','Talk after the next game.']
  }
 },
 // Sóng 4: meme (hai ngày sau).
 meme:{
  vi:{
   author:['Meme Bóng Đá Việt','Cười Ra Nước Mắt FC','Hội Chế Ảnh Sân Cỏ'],
   good:['Hậu vệ đối phương sau khi nhìn thấy số {no}: 🏃💨','Tôi: cố gắng đi làm đúng giờ.\n{p} ở trận {line}: 😎','Khi bạn bảo “chơi nhẹ thôi” mà {p} nghe thành “{feat}”.'],
   bad:['{p} trận {line} như tôi lúc 3 giờ sáng: có mặt nhưng không có mặt 🫠','Khi Wi-Fi nhà bạn chậm, hãy nhớ tới phong độ của số {no} gần đây.','Hãy để {p} yên. Anh ấy đang bận… tìm lại chính mình 🧭'],
   drama:['PR {club} sáng nay: ☕🔥 “mọi thứ vẫn ổn”','Bình luận dưới mọi bài về {p} hôm nay: 🍿🍿🍿','Ai viết kịch bản cho {p} tuần này thế, cho xin chữ ký ✍️'],
   comments:['Đứng hình 5 giây 😂','Admin chế quá đỉnh.','Tag ngay thằng bạn fan {club}.','Cười mà không dám cười to.','Lưu lại để dùng mãi.','Ai đó cho admin tăng lương.']
  },
  en:{
   author:['Footy Memes Daily','Banter Factory FC','Terrace Jokes'],
   good:['Opposition defenders after seeing number {no}: 🏃💨','Me: trying to get to work on time.\n{p} in {line}: 😎','When someone says “take it easy” and {p} hears “{feat}”.'],
   bad:['{p} in {line} like me at 3am: present but not really there 🫠','When your Wi-Fi is slow, remember number {no} lately.','Leave {p} alone. He is busy… finding himself 🧭'],
   drama:['{club} PR team this morning: ☕🔥 “everything is fine”','The replies on every {p} post today: 🍿🍿🍿','Who is writing the script for {p} this week? Autograph please ✍️'],
   comments:['Frozen for 5 seconds 😂','Admin is on fire.','Tagging my {club} mate.','Laughing quietly at work.','Saving this forever.','Give the admin a raise.']
  }
 },
 // Tin đồn leo thang: giai đoạn 0 có thể, 1 đang đàm phán, 2 xác nhận. Tin sai bị báo khác bác bỏ.
 rumor:{
  vi:{
   0:[['Có thể: {rival} để mắt tới {p}?','{outlet} nghe phong thanh rằng tuyển trạch viên của {rival} đã xem số {no} thi đấu. Chưa có nguồn thứ hai xác nhận.'],
    ['Tin hành lang: {p} lọt tầm ngắm {rival}','Một người quen của ban lãnh đạo {rival} cho biết họ “rất thích” số {no}. {club} chưa bình luận.'],
    ['{rival} hỏi thăm {p}? Mới chỉ là tin đồn','Theo {outlet}, cái tên {p} xuất hiện trong danh sách theo dõi của {rival}. Mọi thứ còn ở giai đoạn rất sớm.']],
   1:[['ĐANG ĐÀM PHÁN: {rival} liên hệ phía {p}','{outlet} khẳng định hai bên đã có cuộc gọi đầu tiên. Người đại diện của số {no} chưa từ chối gặp mặt.'],
    ['NÓNG LÊN: {rival} chuẩn bị đề nghị cho {p}','Nguồn tin của {outlet} cho biết {rival} đã chuẩn bị hồ sơ về số {no}. {club} được cho là không muốn bán.'],
    ['Diễn biến mới vụ {p} – {rival}','Sau tin đồn tuần trước, {outlet} tiếp tục đưa tin hai bên đã trao đổi qua trung gian.']],
   2:[['✅ XÁC NHẬN: {rival} chính thức hỏi về {p}','Người đại diện của số {no} xác nhận {rival} đã gửi lời hỏi thăm chính thức. {outlet} đã đúng ngay từ đầu.'],
    ['✅ ĐÃ RÕ: {rival} thật sự muốn có {p}','Không còn là tin đồn: {rival} đã liên hệ chính thức với phía {p}. Quyết định giờ nằm ở số {no} và {club}.']],
   debunk:[['Tin vịt: {rival} phủ nhận quan tâm {p}','Người phát ngôn của {rival} nói chưa từng liên hệ với số {no}. Đây là lần thứ mấy {outlet} đưa tin sai?'],
    ['Đính chính: không có chuyện {rival} hỏi mua {p}','Kiểm tra từ nhiều nguồn cho thấy câu chuyện {outlet} đưa ra không có cơ sở. {club} cũng xác nhận chưa nhận được liên hệ nào.']],
   debunkTag:'Kiểm chứng'
  },
  en:{
   0:[['Could {rival} be watching {p}?','{outlet} has heard that {rival} scouts watched the number {no}. No second source yet.'],
    ['Corridor talk: {p} on the {rival} radar','Someone close to the {rival} board says they “really like” the number {no}. {club} declined to comment.'],
    ['{rival} asking about {p}? Just a rumour for now','According to {outlet}, {p} is on a {rival} watch list. It is very early days.']],
   1:[['IN TALKS: {rival} contact the {p} camp','{outlet} says the first call has happened. The agent of the number {no} has not ruled out a meeting.'],
    ['HEATING UP: {rival} prepare an approach for {p}','Sources tell {outlet} that {rival} have a full file on the number {no}. {club} are said to be reluctant sellers.'],
    ['New twist in the {p} – {rival} story','After last week, {outlet} reports the two sides have spoken through intermediaries.']],
   2:[['✅ CONFIRMED: {rival} make official enquiry for {p}','The agent of the number {no} confirms an official enquiry from {rival}. {outlet} had it right from day one.'],
    ['✅ IT IS REAL: {rival} want {p}','No longer a rumour: {rival} have officially contacted the {p} camp. The decision now sits with the number {no} and {club}.']],
   debunk:[['Fake news: {rival} deny interest in {p}','A {rival} spokesperson says there has been no contact with the number {no}. How many times has {outlet} got it wrong?'],
    ['Correction: no {rival} move for {p}','Checks with several sources show the {outlet} story had no basis. {club} confirm they received no approach.']],
   debunkTag:'Fact check'
  },
  // Lựa chọn của người chơi khi đọc tin đồn.
  believe:['Tin nguồn này','Bàn tán cùng CĐV • +3 tranh cãi • Đúng thì được khen tinh ý, sai thì bị cười'],
  doubt:['Không tin','Bình tĩnh chờ xác nhận • Sai thì được khen tỉnh táo'],
  block:['Chặn tin đồn từ {outlet}','Không theo các tin đồn sau của tòa soạn này'],
  unblock:['Bỏ chặn {outlet}','Theo lại tin đồn của tòa soạn này']
 },
 // Khẩu chiến dưới bài kết quả: r CĐV đối thủ, h CĐV nhà, n trung lập.
 argue:{
  vi:{
   names:{r:['Ultras {rival}','Fan cứng {rival}','{rival} Mãi Đỉnh','Khán đài khách {rival}'],h:['CĐV {club} chính hiệu','Hội {club} Quê Nhà','Áo số {no} 🔥','Fan {club} từ bé'],n:['Người xem trung lập','Góc khách quan','Dân mê bóng']},
   win:{r:['Thắng nhờ trọng tài thôi, có gì mà ăn mừng.','{club} ăn may, lượt về biết tay.','Cả trận chỉ được vài pha, ăn mừng như vô địch.','Sân nhà mà thắng có thế, chưa phục.','Hôm nay đội tôi thiếu người thôi, đủ quân là khác.'],
    h:['Thua thì nhận đi bạn ơi, {line} rõ ràng.','Lượt về cứ đến, khán đài mình chờ sẵn.','Trọng tài nào? Xem lại {feat} của số {no} đi.','Đội bạn thua là tại trọng tài, thắng là tại tài năng. Quen rồi.','Thiếu người hay đủ người thì tỉ số vẫn là {line}.'],
    r2:['Để xem cuối mùa ai đứng trên.','Một trận thì nói làm gì.','Bọn mình thua người chứ không thua tinh thần.'],
    n:['Công bằng mà nói {club} xứng đáng thắng.','Hai bên bình tĩnh, bóng đá thôi mà.','Trận hay, cãi nhau làm gì.','Đọc bình luận còn vui hơn xem trận.']},
   loss:{r:['{p} đâu rồi? Hôm nay tàng hình à 😂','Về tập thêm đi rồi hẵng lên mạng.','{line}. Hết chuyện để nói chưa?','Mời {club} về đá giải hạng dưới cho vừa sức.','Bàn thua thứ mấy rồi? Đếm không xuể 😂'],
    h:['Thắng một trận đã vào đây cà khịa, có thấy đội bạn cũng run không?','Cứ cười đi, lượt về trả đủ.','Bọn tôi thua nhưng không bỏ đội.','Thắng được một trận mà tưởng vô địch rồi à?','Chờ đến trận gặp lại rồi hẵng nói to.'],
    r2:['Lượt về cũng vậy thôi.','Nói cứng thế thôi chứ trong lòng buồn.','Fan {club} lúc nào cũng có lý do.'],
    n:['Thua là thua, nhưng mỉa mai nhau làm gì.','{club} đá chưa tới, nhận thì hơn.','Đá bóng có thắng có thua, giữ văn hóa nhé.','Hai đội đều có lúc hay lúc dở, mùa còn dài.']},
   draw:{r:['Hòa là may cho {club} rồi.','Đội chúng tôi đáng ra phải thắng.','{p} được nâng quá đà.','Một điểm mà ăn mừng như thắng, đúng là {club}.'],
    h:['May á? Xem lại thống kê đi.','Hòa trên sân khách còn vui hơn bạn thắng.','Số {no} đá thế mà bảo được nâng?','Ai ăn mừng đâu, bạn tự tưởng tượng đấy.'],
    r2:['Cứ chờ lượt về.','Thống kê không ghi bàn được đâu.','Ừ thì hòa, nhưng ai sợ ai.'],
    n:['Một điểm cho mỗi bên là công bằng.','Trận này hai đội đều có lỗi.','Cãi nhau không đổi được tỉ số.']},
   join:[
    ['Bênh CĐV nhà','Cảm ơn anh em đã luôn đứng về phía {club}. Trên sân bọn mình sẽ trả lời tiếp.','+CĐV nhà • +3 tranh cãi'],
    ['Cà khịa đối thủ','Hẹn {rival} trận lượt về. Lần này nhớ mang theo khăn giấy nhé 😉','+10 tranh cãi • CĐV đối thủ ghét hơn • Có thể lên báo'],
    ['Kêu gọi bình tĩnh','Bóng đá là để vui. Mong hai bên tôn trọng nhau, hẹn gặp ở trận tới.','+2 uy tín • −3 tranh cãi • Người trung lập quý hơn']],
   after:[['h','Số {no} lên tiếng rồi kìa! 💪','Cầu thủ mà chịu vào nói chuyện với fan, quý thật.'],['r','Được, lượt về gặp nhau. Đừng trốn.','Cầu thủ mà vào cà khịa, mất hình ảnh quá.'],['n','Đấy, cầu thủ còn văn minh hơn fan.','Người chơi đã lên tiếng, mọi người dừng ở đây nhé.']],
   title:'🔥 Khẩu chiến dưới bài',join0:'Vào cuộc tranh luận',joined:'Bạn đã tham gia cuộc tranh luận này.'
  },
  en:{
   names:{r:['{rival} Ultras','Die-hard {rival}','{rival} Forever','{rival} Away End'],h:['True {club} Fan','{club} Home End','Number {no} 🔥','{club} Since Birth'],n:['Neutral Viewer','Fair Comment','Football Nerd']},
   win:{r:['Won thanks to the ref, nothing to celebrate.','{club} got lucky, wait for the return game.','A few chances all game and they celebrate like champions.','A home win like that? Not impressed.','We were missing half the team, full squad is a different story.'],
    h:['Just accept it mate, {line} says it all.','Bring on the return game, we will be waiting.','What ref? Watch the {feat} from number {no} again.','When you lose it is the ref, when we win it is luck. Classic.','Full squad or not, the score is still {line}.'],
    r2:['We will see who is higher at the end.','One game means nothing.','We lost the game, not the spirit.'],
    n:['To be fair {club} deserved it.','Calm down both sides, it is only football.','Good game, no need to fight.','The comments are better than the match.']},
   loss:{r:['Where was {p}? Invisible today 😂','Go train more before you post.','{line}. Anything left to say?','{club} should try the league below.','Lost count of the goals conceded 😂'],
    h:['One win and you come here to gloat? Your lot looked nervous too.','Laugh now, we will pay you back.','We lost but we never abandon the team.','One win and you think you are champions?','Shout that again after the return game.'],
    r2:['Same result next time.','Talking tough but hurting inside.','{club} fans always have an excuse.'],
    n:['A loss is a loss, but no need for the mockery.','{club} were not good enough, better to admit it.','Win some, lose some, keep it respectful.','Both teams have had good and bad days, long season.']},
   draw:{r:['A draw was lucky for {club}.','We should have won that.','{p} is so overrated.','Celebrating a point like a win, typical {club}.'],
    h:['Lucky? Check the stats.','A draw away from home beats your wins.','Overrated? Watch number {no} again.','Nobody is celebrating, you are imagining things.'],
    r2:['Wait for the return game.','Stats do not score goals.','Fine, a draw, but nobody fears you.'],
    n:['A point each is fair.','Both teams made mistakes.','Arguing will not change the score.']},
   join:[
    ['Back the home fans','Thanks for always standing with {club}. We will keep answering on the pitch.','+Home fans • +3 heat'],
    ['Wind up the rivals','See you in the return game, {rival}. Bring tissues this time 😉','+10 heat • Rival fans dislike you more • May make the papers'],
    ['Call for calm','Football is for fun. Respect each other, see you at the next game.','+2 reputation • −3 heat • Neutrals like you more']],
   after:[['h','Number {no} has spoken! 💪','Love it when players talk to the fans.'],['r','Fine, see you in the return game. Do not hide.','Players winding up fans, bad look.'],['n','See, the player is more civilised than the fans.','The player has spoken, let us end it here.']],
   title:'🔥 Comment war',join0:'Join the argument',joined:'You already joined this argument.'
  },
  // Bài báo lá cải khi bạn cà khịa CĐV đối thủ.
  press:{vi:['{p} khẩu chiến với CĐV {rival} trên mạng','Sau trận {line}, số {no} vào phần bình luận và cà khịa fan {rival}. Bình luận của anh nhận hàng nghìn lượt thả cảm xúc.'],
   en:['{p} trades jabs with {rival} fans online','After {line}, the number {no} went into the comments to wind up {rival} supporters. Thousands of reactions followed.']}
 },
 // Câu trả lời sau trận lên báo sáng hôm sau: 0 khiêm tốn, 1 tự tin, 2 đá xoáy.
 quote:{
  vi:{
   0:[['“{q}” — sự khiêm tốn của {p} được khen','Một ngày sau trận {line}, câu trả lời của số {no} được nhiều trang chia sẻ lại như một hình mẫu.'],
    ['Báo sáng: {p} chọn nói về tập thể','Không nói nhiều về mình, {p} dành lời cho cả {club}. Người hâm mộ đánh giá cao thái độ ấy.']],
   1:[['“{q}” — {p} tự tin đến mức nào?','Câu nói của số {no} sau trận {line} được chia sẻ mạnh. Có người khen bản lĩnh, có người thấy hơi quá.'],
    ['Báo sáng: {p} không ngại nhận mình hay','{r}/10 và một câu trả lời tự tin. Fan {club} thích, người trung lập còn chờ thêm.']],
   2:[['“{q}” — {p} đá xoáy {rival}','Câu nói của số {no} sau trận {line} đang được fan {rival} chia sẻ kèm hàng nghìn bình luận giận dữ.'],
    ['Lời cà khịa của {p} khiến {rival} nổi sóng','Một ngày sau trận {line}, câu trả lời của {p} trở thành tâm điểm. Trận gặp lại {rival} giờ chắc chắn sẽ nóng.']],
   backfire:[['Đá xoáy {rival} sau khi thua, {p} bị cười chê','Câu “{q}” sau trận {line} khiến chính fan {club} cũng ngại. Mạng xã hội không tha cho số {no}.']]
  },
  en:{
   0:[['“{q}” — {p} praised for humility','A day after {line}, the answer from the number {no} is being shared as a model response.'],
    ['Morning papers: {p} talks about the team','{p} said little about himself and plenty about {club}. Fans appreciated it.']],
   1:[['“{q}” — just how confident is {p}?','The line from the number {no} after {line} is everywhere. Some call it character, some call it too much.'],
    ['Morning papers: {p} not shy about his game','{r}/10 and a confident answer. {club} fans loved it, neutrals want more.']],
   2:[['“{q}” — {p} takes a swipe at {rival}','The comment from the number {no} after {line} is being shared by angry {rival} fans.'],
    ['{p} jab sets {rival} fans off','A day after {line}, the {p} answer is the talk of the league. The next meeting with {rival} will be spicy.']],
   backfire:[['{p} mocked after jab at {rival} in defeat','“{q}” after {line} embarrassed even {club} fans. Social media has not been kind.']]
  },
  // Phản hồi của CĐV đối thủ trên mạng sau lời đá xoáy.
  rivalPost:{vi:['Câu “{q}” sẽ được khán đài chúng tôi nhớ lâu. Hẹn số {no} ở trận tới.','Cầu thủ {club} giỏi nói hơn giỏi đá. Chờ xem nhé {p}.'],
   en:['“{q}” Our stand will remember that. See you next time, number {no}.','{club} players talk better than they play. We will see, {p}.']},
  rivalAuthor:{vi:'Ultras {rival}',en:'{rival} Ultras'}
 },
 // Câu trả lời đá xoáy thêm vào phỏng vấn sau trận.
 jab:{
  line:{win:'{rival} nói nhiều trước trận, nhưng trên sân thì không.',loss:'Hôm nay {rival} gặp may. Lượt về sẽ khác.',draw:'{rival} nên mừng vì có được một điểm.'},
  label:'Đá xoáy đối thủ'
 }
}
