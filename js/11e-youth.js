// V0.14.1 • Ký chuyên nghiệp từ 16 tuổi và học viện nước ngoài.
// - CLB V.League có thể ký chuyên nghiệp sớm với cầu thủ U17 đủ giỏi: vào đội một từ 16 tuổi.
// - Luật FIFA (Điều 19) cấm chuyển nhượng quốc tế dưới 18 tuổi. Ngoại lệ: gia đình chuyển sang nước đó sinh sống.
//   CLB nước ngoài lo việc làm cho gia đình và đưa bạn vào học viện (g.deal.yt), đôn lên đội một khi đủ trình.
// - Cầu thủ chưa 18 tuổi chỉ chuyển trong nước của CLB hiện tại.
// g.deal.yt = {day: ngày vào học viện, r: vòng gần nhất đã xét đôn lên}.
const youth141=(()=>{
 const early='Ký chuyên nghiệp sớm',academy='Học viện'
 const earlyOvr=55,academyOvr=64
 const keep=['Ở lại','Gia hạn','Trở về CLB chủ quản',academy]
 // Tuổi bắt đầu chuyên nghiệp khi ký từ U17.
 const target=d=>d.kind===early||d.kind===academy?16:18
 // Tuổi ở mùa tới nếu nhận đề nghị d.
 const nextAge=d=>pro()?g.age+1:Math.max(target(d),g.age+1)
 const home=()=>pro()||9
 // Có hợp lệ theo luật dưới 18 tuổi không.
 function allowed(d){
  if(keep.includes(d.kind))return true
  if(g.deal?.yt&&d.ln)return false
  return d.country===home()||nextAge(d)>=18
 }
 const abroadNow=c=>c===pro()||g.age>=18
 // Đề nghị từ U17: V.League ký sớm, và tối đa 2 học viện nước ngoài khi OVR đủ cao.
 function offers(out){
  if(pro()||g.deal)return
  const vn=out.find(d=>d.country===9&&d.kind==='Ký chuyên nghiệp')
  if(vn&&ovr()>=earlyOvr){vn.kind=early;vn.years=3}
  if(g.age>16||ovr()<academyOvr)return
  const pool=[]
  for(const c of [1,2,3,4,5,6,7])for(let id=0;id<teams[c].length;id++){
   const gap=worldStrength(c,id)-ovr()
   if(gap>=4&&gap<=16)pool.push([Math.abs(gap-9)+((c*7+id*13+Number(g.no))%5)*.3,c,id])
  }
  pool.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2])
  const picked=[]
  for(const [,c,id] of pool){if(picked.some(([x])=>x===c))continue;picked.push([c,id]);if(picked.length===2)break}
  for(const [c,id] of picked){
   const base=contract(c,id,3,2),arrive=Math.max(16,g.age+1)
   const wage=Math.max(300,Math.round(base.wage*.06/100)*100)
   out.push({country:c,id,role:2,years:18-arrive+1,wage,bonus:Math.round(wage*.12),cup:wage*3,kind:academy,fee:0,fixed:true,yt:{day:0,r:0}})
  }
 }
 // Vắng các trận đội một khi còn ở học viện.
 const blocked=()=>g.deal?.yt&&!nextNT()?'Thi đấu cho đội trẻ':''
 const bar=()=>worldStrength(pro(),L().team)-9
 // Xét đôn lên đội một mỗi 4 vòng.
 function tick(){
  const y=g.deal?.yt
  if(!y||!pro()||g.retired||L().live)return
  const r=round()
  if(!r||r%4||y.r===r)return
  y.r=r
  if(ovr()>=bar())promote(false)
 }
 function promote(auto){
  const d=g.deal
  if(!d?.yt)return
  const ws=worldStrength(pro(),L().team),base=contract(pro(),L().team,Math.max(2,d.years),ovr()>=ws-3?1:2)
  const wage=Math.max(d.wage,Math.round(base.wage*.7/100)*100)
  delete d.yt
  Object.assign(d,{role:base.role,wage,bonus:Math.round(wage*.12),cup:wage*3})
  g.c=clamp(Math.max(g.c,55))
  const head=auto?homeClub()+' ký hợp đồng đội một với '+g.name:g.name+' được đôn lên đội một '+homeClub()
  article('Chuyển nhượng',head,g.name+' ('+g.age+' tuổi) rời học viện, nhận vai trò '+roles[d.role].toLowerCase()+' và mức lương '+pounds(wage)+'/tuần.')
  lifeEvent('Lên đội một '+homeClub());note('⬆ Đội một '+homeClub()+' • '+pounds(wage)+'/tuần')
 }
 // Đủ 18 tuổi mà vẫn ở học viện thì CLB ký hợp đồng đội một.
 function signed(){if(g.deal?.yt&&g.age>=18)promote(true)}
 // Ghi chú trong đề nghị: luật FIFA và điều kiện đôn lên.
 const note141=d=>d.kind===academy?'<p>Luật FIFA cấm chuyển nhượng quốc tế dưới 18 tuổi. '+esc(clubName(d))+' lo việc làm cho gia đình để cả nhà chuyển sang sinh sống. Bạn vào học viện, không đá đội một cho tới khi được đôn lên (OVR khoảng '+(worldStrength(d.country,d.id)-9)+') hoặc đủ 18 tuổi.</p>':
  d.kind===early?'<p>Ký chuyên nghiệp ở tuổi '+Math.max(16,g.age+1)+' và lên đội một ngay. CLB nước ngoài chỉ được mua bạn từ 18 tuổi.</p>':''
 function card(){
  const y=g.deal?.yt
  if(!y||!pro())return ''
  return '<div class=box><b>Học viện '+esc(homeClub())+'</b><p>OVR '+ovr()+' / cần khoảng '+bar()+' để được đôn lên đội một. HLV xét mỗi 4 vòng. Đủ 18 tuổi, CLB sẽ ký hợp đồng đội một.</p></div>'
 }
 function validate(p){
  const y=p.deal?.yt
  if(y===undefined)return
  const int=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi
  if(!y||typeof y!=='object'||!int(y.day,0,p.day)||!int(y.r,0,60)||p.deal.country===9||p.age>18)throw Error()
 }
 return {early,academy,target,nextAge,allowed,abroadNow,offers,blocked,tick,promote,signed,note:note141,card,validate}
})()
