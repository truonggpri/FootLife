// V0.18.7 • Chuyên gia đá phạt cố định.
// Ba vai trò ở CLB: đá phạt đền (tiền đạo, tiền vệ, hậu vệ), đá phạt trực tiếp (tiền đạo, tiền vệ, hậu vệ), đá phạt góc (tiền đạo, tiền vệ).
// Xin HLV trong phòng HLV: mỗi vai trò 14 ngày một lần. Tỉ lệ đồng ý theo niềm tin HLV và chỉ số Phạt đền / Đá phạt / Tạt bóng.
// HLV tự trao vai trò khi niềm tin ≥ 85 và chỉ số ≥ 78. Hỏng 2 quả phạt đền liên tiếp thì mất quyền đá phạt đền.
// Niềm tin dưới 35 thì mất mọi vai trò. Chuyển CLB thì bắt đầu lại.
// Trong trận (CLB, không áp dụng đội tuyển), start() gọi inject(deck): có vai trò thì có thể thêm tình huống 19 (phạt đền), 20 (đá phạt), 21 (phạt góc).
// g.setp187 = {club, r: [3] 0/1, ask: [3] ngày xin gần nhất, y: mùa, t: [3] lần thực hiện mùa này, s: [3] thành công mùa này,
//              ct: [3] tổng lần thực hiện, cs: [3] tổng thành công, miss: số quả phạt đền hỏng liên tiếp}
const setp187=(()=>{
 const names=['Đá phạt đền','Đá phạt trực tiếp','Đá phạt góc'],icons=['🎯','🌀','🚩'],units=['bàn','bàn','kiến tạo']
 const COOLDOWN=14,AUTO_TRUST=85,AUTO_ATTR=78,DROP_TRUST=35
 // Tình huống dùng chung cho mọi vị trí: [lời dẫn, dễ, khó, kiểu, x, y, chất lượng].
 const cards=[
  ['Trọng tài chỉ tay vào chấm 11 m. Bạn là người được giao đá phạt đền!','Sút chìm sát cột','Bấm bóng vào giữa','finish',88,50,76],
  ['Đội nhà được đá phạt trực tiếp ở cự ly 23 mét, bạn đặt bóng.','Sút căng qua hàng rào','Đá xoáy vào góc cao','finish',77,47,18],
  ['Đội nhà hưởng phạt góc, bạn là người đặt bóng.','Treo bóng cột gần','Tạt xoáy ra cột xa','pass',96,7,30]
 ]
 const FIRST=19,chance=[18,35,50]
 const fresh=()=>({club:cupId(),r:[0,0,0],ask:[-99,-99,-99],y:yearNo(),t:[0,0,0],s:[0,0,0],ct:[0,0,0],cs:[0,0,0],miss:0})
 const state=()=>g.setp187??=fresh()
 const allowed=k=>g.pos!==3&&(k<2||g.pos<2)
 const attr=k=>[g.attr?.[0]?.[5],g.attr?.[1]?.[6],g.attr?.[1]?.[2]][k]??50
 const has=k=>!!pro()&&!!L()&&!g.retired&&allowed(k)&&state().r[k]===1
 const odds=k=>Math.max(5,Math.min(90,Math.round((g.c-50)*1.4+(attr(k)-62)*2.2+20)))
 const card=id=>cards[id-FIRST]
 const isSet=id=>id>=FIRST&&id<FIRST+cards.length
 function news(head,body,quote=''){if(M())article('Đá phạt cố định',head,body,quote)}
 function grant(k,auto){
  const s=state();s.r[k]=1
  news((auto?'HLV trao quyền ':'')+names[k].toLowerCase()+' cho '+g.name,g.name+' sẽ là người '+names[k].toLowerCase()+' của '+homeClub()+'. '+(auto?'HLV '+manager(cupId()).name+' chủ động trao vai trò sau chuỗi trận thuyết phục.':'HLV '+manager(cupId()).name+' đồng ý sau buổi nói chuyện riêng.'),'“Tôi sẵn sàng nhận trách nhiệm.”')
  if(M())social(homeClub(),icons[k]+' '+g.name+' nhận vai trò '+names[k].toLowerCase()+'.',1,'',false,'Chờ những cú sút đẹp!')
 }
 function drop(k,why){
  const s=state()
  if(!s.r[k])return
  s.r[k]=0
  news(g.name+' mất quyền '+names[k].toLowerCase(),why)
 }
 // Chạy trong render().
 function sync(){
  if(!g||!pro()||!L()||g.retired)return
  const s=state()
  if(s.club!==cupId()){s.club=cupId();s.r=[0,0,0];s.ask=[-99,-99,-99];s.miss=0}
  if(s.y!==yearNo()){s.y=yearNo();s.t=[0,0,0];s.s=[0,0,0]}
  for(let k=0;k<3;k++)if(s.r[k]&&!allowed(k))s.r[k]=0
  if(g.c<DROP_TRUST&&s.r.some(Boolean)){
   for(let k=0;k<3;k++)drop(k,'Niềm tin của HLV xuống thấp, vai trò đá phạt cố định được giao cho đồng đội.')
  }
  if(!L().live)for(let k=0;k<3;k++)if(!s.r[k]&&allowed(k)&&g.c>=AUTO_TRUST&&attr(k)>=AUTO_ATTR&&g.day-s.ask[k]>=COOLDOWN){s.ask[k]=g.day;grant(k,true)}
 }
 function ask(k){
  const s=state()
  if(!pro()||!L()||L().live||g.retired||!allowed(k)||s.r[k]||g.day-s.ask[k]<COOLDOWN)return
  s.ask[k]=g.day
  const ok=roll(odds(k))
  if(ok)grant(k,false)
  else g.c=Math.max(0,g.c-1)
  render()
  open(ok?names[k]+': HLV đồng ý!':names[k]+': HLV từ chối, thử lại sau '+COOLDOWN+' ngày.')
 }
 function give(k){
  const s=state()
  if(!s.r[k])return
  s.r[k]=0;s.ask[k]=g.day
  render();open('Bạn nhường vai trò '+names[k].toLowerCase()+' cho đồng đội.')
 }
 // Thêm tình huống đá phạt cố định vào bộ bài trận CLB. Thay các pha khác, không trùng nhau.
 function inject(deck){
  if(!pro()||!L()||nextNT()||!deck.length)return deck
  const free=deck.map((_,i)=>i)
  for(let k=0;k<3;k++){
   if(!has(k)||!free.length||!roll(chance[k]))continue
   const j=free.splice(Math.floor(Math.random()*free.length),1)[0]
   deck[j]=FIRST+k
  }
  return deck
 }
 // Sau mỗi pha đá phạt cố định: k là vai trò, ok là đội nhà có bàn từ pha này.
 function record(k,ok){
  const s=state()
  s.t[k]++;s.ct[k]++
  if(ok){s.s[k]++;s.cs[k]++}
  if(k===0){
   s.miss=ok?0:s.miss+1
   if(s.miss>=2){s.miss=0;drop(0,g.name+' sút hỏng hai quả phạt đền liên tiếp. HLV quyết định đổi người đá.')}
  }
  if(ok&&k===1&&M())social('Khán đài '+homeClub(),'🌀 Siêu phẩm đá phạt của '+g.name+'! Bóng đi qua hàng rào và vào góc chết.',1,'',false,'Cú đá phạt đẹp nhất mùa!')
 }
 function rate(t,s){return t?Math.round(s/t*100)+'%':'—'}
 function open(note=''){
  if(!pro()||!L()){modal('Đá phạt cố định','<p>Cần thi đấu chuyên nghiệp ở một CLB.</p>');return}
  const s=state()
  let html=(note?'<p class=mint>'+esc(note)+'</p>':'')+'<p>'+homeClub()+' • HLV '+esc(manager(cupId()).name)+' • Niềm tin '+g.c+'/100</p>'
  for(let k=0;k<3;k++){
   const wait=COOLDOWN-(g.day-s.ask[k])
   html+='<div class="box sp187"><b>'+icons[k]+' '+names[k]+(s.r[k]?' • <span class=mint>Đang đảm nhận</span>':'')+'</b>'
   html+='<p>Mùa này '+s.s[k]+'/'+s.t[k]+' '+units[k]+' ('+rate(s.t[k],s.s[k])+') • Sự nghiệp '+s.cs[k]+'/'+s.ct[k]+'</p>'
   if(!allowed(k))html+='<small>Vị trí của bạn không đảm nhận vai trò này.</small>'
   else if(s.r[k])html+=choice('Nhường cho đồng đội','Bỏ vai trò '+names[k].toLowerCase(),'setp187.give('+k+')')
   else if(L().live)html+='<small>Trận đang diễn ra.</small>'
   else if(wait>0)html+='<small>Có thể xin lại sau '+wait+' ngày.</small>'
   else html+=choice('Xin HLV','Khả năng đồng ý khoảng '+odds(k)+'% • Từ chối thì niềm tin −1','setp187.ask('+k+')')
   html+='</div>'
  }
  html+='<small>Chỉ số liên quan: Phạt đền '+attr(0)+' • Đá phạt '+attr(1)+' • Tạt bóng '+attr(2)+'. Hỏng 2 quả phạt đền liên tiếp thì mất quyền đá.</small>'
  wModal('Đá phạt cố định',html)
 }
 function link(){return pro()&&L()&&!g.retired?choice('Đá phạt cố định',state().r.some(Boolean)?state().r.map((r,k)=>r?names[k]:'').filter(Boolean).join(' • '):'Xin HLV giao vai trò','setp187.open()'):''}
 function validate(p){
  const s=p.setp187
  if(s===undefined)return
  const bit=x=>x===0||x===1,n=x=>Number.isInteger(x)&&x>=0&&x<=100000,day=x=>Number.isInteger(x)&&x>=-99
  const three=(a,f)=>Array.isArray(a)&&a.length===3&&a.every(f)
  if(!s||typeof s!=='object'||!Number.isInteger(s.club)||!three(s.r,bit)||!three(s.ask,day)||!Number.isInteger(s.y)||
     !three(s.t,n)||!three(s.s,n)||!three(s.ct,n)||!three(s.cs,n)||!Number.isInteger(s.miss)||s.miss<0||s.miss>1||
     s.s.some((x,k)=>x>s.t[k])||s.cs.some((x,k)=>x>s.ct[k])||s.t.some((x,k)=>x>s.ct[k])||p.pos===3&&s.r.some(Boolean)||p.pos===2&&s.r[2])throw Error()
 }
 return {sync,ask,give,inject,record,open,link,validate,card,isSet,names,cards,FIRST}
})()
