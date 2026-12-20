// V0.19.6 • Danh tiếng thay đổi sức mua, không thay đổi chỉ số gốc của cầu thủ.
const prestige196=(()=>{
 const labels=['Nhỏ','Tầm trung','Thế lực quốc nội','Ông lớn châu Âu','🏆 Huyền thoại']
 const tier=p=>p>=90?4:p>=78?3:p>=62?2:p>=45?1:0
 const tenth=n=>Math.round(n*10)/10
 const base=id=>tenth((clubBase(cupCountry(id),id%100)-38)*1.9)
 // Hợp đồng đầu tiên được tạo trước ensureWorld().
 const score=id=>W()?.prestige196?.p[id]??base(id)
 const order=(c=0)=>allClubs.filter(id=>!c||cupCountry(id)===c).sort((a,b)=>score(b)-score(a)||a-b)
 function ensure(){
  W().prestige196??={y:-1,p:Object.fromEntries(allClubs.map(id=>[id,base(id)])),prev:{},log:[]}
 }
 function ceiling(c){
  const avg=mean(teams[c].map((_,i)=>clubBase(c,i)))
  return Math.max(60,Math.min(100,Math.round(100+2*(avg-76))))
 }
 function bonus(id){
  const [euro]=g.cups.all
  const reached=r=>euro.rounds[r]?.some(m=>cupHas(m,id))
  return (euro.champ===id?15:reached(16)?8:reached(12)?4:euro.ids.includes(id)?2:0)
   +(g.cups.all[cupCountry(id)].champ===id?4:0)
 }
 function summer(s,y){
  const changes=[]
  s.prev={...s.p}
  for(const c of compIds){
   const cap=ceiling(c)
   leagueRows(seasonData(c,true)).forEach(({id:t},i)=>{
    const id=c*100+t,old=s.prev[id],target=(100-4*i)*cap/100+bonus(id)
    const p=s.p[id]=tenth(Math.max(5,Math.min(cap,.85*old+.15*target)))
    const from=tier(old),to=tier(p)
    if(from!==to)changes.push({y,id,from,to})
   })
  }
  s.y=y
  delete universe.forecast // Ngân sách vừa đổi, tính lại tin đồn cho kỳ hè.
  // Ưu tiên đội của bạn và cùng giải khi có nhiều thay đổi cùng lúc.
  const priority=id=>id===cupId()?2:cupCountry(id)===pro()?1:0
  changes.sort((a,b)=>priority(b.id)-priority(a.id))
  s.log=changes.concat(s.log).slice(0,30)
  if(changes.length){
   const lines=changes.map(({id,from,to})=>cupName(id)+(to>from?' chính thức vào nhóm '+labels[to]:' rơi khỏi nhóm '+labels[from]+' xuống nhóm '+labels[to]))
   article('Danh tiếng CLB',lines[0],lines.slice(1,6).join('. ')||'Thứ hạng mới đã được cập nhật trong Thế giới.')
  }
 }
 function sync(){
  if(!L())return
  const s=W().prestige196,y=yearNo()
  if(s.news!==y){
   s.news=y
   const ids=order()
   article('Bảng xếp hạng quyền lực','Top 5 CLB mùa '+yr(),ids.slice(0,5).map((id,i)=>(i+1)+'. '+cupName(id)+' ('+score(id)+')').join(' • ')+(pro()?'. '+homeClub()+' đứng hạng '+(ids.indexOf(cupId())+1)+' thế giới.':''))
  }
  if(s.y<y&&leagueDone()&&g.cups.all.every(d=>d.champ))summer(s,y)
 }
 function joined(id){
  const rep=[0,0,1,3,6][tier(score(id))]
  if(rep)impact(rep*1000,rep)
 }
 function line(c,t){
  const id=c*100+t,p=score(id)
  return 'Danh tiếng '+p+' • '+labels[tier(p)]+' • Hạng '+(order().indexOf(id)+1)+' thế giới'
 }
 function show(c=0){
  const ids=order(c),mine=cupId(),prev=W().prestige196.prev
  const rows=ids.slice(0,c?ids.length:50)
  const tabs=[0,...compIds].map(k=>`<button class=wMini aria-pressed="${k===c}" onclick="prestige196.show(${k})">${k?leagues[k]:'Toàn cầu'}</button>`).join('')
  const row=id=>{
   const k=cupCountry(id),t=id%100,p=score(id),last=prev[id]??p
   return `<tr class="${id===mine?'mine':''}"><td>${ids.indexOf(id)+1}<td>${emblem(k,t)}<td><button class=wLink onclick="clubView(${k},${t})">${cupName(id)}</button><br><small>${leagues[k]} • ${labels[tier(p)]}</small><td><b>${p.toFixed(1)}</b> ${p>last?'▲':p<last?'▼':'–'}</tr>`
  }
  wModal('Danh tiếng CLB',pathHome()+`<div class="wMenu prestigeTabs">${tabs}</div><p>${c?leagues[c]:'Top 50 thế giới'} • ▲▼ Điểm so với mùa trước</p><table class=prestigeTable><tr><th>#<th colspan=2>CLB<th>Điểm</tr>${rows.map(row).join('')}${!c&&mine>0&&!rows.includes(mine)?'<tr><td colspan=4>CLB của bạn</tr>'+row(mine):''}</table>`)
 }
 function validate(p){
  const s=p.world?.prestige196
  if(s===undefined)return
  const year=n=>Number.isInteger(n)&&n>=0&&n<=Math.floor((p.league?.opening||0)/364)
  const map=(a,empty=false)=>a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).length===(empty?0:allClubs.length)
   &&(empty||allClubs.every(id=>Number.isFinite(a[id])&&a[id]>=5&&a[id]<=ceiling(cupCountry(id))&&a[id]===tenth(a[id])))
  const validTier=n=>Number.isInteger(n)&&n>=0&&n<labels.length
  if(!s||s.y!==-1&&!year(s.y)||s.news!==undefined&&!year(s.news)||!map(s.p)||!map(s.prev,s.y===-1)||
   !Array.isArray(s.log)||s.log.length>30||s.log.some(x=>!x||!year(x.y)||x.y>s.y||!allClubs.includes(x.id)||!validTier(x.from)||!validTier(x.to)||x.from===x.to))throw Error()
 }
 return {ensure,sync,score,order,line,show,joined,validate}
})()
