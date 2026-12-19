// V0.9.2 • Bình luận trực tiếp. BLV Việt Nam cho V.League, học viện, tuyển và cúp trong nước.
// Khi bạn chơi ở giải nước ngoài, BLV của đài sở tại bình luận bằng tiếng Anh.
// Tên BLV đều là nhân vật hư cấu. Chỉ có chữ và hàm điền chữ, không có trạng thái.
const commentary92=(()=>{
 const voices={vi:['BLV Hoàng Phúc','BLV Minh Khôi','BLV Thanh Lâm'],en:['Tom Hadley','Gareth Quinn','Lewis Marsh']}
 const lines={
  kickoff:{vi:['Xin chào quý vị khán giả, {blv} cùng quý vị theo dõi trận đấu giữa {t} và {o}.','Tiếng còi khai cuộc vang lên! {t} đối đầu {o}, {blv} xin được đồng hành cùng quý vị.'],
   en:['Good afternoon, {blv} with you for {t} against {o}.','And we are under way! {t} take on {o}, and {blv} is your commentator.']},
  goal:{vi:['VÀOOO! {p} ghi bàn cho {t}! {s}','Bàn thắng! {p} không bỏ lỡ cơ hội. {s}','Lưới đã rung! {p} đưa {t} lên bảng tỷ số. {s}'],
   en:['GOAL! {p} scores for {t}! {s}','It is in! {p} makes no mistake. {s}','The net bulges! {p} finds the finish for {t}. {s}']},
  counter:{vi:['Phản công chớp nhoáng và {p} kết thúc gọn gàng! {s}'],en:['A lightning counter, finished by {p}! {s}']},
  pen:{vi:['{p} lạnh lùng trên chấm 11 m. {s}'],en:['{p} sends the keeper the wrong way from the spot. {s}']},
  penMiss:{vi:['Không thể tin được, {p} đá hỏng phạt đền!'],en:['Unbelievable, {p} misses the penalty!']},
  var:{vi:['Khoan đã... VAR vào cuộc, bàn thắng của {t} không được công nhận!'],en:['Hold on... VAR rules it out, no goal for {t}!']},
  saved:{vi:['{p} dứt điểm, thủ môn {o} cản phá xuất sắc!','Cú sút của {p} đi trúng đích nhưng không qua được thủ môn.'],
   en:['{p} shoots, and it is a fine save!','{p} tests the keeper, but it is kept out.']},
  miss:{vi:['{p} dứt điểm, bóng đi chệch khung thành.','Cơ hội cho {t}, nhưng cú sút của {p} quá hiền.','{p} vung chân, bóng bay vọt xà ngang.'],
   en:['{p} fires wide.','A chance for {t}, but {p} cannot keep it down.','{p} lets fly, and it sails over the bar.']},
  pressure:{vi:['{t} đang dồn ép liên tục, {o} chưa thể thoát khỏi phần sân nhà.','Thế trận nghiêng hẳn về {t}.'],
   en:['{t} are piling on the pressure now.','This is all {t} at the moment.']},
  halftime:{vi:['Hết hiệp một. {s}'],en:['Half-time. {s}']},
  second:{vi:['Hiệp hai bắt đầu.','Hai đội trở lại sân cho hiệp hai.'],en:['The second half is under way.','We are back under way for the second half.']},
  whistle:{vi:['Hết {n} phút! {s}.'],en:['That is {n} minutes! {s}.']},
  mineGoal:{vi:['{me} ghi bàn! Cả sân như vỡ òa! {s}','Tuyệt vời {me}! {s}'],en:['{me} scores! What a moment! {s}','Brilliant from {me}! {s}']},
  mineAssist:{vi:['{me} kiến tạo, {p} chỉ việc đệm bóng! {s}'],en:['{me} with the assist, {p} applies the finish! {s}']},
  mineSave:{vi:['{me} cứu thua xuất sắc!','Phản xạ tuyệt vời của {me}!'],en:['What a save from {me}!','Superb reflexes from {me}!']},
  mineConcede:{vi:['{me} không thể cản phá, {o} có bàn. {s}'],en:['{me} is beaten, {o} score. {s}']},
  mineOk:{vi:['{me} xử lý rất hay: {l}.','Pha {l} đẹp mắt của {me}.'],en:['Lovely play from {me}.','{me} makes it look easy.']},
  mineFail:{vi:['{me} xử lý chưa tới: {l}.','Pha {l} không thành của {me}.'],en:['{me} will not be happy with that.','Poor from {me} there.']},
  trait:{vi:['Đúng chất “{n}”, {me} lại tỏa sáng!','Không hổ danh {n}, {me} xử lý quá đẳng cấp.'],en:['That is why they call {me} “{n}”!','{me} living up to the {n} tag once again.']},
  yellow:{vi:['Thẻ vàng cho {me}.'],en:['Yellow card for {me}.']},
  red:{vi:['Thẻ đỏ! {me} phải rời sân.'],en:['Red card! {me} is sent off.']},
  coachOff:{vi:['HLV quyết định rút {me} ra nghỉ.'],en:['The manager has seen enough, {me} is replaced.']},
  leave:{vi:['{me} ra hiệu xin rời sân vì đã thấm mệt.'],en:['{me} signals to the bench and comes off.']}
 }
 const quiet={vi:[' luân chuyển bóng ở giữa sân.',' triển khai bóng sang cánh.',' tìm khoảng trống sau hàng thủ.',' giữ nhịp bằng đường chuyền ngắn.',' đẩy cao đội hình.',' phối hợp ở trung lộ.'],
  en:[' keep the ball in midfield.',' switch play to the flank.',' look for space in behind.',' knock it about patiently.',' push their lines up.',' combine through the middle.']}
 const fill=(t,v)=>t.replace(/\{(\w+)\}/g,(_,k)=>v[k]??'')
 return {
  voices,quiet,
  name:(lang,i)=>voices[lang==='en'?'en':'vi'][i]??voices.vi[0],
  line(lang,key,v,rng=Math.random){
   const set=lines[key][lang==='en'?'en':'vi']
   return fill(set[Math.floor(rng()*set.length)],v)
  }
 }
})()
