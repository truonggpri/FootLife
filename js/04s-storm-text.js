// V0.20.2 • Chữ cho storm202 (04t-storm.js): khủng hoảng truyền thông, kình địch khịa công khai, bảng xu hướng tuần.
// Biến: {p} tên, {s} họ hoặc tên gọi, {no} số áo, {club} CLB, {city} quê, {rival} tên kình địch, {rclub} CLB kình địch,
// {r} điểm trận, {line} tỉ số, {tag} hashtag, {reason} lý do tranh cãi. Câu còn biến chưa có giá trị sẽ bị bỏ.
const storm202text={
 crisis:{
  // Thẻ hashtag theo cấp độ khủng hoảng.
  tags:{vi:['#{s}LênTiếngĐi','#{s}XinLỗiĐi','#TẩyChay{s}'],en:['#{s}Explain','#{s}Apologise','#Boycott{s}']},
  // Tin báo theo từng cấp: 1 bắt đầu, 2 lan rộng, 3 đỉnh điểm.
  news:{
   vi:{
    1:[['🚨 Khủng hoảng truyền thông quanh {p}','{reason} Hashtag {tag} bắt đầu xuất hiện. Phía {p} chưa có phản hồi chính thức.'],
     ['🚨 {p} đứng giữa tâm bão dư luận','{reason} Chỉ sau vài giờ, mạng xã hội đã chia phe. Mọi người đang chờ số {no} lên tiếng.']],
    2:[['Ngày thứ hai, {tag} vẫn chưa hạ nhiệt','Im lặng của {p} khiến câu chuyện lan sang cả các trang tin quốc tế. Một số CĐV {club} bắt đầu đòi câu trả lời.'],
     ['{tag} lên top xu hướng, {p} vẫn im lặng','Lượt nhắc tới số {no} tăng gấp ba so với hôm qua. Bộ phận truyền thông {club} được cho là đang họp khẩn.']],
    3:[['Nhà tài trợ lên tiếng về ồn ào của {p}','Một nhãn hàng cho biết đang “theo dõi sát sao” câu chuyện. {tag} đã có hàng chục nghìn bài viết.'],
     ['Đỉnh điểm: {p} mất thiện cảm nghiêm trọng','Ba ngày không có lời giải thích, khủng hoảng của số {no} đã vượt khỏi mạng xã hội. Ban lãnh đạo {club} không giấu sự khó chịu.']]
   },
   en:{
    1:[['🚨 Media storm around {p}','{reason} The hashtag {tag} has started to appear. The {p} camp has not responded.'],
     ['🚨 {p} in the eye of the storm','{reason} Within hours, social media had split into camps. Everyone is waiting for the number {no} to speak.']],
    2:[['Day two, and {tag} is not cooling down','The silence from {p} has pushed the story into international outlets. Some {club} fans are demanding answers.'],
     ['{tag} trends as {p} stays silent','Mentions of the number {no} have tripled since yesterday. The {club} media team is said to be in crisis talks.']],
    3:[['Sponsors speak out on the {p} row','A brand says it is “monitoring closely”. {tag} now has tens of thousands of posts.'],
     ['Breaking point: {p} loses the public','Three days without an explanation and the number {no} crisis has spilled beyond social media. The {club} board is not hiding its irritation.']]
   }
  },
  // Kết thúc theo cách xử lý: 0 xin lỗi, 1 im lặng (lắng xuống / bùng lại), 2 phản bác (thành công / thất bại), 3 CLB lên tiếng, late xin lỗi muộn, calm tự hạ nhiệt.
  end:{
   vi:{
    apology:[['Lời xin lỗi của {p} được đón nhận','Số {no} đăng lời xin lỗi ngắn gọn và nhận trách nhiệm. Nhiều CĐV {club} cho rằng câu chuyện nên khép lại tại đây.']],
    late:[['Xin lỗi muộn, {p} vẫn bị chỉ trích','Lời xin lỗi đến sau ba ngày im lặng. Một phần dư luận chấp nhận, phần còn lại cho rằng đã quá muộn.']],
    quiet:[['Sau vài ngày, ồn ào quanh {p} lắng xuống','Không ai nhắc tới {tag} nữa. Im lặng lần này hóa ra lại là lựa chọn đúng của số {no}.']],
    flare:[['Im lặng khiến khủng hoảng của {p} bùng lại','Một đoạn clip cũ được đào lại đúng lúc {tag} vừa hạ nhiệt. Sự im lặng của số {no} bị coi là thiếu tôn trọng.']],
    rebut:[['{p} phản bác thành công, dư luận quay xe','Số {no} đưa ra bằng chứng cho thấy nhiều thông tin lan truyền bị cắt ghép. {tag} giờ đầy lời xin lỗi dành cho anh.']],
    backfire:[['Phản bác gay gắt, {p} bị phản ứng dữ dội hơn','Bài đăng đáp trả của số {no} bị cho là thiếu cầu thị. {tag} quay lại top xu hướng.']],
    club:[['{club} ra thông cáo bảo vệ {p}','CLB khẳng định sẽ xử lý nội bộ và đề nghị người hâm mộ bình tĩnh. Bão dư luận dịu đi, dù ban lãnh đạo không vui vì phải đứng ra.']],
    calm:[['Ồn ào quanh {p} đã hạ nhiệt','Sau những ngày căng thẳng, dư luận đã chuyển sang chuyện khác. {tag} không còn trong danh sách xu hướng.']]
   },
   en:{
    apology:[['{p} apology well received','The number {no} posted a short apology and took responsibility. Many {club} fans say the matter should end here.']],
    late:[['Late apology, {p} still criticised','The apology came after three days of silence. Some accepted it, others say it is too late.']],
    quiet:[['A few days on, the {p} row fades','Nobody is talking about {tag} any more. Silence turned out to be the right call from the number {no}.']],
    flare:[['Silence reignites the {p} crisis','An old clip resurfaced just as {tag} cooled down. The silence from the number {no} is seen as disrespectful.']],
    rebut:[['{p} rebuttal turns the tide','The number {no} showed evidence that much of the viral material was edited. {tag} is now full of apologies to him.']],
    backfire:[['Fierce rebuttal backfires on {p}','The reply from the number {no} was seen as arrogant. {tag} is trending again.']],
    club:[['{club} statement backs {p}','The club says it will deal with the matter internally and asks fans to stay calm. The storm eases, though the board is unhappy to be involved.']],
    calm:[['The {p} row has cooled','After tense days, attention has moved on. {tag} is no longer trending.']]
   }
  },
  // Bài đăng của người chơi khi chọn cách xử lý.
  posts:{
   vi:['Tôi xin lỗi vì những gì đã xảy ra. Tôi nhận trách nhiệm và sẽ sửa sai bằng hành động.','','Những gì đang lan truyền không phải toàn bộ sự thật. Đây là bối cảnh đầy đủ.','Tôi tôn trọng thông cáo của CLB và sẽ tập trung cho trận tới.'],
   en:['I am sorry for what happened. I take responsibility and will put it right with actions.','','What is going around is not the whole truth. Here is the full context.','I respect the club statement and will focus on the next game.']
  },
  options:[
   ['Xin lỗi công khai','−25 tranh cãi • CĐV nhà và người trung lập dịu lại • Càng muộn càng kém hiệu quả'],
   ['Im lặng chờ bão qua','Không làm gì • Khi khủng hoảng kết thúc: có thể tự lắng xuống, cũng có thể bùng lại'],
   ['Phản bác mạnh mẽ','Đánh cược • Thành công: uy tín tăng mạnh • Thất bại: tranh cãi bùng lên'],
   ['Nhờ CLB ra thông cáo','−15 tranh cãi • −3 niềm tin HLV vì CLB phải đứng ra']],
  label:'🚨 KHỦNG HOẢNG TRUYỀN THÔNG',
  levels:['','Bắt đầu','Lan rộng','Đỉnh điểm']
 },
 // Kình địch AI khịa công khai trên mạng sau trận của bạn.
 jab:{
  vi:{
   bad:['Hôm nay {s} chơi {r}/10 à? Lần đầu thấy ông hiền thế 😄','Đọc tỉ số {line} mà thương {s} ghê. Cố lên nhé, cuộc đua còn dài.','Có ai hỏi thăm {s} chưa? Nghe nói hôm nay “quên mang giày” 👟'],
   good:['{r}/10 à {s}? Được đấy. Nhưng cuối mùa mới tính nhé 😏','Trận hay đấy {s}. Tuần này tôi sẽ đáp lễ.','Ai đó nói {s} hay hơn tôi? Xem tuần sau nhé.'],
   meet:['Lần sau gặp lại, {club} chuẩn bị tinh thần đi. ⚔️','{s} nhớ nhé: một trận không làm nên mùa giải.']
  },
  en:{
   bad:['{r}/10 today {s}? Never seen you this gentle 😄','Saw {line}. Feel for you {s}. Long race, keep going.','Has anyone checked on {s}? Heard he forgot his boots today 👟'],
   good:['{r}/10 {s}? Not bad. But we count at the end of the season 😏','Good game {s}. I will answer this week.','Someone says {s} is better than me? Watch next week.'],
   meet:['Next time we meet, {club} better be ready. ⚔️','Remember {s}: one game does not make a season.']
  },
  // Lựa chọn đáp trả: 0 đáp trả, 1 phớt lờ, 2 khen lại.
  reply:{
   vi:['Bảng xếp hạng cuối mùa sẽ trả lời {rival}. Hẹn gặp ở đó.','','Cảm ơn {rival}. Có đối thủ như anh thì tôi mới phải cố mỗi ngày.'],
   en:['The end-of-season table will answer {rival}. See you there.','','Thanks {rival}. Rivals like you make me work harder every day.']
  },
  counter:{
   vi:[['Được, ghi nhận 😤 Cuối mùa nói chuyện.','Mạnh miệng ghê. Để xem.'],['Không trả lời à? Chắc đang bận tập 😄'],['Tôn trọng. Nhưng trên sân tôi vẫn không nhường.','Câu này thì tôi chịu, gặp nhau làm ly nước nhé.']],
   en:[['Noted 😤 We talk at the end of the season.','Big words. We will see.'],['No reply? Must be busy training 😄'],['Respect. But I will not give an inch on the pitch.','Fair play, drinks on me next time.']]
  },
  options:[['Đáp trả','+8 tranh cãi • Cuộc đua nóng hơn • CĐV nhà thích'],['Phớt lờ','+1 uy tín • Không cho đối thủ thêm sân khấu'],['Khen lại lịch sự','+2 uy tín • Người trung lập quý hơn • Cuộc đua bớt căng']],
  fans:{vi:['Ông này lại khịa rồi 🍿','Hóng màn đáp trả!','Đối thủ mà cũng vào khịa, vui ghê.','Cuộc đua năm nay hay thật.'],en:['Here we go again 🍿','Waiting for the reply!','Rivals trading jabs, love it.','Best race in years.']},
  title:'⚔️ Kình địch lên tiếng',done:'Bạn đã xử lý bài khịa này.'
 },
 // Bảng xu hướng tuần.
 week:{
  title:'🔥 BẢNG XU HƯỚNG TUẦN',
  kinds:{match:'Trận đấu',wave:'Tin nóng',rumor:'Tin đồn',rival:'Kình địch',crisis:'Khủng hoảng',war:'Chuyển nhượng',mine:'Bài của bạn',world:'Thế giới',argue:'Khẩu chiến',meme:'Meme',hurt:'Chấn thương'},
  tags:{
   vi:{match:'#{club}',wave:'#{s}',rumor:'#{s}Đến{rival}',rival:'#{s}Vs{rival}',crisis:'{tag}',argue:'#ĐạiChiến{club}',meme:'#Meme{s}',mine:'#{s}Official',hurt:'#MauKhỏe{s}'},
   en:{match:'#{club}',wave:'#{s}',rumor:'#{s}To{rival}',rival:'#{s}Vs{rival}',crisis:'{tag}',argue:'#{club}Banter',meme:'#{s}Memes',mine:'#{s}Official',hurt:'#GetWell{s}'}
  },
  news:{
   vi:{top:['Tuần của {p}: {tag} đứng đầu xu hướng','Bảng xu hướng tuần qua gọi tên {p}. {tag} có khoảng {n} bài viết, nhiều hơn mọi chủ đề khác.'],
    in:['Xu hướng tuần: {tag} đứng thứ {rank}','Mạng xã hội tuần qua bàn nhiều nhất về {first}. Chủ đề liên quan tới {p} là {tag}, xếp thứ {rank} với khoảng {n} bài.'],
    out:['Xu hướng tuần: {first} dẫn đầu','Tuần qua cộng đồng mạng nói nhiều về {first}. {p} không có chủ đề nào trong top {size}.']},
   en:{top:['Week of {p}: {tag} tops the trends','The weekly chart belongs to {p}. {tag} had around {n} posts, more than any other topic.'],
    in:['Weekly trends: {tag} at number {rank}','The internet talked most about {first} this week. {tag}, linked to {p}, came in at number {rank} with about {n} posts.'],
    out:['Weekly trends: {first} leads','This week the internet talked most about {first}. {p} had no topic in the top {size}.']}
  },
  // Chủ đề chung để cạnh tranh trên bảng. {leader} là CLB đầu bảng giải bạn đang đá.
  filler:{vi:['#{leader}','#ChuyểnNhượng','#SiêuPhẩmCuốiTuần','#ĐTViệtNam','#VuaPháLưới','#DerbyCuốiTuần','#TinNóngSânCỏ'],en:['#{leader}','#TransferNews','#GoalOfTheWeek','#TitleRace','#MatchdayVibes','#RefWatch','#DerbyDay']},
  empty:'Bảng xu hướng được chốt mỗi 7 ngày. Thi đấu, đăng bài và các câu chuyện trên báo sẽ đưa bạn lên bảng.',
  note:'Chốt sau mỗi 7 ngày theo lượt thích, bình luận và chia sẻ của các bài trong tuần. Đứng đầu bảng giúp tăng người theo dõi.'
 }
}
