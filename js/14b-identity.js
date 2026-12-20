// V0.19.0 • Bản sắc tấn công của từng đội.
// Mỗi CLB có một bản sắc cố định theo seed thế giới (5 kiểu); đội tuyển theo quốc gia, Việt Nam đá phản công tốc độ.
// Trong trận, bộ tình huống của bạn nghiêng theo bản sắc: pha tấn công (dứt điểm, chuyền, rê) hợp bản sắc đội nhà,
// pha phòng ngự (tranh chấp, cứu thua; tranh chấp của tiền đạo tính là tấn công) hợp bản sắc đối thủ, xuất hiện nhiều hơn (trọng số 1,8 so với 1).
// Độ hợp: trung bình các chỉ số con của bản sắc đội nhà so với trung bình toàn bộ chỉ số của bạn.
// Không lưu gì: mọi thứ suy ra từ seed thế giới và đối thủ của trận.
const style190=(()=>{
 const names=['Ban bật, chọc khe','Tạt cánh, đánh đầu','Phản công tốc độ','Bóng dài, sức mạnh','Sút xa, áp đặt']
 const en=['tiki-taka passing','wing play and crosses','rapid counter-attacks','direct, physical football','shooting from distance']
 const icons=['🔁','🎯','⚡','🪂','💥']
 const blurb=['Phối hợp ngắn, bật tường, chọc khe xuyên tuyến.','Đưa bóng ra biên, tạt vào cho người đánh đầu.','Lùi sâu rồi tăng tốc khi đoạt bóng.','Phất dài, tranh chấp bóng hai, dùng sức mạnh.','Ép sân và dứt điểm từ rìa vòng cấm.']
 // Từ khóa trong lời dẫn và nhãn lựa chọn của tình huống.
 const words=[
  ['chọc khe','bật tường','một chạm','khe','đối mặt','đệm','cắt mặt','gót','phối hợp','chạy chồng biên','xuyên tuyến','ngoặt','quay lưng','đi bóng','cắt đường chuyền','một mình'],
  ['tạt','đánh đầu','cột xa','cột gần','bóng bổng','phạt góc','căng ngang','treo','vùng 5 m 50'],
  ['phản công','tốc','đua','bứt','ba đánh hai','hai đánh một','vượt lên','đá phạt nhanh','sau lưng','thoát xuống'],
  ['phất','bóng dài','tì vai','tranh','giành','đường chuyền dài','lốp bóng từ giữa sân','bóng bổng rơi','phá bóng','bóng hai'],
  ['sút xa','25 mét','20 mét','30 mét','rìa vòng cấm','bật ra','khoảng trống từ','sút phạt','đá phạt trực tiếp']
 ]
 // Chỉ số con tiêu biểu của từng bản sắc ([nhóm, chỉ số] trong g.attr).
 const keys=[[[1,0],[1,3],[0,0],[1,4]],[[0,4],[4,5],[1,2],[0,1]],[[4,1],[4,0],[1,4],[0,0]],[[4,2],[0,4],[2,3],[1,1]],[[0,2],[0,6],[1,5],[5,1]]]
 const WEIGHT=1.8
 const pick=n=>((n%5)+5)%5
 const club=(id,t)=>id==null||id<0||!W()?-1:coach193.style(id,t)??pick(Math.floor((W().seed+id*37)/13)+id*3)
 const nation=n=>n===0?2:pick(n*7+3)
 // Bản sắc đội nhà và đối thủ của trận sắp đá hoặc đang đá: [nhà, đối thủ], -1 khi không rõ.
 function pair(){
  if(!pro()||!L())return [-1,-1]
  const nt=nextNT()
  if(nt)return [nation(0),nation(nt.b)]
  const x=nextCup(),other=L().live?.plan?.other??(x?cupOther(x.m):pro()*100+opponent(round()))
  return [club(cupId()),club(other)]
 }
 const textOf=card=>(card[0]+' '+card[1]+' '+card[2]).toLowerCase()
 function tags(card){const t=textOf(card);return words.map((w,i)=>w.some(x=>t.includes(x))?i:-1).filter(i=>i>=0)}
 // Trọng số của tình huống khi xáo bộ bài.
 function weight(card,own,opp){
  // Tranh chấp của tiền đạo là pha tấn công (đua, tì đè trung vệ).
  const t=tags(card),attack=['finish','pass','dribble'].includes(card[3])||g.pos===0&&card[3]==='duel'
  return attack?(own>=0&&t.includes(own)?WEIGHT:1):(opp>=0&&t.includes(opp)?WEIGHT:1)
 }
 const avg=list=>list.reduce((n,[a,b])=>n+(g.attr?.[a]?.[b]??60),0)/list.length
 // Độ hợp lối chơi đội nhà: chênh lệch giữa chỉ số bản sắc và trung bình chỉ số của bạn.
 function fit(s=pair()[0]){
  if(s<0||!g.attr||g.pos===3)return null
  const all=g.attr.flat(),base=all.reduce((n,x)=>n+x,0)/all.length,d=Math.round(avg(keys[s])-base)
  return {d,label:d>=8?'Rất hợp':d>=3?'Hợp':d>=-3?'Bình thường':'Chưa hợp',keys:keys[s].map(([a,b])=>facets[a][b]+' '+Math.round(g.attr[a][b]))}
 }
 const tag=s=>s<0?'':icons[s]+' '+names[s]
 // Dòng lối chơi trước trận.
 function preview(){
  const [own,opp]=pair()
  if(own<0)return ''
  const f=fit(own)
  return '<div class="box st190"><b>Lối chơi</b><p>'+esc(nextNT()?'Việt Nam':homeClub())+': '+tag(own)+'<br>'+esc(nextRival())+': '+tag(opp)+'</p>'+
   (f?'<small>Độ hợp của bạn: <b>'+f.label+'</b> • '+f.keys.join(' · ')+'</small>':'<small>Thủ môn ít bị ảnh hưởng bởi lối chơi đội nhà.</small>')+'</div>'
 }
 // Khối trong phòng HLV.
 function card(){
  const [own]=pair()
  if(own<0)return ''
  const f=fit(own)
  return '<div class="box st190"><b>Bản sắc tấn công • '+tag(own)+'</b><p>'+blurb[own]+'</p>'+(f?'<small>Độ hợp của bạn: <b>'+f.label+'</b> ('+(f.d>=0?'+':'')+f.d+') • '+f.keys.join(' · ')+'</small>':'<small>Thủ môn ít bị ảnh hưởng bởi lối chơi đội nhà.</small>')+'</div>'
 }
 // Câu bình luận đầu trận.
 function kickoff(own,opp,tn,lang){
  if(own<0||opp<0)return ''
  return lang==='en'?tn[0]+' are known for '+en[own]+', while '+tn[1]+' rely on '+en[opp]+'.'
   :tn[0]+' nổi tiếng với lối chơi '+names[own].toLowerCase()+', còn '+tn[1]+' thiên về '+names[opp].toLowerCase()+'.'
 }
 return {names,icons,blurb,pair,club,nation,tags,weight,fit,preview,card,kickoff,keys}
})()
