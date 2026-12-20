// V0.8.3 • Tin nhắn riêng phản ứng theo sự kiện: gia đình, người yêu, đồng đội, nhóm chat đội và người đại diện.
// Tin nhắn chỉ được gửi ở bước chốt sự kiện (opinion.publish, bài viral, đá xoáy, chấn thương).
// sync() chỉ đặt lại bộ đếm theo ngày và bỏ câu hỏi quá hạn, nên gọi render() nhiều lần vẫn giữ nguyên kết quả.
// Chữ nằm trong inbox83text (07a-messages-text.js).
const inbox83=(()=>{
 const T=inbox83text,DAY_CAP=6,EVENT_CAP=4,ASK_DAYS=3,ASKS=8
 const whos=['parent','sib','partner','buddy','mentor','rival','former','agent','group']
 const state=()=>g?.inbox83
 const fresh=()=>({day:g.day,today:0,asks:[],got:0,answered:0})
 const nick=()=>String(g.name).trim().split(/\s+/).slice(-2).join(' ')
 const cls=who=>who==='agent'?'agent':who==='parent'||who==='sib'||who==='partner'?'fam':'mate'
 const usable=p=>p&&!p.block

 function sync(){
  if(!R())return
  const s=g.inbox83??=fresh()
  if(s.day!==g.day){s.day=g.day;s.today=0}
  s.asks=s.asks.filter(a=>g.day-a.day<=ASK_DAYS&&R().all[a.pid])
 }
 // Xưng hô giữa người nhắn và bạn.
 function pron(p,who){
  const r=p.role
  if(who==='parent'){const ta=r==='Mẹ'?'mẹ':'bố';return {ta,mi:'con',toi:'con',ban:ta,a:' ạ'}}
  if(who==='sib')return r==='Anh trai'?{ta:'anh',mi:'em',toi:'em',ban:'anh',a:''}:{ta:'em',mi:'anh',toi:'anh',ban:'em',a:''}
  if(who==='partner')return {ta:'em',mi:'anh',toi:'anh',ban:'em',a:''}
  if(who==='agent')return p.female?{ta:'chị',mi:'em',toi:'em',ban:'chị',a:''}:{ta:'anh',mi:'em',toi:'em',ban:'anh',a:''}
  if(who==='mentor'||p.mentor)return {ta:'anh',mi:'em',toi:'em',ban:'anh',a:''}
  return {ta:'tôi',mi:'ông',toi:'tôi',ban:who==='group'?'anh em':'ông',a:''}
 }
 // {Ta} viết hoa chữ đầu của {ta}. Câu có biến rỗng bị loại khi chọn.
 function fill(text,v){
  return text.replace(/\{(\w+)\}/g,(m,k)=>{
   if(k in v)return String(v[k])
   const low=k[0].toLowerCase()+k.slice(1)
   if(low in v){const x=String(v[low]);return x.charAt(0).toUpperCase()+x.slice(1)}
   return m
  })
 }
 const complete=(text,v)=>!/\{\w+\}/.test(fill(text,v))&&!(text.match(/\{(\w+)\}/g)||[]).some(m=>{const k=m.slice(1,-1);return (v[k]??v[k[0].toLowerCase()+k.slice(1)])===''})
 function choose(pool,v,skip=new Set()){
  const ok=pool.filter(s=>complete(s,v)&&!skip.has(s))
  return ok.length?pick(ok):null
 }

 function agentContact(){
  if(!g.agent||!agents[g.agent])return null
  let p=R().all.find(x=>x.role==='Đại diện'&&x.agent===g.agent)
  if(!p){
   const female=g.agent===1
   p=npc(agents[g.agent][0],'Đại diện',female?34:46,'Người đại diện',female,50)
   p.agent=g.agent;p.lang83=g.agent===2?'en':'vi';p.look=female?1:4
  }
  return p
 }
 function groupContact(){
  if(mates().length<2)return null
  const club=homeClub()
  let p=R().all.find(x=>x.role==='Nhóm'&&x.club===club)
  if(!p){
   const lang=opinion.clubLang()
   p=npc(opinion.fill(T.group[lang],{club}),'Nhóm',0,'Nhóm chat',false,50)
   p.club=club;p.lang83=lang;p.look=0
  }
  return p
 }
 // Người nhắn cho từng vai. Đồng đội chỉ lấy ở CLB hiện tại, trừ vai đồng đội cũ.
 function contactFor(who,v){
  const all=R().all,team=mates().filter(usable),best=a=>a.sort((x,y)=>y.bond-x.bond)[0]
  if(who==='parent'){const both=[person(0),person(1)].filter(usable),fresh=both.filter(p=>p.in83!==g.day);return pick(fresh.length?fresh:both)}
  if(who==='sib')return all.find(p=>(p.role==='Em gái'||p.role==='Anh trai')&&usable(p))
  if(who==='partner')return usable(partner())?partner():null
  if(who==='buddy')return best(team.filter(p=>!p.rival&&!p.mentor&&p.bond>=40))
  if(who==='mentor')return best(team.filter(p=>p.mentor))
  if(who==='rival')return team.filter(p=>p.rival).sort((x,y)=>x.bond-y.bond)[0]
  if(who==='former')return v.old?best(all.filter(p=>p.role==='team'&&p.club===v.old&&p.bond>=30&&usable(p))):null
  if(who==='agent')return usable(agentContact())?agentContact():null
  if(who==='group')return usable(groupContact())?groupContact():null
 }
 function langOf(p,who){
  if(who==='parent'||who==='sib'||who==='partner')return 'vi'
  if(!p.lang83)p.lang83=who==='former'?opinion.state()?.formerLang||'vi':opinion.clubLang()
  return p.lang83
 }
 function ask(p,who,ev,lang){
  const s=state()
  s.asks=s.asks.filter(a=>a.pid!==p.id)
  s.asks.push({pid:p.id,who,cls:cls(who),ctx:T.ctx[ev],ev,lang,day:g.day})
  if(s.asks.length>ASKS)s.asks.shift()
 }
 function send(ev,who,base){
  const p=contactFor(who,base)
  if(!p||p.in83===g.day&&ev!=='trophy')return false
  const lang=langOf(p,who),bank=T.lines[ev]?.[who],pool=bank?.[lang]||bank?.vi
  if(!pool)return false
  const v={...base,...pron(p,who)}
  if(who==='group'){
   const voices=mates().filter(m=>!m.block).sort(()=>Math.random()-.5).slice(0,ev==='trophy'?3:2),said=new Set()
   if(!voices.length)return false
   for(const m of voices){const line=choose(pool,v,said);if(!line)break;said.add(line);say(p,m.name+': '+fill(line,v))}
   if(!said.size)return false
  }else{
   const line=choose(pool,v)
   if(!line)return false
   say(p,fill(line,v))
  }
  p.in83=g.day
  ask(p,who,ev,lang)
  return true
 }
 // Gọi ở bước chốt sự kiện. v là biến của bài báo (opinion.vars). Trả về số người đã nhắn.
 function event(ev,v={}){
  if(!R()||g.retired||!T.senders[ev])return 0
  sync()
  const s=state(),base={...opinion.vars(),...v,nick:nick()}
  let sent=0
  for(const [who,chance] of T.senders[ev]){
   if(sent>=EVENT_CAP||s.today>=DAY_CAP)break
   if(roll(chance)&&send(ev,who,base)){sent++;s.today++}
  }
  s.got+=sent
  return sent
 }
 const pending=id=>state()?.asks.find(a=>a.pid===id)
 function options(a){return T.replies[a.cls]?.[a.ctx]||[]}
 function text(a,o,p){
  const pair=a.lang==='en'&&o[1]||o[0],v={...opinion.vars(),nick:nick(),...pron(p,a.who)}
  return [fill(pair[0],v),fill(pair[1],v)]
 }
 // Lựa chọn trả lời nhanh trong khung chat (rỗng nếu không có tin chờ trả lời).
 function quick(p){
  const a=pending(p.id)
  if(!a||p.block)return ''
  return '<p class=tag>TRẢ LỜI NHANH</p>'+options(a).map((o,k)=>choice(esc(text(a,o,p)[0]),hint(o[2]),'inbox83.answer('+p.id+','+k+')')).join('')
 }
 function hint(e){
  const out=[]
  if(e.b)out.push((e.b>0?'Gắn bó':'Rạn nứt')+' '+change(e.b))
  if(e.a)out.push('Đại diện '+change(e.a))
  if(e.p)out.push('Áp lực '+change(e.p))
  if(e.c)out.push('Tự tin '+change(e.c))
  if(e.h)out.push('CĐV nhà '+change(e.h))
  return out.join(' • ')||'Trả lời ngắn'
 }
 function apply(e,p,a){
  if(a.who==='group'){
   for(const m of mates())bond(m,Math.round((e.b||0)/2),Math.round((e.t||0)/2))
   happy(e.j||0)
  }else bond(p,e.b||0,e.t||0,e.j||0)
  if(e.p||e.c)offPitch.shift(e.p||0,e.c||0)
  if(e.a&&g.offPitch?.trust&&Number.isFinite(g.offPitch.trust[g.agent]))g.offPitch.trust[g.agent]=clamp(g.offPitch.trust[g.agent]+e.a)
  if(e.h&&opinion.state())opinion.mood(0,e.h)
 }
 function answer(id,k){
  const p=person(id),a=pending(id),o=a&&options(a)[k]
  if(!p||!o||p.block||g.retired||busy())return
  const [mine,back]=text(a,o,p)
  say(p,mine,true)
  if(a.who==='group'){const m=pick(mates().filter(x=>!x.block));if(m)say(p,m.name+': '+back)}
  else say(p,back)
  apply(o[2],p,a)
  if((o[2].b||0)<=-3&&a.who!=='group')remember(p,'Trả lời hờ hững sau tin nhắn hỏi thăm')
  else if((o[2].b||0)>=4&&a.who!=='group')remember(p,'Tâm sự qua tin nhắn')
  p.last=g.day
  const s=state();s.asks=s.asks.filter(x=>x!==a);s.answered++
  chatWith(id)
 }
 // Số người đang chờ bạn trả lời, dùng cho hộp thư.
 const waiting=()=>state()?.asks.filter(a=>usable(person(a.pid))).length||0
 function validate(p,version){
  const s=p.inbox83
  if(s===undefined&&(version<83||!p.people))return
  const int=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi,all=p.people?.all||[]
  if(!s||typeof s!=='object'||!int(s.day,0,p.day)||!int(s.today,0,100)||!Number.isSafeInteger(s.got)||s.got<0||!Number.isSafeInteger(s.answered)||s.answered<0
   ||!Array.isArray(s.asks)||s.asks.length>ASKS||!s.asks.every(a=>a&&int(a.pid,0,all.length-1)&&whos.includes(a.who)&&a.cls===cls(a.who)&&T.senders[a.ev]&&a.ctx===T.ctx[a.ev]&&(a.lang==='vi'||a.lang==='en')&&int(a.day,0,p.day))
   ||!all.every(x=>(x.in83===undefined||int(x.in83,0,p.day))&&(x.lang83===undefined||x.lang83==='vi'||x.lang83==='en')))throw Error()
 }
 return {sync,event,quick,answer,pending,waiting,validate,state,fill,pron,agentContact,groupContact,nick}
})()
