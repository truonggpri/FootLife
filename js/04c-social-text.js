// V0.8.2 • Chữ của mạng xã hội. Chỉ chứa dữ liệu, không chứa logic.
// Biến giống press81: {p} tên, {short} tên gọi ngắn không dấu cách, {no} số áo, {club} CLB, {clubTag} tên CLB viết liền,
// {rival} đối thủ, {r} điểm. Tài khoản và khán giả nước ngoài viết tiếng Anh.
// Giữ nguyên thứ tự `accounts` vì bài đăng lưu chỉ số tài khoản.
const feed82text={
 // [tên hiển thị, ngôn ngữ ('club' = theo ngôn ngữ CLB), loại]
 accounts:[
  ['{club}','club','club'],
  ['Hội CĐV {club}','vi','fanclub'],
  ['Hội Chế Ảnh Sân Cỏ','vi','meme'],
  ['Footy Banter HQ','en','meme'],
  ['BLV Trần Quốc Bảo','vi','pundit'],
  ['Graham Pell','en','pundit']
 ],
 // Hashtag theo sự kiện: [tiếng Việt, tiếng Anh, tích cực?]
 tags:{
  star:['#{short}ĐỉnhNóc','#{short}Masterclass',true],
  poor:['#{short}ỞĐâu','#{short}Out',false],
  streak:['#PhongĐộ{short}','#{short}OnFire',true],
  slump:['#CứuLấy{short}','#{short}MustGo',false],
  bench:['#Cho{short}ĐáChính','#Free{short}',true],
  transfer:['#{short}ỞLạiĐi','#{short}Watch',true],
  scandal:['#{short}LênTiếngĐi','#{short}Drama',false],
  move:['#ChàoMừng{short}','#Welcome{short}',true],
  nationHero:['#TựHàoViệtNam','#VietnamRising',true],
  nationFlop:['#TuyểnViệtNam','#VietnamFootball',false],
  trophy:['#VôĐịch{clubTag}','#{clubTag}Champions',true],
  clapback:['#{short}ĐáXoáy','#{short}ClapBack',false]
 },
 // Bài chế ảnh sau sự kiện
 memes:{
  vi:{
   star:['Hậu vệ {rival} sau khi gặp số {no}: 🫠','Số {no} hôm nay: bật hack. Cả sân: ngồi xem 🍿'],
   poor:['Số {no} hôm nay đi dạo hơi nhiều 🚶','Fan {club} xem hết 90 phút: 😐📉'],
   slump:['{p} đi tìm phong độ, ai thấy chỉ giùm 🔍','Phong độ của số {no} dạo này: 📉📉📉'],
   streak:['Số {no} tuần này: 🔥 Tuần trước: 🔥 Tuần sau: chắc cũng 🔥'],
   scandal:['Phòng truyền thông {club} lúc này: 🔥🧯','Cả mạng hôm nay chỉ bàn một chuyện 🍿'],
   transfer:['Người đại diện của {p} mỗi khi có tin đồn: 📞💰'],
   nationHero:['Cả nước tối nay: 🇻🇳🔥🛵','Đi bão thôi anh em ơi!!! 🇻🇳'],
   trophy:['{club} vô địch, hàng xóm khỏi ngủ 🎉']
  },
  en:{
   star:['{rival} defenders after facing number {no}: 🫠','Number {no} today: cheat codes enabled 🎮'],
   poor:['Number {no} today: walking simulator 🚶','{club} fans after 90 minutes: 😐📉'],
   slump:['Has anyone seen {p}\u2019s form? 🔍','{p}\u2019s form graph lately: 📉📉📉'],
   streak:['{p} this week: 🔥 Last week: 🔥 Next week: probably 🔥'],
   scandal:['{club} media team right now: 🔥🧯'],
   transfer:['{p}\u2019s agent every transfer window: 📞💰'],
   nationHero:['Vietnam tonight: 🇻🇳🔥'],
   trophy:['{club} fans tonight: 🎉🍾']
  }
 },
 // Bình luận dưới bài đăng của bạn: [ngôn ngữ][khen|chê][chủ đề]
 comments:{
  vi:{
   pos:{
    training:['Chăm chỉ vậy ai chơi lại 💪','Tập vậy cuối tuần phải nổ nha','Idol gương mẫu ghê','Mồ hôi hôm nay là bàn thắng ngày mai 🔥','Thể lực này đá 120 phút cũng được'],
    thanks:['Thương idol quá trời 🥹','Fan cứng điểm danh!!!','Cảm ơn số {no}, mãi ủng hộ','Có lòng ghê, fan cảm động thật sự','Đúng là cầu thủ biết trân trọng khán giả'],
    challenge:['Nói được làm được nha, hóng!','Máu chiến vậy mới là cầu thủ','Căng đét, cuối tuần xem cho đã 🍿','Tự tin vậy mới đúng chất số {no}'],
    ad:['Mua ủng hộ idol liền 🛒','Idol xài là tin, chốt đơn','Có mã giảm giá không idol ơi','Kiếm tiền chính đáng mà, ủng hộ'],
    viral:['Lên xu hướng rồi kìa!!!','Ai đưa tui tới đây vậy 😂','Bài này phải 1 triệu like','Thuật toán đưa tui tới đây, không hối hận']
   },
   neg:{
    training:['Tập trên mạng hay tập trên sân vậy?','Đăng ảnh tập thì ai chả đăng được','Cuối tuần đá như hôm trước là biết tay','Tập nhiều vậy mà đá vẫn vậy 🙂'],
    thanks:['Văn mẫu PR quen thuộc','Cảm ơn bằng bàn thắng đi','Lại bài đăng cho có','Đá hay đi rồi cảm ơn sau'],
    challenge:['Ăn nói kiểu này là ăn gạch đó','Khẩu nghiệp xong thua thì quê lắm','Gáy sớm quá rồi bạn ơi 🐓','Cẩn thận gáy xong tàng hình nha','Fan đối thủ in bài này ra dán phòng thay đồ rồi đó'],
    ad:['Lại quảng cáo, unfollow đây','Chuyển nghề bán hàng online hả?','Đá bóng không lo, lo chạy quảng cáo','Trang cá nhân thành sàn thương mại rồi'],
    viral:['Hot vậy chứ trên sân có hot không?','Lên xu hướng vì drama chứ đâu phải vì đá hay','Hết trend là quên thôi']
   }
  },
  en:{
   pos:{
    training:['Love the work ethic.','Grinding. That\u2019s what we like to see.','Big game coming, looking sharp.','Fitness levels through the roof.'],
    thanks:['Class act. We love you {p}!','This is why the fans adore {p}.','Proper respect for the supporters.'],
    challenge:['Bold. I like it.','Now back it up on the pitch.','Confidence is half the game.'],
    ad:['Need this!','Fair play, get that bag.','Ordering one right now.'],
    viral:['How is this everywhere already?','Here before it hits a million.','The algorithm brought me here and I\u2019m not leaving.']
   },
   neg:{
    training:['Less posting, more scoring.','Training pics don\u2019t win games.','Show it on matchday.'],
    thanks:['PR team working overtime.','Thank us with goals.','Nice words. Now perform.'],
    challenge:['This will age badly.','Embarrassing. Delete this.','Bulletin board material for the opposition.','Talk is cheap.'],
    ad:['Another ad. Unfollow.','Sellout.','Is this a football account or a shop?'],
    viral:['Famous for the wrong reasons.','Viral today, forgotten tomorrow.']
   }
  }
 },
 // Bình luận của tài khoản nổi bật: [loại][ngôn ngữ][chủ đề hoặc sự kiện]
 notable:{
  club:{
   vi:{training:'Đi tập thôi số {no}! 💪',thanks:'Cảm ơn cổ động viên đã luôn đồng hành ❤️',ad:'Chúc mừng {p} với hợp đồng mới!',challenge:'Hẹn gặp mọi người trên sân 😅'},
   en:{training:'Back to work. 💪 #{clubTag}',thanks:'Thank you for the support, always ❤️',ad:'Congrats on the new partnership, {p}!',challenge:'See you at the stadium 😅'}
  },
  fanclub:{vi:{training:'Hội luôn ở đây ủng hộ {p} ❤️',thanks:'Hội CĐV điểm danh đầy đủ nha anh!',challenge:'Hội đã in băng rôn chờ cuối tuần 🔥',ad:'Anh em trong hội chốt đơn ủng hộ nha'}},
  pundit:{
   vi:{challenge:'Tự tin là tốt, nhưng bóng đá trả lời bằng kết quả trên sân.',training:'Một cầu thủ trẻ cần nhất là sự ổn định.'},
   en:{challenge:'Brave words. The pitch will decide whether they were wise.',training:'Consistency is what separates good players from great ones.'}
  },
  mate:{
   vi:{training:'Mai tập tiếp, đừng đến muộn nha 😂',thanks:'Khao cả đội đi ông ơi 😆',challenge:'Bình tĩnh ông ơi 😅',ad:'Cho xin một cái với 🙏'},
   en:{training:'See you at 9, don\u2019t be late 😂',thanks:'Dinner\u2019s on you tonight 😆',challenge:'Easy there 😅',ad:'Send me one 🙏'}
  }
 },
 // Câu trả lời của bạn: [cảm ơn, hẹn trên sân, đá xoáy]
 replies:{
  vi:['Cảm ơn bạn, mình sẽ cố gắng!','Hãy đợi trận tới rồi nói!','Bàn phím thì ai chả giỏi, hẹn bạn trên khán đài 🙂'],
  en:['Thanks, I\u2019ll keep working hard!','Wait for the next game!','Keyboard warriors, as always. See you at the stadium 🙂']
 }
}
