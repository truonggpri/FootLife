// V0.19.9 • Chữ bổ sung cho báo chí và mạng xã hội. Chỉ chứa dữ liệu, không chứa logic (logic ở 04p-voices.js).
// Biến giống press81 và feed82text, thêm các biến ngữ cảnh do voice199.ctx() tính:
// {pos} hạng hiện tại, {pts} điểm, {apps} số trận mùa này, {tot} tổng số pha đóng góp mùa này, {unit} đơn vị (bàn thắng, kiến tạo…),
// {unitEn} đơn vị tiếng Anh, {avg} điểm trung bình 5 trận, {value} giá trị (tiếng Việt), {valueEn} giá trị (tiếng Anh), {coach} HLV,
// {posEn} hạng tiếng Anh (3rd), {age} tuổi, {fans} người theo dõi. Câu nào còn biến chưa có giá trị thì bị bỏ, nên viết thoải mái.
// Báo và tài khoản mới chỉ được THÊM VÀO CUỐI danh sách của press81.outlets và feed82text.accounts vì bản lưu ghi theo chỉ số.
const voice199text={
 // Tòa soạn mới: [tên, ngôn ngữ, giọng gốc (tabloid/analyst/warm, dùng cho quan hệ báo chí), chuyên mục]
 // Chuyên mục: gossip đời tư và hậu trường, insider tin chuyển nhượng, column bình luận gai góc.
 outlets:[
  ['Hậu Trường Sân Cỏ','vi','tabloid','gossip'],
  ['Góc Chuyển Nhượng','vi','tabloid','insider'],
  ['Bút Chiến Thể Thao','vi','analyst','column'],
  ['Backpage Gossip','en','tabloid','gossip'],
  ['The Transfer Desk','en','tabloid','insider'],
  ['The Hot Take Column','en','analyst','column']
 ],
 // Sự kiện mà mỗi chuyên mục thích viết.
 beats:{
  gossip:['star','poor','slump','scandal','move','trophy','transfer','rank'],
  insider:['transfer','approach','loyal','move','bench','rank'],
  column:['star','poor','streak','slump','bench','scandal','nationHero','nationFlop','trophy','loyal']
 },
 // Tài khoản mạng xã hội mới: [tên, ngôn ngữ ('club' theo ngôn ngữ CLB), loại]
 accounts:[
  ['Thống Kê Sân Cỏ','vi','stats'],
  ['Numbers Don\u2019t Lie FC','en','stats'],
  ['Tin Độc Quyền 24/7','vi','insider'],
  ['The Inside Line','en','insider'],
  ['Hội Anti {club}','vi','rivalfan'],
  ['Anti-{clubTag} Ultras','en','rivalfan'],
  ['Tự Hào {city} Quê Mình','vi','home'],
  ['Phông Bạt Sân Cỏ','vi','kol'],
  ['Main Character Football','en','kol']
 ],
 kinds:{stats:'Tài khoản thống kê',insider:'Nguồn tin chuyển nhượng',rivalfan:'Anti-fan',home:'Trang quê nhà',kol:'Người có ảnh hưởng'},
 // Bài báo bổ sung: [sự kiện][ngôn ngữ][giọng hoặc chuyên mục] = [[tiêu đề, nội dung], ...]
 articles:{
  star:{
   vi:{
    tabloid:[['KHÔNG THỂ CẢN NỔI: {p} hủy diệt {rival}','Trận {line} là sân khấu của riêng số {no}. {feat}, {r}/10 và một khán đài hát vang tên anh suốt 90 phút.'],
     ['Số {no} hóa “quái vật”, {rival} ôm hận','Hàng thủ {rival} đã có một đêm ác mộng. {p} có {feat} và được chấm {r}/10. Dân mạng gọi đây là “màn trình diễn của mùa”.']],
    analyst:[['Giải mã màn trình diễn {r}/10 của {p}','{feat} chưa nói hết. Số {no} liên tục nhận bóng ở khoảng trống giữa hai tuyến và gần như không mất bóng trong trận {line}.'],
     ['{p}: khi đẳng cấp lên tiếng','Trận {line} cho thấy {club} phụ thuộc vào số {no} nhiều thế nào. {feat}, {r}/10, hiệu quả ở mọi khu vực.']],
    warm:[['Cả {city} thức trắng vì {p}','{feat} và {r}/10 trong màu áo {club}. Ở quê nhà, quán xá còn sáng đèn đến tận khuya.'],
     ['{p} viết tiếp câu chuyện đẹp','Một đêm nữa người con {city} làm khán giả {club} đứng dậy vỗ tay. {feat}, {r}/10.']],
    gossip:[['Hậu trường đêm thăng hoa của {p}','Sau {feat} trước {rival}, số {no} là người cuối cùng rời phòng thay đồ. Nghe nói điện thoại của anh “nổ” tin nhắn cả đêm.']],
    column:[['Đừng gọi {p} là “tài năng trẻ” nữa','{r}/10 trước {rival}. Cầu thủ này đã là trụ cột thực sự. Ai còn nghi ngờ thì nên xem lại trận {line}.'],
     ['{club} phải xây đội quanh {p}','{feat} trong trận {line}. Mọi kế hoạch của {club} từ giờ nên bắt đầu bằng cái tên số {no}.']]
   },
   en:{
    tabloid:[['{p} DESTROYS {rival}','A {r}/10 masterclass in the {line} game. {featEn}. The stands could not stop singing the name of number {no}.'],
     ['UNSTOPPABLE {p}','{rival} had no answer. {featEn} and a {r}/10 rating. Social media is calling it the performance of the season.'],
     ['{rival} LEFT IN TATTERS by {p}','Number {no} tore through {rival} in the {line} game. {featEn}, {r}/10, and a defence that will want to forget the night.']],
    analyst:[['Breaking down {p}\u2019s {r}/10','{featEn} tells only part of the story. Number {no} kept finding space between the lines and rarely gave the ball away in the {line} game.'],
     ['The details behind {p}\u2019s big night','Smart runs, quick decisions and a {r}/10 rating. {club} built their best attacks through number {no} in the {line} game.'],
     ['Why {rival} could not handle {p}','{featEn} and constant movement. Every time {rival} stepped up, number {no} found the space behind them.']],
    warm:[['A night to remember for {p}','{featEn} and {r}/10 for {club}. Back home in Vietnam, fans stayed up late to celebrate.'],
     ['{p} lights up {club} again','{featEn} and a {r}/10 rating. Vietnam\u2019s rising star keeps winning new fans in the stands.']],
    gossip:[['Inside {p}\u2019s big night','After {featEn} against {rival}, number {no} was the last to leave the dressing room. Word is the phone did not stop buzzing.']],
    column:[['Stop calling {p} a prospect','A {r}/10 against {rival}. This is a key player now, and anyone still doubting should rewatch the {line} game.']]
   }
  },
  poor:{
   vi:{
    tabloid:[['THẢM HỌA: số {no} gây thất vọng tràn trề','{r}/10 trong trận {line}. Fan {club} rời sân sớm và cả mạng xã hội chỉ bàn về một cái tên.'],
     ['{p} “mất tích” trong trận {line}','Không cú sút, không đột biến. {r}/10 là điểm số khiến số {no} khó ngủ đêm nay.']],
    analyst:[['{p} bị {rival} bắt bài','{r}/10. Đối thủ chủ động khóa hướng nhận bóng quen thuộc, và số {no} không tìm được lời giải trong trận {line}.']],
    warm:[['Một ngày buồn của {p}','{r}/10 trước {rival}. Ở {city}, người thân vẫn nhắn: “Thua trận này, mình thắng trận sau”.']],
    gossip:[['Lộ biểu cảm khó chịu của {p} sau trận','Máy quay bắt được cảnh số {no} lắc đầu rời sân sau trận {line}. Fan đang đoán anh bực ai.']],
    column:[['{p} cần bớt mạng xã hội, thêm tập luyện','{r}/10 trước {rival} không phải tai nạn. Một cầu thủ của {club} phải ổn định hơn thế.'],
     ['Đã đến lúc cho {p} ngồi ngoài?','{r}/10 trong trận {line}. Một tuần trên ghế dự bị đôi khi là liều thuốc tốt nhất.']]
   },
   en:{
    tabloid:[['NIGHTMARE for {p}','A {r}/10 shocker in the {line} game. The {club} faithful headed for the exits early.']],
    analyst:[['How {rival} shut down {p}','{r}/10. The usual receiving lanes were blocked, and number {no} never found a way into the {line} game.']],
    warm:[['A tough day for {p}','{r}/10 against {rival}. There will be better days for number {no}.']],
    gossip:[['{p} storms off after {rival} defeat','Cameras caught number {no} shaking his head on the way off. Fans are already guessing who he was annoyed with.']],
    column:[['Time to drop {p}?','{r}/10 in the {line} game. Sometimes a week on the bench is the best medicine.']]
   }
  },
  streak:{
   vi:{
    tabloid:[['{n} TRẬN BÙNG NỔ: {p} là “hàng nóng” nhất lúc này','Số {no} đang chơi như lên đồng. Các tuyển trạch viên được cho là đã có mặt trên khán đài.']],
    analyst:[['Bí mật sau chuỗi {n} trận của {p}','Không chỉ là cảm hứng. Số {no} chọn vị trí tốt hơn, chạm bóng ít hơn mà hiệu quả hơn.']],
    warm:[['{p} và những ngày tháng rực rỡ','{n} trận liền chơi hay. Người hâm mộ {city} đang sống những ngày vui nhất.']],
    column:[['{p} đã đủ tầm lên tuyển chưa? Câu trả lời là CÓ','{n} trận liên tiếp đỉnh cao. Không còn lý do gì để bỏ qua số {no} của {club}.']]
   },
   en:{
    tabloid:[['{p} IS ON FIRE','{n} brilliant games in a row. Scouts are reportedly taking notes.']],
    analyst:[['Inside {p}\u2019s {n}-game run','Better positioning, fewer touches, more end product. This is a player maturing fast.']],
    warm:[['{p}\u2019s dream run continues','{n} excellent games in a row for number {no} at {club}.']],
    column:[['{p} is the real deal','{n} straight top performances. The debate is over.']]
   }
  },
  slump:{
   vi:{
    tabloid:[['{p} ĐANG “TẮT ĐIỆN”?','{n} trận liền lặn mất tăm. Có tin đồn số {no} đang gặp chuyện ngoài sân cỏ.'],
     ['Báo động đỏ cho {p}','{n} trận dưới chuẩn liên tiếp. Fan {club} bắt đầu mất kiên nhẫn.']],
    analyst:[['Ba vấn đề khiến {p} sa sút','{n} trận kém. Số {no} chạm bóng ít hơn, mất bóng nhiều hơn và hiếm khi có mặt ở khu vực quyết định.']],
    warm:[['Rồi {p} sẽ trở lại','{n} trận khó khăn không xóa được những gì số {no} đã làm cho {club}. Quê nhà {city} vẫn đợi.']],
    gossip:[['Chuyện gì đang xảy ra trong đời tư {p}?','{n} trận phong độ kém. Người quen tiết lộ số {no} dạo này ít ra ngoài, ít đăng bài.']],
    column:[['{p} không thể mãi dựa vào danh tiếng','{n} trận kém liên tiếp. Bóng đá đỉnh cao không chờ đợi ai, kể cả số {no}.']]
   },
   en:{
    tabloid:[['{p} HITS THE WALL','{n} poor games in a row. Rumours of off-field issues are swirling.']],
    analyst:[['Three reasons behind the {p} slump','{n} poor games. Fewer touches, more turnovers and rarely in the areas that matter.']],
    warm:[['{p} will be back','{n} difficult games do not erase what number {no} has done for {club}.']],
    gossip:[['What\u2019s going on with {p}?','{n} poor games. Friends say number {no} has been keeping a low profile lately.']],
    column:[['{p} cannot live on reputation','{n} poor games in a row. Elite football waits for nobody.']]
   }
  },
  bench:{
   vi:{
    tabloid:[['Rạn nứt giữa {p} và HLV {coach}?','{n} trận liền ngồi dự bị. Có người thấy số {no} bỏ về sớm sau buổi tập.'],
     ['{p} bị “bỏ rơi” ở {club}','{n} trận không đá chính. Người đại diện được cho là đã liên hệ vài CLB.']],
    analyst:[['Vì sao HLV {coach} chưa tin {p}?','{n} trận dự bị. Có thể đây là vấn đề chiến thuật hơn là phong độ.']],
    warm:[['{p} vẫn kiên nhẫn ở {club}','{n} trận dự bị, nhưng số {no} vẫn là người đến sân tập sớm nhất.']],
    insider:[['Độc quyền: {p} có thể rời {club} theo dạng cho mượn','{n} trận ngồi ngoài khiến phía cầu thủ sốt ruột. Ít nhất hai CLB đã hỏi thăm tình hình.']],
    column:[['{club} đang lãng phí {p}','{n} trận dự bị cho một cầu thủ như số {no} là điều khó hiểu.']]
   },
   en:{
    tabloid:[['{p} and {coach}: rift or rotation?','{n} games on the bench. Number {no} was reportedly first to leave training.']],
    analyst:[['Why {coach} is not starting {p}','{n} games as a substitute. This looks tactical rather than form-related.']],
    warm:[['{p} stays patient','{n} games on the bench, but still the first one at training.']],
    insider:[['Exclusive: {p} loan move possible','{n} games out of the side. At least two clubs have asked about availability.']],
    column:[['{club} are wasting {p}','{n} games on the bench for a player like this makes no sense.']]
   }
  },
  transfer:{
   vi:{
    tabloid:[['BOM TẤN? {rival} nhắm {p}','Tuyển trạch viên của {rival} xuất hiện liên tục trên khán đài. Fan {club} lo sốt vó.'],
     ['{p} sắp đổi đời?','{rival} được cho là sẵn sàng tăng gấp đôi lương cho số {no}. Phòng thay đồ {club} xôn xao.']],
    analyst:[['{p} đến {rival}: hợp lý hay mạo hiểm?','Về chuyên môn, số {no} sẽ có thêm cạnh tranh. Nhưng {club} cũng đang xây đội quanh anh.']],
    warm:[['Gia đình {p} nói gì về tin đồn?','Người thân ở {city} chỉ cười: “Đi đâu cũng được, miễn là con vui”.']],
    gossip:[['Bạn gái tin đồn lộ manh mối {p} sắp đi','Một bài đăng vô tình ở thành phố của {rival} khiến dân mạng phát cuồng.']],
    insider:[['Nguồn tin: {rival} đã liên hệ phía {p}','Cuộc gọi đầu tiên đã diễn ra. Chưa có lời đề nghị chính thức, nhưng {rival} rất nghiêm túc.'],
     ['{rival} đưa {p} vào danh sách số một','Theo nguồn tin riêng, số {no} là ưu tiên hàng đầu của {rival} ở kỳ chuyển nhượng tới.']]
   },
   en:{
    tabloid:[['{rival} PLOT {p} RAID','Scouts in the stands again. {club} fans are bracing for a bid.']],
    analyst:[['Would {rival} be the right move for {p}?','More competition, bigger stage. But {club} are building around number {no}.']],
    warm:[['{p}\u2019s family laugh off rumours','Back home in Vietnam: “Wherever he goes, we just want him happy”.']],
    gossip:[['Clue sends {p} transfer rumours wild','An innocent post from {rival}\u2019s city has fans convinced a move is on.']],
    insider:[['Sources: {rival} make contact over {p}','First calls have been made. No formal offer yet, but {rival} are serious.'],
     ['{p} top of {rival}\u2019s list','Number {no} is understood to be the priority target for {rival} next window.']]
   }
  },
  approach:{
   vi:{
    insider:[['Chi tiết lời đề nghị {n} của {rival} cho {p}','Theo nguồn tin, gói hợp đồng gồm lương cao hơn và vai trò trụ cột. {club} có 72 giờ để trả lời.']]
   },
   en:{
    insider:[['Details of {rival}\u2019s {n} bid for {p}','A bigger salary and a starring role. {club} have 72 hours to respond.']]
   }
  },
  loyal:{
   vi:{
    insider:[['Phía {p} xác nhận từ chối {rival}','Người đại diện nói: “Anh ấy muốn hoàn thành dự án ở {club}”.']],
    column:[['{p} dạy cả làng bóng một bài học về lòng trung thành','Từ chối {rival} giữa mùa không phải ai cũng dám làm.']]
   },
   en:{
    insider:[['{p}\u2019s camp confirm {rival} rejection','The agent: “He wants to finish the project at {club}”.']],
    column:[['{p} gives football a lesson in loyalty','Turning down {rival} mid-season takes real character.']]
   }
  },
  scandal:{
   vi:{
    tabloid:[['DRAMA: {p} lại lên sóng','Mạng xã hội bùng nổ sau ồn ào mới nhất của số {no}. Phòng truyền thông {club} được cho là làm việc xuyên đêm.'],
     ['Cả mạng chia phe vì {p}','Một nửa bảo vệ, một nửa đòi kỷ luật. Câu chuyện quanh số {no} chưa có dấu hiệu hạ nhiệt.']],
    analyst:[['Ồn ào ngoài sân và cái giá của {p}','Lịch sử cho thấy cầu thủ bị bủa vây bởi tin đồn thường sa sút. {club} cần hành động sớm.']],
    warm:[['Hãy để {p} được giải thích','Trước khi kết luận, người hâm mộ {city} mong mọi người cho số {no} một cơ hội.']],
    gossip:[['Toàn cảnh ồn ào của {p}','Từ bài đăng bị xóa tới dòng trạng thái khó hiểu, đây là tất cả những gì dân mạng đã “đào” được.'],
     ['Người trong cuộc lên tiếng về {p}','Một người bạn của số {no} khẳng định: “Mọi chuyện không như mọi người nghĩ”.']],
    column:[['{p} cần trưởng thành, ngay lập tức','Tài năng không phải tấm khiên. Cầu thủ của {club} phải hiểu mình là hình mẫu.']]
   },
   en:{
    tabloid:[['{p} DRAMA EXPLODES','Social media is in meltdown after the latest {p} row. The {club} press office is working overtime.']],
    analyst:[['The real cost of the {p} saga','Players caught in off-field noise tend to dip. {club} must act fast.']],
    warm:[['Let {p} explain','Fans back home ask for patience before anyone judges the young player.']],
    gossip:[['The full {p} story','From deleted posts to cryptic captions, here is everything the internet has dug up.']],
    column:[['{p} needs to grow up, now','Talent is not a shield. A {club} player is a role model.']]
   }
  },
  move:{
   vi:{
    tabloid:[['ĐÃ XONG! {p} chính thức là người của {club}','Áo số {no} đã được in. Fan {old} đang đốt áo đấu cũ trên mạng.']],
    analyst:[['{club} có gì sau khi đón {p}?','Rời {old}, số {no} mang tới khả năng đột biến mà {club} còn thiếu.']],
    warm:[['{city} tiễn {p} lên đường','Từ {old} tới {club}, người con {city} bắt đầu chương mới.']],
    gossip:[['Hé lộ ngày đầu của {p} ở {club}','Bữa tối chào mừng, căn hộ mới, chiếc xe mới. Đây là ngày đầu tiên của số {no}.']],
    insider:[['Toàn bộ chi tiết vụ {p} rời {old}','Thời hạn hợp đồng, điều khoản và hậu trường những cuộc gọi cuối cùng.']]
   },
   en:{
    tabloid:[['SIGNED! {p} completes {club} switch','The number {no} shirt is printed. {old} fans are not happy.']],
    analyst:[['What {p} adds to {club}','The move from {old} gives {club} the spark they were missing.']],
    warm:[['A new chapter for {p}','From {old} to {club}, the journey continues.']],
    gossip:[['Inside {p}\u2019s first day at {club}','A welcome dinner, a new flat, a new car. Here is day one.']],
    insider:[['How the {p} deal was done','The contract, the clauses and the final calls behind the move from {old}.']]
   }
  },
  rank:{
   vi:{
    gossip:[['Giá trị bản thân {p} tăng chóng mặt','Lọt vào hạng {n} thế giới, số {no} được cho là sắp ký thêm hợp đồng quảng cáo lớn.']],
    insider:[['Hạng {n} thế giới: cơ hội để {p} đòi tăng lương','Phía cầu thủ được cho là sẽ ngồi lại với {club} trong thời gian tới.']]
   },
   en:{
    gossip:[['{p}\u2019s stock is soaring','Ranked {n} in the world, with big endorsement deals said to be on the way.']],
    insider:[['Ranked {n}: time for a {p} pay rise?','The player\u2019s camp are expected to sit down with {club} soon.']]
   }
  },
  nationHero:{
   vi:{
    tabloid:[['NGƯỜI HÙNG DÂN TỘC: {p}!','{feat}, {r}/10. Đường phố ngập cờ đỏ sao vàng, tiếng còi xe vang tới sáng.']],
    analyst:[['{p} là trái tim của tuyển Việt Nam','{r}/10 và {feat}. Lối chơi của đội tuyển xoay quanh số {no}.']],
    warm:[['Mẹ của {p} khóc khi xem con thi đấu','Ở {city}, cả xóm tập trung trước màn hình. {feat}, {r}/10.']],
    column:[['Không có {p}, tuyển Việt Nam sẽ ra sao?','{r}/10 trong trận {line}. Một cầu thủ thay đổi cả tầm vóc đội tuyển.']]
   },
   en:{
    tabloid:[['{p}: VIETNAM\u2019S HERO','{featEn}, {r}/10. Scenes on the streets all night.']],
    analyst:[['{p} is Vietnam\u2019s heartbeat','{r}/10 and {featEn}. Everything goes through number {no}.']],
    warm:[['A proud night for {p}\u2019s family','The whole neighbourhood back home gathered to watch. {r}/10.']],
    column:[['Where would Vietnam be without {p}?','{r}/10 in the {line} game. One player is lifting a whole national team.']]
   }
  },
  nationFlop:{
   vi:{
    tabloid:[['{p} “mất tích” trong ngày cả nước chờ đợi','{r}/10. Dân mạng tràn vào trang cá nhân số {no} đòi lời giải thích.']],
    analyst:[['Tuyển Việt Nam chưa biết dùng {p}','{r}/10. Số {no} bị kéo ra xa khu vực sở trường.']],
    warm:[['Đừng quay lưng với {p}','{r}/10 là một ngày tệ, không phải dấu chấm hết. {city} vẫn tin.']],
    column:[['{p} phải trả lời bằng hành động','{r}/10 trong màu áo tuyển. Danh tiếng ở CLB không có giá trị ở đây.']]
   },
   en:{
    tabloid:[['{p} goes missing for Vietnam','{r}/10. Fans are demanding answers.']],
    analyst:[['Vietnam still haven\u2019t figured out {p}','{r}/10. Number {no} was pulled away from his best areas.']],
    warm:[['Stand by {p}','{r}/10 was a bad day, not the end of the story.']],
    column:[['{p} must answer on the pitch','{r}/10 for Vietnam. Club reputation counts for nothing here.']]
   }
  },
  trophy:{
   vi:{
    tabloid:[['NÂNG CÚP! {p} và {club} viết lịch sử','Champagne, nước mắt và một bữa tiệc kéo dài tới sáng. {comp} đã có chủ.']],
    analyst:[['{club} vô địch {comp}: những con số biết nói','Một mùa giải ổn định, và số {no} có dấu ấn rõ nét trong hành trình ấy.']],
    warm:[['{city} mở hội mừng {p}','Người con {city} nâng cao chiếc cúp {comp}. Cả quê nhà vỡ òa.']],
    gossip:[['Bữa tiệc vô địch xuyên đêm của {p}','Ai có mặt, ai hát karaoke, ai về muộn nhất. Hậu trường đêm {club} vô địch {comp}.']],
    column:[['Danh hiệu {comp} mới chỉ là khởi đầu cho {p}','Một cầu thủ như số {no} xứng đáng với sân khấu lớn hơn nữa.']]
   },
   en:{
    tabloid:[['CHAMPIONS! {p} makes history','Champagne, tears and a party that went on till dawn. The {comp} is theirs.']],
    analyst:[['{club}\u2019s {comp} title in numbers','A season of consistency, with number {no} at the heart of it.']],
    warm:[['A proud day for {p}','The {comp} trophy is heading to a very happy household in Vietnam.']],
    gossip:[['Inside {p}\u2019s title party','Who was there, who sang, who left last. The night {club} won the {comp}.']],
    column:[['The {comp} is just the start for {p}','A player like this deserves an even bigger stage.']]
   }
  }
 },
 // Câu mở bài theo giọng. Đặt trước nội dung, không áp cho tiêu đề.
 leads:{
  vi:{
   tabloid:['Không thể tin nổi!','Tin nóng hổi đây.','Cả cõi mạng đang sôi sục.','Chuyện gì đang xảy ra vậy?','Đây là tin khiến fan {club} mất ngủ.','Thông tin vừa nổ ra cách đây ít phút.'],
   analyst:['Số liệu không biết nói dối.','Câu chuyện chiến thuật rất đáng chú ý.','Xem kỹ băng hình mới thấy rõ.','Hãy tạm gác cảm xúc sang một bên.'],
   warm:['Quê nhà {city} lại có chuyện để kể.','Gửi những người hâm mộ của {p}.','Một câu chuyện đẹp của bóng đá Việt.'],
   gossip:['Một người quen của cầu thủ kể lại với chúng tôi.','Chuyện hậu trường giờ mới kể.','Dân mạng lại có thứ để bàn.'],
   insider:['Thông tin độc quyền.','Tin từ người trong cuộc.','Chúng tôi đã xác minh với nhiều nguồn.'],
   column:['Nói thẳng luôn.','Quan điểm của tôi rất rõ ràng.','Đã đến lúc phải nói thật.']
  },
  en:{
   tabloid:['Unbelievable.','Stop the press.','You will not believe this.','The internet is in meltdown.'],
   analyst:['The data tells a clear story.','Tactically, this was fascinating.','Look closer and it all becomes clear.'],
   warm:['A story from back home in Vietnam.','This one will warm your heart.'],
   gossip:['A friend of the player tells us more.','Word on the street is spreading fast.','Our sources have been busy.'],
   insider:['Exclusive.','Here is what we understand.','Sources close to the deal have spoken.'],
   column:['Let\u2019s be honest.','Hot take incoming.','I\u2019ll say it plainly.']
  }
 },
 // Câu chốt chứa số liệu thật. Chọn theo bối cảnh: good, bad, drama, move, transfer, any.
 facts:{
  vi:{
   any:['Mùa này {p} đã ra sân {apps} trận.','Số {no} có {tot} {unit} sau {apps} trận mùa này.','{club} hiện đứng thứ {pos} với {pts} điểm.','Giá trị ước tính của {p} lúc này vào khoảng {value}.'],
   good:['Điểm trung bình 5 trận gần nhất của số {no} là {avg}.','Với {tot} {unit} mùa này, {p} đang là điểm sáng của {club}.','Giá trị của số {no} được dự báo sẽ còn tăng từ mức {value}.'],
   bad:['Điểm trung bình 5 trận gần nhất chỉ là {avg}.','{club} đang đứng thứ {pos}, và áp lực đang dồn lên những trụ cột như số {no}.','HLV {coach} sẽ phải sớm đưa ra quyết định.'],
   drama:['Trang cá nhân của {p} hiện có {fans} người theo dõi, và con số đang biến động mạnh.','HLV {coach} chưa bình luận về sự việc.'],
   move:['{p} năm nay {age} tuổi, giá trị ước tính {value}.'],
   transfer:['Giá trị ước tính của số {no} hiện vào khoảng {value}.','{p} năm nay {age} tuổi, đang ở độ tuổi được săn đón nhất.']
  },
  en:{
   any:['{p} has made {apps} appearances this season.','Number {no} has {tot} {unitEn} in {apps} games this season.','{club} currently sit {posEn} on {pts} points.','{p} is now valued at around {valueEn}.'],
   good:['Number {no} is averaging {avg} over the last five games.','With {tot} {unitEn} this season, {p} is the standout at {club}.'],
   bad:['The five-game average has dropped to {avg}.','{club} sit {posEn}, and the pressure is on players like number {no}.','{coach} has decisions to make.'],
   drama:['{p} has {fans} followers, and the number is moving fast.','{coach} has yet to comment.'],
   move:['{p} is {age} and valued at around {valueEn}.'],
   transfer:['Number {no} is valued at around {valueEn}.','At {age}, {p} is exactly the age top clubs are looking for.']
  }
 },
 // Bài đăng của tài khoản mới sau sự kiện: [loại][ngôn ngữ][sự kiện]
 posts:{
  stats:{
   vi:{
    star:['📊 {p} vs {rival}: {feat}, điểm {r}. Mùa này: {apps} trận, {tot} {unit}.','📊 Số {no} vừa có trận điểm {r}. Trung bình 5 trận gần nhất: {avg}.'],
    poor:['📊 {r}/10 là một trong những điểm thấp nhất mùa của {p}. Trung bình 5 trận: {avg}.'],
    streak:['📊 {n} trận liên tiếp điểm cao. {p} có {tot} {unit} sau {apps} trận mùa này.'],
    slump:['📊 {n} trận liền dưới chuẩn. Trung bình 5 trận của {p} giảm còn {avg}.'],
    nationHero:['📊 {p} trong màu áo tuyển: {feat}, {r}/10.'],
    trophy:['📊 Mùa giải của {p}: {apps} trận, {tot} {unit}, 1 chức vô địch {comp}.']
   },
   en:{
    star:['📊 {p} vs {rival}: {featEn}, rated {r}. Season so far: {apps} games, {tot} {unitEn}.','📊 Another {r} for number {no}. Five-game average: {avg}.'],
    poor:['📊 {r}/10 is one of {p}\u2019s lowest ratings of the season. Five-game average: {avg}.'],
    streak:['📊 {n} straight high ratings. {p}: {tot} {unitEn} in {apps} games this season.'],
    slump:['📊 {n} below-par games in a row. {p}\u2019s five-game average is down to {avg}.'],
    nationHero:['📊 {p} for Vietnam: {featEn}, {r}/10.'],
    trophy:['📊 {p}\u2019s season: {apps} games, {tot} {unitEn}, and the {comp} title.']
   }
  },
  insider:{
   vi:{
    transfer:['🚨 {rival} đã hỏi thăm về {p}. Chưa có đề nghị chính thức. Theo dõi tiếp.','🚨 Nguồn tin: {p} nằm trong danh sách mua sắm của {rival}.'],
    approach:['🚨 ĐỘC QUYỀN: {rival} gửi lời đề nghị {n} cho {p}. {club} đang cân nhắc.'],
    loyal:['🚨 {p} đã nói không với {rival}. Số {no} ở lại {club}.'],
    move:['🚨 XONG! {p} gia nhập {club}. Kiểm tra y tế đã hoàn tất ✅'],
    bench:['🚨 Phía {p} không hài lòng với thời gian thi đấu ở {club}. Đáng theo dõi.']
   },
   en:{
    transfer:['🚨 {rival} have asked about {p}. No formal bid yet. More to follow.','🚨 Understood: {p} is on {rival}\u2019s shortlist.'],
    approach:['🚨 EXCLUSIVE: {rival} bid {n} for {p}. {club} considering.'],
    loyal:['🚨 {p} has turned down {rival}. Staying at {club}.'],
    move:['🚨 DONE DEAL. {p} joins {club}. Medical completed ✅'],
    bench:['🚨 {p}\u2019s camp unhappy with game time at {club}. One to watch.']
   }
  },
  rivalfan:{
   vi:{
    poor:['Ủa số {no} hôm nay ra sân thật hả? 😂 {r} điểm luôn kìa','Ngôi sao gì mà {r}/10 🤡'],
    slump:['{n} trận rồi đó fan {club} ơi, còn bênh nữa không? 🙃','Hết thời rồi, bán sớm đi kẻo lỗ 📉'],
    scandal:['Đá thì không lo, drama thì giỏi 🍿','Phòng truyền thông {club} chắc đang khóc 😭'],
    bench:['Ngồi dự bị {n} trận, đúng vị trí rồi 🪑'],
    nationFlop:['Đá CLB thì ghê, lên tuyển thì {r}/10 😏']
   },
   en:{
    poor:['Did number {no} even play today? 😂 {r}/10','Superstar my foot. {r}/10 🤡'],
    slump:['{n} games now, {club} fans. Still defending him? 🙃','Sell while you still can 📉'],
    scandal:['More drama than goals lately 🍿'],
    bench:['{n} games on the bench. Right where he belongs 🪑'],
    nationFlop:['Big at club level, {r}/10 for the country 😏']
   }
  },
  home:{
   vi:{
    star:['Người con {city} lại tỏa sáng! {feat}, {r}/10 ❤️ Tự hào lắm {p} ơi!','Cả {city} đang chia sẻ khoảnh khắc của {p} tối nay 🎉'],
    nationHero:['{city} đi bão vì {p}!!! 🇻🇳🔥','Con em {city} gánh cả đội tuyển, tự hào quá 🥹'],
    trophy:['{p} vô địch {comp}! {city} mở tiệc thôi 🏆','Người {city} có thêm một nhà vô địch 🏆❤️'],
    move:['Chúc {p} thành công ở {club}! Cả {city} dõi theo ❤️'],
    rank:['{p} hạng {n} thế giới! Tự hào {city} 🌏']
   }
  },
  kol:{
   vi:{
    star:['Mình đã nói từ đầu mùa: số {no} sẽ bùng nổ. Ai còn nhớ? 😎','Xem trận này mà muốn mặc áo {club} đi làm luôn 🔥'],
    scandal:['Cập nhật toàn cảnh drama {p} trong 1 phút 👇 #hóng','Ý kiến cá nhân: chuyện của {p} đang bị thổi phồng quá mức.'],
    trophy:['Mùa giải của {p} xứng đáng làm phim tài liệu 🎬'],
    move:['Bản hợp đồng của {club} năm nay: {p}. Chấm 10/10 không cần bàn ✍️']
   },
   en:{
    star:['Called it at the start of the season. Number {no} is a problem 😎','Watching {p} like this is why I love football 🔥'],
    scandal:['The {p} saga explained in 60 seconds 👇','Unpopular opinion: the {p} story is massively overblown.'],
    trophy:['{p}\u2019s season deserves a documentary 🎬'],
    move:['Signing of the window? {p} to {club}. No debate ✍️']
   }
  }
 },
 // Bình luận của tài khoản mới dưới bài của bạn: [loại][ngôn ngữ][chủ đề]
 notable:{
  stats:{
   vi:{training:'📊 Mùa này {apps} trận, {tot} {unit}. Tập tiếp nhé!',viral:'📊 Bài này đang có lượt tương tác cao nhất tuần của cầu thủ {club}.'},
   en:{training:'📊 {apps} games, {tot} {unitEn} this season. Keep going.',viral:'📊 Most engagement of any {club} player this week.'}
  },
  rivalfan:{
   vi:{challenge:'Gáy to vậy, cuối tuần đừng tàng hình nha 🐓',ad:'Đá dở thì chuyển nghề bán hàng là hợp 🛒'},
   en:{challenge:'Big words. Don\u2019t disappear on Saturday 🐓',ad:'Influencer career loading… 🛒'}
  },
  home:{vi:{thanks:'Cả {city} thương {p} nhiều lắm ❤️',training:'Quê nhà {city} luôn ủng hộ! 💪'}},
  kol:{
   vi:{ad:'Đồ xịn đó, mình cũng đang dùng 👍',challenge:'Cuối tuần này có biến căng rồi 🍿',viral:'Lên top xu hướng rồi kìa 🚀'},
   en:{ad:'Solid gear, can confirm 👍',challenge:'Saturday just got interesting 🍿',viral:'Trending worldwide 🚀'}
  }
 },
 // Bình luận dưới bài "Ngoài sân cỏ" (15-off-pitch.js), khóa là 'câu chuyện-lựa chọn' theo thứ tự trong offPitch.
 // Mỗi mục [ủng hộ, chỉ trích]. Biến: {p} tên, {no} số áo, {club} CLB, {city} quê, {who} người trong câu chuyện (nếu có).
 offPitch:{
  '0-1':[['Xem clip hồi nhỏ của {p} mà rưng rưng luôn 🥹','Mẹ của {p} nói chuyện dễ thương quá','Thì ra từ bé đã đá hay vậy rồi','Clip này phải lưu lại làm kỷ niệm','Gia đình là hậu phương vững chắc nhất ❤️','Xem xong muốn gọi về cho mẹ liền'],
   ['Chuyện nhà mà cũng đem lên sóng','Lo đá bóng đi, PR gia đình làm gì','Lại chiêu kéo fan quen thuộc','Mẹ thì dễ thương, còn phong độ thì chưa thấy']],
  '1-0':[['Lời khẳng định này fan {club} chờ lâu rồi ❤️','Trung thành vậy mới đáng làm đội trưởng','Ở lại xây dựng {club} nha số {no}','Câu trả lời dứt khoát, quá đã','Nghe câu này là yên tâm ngủ ngon'],
   ['Nói vậy thôi, có giá là đi liền','Cam kết thì ai chả nói được','Năm ngoái cũng có người nói y chang rồi đi đó','Đợi hết kỳ chuyển nhượng rồi tính']],
  '1-1':[['Có tham vọng là tốt, ở đây phí tài quá','Cầu thủ chuyên nghiệp phải nghĩ cho sự nghiệp','Ai trả lương cao thì đi, bình thường mà','Thành thật vậy còn hơn nói một đằng làm một nẻo'],
   ['Vậy là sắp bỏ {club} rồi hả? 💔','Đang giữa mùa mà nói vậy là phá phòng thay đồ','Thương bao nhiêu giờ thất vọng bấy nhiêu','Muốn đi thì đi luôn đi, đừng úp mở','HLV nghe câu này chắc không vui đâu','Người đại diện lại thả thính để đòi lương rồi']],
  '2-1':[['Bị nói thì phải đáp chứ, có sai đâu','Đứng về phía {p}, giữ bóng là vì không ai chạy chỗ','Cá tính vậy mới là ngôi sao','Ai tung đoạn ghi âm ra mới là có vấn đề'],
   ['Chuyện nội bộ mà đem lên mạng, thiếu chuyên nghiệp','Đáp trả đồng đội công khai là hết đường hòa giải','{who} nói đúng mà, giữ bóng lâu thật','Phòng thay đồ {club} sắp loạn tới nơi','Cãi nhau trên mạng thì thắng ai được chứ','HLV mà xử lý thì chỉ có ngồi dự bị']],
  '3-0':[['Thấy chưa, ảnh cũ mà cũng đem ra bịa chuyện','Minh bạch vậy là quá chuẩn 👏','Có ngày chụp rõ ràng, khỏi cãi','Mấy trang đăng ảnh cắt ghép xin lỗi đi','Xử lý khủng hoảng điểm 10','Tin {p} từ đầu, giờ thì rõ rồi'],
   ['Ảnh cũ hay mới thì cũng là đi tiệc thôi','Giải thích kỹ vậy chắc có tật giật mình','Lo đá cho hay thì đâu ai soi ảnh','Chưa chắc ngày chụp đã đúng đâu']],
  '3-1':[['Kệ người ta, lo nghỉ ngơi đá trận tới','Im lặng là vàng, sân cỏ sẽ trả lời','Không cần giải thích với anti-fan','Ai hiểu thì hiểu, đúng không số {no}'],
   ['Im lặng là thừa nhận rồi còn gì','Fan cần lời giải thích mà tắt thông báo luôn','Né tránh kiểu này càng thêm nghi','Cầu thủ chuyên nghiệp phải biết lên tiếng chứ','Bức ảnh vẫn đang lan khắp nơi kìa']],
  '4-1':[['Hai người lên bìa đẹp đôi quá 😍','Cặp đôi đẹp nhất làng bóng','Mua tạp chí liền để ủng hộ','Hạnh phúc vậy thì đá càng hay'],
   ['Lên bìa tạp chí rồi, sân cỏ thì sao?','Chuyện tình cảm đem ra làm truyền thông','Sắp vào giai đoạn quan trọng mà còn chụp hình','{who} chắc không thích lên báo đâu']],
  '5-0':[['Chăm làm vậy là biết lo cho tương lai','Video đẹp quá, xem không chán','Có thương hiệu cá nhân là phải vậy','Hậu trường vui ghê, mong có thêm'],
   ['Quay quảng cáo nhiều hơn tập luyện','Lịch dày vậy thì lấy sức đâu đá','Người đại diện vắt sức cầu thủ quá','Lo kiếm tiền trước khi có danh hiệu']],
  '7-0':[['Về tận sân cũ dạy các em, quá đẹp ❤️','Các em nhỏ ở {city} chắc vui lắm','Không quên nguồn cội, thương thật sự','Đây mới là hình mẫu cho thế hệ trẻ','Sau này {city} sẽ có thêm nhiều {p} nữa'],
   ['Làm từ thiện cũng phải có máy quay đi theo','Chụp hình xong rồi về thôi','Đẹp đó, nhưng trận tới phải đá cho tốt']],
  '7-1':[['Video kỹ thuật dễ hiểu ghê','Lưu lại cho con xem liền','Bận vậy mà vẫn nhớ tới các em','Kỹ thuật này phải tập thử mới được'],
   ['Gửi video thì dễ, về tận nơi mới quý','Lại bài đăng câu tương tác','Có mỗi cái video mà cũng lên báo']],
  // Thử thách 7 điểm trước ống kính: [giữ lời, lỡ hẹn]
  pledgeKeep:[['Đã hứa là làm, quá đỉnh 🔥','Nói được làm được, fan thật sự','{p} chơi lớn và thắng lớn','Lần sau hứa 8 điểm luôn đi','Áp lực vậy mà vẫn làm được, phục'],
   ['Gặp may thôi, hứa vậy rủi ro lắm','Đạt 7 điểm thì cũng bình thường mà']],
  pledgeMiss:[['Không sao, ai cũng có ngày không như ý','Dám hứa đã là đáng khen rồi','Trận sau gỡ lại nha số {no}','Vẫn tin {p}, cố lên'],
   ['Hứa cho cố rồi giờ sao 🙃','Gáy trước ống kính xong tàng hình','Lần sau bớt hứa, đá nhiều hơn','Mất uy tín rồi đó bạn ơi','Đúng là áp lực làm hỏng cầu thủ']]
 },
 // Bình luận dưới bài khoe đồ (06-life.js showOff): theo loại đồ và bối cảnh. Mỗi mục [ủng hộ, chỉ trích]. {item} tên món đồ.
 showOff:{
  home:[['Nhà đẹp như resort luôn 😍','View này sáng nào dậy cũng có động lực tập','Có nhà riêng rồi, giờ chỉ còn thiếu danh hiệu','Ngôi nhà xứng đáng với công sức tập luyện','Khi nào mở tiệc tân gia cho fan ghé với 🏠','{item} đẹp quá, đúng gu luôn'],
   ['Nhà to vậy chắc ít khi ra sân tập thêm','Mua nhà xong nhớ đá cho xứng với lương nha','Khoe nhà thì dễ, khoe cúp mới khó','Fan mua vé để xem đá chứ đâu xem nhà']],
  car:[['Xe chất quá, chở tui một vòng với 🚗','Màu xe này hợp với số {no} ghê','{item} này chạy ra sân tập chắc oai lắm','Làm lụng vất vả thì tự thưởng là đúng','Xe đẹp, chủ xe còn đẹp hơn 😎','Đi xe này tới sân là đối thủ run rồi'],
   ['Xe nhanh mà trên sân chạy chậm thì sao 🙃','Lo mua xe chưa lo tăng tốc độ','Đi chậm thôi, đừng để lên báo vì phạt nguội','Tiền mua xe đủ mua cả đội U17 rồi','Khoe xe nhiều hơn khoe bàn thắng']],
  style:[['Gu thời trang đỉnh thật sự 🔥','Đeo lên là thấy phong độ ngôi sao','Idol mặc gì cũng đẹp','Chỉ cho mình chỗ mua với','{item} nhìn sang ghê','Ngoài sân cũng có phong cách như trên sân'],
   ['Đồ đẹp mà đá chưa đẹp','Phụ kiện không ghi bàn được đâu','Bớt sắm đồ, thêm buổi tập','Lại khoe đồ hiệu, quen rồi']],
  biz:[['Biết đầu tư từ sớm, thông minh ghê','Mở {item} thì fan ghé ủng hộ liền','Sau này giải nghệ cũng có chỗ dựa','Cầu thủ mà có đầu óc kinh doanh, phục thật'],
   ['Kinh doanh nhiều coi chừng xao nhãng','Lo đá bóng trước đã, kinh doanh để sau','Lại thêm một cầu thủ chạy theo làm ăn']],
  // Bối cảnh: vừa thua trận hoặc vừa chơi hay.
  bad:[['Thua một trận đâu có cấm vui','Chuyện đời tư, kệ người ta','Tiền của người ta mà, khoe chút có sao'],
   ['Vừa thua xong mà còn tâm trạng khoe {item} hả?','Đội thua mà người khoe đồ, thái độ gì vậy','Fan buồn cả đêm, còn ai đó đi khoe đồ','Thời điểm đăng bài tệ thật sự','Đăng bài này lúc này là ăn gạch chắc rồi','Xóa bài đi, trận vừa rồi đá như vậy mà']],
  good:[['Đá hay vậy thì tự thưởng là xứng đáng 🎁','Phần thưởng đúng lúc luôn','Màn trình diễn vừa rồi đáng giá cả {item}','Thắng đẹp xong khoe đồ đẹp, hợp lý','Trận sau đá hay vậy nữa là mua thêm chiếc nữa'],
   ['Một trận hay thì chưa đủ đâu','Đừng để thành công làm mất tập trung']]
 },
 // Bài công khai tình cảm (07-people.js). {who} người yêu.
 couple:[['Đẹp đôi quá trời 😍','Chúc hai bạn hạnh phúc mãi nha ❤️','Thì ra đây là động lực ghi bàn của {p}','{who} may mắn thật sự','Couple của năm luôn','Tim rớt cái bịch, quá dễ thương'],
  ['Yêu đương rồi coi chừng phong độ đi xuống','Lo đá bóng đã rồi hẵng công khai','Fan nữ khóc một dòng sông 😭','Công khai đúng lúc sắp gia hạn hợp đồng, hơi lạ','Mong là không thành drama sau này']],
 // Phát biểu ở lễ trao giải (12b-gala.js): khiêm tốn, xúc động, đầy tự tin.
 gala:[
  [['Khiêm tốn vậy mới là ngôi sao thật','Cảm ơn đồng đội trước tiên, quá chuẩn','Danh hiệu xứng đáng với con người này','Càng giỏi càng khiêm tốn, phục ghê','Đây là lý do fan thương {p}'],
   ['Khiêm tốn quá cũng nhạt','Phát biểu như văn mẫu']],
  [['Xem mà rơi nước mắt theo 🥹','Nhắc tới gia đình làm cả khán phòng xúc động','Hành trình từ {city} tới đây, quá đẹp','Khóc trên sân khấu không có gì xấu cả','Bài phát biểu hay nhất đêm gala'],
   ['Khóc hơi nhiều rồi đó','Diễn cảm xúc cho máy quay thôi']],
  [['Tự tin vậy mới là nhà vô địch 🔥','Phát biểu cực ngầu, đúng chất số {no}','Đã giỏi còn dám nói, thích ghê','Năm sau lại lên đây nhận giải tiếp'],
   ['Phát biểu kiểu này đối thủ in ra dán phòng thay đồ đó','Hơi kiêu rồi, khiêm tốn chút đi','Nói to vậy mùa sau phải làm được nha','Ngủ quên trên chiến thắng là toang','Thiếu tôn trọng các ứng viên khác']]
 ],
 // Câu bổ sung vào các kho có sẵn. Cấu trúc giống hệt kho gốc, được nối vào khi nạp.
 extra:{
  memes:{
   vi:{
    star:['Thủ môn {rival} tối nay: 🧍‍♂️⚽💨','Fan {club} sau trận: “Mua vé xem số {no} là lời nhất đời” 🎟️','Số {no} đá FIFA ngoài đời thật 🎮'],
    poor:['Số {no} hôm nay chạy chế độ tiết kiệm pin 🔋','Hóa ra {p} cũng là người thường 😶'],
    slump:['Phong độ của {p} đang đi nghỉ mát 🏖️','Ai có số điện thoại của phong độ số {no} không 📞'],
    streak:['{p} dạo này: ra sân, ghi tên lên bảng, về nhà 🔁'],
    scandal:['Admin {club} lúc 3h sáng: ✍️😵','Drama hôm nay có thêm phần mới, hóng phần 2 🍿'],
    transfer:['Fan {club} mỗi khi nghe tên {rival}: 😰','{p} mở điện thoại: 37 cuộc gọi nhỡ từ người đại diện 📱'],
    nationHero:['Tối nay bố mẹ cho đi bão tới sáng 🛵🇻🇳','Tên {p} giờ còn nổi hơn ca sĩ 🎤'],
    trophy:['Phòng truyền thống của {club} cần thêm kệ mới 🏆'],
    bench:['Số {no} giờ là chuyên gia ngồi ghế dự bị cấp quốc tế 🪑'],
    nationFlop:['Áo đội tuyển nặng hơn tưởng tượng 🏋️'],
    move:['Fan cũ sau khi {p} chuyển đi: 💔📱 unfollow']
   },
   en:{
    star:['{rival} keeper tonight: 🧍‍♂️⚽💨','Number {no} is playing on easy mode 🎮'],
    poor:['Number {no} on battery saver today 🔋'],
    slump:['{p}\u2019s form has gone on holiday 🏖️'],
    streak:['{p} lately: turn up, score, go home 🔁'],
    scandal:['{club} admin at 3am: ✍️😵'],
    transfer:['{club} fans every time {rival} is mentioned: 😰'],
    nationHero:['Vietnam is not sleeping tonight 🛵🇻🇳'],
    trophy:['{club} need a bigger trophy cabinet 🏆'],
    bench:['Number {no}: professional bench warmer 🪑'],
    move:['Old fans watching {p} leave: 💔']
   }
  },
  // Bình luận dưới bài báo (press81.comments)
  press:{
   vi:{
    pos:{
     good:['Xem lại highlight 5 lần rồi vẫn chưa chán 🔁','Ai còn nghi ngờ thì mời xem lại trận này','Nhắc tên {p} là đủ hiểu rồi 🐐','Trận này phải đóng khung treo phòng khách','Số {no} đang đá như hack game vậy','Fan {club} hôm nay được quyền ngẩng cao đầu'],
     bad:['Ngày tệ thôi, không phải mùa tệ','Cầu thủ nào chẳng có lúc xuống phong độ','Tuần sau số {no} sẽ trả lời thôi','Đội chơi không tốt thì một mình {p} gánh sao nổi'],
     drama:['Mỗi lần {p} đá hay là lại có drama, lạ ghê','Chưa rõ thực hư thì đừng ném đá','Bóng đá thôi mọi người ơi'],
     move:['Chuẩn bị mua áo số {no} của {club} thôi','Sang đó đá cho nát giải nha 🔥'],
     transfer:['Đi đâu cũng được, miễn đá chính','Giữ chân bằng mọi giá đi ban lãnh đạo ơi']
    },
    neg:{
     good:['Đá hay một trận là báo viết như huyền thoại','Đợi đá với đội top xem có còn hay vậy không','Báo này chắc được tài trợ 🙃'],
     bad:['Hôm nay mà cho điểm {r} là còn nương tay','Ra sân để làm khán giả à?','Chuyển nhượng hè này là phải bán','Sao không cho cầu thủ trẻ ra sân thay luôn đi'],
     drama:['Lại nữa à, mệt quá rồi đó','Đá thì không lo, toàn lo chuyện khác','Tài năng mà thái độ vậy thì sớm muộn cũng xuống dốc'],
     move:['Đi đi, không ai giữ đâu','Hôm qua còn hứa trung thành, nay đi rồi 🙂'],
     transfer:['Tin đồn mỗi tuần một kiểu, chán','Chỉ giỏi để người đại diện đánh tiếng']
    },
    nation:{
     pos:['Cả nước tự hào về {p} 🇻🇳','Tuyển có {p} là có hy vọng','Đêm nay ngủ ngon rồi ae ơi 🇻🇳'],
     neg:['Lên tuyển đá như dạo chơi','Cho người khác cơ hội đi']
    }
   },
   en:{
    pos:{
     good:['Rewatched the highlights five times already.','Number {no} is playing a different sport.','Frame this performance.','Remember the name: {p}.'],
     bad:['Bad day, not a bad player.','Everyone dips. {p} will be back.','Back him. Season is long.'],
     drama:['Wait for the facts.','The tabloids will say anything for clicks.'],
     move:['Get the number {no} shirt ordered.','Huge signing for {club}.'],
     transfer:['Pay whatever it takes to keep {p}.','Wherever he goes, he deserves it.']
    },
    neg:{
     good:['One good game. Calm down.','Let\u2019s see it on a cold night away from home.'],
     bad:['{r}/10 is generous.','Was he even on the pitch?','Sell in the summer.'],
     drama:['Focus on football for once.','This is getting tiring.'],
     move:['Bye. Don\u2019t come back.','So much for loyalty.'],
     transfer:['Agents doing agent things.','Another week, another rumour.']
    }
   }
  },
  // Bình luận dưới bài của bạn (feed82text.comments)
  social:{
   vi:{
    pos:{
     training:['Tập vậy thì đối thủ coi chừng 👀','Chăm chỉ là chìa khóa, đúng idol','Hình này phải đặt làm avatar luôn'],
     thanks:['Fan cứng điểm danh lần thứ 100 ❤️','Biết ơn khán giả vậy ai mà không thương','Mãi đứng sau số {no}'],
     challenge:['Nói là làm nha idol 🔥','Đúng chất máu chiến, thích ghê','Cuối tuần cả nhà mình ra sân cổ vũ'],
     ad:['Mua liền, ủng hộ idol','Hàng idol dùng thì yên tâm'],
     viral:['Bài này lên top rồi mọi người ơi 🚀','Cả timeline toàn bài này']
    },
    neg:{
     training:['Tập thì ai chả đăng được, đá đi rồi nói','Ảnh đẹp, phong độ thì chưa'],
     thanks:['Bài PR quen thuộc','Cảm ơn bằng kết quả đi bạn'],
     challenge:['Gáy sớm quá rồi 🐓','Fan đối thủ chụp màn hình lại rồi đó 📸','Coi chừng bị vả mặt nha'],
     ad:['Lại bán hàng 🙄','Trang cá nhân thành chợ online'],
     viral:['Nổi vì drama thôi','Hot hôm nay, mai ai nhớ']
    }
   },
   en:{
    pos:{
     training:['That\u2019s the mentality.','Opponents should be worried 👀'],
     thanks:['Always behind you, {p} ❤️','This is why we love you.'],
     challenge:['Let\u2019s go! Back it up 🔥','Love the confidence.'],
     ad:['Copping one now.','Fair play, good product.'],
     viral:['Everyone is posting this 🚀']
    },
    neg:{
     training:['Less posting, more scoring.','Show us on matchday.'],
     thanks:['PR team at it again.','Thank us with goals.'],
     challenge:['Screenshot saved 📸','This will age like milk.'],
     ad:['Another ad 🙄','Unfollowing.'],
     viral:['Viral for the wrong reasons.']
    }
   }
  },
  // Tên người bình luận dưới bài báo. Tên tiếng Anh giữ tiền tố @.
  names:{
   vi:['Quang Ultras','Tùng Phân Tích','Mai Cổ Vũ','Đạt Bình Luận Dạo','Hoa Khán Đài B','Kiên Chém Gió','Yến Fan Nữ','Toàn Mê Thống Kê','Sơn Đi Bão','Trí Ngồi Xem','Hằng Nghiện Bóng','Lộc Cà Phê Sáng'],
   en:['@pressbox_pete','@false9_fiona','@nearpost_ned','@highline_hal','@gegen_greta','@kop_end_kat','@cleansheet_cal','@offside_olly']
  }
 }
}
