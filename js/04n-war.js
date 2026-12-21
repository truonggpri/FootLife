// V0.19.7 • Tất cả phí lưu bằng bảng Anh. Euro chỉ dùng khi công bố giá.
const war197=(()=>{
 const euro=1.17
 const active=()=>g.war197?.y===yearNo()?g.war197:null
 const eligible=()=>pro()&&g.deal&&!g.deal.yt&&!g.deal.parent&&!g.retired&&!leagueDone()&&!star111.leaving()
 function state(){
  return active()||(g.war197={y:yearNo(),n:0,last:-1,quiet:-1,floor:null,clubs:[],liked:[],heat:{}})
 }
 function hot(){
  const games=matches71().filter(m=>m.rating!=null).slice(-3)
  const goals=m=>(g.pos===0?m.hits:0)+(m.gl||0)
  return value()>=6e7||games.length>0&&(goals(games.at(-1))>=3||
   games.reduce((n,m)=>n+goals(m)+(g.pos===0?m.ast||0:g.pos===1?m.hits:0),0)>=4)
 }
 function muted(){
  const s=active()
  return s&&(s.quiet>=round()||s.n&&round()-s.last<4)
 }
 function candidates(s,rng){
  const home=prestige196.score(cupId()),price=value(),list=[]
  for(const id of allClubs){
   const p=prestige196.score(id),country=cupCountry(id)
   if(p<=home||p<78||!youth141.abroadNow(country))continue
   const fit=fit192.level({country,id:id%100})
   list.push({id,rich:fundsFor(id)>=price/2,weight:p+fit*4+rng()*5-(s.clubs.includes(id)?10:0)})
  }
  list.sort((a,b)=>b.weight-a.weight)
  const rich=list.filter(x=>x.rich)
  // Khi giá vượt khả năng mọi đội, chỉ hội CĐV lên tiếng.
  return rich.length?rich.slice(0,home>=78?1:home>=62?2:3):list.slice(0,1)
 }
 function post(k,c,text,rng,tags=[],author=''){
  const league=cupCountry(c),club=cupName(c),lang=league===9?'vi':'en',mine=k==='loyal'
  const name=author||(mine?g.name:k==='fan'?(lang==='vi'?'Hội CĐV '+club:club+' Fans'):club)
  social(name,text,1,'',mine,'',rng)
  const p=M().feed[0]
  if(!mine)p.likes=Math.round((500+prestige196.score(c)*1200)*(.6+rng())*(k==='fan'?.4:1))
  Object.assign(p,{war197:{k,c,y:yearNo(),n:active()?.n||0},club,lang,tags,verified:!mine&&k!=='fan',
   views:p.likes*14,shares:Math.round(p.likes*.06)})
 }
 function reply(s,rng){
  const c=cupId(),vi=pro()===9
  if(g.c<45||L().request||g.ap?.y===s.y&&g.ap.x){
   s.floor=value()
   return vi?'Cửa vẫn mở với mức giá phù hợp.':'We will listen to the right offer.'
  }
  if(g.c>=70&&g.deal.years>=2){
   s.floor=-1
   return vi?'KHÔNG BÁN ❌':'NOT FOR SALE ❌'
  }
  const raw=value()*1.5*euro/1e6,step=raw>=100?10:raw>=10?5:1
  const millions=Math.max(1,Math.round(raw/step)*step)
  s.floor=Math.round(millions*1e6/euro)
  const firm=prestige196.score(c)>=90||rng()<.5
  return vi?(firm?'Dưới '+millions+' triệu euro thì đừng gọi 📵':'Chúng tôi chỉ xem xét từ '+millions+' triệu euro.'):
   (firm?"Don't call us under €"+millions+'m 📵':'Offers start at €'+millions+'m.')
 }
 function sync(){
  if(g.war197&&!active())delete g.war197
  if(batch||!eligible()||L().live||muted()||active()?.n>=3||active()?.skip===round()||!hot())return
  const s=state(),rng=seeded(W().seed+yearNo()*7919+round()*197+s.n)
  const list=candidates(s,rng)
  if(!list.length)return
  s.n++;s.last=round()
  const short=g.name.trim().split(/\s+/).at(-1),tags=[]
  for(const [i,{id,rich}] of list.entries()){
   const c=cupCountry(id),vi=c===9,club=cupName(id)
   const tag=buzz152.hashtag({k:'war',lang:vi?'vi':'en',c,heat:85,v:{p:g.name,t:club}})
   if(tag)tags.push(tag)
   if(!s.clubs.includes(id))s.clubs.push(id)
   const official=rich&&(i===0||i>1&&prestige196.score(id)>=90)
   const lines=official?(vi?['👀 Chúng tôi đang theo dõi '+short+'.','Một cái tên đáng chú ý 👀 '+short]:
    ['Keeping a close eye on '+short+' 👀',short+' has our attention. Watch this space 👀']):
    (vi?['Đưa '+short+' về '+club+' đi!','Số 10 đang chờ '+short+'!']:
    ['Bring '+short+' to '+club+'! 🔥','The number 10 is waiting for you, '+short+'!'])
   post(official?'want':'fan',id,lines[Math.floor(rng()*lines.length)],rng,tag?[tag]:[])
  }
  const message=reply(s,rng)
  post('reply',cupId(),g.name+' • '+message,rng,tags)
  article('Cuộc chiến chuyển nhượng',homeClub()+' lên tiếng về '+g.name,
   list.map(x=>(x.rich?'':'CĐV ')+cupName(x.id)).join(', ')+' đang nhắc tên '+g.name+'. '+homeClub()+' đáp lại “'+message+'”')
 }
 function skip(){if(pro())state().skip=round()}
 const current=p=>p?.war197&&eligible()&&active()&&p.war197.y===yearNo()&&p.war197.n===active().n
 const interest=p=>current(p)&&['fan','want'].includes(p.war197.k)&&active().quiet<active().last
 function like(p){
  const s=active()
  if(!p.liked||!interest(p)||s.liked.includes(p.id))return
  s.liked.push(p.id)
  const id=p.war197.c
  s.heat[id]=(s.heat[id]||0)+1
  impact(0,0,5,-3);opinion.mood(0,-6)
  article('Thả tim',g.name+' để mắt đến '+cupName(id)+'?', 'CĐV '+homeClub()+' không vui sau lượt thích của '+g.name+'. Niềm tin HLV giảm 3 điểm.')
 }
 const canReply=p=>current(p)&&!postLimit()&&p.war197.k==='reply'&&p.war197.c===cupId()&&active().quiet<active().last
 function button(p){
  if(canReply(p))return '<button class="tiny response" onclick="war197.loyal('+p.id+')">Cam kết ở lại qua kỳ hè tới • HLV +3 • Yên tiếng 6 vòng</button>'
  if(interest(p)&&!active().liked.includes(p.id))return '<small class="warm warHint">Thả tim sẽ làm nóng tin đồn • HLV −3</small>'
  return ''
 }
 function loyal(id){
  const p=M().feed.find(x=>x.id===id)
  if(!canReply(p))return
  const s=active()
  s.quiet=round()+6;s.heat={}
  impact(300,0,-5,3);opinion.mood(0,8)
  loyalty215.promise()
  post('loyal',cupId(),pro()===9?'Tôi ở lại. Trái tim tôi thuộc về '+homeClub()+' ❤️':'I’m staying. My heart belongs to '+homeClub()+' ❤️',seeded(W().seed+id))
  M().lastPost=g.day;M().posts++
  article('Cam kết tương lai',g.name+' cam kết ở lại '+homeClub(),'CĐV nhà hưởng ứng lời khẳng định của số '+g.no+'.')
  hub(0,'Đã cam kết ở lại • Niềm tin HLV +3')
 }
 function reject(a){
  const floor=active()?.floor
  if(!a||a.y!==yearNo()||a.s!==0||a.f||floor==null||floor!==-1&&a.fee>=floor)return false
  a.s=4
  article('CLB không bán',homeClub()+' từ chối '+teams[a.c][a.id],floor===-1?'CLB giữ lời tuyên bố không bán '+g.name+'.':'Đề nghị '+pounds(a.fee)+' thấp hơn giá sàn '+pounds(floor)+'.')
  return true
 }
 function report(a){
  if(batch)return
  const c=a.c*100+a.id
  post('report',c,(a.c===9?'Đã có đề nghị chính thức từ ':'Here we go? Official bid from ')+cupName(c)+' • '+g.name+' • '+pounds(a.fee),seeded(W().seed+g.day+c),[],a.c===9?'Phóng viên chuyển nhượng':'Transfer Desk')
 }
 function validate(p){
  const s=p.war197,y=Math.floor((p.league?.opening||0)/364)
  const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b
  const unique=(a,n)=>Array.isArray(a)&&a.length<=n&&new Set(a).size===a.length
  for(const post of p.media.feed){
   const w=post.war197
   if(w!==undefined&&(!w||!['want','fan','reply','loyal','report'].includes(w.k)||!allClubs.includes(w.c)||post.lang!==(cupCountry(w.c)===9?'vi':'en')||!int(w.y,0,y)||!int(w.n,w.k==='report'?0:1,3)))throw Error()
  }
  if(s===undefined)return
  if(!s||s.y!==y||!int(s.n,0,3)||!int(s.last,s.n?0:-1,s.n?38:-1)||!int(s.quiet,-1,44)||s.quiet!==-1&&s.quiet<6||
   s.skip!==undefined&&!int(s.skip,0,38)||!(s.n?s.floor===-1||int(s.floor,1,1e11):s.floor===null)||
   !unique(s.clubs,s.n*3)||!s.clubs.every(id=>allClubs.includes(id))||!unique(s.liked,s.n*3)||!s.liked.every(id=>int(id,1,p.media.id))||
   !s.heat||typeof s.heat!=='object'||Array.isArray(s.heat)||Object.entries(s.heat).some(([k,v])=>String(+k)!==k||!s.clubs.includes(+k)||!int(v,1,3)))throw Error()
 }
 return {sync,skip,muted,hot,like,button,loyal,reject,report,validate,heat:id=>active()?.heat[id]||0}
})()
