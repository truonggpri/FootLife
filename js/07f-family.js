// V0.20.8 • Gia đình theo thời gian: cột mốc của bố mẹ, anh chị em, con và vợ.
// Phần hội thoại chạy qua npc206: family208.candidates() được gộp vào npc206.candidates() (trọng số 0 = theo lịch,
// riêng kidMatch là ngẫu nhiên). Khi mạch mở, npc206.open gọi family208.opened() để đánh dấu và đổi đời sống NPC.
// Hiệu ứng riêng (allow, until, heal, kid) đi qua family208.effect() từ npc206.apply.
// g.family208 = {done: {mã: năm hoặc 1}, allow: [[pid, £/tháng, đến tuổi | null]], trial: {pid, day} | null}
const family208=(()=>{
 const T=family208text
 const fresh=()=>({done:{},allow:[],trial:null})
 const state=()=>g.family208??=fresh()
 const dt=(d=g.day)=>new Date(Date.UTC(2027,6,11+d))
 const doy=(d=g.day)=>{const x=dt(d);return Math.floor((x-Date.UTC(x.getUTCFullYear(),0,0))/864e5)}
 const year=(d=g.day)=>dt(d).getUTCFullYear()
 const usable=p=>p&&!p.block
 const parents=()=>[person(0),person(1)].filter(p=>p&&(p.role==='Bố'||p.role==='Mẹ'))
 const sibs=()=>R().all.filter(p=>p.role==='Em gái'||p.role==='Anh trai')
 const kids=()=>R().all.filter(p=>p.role==='Con'&&Number.isFinite(p.born))
 const daysOld=p=>g.day-p.born
 const mother=k=>{const m=person(k.mother);return usable(m)&&!m.ex?m:null}
 const wedAge=p=>26+(p.id*7)%6
 const abroad=()=>!!pro()&&pro()!==9
 // Cơ hội đỗ đại học: 60%, động viên +10, đã gửi tiền học thêm +25, thi lại luôn đỗ.
 function admitted(p,retry){
  if(retry)return true
  const mem=npc206.state().mem.exam,chance=60+(mem==='cheer'?10:mem==='paid'?25:0)
  return (p.id*37+year()*11)%100<chance
 }
 // ---------- Mạch theo lịch ----------
 function candidates(){
  if(!R()||g.retired)return []
  const s=state(),d=s.done,y=year(),out=[],month=dt().getUTCMonth(),tomorrow=doy(g.day+1)
  for(const p of parents()){
   if(!usable(p))continue
   if(!d['r'+p.id]&&p.age>=(p.role==='Mẹ'?58:60))out.push(['retire',p,-1,0])
   if(p.ill&&p.age>=55&&p.health<70&&d['s'+p.id]!==y){
    const by=sibs().find(usable)||parents().find(q=>q!==p&&usable(q))
    if(by)out.push(['sick',by,p.id,0])
   }
  }
  for(const p of sibs()){
   if(!usable(p))continue
   const mem=npc206.state().mem
   if(p.role==='Em gái'&&(month===6||month===7)){
    if(p.age>=18&&p.age<=19&&!d['u'+p.id])out.push([admitted(p,false)?'uniYes':'uniNo',p,-1,0])
    else if(p.age>=19&&p.age<=20&&d['u'+p.id]&&!d['u2'+p.id]&&mem.uniNo==='retry')out.push(['uniYes',p,-1,0])
   }
   if(p.age>=22&&p.age<=23&&!d['g'+p.id])out.push(['grad',p,-1,0])
   if(p.age>=wedAge(p)&&p.age<=wedAge(p)+4&&!d['m'+p.id])out.push(['sibWed',p,-1,0])
  }
  if(abroad()&&!d['v'+cupId()]){
   const stay=g.day-daily205.since(),p=parents().find(usable)
   if(p&&stay>=30&&stay<=200)out.push(['visit',p,parents().find(q=>q!==p)?.id??-1,0])
  }
  for(const k of kids()){
   const m=mother(k)
   if(m&&daysOld(k)>=364&&!d['fw'+k.id])out.push(['firstWord',m,k.id,0])
   if(m&&k.age>=6&&k.age<=7&&!d['sc'+k.id])out.push(['school',m,k.id,0])
   if(doy(k.born)===tomorrow&&daysOld(k)>=300&&d['kb'+k.id]!==y){
    if(k.age>=5&&usable(k))out.push(['kidBday',k,k.id,0])
    else if(m)out.push(['babyBday',m,k.id,0])
   }
   if(k.academy&&k.age>=12&&k.age<=14&&!d['tr'+k.id]&&usable(k)&&pro())out.push(['trial',k,k.id,0])
   if(pro()&&k.age>=5&&k.age<=15&&k.city===here()&&usable(k)&&g.day-(d['km']??-999)>=60)out.push(['kidMatch',k,k.id,2])
  }
  const r=R(),p=partner()
  if(r.stage===3&&usable(p)&&Number.isFinite(r.wedDay)){
   const n=year(g.day+1)-year(r.wedDay)
   if(n>=1&&doy(r.wedDay)===tomorrow&&d.an!==y)out.push(['anniv',p,n,0])
  }
  return out
 }
 // Đánh dấu khi mạch mở, kèm thay đổi đời sống NPC.
 function opened(k,p,x){
  const d=state().done,y=year()
  if(k==='retire'){d['r'+p.id]=1;p.job='Đã nghỉ hưu';if(p.income)p.income=Math.max(1,Math.round(p.income*.6));lifeEvent(p.role+' nghỉ hưu')}
  if(k==='sick')d['s'+x]=y
  if(k==='uniYes'||k==='uniNo'){
   if(d['u'+p.id])d['u2'+p.id]=1;else d['u'+p.id]=1
   if(k==='uniYes'){p.job='Sinh viên';lifeEvent(p.name+' đỗ đại học')}
  }
  if(k==='grad'){d['g'+p.id]=1;lifeEvent(p.name+' tốt nghiệp')}
  if(k==='sibWed'){
   d['m'+p.id]=1
   const list=p.role==='Em gái'?T.spouses.m:T.spouses.f
   p.spouse=list[p.id%list.length];p.wed=g.day
   lifeEvent(p.name+' kết hôn với '+p.spouse)
  }
  if(k==='visit')d['v'+cupId()]=1
  if(k==='firstWord')d['fw'+x]=1
  if(k==='school')d['sc'+x]=1
  if(k==='kidBday'||k==='babyBday')d['kb'+x]=y
  if(k==='trial'){d['tr'+x]=1;state().trial={pid:x,day:g.day+7}}
  if(k==='kidMatch')d.km=g.day
  if(k==='anniv')d.an=y
 }
 // ---------- Hiệu ứng ----------
 function effect(e,p,t,price){
  const x=t.x>=0?person(t.x):null
  if(e.allow){
   const s=state()
   s.allow=s.allow.filter(a=>a[0]!==p.id)
   s.allow.push([p.id,price(e.allow),e.until??null])
   lifeEvent('Gửi '+pounds(price(e.allow))+' mỗi tháng cho '+p.name)
  }
  if(e.heal&&x){x.health=clamp(x.health+e.heal);if(x.health>=70)x.ill=false}
  if(e.kid&&x&&x.role==='Con')x.talent=Math.min(99,x.talent+e.kid)
 }
 const active=a=>{const p=person(a[0]);return p&&(a[2]==null||p.age<a[2])}
 function bill(){
  const s=g.family208
  if(!s)return 0
  s.allow=s.allow.filter(active)
  return s.allow.reduce((n,a)=>n+a[1],0)
 }
 function line(p){
  const a=g.family208?.allow.find(x=>x[0]===p.id&&active(x))
  return a?'<p>Bạn đang gửi '+pounds(a[1])+' mỗi tháng'+(a[2]!=null?' đến năm '+a[2]+' tuổi':'')+'.</p>'+choice('Ngừng gửi tiền hằng tháng','Gắn bó −4','family208.stop('+p.id+')'):''
 }
 function stop(id){
  const s=state(),p=person(id)
  if(!p||!s.allow.some(a=>a[0]===id))return
  s.allow=s.allow.filter(a=>a[0]!==id)
  bond(p,-4,-2);remember(p,'Ngừng nhận tiền hằng tháng');lifeEvent('Ngừng gửi tiền cho '+p.name)
  visit(id)
 }
 // ---------- Cột mốc không cần trả lời ----------
 function tick(){
  if(!R()||g.retired)return
  const s=state()
  // Bản cũ đã cưới nhưng chưa lưu ngày cưới: tính kỷ niệm từ hôm nay.
  if(R().stage===3&&!Number.isFinite(R().wedDay))R().wedDay=g.day
  // Kết quả thử việc học viện sau 7 ngày.
  if(s.trial&&g.day>=s.trial.day){
   const k=person(s.trial.pid)
   s.trial=null
   if(k&&k.role==='Con'){
    k.youth=k.talent>=58
    if(k.youth){say(k,'Bố ơi con đỗ rồi!!! Từ tuần sau con tập ở học viện '+homeClub()+' 🥳');lifeEvent(k.name+' vào học viện '+homeClub());happy(8);article('Gia đình',k.name+', con của '+g.name+', vào học viện '+homeClub(),'Cậu bé '+k.age+' tuổi vượt qua buổi thử việc. Năng khiếu được đánh giá '+k.talent+'/99.');impact(150,1,0)}
    else{say(k,'Con trượt rồi bố ạ 😢 Nhưng con sẽ tập tiếp.');lifeEvent(k.name+' trượt thử việc học viện')}
   }
  }
  for(const k of kids()){
   // Con trong học viện, đủ 17 tuổi và giỏi: ký hợp đồng chuyên nghiệp.
   if(k.youth&&k.age>=17&&!s.done['pro'+k.id]&&k.talent>=72){
    s.done['pro'+k.id]=1;k.job='Cầu thủ chuyên nghiệp'
    say(k,'Bố ơi con ký hợp đồng chuyên nghiệp rồi! Con sẽ đá hay như bố ⚽')
    lifeEvent(k.name+' ký hợp đồng chuyên nghiệp');happy(15)
    article('Gia đình','Con của '+g.name+' ký hợp đồng chuyên nghiệp',k.name+' bước lên đội một sau nhiều năm ở học viện.');impact(600,3,0)
   }
  }
  // Anh chị em có con sau hai năm cưới.
  for(const p of sibs()){
   if(p.spouse&&!p.baby&&Number.isFinite(p.wed)&&g.day-p.wed>=728){
    p.baby=T.nephews[p.id%T.nephews.length]
    say(p,(p.role==='Em gái'?'Em':'Anh')+' sinh em bé rồi! Bé tên ở nhà là '+p.baby+'. '+(p.role==='Em gái'?'Anh':'Em')+' lên chức rồi đấy 👶')
    lifeEvent(p.name+' sinh con • Bé '+p.baby);happy(6)
   }
  }
 }
 function validate(p){
  const s=p.family208
  if(s===undefined)return
  const n=p.people?.all?.length||0,int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b,obj=a=>a&&typeof a==='object'&&!Array.isArray(a)
  const fail=()=>{throw new Error('Gia đình không hợp lệ.')}
  if(!obj(s)||!obj(s.done)||!Array.isArray(s.allow)||s.allow.length>12)fail()
  if(!Object.entries(s.done).every(([k,v])=>k.length<=12&&int(v,0,1e6)))fail()
  if(!s.allow.every(a=>Array.isArray(a)&&a.length===3&&int(a[0],0,n-1)&&int(a[1],1,1e6)&&(a[2]===null||int(a[2],0,120))))fail()
  if(new Set(s.allow.map(a=>a[0])).size!==s.allow.length)fail()
  if(s.trial!==null&&(!obj(s.trial)||!int(s.trial.pid,0,n-1)||!int(s.trial.day,0,p.day+30)))fail()
 }
 return {candidates,opened,effect,bill,line,stop,tick,validate,state,admitted}
})()
