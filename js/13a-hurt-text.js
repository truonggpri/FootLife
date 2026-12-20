// V0.20.3 • Chữ cho hurt203 (13b-hurt.js): bài cập nhật chấn thương và bình luận của fan.
// Biến: {p} tên, {s} tên gọi, {no} số áo, {club} CLB, {days} số ngày nghỉ dự kiến, {diag} chẩn đoán.
const hurt203text={
 diag:{vi:['căng cơ','bong gân','gãy chân','đứt dây chằng'],en:['a muscle strain','a sprain','a broken leg','a ligament rupture']},
 where:{vi:{training:'trong buổi tập',match:'khi thi đấu',camp:'trong đợt tập trung đội tuyển',relapse:'do chấn thương tái phát'},
  en:{training:'in training',match:'during a match',camp:'on international duty',relapse:'after a relapse'}},
 post:{vi:'🩹 Cập nhật y tế: {p} bị {diag} {where}, dự kiến nghỉ {days} ngày.',en:'🩹 Medical update: {p} suffered {diag} {where} and is expected to miss {days} days.'},
 nt:{vi:'Đội tuyển Việt Nam',en:'Vietnam National Team'},
 tag:{vi:'#MauKhỏe{s}',en:'#GetWell{s}'},
 // Mỗi nhóm câu theo ngôn ngữ. Câu “lo lắng” không tính là chê.
 lines:{
  vi:{
   cheer:['Mau khỏe nhé {s}! Cả khán đài chờ cậu 💪','Nghỉ ngơi cho tốt, {club} cần cậu trở lại đầy đủ nhất.','Chúc số {no} hồi phục thật nhanh!'],
   cheerHeavy:['Sức khỏe và sự nghiệp là trên hết. Cứ hồi phục hẳn rồi hãy trở lại.','Chấn thương nặng thật, nhưng cậu còn cả sự nghiệp phía trước. Bọn mình chờ.','Không vội gì cả {s}. Về khi đã khỏe hoàn toàn nhé ❤️'],
   cheerRelapse:['Lần này nghỉ cho đủ nhé {s}, đừng vội nữa.','Tái phát thì phải điều trị kỹ hơn. Mau khỏe nhé!'],
   cheerRotation:['Mau khỏe nhé. Mong lần tới được thấy cậu đá nhiều hơn.','Chúc mau bình phục, quay lại là phải được ra sân nhiều hơn đấy!'],
   cheerSlump:['Mấy trận rồi đá hơi đuối thật. Nghỉ cho khỏe rồi về gánh tiếp nhé.','Phong độ chưa tốt thì coi như dịp nạp lại năng lượng. Chờ cậu trở lại.'],
   gap:['Mất người đang quan trọng nhất đúng lúc này thì khó rồi.','{days} ngày không có số {no}, đội sẽ khổ đây.','Đội hình mỏng thế này mà mất {s} thì lo thật.','Ai thay được {s} lúc này? Nghĩ mãi không ra.'],
   gapPos:[['Giờ ai ghi bàn cho {club} đây?','Hàng công mất mũi nhọn rồi.'],['Giờ ai kéo bóng lên cho tuyến trên đây?','Tuyến giữa thiếu người cầm nhịp rồi.'],['Hàng thủ thiếu người chỉ huy rồi.','Không có {s}, phòng ngự sẽ run lắm.'],['Khung thành giao cho ai bây giờ?','Mất thủ môn số một thì nguy to.']],
   benchJab:['Cuối cùng HLV cũng chịu đổi đội hình. Đợi mãi mới thấy đổi người 😂','Thôi coi như HLV có lý do cho người khác cơ hội.'],
   gloat:['Đáng đời 😂 Đá thế thì nghỉ là phải.'],
   defend:['Tôi cũng muốn thay người, nhưng thấy cậu ấy đau thì vui gì?'],
   relapse:['Biết ngay mà, sao lại cho đá sớm thế?','Ban y tế cần giải thích vụ ra sân sớm này.'],
   rival:['Bên tôi vừa thở phào. Chúc ông mau khỏe nhé!','Đối thủ thì đối thủ, chúc {s} mau trở lại.'],
   rivalHeavy:['Đối thủ trên sân thôi. Chúc {s} hồi phục hoàn toàn.','Không ai muốn thấy chấn thương như vậy. Mau khỏe nhé.'],
   former:['Đổi màu áo rồi vẫn mong cậu bình phục sớm.','Fan cũ vẫn theo dõi cậu. Mau khỏe nhé {s}!'],
   nation:['Cứ hồi phục hẳn đã, đừng vội về tập trung.','Đội tuyển chờ cậu, nhưng sức khỏe trước đã.'],
   camp:['Đau ngay ở đợt tập trung, tiếc quá. Mau khỏe nhé.','Về CLB điều trị cho tốt rồi lần sau lên tuyển tiếp nhé.'],
   neutral:['Đá hay dở thì tính sau, mong cậu ấy sớm trở lại.','Chấn thương là điều không ai muốn. Chúc mau khỏe.','{days} ngày cũng không quá dài, sẽ ổn thôi.'],
   neutralHeavy:['Chấn thương kiểu này cần kiên nhẫn. Chúc may mắn.','Mong ê-kíp y tế làm tốt, cậu ấy còn trẻ.']
  },
  en:{
   cheer:['Get well soon {s}! The whole stand is waiting 💪','Rest up, {club} need you back at your best.','Speedy recovery, number {no}!'],
   cheerHeavy:['Health and career come first. Come back when you are fully ready.','A serious one, but there is a whole career ahead. We will wait.','No rush {s}. Come back fully fit ❤️'],
   cheerRelapse:['Take the full time this time {s}, no rushing.','A relapse means proper treatment. Get well soon!'],
   cheerRotation:['Get well soon. Hope to see you play more when you are back.','Speedy recovery, and more minutes when you return!'],
   cheerSlump:['Has not been your best few games, fair enough. Rest and come back strong.','Use the break to recharge. We are waiting for you.'],
   gap:['Losing one of our key men right now hurts.','{days} days without number {no}, we will struggle.','The squad is thin enough already without {s}.','Who replaces {s} right now? I cannot think of anyone.'],
   gapPos:[['Who is going to score for {club} now?','Our attack just lost its spearhead.'],['Who is going to run our midfield now?','Nobody left to set the tempo in midfield.'],['Our defence just lost its leader.','Without {s} the back line will be nervous.'],['Who goes in goal now?','Losing the number one keeper is a disaster.']],
   benchJab:['Finally the manager has to change the line-up 😂','Well, at least someone else gets a chance now.'],
   gloat:['Serves him right 😂 Playing like that, a rest is overdue.'],
   defend:['I wanted him dropped too, but nobody enjoys seeing a player hurt.'],
   relapse:['Knew it. Why rush him back?','The medical staff need to explain that early return.'],
   rival:['Our lot just breathed a sigh of relief. Get well soon though!','Rivals or not, get well soon {s}.'],
   rivalHeavy:['Rivals on the pitch only. Full recovery {s}.','Nobody wants to see an injury like that. Get well.'],
   former:['Different shirt now, but still wishing you a quick recovery.','Your old fans are still watching. Get well {s}!'],
   nation:['Recover properly first, no rushing back to camp.','The national team can wait. Health first.'],
   camp:['Hurt on international duty, so unlucky. Get well soon.','Go back to the club and heal, see you next camp.'],
   neutral:['Form can wait, just hope he is back soon.','Nobody wants injuries. Get well soon.','{days} days is not too long, he will be fine.'],
   neutralHeavy:['An injury like this needs patience. Good luck.','Hope the medical team get it right, he is still young.']
  }
 }
}
