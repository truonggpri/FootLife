// V0.8.1 • Chữ của báo chí và bình luận. Chỉ chứa dữ liệu, không chứa logic.
// Sửa hoặc thêm câu thoải mái. Giữ nguyên thứ tự và số phần tử của `outlets`, vì bản lưu ghi quan hệ theo chỉ số.
// Biến trong câu: {p} tên cầu thủ, {no} số áo, {club} CLB hiện tại, {rival} đối thủ, {line} tỷ số,
// {r} điểm, {feat} thành tích (tiếng Việt), {featEn} thành tích (tiếng Anh), {comp} giải đấu, {old} CLB cũ,
// {city} quê nhà, {n} số trận của chuỗi. Báo nước ngoài và khán giả nước ngoài viết bằng tiếng Anh.
const press81={
 // [tên, ngôn ngữ, giọng] • giọng: tabloid giật tít, analyst phân tích, warm thân thiện
 outlets:[
  ['Tin Nhanh 90+','vi','tabloid'],
  ['Chiến Thuật Số','vi','analyst'],
  ['Nhật báo {city}','vi','warm'],
  ['The Touchline Tattler','en','tabloid'],
  ['Pitchside Analyst','en','analyst'],
  ['Asia Goal Wire','en','warm']
 ],
 // Mỗi sự kiện có [tiêu đề, nội dung] cho từng giọng ở mỗi ngôn ngữ.
 articles:{
  star:{
   vi:{
    tabloid:['QUÁ ĐỈNH: số {no} gây bão trước {rival}','Cả mạng xã hội đang gọi tên số {no}. {feat} trong trận {line}, điểm {r}/10. Fan {club} nói thẳng: “mua vé là để xem người này”.'],
    analyst:['{p} và một trận đấu gần như hoàn hảo','Điểm {r}/10 với {feat}. Số {no} chọn vị trí tốt, xử lý gọn ở những thời điểm quyết định của trận {line}.'],
    warm:['Người con {city} rực sáng','Quê nhà {city} lại có thêm một đêm vui. {p} có {feat}, được chấm {r}/10 trong màu áo {club}.']
   },
   en:{
    tabloid:['{p} TORMENTS {rival}','Number {no} ran the show in a {line} thriller. {featEn} and a {r}/10 rating. The fans want a new contract on the table by Monday.'],
    analyst:['How {p} took over against {rival}','{featEn} and a {r}/10 match rating. The movement between the lines was the difference in a {line} result.'],
    warm:['Vietnam\u2019s {p} shines for {club}','Another big night for one of Southeast Asia\u2019s brightest talents. {featEn}, {r}/10, and a lot of new admirers.']
   }
  },
  rank:{
   vi:{
    tabloid:['CHÍNH THỨC: số {no} là {tier}!','Bảng xếp hạng thế giới vừa gọi tên {p} ở vị trí {n}. Fan {club} đòi ban lãnh đạo giữ chân bằng mọi giá.'],
    analyst:['{p} vào nhóm {tier}','Hạng {n} thế giới không đến từ may mắn. Phong độ ổn định và đóng góp đều đặn đưa số {no} của {club} lên tầm mới.'],
    warm:['Niềm tự hào {city} vươn tầm thế giới','Người con {city} giờ đứng hạng {n} thế giới. Ở quê nhà, ai cũng khoe về {p}.']
   },
   en:{
    tabloid:['{p} IS NOW A {tierEn}','Number {no} has climbed to {n} in the world rankings. The {club} faithful are already worried about bids.'],
    analyst:['{p} ranked {n} in the world','Consistency and end product have taken the {club} number {no} to a new level.'],
    warm:['Vietnam\u2019s {p} climbs to {n} in the world','A {tierEn} from Southeast Asia. The rise of {p} keeps going.']
   }
  },
  approach:{
   vi:{
    tabloid:['NÓNG: {rival} hỏi mua số {no}!','Nguồn tin thân cận xác nhận {rival} sẵn sàng chi {n} để có {p} ngay giữa mùa. Fan {club} đang dậy sóng.'],
    analyst:['{rival} muốn có {p}: vì sao?','Lời đề nghị {n} cho thấy giá trị thật của {p}. {club} sẽ phải chọn giữa tiền và tham vọng.'],
    warm:['Người con {city} được {rival} săn đón','{rival} gửi lời mời trị giá {n}. Gia đình {p} nói quyết định là của anh ấy.']
   },
   en:{
    tabloid:['{rival} MAKE MOVE FOR {p}','Sources say {rival} are ready to pay {n} for the {club} star in the middle of the season.'],
    analyst:['Why {rival} want {p}','A {n} bid shows how far {p} has come. {club} face a choice between money and ambition.'],
    warm:['{rival} come calling for {p}','A {n} offer from {rival}. The decision now belongs to Vietnam\u2019s rising star.']
   }
  },
  loyal:{
   vi:{
    tabloid:['TRUNG THÀNH: số {no} nói KHÔNG với {rival}','{p} từ chối lời mời của {rival} để ở lại {club}. Fan gọi đây là “chung thủy hiếm có thời nay”.'],
    analyst:['{p} chọn ở lại {club}','Từ chối {rival} giữa mùa là quyết định dũng cảm. Số {no} đặt dự án của {club} lên trước.'],
    warm:['{p} ở lại với {club}','Người con {city} chọn trung thành. Khán đài sân nhà hẳn sẽ đón anh bằng tràng pháo tay lớn nhất.']
   },
   en:{
    tabloid:['{p} SNUBS {rival}','The {club} star turned down {rival} in the middle of the season. The fans are loving it.'],
    analyst:['{p} commits to {club}','Rejecting {rival} mid-season says a lot about the project at {club}.'],
    warm:['{p} stays loyal to {club}','No move to {rival}. Vietnam\u2019s star is staying put.']
   }
  },
  trait:{
   vi:{
    tabloid:['“{trait}” chính thức gọi tên số {no}','{n} {what} là đủ để dân mạng đặt biệt danh mới cho {p}: “{trait}”. Fan {club} khẳng định đây mới chỉ là bắt đầu.'],
    analyst:['{p} và dấu ấn “{trait}”','Cột mốc {n} {what} cho thấy một kỹ năng đã thành thương hiệu. Đối thủ của {club} sẽ phải tính riêng phương án cho số {no}.'],
    warm:['Người con {city} có biệt danh mới','Sau {n} {what}, {p} được gọi là “{trait}”. Ở quê nhà {city}, người hâm mộ tự hào kể lại từng khoảnh khắc.']
   },
   en:{
    tabloid:['{p}: THE NEW {traitEn}','Number {no} has earned a nickname, and the {club} faithful cannot stop chanting it. “{traitEn}” has arrived.'],
    analyst:['Why {p} is now “{traitEn}”','A milestone reached and a trademark skill confirmed. Opponents of {club} will have to plan specifically for number {no}.'],
    warm:['Vietnam\u2019s {p} earns a nickname','“{traitEn}” has a nice ring to it. One of Southeast Asia\u2019s brightest talents keeps finding new ways to impress at {club}.']
   }
  },
  poor:{
   vi:{
    tabloid:['BÁO ĐỘNG: {p} tàng hình trước {rival}','Chỉ {r}/10 trong trận {line}. Dân mạng đã kịp chế ảnh số {no} “đi dạo” trên sân.'],
    analyst:['Vì sao {p} mờ nhạt trước {rival}?','Điểm {r}/10. Số {no} nhận bóng ít, tranh chấp thua nhiều và không tìm được khoảng trống trong trận {line}.'],
    warm:['{p} cần thêm thời gian','Một ngày không như ý ({r}/10). Người hâm mộ {city} vẫn tin số {no} sẽ sớm trở lại.']
   },
   en:{
    tabloid:['{p} GOES MISSING','A {r}/10 nightmare in the {line} game. The stands have seen enough, and so have the pundits.'],
    analyst:['A night to forget for {p}','Few touches, lost duels and a {r}/10 rating. {club} could not get number {no} into the game against {rival}.'],
    warm:['Tough night for {p} in {club} colours','Every young player has these days. {r}/10 in the {line} game, but the long-term picture still looks bright.']
   }
  },
  streak:{
   vi:{
    tabloid:['{p} đang “cháy” nhất giải?','{n} trận liền chơi hay. Có người đã bắt đầu đòi gọi số {no} lên tuyển ngay lập tức.'],
    analyst:['Chuỗi {n} trận ổn định của {p}','Không chỉ một trận bùng nổ. Số {no} duy trì điểm cao liên tục và đang là điểm tựa của {club}.'],
    warm:['{city} dõi theo từng trận của {p}','{n} trận liên tiếp được khen. Ở quê nhà, quán cà phê nào cũng mở trận của {club}.']
   },
   en:{
    tabloid:['Is {p} the hottest player in the league?','{n} strong games in a row. The hype train has officially left the station.'],
    analyst:['{p}: {n} games of real consistency','This is not a one-off. Number {no} keeps producing high ratings and {club} are building around it.'],
    warm:['{p} is turning heads across Asia','{n} games of excellent form. Fans back home are setting alarms for every {club} kick-off.']
   }
  },
  slump:{
   vi:{
    tabloid:['{p} hết phép?','{n} trận liền dưới chuẩn. Trên mạng bắt đầu có người đòi cho số {no} ngồi dự bị.'],
    analyst:['Điều gì đang xảy ra với {p}?','{n} trận gần nhất điểm thấp. Có thể do thể lực, cũng có thể do cách {club} đang vận hành.'],
    warm:['Hãy cho {p} thời gian','Phong độ có lúc lên lúc xuống. Người hâm mộ {city} vẫn đứng sau số {no}.']
   },
   en:{
    tabloid:['CRISIS for {p}?','{n} poor games in a row and the knives are out. Is the honeymoon over at {club}?'],
    analyst:['Diagnosing the {p} slump','{n} games below standard. Fatigue, role changes or confidence? The numbers point to fewer touches in key areas.'],
    warm:['Patience needed with {p}','{n} quieter games, but form is temporary. Support for number {no} remains strong at home.']
   }
  },
  bench:{
   vi:{
    tabloid:['{p} bị “đày” lên ghế dự bị?','{n} trận liền không đá chính. Có tin số {no} không vui với HLV {club}.'],
    analyst:['Vai trò của {p} ở {club} đang thu hẹp','{n} trận bắt đầu từ ghế dự bị. Cạnh tranh vị trí đang khó hơn dự kiến.'],
    warm:['{p} kiên nhẫn chờ cơ hội','Dù {n} trận liền dự bị, số {no} vẫn tập luyện chăm chỉ, theo người thân ở {city}.']
   },
   en:{
    tabloid:['{p} FROZEN OUT?','{n} games on the bench. Sources say number {no} wants answers from the manager.'],
    analyst:['Why {p} has lost a starting spot','{n} games as a substitute. Competition for the position at {club} has intensified.'],
    warm:['{p} waits for a chance at {club}','{n} games on the bench, but the work ethic in training has not changed.']
   }
  },
  transfer:{
   vi:{
    tabloid:['NÓNG: {rival} muốn có {p} ngay mùa này?','Nguồn tin riêng cho biết {rival} đã gửi người theo dõi số {no}. Fan {club} đang “dậy sóng”.'],
    analyst:['{rival} có hợp với {p}?','Về chuyên môn, lối chơi của {rival} có thể giúp số {no} phát huy. Nhưng {club} chưa muốn bán.'],
    warm:['{p} sắp có bước tiến mới?','Tin {rival} quan tâm khiến người hâm mộ {city} vừa mừng vừa lo.']
   },
   en:{
    tabloid:['{rival} in for {p}?','Scouts were in the stands again. {club} fans are already fearing the worst.'],
    analyst:['Would {p} fit at {rival}?','The tactical profile matches. But {club} hold all the cards in any negotiation.'],
    warm:['{rival} tracking Vietnam\u2019s {p}','Interest from {rival} would be another milestone for one of Asia\u2019s rising talents.']
   }
  },
  scandal:{
   vi:{
    tabloid:['BIẾN CĂNG: {p} gây bão mạng','Câu chuyện quanh số {no} đang được chia sẻ chóng mặt. Fan {club} chia làm hai phe.'],
    analyst:['Ồn ào của {p} có ảnh hưởng chuyên môn?','Áp lực ngoài sân có thể tác động tới phong độ. Phòng thay đồ {club} cần sớm ổn định.'],
    warm:['{p} cần được lắng nghe','Trước khi phán xét, hãy chờ số {no} lên tiếng. Ở {city}, người thân vẫn ủng hộ.']
   },
   en:{
    tabloid:['{p} IN THE STORM','Social media is on fire after the latest drama involving the {club} number {no}.'],
    analyst:['Will the noise affect {p} on the pitch?','Off-field pressure rarely helps. {club} need to settle the dressing room quickly.'],
    warm:['Calls for calm around {p}','Supporters back home urge patience before judging the young player.']
   }
  },
  move:{
   vi:{
    tabloid:['CHÍNH THỨC: {p} cập bến {club}!','Từ {old} tới {club}. Fan cũ đang tranh cãi dữ dội dưới mọi bài đăng.'],
    analyst:['{p} sẽ chơi thế nào ở {club}?','Rời {old}, số {no} sẽ phải thích nghi với lối chơi và cạnh tranh mới.'],
    warm:['Chương mới của người con {city}','{p} khoác áo {club}. Cả quê nhà gửi lời chúc may mắn.']
   },
   en:{
    tabloid:['DONE DEAL: {p} joins {club}','From {old} to {club}. The old fans are not taking it well.'],
    analyst:['What {p} brings to {club}','A new system, new competition. The move from {old} is a real test.'],
    warm:['New chapter for Vietnam\u2019s {p}','The move to {club} is celebrated across Vietnam.']
   }
  },
  nationHero:{
   vi:{
    tabloid:['CẢ NƯỚC VỠ ÒA vì {p}!','Mạng xã hội ngập cờ đỏ sao vàng. {feat}, {r}/10 trong trận {line}.'],
    analyst:['{p} gánh vác tuyển Việt Nam','Điểm {r}/10 với {feat}. Số {no} là mắt xích quan trọng nhất của đội tuyển trong trận {line}.'],
    warm:['{city} tự hào về {p}','Người con {city} mang về niềm vui cho cả nước. {line}.']
   },
   en:{
    tabloid:['{p} SENDS VIETNAM WILD','Scenes across the country after a {r}/10 display in the {line} game.'],
    analyst:['{p} carries Vietnam','{featEn} and {r}/10. The national team runs through number {no}.'],
    warm:['A national hero in the making','{p} delivers for Vietnam with {featEn} in the {line} game.']
   }
  },
  nationFlop:{
   vi:{
    tabloid:['{p} gây thất vọng trong màu áo tuyển','Chỉ {r}/10 trong trận {line}. Dân mạng hỏi: “đá CLB hay vậy, lên tuyển đâu rồi?”'],
    analyst:['Vì sao {p} chưa tỏa sáng ở tuyển?','{r}/10. Vai trò ở tuyển khác ở CLB, số {no} cần thêm thời gian thích nghi.'],
    warm:['Áo đội tuyển chưa bao giờ nhẹ','{p} có một ngày khó khăn. Người hâm mộ {city} vẫn tin vào lần sau.']
   },
   en:{
    tabloid:['{p} flops for Vietnam','A {r}/10 outing in the {line} game. Fans expected much more.'],
    analyst:['{p} struggles in national colours','{r}/10. The national team role is different and it showed.'],
    warm:['Tough day for {p} with Vietnam','Not every international night goes to plan. There will be more chances.']
   }
  },
  trophy:{
   vi:{
    tabloid:['VÔ ĐỊCH! {p} và {club} lên đỉnh {comp}','Pháo sáng, nước mắt và một đêm không ngủ. Số {no} đã có danh hiệu.'],
    analyst:['Danh hiệu {comp} xứng đáng của {club}','Sự ổn định cả mùa được đền đáp. {p} góp phần quan trọng.'],
    warm:['{city} mở tiệc mừng {p}','Người con {city} nâng cúp {comp}. Cả xóm thức trắng.']
   },
   en:{
    tabloid:['CHAMPIONS! {p} lifts the {comp}','Tears, flares and a party that will last all week.'],
    analyst:['{club} deserve the {comp} title','Consistency over the season paid off. {p} played a key role.'],
    warm:['{p} becomes a {comp} champion','A historic moment for Vietnamese football abroad.']
   }
  }
 },
 // Câu chốt bài theo quan hệ với tòa soạn: [lạnh nhạt, thân thiện]
 tails:{
  vi:[['Số {no} vẫn từ chối trả lời báo giới.','Người đại diện của {p} chưa phản hồi.'],['{p} hẹn tòa soạn một buổi trò chuyện sau trận tới.','Cảm ơn số {no} đã dành thời gian cho độc giả.']],
  en:[['{p} has yet to respond to our request for comment.','The player\u2019s camp declined to comment.'],['{p} has promised us an exclusive chat soon.','Thanks to {p} for always making time for our readers.']]
 },
 // Bình luận: [ngôn ngữ][khen|chê][bối cảnh]. Bối cảnh: good, bad, drama, move, transfer
 comments:{
  vi:{
   pos:{
    good:['Đỉnh nóc kịch trần luôn số {no} ơi 🔥','Out trình cả sân, nói thật đó','Ai còn chê {p} thì vào đây nhận gạch nha','Phong độ là nhất thời, đẳng cấp là mãi mãi 💯','Xem mà nổi da gà luôn ae ơi','{r} điểm là còn ít, 10 chấm không có nhưng','Cảm ơn {p} vì một đêm mất ngủ 😭','Gánh team còng lưng luôn','Đúng là con cưng của {club} 🥹'],
    bad:['Ai chả có ngày tệ, cố lên số {no} ơi','Thua keo này ta bày keo khác 💪','Vẫn tin {p}, không cần nói nhiều','Đừng ném đá nữa, cầu thủ cũng là người mà','Trận sau phục thù nha, tui vẫn ở đây','Tại hệ thống chứ đâu phải tại một người'],
    drama:['Chuyện riêng người ta mà soi dữ vậy trời','Tin {p}, chắc có hiểu lầm thôi','Báo lá cải lại câu view rồi','Fan chân chính thì đợi người ta lên tiếng đã'],
    move:['Chào mừng {p} tới {club}! 🔥','Bến đỗ xịn đó, chúc mừng nha','Bản hợp đồng của mùa luôn','Về đây là đúng rồi, đá cho sướng nha'],
    transfer:['Đi đi, ở đây phí tài lắm','Ở lại đi mà 🥺','Ai trả cao thì đi, chuyện bình thường','Đi đâu cũng ủng hộ hết']
   },
   neg:{
    good:['Ăn may thôi, gặp đội mạnh là biết liền','1 trận hay là báo lại tung hô, quen rồi','Hype quá đà rồi đó mấy ông','Đợi xem được mấy trận 🙂','Đối thủ yếu thì ai đá chả hay'],
    bad:['Đá như đi dạo công viên 🙂','Trả lại tiền vé đi chứ','Báo thủ chính hiệu','Lên mạng nhiều hơn lên sân','Ủa alo, {r} điểm mà vẫn được ra sân à?','Bán gấp, ai mua không 🙃','Toang thật sự rồi ae ơi','Xem mà tức á'],
    drama:['Hết drama này tới drama khác, mệt ghê','Lo đá bóng đi bạn ơi','Thái độ vậy là không ổn rồi','Hóng biến 🍿','Ăn nói kiểu này fan nào chịu nổi'],
    move:['Đi rồi đừng quay về nha','Từng thương bao nhiêu giờ thất vọng bấy nhiêu','Vì tiền hết thôi, khỏi nói 💔','Phản bội rồi, unfollow'],
    transfer:['Lại tin đồn, nghe hoài','Người đại diện lại thả thính rồi','Chưa gì đã đòi đi, ảo tưởng ghê','Muốn đi thì đi luôn đi, đỡ mệt']
   },
   // Riêng CĐV tuyển Việt Nam
   nation:{
    pos:['Tự hào Việt Nam 🇻🇳🇻🇳🇻🇳','Con cưng của cả nước rồi','Đội tuyển cần những người như {p}','Mang chuông đi đánh xứ người, quá đỉnh','Anh em vào bão thôi!!!','Người Việt mình giỏi thật sự 🥹'],
    neg:['Đá CLB thì hay, lên tuyển thì tàng hình','Áo đội tuyển nặng lắm đó bạn','Sang nước ngoài rồi quên tuyển à?','Gọi lên tuyển làm gì cho phí suất']
   }
  },
  en:{
   pos:{
    good:['What a performance from {p}. Absolute class.','Number {no} is on another level right now.','Give {p} the armband already.','Best signing we have made in years.','{r}/10 feels harsh. That was a 10.','Can we lock {p} into a 10-year deal please?'],
    bad:['Off day. It happens. Still backing {p}.','Not the player\u2019s fault, the whole system is broken.','Stop the hate, the season is long.','We go again next week.'],
    drama:['Leave {p} alone, the press is making this up.','Wait for the facts before judging.','Classic tabloid nonsense.'],
    move:['Welcome to {club}, {p}!','Huge signing. Can\u2019t wait.','This is the transfer of the summer.'],
    transfer:['If the offer is right, take it.','Please stay, {p}!','{p} is not for sale. End of.']
   },
   neg:{
    good:['One good game and everyone loses their mind.','Let\u2019s see it against a top side first.','Overhyped. Wait until the winter.'],
    bad:['{r}/10 is generous. Shocking.','Hide the stats, honestly.','Bench {p}. Simple as.','Spends more time online than on the training pitch.','Worst performance I have seen this season.'],
    drama:['Another day, another drama.','Not the behaviour we expect at this club.','Focus on football, please.'],
    move:['Never coming back here, then?','Thanks for nothing.','It was always about the money.'],
    transfer:['Agents stirring again.','Sell now while the price is high.','Nobody is bigger than the club.']
   }
  }
 },
 // Tên người bình luận
 names:{
  vi:['Tuấn Bóng Đá','Minh Béo FC','Hải Ultras','Thảo Mê Bóng','Long Fanboy','Ngọc Khán Đài A','Dũng Sân Cỏ','Linh Chill','Khoa Cà Khịa','Phúc Fan Cứng','Trâm Chiến Thuật','Bảo Hóng Biến','Vy Xem Bóng Đêm','Nam Vỉa Hè FC','Hùng Đồng Hương'],
  en:['@matchday_mike','@tifo_tom','@terrace_talk','@stats_sarah','@away_end_ali','@nutmeg_nora','@sunday_league_sam','@xg_dave','@fullback_fran','@scarf_and_flask']
 },
 // Nhóm khán giả: [tên tiếng Việt, mô tả]
 segments:[
  ['CĐV CLB hiện tại','Người mua vé, mặc áo đấu của {club}'],
  ['CĐV CLB cũ','Người hâm mộ {old}'],
  ['CĐV đối thủ','Cổ động viên các đội cùng giải'],
  ['CĐV tuyển Việt Nam','Cả nước theo dõi khi bạn khoác áo đội tuyển'],
  ['Người xem trung lập','Xem bóng đá nói chung, dễ đổi ý'],
  ['Khán giả quốc tế','Theo dõi bóng đá châu Âu và châu Á']
 ],
 // Tên mạch chuyện hiển thị trong mục Dư luận
 stories:{
  streak:'Chuỗi phong độ cao',slump:'Khủng hoảng phong độ',bench:'Ngồi dự bị kéo dài',transfer:'Tin chuyển nhượng',
  scandal:'Ồn ào ngoài sân cỏ',move:'Chương mới',nationHero:'Người hùng đội tuyển',nationFlop:'Thất vọng ở đội tuyển',trophy:'Mùa giải lịch sử'
 }
}
