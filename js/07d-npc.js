// V0.20.6 • Tin nhắn đời thường của NPC: mạch hội thoại nhiều lượt theo lịch và theo hoàn cảnh.
// Khác inbox83 (phản ứng tức thì sau sự kiện lớn), npc206 chạy mỗi sáng trong morning():
//  • Theo lịch: Tết, sinh nhật bố mẹ (anh chị em nhắc), sinh nhật đồng đội (nhóm chat), Giáng sinh khi ở nước ngoài,
//    mùa thi đại học của em gái, lời chào của đồng đội khi mới đến CLB.
//  • Theo hoàn cảnh (ngẫu nhiên, có thời gian chờ): nhớ nhà, chuyện ở quê, đám cưới đồng đội cũ, người đại diện báo tin
//    thị trường (lấy ngân sách thật của finance204), chuyện phiếm nhóm chat, người yêu nhắn.
// Trả lời trong khung chat. Một số lựa chọn mở lượt tiếp theo. NPC nhớ câu trả lời (Tết, sinh nhật) cho năm sau.
// g.npc206 = {th: [{pid, k, st, v, day, lang, x}], cd: {mã: ngày}, mem: {mã: giá trị}, day}
const npc206=(()=>{
 const T=npc206text,MAX=4,EXPIRE=3
 const fresh=()=>({th:[],cd:{},mem:{},day:0})
 const state=()=>g.npc206??=fresh()
 const dt=(d=g.day)=>new Date(Date.UTC(2027,6,11+d))
 const doy=(d=g.day)=>{const x=dt(d);return Math.floor((x-Date.UTC(x.getUTCFullYear(),0,0))/864e5)}
 const year=(d=g.day)=>dt(d).getUTCFullYear()
 const bdayOf=p=>(p.id*137+59)%365+1
 const usable=p=>p&&!p.block
 const scale=()=>pro()?living[pro()]/1600:.25
 const price=n=>Math.max(1,Math.round(n*scale()))
 const abroad=()=>!!pro()&&pro()!==9
 // ---------- Ai nhắn ----------
 function parent(){const a=[person(1),person(0)].filter(usable);return a.find(p=>p.in206!==g.day)||a[0]}
 const sib=()=>R().all.find(p=>(p.role==='Em gái'||p.role==='Anh trai')&&usable(p))
 const sister=()=>R().all.find(p=>p.role==='Em gái'&&usable(p))
 function former(){
  return R().all.filter(p=>p.role==='team'&&(p.former||p.club!==homeClub())&&p.bond>=45&&usable(p)).sort((a,b)=>b.bond-a.bond)[0]
 }
 function mateFor(salt=0){
  const list=mates().filter(usable)
  return list.length?list[(g.day+salt)%list.length]:null
 }
 function langOf(p,who){
  if(['parent','remind','sister','partner','child'].includes(who))return 'vi'
  return p.lang83||(who==='former'?opinion.state()?.formerLang||'vi':opinion.clubLang())
 }
 // ---------- Lịch ----------
 function tetIn(){
  const y=year(),key=T.tet[y]
  if(!key)return -1
  const [m,d]=key.split('-').map(Number)
  return Math.round((Date.UTC(y,m-1,d)-dt().getTime())/864e5)
 }
 // Các mạch có thể mở hôm nay: [mã, người nhắn, x, trọng số] — trọng số 0 là ưu tiên theo lịch.
 function candidates(){
  const s=state(),cd=s.cd,y=year(),out=[],since=k=>g.day-(cd[k]??-9999)
  const fam=parent()
  const n=tetIn()
  if(fam&&n>=1&&n<=10&&cd.tet!==y)out.push(['tet',fam,n,0])
  const tomorrow=doy(g.day+1)
  for(const p of [person(0),person(1)].filter(Boolean)){
   if(bdayOf(p)!==tomorrow||cd['bday'+p.id]===y)continue
   const by=sib()||[person(0),person(1)].find(q=>q&&q!==p&&usable(q))
   if(by)out.push(['bday',by,p.id,0])
  }
  if(pro()){
   const today=doy(),born=mates().find(p=>bdayOf(p)===today),grp=mates().length>=2&&inbox83.groupContact()
   if(born&&grp&&usable(grp)&&since('mateBday')>=10)out.push(['mateBday',grp,born.id,0])
   const x=dt()
   if(abroad()&&x.getUTCMonth()===11&&x.getUTCDate()>=18&&x.getUTCDate()<=23&&cd.xmas!==y){const m=mateFor(3);if(m)out.push(['xmas',m,-1,0])}
   // V0.20.7: CLB đổi chủ, rút vốn hoặc mang nợ ở chu kỳ mới.
   const fin=W()?.finance204,me=cupId(),own=fin?.o?.[me],grp2=inbox83.groupContact()
   if(fin&&grp2&&usable(grp2)&&s.mem.fin!==fin.y){
    if(own&&own[2]===fin.y)out.push([own[3]===1?'austerity':'takeover',grp2,-1,0])
    else if(finance204.debt(me)>0)out.push(['debt',grp2,-1,0])
   }
   const here205=daily205.since()
   if(g.day-here205>=1&&g.day-here205<=4&&s.mem.welcome!==cupId()){const m=mates().filter(usable)[1];if(m)out.push(['welcome',m,-1,0])}
  }
  const sis=sister()
  if(sis&&sis.age>=17&&sis.age<=18&&dt().getUTCMonth()===5&&cd.exam!==y)out.push(['exam',sis,-1,0])
  // Theo hoàn cảnh.
  if(abroad()&&fam&&g.day-daily205.since()>=15&&g.day-daily205.since()<=90&&s.mem.homesick!==cupId())out.push(['homesick',fam,-1,3])
  if(fam&&since('hometown')>=25)out.push(['hometown',fam,-1,2])
  const old=g.age>=22&&former()
  if(old&&since('wedding')>=150)out.push(['wedding',old,-1,1])
  const agent=pro()&&g.agent&&inbox83.agentContact()
  if(agent&&usable(agent)&&since('market')>=30&&!finished()&&round()>=6){const b=buyer();if(b>=0)out.push(['market',agent,b,3])}
  const grp=pro()&&mates().length>=3&&inbox83.groupContact()
  if(grp&&usable(grp)&&since('banter')>=10)out.push(['banter',grp,mateFor(7)?.id??-1,2])
  if(usable(partner())&&since('partner')>=6)out.push(['partner',partner(),-1,2])
  out.push(...family208.candidates()) // V0.20.8
  return out.filter(([,p])=>p&&!s.th.some(t=>t.pid===p.id))
 }
 // CLB còn ít nhất 60% giá trị của bạn trong ngân sách, danh tiếng kém không quá 12. Ưu tiên đội cần vị trí của bạn (2 ưu tiên đầu).
 function buyer(){
  if(!W())return -1
  const me=cupId(),need=value()*.6,floor=prestige196.score(me)-12
  const rich=allClubs.filter(id=>id!==me&&prestige196.score(id)>=floor&&finance204.avail(id)>=need)
   .sort((a,b)=>prestige196.score(b)-prestige196.score(a)||a-b)
  const fit=rich.find(id=>teamNeeds(seasonData(cupCountry(id)).all[id%100].squad).slice(0,2).some(n=>n.pos===g.pos))
  return fit??rich[0]??-1
 }
 // Biến thể 0: CLB đang thiếu đúng vị trí của bạn. Biến thể 1: CLB giàu hỏi về hợp đồng.
 const needs=id=>teamNeeds(seasonData(cupCountry(id)).all[id%100].squad).slice(0,2).some(n=>n.pos===g.pos)
 // ---------- Lời nhắn ----------
 function vars(t,p){
  const who=T.threads[t.k].who,pr=who==='child'?{ta:'con',mi:'bố',toi:'bố',ban:'con',a:''}:who==='parent'||who==='remind'?inbox83.pron(p,p.role==='Bố'||p.role==='Mẹ'?'parent':'sib'):who==='sister'?inbox83.pron(p,'sib'):{ta:'mình',mi:'cậu',toi:'mình',ban:'cậu',a:''}
  const x=t.x>=0?person(t.x):null,v={...pr,nick:inbox83.nick(),name:p.name,club:homeClub(),town:here(),home:g.city,n:t.x,fine:pounds(price(400)),mate:x?.name||''}
  if(['takeover','austerity','debt'].includes(t.k)){v.mate=mates().filter(usable)[2]?.name||mates()[0]?.name||'';v.fine2=pounds(finance204.debt(cupId()))}
  if(t.k==='bday'||t.k==='sick')v.who=x?.role==='Mẹ'?'mẹ':'bố'
  if(x?.role==='Con'){v.kid=x.name;v.age=x.age+1}
  if(p.spouse)v.spouse=p.spouse
  if(t.k==='tet')v.n=Math.max(1,tetIn())
  if(t.k==='market'){v.buyer=cupName(t.x);v.budget=pounds(finance204.avail(t.x));v.pos=positions[g.pos].toLowerCase();v.posEn=T.posEn[g.pos];v.mate=''}
  return v
 }
 const fill=(s,v)=>inbox83.fill(s,v)
 function step(t){return T.threads[t.k].steps[t.st]}
 function line(t,p){
  const st=step(t),v=vars(t,p),mem=state().mem[t.k]
  const again=t.st===0&&st.again&&(mem==='no'||mem==='forgot'||(t.k==='uniYes'&&state().mem.uniNo==='retry'))
  const pool=again?st.again:t.lang==='en'&&st.en||st.vi
  return fill(pool[t.v%pool.length],v)
 }
 function open(k,p,x){
  const s=state(),st0=T.threads[k].steps[0],lang=langOf(p,T.threads[k].who)
  // Không lặp lại biến thể của lần trước.
  const n=st0.vi.length,prev=s.mem['v'+k]
  let v=Math.floor(Math.random()*n)
  if(n>1&&v===prev)v=(v+1)%n
  if(k==='market')v=needs(x)?0:1
  s.mem['v'+k]=v
  const t={pid:p.id,k,st:0,v,day:g.day,lang:lang==='en'&&st0.en?'en':'vi',x}
  s.th.push(t)
  s.cd[k]=['tet','xmas','exam'].includes(k)?year():g.day
  if(k==='bday')s.cd['bday'+x]=year()
  if(k==='welcome'||k==='homesick')s.mem[k]=cupId()
  if(k==='takeover'||k==='austerity'||k==='debt')s.mem.fin=W().finance204.y
  family208.opened(k,p,x) // V0.20.8
  say(p,line(t,p));p.in206=g.day
 }
 function tick(){
  if(!R()||g.retired||!L())return
  const s=state()
  if(s.day===g.day)return
  s.day=g.day
  // Hết hạn: mạch không trả lời sau 3 ngày. Tết và sinh nhật bị NPC nhớ.
  s.th=s.th.filter(t=>{
   if(g.day-t.day<=EXPIRE)return true
   if(t.k==='tet'&&t.st===0)s.mem.tet='no'
   if(t.k==='bday')s.mem.bday='forgot'
   return false
  })
  if(s.th.length>=MAX)return
  const list=candidates()
  const fixed=list.filter(c=>c[3]===0)
  if(fixed.length){const [k,p,x]=fixed[0];return open(k,p,x)}
  if(!list.length||Math.random()>=.4)return
  let r=Math.random()*list.reduce((a,c)=>a+c[3],0)
  for(const [k,p,x,w] of list){r-=w;if(r<0)return open(k,p,x)}
 }
 // ---------- Trả lời ----------
 const pending=id=>state().th.find(t=>t.pid===id)
 const waiting=()=>state().th.filter(t=>usable(person(t.pid))).length
 const mine=(t,o)=>t.lang==='en'&&o[1]?o[1]:o[0]
 const back=(t,o)=>t.lang==='en'&&o[3]?o[3]:o[2]
 function hint(e){
  const out=[]
  if(e.b)out.push((e.b>0?'Gắn bó':'Rạn nứt')+' '+change(e.b))
  if(e.tb)out.push((e.tb>0?'Người được nhắc vui ':'Người được nhắc buồn ')+change(e.tb))
  if(e.g)out.push('Cả đội '+change(e.g))
  if(e.a)out.push('Đại diện '+change(e.a))
  if(e.p)out.push('Áp lực '+change(e.p))
  if(e.m)out.push('Tinh thần '+change(e.m))
  if(e.coach)out.push('HLV '+change(e.coach))
  if(e.rep)out.push('Uy tín '+change(e.rep))
  if(e.cost)out.push('−'+pounds(price(e.cost)))
  if(e.allow)out.push(pounds(price(e.allow))+'/tháng'+(e.until?' đến '+e.until+' tuổi':''))
  if(e.heal)out.push('Sức khỏe +'+e.heal)
  if(e.kid)out.push('Năng khiếu của con +'+e.kid)
  return out.join(' • ')||'Trả lời ngắn'
 }
 function quick(p){
  const t=pending(p.id)
  if(!t||p.block)return ''
  const v=vars(t,p)
  return '<p class=tag>TRẢ LỜI</p>'+step(t).opts.map((o,k)=>choice(esc(fill(mine(t,o),v)),hint(o[4]),'npc206.answer('+p.id+','+k+')',!!o[4].cost&&price(o[4].cost)>g.wallet)).join('')
 }
 function apply(e,p,t){
  const who=T.threads[t.k].who
  if(who==='group'){for(const m of mates())bond(m,e.g||0,Math.ceil((e.g||0)/2));happy(e.j||0)}
  else bond(p,e.b||0,e.t||0,e.j||0)
  if(e.tb&&t.x>=0&&person(t.x))bond(person(t.x),e.tb,Math.round(e.tb/2))
  if(e.m)g.m=clamp(g.m+e.m)
  if(e.p)offPitch.shift(e.p)
  if(e.coach)g.c=clamp(g.c+e.coach)
  if(e.a&&g.offPitch?.trust&&Number.isFinite(g.offPitch.trust[g.agent]))g.offPitch.trust[g.agent]=clamp(g.offPitch.trust[g.agent]+e.a)
  if(e.rep||e.fans)impact(e.fans||0,e.rep||0)
  if(e.cost)ledger(T.threads[t.k].label||'Quà và tiền gửi',-price(e.cost))
  if(e.mem)state().mem[t.k]=e.mem
  family208.effect(e,p,t,price)
  if(who!=='group'&&(e.b||0)>=5)remember(p,'Trò chuyện thân tình qua tin nhắn')
  if(who!=='group'&&(e.b||0)<=-3)remember(p,'Trả lời hờ hững')
 }
 function answer(id,k){
  const p=person(id),t=pending(id),o=t&&step(t).opts[k]
  if(!p||!o||p.block||g.retired||busy()||o[4].cost&&price(o[4].cost)>g.wallet)return
  const v=vars(t,p),s=state()
  say(p,fill(mine(t,o),v),true)
  const reply=fill(back(t,o),v)
  if(T.threads[t.k].who==='group'){const m=mates().filter(usable)[(g.day+k)%Math.max(1,mates().length)];say(p,(m?m.name+': ':'')+reply)}
  else say(p,reply)
  apply(o[4],p,t)
  p.last=g.day
  if(o[5]!=null){t.st=o[5];t.day=g.day;t.v=0;say(p,line(t,p))}
  else s.th=s.th.filter(x=>x!==t)
  chatWith(id)
 }
 function validate(p){
  const s=p.npc206
  if(s===undefined)return
  const all=p.people?.all||[],int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b,obj=a=>a&&typeof a==='object'&&!Array.isArray(a)
  const fail=()=>{throw new Error('Tin nhắn đời thường không hợp lệ.')}
  if(!obj(s)||!Array.isArray(s.th)||s.th.length>MAX||!obj(s.cd)||!obj(s.mem)||!int(s.day,0,p.day))fail()
  for(const t of s.th){
   const def=T.threads[t?.k]
   if(!def||!int(t.pid,0,all.length-1)||!int(t.st,0,def.steps.length-1)||!int(t.v,0,20)||!int(t.day,0,p.day)||(t.lang!=='vi'&&t.lang!=='en')||!Number.isSafeInteger(t.x))fail()
  }
  if(new Set(s.th.map(t=>t.pid)).size!==s.th.length)fail()
  if(!Object.entries(s.cd).every(([k,v])=>k.length<=12&&Number.isSafeInteger(v)))fail()
  if(!Object.entries(s.mem).every(([k,v])=>k.length<=12&&(typeof v==='string'&&v.length<=12||Number.isSafeInteger(v))))fail()
 }
 return {tick,quick,answer,pending,waiting,validate,state,candidates,open,bdayOf,tetIn,buyer}
})()
