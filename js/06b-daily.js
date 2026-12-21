// V0.20.5 • Sinh hoạt hằng ngày và hộp thư đội bóng cho cầu thủ chuyên nghiệp.
// U17 giữ danh sách và hộp thư cũ (baseList, mail). Khi đã ký chuyên nghiệp:
//  • Sinh hoạt trả bằng ví £, món ăn theo quốc gia, có hồi phục, học ngoại ngữ, cà phê với đồng đội, gặp CĐV, livestream, gọi về nhà.
//  • Hộp thư đội bóng chọn một tin mỗi ngày theo ngữ cảnh (trước trận, trận lớn, dự bị, mệt, chấn thương, thắng/thua, mới đến).
//    Người gửi là HLV, đồng đội thật, bác sĩ, ban truyền thông... Ở nước ngoài tin viết tiếng Anh, kèm bản dịch khi ngoại ngữ còn kém.
// g.daily205 = {lang: {mã: 0–100}, meet: ngày gặp CĐV gần nhất, club, since: ngày đến CLB, last: tin hôm trước,
//               mail: {day, k, p: id người gửi hoặc -1} | null}
const daily205=(()=>{
 const T=daily205text,LIFE=40 // mã trong g.done cho sinh hoạt chuyên nghiệp (tập luyện dùng 0–7).
 const abroad=()=>!!pro()&&pro()!==9
 const scale=()=>living[pro()]/1600
 const fresh=()=>({lang:{en:20},meet:-99,club:cupId(),since:pro()?L().opening:-999,last:'',mail:null})
 const state=()=>g.daily205??=fresh()
 const code=()=>T.langs[pro()]||'en'
 const level=()=>state().lang[code()]||0
 const tier=n=>Math.min(4,Math.floor(n/25))
 const cost=n=>Math.max(1,Math.round(n*scale()))
 const rng=salt=>seeded((W()?.seed||7)+g.day*7919+salt)
 function sync(){
  const s=state()
  if(pro()&&s.club!==cupId()){s.club=cupId();s.since=g.day}
 }
 function mate(salt){
  const list=mates()
  return list.length?list[Math.floor(rng(salt)()*list.length)]:null
 }
 // ---------- Sinh hoạt ----------
 function gain(n){
  const s=state(),k=code(),old=s.lang[k]||0,v=Math.min(100,old+n)
  s.lang[k]=v
  if(tier(v)>tier(old)){
   const name=T.langNames[k]
   g.c=clamp(g.c+2)
   if(abroad())mates().forEach(p=>bond(p,2,1))
   lifeEvent(name[0].toUpperCase()+name.slice(1)+': '+T.langLevels[tier(v)].toLowerCase())
   note('Ngoại ngữ • '+T.langLevels[tier(v)])
  }
 }
 function list(){
  const s=state(),[meal,price]=T.meals[pro()]||T.meals[9],buddy=mate(11),lv=level(),far=abroad()||here()!==g.city
  const out=[
   {id:0,t:meal,h:1,e:25,m:5,v:price,sub:'Bữa ăn quen thuộc ở '+here()},
   {id:1,t:'Ngủ trưa',h:2,e:30,m:0,v:0},
   {id:2,t:'Trị liệu phục hồi',h:2,e:15,m:2,v:cost(120),sub:'Bể lạnh, massage • −20 tải tập luyện'},
   ...(buddy?[{id:3,t:'Cà phê với '+buddy.name,h:1,e:0,m:8,v:cost(10),sub:'Thân thiết hơn với đồng đội',p:buddy}]:[]),
   {id:4,t:'Học '+T.langNames[code()],h:1,e:-5,m:-2,v:cost(40),sub:T.langLevels[tier(lv)]+' • '+lv+'/100'+(abroad()?' • Dễ hòa nhập phòng thay đồ':' • Chuẩn bị xuất ngoại')},
   {id:5,t:'Gặp gỡ CĐV và ký tặng',h:1,e:-6,m:4,v:0,sub:'Mỗi tuần một lần • Thêm người theo dõi',lock:g.day-s.meet<7?'Đã gặp CĐV tuần này':''},
   {id:6,t:'Livestream chơi '+T.games[g.day%T.games.length],h:2,e:-5,m:15,v:0,sub:'Thêm người theo dõi'},
   ...(far&&R()?[{id:7,t:'Gọi video về nhà',h:1,e:0,m:10,v:0,sub:'Bố mẹ ở '+g.city}]:[])
  ]
  return out
 }
 function reason(a){
  return g.done.includes(LIFE+a.id)?'Đã làm hôm nay':a.lock||(g.h+a.h>22?'Quá 22 giờ':g.e+a.e<0?'Cần hồi sức':a.v>g.wallet?'Chưa đủ tiền':'')
 }
 function open(){
  sync()
  const lv=level()
  modal('Sinh hoạt hằng ngày','<p>'+g.h+':00 • '+g.e+' năng lượng • '+pounds(g.wallet)+(abroad()?' • '+T.langNames[code()]+' '+lv+'/100':'')+'</p>'+list().map(a=>{
   const why=reason(a)
   const parts=[a.h+' giờ',a.e?(a.e>0?'+':'')+a.e+' năng lượng':'',a.m?(a.m>0?'+':'')+a.m+' tinh thần':'',a.v?'−'+pounds(a.v):'',a.sub||'']
   return choice(esc(a.t),why||parts.filter(Boolean).join(' • '),'daily205.act('+a.id+')',!!why)
  }).join(''))
 }
 function act(id){
  const a=list().find(x=>x.id===id)
  if(!a||reason(a))return
  g.h+=a.h;g.e=clamp(g.e+a.e);g.m=clamp(g.m+a.m)
  if(a.v)ledger(a.t,-a.v)
  g.done.push(LIFE+id)
  let tail=''
  if(id===2){const h=medical();h.load=Math.max(0,fitLoad()-20);h.last=g.day;offPitch.shift(-6)}
  if(id===3){bond(a.p,3+(abroad()?tier(level()):2),2);tail=' • Thân thiết '+a.p.bond}
  if(id===4){gain(Math.max(2,6-Math.floor(level()/25)));tail=' • '+level()+'/100'}
  if(id===5){state().meet=g.day;impact(300+Math.round(M().fans*.002),1)}
  if(id===6){impact(150+Math.round(M().fans*.001),0);offPitch.shift(-4)}
  if(id===7){[person(0),person(1)].filter(Boolean).forEach(p=>bond(p,3,2));say(person(1),'Thấy con khỏe là cả nhà yên tâm rồi. Nhớ giữ ấm nhé.');offPitch.shift(-5)}
  note(a.t+tail);render()
 }
 // ---------- Hộp thư đội bóng ----------
 function lastResult(){
  const l=L(),r=l.rounds.at(-1)
  if(!r||r.missed||g.day-(l.opening+l.rounds.length*7)>2)return 0
  const m=r.games?.find(x=>x[0]===l.team||x[1]===l.team)
  if(!m||m[2]==null)return 0
  const d=(m[2]-m[3])*(m[0]===l.team?1:-1)
  return Math.sign(d)
 }
 function opponentScore(){
  if(nextNT())return 100
  const id=nextCup()?cupOther(nextCup().m):pro()*100+opponent(round())
  return prestige196.score(id)
 }
 function context(){
  const s=state(),pre=!finished()&&matchDay()-g.day<=2,res=lastResult()
  return {hurt:hurting(),pre,big:pre&&opponentScore()>=Math.min(78,prestige196.score(cupId())-3),bench:!hurting()&&round()>0&&!first(),
   tired:g.e<50||fitLoad()>45,lost:res<0,won:res>0,new:g.day-s.since<14,abroad:abroad(),any:true}
 }
 function today(){
  sync()
  const s=state()
  if(s.mail?.day===g.day)return s.mail
  const c=context(),rand=rng(29)
  let pool=T.mail.filter(m=>c[m.when]&&m.key!==s.last)
  if(c.hurt)pool=pool.filter(m=>!m.eff.k&&!m.eff.load&&m.key!=='padel')
  if(c.hurt&&pool.some(m=>m.when==='hurt'))pool=pool.filter(m=>m.when==='hurt')
  let roll=rand()*pool.reduce((a,m)=>a+m.w,0),pickM=pool[0]
  for(const m of pool){roll-=m.w;if(roll<0){pickM=m;break}}
  const who=pickM.who==='mate'?mate(41):pickM.who==='captain'?room213.skipper():null
  s.mail={day:g.day,k:pickM.key,p:who?who.id:-1}
  s.last=pickM.key
  return s.mail
 }
 const template=k=>T.mail.find(m=>m.key===k)
 function sender(m,p){
  const [vi,en]=T.staff[m.who],name=m.who==='coach'?manager(cupId()).name:p?.name||''
  return ((abroad()?en:vi)).replace('{name}',name)
 }
 function fill(text){
  return text.replaceAll('{rival}',finished()?'đối thủ':nextRival()).replaceAll('{club}',homeClub()).replaceAll('{town}',here()).replaceAll('{me}',g.name)
 }
 function effects(e){
  const parts=[]
  if(e.c)parts.push('+'+e.c+' niềm tin HLV')
  if(e.m)parts.push('+'+e.m+' tinh thần')
  if(e.e)parts.push((e.e>0?'+':'')+e.e+' năng lượng')
  if(e.k)parts.push('+'+e.k+' '+names[secondary()])
  if(e.bond)parts.push('Thân thiết hơn')
  if(e.fans)parts.push('Thêm người theo dõi')
  if(e.rep)parts.push('+'+e.rep+' uy tín')
  if(e.load<0)parts.push('Giảm tải tập luyện')
  if(e.lang)parts.push('Luyện '+T.langNames[code()])
  if(e.cost)parts.push('−'+pounds(cost(e.cost)))
  return parts.join(' • ')
 }
 function blocked(e){
  return g.h>=22||g.e+(e.e||0)<0||(e.cost&&cost(e.cost)>g.wallet)||(e.k&&hurting())
 }
 function mail(){
  const t=today(),m=template(t.k),p=t.p>=0?person(t.p):null,lv=level()
  const body=abroad()?'<p class=box>'+esc(fill(m.en))+'</p>'+(lv<50?'<small>🌐 Bản dịch • '+esc(fill(m.vi))+'</small>':''):'<p class=box>'+esc(fill(m.vi))+'</p>'
  modal('Tin nhắn • '+esc(sender(m,p)),body+(g.read?'<p>✓ '+esc(g.reply)+'</p>':
   choice(m.act,'1 giờ • '+effects(m.eff),'daily205.reply(true)',blocked(m.eff))+choice('Để dịp khác','Không tốn thời gian','daily205.reply(false)')))
 }
 function reply(y){
  const t=today(),m=template(t.k),e=m.eff,p=t.p>=0?person(t.p):null
  if(g.read||y&&blocked(e))return
  g.read=true;g.reply=y?m.act:'Để dịp khác'
  if(y){
   g.h++;g.c=clamp(g.c+(e.c||0));g.m=clamp(g.m+(e.m||0));g.e=clamp(g.e+(e.e||0))
   if(e.k)train(secondary(),e.k)
   if(e.load>0)exertion(e.load)
   if(e.load<0){const h=medical();h.load=Math.max(0,fitLoad()+e.load);h.last=g.day}
   if(p&&e.bond)bond(p,e.bond,Math.ceil(e.bond/2))
   if(e.fans||e.rep)impact(e.fans||0,e.rep||0)
   if(e.lang)gain(e.lang)
   if(e.cost)ledger(m.act,-cost(e.cost))
  }
  note(g.reply);render()
 }
 function validate(p){
  const s=p.daily205
  if(s===undefined)return
  const obj=a=>a&&typeof a==='object'&&!Array.isArray(a),int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b
  const fail=()=>{throw new Error('Sinh hoạt hằng ngày không hợp lệ.')}
  if(!obj(s)||!obj(s.lang)||!int(s.meet,-99,30000)||!Number.isSafeInteger(s.club)||!int(s.since,-999,30000)||typeof s.last!=='string'||s.last.length>12)fail()
  if(!Object.entries(s.lang).every(([k,v])=>k in T.langNames&&int(v,0,100)))fail()
  if(s.mail!==null&&(!obj(s.mail)||!int(s.mail.day,1,30000)||!template(s.mail.k)||!int(s.mail.p,-1,100000)))fail()
 }
 const since=()=>{sync();return state().since}
 return {open,act,list,mail,reply,today,level,validate,state,context,since}
})()
