// V0.19.3 • HLV mới đổi bản sắc.
// Các CLB thay HLV: hè (sau vòng cuối giải, theo thứ hạng) và giữa mùa với CLB của bạn khi thành tích tệ.
// HLV mới có tên, sơ đồ sở trường (manager) và bản sắc tấn công (style190) mới.
// W().coach193 = {y: mùa đã xét hè, m: mốc giữa mùa đã xét, h: {id: [[t, bản sắc], ...]}, log: [{t, id, a, b, s0, s1, why, d}]}
//   t = năm × 1000 + vòng bắt đầu hiệu lực (hè: năm sau × 1000). Kết quả cũ không đổi khi tải lại vì manager()
//   chỉ dùng HLV có hiệu lực tại thời điểm hiện tại; mô phỏng giải của bạn đọc kết quả đã lưu.
// Bạn ở CLB đổi HLV: niềm tin (g.c) đổi (mức hợp mới − mức hợp cũ) × 4 − 2.
const coach193=(()=>{
 const SUMMER=[.04,.10,.35],SACK=.55
 const state=()=>W()&&(W().coach193??={y:-1,m:-1,h:{},log:[]})
 const now=()=>yearNo()*1000+(L()?round():0)
 // Mốc xem trước kỳ chuyển nhượng: khi giải đã xong, lời mời dùng HLV mùa sau.
 const ahead=()=>L()&&pro()&&leagueDone()?(yearNo()+1)*1000:now()
 const list=(id,t)=>(W()?.coach193?.h?.[id]??[]).filter(e=>e[0]<=t)
 const gen=(id,t=now())=>list(id,t).length
 const style=(id,t=now())=>list(id,t).at(-1)?.[1]
 // Băm số nguyên (không dùng Math.random): cùng thế giới, cùng CLB, cùng mốc cho cùng kết quả.
 function roll(id,k){
  let h=Math.imul(W().seed^Math.imul(id+1,0x9e3779b1)^Math.imul(k+1,0x85ebca6b),0xc2b2ae35)
  h^=h>>>16;h=Math.imul(h,0x27d4eb2d);h^=h>>>15;h=Math.imul(h,0x165667b1);h^=h>>>13
  return (h>>>0)/4294967296
 }
 const levelOf=s=>{const f=s>=0?style190.fit(s):null;return f?fit192.LABELS.indexOf(f.label):-1}
 // Bản sắc của HLV mới: 20% giữ lối cũ, còn lại đổi sang lối khác.
 function change(id,t,why,key){
  const s=state(),s0=style190.club(id,t-1),r=roll(id,key+7)
  const s1=r<.2?s0:(s0+1+Math.floor((r-.2)/.8*4))%5
  const a=manager(id,t-1).name
  ;(s.h[id]??=[]).push([t,s1])
  const b=manager(id,t).name
  let d=0
  if(id===cupId()){
   const l0=levelOf(s0),l1=levelOf(s1)
   d=(l0>=0&&l1>=0?(l1-l0)*4:0)-2
   g.c=clamp(g.c+d)
   delete g.coaching?.request
  }
  // Nhật ký chỉ giữ CLB cùng giải với bạn và CLB của bạn.
  const e={t,id,a,b,s0,s1,why,d}
  if(cupCountry(id)===pro()){s.log.unshift(e);s.log.length=Math.min(20,s.log.length)}
  return e
 }
 const tag=x=>style190.icons[x]+' '+style190.names[x]
 function story(e){
  if(!M())return
  const club=cupName(e.id),same=e.s0===e.s1
  article(e.why?'Ghế nóng':'Thay tướng',(e.why?club+' sa thải HLV '+e.a:club+' bổ nhiệm HLV '+e.b),
   (e.why?'Sau chuỗi kết quả tệ, '+club+' chia tay HLV '+e.a+'. '+e.b+' lên thay ngay lập tức. ':'HLV '+e.a+' rời ghế sau mùa giải. ')+
   (same?'HLV mới giữ lối '+tag(e.s1)+'.':'HLV '+e.b+' muốn '+club+' chuyển từ '+tag(e.s0)+' sang '+tag(e.s1)+'.')+
   (e.id===cupId()?' Niềm tin của HLV với bạn '+(e.d>=0?'+':'')+e.d+'.':''),
   e.id===cupId()?'“Mọi vị trí đều phải cạnh tranh lại từ đầu.”':'')
 }
 // Hè: mỗi CLB thay HLV theo thứ hạng (top 3: 4%, giữa: 10%, nhóm cuối 3: 35%).
 function summer(){
  const s=state(),y=yearNo(),t=(y+1)*1000,changed=[]
  for(const c of compIds){
   const rows=leagueRows(seasonData(c,true)),n=rows.length
   rows.forEach((row,k)=>{
    const id=c*100+row.id
    if(list(id,t).some(e=>e[0]>=y*1000))return
    if(roll(id,y*3)<SUMMER[k<3?0:k>=n-3?2:1])changed.push(change(id,t,0,y*3))
   })
  }
  s.y=y
  const mine=changed.find(e=>e.id===cupId())
  if(mine)story(mine)
  const local=changed.filter(e=>cupCountry(e.id)===pro()&&e.id!==cupId())
  if(local.length&&M())article('Thay tướng','Ghế nóng '+title()+': '+local.length+' CLB đổi HLV',local.slice(0,4).map(e=>cupName(e.id)+' • '+e.b+' ('+tag(e.s1)+')').join('. ')+'.')
 }
 // Giữa mùa: sau 1/3 và 2/3 mùa, CLB của bạn ở nhóm cuối hoặc kém kỳ vọng 6 bậc có thể sa thải HLV.
 function midseason(rk=rank()){
  const s=state(),y=yearNo(),r=round(),marks=[Math.floor(total()/3),Math.floor(total()*2/3)]
  for(const mark of marks){
   const key=y*1000+mark
   if(r<mark||s.m>=key)continue
   s.m=key
   const id=cupId(),team=L().team,n=clubs.length
   if(list(id,now()).some(e=>e[0]>=y*1000))continue
   const expected=1+clubs.filter((_,u)=>u!==team&&strength(u)>strength(team)).length
   if((rk>n-3||rk-expected>=6)&&roll(id,key)<SACK)story(change(id,now(),1,key))
  }
 }
 function sync(){
  if(!pro()||!L()||!W())return
  const s=state()
  if(!leagueDone())midseason()
  else if(s.y!==yearNo())summer()
 }
 // Lần đổi HLV gần nhất của CLB (trong mùa này hoặc hè vừa rồi).
 function recent(id=cupId()){
  const e=state()?.log.find(x=>x.id===id)
  return e&&e.t>=(yearNo()-1)*1000+1?e:null
 }
 function note(){
  const e=recent()
  if(!e||e.t>now())return ''
  return '<div class="box st190"><b>HLV mới • '+esc(e.b)+'</b><p>Thay '+esc(e.a)+(e.why?' (bị sa thải giữa mùa)':' sau mùa giải')+'. '+(e.s0===e.s1?'Giữ lối '+tag(e.s1):'Đổi lối chơi: '+tag(e.s0)+' → '+tag(e.s1))+'.</p></div>'
 }
 function validate(p){
  const s=p.world?.coach193
  if(s==null)return
  const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b
  if(!int(s.y,-1,60)||!int(s.m,-1,60999)||!s.h||Array.isArray(s.h)||!Array.isArray(s.log)||s.log.length>20)throw Error()
  for(const [k,v] of Object.entries(s.h))if(!/^\d+$/.test(k)||!Array.isArray(v)||v.length>60||!v.every(e=>Array.isArray(e)&&e.length===2&&int(e[0],0,61000)&&int(e[1],0,4)))throw Error()
  if(!s.log.every(e=>e&&int(e.t,0,61000)&&int(e.id,0,9999)&&typeof e.a==='string'&&typeof e.b==='string'&&int(e.s0,0,4)&&int(e.s1,0,4)&&int(e.why,0,1)&&int(e.d,-20,20)))throw Error()
 }
 return {gen,style,now,ahead,sync,summer,midseason,recent,note,validate}
})()
