// V0.8.3 • Chữ của tin nhắn riêng. Chỉ chứa dữ liệu, không chứa logic.
// Biến: {p} tên, {nick} tên gọi, {club} CLB, {old} CLB cũ, {rival} đối thủ, {r} điểm, {feat}/{featEn} thành tích.
// Xưng hô: {ta} người nhắn tự xưng, {mi} người nhắn gọi bạn, {toi} bạn tự xưng, {ban} bạn gọi người nhận,
// {a} tiểu từ lễ phép (" ạ" khi nói với bố mẹ). Viết hoa chữ đầu ({Ta}, {Mi}, {Toi}, {Ban}) để mở đầu câu.
// Đồng đội ở CLB nước ngoài và người đại diện nước ngoài nhắn tiếng Anh. Gia đình và người yêu nhắn tiếng Việt.
const inbox83text={
 // Bối cảnh của từng sự kiện, quyết định bộ câu trả lời nhanh.
 ctx:{star:'good',streak:'good',nationHero:'good',trophy:'good',viral:'good',poor:'bad',slump:'bad',nationFlop:'bad',bench:'bad',scandal:'drama',clapback:'drama',move:'move',transfer:'transfer',injury:'hurt'},
 // Ai nhắn sau sự kiện nào: [vai, % khả năng]. Mỗi sự kiện tối đa 4 người nhắn.
 senders:{
  star:[['parent',70],['group',70],['buddy',55],['partner',45],['agent',40],['rival',30]],
  poor:[['parent',80],['mentor',60],['buddy',40],['group',35]],
  streak:[['group',60],['agent',60],['parent',50],['partner',40]],
  slump:[['mentor',70],['parent',70],['agent',50],['sib',40]],
  bench:[['agent',70],['buddy',60],['parent',60]],
  transfer:[['agent',100],['buddy',70],['parent',60],['rival',40]],
  scandal:[['agent',100],['parent',80],['sib',70],['group',40]],
  move:[['former',100],['parent',80],['sib',60]],
  nationHero:[['parent',90],['sib',70],['group',60],['partner',50]],
  nationFlop:[['parent',80],['sib',50],['buddy',50]],
  trophy:[['group',100],['parent',100],['partner',80],['agent',80],['sib',70]],
  viral:[['sib',80],['buddy',60],['agent',50]],
  clapback:[['agent',80],['sib',60],['group',50],['parent',30]],
  injury:[['parent',100],['partner',80],['mentor',70],['agent',60],['group',50]]
 },
 lines:{
  star:{
   parent:{vi:["Cả nhà xem hết trận rồi. {Mi} chơi hay lắm, {ta} tự hào về {mi}!","Hàng xóm sang nhà mình xem đông lắm. Ai cũng khen {mi}. Nhớ ăn uống đầy đủ nhé.","{Ta} khóc luôn lúc {mi} được chấm {r} điểm đấy. Giỏi lắm {mi} ơi!"]},
   partner:{vi:["Em hét to quá hàng xóm gõ cửa luôn 😂 Anh đỉnh lắm!","Xem anh đá mà tim em đập nhanh theo. Tối nay gọi cho em nhé, người hùng.","{feat} đó nha. Em phải chụp màn hình khoe hết bạn bè đây."]},
   buddy:{vi:["Hôm nay {mi} gánh team thật sự. Khao trà sữa cả đội đi chứ?","{feat} trước {rival}, {mi} hết nước chấm luôn.","Xem lại highlight mấy lần rồi, pha đó đỉnh thật. Mai tập nhớ chỉ {ta} với."],en:["Mate, that was unreal. Drinks are on you!","{featEn} against {rival}? You absolute machine.","Watched the highlights three times on the bus. Proper class today."]},
   rival:{vi:["Chơi được đấy. Nhưng tuần sau trên sân tập đừng nghĩ dễ thắng {ta}.","Ừ thì hôm nay {mi} hay. Suất đá chính vẫn chưa chắc đâu nhé."],en:["Decent game. Don't get used to the shirt though.","Fair play today. See you at training, I'm not done yet."]},
   agent:{vi:["Sau trận hôm nay có hai nhãn hàng gọi cho {ta} rồi. Giá trị của {mi} đang lên.","Điểm {r} là thứ {ta} cần để đàm phán. Cứ giữ phong độ này nhé {mi}."],en:["Two brands rang me before full time. Your value just went up.","A {r} rating is exactly what I need at the negotiating table. Keep it going."]},
   group:{vi:["Ai cho {nick} đá như vậy 🔥","Người của trận đấu đây rồi anh em ơi","Tối nay {nick} bao cả đội nhé, chốt!","Clip pha bóng lúc nãy đang lên top rồi kìa"],en:["Who let {nick} cook like that 🔥","Man of the match in the building","{nick} is buying dinner tonight, that's the rule","That clip is already all over my timeline"]}
  },
  poor:{
   parent:{vi:["Thua một trận thôi {mi}. Về nhà {ta} nấu món {mi} thích nhé.","Đừng đọc bình luận trên mạng {mi} ạ. Cả nhà vẫn tin {mi}.","{Ta} biết {mi} buồn. Ngủ một giấc thật sâu rồi mai tính tiếp."]},
   mentor:{vi:["Ai cũng có ngày tệ. Mai đến sớm, {ta} tập thêm với {mi} 30 phút.","Xem lại băng hình đi, {mi} vội quá ở mấy pha cuối. Bình tĩnh là ổn.","Đừng để một trận ảnh hưởng cả tuần. Đầu óc tỉnh táo là quan trọng nhất."],en:["Everyone has one of those. Come in early tomorrow, we'll do some extra work.","Watch the tape. You rushed it late on. Stay calm and it comes back.","Don't let one game ruin your week. Clear head, next one."]},
   buddy:{vi:["Hôm nay cả đội đều chán mà, không phải mình {mi} đâu.","Tắt điện thoại đi, đừng đọc mấy anh bàn phím. Tối đi ăn lẩu không?"],en:["Whole team was flat today, not just you.","Put the phone down, ignore the keyboard warriors. Food later?"]},
   group:{vi:["Thôi anh em, trận sau gỡ lại","Mai tập sớm nhé cả đội","Không ai đọc comment nhé, cấm"],en:["Heads up lads, we go again","Early session tomorrow, no excuses","Nobody read the comments tonight. Banned."]}
  },
  streak:{
   parent:{vi:["Dạo này {mi} đá hay quá, bố mẹ xem không sót trận nào.","Báo nào cũng nhắc tên {mi}. Nhưng đừng để bị kiêu nhé {mi}."]},
   partner:{vi:["Anh đang vào phom đấy nhé. Em thành fan cứng mất rồi.","Phong độ này mà giữ được thì cuối tuần em đến sân cổ vũ!"]},
   agent:{vi:["{N} trận liền phong độ cao. {Ta} đang có vài cuộc gọi thú vị.","Đừng thay đổi gì lúc này. Mọi người đang nhìn {mi}."],en:["That's {n} big games on the bounce. My phone is ringing.","Change nothing right now. Everyone is watching."]},
   group:{vi:["{nick} đang ở đỉnh cao phong độ","Phong độ này lên tuyển là cái chắc","Ai cản được {nick} không vậy"],en:["{nick} is on another planet right now","Keep this up and the call-ups will come","Can anyone actually stop {nick}?"]}
  },
  slump:{
   parent:{vi:["Dạo này {mi} có mệt không? Có chuyện gì thì kể {ta} nghe.","{Ta} thấy {mi} ít gọi về. Phong độ lên xuống là chuyện thường mà."]},
   mentor:{vi:["{Ta} cũng từng có quãng như {mi}. Tập cơ bản, ngủ đủ giấc, đừng cố quá.","Mấy trận rồi {mi} chơi gồng quá. Cứ đơn giản thôi, bóng sẽ tự đến."],en:["I've been where you are. Basics, sleep, don't force it.","You've been trying too hard for weeks. Keep it simple and it comes."]},
   agent:{vi:["Báo chí đang bắt đầu nói về phong độ của {mi}. Tạm thời hạn chế đăng bài nhé.","Mình cần một trận hay sớm. {Ta} lo phần truyền thông, {mi} lo phần sân cỏ."],en:["The press are starting a narrative about your form. Go quiet on socials for a bit.","We need a big game soon. I'll handle the media, you handle the pitch."]},
   sib:{vi:["{Mi} ơi, đừng đọc mấy trang anti nhé. {Ta} báo cáo hết rồi 😤","Bạn {ta} toàn hỏi {mi} sao vậy. {Ta} bảo {mi} sắp bùng nổ lại thôi."]}
  },
  bench:{
   parent:{vi:["Mấy trận rồi không thấy {mi} đá chính. Có chuyện gì với HLV không?","Ngồi dự bị cũng là học. {Ta} tin rồi {mi} sẽ có cơ hội."]},
   buddy:{vi:["HLV xếp vậy thôi, tập tốt thì kiểu gì cũng có suất. {Ta} nói thật đấy.","Ngồi cạnh {ta} trên ghế cũng vui mà 😅 Nhưng {mi} xứng đáng đá chính."],en:["Gaffer's call. Keep training like this and you'll be back.","Bench buddies again 😅 You deserve to start though."]},
   agent:{vi:["{N} trận dự bị rồi. Nếu kéo dài, {ta} sẽ nói chuyện với CLB.","Đừng phát ngôn gì về HLV lúc này. Để {ta} xử lý."],en:["That's {n} games on the bench. If it continues, I'll speak to the club.","Say nothing about the manager publicly. Leave it with me."]}
  },
  transfer:{
   agent:{vi:["{Rival} có liên hệ thật. Chưa có đề nghị chính thức, nhưng {ta} đang nghe.","Tin về {rival} không phải tự nhiên mà có. Đừng nói gì với báo, {ta} lo."],en:["{rival} have made contact. Nothing official yet, but I'm listening.","That {rival} story didn't come from nowhere. Say nothing, I'll handle it."]},
   buddy:{vi:["Ê, đọc báo thấy {mi} sắp sang {rival}? Đi thật à?","Đừng bỏ anh em nhé. Mà nếu đi thì nhớ mời {ta} sang chơi."],en:["Just saw the {rival} news. You're not leaving us, are you?","If you go, you're taking me with you. Deal?"]},
   parent:{vi:["Báo nói {mi} sắp chuyển đội à? Có gì nhớ bàn với nhà mình nhé.","Đi đâu cũng được, miễn {mi} vui và khỏe là {ta} mừng."]},
   rival:{vi:["Nghe nói {mi} sắp đi. Suất đá chính để {ta} giữ cho nhé 😏"],en:["Heard you might be off. I'll keep the shirt warm 😏"]}
  },
  scandal:{
   agent:{vi:["Đừng đăng gì, đừng trả lời ai. {Ta} đang làm việc với báo chí.","Nhãn hàng đang hỏi chuyện này. Mình cần một phản hồi thật khéo trong hôm nay."],en:["Post nothing. Reply to no one. I'm on the phone with the press.","Sponsors are asking questions. We need a smart response today."]},
   parent:{vi:["{Ta} đọc báo thấy lo quá. Có chuyện gì vậy {mi}?","Người ta nói gì kệ người ta, nhưng {mi} phải cẩn thận lời ăn tiếng nói nhé."]},
   sib:{vi:["{Mi} lên top tìm kiếm rồi đấy, nhưng không phải kiểu tốt đâu 😬","Nhóm lớp {ta} đang bàn tán về {mi}. {Ta} cãi hộ mỏi tay luôn."]},
   group:{vi:["Bình tĩnh nhé {nick}, anh em vẫn ở đây","Đừng đọc báo mấy hôm nay","Chuyện trên mạng thôi, ra sân là quên hết"],en:["Stay calm {nick}, we've got your back","Don't read anything for a few days","It's just the internet. Pitch is all that matters."]}
  },
  move:{
   former:{vi:["Phòng thay đồ vắng {mi} buồn hẳn. Sang {club} cố lên nhé!","Không ngờ {mi} đi thật. Gặp lại thì nhớ nương chân cho {ta} 😅","Cảm ơn mấy năm qua nhé. Đối đầu thì vẫn không nhường đâu!"],en:["Dressing room won't be the same without you. Smash it at {club}!","Can't believe you actually left. Go easy on me when we meet 😅","Thanks for everything, mate. Won't go easy on you though!"]},
   parent:{vi:["Sang {club} nhớ giữ sức khỏe, ăn uống cẩn thận nhé {mi}.","Cả nhà sẽ theo dõi {mi} ở đội mới. Có gì khó thì gọi về."]},
   sib:{vi:["{Mi} sang {club} rồi, mua áo đấu tặng {ta} nhé!","Bạn {ta} đòi chữ ký {mi} ở đội mới kìa 😆"]}
  },
  nationHero:{
   parent:{vi:["Cả xóm hò hét cổ vũ {mi} đấy! {Ta} tự hào lắm.","Thấy {mi} mặc áo đỏ hát quốc ca mà {ta} rưng rưng. Cảm ơn {mi}."]},
   sib:{vi:["Trời ơi {mi} ơi, cả trường {ta} đều nhắc tên {mi}!","Avatar của {ta} đổi thành ảnh {mi} rồi nha 🇻🇳"]},
   partner:{vi:["Người yêu em là người hùng của cả nước rồi 🥹","Em xem trận mà khóc theo cả sân luôn. Về nhanh nhé anh."]},
   group:{vi:["Tự hào quá {nick} ơi 🇻🇳","Về CLB là phải khao cả đội nhé","Ông lên tuyển mà đá hay hơn ở đây là sao 😂"],en:["Proud of you {nick}, massive for your country","International hero in the group chat 🇻🇳","Why do you play better for your country than for us 😂"]}
  },
  nationFlop:{
   parent:{vi:["Một trận thôi {mi}. Cả nhà vẫn tự hào vì {mi} được khoác áo tuyển.","Người ta chê thì {mi} nghe để sửa thôi, đừng buồn lâu nhé."]},
   sib:{vi:["{Ta} khóa bình luận trang fan rồi, {mi} đừng đọc nhé.","Không sao đâu {mi}, ai đá cũng có lúc hỏng mà."]},
   buddy:{vi:["Lên tuyển áp lực lắm, hiểu mà. Về đây đá lại phong độ thôi.","Đừng nghĩ nhiều, về CLB anh em chờ."],en:["International duty is tough, mate. Come back and play your game.","Shake it off. We need you back here sharp."]}
  },
  trophy:{
   group:{vi:["VÔ ĐỊCH RỒI ANH EM ƠIIII 🏆","Tối nay không ai ngủ nhé","Năm sau làm cú đúp luôn","{nick} cầm cúp ngủ chung đi"],en:["CHAMPIONS!!! 🏆","Nobody sleeps tonight","Same again next year, yeah?","{nick} is sleeping with that trophy, isn't he"]},
   parent:{vi:["Vô địch rồi! Cả nhà mở tiệc ăn mừng cho {mi} đây!","{Ta} giữ lại tờ báo hôm nay để làm kỷ niệm. Giỏi lắm {mi}."]},
   partner:{vi:["Nhà vô địch của em 🏆 Về đây em ôm một cái nào.","Em tự hào về anh lắm. Mùa giải vất vả cuối cùng cũng xứng đáng."]},
   agent:{vi:["Danh hiệu này thay đổi mọi cuộc đàm phán. Chúc mừng {mi}!","Nhà vô địch! Mùa hè này sẽ bận rộn đấy."],en:["A title changes every negotiation. Congratulations!","Champion! It's going to be a busy summer."]},
   sib:{vi:["{Mi} vô địch rồi, {ta} khoe cả trường luôn!","Cho {ta} mượn huy chương chụp ảnh nhé 🥇"]}
  },
  viral:{
   sib:{vi:["{Mi} viral rồi kìa! Bài đó lên khắp các group luôn 😆","Có người đăng lại bài của {mi} được cả chục nghìn like đấy."]},
   buddy:{vi:["Bài đăng của {mi} nổ quá, cả đội đang share.","Giờ {mi} nổi hơn cả CLB rồi đấy 😂"],en:["Your post is everywhere, the lads keep sending it to me.","You're more famous than the club now 😂"]},
   agent:{vi:["Bài vừa rồi lan rất mạnh. Có nhãn hàng muốn hợp tác.","Lượt tương tác như vậy là lợi thế lớn. Đừng đăng gì vội vàng nữa nhé."],en:["That post blew up. A brand wants in.","Engagement like that is leverage. Don't rush the next one."]}
  },
  clapback:{
   agent:{vi:["{Ta} vừa thấy câu trả lời của {mi}. Lần sau gọi {ta} trước khi bấm gửi.","Cư dân mạng thích, nhưng báo chí cũng đang chụp lại. Hạ nhiệt nhé."],en:["Saw your reply. Next time, call me before you hit send.","The fans loved it. The press screenshotted it too. Calm down."]},
   sib:{vi:["{Mi} cháy quá trời 🔥 Nhưng mẹ đọc được là bị mắng đấy.","Câu trả lời của {mi} đang được chế ảnh khắp nơi 😂"]},
   group:{vi:["Ối dồi ôi {nick} gắt thế 😂","Đá xoáy hay đấy nhưng đừng để HLV đọc","Anh em chụp màn hình lại hết rồi nhé"],en:["{nick} chose violence today 😂","Savage. Just don't let the gaffer see it.","Already screenshotted, you can't delete it now"]},
   parent:{vi:["{Ta} đọc thấy {mi} cãi nhau trên mạng. Đừng thế {mi} ạ, người ta lại nói ra nói vào."]}
  },
  injury:{
   parent:{vi:["{Ta} nghe tin {mi} bị chấn thương. Có đau lắm không? Có cần {ta} lên chăm không?","Nghỉ cho khỏi hẳn rồi hãy đá {mi} nhé. Sức khỏe là trên hết."]},
   partner:{vi:["Em lo quá. Anh nghỉ ngơi đi, em mang cháo sang nhé.","Đừng cố tập khi chưa khỏi nha anh. Em muốn anh đá lâu dài."]},
   mentor:{vi:["Chấn thương là lúc thử thách tinh thần. Nghe lời bác sĩ, đừng vội.","{Ta} từng nghỉ cả mùa. Quay lại mạnh hơn là được, đừng sốt ruột."],en:["Injuries test your head more than your body. Listen to the physio.","I missed a whole season once. Come back stronger, don't rush."]},
   agent:{vi:["{Ta} đã nói chuyện với đội y tế. Tập trung hồi phục, phần còn lại để {ta}.","Hợp đồng và nhãn hàng vẫn ổn. Đừng lo, cứ hồi phục cho tốt."],en:["Spoke to the medical team. Focus on recovery, I'll handle the rest.","Contracts and sponsors are fine. Just get yourself right."]},
   group:{vi:["Nghỉ ngơi cho khỏe {nick} ơi","Phòng thay đồ chờ {mi} về","Cả đội đá trận tới tặng {nick}"],en:["Get well soon {nick}","Dressing room isn't the same, hurry back","Next game is for you, {nick}"]}
  }
 },
 // Câu trả lời nhanh theo nhóm người nhận và bối cảnh: [[tin của bạn, câu đáp lại] theo vi và en, tác động].
 // Tác động: b gắn bó, t tin tưởng, j hạnh phúc, p áp lực, c tự tin, a tin tưởng người đại diện, h thiện cảm CĐV nhà.
 replies:{
  fam:{
   good:[[["{Toi} cảm ơn {ban} nhiều{a}. Cả nhà là động lực của {toi}.","{Ta} biết mà. Giữ sức khỏe nhé {mi}!"],null,{b:4,t:3,j:3,c:1}],[["{Toi} còn phải cố hơn nữa{a}.","Ừ, khiêm tốn thế là tốt. Nhưng nhớ nghỉ ngơi."],null,{b:2,t:2,p:-1}],[["{Toi} đang bận, lát nói sau nhé.","Ừ, lo việc đi."],null,{b:-3,t:-1,j:-1}]],
   bad:[[["{Toi} ổn mà{a}, đừng lo cho {toi}.","Ừ, nhưng có gì thì phải kể nhé."],null,{b:3,t:3,p:-2}],[["Thật ra {toi} buồn lắm{a}.","Buồn thì cứ nói ra. {Ta} luôn ở đây với {mi}."],null,{b:5,t:4,j:1,p:-4,c:-1}],[["Thôi đừng nhắc nữa.","Ừ… {ta} chỉ muốn hỏi thăm thôi."],null,{b:-3,t:-1,p:1}]],
   drama:[[["Chuyện hiểu lầm thôi{a}, {toi} sẽ giải thích rõ.","Ừ, nói rõ ràng là tốt nhất."],null,{b:3,t:4,p:-2}],[["Không có gì đâu, mạng nói quá lên thôi.","Mong là vậy. Cẩn thận nhé {mi}."],null,{b:1,t:-1}],[["Đừng đọc báo nữa.","{Ta} không đọc thì cũng có người kể mà…"],null,{b:-2,t:-2,p:2}]],
   move:[[["{Toi} hứa tuần nào cũng gọi về{a}.","Nhớ đấy nhé! {Ta} chờ."],null,{b:4,t:2,j:2}],[["{Toi} háo hức lắm, đội mới tốt lắm{a}.","Thấy {mi} vui là {ta} vui rồi."],null,{b:2,j:1,c:1}],[["Ừ, biết rồi.","…Ừ."],null,{b:-3,t:-1}]],
   transfer:[[["Chưa có gì đâu{a}, có gì {toi} bàn với cả nhà trước.","Vậy thì tốt. {Ta} yên tâm rồi."],null,{b:2,t:3}],[["Nếu có đội tốt hơn thì {toi} muốn thử sức{a}.","Đi đâu {ta} cũng ủng hộ {mi}."],null,{b:1,c:1}],[["Đừng hỏi chuyện này nữa.","Ừ, {ta} xin lỗi."],null,{b:-3,t:-2}]],
   hurt:[[["{Toi} ổn{a}, nghỉ vài hôm là khỏi.","Nhớ nghe lời bác sĩ đấy."],null,{b:3,t:2,p:-1}],[["{Ban} qua chơi với {toi} vài hôm được không?","Được chứ! {Ta} sắp xếp qua ngay."],null,{b:5,j:3,p:-3}],[["Không sao, đừng làm to chuyện.","Ừ, nhưng {ta} vẫn lo."],null,{b:-2,t:-1}]]
  },
  mate:{
   good:[[["Cả đội cùng làm mà, không phải mình {toi}.","Khiêm tốn quá đấy 😄"],["Team effort, couldn't do it without you lot.","Humble too. Disgusting 😄"],{b:4,t:2,h:1}],[["Ok tối nay {toi} khao!","Chốt! Không được bùng nhé."],["Fine, dinner's on me tonight!","Holding you to that."],{b:3,j:2}],[["Quen rồi, tuần nào chả thế 😎","Ờ… bớt bớt lại nhé."],["Get used to it 😎","Alright, calm down superstar."],{b:-2,c:2}]],
   bad:[[["Lỗi của {toi}, trận sau {toi} gỡ lại.","Thế mới là tinh thần. Cố lên!"],["My fault. I'll make it right next game.","That's the spirit."],{b:3,t:3,p:-1}],[["Mai tập thêm với {toi} được không?","Được, 7 giờ sân phụ nhé."],["Fancy some extra work with me tomorrow?","Seven a.m., training pitch two."],{b:4,t:2,c:1}],[["Hàng thủ hôm nay tệ chứ không phải tại {toi}.","…Ok, tùy {mi}."],["Wasn't me, the rest of the team was rubbish.","…Right. Okay."],{b:-5,t:-3,p:2}]],
   drama:[[["Cảm ơn đã đứng về phía {toi}.","Anh em mà, có gì cứ nói."],["Thanks for having my back.","Always."],{b:3,t:2,p:-1}],[["Haha chuyện nhỏ, quên đi.","Ok, nhưng cẩn thận đấy."],["Ha, it's nothing. Forget it.","If you say so. Be careful."],{b:1,p:-1}],[["Chuyện của {toi}, đừng xen vào.","Ok, không nói nữa."],["My business. Stay out of it.","Fine. Won't say another word."],{b:-4,t:-2,p:1}]],
   move:[[["Cảm ơn mấy năm qua. Giữ liên lạc nhé!","Chắc chắn rồi. Gặp nhau nhé!"],["Thanks for everything. Let's stay in touch!","Course we will."],{b:4,t:3}],[["Gặp nhau trên sân, đừng nương tay!","Ok, chờ đấy 😏"],["See you on the pitch. No mercy!","Bring it 😏"],{b:2,c:1}],[["Ừ, bye.","…Ok."],["Yeah, cheers.","…Okay then."],{b:-2}]],
   transfer:[[["Chưa có gì đâu, {toi} vẫn tập trung ở đây.","Nghe vậy yên tâm rồi."],["Nothing in it. I'm focused here.","Good to hear."],{b:3,t:3}],[["Không bình luận 🤐","Úp mở thế này là có chuyện rồi."],["No comment 🤐","That means yes, then."],{t:-1,c:1}],[["Có đội lớn hỏi thì đi chứ sao.","Ờ… vậy à."],["Big club calls, I'm going.","Oh. Right."],{b:-3,t:-2,c:1}]],
   hurt:[[["Sớm quay lại thôi, chờ {toi} nhé.","Nhanh lên, đội cần {mi}."],["Back before you know it.","Hurry up, we need you."],{b:2,c:1}],[["Cảm ơn nhé, đọc tin nhắn này vui hẳn.","Có gì cần cứ nhắn."],["Cheers, that actually helps.","Anything you need, shout."],{b:4,t:1,j:1}],[["Ok.","…Nghỉ ngơi nhé."],["Ok.","…Rest up."],{b:-1}]]
  },
  agent:{
   good:[[["Mình tranh thủ đàm phán lại hợp đồng nhé.","Đúng ý {ta}. Để {ta} sắp xếp."],["Let's use this to renegotiate.","My thoughts exactly. Leave it with me."],{a:4,c:1}],[["{Toi} chỉ muốn tập trung đá bóng thôi.","Hiểu rồi. {Ta} sẽ lọc bớt các lời mời."],["I just want to focus on football.","Understood. I'll filter the noise."],{a:1,p:-2}],[["Để sau đi.","Ok, nhưng cơ hội không chờ lâu đâu."],["Later.","Fine, but opportunities don't wait."],{a:-4}]],
   bad:[[["{Toi} tin {ban} sẽ xử lý được.","Cứ giao cho {ta}."],["I trust you to handle it.","That's what I'm here for."],{a:3,p:-1}],[["Mình có kế hoạch gì không?","Có. Giữ im lặng, chờ một trận hay rồi lên tiếng."],["What's the plan?","Stay quiet, wait for a big game, then we talk."],{a:2,c:1}],[["Đây là việc của {ban} mà, sao để thế này?","{Ta} sẽ làm hết sức. Nhưng đừng đổ hết lên {ta}."],["Isn't this your job? Why is this happening?","I'll do my best. Don't put it all on me."],{a:-6,p:2}]],
   drama:[[["Ok, {toi} sẽ im lặng theo lời {ban}.","Tốt. Vài hôm nữa là lắng xuống."],["Okay, I'll stay quiet like you said.","Good. It'll blow over in a few days."],{a:5,p:-3,h:1}],[["{Toi} muốn đăng lời xin lỗi.","Được, {ta} soạn giúp. Ngắn gọn và chân thành."],["I want to post an apology.","Fine, I'll draft it. Short and sincere."],{a:2,p:-1,h:3}],[["{Toi} sẽ nói thẳng, mặc kệ.","Đừng! Làm vậy sẽ to chuyện hơn đấy."],["I'm saying what I think. Whatever.","Don't! You'll make this ten times worse."],{a:-6,p:3,h:-2}]],
   move:[[["Cảm ơn {ban} đã lo vụ chuyển nhượng.","Đây mới là bắt đầu thôi."],["Thanks for sorting the move.","This is only the beginning."],{a:3}],[["Mục tiêu tiếp theo là gì?","Suất đá chính trước, rồi tính tiếp."],["What's the next goal?","Win the shirt first, then we talk."],{a:2,c:1}],[["Ok.","…Ok."],["Ok.","…Ok."],{a:-1}]],
   transfer:[[["Cứ nghe đề nghị đi.","{Ta} sẽ báo khi có con số cụ thể."],["Listen to what they offer.","I'll come back with numbers."],{a:4,c:1}],[["{Toi} muốn ở lại.","Hiểu rồi. {Ta} sẽ dùng chuyện này để tăng lương cho {mi}."],["I want to stay.","Understood. I'll use it to push for a raise."],{a:1,p:-1}],[["Chỉ nghe đội nào lớn hơn thôi.","Được, nhưng kỳ vọng cao thì áp lực cũng cao."],["Only a bigger club. Nothing less.","Fine, but big demands mean big pressure."],{a:1,p:2}]],
   hurt:[[["Nhờ {ban} lo phần báo chí giúp.","Đã xong. Không ai làm phiền {mi} đâu."],["Can you handle the press for me?","Already done. Nobody will bother you."],{a:3,p:-2}],[["Hợp đồng có ảnh hưởng gì không?","Không. {Ta} đã kiểm tra hết rồi."],["Does this affect my contract?","No. I've checked everything."],{a:2,p:-1}],[["Để {toi} yên vài hôm.","Ok. Cần gì cứ gọi."],["Leave me alone for a few days.","Fine. Call me if you need anything."],{a:-2}]]
  }
 },
 // Tên nhóm chat đội.
 group:{vi:'Nhóm đội {club}',en:'{club} • Squad chat'}
}
