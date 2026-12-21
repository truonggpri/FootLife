// V0.20.15 · Tình cảm từng khán đài. Thống kê trận và cúp dùng chung với lịch sử sự nghiệp.
const loyalty215=(()=>{
 const T=loyaltyText215
 const events={pledge:'Hứa ở lại',kept:'Giữ lời',renew:'Tiếp tục gắn bó',exit:'Chia tay',rival:'Chuyển sang kình địch',broken:'Thất hứa',legend:'Huyền thoại CLB',reunion:'Vỗ tay đón người cũ',hostile:'La ó khi tái ngộ',respect:'Tôn trọng đội cũ',taunt:'Khiêu khích đội cũ',home:'Ngày trở về',wary:'Trở lại trong hoài nghi',forgive:'Hàn gắn'}
 const negative=new Set(['rival','broken','hostile','taunt','wary'])
 const state=()=>g.loyalty215??={teams:{},cursor:{},log:[]}
 const fresh=()=>({bonus:0,scar:0,promise:-1,renew:-1,legend:false,base:0})
 const record=id=>state().teams[id]??=fresh()
 const pairs=[[101,104],[200,201],[300,302],[400,401],[500,501],[600,602],[701,702],[800,802],[902,905]]
 function rivals(a,b){
  if(a===b||cupCountry(a)!==cupCountry(b))return false
  const c=cupCountry(a)
  return town(c,a%100)===town(c,b%100)||pairs.some(pair=>pair.includes(a)&&pair.includes(b))
 }
 function stats(id,data=career198.data()){
  const row=data.clubs.find(c=>c.id===id),apps=row?.apps||0,titles=row?.titles||0
  const years=data.seasons.filter(s=>s.rows.some(r=>r.id===id&&r.apps>0)).length
  const r=g.loyalty215?.teams[id]||fresh()
  const score=clamp(6*years+Math.floor(apps/4)+4*titles+r.bonus-r.scar)
  const legend=r.legend||!r.scar&&score>=80&&apps>=120&&years>=5
  const label=r.scar?'Rạn nứt':legend?'Huyền thoại':score>=60?'Biểu tượng':score>=35?'Trụ cột':score>=15?'Gắn bó':'Khởi đầu'
  return {apps,years,titles,score,label,legend,r}
 }
 // Bản lưu cũ chỉ khôi phục thành tích đã biết, không suy đoán lời hứa hay thưởng lần nữa.
 function sync(){
  if(!pro()||g.loyalty215)return
  const data=career198.data()
  for(const c of data.clubs){
   const r=record(c.id)
   r.legend=stats(c.id,data).legend
  }
 }
 function fan(id,k,detail='',to=id){
  const s=state(),club=cupName(id),bad=negative.has(k),v={club,p:g.name,to:cupName(to),apps:stats(id).apps}
  const text=events[k]+' • '+g.name+(detail?' · '+detail:'')
  social('Hội CĐV '+club,text,bad?-1:1)
  const p=M().feed[0],comments=[]
  for(const lang of cupCountry(id)===9?['vi','vi','vi']:['en','en','vi']){
   const topic=k==='broken'&&rivals(id,to)&&comments.length===1?'rival':k
   const pool=T[topic][Number(lang==='en')].split('|'),key=topic+'_'+lang
   const i=((s.cursor[key]??-1)+1)%pool.length
   s.cursor[key]=i
   const names=talk184.names[lang].filter(name=>!comments.some(c=>c.name===name))
   comments.push({name:names[(p.id*7+i)%names.length],msg:pool[i].replace(/\{(\w+)\}/g,(_,key)=>v[key]),neg:bad,lang})
  }
  Object.assign(p,{club,colour:kits[cupCountry(id)][id%100],comments,loyalty215:k})
  s.log.unshift({id,k,date:stamp(),detail,lines:comments.map(c=>c.msg)})
  s.log.length=Math.min(36,s.log.length)
 }
 function honor(id=cupId()){
  const r=record(id)
  if(r.legend||r.scar||yearNo()<4||!stats(id).legend)return
  r.legend=true
  fan(id,'legend',stats(id).apps+' trận')
  article('Huyền thoại',cupName(id)+' vinh danh '+g.name,'Khán đài ghi nhận những năm tháng cống hiến của bạn.')
  lifeEvent('Huyền thoại • '+cupName(id))
  impact(3000,5,-5)
  if(id===cupId())opinion.mood(0,15)
 }
 function promise(){
  if(!pro()||g.retired||g.deal?.parent||g.deal?.yt)return
  const r=record(cupId())
  if(r.promise===yearNo())return
  r.promise=yearNo()
  fan(cupId(),'pledge','Ở lại qua kỳ hè kế tiếp')
 }
 function commit(){
  if(!canCommit())return
  promise()
  impact(100,0,-2);opinion.mood(0,3)
  render();open()
 }
 function canCommit(){
  return pro()&&!g.retired&&!g.deal?.parent&&!g.deal?.yt&&!L().live&&!finished()&&!star111.leaving()&&record(cupId()).promise!==yearNo()
 }
 function renew(){
  if(!pro()||g.deal?.parent||g.retired)return
  const r=record(cupId())
  if(r.renew===yearNo())return
  r.renew=yearNo();r.bonus=Math.min(40,r.bonus+4)
  fan(cupId(),'renew');opinion.mood(0,4)
  honor()
 }
 function stay(){
  if(!pro()||g.deal?.parent)return
  const r=record(cupId())
  if(r.promise===yearNo()-1&&r.promise>=0){
   r.promise=-1;r.bonus=Math.min(40,r.bonus+10);r.renew=yearNo()
   fan(cupId(),'kept');impact(450,2,-4);opinion.mood(0,10)
   honor()
  }else renew()
 }
 function transfer(old,kind){
  if(!pro()||!old?.country||old.id===cupId())return
  const from=old.id,to=cupId(),r=record(from)
  if(['loan','wloan','return','recall'].includes(kind)){
   r.promise=-1
   return
  }
  const broken=r.promise>=0&&r.promise===old.year,derby=rivals(from,to)
  r.promise=-1
  if(!r.legend&&stats(from).legend)r.legend=true
  const k=broken?'broken':derby?'rival':'exit'
  const hurt=(broken?35:0)+(derby?30:0)
  if(hurt){
   r.scar=Math.min(80,r.scar+hurt)
   impact(0,broken?-5:-2,broken?18:10)
   if(opinion.state()?.former===old.club)opinion.mood(1,-hurt)
  }
  fan(from,k,(broken&&derby?'Kình địch • ':'')+old.club+' → '+homeClub(),to)
  const dest=record(to),data=career198.data()
  dest.base=stats(to,data).apps
  if(kind!=='buy'&&data.seasons.some(s=>s.y<yearNo()&&s.rows.some(x=>x.id===to))){
   fan(to,dest.scar?'wary':'home')
   opinion.mood(0,dest.scar?-15:8)
  }
 }
 function former(name){
  if(!pro()||!name||name===homeClub())return false
  return Object.keys(g.loyalty215?.teams||{}).some(id=>cupName(+id)===name)||
   g.career198?.seasons.some(s=>s.rows.some(r=>cupName(r.id)===name))||
   (L().wi&&teams[L().wi.c][L().wi.t]===name)
 }
 function kickoff(a){
  const id=a.plan?.other
  if(!pro()||!id||!former(a.track.tn[1]))return
  const boo=g.loyalty215?.teams[id]?.scar>0,team=cupName(id)
  const line=boo?'CĐV '+team+' la ó khi nghe tên '+g.name+'.':'Khán đài '+team+' vỗ tay chào người cũ '+g.name+'.'
  const en=boo?team+' fans whistle as the name of '+g.name+' is read out.':team+' fans applaud the returning '+g.name+'.'
  a.events.push(line)
  a.track.cm.push([0,a.track.cl==='en'?en:line])
 }
 function match(id){
  if(!pro()||g.retired)return
  honor()
  const s=state()
  if(s.seen===g.day||!former(cupName(id)))return
  s.seen=g.day
  const r=record(id),cur=g.celeb181?.cur
  const list=cur?.k==='d'+g.day?cur.l:[]
  const k=list.some(x=>x[1]===5)?'taunt':list.some(x=>x[1]===6)?'respect':r.scar?'hostile':'reunion'
  if(k==='taunt')r.scar=Math.min(80,r.scar+15)
  if(k==='respect'){
   r.scar=Math.max(0,r.scar-5)
   r.bonus=Math.min(40,r.bonus+2)
  }
  fan(id,k,'Gặp '+homeClub())
  if(k==='hostile'||k==='reunion')g.m=clamp(g.m+(r.scar?-3:2))
 }
 function forgive(){
  if(!pro()||g.retired||L().live)return
  const {r,apps}=stats(cupId())
  if(!r.scar||apps-r.base<5)return
  r.scar=0;opinion.mood(0,12);impact(0,1,-6)
  article('Hàn gắn',g.name+' gửi lời xin lỗi tới CĐV '+homeClub(),'Tôi đã làm mọi người thất vọng. Cảm ơn vì đã cho tôi cơ hội sửa sai.')
  fan(cupId(),'forgive');honor();render();open()
 }
 function link(){
  if(!pro())return ''
  const {label,score}=stats(cupId())
  return choice('Tình cảm CLB',label+' • '+score+'/100 · Xem lời hứa và phản ứng của fan','loyalty215.open()')
 }
 function open(id=cupId()){
  if(!pro())return
  const data=career198.data(),s=state(),current=id===cupId()&&!g.retired
  if(!data.clubs.some(c=>c.id===id)&&id!==cupId())return
  const {apps,years,titles,score,label,legend,r}=stats(id,data)
  const log=s.log.filter(e=>e.id===id),left=Math.max(0,5-apps+r.base)
  const buttons=data.clubs.map(c=>'<button class="'+(c.id===id?'current':'')+'" onclick="loyalty215.open('+c.id+')">'+esc(cupName(c.id))+'</button>').join('')
  modal('Tình cảm CLB',`<div class=nav180>${buttons}</div>
   <div class=box><div class=row>${emblem(cupCountry(id),id%100)}<b>${esc(cupName(id))}</b><span class="${r.scar?'warm':'mint'}">${label}</span></div>
   ${metric('Gắn bó',score)}<p>${years} mùa ra sân · ${apps} trận · ${titles} cúp</p>
   <small>Trung thành ${change(r.bonus)} · Rạn nứt ${r.scar?'-'+r.scar:0}</small></div>
   <p>${legend?'🏆 Đã được vinh danh huyền thoại': 'Huyền thoại • 5 mùa có ra sân, 120 trận, 80 điểm và không còn rạn nứt.'}</p>
   <details><summary>Cách tính điểm</summary><p>Mỗi mùa có ra sân +6, mỗi 4 trận +1, mỗi danh hiệu +4. Tiếp tục gắn bó +4, giữ lời +10. Điểm thưởng tối đa 40. Sang kình địch −30, thất hứa −35. Cho mượn và gọi về không bị phạt.</p></details>
   ${current&&r.promise===yearNo()?'<p class=mint>Đã hứa ở lại qua kỳ hè kế tiếp.</p>':''}
   ${current&&canCommit()?choice('Hứa ở lại qua kỳ hè tới','Ra đi trước khi kỳ hè kết thúc sẽ khiến fan thất vọng.','loyalty215.commit()'):''}
   ${current&&r.scar?choice('Xin lỗi người hâm mộ',left?'Cần ra sân thêm '+left+' trận kể từ khi trở về':'Hàn gắn quan hệ và xóa điểm rạn nứt','loyalty215.forgive()',!!left||!!L().live):''}
   <p class=tag>TIẾNG NÓI KHÁN ĐÀI</p>${log.map(e=>'<div class=log><small>'+esc(e.date)+' · '+events[e.k]+'</small><p>'+esc(e.detail)+'</p>'+e.lines.map(line=>'<p>“'+esc(line)+'”</p>').join('')+'</div>').join('')||'<p>Chưa có phản ứng nào được ghi lại.</p>'}`)
 }
 function validate(p){
  const s=p.loyalty215
  if(s===undefined)return
  const int=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max
  if(!s||!s.teams||typeof s.teams!=='object'||Array.isArray(s.teams)||!s.cursor||typeof s.cursor!=='object'||Array.isArray(s.cursor)||!Array.isArray(s.log)||s.log.length>36||s.seen!==undefined&&!int(s.seen,1,p.day))throw Error()
  for(const [id,r] of Object.entries(s.teams))if(!allClubs.includes(+id)||!r||!int(r.bonus,0,40)||!int(r.scar,0,80)||typeof r.legend!=='boolean'||!int(r.promise,-1,100)||!int(r.renew,-1,100)||!int(r.base,0,10000))throw Error()
  for(const [key,i] of Object.entries(s.cursor))if(!/^[a-z]+_(en|vi)$/.test(key)||!Object.hasOwn(T,key.split('_')[0])||!int(i,0,7))throw Error()
  if(!s.log.every(e=>e&&allClubs.includes(e.id)&&Object.hasOwn(T,e.k)&&typeof e.date==='string'&&typeof e.detail==='string'&&Array.isArray(e.lines)&&e.lines.length===3&&e.lines.every(x=>typeof x==='string')))throw Error()
 }
 return {sync,kickoff,stats,rivals,former,match,transfer,promise,commit,stay,renew,forgive,link,open,validate}
})()
