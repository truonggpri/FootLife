// V0.7.8 • Both play modes advance the same clock. Save only plain data in live.track.
// V0.9.0 • Trận mới có track.v=9: cầu thủ có tên, thế trận (mo), thể lực, tình huống theo bối cảnh,
// chuỗi pha, thẻ phạt trong trận và điểm đóng góp không bóng. Trận cũ (không có v) giữ nguyên cách tính V0.7.8.
// Mọi lựa chọn ngẫu nhiên của tình huống đều lấy từ seed + số pha, nên tải lại hay mở lại không làm đổi tình huống.
// V0.9.1 • Chỉ đạo trong trận: vai trò cá nhân (role, rl, rx), nói chuyện giờ nghỉ (ht) và thay người (out).
// Các trường này không bắt buộc: trận V0.9.0 đang đá dở thiếu chúng vẫn chạy với giá trị mặc định.
// V0.9.2 • Tường thuật (cl ngôn ngữ, blv, cm các dòng bình luận), bản đồ cú sút (sh), điểm 22 cầu thủ (pr trong báo cáo).
// Cũng không bắt buộc: trận V0.9.1 đang đá dở không có cm và sh thì bỏ qua bình luận và bản đồ cú sút.
const matchEngine=(()=>{
 const kinds={finish:'Dứt điểm',pass:'Chuyền bóng',dribble:'Rê bóng',duel:'Tranh chấp',save:'Cứu thua'}
 // Prompt, two approaches, action, pitch coordinates, chance quality (%).
 const cards=[
  [
   ['Bạn thoát xuống đối mặt thủ môn.','Đặt lòng góc xa','Bấm bóng qua đầu','finish',84,52,38],
   ['Bóng bổng đến cột xa.','Đánh đầu đập đất','Bay người đánh đầu','finish',91,34,18],
   ['Hậu vệ dâng cao, để lộ khe giữa hai người.','Chạy cắt mặt','Giả vờ lùi rồi bứt tốc','duel',74,70,32],
   ['Thủ môn đứng lệch khi đội nhà được đá phạt.','Sút qua hàng rào','Cứa lòng vào góc chết','finish',73,39,12],
   ['Bạn nhận bóng sát đường biên.','Ngoặt vào trong','Xâu kim hậu vệ','dribble',78,14,21],
   ['Bạn có khoảng trống từ 25 mét.','Sút xa căng sệt','Vô lê ngay nhịp đầu','finish',69,60,11],
   ['Đồng đội băng lên ở cánh phải.','Nhả bóng một chạm','Đánh gót xuyên tuyến','pass',66,76,16],
   ['Trọng tài chỉ tay vào chấm 11 m!','Sút chìm sát cột','Bấm bóng vào giữa','finish',88,50,76],
   // V0.18.5: thêm 8 tình huống (mã 8–15). Mã 7 luôn là phạt đền.
   ['Thủ môn đối phương đẩy bóng ra, bóng bật ngay trước mặt bạn.','Đá bồi chìm','Sút mu ngay lập tức','finish',90,46,50],
   ['Hậu vệ đối phương chuyền về hụt chân.','Cướp bóng dứt điểm sớm','Lừa thủ môn rồi đệm bóng','finish',82,44,42],
   ['Quả tạt sệt chạy qua vòng cấm.','Đệm lòng cận thành','Đánh gót bất ngờ','finish',89,56,52],
   ['Bạn được đá phạt trực tiếp ở cự ly 22 mét.','Sút căng qua hàng rào','Đá xoáy vào góc cao','finish',77,47,9],
   ['Bạn nhận bóng quay lưng ở rìa vòng cấm.','Xoay người sút sệt','Ngả người móc bóng','finish',80,52,16],
   ['Bạn đua tốc độ với trung vệ sau đường chọc khe.','Đẩy bóng vượt lên','Tì vai giành vị trí','duel',78,48,30],
   ['Phản công ba đánh hai, bạn cầm bóng giữa sân.','Chuyền ra cánh theo đà','Chọc khe giữa hai trung vệ','pass',62,50,30],
   ['Bóng bật ra từ quả phạt góc, rơi trước khung thành.','Đánh đầu cận thành','Móc bóng bằng chân','finish',92,42,30]
  ],[
   ['Tiền đạo vừa phá bẫy việt vị.','Chọc khe sệt','Rót bóng sau lưng hàng thủ','pass',65,41,38],
   ['Đối thủ áp sát ở vòng tròn giữa sân.','Đổi hướng','Xoay người qua hai cầu thủ','dribble',51,54,20],
   ['Đồng đội vẫy tay ở cột xa.','Tạt bóng sớm','Vẩy má ngoài','pass',76,87,27],
   ['Bạn điều tiết đợt phản công từ phần sân nhà.','Chuyền dọc biên','Phất chéo sân','pass',36,32,18],
   ['Đội nhà hưởng phạt góc.','Treo bóng cột gần','Tạt xoáy ra cột xa','pass',96,7,15],
   ['Hai cầu thủ cùng lao vào bóng bật ra.','Tì vai giành bóng','Cướp bóng rồi bứt tốc','duel',59,63,23],
   ['Tường phòng ngự vừa tách ra.','Bật tường nhanh','Giật gót loại trung vệ','pass',79,45,34],
   ['Đội nhà được đá phạt bên trái.','Treo bóng vào giữa','Căng ngang qua hàng rào','pass',71,19,17],
   ['Tiền vệ đối phương chuyền hỏng ngay vòng tròn trung tâm.','Áp sát đoạt bóng','Xoạc bóng từ phía sau','duel',50,40,26],
   ['Đối thủ pressing tầm cao ngay trước vòng cấm đội nhà.','Thoát pressing một chạm','Đảo chân qua người','dribble',30,50,24],
   ['Tiền đạo xoay lưng chờ bóng ở rìa vòng cấm.','Chuyền vào chân','Chọc khe một chạm','pass',72,50,31],
   ['Bạn có khoảng trống ở rìa vòng cấm, tiền đạo đang băng vào.','Chuyền sệt vào khe','Lốp bóng qua hàng thủ','pass',75,48,29],
   ['Hậu vệ biên đội nhà chạy chồng biên.','Chuyền theo đà','Tạt chéo từ trung lộ','pass',70,78,24],
   ['Bóng bổng rơi xuống trước vòng cấm đối phương.','Đỡ bóng rồi chuyền ra cánh','Đệm bóng một chạm cho tiền đạo','pass',72,50,25],
   ['Đội nhà đá phạt góc ngắn.','Chuyền ngắn bật lại','Tạt chéo bất ngờ','pass',94,92,20],
   ['Bạn bị hai tiền vệ đối phương kẹp giữa sân.','Che bóng xoay người','Lách qua khe hẹp','dribble',55,40,22],
   // V0.18.6: tiền vệ tự dứt điểm, bàn thắng tính riêng vào a.gl.
   ['Bóng bật ra rìa vòng cấm, bạn đứng đón ở cự ly 20 mét.','Sút căng sệt','Vô lê ngay nhịp đầu','finish',72,55,11],
   ['Tiền đạo đặt bóng chéo về, bạn băng vào từ tuyến hai.','Đặt lòng góc xa','Sút mu chân cận thành','finish',83,58,30],
   ['Bạn băng vào cột gần đón quả tạt từ cánh trái.','Đánh đầu cắt mặt','Vô lê nghiêng người','finish',86,40,18]
  ],[
   ['Tiền đạo bứt tốc sát biên.','Ép ra biên','Xoạc bóng đúng nhịp','duel',27,83,25],
   ['Quả tạt rơi ở cột xa.','Đánh đầu phá bóng','Bật cao khống chế','duel',10,32,36],
   ['Đối thủ phản công hai đánh một.','Lùi về bọc lót','Lao lên cắt đường chuyền','duel',32,51,42],
   ['Hai tiền đạo khóa đường lên bóng.','Chuyền cho hậu vệ biên','Chuyền xuyên tuyến','pass',22,66,24],
   ['Đối thủ ngoặt bóng vào trung lộ.','Che góc sút','Tắc bóng từ bên cạnh','duel',17,59,29],
   ['Thủ môn đã rời khung thành.','Lùi về chắn bóng','Đổ người phá ngay trên vạch','duel',5,46,65],
   ['Bạn bị ép sát đường biên.','Đổi chân thoát pressing','Xâu kim tiền đạo','dribble',38,12,22],
   ['Đối phương đá phạt nhanh.','Theo người ở cột gần','Băng ra cắt bóng','duel',12,70,32],
   ['Tiền đạo đối phương nhận bóng quay lưng trước vòng cấm.','Đeo bám sát','Cắt bóng trước mặt','duel',24,50,30],
   ['Quả tạt sớm từ cánh phải bay vào vòng cấm.','Đánh đầu phá ra biên','Đánh đầu chuyền cho đồng đội','duel',12,42,30],
   ['Tiền vệ đối phương tung cú sút xa.','Đứng chắn đường bóng','Lao người chặn bóng','duel',22,50,30],
   ['Bạn cầm bóng, tiền đạo đội nhà đang chạy chỗ.','Chuyền ngắn cho tiền vệ','Phất dài vượt tuyến','pass',30,50,22],
   ['Đối thủ rê bóng tốc độ vào vòng cấm.','Lùi chậm giữ khoảng cách','Tắc bóng quyết đoán','duel',16,55,33],
   ['Đường chuyền dài vượt qua đầu bạn.','Quay người đua tốc độ','Đánh đầu ngược về thủ môn','duel',20,50,34],
   ['Đối thủ đá phạt bên cánh.','Kèm người ở cột xa','Dâng lên bẫy việt vị','duel',14,38,28],
   ['Bạn bị áp sát ngay trước vòng cấm đội nhà.','Chuyền trả thủ môn','Lừa người rồi phát động','dribble',18,45,24],
   // V0.18.6: hậu vệ dâng lên không chiến ở pha cố định.
   ['Đội nhà hưởng phạt góc, bạn dâng lên vòng cấm đối phương.','Đánh đầu chéo góc','Bật cao đánh đầu dội đất','finish',91,44,14],
   ['Quả đá phạt treo vào cột xa, bạn thoát khỏi người kèm.','Đánh đầu ngược về góc gần','Ngả người vô lê','finish',89,36,12]
  ],[
   ['Đối thủ sút xa, bóng nảy trước mặt bạn.','Đẩy bóng ra biên','Bắt dính','save',5,55,16],
   ['Bóng từ quả phạt góc đang xoáy vào cầu môn.','Đấm bóng','Bật cao ôm gọn','duel',9,37,28],
   ['Tiền đạo thoát xuống đối mặt.','Khép góc sút','Lao ra cản phá','save',13,52,44],
   ['Bạn vừa ôm gọn bóng, cánh trái đang trống.','Ném bóng nhanh','Phát bóng dài phản công','pass',14,29,14],
   ['Cú sút phạt vòng qua hàng rào.','Bay người đẩy bóng','Bắt dính sát cột','save',4,61,25],
   ['Cú đánh đầu cận thành!','Cản bằng tay','Phản xạ bằng chân','save',4,42,39],
   ['Tiền đạo đuổi theo đường chuyền về.','Chuyền ngắn ra biên','Phất lên tuyến trên','pass',10,70,22],
   ['Đối thủ được hưởng phạt đền.','Chờ nhịp sút','Đoán hướng và bay sớm','save',3,50,76],
   ['Tiền đạo đối phương đi bóng một mình vào vòng cấm.','Đứng chờ khép góc','Lao ra chân tiền đạo','save',12,50,42],
   ['Quả tạt bổng rơi vào vùng 5 m 50.','Đấm bóng ra xa','Băng ra bắt bước một','duel',6,50,30],
   ['Cú sút chìm sát cột gần.','Đổ người cản bóng','Bắt gọn sát chân cột','save',4,40,26],
   ['Đồng đội chuyền về hơi mạnh.','Khống chế an toàn','Phát bóng một chạm','pass',6,50,15],
   ['Đối thủ lốp bóng từ giữa sân.','Lùi về đẩy bóng qua xà','Bật nhảy bắt dính','save',3,50,30],
   ['Đối thủ đá phạt trực tiếp sát vòng cấm.','Đứng sau hàng rào','Nhích sớm về góc xa','save',4,45,31],
   ['Bóng hỗn loạn trong vòng cấm sau quả phạt góc.','Ôm bóng nằm xuống','Phản xạ đẩy bóng','save',3,48,35],
   ['Đối thủ sút xa từ 30 mét.','Bắt gọn trước ngực','Đẩy bóng qua xà','save',6,50,12],
   // V0.18.6: chỉ xuất hiện khi đội nhà bị dẫn từ phút 88, không nằm trong bộ bài thường.
   ['Phút bù giờ, đội nhà hưởng phạt góc. HLV ra hiệu cho bạn dâng lên!','Đánh đầu chéo góc','Bay người vô lê','finish',92,46,15]
  ]
 ]
 const cap=(n,min,max)=>Math.max(min,Math.min(max,n))
 const clock=m=>m+'′'
 const side=()=>({pos:0,shots:0,target:0,xg:0,corners:0})
 const v9=a=>a.track?.v===9
 // Tên cầu thủ của các đội tuyển không có trong dữ liệu giải: [tên, họ].
 const extraNames={1:[['Somchai','Anan','Kittisak','Nattapong','Thanawat','Phuwadol','Wichai','Sakda','Chaiwat','Pongsak'],['Srisuk','Kaewmanee','Boonmee','Thongdee','Chaiyaporn','Saetang','Wongsa','Rattana','Sukjai','Phromma']],
  2:[['Rizky','Dimas','Fajar','Bagas','Ilham','Yoga','Arif','Hendra','Rendy','Agung'],['Pratama','Saputra','Nugroho','Wijaya','Santoso','Hidayat','Setiawan','Kurniawan','Ramadhan','Firmansyah']],
  3:[['Haruto','Sota','Yuma','Riku','Kaito','Ren','Hinata','Sora','Daiki','Kenta'],['Tanaka','Sato','Suzuki','Takahashi','Watanabe','Yamamoto','Nakamura','Kobayashi','Kato','Yamada']],
  4:[['Min-jun','Seo-jun','Do-yun','Ha-jun','Ji-ho','Joon-young','Sung-min','Tae-hyun','Woo-jin','Hyun-woo'],['Kim','Lee','Park','Choi','Jung','Kang','Cho','Yoon','Jang','Lim']],
  // V0.13.0: các đội tuyển AFF Cup và Asian Cup.
  12:[['Hakimi','Syafiq','Faisal','Akhyar','Safawi','Arif','Haziq','Azam','Danial','Irfan'],['Rahman','Ismail','Hamid','Yusof','Rashid','Aziz','Hassan','Ibrahim','Razak','Kamal']],
  13:[['Ikhsan','Hariss','Shawal','Faris','Song','Zulfahmi','Jacob','Adam','Hafiz','Ryhan'],['Fandi','Harun','Anuar','Ramli','Ui-young','Arshad','Mahler','Swandi','Nor','Stewart']],
  14:[['Jose','Mark','Angel','Kevin','Sandro','Patrick','Oliver','Martin','Javier','Amani'],['Reyes','Santos','Guirado','Ingreso','Bahadoran','Reichelt','Bedic','Steuble','Aguinaldo','Ramos']],
  16:[['Mehdi','Sardar','Alireza','Saman','Ali','Ehsan','Milad','Saeid','Majid','Hossein'],['Taremi','Azmoun','Jahanbakhsh','Ghoddos','Karimi','Hajsafi','Mohammadi','Ezatolahi','Hosseini','Rezaei']],
  19:[['Eldor','Jaloliddin','Abbosbek','Otabek','Oston','Khojimat','Rustam','Sherzod','Jasur','Utkir'],['Shomurodov','Masharipov','Fayzullaev','Shukurov','Urunov','Erkinov','Ashurmatov','Nasrullaev','Yakhshiboev','Yusupov']],
  20:[['Wei','Lei','Hao','Jun','Peng','Xin','Yang','Tao','Bin','Chen'],['Wu','Zhang','Wang','Li','Liu','Zhao','Chen','Yang','Huang','Zhou']]}
 const nationSet={0:9,5:6,6:5,7:2,8:1,9:2,10:4,11:6,15:1,17:8,18:8}
 // V0.9.1: vai trò cá nhân, nói chuyện giờ nghỉ.
 const roles=['Giữ vị trí','Dâng cao','Pressing']
 const roleNote=['An toàn hơn khi chọn cách chắc chắn','Pha liều dễ thành công hơn, trận đấu mở hơn, tốn sức','Cướp bóng sớm, đẩy thế trận lên, tốn sức nhất, dễ nhận thẻ']
 const role=s=>s.role??0
 // ht: 0 không phát biểu, 1 động viên, 2 đòi hỏi và cả đội hưởng ứng, 3 đòi hỏi nhưng đồng đội phật ý, 4 im lặng hồi sức.
 const talks=[['Động viên mọi người','Cả đội bình tĩnh lại, thế trận nhích về phía đội nhà'],['Đòi hỏi cả đội phải hơn thế','Cú hích lớn nếu mọi người nghe bạn, phản tác dụng nếu không'],['Im lặng, tập trung hồi sức','Hồi 8 điểm thể lực cho bản thân']]
 const talkText=['Không phát biểu','Động viên mọi người','Đòi hỏi · Cả đội hưởng ứng','Đòi hỏi · Đồng đội phật ý','Im lặng hồi sức']
 const tidy=n=>String(n).replaceAll('_',' ')
 function invent(rng,nation,shape){
  const set=extraNames[nation]||nameSets[nationSet[nation]??9],[a,b]=set,vn=set===nameSets[9]
  const one=list=>list[Math.floor(rng()*list.length)]
  // Tên Việt: họ + tên đệm + tên. Tên nước ngoài: tên + họ.
  return shape.map(pos=>[tidy(vn?one(a)+' '+pickMiddle(Math.floor(rng()*9999))+' '+one(b):one(a)+' '+one(b)),pos])
 }
 // Đội hình hai bên: 10 đồng đội (trừ bạn) và 11 đối thủ, mỗi người [tên, vị trí 0 tiền đạo … 3 thủ môn].
 function squads(a,seed){
  const rng=seeded(seed),xi=formation(a.plan?.us??0).slice(0,11),mine=xi.lastIndexOf(g.pos)
  const without=list=>list.filter((_,k)=>k!==mine)
  try{
   if(nextNT()){
    const m=nextNT()
    // V0.13.1: đồng đội là cầu thủ Việt Nam thật trong thế giới giả lập.
    return [nt131.eleven(xi,mine),invent(rng,m.b,formation(1).slice(0,11))]
   }
   const x=nextCup(),other=x?cupOther(x.m):pro()*100+opponent(round())
   const team=(c,t)=>{
    const shape=shapeFor(t).slice(0,11)
    if(!c)return shape.map((pos,k)=>[rosterName(t,k),pos])
    return shape.map((_,k)=>{const p=playerInfo(c,t,k);return [tidy(p.name),p.pos]})
   }
   const own=pro()?team(pro(),L().team):mates().slice(0,11).map(p=>[p.name,Math.max(0,positions.indexOf(p.job))])
   while(own.length<11)own.push(['Số '+(own.length+2),xi[own.length]])
   const ours=pro()?without(own):own.slice(0,10)
   return [ours,team(cupCountry(other),other%100)]
  }catch{
   return [xi.filter((_,k)=>k!==mine).map((pos,k)=>['Đồng đội số '+(k+2),pos]),xi.map((pos,k)=>['Đối thủ số '+(k+1),pos])]
  }
 }
 // Chọn người ghi bàn và kiến tạo theo vị trí. Đồng đội thân với bạn có trọng số cao hơn.
 function scorer(a,team,rng=Math.random){
  const list=a.track.sq[team],bonds=team?{}:Object.fromEntries((R()?mates():[]).map(p=>[p.name,p.bond]))
  const pickBy=w=>{const ws=list.map(([n,pos])=>w[pos]*(1+Math.max(0,(bonds[n]??50)-50)/50)),t=ws.reduce((x,y)=>x+y,0);let r=rng()*t;for(let i=0;i<ws.length;i++){r-=ws[i];if(r<0)return i}return 0}
  const who=pickBy([6,3,1,0]),helper=rng()<.7?pickBy([2,4,1.5,.2]):-1
  return [list[who][0],helper>=0&&helper!==who?list[helper][0]:'']
 }
 function goalLine(a,team,m,name,assist,how=''){
  const s=a.track
  s.goals.push([m,team,name,assist]);if(s.goals.length>30)s.goals.shift()
  a.events.push(clock(m)+' • ⚽ '+name+' ghi bàn cho '+s.tn[team]+how+(assist?' (kiến tạo: '+assist+')':'')+' • '+a.us+' – '+a.them)
 }
 // Thể lực tính lại từ lúc vào sân, không cộng dồn nên không lệch khi tải lại.
 function stamina(a){
  const s=a.track
  if(!v9(a))return 100
  const on=a.start?0:60,played=Math.max(0,Math.min(s.out?.[0]??s.minute,a.extra?120:90)-on)
  return cap(Math.round(s.st0-s.dr*played/100-s.ex-Math.floor((s.rx??0)/10)+(s.ht===4?8:0)),0,100)
 }
 const fatigue=a=>v9(a)?Math.max(0,Math.round((60-stamina(a))/4)):Math.max(0,a.i-2)*2
 const nudge=(s,d)=>{s.mo=cap(Math.round(s.mo+d),-60,60)}
 // V0.9.2: ghi một dòng bình luận. team đổi chỗ {t} và {o} để câu nói theo đội vừa có tình huống.
 function say(a,key,v={},team=0){
  const s=a.track
  if(!v9(a)||!s.cm)return
  const rng=seeded(s.seed+Math.imul(s.cm.length+s.minute+1,2654435))
  const text=commentary92.line(s.cl,key,{t:s.tn[team],o:s.tn[1-team],s:s.tn[0]+' '+a.us+' – '+a.them+' '+s.tn[1],me:g.name,blv:commentary92.name(s.cl,s.blv),...v},rng)
  s.cm.push([s.minute,text]);if(s.cm.length>80)s.cm.shift()
 }
 function start(a,auto){
  const derby=!!a.plan&&town(cupCountry(a.plan.other),a.plan.other%100)===here()
  // V0.18.5: 15 tình huống thường (0–6, 8–15), mã 7 là phạt đền.
  const pool=[0,1,2,3,4,5,6,8,9,10,11,12,13,14,15]
  if(g.pos===1||g.pos===2||roll(12))pool.push(7)
  // V0.18.6: tiền vệ có thêm 16–18, hậu vệ 16–17 (tự dứt điểm). Mã 16 của thủ môn chỉ đến từ card9.
  if(g.pos===1)pool.push(16,17,18)
  if(g.pos===2)pool.push(16,17)
  // V0.16.2: trận có thể tới 10 pha, hết thẻ thì xáo lại bộ thẻ.
  // V0.19.0: bốc có trọng số theo bản sắc tấn công đội nhà (pha tấn công) và đối thủ (pha phòng ngự).
  const [own,opp]=style190.pair(),wt=id=>style190.weight(cards[g.pos][id],own,opp)
  const full=[...pool],deck=a.times.map(()=>{
   if(!pool.length)pool.push(...full)
   let r=Math.random()*pool.reduce((n,id)=>n+wt(id),0),j=0
   for(;j<pool.length-1;j++){r-=wt(pool[j]);if(r<0)break}
   return pool.splice(j,1)[0]})
  // V0.18.9: giới hạn số tình huống tự dứt điểm mỗi trận (trừ phạt đền): tiền đạo khoảng 20% số pha,
  // tiền vệ tối đa 2, hậu vệ tối đa 1. Phần còn lại thay bằng pha khác chưa có trong bộ bài.
  if(g.pos<3){
   const own=cards[g.pos],shots=id=>own[id][3]==='finish'&&id!==7,other=own.map((_,i)=>i).filter(i=>!shots(i)&&i!==7)
   let left=g.pos===0?Math.max(1,Math.round(deck.length*FINSHARE+.5)):g.pos===1?2:1
   // V0.19.0: giữ trước các cú dứt điểm hợp bản sắc đội nhà; thẻ thay thế cũng bốc theo trọng số.
   const slots=deck.map((id,j)=>j).filter(j=>shots(deck[j])).sort((x,y)=>wt(deck[y])-wt(deck[x])||Math.random()-.5)
   for(const j of slots.slice(left)){
    const free=other.filter(i=>!deck.includes(i)),from=free.length?free:other
    let r=Math.random()*from.reduce((n,id)=>n+wt(id),0),k=0
    for(;k<from.length-1;k++){r-=wt(from[k]);if(r<0)break}
    deck[j]=from[k]
   }
  }
  // V0.18.7: vai trò đá phạt cố định thêm mã 19–21 vào bộ bài trận CLB.
  setp187.inject(deck)
  a.track={auto,derby,deck,base:[...a.times],minute:0,teams:[side(),side()],plays:[],change:0,taunt:roll(derby?75:22)?1:-1}
  const s=a.track,seed=Math.floor(Math.random()*2147483646)+1
  // V0.9.0: các trường mới của trận.
  Object.assign(s,{v:9,seed,mo:0,mh:[],goals:[],ob:0,obn:0,yc:0,ex:0,used:0,cx:[],
   home:nextNT()?0:venue(round())==='Sân nhà'?1:-1,
   st0:cap(Math.round(g.e*.6+40),40,100),dr:Math.round(((a.plan?.us===0?60:45)+(g.age>=31?8:0))*facet188.drain()),
   tn:[nextNT()?'Việt Nam':homeClub(),nextRival()],sq:squads(a,seed),
   // V0.9.2: BLV nước sở tại nói tiếng Anh khi bạn chơi ở giải nước ngoài.
   cl:pro()>=1&&pro()<=8&&!nextNT()?'en':'vi',blv:seed%3,cm:[],sh:[],ids:[own,opp]})
  // V0.20.11: cơ hội độc diễn của trận (tối đa 1).
  const so=solo211.plan(deck,id=>cards[g.pos][id]?.[3],seed);if(so)s.so=so
  say(a,'kickoff')
  const intro=style190.kickoff(own,opp,s.tn,s.cl);if(intro)s.cm.push([0,intro])
  if(derby)a.events.push('Derby • Hai đội cùng thành phố, nhịp trận đấu tăng.')
  if(!a.start)a.events.push('Bạn bắt đầu trận đấu trên ghế dự bị.')
 }
 // Trả về 2 bàn thắng, 1 trúng đích, 0 chệch. V0.9.2 ghi vị trí cú sút vào s.sh (sân 0–100, đội bạn tấn công sang phải).
 function shot(a,team,xg,goal,onTarget=false,at=null){
  const t=a.track.teams[team],hit=goal||onTarget||roll(30)
  t.shots++;t.xg+=xg
  if(hit)t.target++
  if(goal)a[team?'them':'us']++
  else if(roll(32))t.corners++
  const out=goal?2:hit?1:0,sh=a.track.sh
  if(v9(a)&&sh){
   const depth=Math.round(5+(100-Math.min(95,xg))*.24+Math.random()*6),wide=Math.round(50+(Math.random()-.5)*(20+depth*1.4))
   const [x,y]=at??[team?depth:100-depth,wide]
   sh.push([a.track.minute,team,cap(Math.round(x),0,100),cap(Math.round(y),0,100),cap(Math.round(xg),0,100),out]);if(sh.length>60)sh.shift()
  }
  return out
 }
 // Advance the play between decisions, never replaying a minute on reload.
 function advance(a,to){
  const s=a.track
  if(s.minute>=to)return
  if(v9(a))return advance9(a,to)
  const gap=pro()?matchAdvantage():0
  while(s.minute<to){
   const m=++s.minute
   if(m===60){
    adjustPlan(a,m)
    if(!a.start)a.events.push('60′ • Bạn được tung vào sân.')
   }
   if(m===70){
    s.change=a.us>a.them?-1:1
    a.events.push('70′ • HLV '+(s.change<0?'thêm một hậu vệ để giữ tỷ số.':'tung tiền đạo mới vào sân để tăng sức ép.'))
   }
   const p=a.plan,edge=gap+(p?.edge||0)
   const control=style=>style===1?6:style===3?-5:0
   const team=roll(cap(50+(a.sentOff?-10:0)+edge*.62+control(p?.us)-control(p?.them)+s.change*3,30,70))?0:1
   s.teams[team].pos++
   const tempo=tempoBias(p)+(p?.them===0?2:p?.them===3?-2:0)
   // Personal actions replace some of the background chances on the same side.
   const involved=m<=90&&(a.start||m>=60)&&team===(g.pos<2?0:1)
   if(!roll(21+tempo+(s.derby?4:0)+s.change*2-(involved?[12,9,9,12][g.pos]:0)))continue
   const penalty=roll(1),xg=penalty?76:pick([4,6,8,11,14,19])
   const goal=roll(xg)
   if(goal&&!penalty&&roll(6)){
    a.events.push(clock(m)+' • VAR hủy bàn của '+(team?'đối thủ':'đội nhà')+' do việt vị.')
    continue
   }
   shot(a,team,xg,goal)
   if(goal||penalty)a.events.push(clock(m)+' • '+(team?'Đối thủ':'Đồng đội')+(goal?' ghi bàn':' đá hỏng')+(penalty?' từ chấm 11 m':'')+' • '+a.us+' – '+a.them)
  }
 }
 function advance9(a,to){
  const s=a.track,gap=pro()?matchAdvantage():0,rng=seeded(s.seed+Math.imul(s.minute+1,7919))
  while(s.minute<to){
   const m=++s.minute,lead=a.us-a.them
   // try/finally: dòng bình luận cuối hiệp vẫn chạy khi phút đó kết thúc sớm bằng continue.
   try{
   if(m===46)say(a,'second')
   if(m===60){
    adjustPlan(a,m)
    if(!a.start&&!a.off)a.events.push('60′ • Bạn được tung vào sân.')
   }
   if(m===70){
    s.change=lead>0?-1:1
    a.events.push('70′ • HLV '+(s.change<0?'thêm một hậu vệ để giữ tỷ số.':'tung tiền đạo mới vào sân để tăng sức ép.'))
    // HLV rút bạn ra khi chơi kém hoặc kiệt sức.
    if(a.start&&!a.off&&!a.extra){
     const st=stamina(a)
     if(grade(a)<5.4||st<20){
      a.off=true;s.out=[70,1];a.trust-=1;say(a,'coachOff')
      a.events.push('70′ • HLV rút '+g.name+' ra nghỉ'+(st<20?' vì đã kiệt sức.':' sau màn trình diễn kém.'))
     }
    }
   }
   const onPitch=!a.off&&(a.start||m>=60),r=role(s)
   // Vai trò tốn thêm sức (phần mười điểm mỗi phút). Pressing đẩy thế trận lên.
   if(onPitch&&m<=(a.extra?120:90))s.rx=Math.min(400,(s.rx??0)+[0,1,2][r])
   // Thế trận nguội dần về 0, sân nhà kéo nhẹ về đội chủ nhà, đội bị dẫn cuối trận dồn lên.
   nudge(s,-s.mo*(s.derby?.06:.1)+s.home*.8+(m>=75&&lead?(lead<0?3:-3):0)+(onPitch&&r===2?1:0))
   if(m%5===0&&m<=120)s.mh.push(s.mo)
   // Bình luận khi thế trận nghiêng hẳn về một phía (mỗi lần vượt ngưỡng 30).
   const tilt=s.mo>=30?1:s.mo<=-30?-1:0
   if(tilt&&tilt!==s.tilt)say(a,'pressure',{},tilt>0?0:1)
   if(s.cm)s.tilt=tilt
   const p=a.plan,edge=gap+(p?.edge||0)
   const control=style=>style===1?6:style===3?-5:0
   const team=roll(cap(50+(a.sentOff?-10:0)+edge*.62+control(p?.us)-control(p?.them)+s.change*3+s.mo*.22,25,75))?0:1
   s.teams[team].pos++
   // Đóng góp không bóng: chạy chỗ, pressing, bọc lót, hoặc mắc lỗi khi đuối sức.
   if(onPitch&&m<=(a.extra?120:90)){
    const st=stamina(a),attack=g.pos<2
    if((team===0)===attack&&roll([5,6,7,3][g.pos]+(r?2:0))){s.ob+=st<30?-5:5;s.obn+=st<30?0:1}
    s.ob=cap(s.ob,-80,80)
   }
   const tempo=tempoBias(p)+(p?.them===0?2:p?.them===3?-2:0)
   const involved=m<=90&&onPitch&&team===(g.pos<2?0:1)
   const push=team===0?s.mo:-s.mo
   // Dâng cao làm trận đấu mở cho cả hai đội. Hậu vệ giữ vị trí bớt cơ hội cho đối thủ.
   const exposure=onPitch?(r===1?2:r===0&&g.pos>=2&&team===1?-1:0):0
   if(!roll(21+tempo+(s.derby?4:0)+s.change*2+push/8+exposure-(involved?[12,9,9,12][g.pos]:0)))continue
   // Phản công: đội đang dẫn bị dồn ép có cơ hội ngon hơn.
   const counter=(team===0?lead>0:lead<0)&&push<-20
   const penalty=roll(1),xg=penalty?76:counter?pick([11,14,19,24]):pick([4,6,8,11,14,19])
   const goal=roll(xg)
   if(goal&&!penalty&&roll(6)){
    a.events.push(clock(m)+' • VAR hủy bàn của '+s.tn[team]+' do việt vị.')
    say(a,'var',{},team)
    continue
   }
   const out=shot(a,team,xg,goal)
   nudge(s,team?-4:4)
   if(goal){
    const [name,assist]=scorer(a,team,rng)
    goalLine(a,team,m,name,penalty?'':assist,penalty?' từ chấm 11 m':counter?' sau pha phản công':'')
    say(a,penalty?'pen':counter?'counter':'goal',{p:name},team)
    if(assist&&!penalty&&s.cm)s.cm.at(-1)[1]+=s.cl==='en'?' Lovely assist from '+assist+'.':' Đường kiến tạo của '+assist+'.'
    nudge(s,team?8:-8)
   }else if(penalty){
    const name=scorer(a,team,rng)[0]
    a.events.push(clock(m)+' • '+name+' ('+s.tn[team]+') đá hỏng phạt đền • '+a.us+' – '+a.them)
    say(a,'penMiss',{p:name},team)
   }else if(s.cm)say(a,out?'saved':'miss',{p:scorer(a,team,rng)[0]},team)
   }finally{
    if(m===45)say(a,'halftime')
    if(m===90||m===120)say(a,'whistle',{n:m})
   }
  }
 }
 // Bối cảnh của pha bóng: [nhãn, câu dẫn].
 function situation(a){
  const s=a.track,m=a.times[a.i],lead=a.us-a.them,st=stamina(a)
  const tags=[]
  if(s.cx.includes(a.i))tags.push('chain')
  if(m>=70&&lead<0)tags.push('chasing')
  if(m>=70&&lead>0)tags.push('protecting')
  if(st<40)tags.push('tired')
  if(s.mo>=25)tags.push('ontop');else if(s.mo<=-25)tags.push('pressed')
  if(m<20)tags.push('early')
  if(s.derby)tags.push('derby')
  return tags
 }
 const lead9={chain:['Tiếp nối pha vừa rồi, bóng vẫn trong chân bạn.','Pha xử lý trước mở ra khoảng trống.'],
  chasing:['Đội nhà đang thua, cả đội dồn lên tìm bàn gỡ.','Thời gian không còn nhiều, khán đài thúc giục.'],
  protecting:['Đội nhà đang dẫn, đối thủ dồn ép những phút cuối.','Còn ít phút, cả đội lùi sâu giữ tỷ số.'],
  tired:['Đôi chân bắt đầu nặng.','Bạn thở dốc sau loạt nước rút.'],
  ontop:['Đội nhà đang áp đảo thế trận.','Đối thủ bị đẩy lùi về phần sân nhà.'],
  pressed:['Đối thủ đang lấn lướt.','Đội nhà bị ép sân liên tục.'],
  early:['Những phút đầu, hai đội còn thăm dò.'],derby:['Khán đài derby rực lửa.']}
 // Pha theo lịch dùng bộ bài đã xáo lúc bắt đầu trận. Pha nối tiếp (s.cx) chọn theo seed
 // một tình huống dứt điểm hoặc chuyền quyết định chưa dùng trong trận.
 // Ô trong bộ bài của pha hiện tại (bỏ pha nối tiếp và các bước độc diễn).
 const slot=a=>a.i-a.track.cx.filter(i=>i<a.i).length-(a.track.sx??[]).filter(i=>i<a.i).length
 const soloStep=a=>v9(a)&&!!a.track.sx?.includes(a.i)
 function card9(a){
  const s=a.track
  // V0.18.6: thủ môn lên tham gia phạt góc cuối trận khi đội nhà đang bị dẫn.
  if(g.pos===3&&!(s.used>>16&1)&&a.times[a.i]>=88&&a.us<a.them&&seeded(s.seed+Math.imul(a.i+1,49157))()<.25)return 16
  if(!s.cx.includes(a.i))return s.deck[slot(a)]
  const rng=seeded(s.seed+Math.imul(a.i+1,104729)),pool=cards[g.pos]
  // V0.18.9: pha nối tiếp của tiền đạo, tiền vệ 70% là chuyền hoặc rê bóng (hậu vệ luôn vậy), để số cú dứt điểm mỗi trận hợp lý.
  const want=g.pos===2||g.pos<2&&rng()<.7?['pass','dribble']:['finish','pass']
  const keep=i=>i!==7&&!(g.pos===3&&i===16)&&want.includes(pool[i][3])
  let ids=pool.map((_,i)=>i).filter(i=>keep(i)&&!(s.used>>i&1))
  if(!ids.length)ids=pool.map((_,i)=>i).filter(keep)
  return ids[Math.floor(rng()*ids.length)]
 }
 // V0.20.11: lựa chọn của một bước độc diễn.
 function soloOptions(a){
  const s=a.track,kind=s.so[1],n=s.sx.indexOf(a.i)+1,skill=cap(odds()[0]-fatigue(a),32,96)
  const st=solo211.step(kind,n,skill),name=solo211.KINDS[kind].name
  return {prompt:'⚡ '+name+' · Bước '+(n+1)+'/'+(solo211.KINDS[kind].steps+1)+' • '+st.prompt,easy:st.easy,hard:st.hard,safe:st.safe,kind:st.kind,x:st.x,y:44+(n*17)%14,
   quality:st.last?st.rates[0]:30,pk:false,rates:st.rates,facets:st.facets,annoyed:false,special:'',tags:['solo'],id:-1,stamina:stamina(a),trait:-1,square:false,mate:0,step:n,last:st.last,solo:null}
 }
 function options(a){
  if(soloStep(a))return soloOptions(a)
  const s=a.track,nine=v9(a),id=nine?card9(a):s.deck[a.i],[text,easy,hard,kind,x,y,baseQuality]=setp187.isSet(id)?setp187.card(id):cards[g.pos][id]
  const pk=id===7&&(g.pos===0||g.pos===3)||id===19
  const tags=nine?situation(a):[],rng=nine?seeded(s.seed+Math.imul(a.i+1,15485863)):null
  const prompt=nine?tags.slice(0,2).map(t=>lead9[t][Math.floor(rng()*lead9[t].length)]).concat(text).join(' '):text
  // V0.18.9: chất lượng của tình huống dứt điểm là xG (%) của tiền đạo tầm trung; pha nối tiếp ×1,15.
  const shotCard=kind==='finish'&&!pk
  const quality=pk?baseQuality:shotCard?Math.round(baseQuality*(tags.includes('chain')?1.15:1)):Math.round(baseQuality*[.9,1,1,.72][g.pos])+(tags.includes('chain')?10:0)
  const [base,risk]=odds(),tired=fatigue(a)
  const annoyed=a.i===s.taunt
  const skill=cap(base-tired-(annoyed?5:0),32,96)
  const rates=[skill,cap(skill+risk-base-3,18,90),Math.min(97,skill+7)]
  if(kind==='finish'||kind==='save'){
   // V0.16.2: số pha giờ theo đẳng cấp, nên tỉ lệ dứt điểm cơ bản thấp hơn và kỹ năng quyết định nhiều hơn (trừ phạt đền).
   // V0.18.9: dứt điểm = xG × hệ số kỹ năng. Cơ hội xG thấp (sút xa, đá phạt) ít nhạy với kỹ năng; tiền vệ ×0,8, hậu vệ ×0,6, thủ môn ×0,7.
   const n=shotCard?Math.round(quality*(1+(cap(1+(skill-FIN[0])*FIN[1],.5,1.35)-1)*Math.min(1,quality/FIN[2]))*FIN[3][g.pos]):
    Math.min(pk&&g.pos!==3?88:99,(kind==='save'?100-quality:quality)+Math.round((skill-76)*(kind==='finish'&&g.pos===0?.6:.45)))
   rates[0]=cap(n,shotCard?3:5,94);rates[1]=cap(n+(pk?-6:shotCard?Math.max(1,Math.round(n*.12)):6),shotCard?3:5,95)
  }
  // V0.13.2: tiền đạo có thể nhường cơ hội dứt điểm cho đồng đội đứng tốt hơn.
  const square=nine&&g.pos===0&&kind==='finish'&&!pk
  const safe=pk?(g.pos===3?'Giữ vị trí giữa khung thành':'Sút chắc vào giữa'):square?'Chuyền cho đồng đội':kind==='save'?'Đẩy ra phạt góc':kind==='finish'&&g.pos>=1?'Chuyền về giữ nhịp':g.pos>=2?'Phá bóng ra biên':'Chuyền về giữ nhịp'
  if(pk||kind==='save')rates[2]=pk?Math.max(5,rates[0]-12):Math.min(95,rates[0]+7)
  else if(square)rates[2]=cap(skill-4,30,90)
  // V0.18.8: chỉ số con của từng lựa chọn cộng hoặc trừ tỉ lệ.
  const fl=[easy,hard,safe].map((label,k)=>facet188.pick(label,kind,text,pk,k))
  // Dứt điểm: chỉ số con nhân tỉ lệ (giữ sút xa quanh 11%); pha khác cộng thẳng.
  fl.forEach((list,k)=>{const b=facet188.bonus(list);rates[k]=shotCard&&k<2?cap(Math.round(rates[k]*(1+b/50)),3,95):cap(rates[k]+b,5,pk&&g.pos!==3?90:97)})
  const r0=rates.slice()
  if(nine){
   // Bối cảnh trận đấu: đang thua thì liều đáng giá hơn, đang dẫn thì chắc chắn đáng giá hơn.
   const bend=(k,d)=>{rates[k]=cap(rates[k]+d,5,97)}
   if(tags.includes('chasing')){bend(1,5);bend(2,-5)}
   if(tags.includes('protecting')){bend(2,5);bend(1,-5)}
   const mo=Math.round(s.mo/12);[0,1,2].forEach(k=>bend(k,mo))
   // Vai trò cá nhân.
   const r=role(s)
   if(r===1){bend(1,4);bend(0,2)}
   else if(r===2){if(kind==='duel'||kind==='dribble')bend(1,3)}
   else bend(2,3)
  }
  // Kỹ năng đặc biệt từ cấp 2: chân không thuận khi dứt điểm, động tác kỹ thuật khi rê hoặc chuyền.
  let special=''
  if(nine&&!pk&&!a.off){
   if(kind==='finish'&&g.weak>=2){special='Dứt điểm bằng chân không thuận';rates[3]=shotCard?cap(Math.round(rates[1]*(.68+g.weak*.07)),3,95):cap(rates[1]-(5-g.weak)*5+4,5,95)}
   else if((kind==='dribble'||kind==='pass')&&g.trick>=2){special='Động tác kỹ thuật '+['đảo chân','xỏ háng','đánh gót','Rabona','Elastico'][Math.min(4,g.trick-1)];rates[3]=cap(rates[1]-(5-g.trick)*5+6,5,95)}
  }
  const o={prompt,easy,hard,kind,x,y,quality,pk,safe,rates,facets:fl,annoyed,special,tags,id,stamina:stamina(a),trait:-1,square,mate:square?mateChance(quality):0,solo:null}
  // V0.20.11: pha có cơ hội độc diễn.
  if(nine&&!a.off&&!pk&&s.so?.[2]===0&&!s.cx.includes(a.i)&&slot(a)===s.so[0]&&kind!=='save')o.solo=solo211.offer(s.so[1],skill)
  // V0.10.1: đặc điểm riêng cộng tỉ lệ thành công.
  if(nine&&!a.off)o.trait=growth100.bend(o,a.times[a.i])
  // V0.18.9: bối cảnh và đặc điểm cộng ít hơn cho cú sút xG thấp (sút xa vẫn quanh 11%).
  if(shotCard)for(let k=0;k<2;k++)o.rates[k]=cap(Math.round(r0[k]+(o.rates[k]-r0[k])*Math.min(1,r0[k]/35)),3,95)
  return o
 }
 // Cơ hội của đồng đội sau đường chuyền: thấp ở pha đối mặt, nhưng tốt hơn khi bạn ở góc hẹp hoặc xa khung thành.
 const mateChance=q=>cap(Math.round(q*.55+9),14,34)
 function grade(a,final=0){
  const points=a.track.plays.reduce((n,p)=>n+p.delta,0)+(v9(a)?a.track.ob/100:0)
  return cap(+(6.1+points+final).toFixed(1),4,10)
 }
 function play(a,k){
  const s=a.track,minute=a.times[a.i],nine=v9(a)
  if(nine&&a.off){
   s.plays.push({minute,x:50,y:50,type:'duel',ok:false,label:'Đã rời sân',delta:0,msg:'Bạn không còn trên sân.'})
   a.i++;return 'Bạn không còn trên sân.'
  }
  const o0=options(a),{easy,hard,safe,rates,kind,quality,x,y,pk,special,id,trait,square,mate}=o0
  // V0.20.11: pha độc diễn.
  if(o0.step)return soloPlay(a,k,o0)
  if(k===solo211.K){if(o0.solo)return soloStart(a,o0);k=0}
  // V0.19.4: sút cháy lưới, chắc chắn ghi bàn.
  if(k===fire194.K){
   if(!fire194.ready(a,o0))k=0
   else{
    fire194.use(a);if(nine)s.used|=1<<id
    shot(a,0,Math.max(quality,30),true,true,[x,y])
    if(g.pos===0)a.hits++;else a.gl=(a.gl||0)+1
    a.trust+=2
    const label='🔥 Sút cháy lưới'
    let msg='Bạn tung cú sút cháy lưới! ⚽ '+g.name
    s.goals.push([minute,0,g.name,'']);nudge(s,-8);nudge(s,5)
    say(a,'mineGoal',{l:label.toLowerCase(),p:g.name},0)
    s.plays.push({minute,x,y,type:'finish',ok:true,label,delta:1.3,msg,k:4})
    a.events.push(clock(minute)+' • '+label+' • '+msg)
    a.i++
    if(minute>=46)g.h=16
    return msg
   }
  }
  if(nine){s.used|=1<<id;if(k===3&&!special)k=1}
  const fancy=k===3;if(fancy)k=1
  const pass=square&&k===2,simple=k===2&&!pk&&kind!=='save'&&!pass,type=simple||pass?(g.pos>=2&&kind!=='finish'?'duel':'pass'):kind
  const ok=roll(fancy?rates[3]:rates[k]),label=fancy?special:[easy,hard,safe][k]
  let msg,hit=false,delta=ok?[.18,.38,.06][k]:[-.22,-.42,-.12][k]
  if(k===1)a.hard=(a.hard||0)+1
  const before=[a.us,a.them]
  if(pass){
   // V0.13.2: chuyền cho đồng đội. Bàn thắng tính là kiến tạo của bạn.
   msg=ok?'Bạn nhả bóng cho đồng đội.':'Đường chuyền bị cắt.'
   if(ok){
    const goal=roll(mate)
    shot(a,0,mate,goal)
    msg+=goal?' Đồng đội ghi bàn!':' Đồng đội dứt điểm không thành công.'
    if(goal)delta+=.7
   }
  }else if(type==='finish'){
   shot(a,0,quality,ok,false,[x,y])
   // V0.18.6: chỉ tiền đạo tính bàn vào hits; vị trí khác cộng vào a.gl.
   hit=ok&&g.pos===0;if(ok&&g.pos)a.gl=(a.gl||0)+1
   msg=ok?(g.pos===3?'VÀO! Thủ môn ghi bàn!':'Vào! Bạn ghi bàn.'):'Bỏ lỡ cơ hội.'
   delta=ok?(pk?.8:1.12)+(fancy?.15:0):-(quality/100+(k===1?.15:0))
  }else if(type==='save'){
   const rival=s.teams[1],before=rival.corners
   shot(a,1,quality,!ok,true,[x,y])
   if(ok&&k===2&&!pk)rival.corners=before+1
   hit=ok;msg=ok?'Cứu thua!':'Đối thủ ghi bàn.'
   delta=ok?.25+quality/100:-(100-quality)/100-(k===1?.15:0)
  }else if(ok){
   msg='Giữ bóng thành công.'
   if(!simple&&g.pos<2){
    const xg=Math.round(quality*(g.pos===1 ? .55 : TEAMXG))+(k===1?9:0),goal=roll(xg)
    shot(a,0,xg,goal)
    hit=goal&&g.pos===1&&type==='pass'
    msg=goal?(hit?'Kiến tạo thành bàn!':'Đồng đội ghi bàn!'):'Đồng đội dứt điểm không thành công.'
    if(goal)delta+=hit ? .8 : g.pos===0 ? .7 : .45
   }else if(g.pos>=2&&type==='duel'){
    hit=!simple&&g.pos===2
    msg=simple?'Phá bóng giải nguy.':'Ngăn chặn đợt tấn công!'
    if(!simple)delta+=.2
   }
  }else{
   msg='Mất bóng.'
   if(g.pos>=2||k===1){
    const xg=g.pos>=2&&kind!=='finish'?quality:12,goal=roll(xg)
    shot(a,1,xg,goal)
    msg+=goal?' Đối thủ ghi bàn!':' Đối thủ sút hỏng.'
    if(goal)delta-=.4
   }
  }
  if(hit)a.hits++
  if(setp187.isSet(id))setp187.record(id-setp187.FIRST,a.us>before[0])
  a.trust+=ok?[1,3,0][k]:[-1,-2,-1][k]
  if(nine){
   const rng=seeded(s.seed+Math.imul(a.i+1,32452843))
   // Tên người ghi bàn hoặc bàn thua trong pha của bạn.
   if(a.us>before[0]){
    const self=type==='finish'||g.pos===0&&hit,[name,assist]=scorer(a,0,rng)
    const who=self?g.name:name,help=self?'':g.pos===1&&type==='pass'||g.pos<2?g.name:assist
    s.goals.push([minute,0,who,help]);msg+=' ⚽ '+who+(help&&help!==who?' (kiến tạo: '+help+')':'')
    if(g.pos===0&&help===g.name&&who!==g.name)a.ast=(a.ast||0)+1
    nudge(s,-8)
   }
   if(a.them>before[1]){const [name]=scorer(a,1,rng);s.goals.push([minute,1,name,'']);msg+=' ⚽ '+name;nudge(s,8)}
   nudge(s,ok?5:-5)
   if(k===1)s.ex+=3
   // Thẻ phạt khi tranh chấp mạo hiểm thất bại. Đi qua medicalRoll như mọi sự cố khác.
   if(!ok&&k===1&&(type==='duel'||g.pos>=2&&type!=='pass'&&type!=='save')&&pro()){
    if(matchCardRoll(role(s)===2?45:35)){
     const red=s.yc>=1,straight=!red&&rng()<.08
     const text=recordCard(contest(),red?1:straight?2:0)
     msg+=' 🟨 '+text
     if(red||straight){a.off=true;a.sentOff=true;nudge(s,-20);msg=msg.replace('🟨','🟥')}
     else s.yc++
     say(a,red||straight?'red':'yellow')
    }
   }
   // V0.9.2: bình luận pha của bạn.
   const mine=s.goals.at(-1),fresh=a.us>before[0]&&mine?.[0]===minute&&mine[1]===0
   say(a,fresh&&mine[2]===g.name?'mineGoal':fresh&&mine[3]===g.name?'mineAssist':type==='save'?(ok?'mineSave':'mineConcede'):a.them>before[1]&&g.pos===3?'mineConcede':ok?'mineOk':'mineFail',{l:label.toLowerCase(),p:mine?.[2]??''},0)
   // V0.10.1: BLV nhắc đặc điểm riêng khi pha có đặc điểm thành công.
   if(ok&&trait>=0)say(a,'trait',{n:growth100.label(trait,s.cl)},0)
   // Chuỗi pha: rê hoặc tranh chấp thành công có thể mở ra pha dứt điểm ngay sau đó.
   if(ok&&(type==='dribble'||type==='duel'&&g.pos<2)&&k!==2&&s.cx.length<3&&rng()<.6){
    a.times.splice(a.i+1,0,minute);s.cx.push(a.i+1)
    msg+=' Bóng vẫn trong chân bạn!'
   }else if(g.pos<2&&role(s)===1&&s.mo>=25&&s.cx.length<3&&rng()<.35&&a.us===before[0]){
    // V0.13.2: đội đang ép sân và bạn dâng cao, bóng sớm quay lại chân bạn.
    a.times.splice(a.i+1,0,minute);s.cx.push(a.i+1)
    msg+=' Đội nhà ép sân, bóng lại đến chân bạn!'
   }
  }
  s.plays.push({minute,x,y,type,ok,label,delta:+delta.toFixed(2),msg,k:fancy?3:k})
  a.events.push(clock(minute)+' • '+label+' • '+msg)
  a.i++
  if(minute>=46)g.h=16
  return msg
 }
 // V0.20.11 • Pha độc diễn. Nút ⚡ mở đầu; mỗi bước tiếp theo là một pha chèn vào cùng phút (a.track.sx).
 function blv(a,key){const s=a.track;if(s.cm){s.cm.push([s.minute,solo211.talk(key,s.cl)]);if(s.cm.length>80)s.cm.shift()}}
 function soloLog(a,p){
  const s=a.track
  s.plays.push(p)
  a.events.push(clock(p.minute)+' • '+p.label+' • '+p.msg)
  a.i++
  if(p.minute>=46)g.h=16
  return p.msg
 }
 function mine(a,minute){
  const s=a.track
  if(g.pos===0)a.hits++;else a.gl=(a.gl||0)+1
  s.goals.push([minute,0,g.name,'']);nudge(s,-8)
 }
 function soloStart(a,o0){
  const s=a.track,minute=a.times[a.i],kind=s.so[1],n=solo211.KINDS[kind]
  if(o0.id>=0)s.used|=1<<o0.id
  if(kind===1){
   // Sút xa: một cú sút duy nhất.
   const ok=roll(o0.solo.rate),y=40+Math.round(Math.random()*20),out=shot(a,0,o0.solo.rate,ok,false,[n.x[0],y])
   s.so[2]=ok?2:3;s.ex=Math.min(60,s.ex+2);a.trust+=ok?3:-2;nudge(s,ok?6:-3)
   let msg=ok?'Bạn tung cú sút từ 40 mét… VÀOOO! Siêu phẩm!':out?'Bạn sút từ 40 mét, thủ môn bay người cản phá.':'Bạn sút từ 40 mét, bóng đi chệch khung thành.'
   if(ok){mine(a,minute);msg+=' ⚽ '+g.name}
   blv(a,ok?'far':'farMiss')
   return soloLog(a,{minute,x:n.x[0],y,type:'finish',ok,label:o0.solo.label,delta:ok?1.6:-.3,msg,k:solo211.K,so:kind})
  }
  s.so[2]=1;s.sx=[a.i+1];a.times.splice(a.i+1,0,minute)
  blv(a,'start')
  return soloLog(a,{minute,x:n.x[0],y:50,type:'dribble',ok:true,label:o0.solo.label,delta:.05,msg:n.start[0]+' Bóng vẫn trong chân bạn!',k:solo211.K,so:kind})
 }
 function soloPlay(a,k,o){
  const s=a.track,minute=a.times[a.i],kind=s.so[1],rng=seeded(s.seed+Math.imul(a.i+1,32452843))
  if(a.off){s.so[2]=3;return soloLog(a,{minute,x:50,y:50,type:'duel',ok:false,label:'Đã rời sân',delta:0,msg:'Bạn không còn trên sân.'})}
  if(![0,1,2].includes(k))k=0
  const ok=roll(o.rates[k]),label=[o.easy,o.hard,o.safe][k],{x,y}=o
  s.ex=Math.min(60,s.ex+(k===1?3:2))
  if(k===1)a.hard=(a.hard||0)+1
  let msg,delta,type=o.kind
  if(o.last){
   // Bước cuối: dứt điểm.
   const out=shot(a,0,o.rates[k],ok,false,[x,y])
   s.so[2]=ok?2:3;a.trust+=ok?3:-2;nudge(s,ok?6:-4)
   msg=ok?'VÀO! Bạn hoàn tất pha độc diễn bằng một bàn thắng!':out?'Thủ môn cản phá được cú dứt điểm của bạn.':'Bóng đi chệch khung thành.'
   delta=ok?(kind===0?1.5:1.3)+(k===1?.1:0):-.35
   if(ok){mine(a,minute);msg+=' ⚽ '+g.name}
   blv(a,ok?'goal':'miss')
  }else if(k===2){
   // Nhả bóng giữa chừng: đồng đội có cơ hội, bạn được tính kiến tạo.
   type='pass';s.so[2]=4;delta=ok?.06:-.12;nudge(s,ok?3:-3)
   msg=ok?'Bạn nhả bóng cho đồng đội đang chạy chỗ.':'Đường chuyền bị cắt.'
   if(ok){
    const goal=roll(mateChance(40)+(o.step-1)*8)
    shot(a,0,mateChance(40),goal)
    if(goal){
     const [who]=scorer(a,0,rng)
     s.goals.push([minute,0,who,g.name]);delta+=.6;nudge(s,-8)
     if(g.pos===0)a.ast=(a.ast||0)+1;else if(g.pos===1)a.hits++
     msg+=' Đồng đội ghi bàn! ⚽ '+who+' (kiến tạo: '+g.name+')'
    }else msg+=' Đồng đội dứt điểm không thành công.'
    blv(a,'share')
   }
  }else if(ok){
   s.sx.push(a.i+1);a.times.splice(a.i+1,0,minute)
   a.trust+=k===1?2:1;delta=k===1?.22:.12;nudge(s,4)
   msg=(type==='duel'?'Bạn thắng trong cuộc đua!':'Qua người!')+' Bóng vẫn trong chân bạn!'
   blv(a,type==='duel'?'race':'pass')
  }else{
   // Mất bóng: đối thủ có thể phản công.
   s.so[2]=3;a.trust-=2;delta=k===1?-.4:-.3;nudge(s,-6)
   msg='Mất bóng.'
   const goal=roll(12);shot(a,1,12,goal)
   if(goal){const [name]=scorer(a,1,rng);s.goals.push([minute,1,name,'']);msg+=' Đối thủ phản công ghi bàn! ⚽ '+name;nudge(s,8)}
   else msg+=' Đối thủ phản công nhưng sút hỏng.'
   blv(a,'lose')
  }
  return soloLog(a,{minute,x,y,type,ok,label,delta:+delta.toFixed(2),msg,k,so:kind})
 }
 const autoChoice=a=>{const o=v9(a)&&!a.off&&a.i<a.times.length?options(a):null;return o?.square&&o.mate>o.rates[0]+4&&roll(60)?2:roll(a.us<a.them?48:22)?1:0}
 // V0.9.1 • Đổi vai trò cá nhân, tối đa 8 lần mỗi trận.
 function order(a,r){
  const s=a.track
  if(!v9(a)||a.off||![0,1,2].includes(r)||r===role(s)||(s.rl??[]).length>=8||s.minute>=(a.extra?120:90))return false
  s.role=r;(s.rl??=[]).push([s.minute,r])
  a.events.push(clock(s.minute)+' • Bạn chuyển sang '+roles[r].toLowerCase()+'.')
  return true
 }
 // Xin rời sân khi đã mệt (thể lực dưới 50). HLV đồng ý vui vẻ nếu bạn thật sự kiệt sức.
 const canLeave=a=>v9(a)&&!a.off&&!a.extra&&(a.start||a.track.minute>=60)&&a.track.minute<90&&stamina(a)<50
 function leave(a){
  if(!canLeave(a))return false
  const s=a.track,st=stamina(a)
  a.off=true;s.out=[s.minute,0];a.trust+=st<35?1:-1;say(a,'leave')
  a.events.push(clock(s.minute)+' • '+g.name+' xin rời sân'+(st<35?'. HLV đồng ý vì bạn đã quá mệt.':'. HLV không vui nhưng vẫn thay người.'))
  return true
 }
 // Giờ nghỉ: dừng ở phút 45 cho đến khi bạn chọn cách nói chuyện.
 const talkDue=a=>v9(a)&&a.track.ht==null&&!a.extra&&!a.sentOff&&a.track.minute===45
 const voice=()=>cap(Math.round(30+(g.age-18)*2+(captain()?25:0)+(g.c-60)/2+((M()?.rep??40)-40)/4),10,90)
 function talk(a,k){
  const s=a.track
  if(!talkDue(a)||![0,1,2].includes(k))return ''
  const bond=d=>{for(const p of R()?mates():[])p.bond=clamp(p.bond+d)}
  let text
  if(k===0){
   s.ht=1;nudge(s,a.us<=a.them?6:3);bond(1)
   text='Bạn động viên mọi người giữ bình tĩnh. Cả đội trở lại sân với tinh thần tốt hơn.'
  }else if(k===1){
   const ok=seeded(s.seed+356455)()*100<voice()
   s.ht=ok?2:3;nudge(s,ok?14:-6);bond(ok?1:-2);a.trust+=ok?2:-1
   text=ok?'Bạn đập tay vào tủ đồ, đòi hỏi cả đội phải hơn thế. Mọi người gật đầu, đội nhà vào hiệp hai đầy khí thế.':'Bạn lớn tiếng đòi hỏi, nhưng vài đồng đội phật ý. Không khí phòng thay đồ chùng xuống.'
  }else{
   s.ht=4
   text='Bạn ngồi im, uống nước, hít thở sâu và hồi lại sức cho hiệp hai.'
  }
  a.events.push('45′ • Giờ nghỉ • '+text)
  return text
 }
 // Nút chỉ đạo: vai trò và xin rời sân. Chế độ live gắn sự kiện bằng data-*, các chế độ khác gọi hàm toàn cục.
 function orders(a,mode){
  if(!v9(a)||a.off)return ''
  const s=a.track,r=role(s),full=(s.rl??[]).length>=8
  return `<div class=ord91><small>CHỈ ĐẠO CÁ NHÂN · ${esc(roleNote[r])}</small><div class=row>${roles.map((t,k)=>`<button aria-pressed="${k===r}" ${full&&k!==r?'disabled':''} ${mode==='live'?`data-ord="${k}"`:`onclick="matchEngine.setRole(${k})"`}>${t}</button>`).join('')}</div>`+
   (canLeave(a)?`<button class=leave91 ${mode==='live'?'data-leave="1"':'onclick="matchEngine.askLeave()"'}>Xin rời sân · Thể lực ${stamina(a)}/100</button>`:'')+'</div>'
 }
 function talkButtons(mode){
  return talks.map(([t,note],k)=>choice(t,note+(k===1?' · Tiếng nói của bạn '+voice()+'%':''),mode==='live'?'':'matchEngine.speak('+k+')')).join('')
 }
 function halftime(a){
  modal('45′ • Giờ nghỉ',board(a.us+' – '+a.them)+pulse(a)+'<h3>Phòng thay đồ. Bạn muốn nói gì với cả đội?</h3>'+talkButtons())
 }
 // Lệnh từ giao diện Thi đấu.
 function setRole(r){const a=L()?.live;if(a&&order(a,r)){save();fixture()}}
 function askLeave(){
  const a=L()?.live
  if(!a||!canLeave(a))return
  modal('Xin rời sân?','<p>Thể lực của bạn còn '+stamina(a)+'/100. Bạn sẽ không xử lý các pha còn lại. Rời sân khi kiệt sức giúp giảm nguy cơ chấn thương sau trận.</p>'+choice('Xin thay người','Rời sân ngay','matchEngine.leaveNow()')+choice('Đá tiếp','Quay lại trận đấu','fixture()'))
 }
 function leaveNow(){const a=L()?.live;if(a&&leave(a)){save();fixture()}}
 function speak(k){
  const a=L()?.live,text=a&&talk(a,k)
  if(!text)return
  save()
  modal('45′ • Giờ nghỉ',board(a.us+' – '+a.them)+'<div class=hero78><small>PHÒNG THAY ĐỒ</small><p>'+esc(text)+'</p></div>'+pulse(a)+'<button class=cta onclick="fixture()">Vào hiệp hai →</button>')
 }
 function quick(a){
  while(a.i<a.times.length){
   advance(a,a.times[a.i])
   play(a,autoChoice(a))
   celeb181.after(a,true)
  }
  advance(a,90)
 }
 function metrics(s){
  const [u,v]=s.teams,pct=Math.round(100*u.pos/(u.pos+v.pos||1))
  const rows=[['Kiểm soát bóng',pct+'%',(100-pct)+'%',pct],
   ['Cú sút',u.shots,v.shots],['Trúng đích',u.target,v.target],
   ['xG',(u.xg/100).toFixed(2),(v.xg/100).toFixed(2)],['Phạt góc',u.corners,v.corners]]
  return rows.map(([label,l,r,p])=>`<div class=row><b>${l}</b><small>${label}</small><b>${r}</b></div><div class=bar78><div style="width:${p??(+l + +r?100*l/(+l + +r):50)}%"></div></div>`).join('')
 }
 // Thanh thế trận: sang phải là đội bạn ép, sang trái là đối thủ ép.
 function pulse(a){
  const s=a.track
  if(!v9(a))return ''
  const w=Math.abs(s.mo)*5/6,st=stamina(a)
  // Cảnh báo trước khi HLV rút người ở phút 70.
  const warn=a.start&&!a.off&&!a.extra&&s.minute>=55&&s.minute<70&&(grade(a)<5.6||st<26)?'<small class=warm>⚠ HLV đang cho người khởi động</small>':''
  return `<div class=mo90><div class=row><small>${esc(s.tn[1])}</small><small>THẾ TRẬN</small><small>${esc(s.tn[0])}</small></div><div class=bar90><i style="left:${s.mo<0?50-w:50}%;width:${w}%" class="${s.mo<0?'them90':''}"></i></div>
   <div class=row><small>Thể lực ${st}/100${st<40?' • Đuối sức':''}</small><small>${s.yc?'🟨 Đã có thẻ vàng':''}${a.off?' Đã rời sân':''}</small></div>${warn}</div>`
 }
 function buttons(o,mode){
  // V0.20.11: bước độc diễn chỉ có 3 lựa chọn của bước đó.
  if(o.step)return [o.easy,o.hard,o.safe].map((label,k)=>choice(label,o.rates[k]+'% thành công'+(o.last?' · Dứt điểm':k===2?' · Kết thúc độc diễn, đồng đội có cơ hội':' · Hỏng là mất bóng')+facet188.note(o,k),mode==='live'?'':'touchBall('+k+')').replace('<button ','<button data-k="'+k+'" ')).join('')
  return (o.annoyed?'<small class=warm>Đối thủ khiêu khích • Giảm 5 điểm kỹ năng ở pha này.</small>':'')+
   [o.easy,o.hard,o.safe].map((label,k)=>choice(label,o.rates[k]+'% thành công · '+['HLV +1','HLV +3 · Phạt nặng hơn khi hỏng','HLV +0'][k]+(k===1&&o.kind!=='save'&&o.kind!=='finish'&&o.kind!=='pass'&&g.pos>=1?' · Có thể nhận thẻ':'')+facet188.note(o,k),mode==='live'?'':'touchBall('+k+')')).join('')+
   (o.special?choice('★ '+o.special,o.rates[3]+'% thành công · Thưởng thêm điểm khi thành công',mode==='live'?'':'touchBall(3)').replace('<button ','<button data-k="3" '):'')+
   fire194.button(L()?.live,o,mode)+
   (o.solo?choice(o.solo.label,(o.solo.rate?o.solo.rate+'% vào lưới · ':'')+o.solo.note,mode==='live'?'':'touchBall('+solo211.K+')').replace('<button ','<button class=solo211 data-k="'+solo211.K+'" '):'')
 }
 function controls(a){
  const t=a.track
  // V0.9.1: dừng ở giờ nghỉ nếu pha tiếp theo thuộc hiệp hai.
  if(v9(a)&&t.ht==null&&!a.extra&&!a.sentOff&&t.minute<=45&&(a.times[a.i]??90)>45){advance(a,45);save();return halftime(a)}
  advance(a,a.times[a.i])
  if(v9(a)&&a.off){while(a.i<a.times.length){advance(a,a.times[a.i]);play(a,0)}save();return fixture()}
  save()
  const s=a.track,o=options(a),m=a.times[a.i]
  const last=s.plays.at(-1)
  const msgs=last?a.events.slice(a.events.findLastIndex(e=>e.startsWith(clock(last.minute)+' • '+last.label))+1):a.events
  modal(clock(m)+' • Pha '+(a.i+1)+'/'+a.times.length,
   board(a.us+' – '+a.them)+
   `<div class=row><small>${s.derby?'DERBY · ':''}${a.plan?systems[a.plan.us]:positions[g.pos]}</small><b class=mint>${grade(a).toFixed(1)} / 10</b></div>`+
   msgs.map(t=>'<div class=log>'+esc(t)+'</div>').join('')+pulse(a)+orders(a)+
   broadcast.field()+'<h3>'+o.prompt+'</h3>'+growth100.hint(o)+buttons(o)+
   '<details><summary>Thống kê trực tiếp</summary>'+metrics(s)+'</details>')
  broadcast.clip(a,{setup:true,action:o,side:g.pos>=2?1:0})
 }
 function choose(a,k,auto){
  if(a.i>=a.times.length||![0,1,2,3,fire194.K,solo211.K].includes(k))return
  advance(a,a.times[a.i])
  // V0.20.10: auto 'live' = Trực tiếp 2D do người chơi chọn: ghi bàn thì để bàn chờ chọn kiểu ăn mừng.
  if(auto){const r=play(a,k);celeb181.after(a,auto!=='live');return r}
  const before=grade(a)
  const scene=broadcast.capture(a,()=>play(a,k))
  const p=a.track.plays.at(-1),cheer=celeb181.after(a,false)
  render()
  modal(clock(p.minute)+' • '+p.label,board(a.us+' – '+a.them)+broadcast.field()+
   `<div class=hero78><small>ĐIỂM CÁ NHÂN</small><h2>${before.toFixed(1)} → ${grade(a).toFixed(1)}</h2>${esc(p.msg)}</div>
   ${cheer?celeb181.prompt(a):`<button class=cta onclick="fixture()">${a.i===a.times.length?'Kết thúc trận':'Pha tiếp theo'} →</button>`}`)
  broadcast.clip(a,{...scene,action:p,side:scene.shot?scene.side:+!p.ok})
 }
 // Other candidates are estimated by role, not season totals.
 function star(a,rating,us,them){
  const [u,v]=a.track.teams
  const candidates=[[g.name,rating]]
  function add(team,goals,conceded,saves,isUs){
   const scored=goals-(isUs&&g.pos===0?a.hits:0)
   if(scored>0)candidates.push(['Tiền đạo · '+team,6.6+.72*scored+(goals>conceded?.35:0)])
   if(!isUs||g.pos!==3)candidates.push(['Thủ môn · '+team,6+.24*saves+(conceded===0?.7:0)])
  }
  add(us,a.us,a.them,v.target-a.them,true)
  add(them,a.them,a.us,u.target-a.us,false)
  return candidates.map(([name,n])=>[name,Math.min(10,+n.toFixed(1))]).sort((x,y)=>y[1]-x[1])[0]
 }
 // V0.9.2: điểm 22 cầu thủ còn lại. Kết quả, bàn thắng, kiến tạo, thế trận, giữ sạch lưới và pha cứu thua của thủ môn.
 function ratings(a,won,lost){
  const s=a.track,rng=seeded(s.seed+911),flow=s.mh.length?s.mh.reduce((x,y)=>x+y,0)/s.mh.length/60*.5:0
  return s.sq.map((list,team)=>{
   const res=team?(lost?.4:won?-.3:0):(won?.4:lost?-.3:0),against=team?a.us:a.them,saves=Math.max(0,s.teams[1-team].target-against)
   return list.map(([n,pos])=>{
    const goals=s.goals.filter(x=>x[1]===team&&x[2]===n).length,helps=s.goals.filter(x=>x[1]===team&&x[3]===n).length
    let r=6.2+res+(team?-flow:flow)+goals*1.1+helps*.6+(rng()-.5)*.8
    if(pos>=2)r+=against===0?.5:-.25*Math.max(0,against-1)
    if(pos===3)r+=Math.min(1.2,saves*.15)
    return [n,pos,cap(+r.toFixed(1),3,10)]
   })
  })
 }
 function finish(a,won,lost,competition,us,them,pk=null){
  if(!a.track)return a.grade??+(5+4*a.hits/a.i+(won?1:lost?0:.5)).toFixed(1)
  fire194.after(a);solo211.after(a)
  const s=a.track
  const result=won ? .4 : lost ? -.3 : 0
  const clean=g.pos>=2&&a.them===0 ? .5 : 0
  const adjustment=result+clean-(a.sentOff?1:0)
  const rating=a.grade??grade(a,adjustment)
  const reports=g.reports78??=[]
  const pr=v9(a)&&s.cm?ratings(a,won,lost):null
  // Có điểm 22 cầu thủ thì chọn người xuất sắc nhất từ đó, kể cả bạn.
  const best=pr?[[g.name,rating],...pr.flat().map(([n,,r])=>[n,r])].reduce((x,y)=>y[1]>x[1]?y:x):null
  reports.unshift({day:g.day,competition,us,them,score:[a.us,a.them],pk,rating,adjustment,star:best??star(a,rating,us,them),
   teams:s.teams,plays:s.plays,events:a.events,extra:!!a.extra,derby:s.derby,
   ...(v9(a)?{v:9,goals:s.goals,mh:s.mh,ob:s.ob,obn:s.obn,st:stamina(a),off:!!a.sentOff,rl:s.rl??[],ht:s.ht??0,out:s.out??null,
    ...(pr?{pr,sh:s.sh,cm:s.cm,cl:s.cl,blv:s.blv}:{})}:{})})
  reports.length=Math.min(reports.length,5)
  return rating
 }
 function map(s){
  return `<svg class=pitch viewBox="0 0 300 150" role="img" aria-label="Vị trí các pha xử lý">
   <defs><radialGradient id="heat78"><stop stop-color="#ff7340"/><stop offset=".48" stop-color="#ffc445" stop-opacity=".75"/><stop offset="1" stop-color="#ffe373" stop-opacity="0"/></radialGradient></defs>
   <g fill="none" stroke="#fff8"><rect x="4" y="4" width="292" height="142"/><circle cx="150" cy="75" r="22"/><path d="M150 4V146M4 30H49V120H4M296 30H251V120H296M4 54H20V96H4M296 54H280V96H296"/></g>
   ${s.plays.map(p=>`<circle cx="${p.x*3}" cy="${p.y*1.5}" r="32" fill="url(#heat78)"/>`).join('')}
   ${s.plays.map(p=>`<circle cx="${p.x*3}" cy="${p.y*1.5}" r="3" fill="#fff"/>`).join('')}</svg>`
 }
 function link(){
  return g.reports78?.length?choice('Phân tích trận đấu','Thống kê, bản đồ nhiệt và điểm từng pha','matchEngine.report()'):''
 }
 function report(i=0){
  const r=g.reports78[i],failed=r.plays.filter(p=>!p.ok)
  const coach=failed.length?'Tập thêm '+kinds[failed[0].type].toLowerCase()+'. Xem lại pha ở phút '+failed[0].minute+'.':'Xử lý chắc chắn. Tiếp tục giữ nhịp ở trận tới.'
  const stats=Object.entries(kinds).map(([key,name])=>{
   const rows=r.plays.filter(p=>p.type===key),ok=rows.filter(p=>p.ok).length
   return rows.length?`<div class="row log">${name}<b>${ok}/${rows.length} · ${Math.round(100*ok/rows.length)}%</b></div>`:''
  }).join('')
  modal('Phân tích trận đấu',
   `<select aria-label="Trận gần đây" onchange="matchEngine.report(+this.value)">${g.reports78.map((m,j)=>`<option value="${j}" ${i===j?'selected':''}>${date(m.day)} · ${esc(m.them)} · ${m.score.join('–')}</option>`).join('')}</select>
   <div class=hero78><small>${esc(r.competition)}${r.derby?' · DERBY':''}${r.extra?' · 120 PHÚT':''}</small>
   <div class=score78><b>${esc(r.us)}</b><strong>${r.score.join(' – ')}</strong><b>${esc(r.them)}</b></div>
   ${r.pk?'<p class=mint>Luân lưu · '+r.pk.join(' – ')+'</p>':''}
   ${metrics(r)}<small>xG là tổng xác suất ghi bàn ước tính của các cú sút, không tính loạt luân lưu.</small></div>
   <p class=mint>★ Xuất sắc nhất trận · ${esc(r.star[0])} · ${r.star[1]}/10</p>
   ${r.v===9?scorers(r)+moChart(r)+shotMap(r)+lineups(r):''}
   <div class=row><h3>Điểm cá nhân</h3><b class=mint>${r.rating.toFixed(1)}/10</b></div>
   <small>HLV · ${coach}</small><p class=tag>CÁC PHA BẠN XỬ LÝ</p>${stats}
   <h3>Bản đồ nhiệt</h3>${map(r)}<small>Vị trí các pha bạn xử lý · Tấn công →</small>
   <h3>Điểm từng pha</h3>${r.plays.map(p=>`<div class=log><div class=row><b>${clock(p.minute)} · ${esc(p.label)}</b><b class="${p.delta>=0?'mint':'warm'}">${change(p.delta)}</b></div>${esc(p.msg)}</div>`).join('')}
   ${growth100.report(r)}${r.v===9?`<div class="row log">Đóng góp không bóng · ${r.obn} pha<b>${change(+(r.ob/100).toFixed(2))}</b></div><div class="row log">Thể lực cuối trận<b>${r.st}/100</b></div>`+directions(r):''}
   <div class="row log">Điều chỉnh cuối trận<b>${change(r.adjustment)}</b></div>
   <small>Điểm khởi đầu 6,1. Kết quả trận đấu, giữ sạch lưới và thẻ đỏ ảnh hưởng đến điểm cuối. Điểm được làm tròn và giới hạn từ 4 đến 10.</small>
   ${r.cm?`<details><summary>Tường thuật · ${esc(commentary92.name(r.cl,r.blv))}</summary>${r.cm.map(([m,t])=>'<div class=log><b>'+clock(m)+'</b> '+esc(t)+'</div>').join('')}</details>`:''}
   <details><summary>Diễn biến trận đấu</summary>${r.events.map(t=>'<div class=log>'+esc(t)+'</div>').join('')}</details>
   ${choice('Phản ứng sau trận','Báo chí và người hâm mộ gần đây','hub(1)')}`)
 }
 function scorers(r){
  if(!r.goals.length)return ''
  return '<p class=tag>BÀN THẮNG</p>'+r.goals.map(([m,t,n,h])=>'<div class="log row"><span>'+clock(m)+' · ⚽ '+esc(n)+(h?' <small>(kiến tạo: '+esc(h)+')</small>':'')+'</span><small>'+esc(t?r.them:r.us)+'</small></div>').join('')
 }
 // V0.9.1: chỉ đạo cá nhân, giờ nghỉ và thay người trong báo cáo.
 function directions(r){
  if(!r.rl)return ''
  const path=[roles[0],...r.rl.map(([m,k])=>roles[k]+' '+clock(m))].join(' → ')
  return `<div class="row log">Chỉ đạo cá nhân<b>${esc(path)}</b></div><div class="row log">Giờ nghỉ<b>${talkText[r.ht]}</b></div>`+
   (r.out?`<div class="row log">Rời sân<b>${clock(r.out[0])} · ${r.out[1]?'HLV rút ra':'Bạn xin ra'}</b></div>`:'')
 }
 // V0.9.2: bản đồ cú sút. Chấm to theo xG, chấm đặc là bàn thắng, viền là trúng đích.
 function shotMap(r){
  if(!r.sh?.length)return ''
  const dot=([m,t,x,y,xg,o])=>`<circle cx="${x*3}" cy="${y*1.5}" r="${(3+xg/10).toFixed(1)}" fill="${o===2?(t?'#ff9b74':'#50ecc2'):'none'}" stroke="${t?'#ff9b74':'#50ecc2'}" stroke-width="${o?2:1}" stroke-dasharray="${o?'':'3 2'}"><title>${clock(m)} · xG ${(xg/100).toFixed(2)}</title></circle>`
  const n=t=>r.sh.filter(x=>x[1]===t).length
  return `<h3>Bản đồ cú sút</h3><svg class="pitch shots92" viewBox="0 0 300 150" role="img" aria-label="Bản đồ cú sút">
   <g fill="none" stroke="#fff8"><rect x="4" y="4" width="292" height="142"/><circle cx="150" cy="75" r="22"/><path d="M150 4V146M4 30H49V120H4M296 30H251V120H296M4 54H20V96H4M296 54H280V96H296"/></g>
   ${r.sh.map(dot).join('')}</svg><small>${esc(r.us)} ${n(0)} cú sút → · ← ${esc(r.them)} ${n(1)} cú sút · Chấm đặc: ghi bàn · Nét đứt: sút chệch</small>`
 }
 // V0.9.2: điểm cả hai đội, bạn đứng đầu danh sách đội nhà.
 function lineups(r){
  if(!r.pr)return ''
  const row=(n,pos,v,me)=>`<div class="log row${me?' me92':''}"><span>${codes[pos]} · ${esc(n)}</span><b class="${v>=7.5?'mint':v<6?'warm':''}">${v.toFixed(1)}</b></div>`
  const side=(list,t)=>`<div><p class=tag>${esc(t?r.them:r.us)}</p>${t?'':row(g.name,g.pos,r.rating,true)}${list.slice().sort((x,y)=>y[2]-x[2]).map(([n,p,v])=>row(n,p,v)).join('')}</div>`
  return `<h3>Điểm cầu thủ</h3><div class=pr92>${side(r.pr[0],0)}${side(r.pr[1],1)}</div>`
 }
 // V0.9.2: khoảnh khắc đáng nhớ của trận vừa đá, cho báo chí. Trả về {vi,en} hoặc null.
 function moment(){
  const r=g.reports78?.[0]
  if(!r||r.day!==g.day||r.v!==9||!r.pr)return null
  const me=g.name,ord=m=>m+(m%10===1&&m!==11?'st':m%10===2&&m!==12?'nd':m%10===3&&m!==13?'rd':'th')
  const own=r.goals.filter(x=>x[1]===0&&x[2]===me),made=r.goals.filter(x=>x[1]===0&&x[3]===me)
  const big=r.plays.filter(p=>p.type==='finish'&&!p.ok)[0],late=r.goals.filter(x=>x[0]>=85).at(-1)
  if(own.length>=2)return {vi:`${me} lập cú đúp ở các phút ${own.map(x=>x[0]).join(' và ')}.`,en:`${me} struck twice, in the ${own.map(x=>ord(x[0])).join(' and ')} minutes.`}
  if(own.length){const [m,,,h]=own[0];return {vi:`Khoảnh khắc đáng nhớ nhất đến ở phút ${m}, khi ${me} ghi bàn${h?' sau đường chuyền của '+h:''}.`,en:`The defining moment came in the ${ord(m)} minute, when ${me} scored${h?' from '+h+"'s pass":''}.`}}
  if(made.length){const [m,,n]=made[0];return {vi:`Phút ${m}, đường chuyền của ${me} giúp ${n} ghi bàn.`,en:`In the ${ord(m)} minute, ${me} set up ${n} to score.`}}
  if(r.off)return {vi:`Chiếc thẻ đỏ khiến ${me} phải rời sân sớm và đội nhà gặp khó.`,en:`A red card cut short ${me}'s afternoon and left the side a man down.`}
  if(r.out?.[1]===1)return {vi:`${me} bị rút ra ở phút ${r.out[0]} sau màn trình diễn mờ nhạt.`,en:`${me} was hooked in the ${ord(r.out[0])} minute after a quiet display.`}
  if(big&&r.rating<6.5)return {vi:`Phút ${big.minute}, ${me} bỏ lỡ cơ hội ngon ăn.`,en:`${me} squandered a clear chance in the ${ord(big.minute)} minute.`}
  if(late)return {vi:`${late[2]} ghi bàn ở phút ${late[0]}, để lại dấu ấn đậm nhất trận.`,en:`${late[2]} had the final say with a goal in the ${ord(late[0])} minute.`}
  return null
 }
 // Biểu đồ thế trận theo từng 5 phút.
 function moChart(r){
  if(!r.mh.length)return ''
  const w=300,h=70,step=w/Math.max(1,r.mh.length-1)
  const pts=r.mh.map((v,i)=>(i*step).toFixed(1)+','+(h/2-v*h/120).toFixed(1)).join(' ')
  return '<h3>Thế trận</h3><svg class=chart90 viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Biểu đồ thế trận"><rect width="'+w+'" height="'+h/2+'" fill="#4affa912"/><rect y="'+h/2+'" width="'+w+'" height="'+h/2+'" fill="#ff9b7412"/><path d="M0 '+h/2+'H'+w+'" stroke="#fff4"/><polyline points="'+pts+'" fill="none" stroke="#a597ff" stroke-width="2"/></svg><small>Phía trên: '+esc(r.us)+' ép sân · Phía dưới: '+esc(r.them)+' ép sân</small>'
 }
 function validate(p){
  const num=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max
  const str=t=>typeof t==='string'&&t.length<=400
  const list=(x,n)=>Array.isArray(x)&&x.length<=n
  const score=x=>Number.isFinite(x)&&x>=0&&x<=10
  function check(s){
   if(!list(s.teams,2)||s.teams.length!==2||!list(s.plays,17)||typeof s.derby!=='boolean')throw Error()
   for(const t of s.teams)if(!num(t.pos,120)||!num(t.shots,150)||!num(t.target,t.shots)||!num(t.xg,t.shots*100)||!num(t.corners,t.shots))throw Error()
   for(const z of s.plays)if(!num(z.x,100)||!num(z.y,100)||!num(z.minute,90)||!Object.hasOwn(kinds,z.type)||!str(z.label)||!str(z.msg)||typeof z.ok!=='boolean'||z.k!==undefined&&![0,1,2,3,4,5].includes(z.k)||z.k===5&&z.so===undefined||z.so!==undefined&&![0,1,2].includes(z.so)||!Number.isFinite(z.delta)||Math.abs(z.delta)>2)throw Error()
  }
  // Trường riêng của V0.9.0, dùng cho cả trận đang đá và báo cáo.
  const int=(x,lo,hi)=>Number.isInteger(x)&&x>=lo&&x<=hi
  function check9(s,live){
   if(!list(s.goals,30)||!s.goals.every(x=>list(x,4)&&x.length===4&&num(x[0],120)&&(x[1]===0||x[1]===1)&&str(x[2])&&str(x[3]))
    ||!list(s.mh,24)||!s.mh.every(x=>int(x,-60,60))||!int(s.ob,-80,80)||!num(s.obn,200))throw Error()
   if(live&&(!Number.isSafeInteger(s.seed)||s.seed<1||!int(s.mo,-60,60)||!num(s.yc,1)||!num(s.ex,60)||!num(s.used,4194303)||!list(s.cx,3)||!s.cx.every((x,j)=>int(x,1,15)&&(!j||x>s.cx[j-1]))||![-1,0,1].includes(s.home)
    ||!num(s.st0,100)||!num(s.dr,100)||!list(s.tn,2)||s.tn.length!==2||!s.tn.every(str)
    ||!list(s.sq,2)||s.sq.length!==2||s.sq[0].length!==10||s.sq[1].length!==11||!s.sq.every(t=>t.every(x=>list(x,2)&&str(x[0])&&num(x[1],3)))))throw Error()
  }
  // Trường riêng của V0.9.1, đều không bắt buộc để nhận trận và báo cáo V0.9.0.
  function check91(s){
   if(s.role!==undefined&&!int(s.role,0,2)||s.rx!==undefined&&!num(s.rx,400)||s.ht!=null&&!int(s.ht,0,4)
    ||s.rl!==undefined&&(!list(s.rl,8)||!s.rl.every((x,j)=>list(x,2)&&x.length===2&&num(x[0],120)&&int(x[1],0,2)&&(!j||x[0]>=s.rl[j-1][0]&&x[1]!==s.rl[j-1][1])))
    ||s.out!=null&&(!list(s.out,2)||s.out.length!==2||!num(s.out[0],90)||!int(s.out[1],0,1)))throw Error()
  }
  // Trường riêng của V0.9.2, không bắt buộc.
  function check92(s,report){
   if(s.cl!==undefined&&!['vi','en'].includes(s.cl)||s.blv!==undefined&&!int(s.blv,0,2)
    ||s.cm!==undefined&&(!list(s.cm,80)||!s.cm.every(x=>list(x,2)&&x.length===2&&num(x[0],120)&&str(x[1])))
    ||s.sh!==undefined&&(!list(s.sh,60)||!s.sh.every(x=>list(x,6)&&x.length===6&&num(x[0],120)&&int(x[1],0,1)&&num(x[2],100)&&num(x[3],100)&&num(x[4],100)&&int(x[5],0,2)))
    ||report&&s.pr!==undefined&&(!list(s.pr,2)||s.pr.length!==2||s.pr[0].length!==10||s.pr[1].length!==11||!s.pr.every(t=>t.every(x=>list(x,3)&&x.length===3&&str(x[0])&&num(x[1],3)&&score(x[2])))))throw Error()
  }
  const a=p.league?.live,s=a?.track
  if(a?.live79!=null){
   if(!s||!Array.isArray(a.times)||typeof a.start!=='boolean'||!num(a.i,a.times.length)||
      (a.extra&&a.i!==a.times.length)||![1,2,4].includes(a.live79.speed)||typeof a.live79.auto!=='boolean'||
      s.minute<(a.times[a.i-1]??0)||s.minute>(a.times[a.i]??120))throw Error()
  }
  // V0.13.2: số kiến tạo của tiền đạo trong trận đang đá và các trận đã lưu.
 const ast=x=>x===undefined||int(x,0,9)
 if(a&&!ast(a.ast)||!(p.league?.rounds??[]).every(r=>ast(r?.ast))||!(p.cups?.log??[]).every(x=>ast(x?.ast)))throw Error()
 // V0.18.6: bàn thắng của tiền vệ, hậu vệ, thủ môn.
 if(a&&!ast(a.gl)||!(p.league?.rounds??[]).every(r=>ast(r?.gl))||!(p.cups?.log??[]).every(x=>ast(x?.gl)))throw Error()
 if(s){
   check(s)
   // V0.16.2: lịch gốc lưu trong track.base; trận cũ dùng lịch cố định.
   if(s.base!==undefined&&!validBase(s.base,a.start))throw Error()
   const times=s.base??schedule(a.start)
   if(!list(a.events,150)||!a.events.every(str)||![a.us,a.them].every((n,j)=>num(n,s.teams[j].target))||
      !num(s.minute,a.extra?120:90)||!list(s.deck,10)||s.deck.length!==times.length||!s.deck.every(n=>num(n,Math.max(...cards.map(c=>c.length))-1)||n>=19&&n<=21)||s.plays.length!==a.i||![-1,0,1].includes(s.change)||![-1,1].includes(s.taunt)||typeof s.auto!=='boolean'||s.fire!==undefined&&s.fire!==1)throw Error()
   // Trận V0.9.0 có thể chèn thêm pha nối tiếp vào lịch, các trận cũ phải đúng lịch gốc.
   if(s.v===9){
    check9(s,true);check91(s);check92(s,false)
    if((s.rl?.at(-1)?.[1]??0)!==role(s)||s.out!=null&&(!a.off||s.out[0]>s.minute)||s.ht!=null&&s.minute<45)throw Error()
    // Bỏ các pha nối tiếp thì phải còn đúng lịch gốc.
    // V0.20.11: các bước độc diễn (s.sx) cũng chèn vào cùng phút.
    solo211.check(s,a.times)
    const sx=s.sx??[],base=a.times.filter((_,j)=>!s.cx.includes(j)&&!sx.includes(j))
    if(a.times.length!==times.length+s.cx.length+sx.length||!base.every((n,j)=>n===times[j])||![...s.cx,...sx].every(j=>a.times[j]===a.times[j-1])||s.cx.some(j=>sx.includes(j)))throw Error()
   }else if(s.v!==undefined||!list(a.times,6)||a.times.length!==times.length||!a.times.every((n,j)=>n===times[j]))throw Error()
  }
  if(p.reports78===undefined)return
  if(!list(p.reports78,5))throw Error()
  for(const r of p.reports78){
   check(r)
   if(r.v!==undefined){if(r.v!==9||typeof r.off!=='boolean'||!num(r.st,100))throw Error();check9(r,false);check91(r);check92(r,true)}
   if(r.pk!=null&&(!list(r.pk,2)||r.pk.length!==2||!r.pk.every(n=>num(n,40))||r.pk[0]===r.pk[1]))throw Error()
   if(!Number.isFinite(r.adjustment)||Math.abs(r.adjustment)>2||!num(r.day,p.day)||![r.competition,r.us,r.them].every(str)||!score(r.rating)||!list(r.star,2)||!str(r.star[0])||!score(r.star[1])||!list(r.score,2)||r.score.length!==2||!r.score.every((n,j)=>num(n,r.teams[j].target))||!list(r.events,150)||!r.events.every(str))throw Error()
  }
 }
 const schedule=start=>start?[9,26,43,61,76,89]:[63,77,89]
 // V0.16.2 • Số pha theo OVR của bạn so với đối thủ, phong độ và tương quan hai đội.
 // Tiền đạo, tiền vệ: out trình đối thủ, đội mạnh hơn, phong độ cao thì có nhiều bóng hơn.
 // Hậu vệ, thủ môn: đối thủ càng mạnh càng nhiều việc. Đá chính 3–10 pha, dự bị 2–5 pha (chưa tính pha nối tiếp).
 // Ưu ái cầu thủ của bạn một chút: thêm pha gốc (BASE) và tỉ lệ dứt điểm nhỉnh hơn.
 // V0.18.9: [kỹ năng mốc, độ dốc hệ số, xG nhạy hoàn toàn, hệ số theo vị trí].
 const FIN=[82,.026,40,[1,.8,.6,.7]],FINSHARE=.2,TEAMXG=.45,BASE=[6.5,3.5]
 const finite=x=>Number.isFinite(x)?x:0
 function chanceEdge(){
  const opp=finite(rivalStrength()),gap=finite(matchAdvantage()),me=opp?ovr()-opp:0,form=finite(formLevel())-6.5
  const d=g.pos<2?me/7+gap/10+form*.8:g.pos===2?-gap/9+me/14+form*.6:-gap/7+form*.5
  return {d,me,gap}
 }
 function chanceRange(start){
  const {d}=chanceEdge(),lo=start?3:2,hi=start?10:5,mid=start?BASE[0]+d:BASE[1]+d*.4
  return [cap(Math.round(mid-.5),lo,hi),cap(Math.round(mid+.5),lo,hi)]
 }
 function chanceTimes(start){
  const {d}=chanceEdge(),lo=start?3:2,hi=start?10:5
  const n=cap(Math.round((start?BASE[0]+d:BASE[1]+d*.4)+Math.random()-.5),lo,hi)
  // Chia khoảng thời gian thành n đoạn bằng nhau, mỗi đoạn một pha ở phút ngẫu nhiên.
  const from=start?2:60,to=89,span=(to-from+1)/n,out=[]
  for(let i=0;i<n;i++){const a=from+Math.floor(i*span),b=Math.max(a,from+Math.floor((i+1)*span)-1);out.push(a+Math.floor(Math.random()*(b-a+1)))}
  return out
 }
 // Dòng giới thiệu trước trận: dự kiến số pha và lý do chính.
 function chanceNote(start){
  const [lo,hi]=chanceRange(start),{me,gap}=chanceEdge(),form=finite(formLevel())-6.5,why=[]
  if(g.pos<2){if(me>=8)why.push('bạn vượt trội đối thủ');else if(me<=-8)why.push('đối thủ mạnh hơn bạn')}
  if(g.pos<2){if(gap>=8)why.push('đội nhà áp đảo');else if(gap<=-8)why.push('đội nhà dưới cơ')}
  else{if(gap<=-6)why.push('đối thủ sẽ tấn công nhiều');else if(gap>=8)why.push('đội nhà kiểm soát thế trận')}
  if(form>=1)why.push('phong độ cao');else if(form<=-1)why.push('phong độ thấp')
  const n=lo===hi?lo:lo+'–'+hi
  return (start?'Bạn đá chính':'Bạn vào sân từ phút 60')+' • dự kiến '+n+' pha xử lý'+(why.length?' • '+why.join(', ').replace(/^./,c=>c.toUpperCase()):'')+'.'
 }
 const validBase=(b,start)=>Array.isArray(b)&&b.length>=(start?3:2)&&b.length<=(start?10:5)&&b.every((n,j)=>Number.isInteger(n)&&n>=1&&n<=89&&(j===0||n>b[j-1]))
 function goal(a,team){
  if(a.track){shot(a,team,25,true);if(v9(a))a.track.goals.push([a.track.minute,team,scorer(a,team)[0],''])}
  else a[team?'them':'us']++
 }
 return {cards,start,schedule,chanceTimes,chanceRange,chanceEdge,chanceNote,advance,goal,controls,choose,quick,finish,link,report,validate,autoChoice,options,buttons,metrics,grade,pulse,stamina,
  order,leave,canLeave,talk,talkDue,talkButtons,orders,voice,setRole,askLeave,leaveNow,speak,moment}
})()

