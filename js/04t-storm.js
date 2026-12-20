// V0.20.2 • Khủng hoảng truyền thông, kình địch khịa công khai, bảng xu hướng tuần. Chữ trong storm202text (04s-storm-text.js).
// - Khủng hoảng: controversy() mở một khủng hoảng khi tranh cãi từ 50 trở lên. Mỗi sáng không xử lý, khủng hoảng lên một cấp
//   (bắt đầu → lan rộng → đỉnh điểm), sau 4 ngày thì kết thúc. Người chơi chọn xin lỗi, im lặng, phản bác (đánh cược) hoặc nhờ CLB.
//   Trả lời câu hỏi "Xử lý tranh cãi" ở phòng họp báo cũng tính là đã xử lý. Tranh cãi tụt dưới 30 thì khủng hoảng tự hạ nhiệt.
// - Kình địch (rival160) có thể đăng bài khịa sau trận giải của bạn: trận tệ, trận rất hay hoặc trận gặp nhau. Bạn đáp trả, phớt lờ hoặc khen lại.
// - Bảng xu hướng tuần: mỗi 7 ngày xếp hạng chủ đề từ các bài mạng xã hội trong tuần và tin đồn, kèm mũi tên lên xuống so với tuần trước.
// Lưu ở g.storm202: {cr, cl, past, jd, wk, b, pv}.
const storm202=(()=>{
 const T=storm202text,HOME=0,RIVAL=2,NEUTRAL=4
 const letters=s=>String(s).replace(/[^\p{L}\p{N}]/gu,'')
 const last=s=>String(s).trim().split(/\s+/).slice(-1)[0]
 const pickOf=list=>list[Math.floor(Math.random()*list.length)]
 const fill=(s,v)=>s.replace(/\{(\w+)\}/g,(m,k)=>v[k]==null||v[k]===''?m:String(v[k]))
 const ok=s=>!/\{\w+\}/.test(s)
 const lang=()=>opinion.clubLang()
 const scale=n=>(pro()?1:.08)*n
 function state(){return g.storm202??={cr:null,cl:-99,past:[],jd:-99,wk:-1,b:[],pv:{}}}
 function vars(extra={}){return {p:g.name,s:letters(last(g.name)),no:String(g.no),club:homeClub(),city:g.city,...extra}}
 function pickFilled(list,v){const out=list.map(x=>[].concat(x).map(t=>fill(t,v))).filter(x=>x.every(ok));return out.length?pickOf(out):null}
 function news(i,l,pair,extra={}){
  if(!pair)return
  article(opinion.fill(press81.outlets[i][0],{city:g.city}),pair[0],pair[1])
  Object.assign(M().news[0],{outlet:i,lang:l,...extra})
 }
 const fanNamesEn=['Jamie R.','Sam K.','Chris D.','Alex P.','Jordan M.','Taylor B.']
 function crowd(list,l,n,seed){
  const pool=l==='en'?fanNamesEn:fanNames,used=new Set()
  return Array.from({length:n},(_,k)=>{
   const opts=list.filter(m=>!used.has(m)),msg=opts.length?pickOf(opts):pickOf(list);used.add(msg)
   return {name:pool[(seed+k*3)%pool.length],msg,neg:false,lang:l}
  })
 }

 // ---------- 1. Khủng hoảng truyền thông ----------
 function crisis(reason){
  if(g.retired||!M()||!L())return
  const s=state()
  if(s.cr||g.day-s.cl<7||M().heat<50)return
  const l=lang(),v=vars()
  const tag=fill(T.crisis.tags[l][0],v)
  s.cr={d0:g.day,lvl:1,plan:-1,reason:String(reason||'').slice(0,160),tag,l}
  news(l==='en'?9:6,l,pickFilled(T.crisis.news[l][1],{...v,tag,reason:s.cr.reason}),{c202:1})
  post(s.cr)
  note('🚨 Khủng hoảng truyền thông! Mở Bảng tin để chọn cách xử lý.')
 }
 // Bài lan truyền mang hashtag của cấp hiện tại.
 function post(c){
  const l=c.l,v=vars()
  c.tag=fill(T.crisis.tags[l][c.lvl-1],v)
  social(l==='en'?'Viral Football':'Bóng Đá Lan Truyền',c.tag+' '+(l==='en'?'— the debate around '+g.name+' keeps growing.':'— cuộc tranh luận quanh '+g.name+' chưa có hồi kết.'),-1)
  const p=M().feed[0]
  Object.assign(p,{c202:1,t184:1,tags:[c.tag],lang:l})
 }
 function escalate(c){
  c.lvl=Math.min(3,c.lvl+1)
  const v=vars({tag:'',reason:c.reason})
  post(c);v.tag=c.tag
  news(c.l==='en'?9:6,c.l,pickFilled(T.crisis.news[c.l][c.lvl],v),{c202:1})
  impact(-scale(c.lvl===3?2500:1200),c.lvl===3?-3:-2,c.lvl===3?8:6)
  if(opinion.state()){opinion.mood(HOME,-2);opinion.mood(NEUTRAL,-3)}
  if(c.lvl===3&&M().ad)note('Nhà tài trợ đang theo dõi khủng hoảng của bạn.')
 }
 function end(how){
  const s=state(),c=s.cr;if(!c)return
  const v=vars({tag:c.tag})
  news(c.l==='en'?(how==='rebut'||how==='backfire'?9:4):(how==='rebut'||how==='backfire'?6:1),c.l,pickFilled(T.crisis.end[c.l][how],v),{c202:2})
  s.past.unshift({d0:c.d0,end:g.day,how,lvl:c.lvl});s.past.length=Math.min(6,s.past.length)
  s.cr=null;s.cl=g.day
  M().questions=M().questions.filter(q=>q.type!=='crisis')
 }
 // Lựa chọn trong Phòng khủng hoảng.
 function respond(k){
  const s=state(),c=s.cr
  if(!c||c.plan>=0||g.retired||L()?.live||![0,1,2,3].includes(k))return
  const text=T.crisis.posts[c.l][k],o=opinion.state()
  if(text){social(g.name,text,k===2?0:1,'',true);Object.assign(M().feed[0],{t184:1,c202:1,tags:[c.tag]})}
  if(k===0){
   if(c.lvl>=3){impact(0,-1,-12);end('late')}
   else{impact(scale(800),1,-25);if(o){opinion.mood(HOME,3);opinion.mood(NEUTRAL,4)};end('apology')}
  }else if(k===1){c.plan=1;note('Bạn chọn im lặng. Khủng hoảng sẽ kết thúc sau ngày thứ 4.')}
  else if(k===2){
   if(Math.random()<.3+M().rep/200){impact(scale(3000),5,-30);if(o){opinion.mood(HOME,4);opinion.mood(NEUTRAL,5)};end('rebut')}
   else{impact(-scale(1500),-5,15);if(o){opinion.mood(NEUTRAL,-5);opinion.mood(RIVAL,-3)};end('backfire')}
  }else{impact(0,0,-15,-3);end('club')}
  render();open()
 }
 // Trả lời câu hỏi khủng hoảng ở phòng họp báo: chỉ khép khủng hoảng, hiệu ứng đã tính trong answer().
 function press(i){
  const c=state().cr;if(!c||c.plan>=0)return
  if(i===2)c.plan=1
  else end(c.lvl>=3?'late':'apology')
 }
 function tickCrisis(){
  const s=state(),c=s.cr
  if(!c){
   if(M().heat>=80&&g.day-s.cl>=7)crisis(lang()==='en'?'The noise around '+g.name+' has reached alarming levels.':'Tranh cãi quanh '+g.name+' đã lên tới mức báo động.')
   return
  }
  if(M().heat<30){end('calm');return}
  const age=g.day-c.d0
  if(age>=4){
   const calm=Math.random()<.45+M().rep/250
   calm?impact(0,1,-10):impact(-scale(1500),-3,10)
   end(calm?'quiet':'flare');return
  }
  if(c.plan<0&&age>=c.lvl&&c.lvl<3)escalate(c)
 }
 function open(){
  const s=state(),c=s.cr,B=T.crisis
  if(!c){
   modal('Khủng hoảng truyền thông','<p>Hiện không có khủng hoảng nào.</p>'+(s.past.length?'<p class=tag>ĐÃ QUA</p>'+s.past.map(x=>'<div class="log row"><span>Ngày '+(x.d0+1)+' • cấp '+x.lvl+'</span><small>'+({apology:'Xin lỗi',late:'Xin lỗi muộn',quiet:'Tự lắng xuống',flare:'Bùng lại',rebut:'Phản bác thành công',backfire:'Phản bác thất bại',club:'CLB lên tiếng',calm:'Hạ nhiệt'})[x.how]+'</small></div>').join(''):'')+back(0))
   return
  }
  const live=!g.retired&&!L()?.live
  modal('Khủng hoảng truyền thông',`<div class=brand><small>${B.label} • ${esc(c.tag)}</small><h1>Cấp ${c.lvl}/3</h1><small>${B.levels[c.lvl]} • ngày ${g.day-c.d0+1}/4 • tranh cãi ${M().heat}</small></div><p>${esc(c.reason)}</p>`+
   (c.plan===1?'<p>Bạn đã chọn im lặng. Khủng hoảng kết thúc sau ngày thứ 4: có thể tự lắng xuống, cũng có thể bùng lại.</p>':live?'<p class=tag>CÁCH XỬ LÝ</p>'+B.options.map(([a,b],k)=>choice(a,b,'storm202.respond('+k+')')).join('')+'<p><small>Mỗi sáng không xử lý, khủng hoảng lên một cấp.</small></p>':'')+back(0))
 }

 // ---------- 2. Kình địch khịa công khai ----------
 function match(a,rating,n){
  const r=g.rival160,s=state()
  if(!r||g.retired||!M()||!pro()||g.day-s.jd<5)return
  const meet=r.done===roundKey()
  const k=meet?'meet':rating<6?'bad':rating>=8.5?'good':''
  if(!k||Math.random()>(meet?.6:.5))return
  const l=r.c>=1&&r.c<=8?'en':'vi',rclub=teams[r.c]?.[r.t]||''
  const v=vars({s:last(g.name),rival:r.name,rclub,r:String(rating),line:a?.us!=null?homeClub()+' '+a.us+' – '+a.them:''})
  const text=pickFilled(T.jab[l][k],v);if(!text)return
  social(r.name,text[0],-1)
  const p=M().feed[0],tag='#'+letters(last(g.name))+'Vs'+letters(last(r.name))
  Object.assign(p,{j202:{k,l,j:-1,t:[]},t184:1,verified:true,lang:l,club:rclub,tags:[tag],views:p.likes*16,shares:Math.round(p.likes*.07),
   comments:crowd(T.jab.fans[l],l,3,p.id)})
  s.jd=g.day
  r.heat=Math.min(100,r.heat+8)
 }
 function html(p){
  const j=p.j202;if(!j)return ''
  const B=T.jab,live=!g.retired&&!L()?.live
  return '<p class=tag>'+B.title+'</p>'+j.t.map(([who,msg])=>'<div class=log style="margin-left:18px;border-left:2px solid #2a4060;padding-left:8px"><small class="'+(who==='me'?'mint':'warm')+'">↳ '+esc(who==='me'?g.name+' • Bạn':p.author+' • Kình địch')+'</small><div>'+esc(msg)+'</div></div>').join('')
   +(j.j>=0?'<p><small>'+B.done+'</small></p>':live?B.options.map(([a,b],k)=>choice(a,b,'storm202.answer('+p.id+','+k+')')).join(''):'')
 }
 function answer(id,k){
  const p=M().feed.find(x=>x.id===id),j=p?.j202,r=g.rival160
  if(!j||j.j>=0||g.retired||L()?.live||![0,1,2].includes(k))return
  const v=vars({rival:p.author}),reply=T.jab.reply[j.l][k],o=opinion.state()
  if(reply)j.t.push(['me',fill(reply,v)])
  if(k!==1||Math.random()<.5)j.t.push(['rival',pickOf(T.jab.counter[j.l][k])])
  j.j=k
  if(k===0){impact(scale(2000),0,8,0,2);if(r)r.heat=Math.min(100,r.heat+15);if(o){opinion.mood(HOME,2);opinion.mood(RIVAL,-2)}}
  if(k===1)impact(0,1,-1)
  if(k===2){impact(scale(600),2,-2);if(r)r.heat=Math.max(0,r.heat-10);if(o)opinion.mood(NEUTRAL,3)}
  note(['Bạn đáp trả '+p.author+'.','Bạn phớt lờ bài khịa của '+p.author+'.','Bạn khen lại '+p.author+'.'][k])
  render();comments(id)
 }

 // ---------- 3. Bảng xu hướng tuần ----------
 function kindOf(p){
  if(p.c202)return 'crisis'
  if(p.hurt203)return 'hurt'
  if(p.j202||p.rival160)return 'rival'
  if(p.art==='result')return p.arg201?'argue':'match'
  if(p.h201==='meme'||p.meme152)return 'meme'
  if(p.h201)return 'wave'
  if(p.war197)return 'war'
  if(p.mine)return 'mine'
  if(p.world152)return 'world'
  return ''
 }
 function board(from,to){
  const l=lang(),tags=T.week.tags[l],topics=new Map()
  const add=(tag,k,n,me)=>{if(!tag||!ok(tag))return;const t=topics.get(tag)||{t:tag,n:0,k,me};t.n+=n;topics.set(tag,t)}
  const r=g.rival160,world=new Map()
  for(const p of M().feed){
   if(!(p.day>=from&&p.day<to))continue
   const k=kindOf(p);if(!k)continue
   const score=p.likes+(p.comments?.length||0)*40+(p.shares||0)*3
   const n=Math.max(1,Math.round(score*.15))
   if(k==='world'){if(p.tags?.[0])world.set(p.tags[0],(world.get(p.tags[0])||0)+n);continue}
   const v=vars({rival:letters(last(r?.name||'')),tag:p.tags?.[0]||''})
   v.club=letters(homeClub())
   if(k==='crisis')add(p.tags?.[0],k,n,true)
   else if(k==='rival')add(p.tags?.[0]||fill(tags.rival,v),k,n,true)
   else add(fill(tags[k]||'#{s}',v),k,n,true)
  }
  for(const x of g.heat201?.rum||[]){
   if(!(x.day>=from&&x.day<to))continue
   add(fill(tags.rumor,vars({rival:letters(x.rival)})),'rumor',Math.round(M().fans*.04)+60,true)
  }
  // Chủ đề chung: quy mô quanh chủ đề lớn nhất của bạn, nên có tuần bạn đứng đầu, có tuần không.
  const top=Math.max(50,...[...topics.values()].filter(x=>x.me).map(x=>x.n))
  const leader=L()?letters(table()[0].name):''
  const fillers=T.week.filler[l].map(t=>fill(t,{leader})).filter(t=>ok(t)&&!topics.has(t))
  // Hai chủ đề thế giới lớn nhất (buzz152) cùng ngôn ngữ, quy đổi theo mạng của bạn nên không lấn át mãi.
  for(const t of (g.buzz152?.tags||[]).filter(t=>t.lang===l).sort((a,b)=>b.count-a.count).slice(0,2))world.set(t.tag,Math.max(world.get(t.tag)||0,t.count))
  for(const [tag,n] of [...world].sort((a,b)=>b[1]-a[1]).slice(0,2))add(tag,'world',Math.min(n,Math.round(top*(.6+Math.random()*1.2))),false)
  for(let i=0;i<4&&fillers.length;i++)add(fillers.splice(Math.floor(Math.random()*fillers.length),1)[0],'world',Math.round(top*(.35+Math.random()*1.05)),false)
  return [...topics.values()].sort((a,b)=>b.n-a.n).slice(0,6)
 }
 function tickWeek(){
  const s=state(),wk=Math.floor(g.day/7)
  if(s.wk<0){s.wk=wk;return}
  if(wk<=s.wk)return
  const list=board(wk*7-7,wk*7)
  s.wk=wk
  if(!list.length){s.b=[];return}
  s.b=list.map((x,i)=>({t:x.t.slice(0,60),n:Math.min(1e9,x.n),k:x.k,me:x.me,mv:s.pv[x.t]?s.pv[x.t]-(i+1):99}))
  s.pv=Object.fromEntries(s.b.map((x,i)=>[x.t,i+1]))
  const l=lang(),mine=s.b.findIndex(x=>x.me),B=T.week.news[l]
  const v=vars({first:s.b[0].t,size:String(s.b.length)})
  if(mine>=0)Object.assign(v,{tag:s.b[mine].t,rank:String(mine+1),n:feed82.compact(s.b[mine].n)})
  const pair=(mine===0?B.top:mine>0?B.in:B.out).map(t=>fill(t,v))
  if(mine>=0&&pair.every(ok))news(l==='en'?3:0,l,pair,{w202:1})
  if(mine===0)impact(scale(3000),1,0)
 }
 function strip(){
  const s=state(),c=s.cr
  let out=''
  if(c)out+='<button class="ticker" style="border-color:#ff9b74" onclick="storm202.open()"><b class=warm>'+T.crisis.label+'</b><span>'+esc(c.tag)+' • cấp '+c.lvl+'/3</span><small>'+(c.plan===1?'Im lặng':'Cần xử lý')+'</small></button>'
  if(s.b.length)out+='<p class=tag>'+T.week.title+'</p><div class=trends82>'+s.b.slice(0,3).map((x,i)=>'<button class="'+(x.me?'':'warm')+'" onclick="storm202.week()">#'+(i+1)+' '+esc(x.t)+'<small>'+feed82.compact(x.n)+' bài • '+T.week.kinds[x.k]+'</small></button>').join('')+'<button onclick="storm202.week()">Xem cả bảng<small>'+s.b.length+' chủ đề</small></button></div>'
  return out
 }
 function week(){
  const s=state(),arrow=mv=>mv===99?'<small class=mint>MỚI</small>':mv>0?'<small class=mint>▲'+mv+'</small>':mv<0?'<small class=warm>▼'+(-mv)+'</small>':'<small>＝</small>'
  modal('Xu hướng tuần',(s.b.length?s.b.map((x,i)=>'<div class="log row"><span><b>#'+(i+1)+'</b> '+esc(x.t)+(x.me?' <small class=mint>• bạn</small>':'')+'<br><small>'+T.week.kinds[x.k]+' • '+feed82.compact(x.n)+' bài</small></span>'+arrow(x.mv)+'</div>').join(''):'<p>'+T.week.empty+'</p>')+'<p><small>'+T.week.note+'</small></p>'+back(0))
 }

 function tick(){
  if(!g||!M()||g.retired||!L())return
  try{tickCrisis()}catch{}
  try{tickWeek()}catch{}
 }
 function validate(p){
  const s=p.storm202;if(s===undefined)return
  const int=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi,str=(x,n)=>typeof x==='string'&&x.length<=n
  const hows=['apology','late','quiet','flare','rebut','backfire','club','calm'],kinds=Object.keys(T.week.kinds)
  const c=s?.cr
  if(!s||typeof s!=='object'||!Number.isInteger(s.cl)||s.cl>p.day||!Number.isInteger(s.jd)||s.jd>p.day||!Number.isInteger(s.wk)||s.wk<-1
   ||c!==null&&(!c||typeof c!=='object'||!int(c.d0,0,p.day)||!int(c.lvl,1,3)||!int(c.plan,-1,1)||!str(c.reason,160)||!str(c.tag,80)||!['vi','en'].includes(c.l))
   ||!Array.isArray(s.past)||s.past.length>6||!s.past.every(x=>x&&int(x.d0,0,p.day)&&int(x.end,x.d0,p.day)&&hows.includes(x.how)&&int(x.lvl,1,3))
   ||!Array.isArray(s.b)||s.b.length>6||!s.b.every(x=>x&&str(x.t,60)&&int(x.n,0,1e9)&&kinds.includes(x.k)&&typeof x.me==='boolean'&&Number.isInteger(x.mv))
   ||!s.pv||typeof s.pv!=='object'||Array.isArray(s.pv)||Object.keys(s.pv).length>6||!Object.values(s.pv).every(n=>int(n,1,6)))throw Error()
 }
 return {state,crisis,respond,press,open,match,html,answer,board,strip,week,tick,validate}
})()
