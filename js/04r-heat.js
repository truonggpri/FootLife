// V0.20.1 • Tin nóng theo đợt, tin đồn leo thang, khẩu chiến dưới bài và câu trả lời sau trận lên báo sáng. Chữ trong heat201text (04q-heat-text.js).
// - Sóng tin: sự kiện lớn (trận rất hay, rất tệ, danh hiệu, lùm xùm) có tin nhanh của báo lá cải ngay lập tức,
//   rồi bài phân tích và bài của trang CĐV vào hôm sau, meme vào ngày thứ hai. morning() gọi tick() để phát các đợt đến hạn.
// - Tin đồn: tòa soạn đưa tin "có thể", hai ngày sau "đang đàm phán", hai ngày sau nữa là xác nhận hoặc bị báo khác bác bỏ.
//   Đúng hay sai được quyết định khi tin xuất hiện, theo độ tin cậy của tòa soạn. Tin sai làm tòa soạn mất uy tín.
//   Người chơi có thể chọn tin hoặc không tin, và chặn tin đồn của một tòa soạn.
// - Khẩu chiến: bài kết quả có thể có một chuỗi tranh luận CĐV nhà và CĐV đối thủ. Người chơi vào bênh, cà khịa hoặc can.
// - Phỏng vấn sau trận có thêm lựa chọn đá xoáy đối thủ. Sáng hôm sau báo trích câu trả lời theo giọng khiêm tốn, tự tin hoặc đá xoáy.
// Lưu ở g.heat201: {n, q (hàng đợi), rum (tin đồn), cred (độ tin cậy theo tòa soạn), block, w (ngày có sóng gần nhất theo nhóm)}.
const heat201=(()=>{
 const T=heat201text,HOME=0,RIVAL=2,NEUTRAL=4
 const names={en:['Jamie R.','Sam K.','Chris D.','Alex P.','Jordan M.','Taylor B.','Robbie F.','Casey L.']}
 const outlets=()=>press81.outlets
 const flashFrom={vi:[0,6],en:[3,9]},analystFrom={vi:[1,8],en:[4,11]},rumorFrom={vi:[0,6,7],en:[3,9,10]}
 const warmFrom={vi:2,en:5},gossipFrom={vi:6,en:9}
 const baseCred=i=>({gossip:35,insider:70,column:55})[voice200.beat(i)]??({tabloid:40,analyst:60,warm:55})[outlets()[i]?.[2]]??50
 const pickOf=list=>list[Math.floor(Math.random()*list.length)]
 const fill=(s,v)=>s.replace(/\{(\w+)\}/g,(m,k)=>v[k]==null||v[k]===''?m:String(v[k]))
 const ok=s=>!/\{\w+\}/.test(s)
 const lang=()=>opinion.clubLang()
 function state(){
  const s=g.heat201??={n:0,q:[],rum:[],cred:[],block:[],w:{},u:[]}
  s.u??=[]
  while(s.cred.length<outlets().length)s.cred.push(baseCred(s.cred.length))
  return s
 }
 // Chọn mẫu chưa dùng gần đây và điền đủ biến. pairs: [[head,body],...].
 // Mẫu vừa dùng được nhớ theo 24 ký tự đầu (s.u, tối đa 30) để lần sau chọn mẫu khác.
 const mark=x=>(Array.isArray(x)?x[0]:x).slice(0,24)
 function choose(list,v){
  const s=state(),used=new Set(s.u)
  const usable=list.filter(x=>[].concat(x).every(t=>ok(fill(t,v))))
  const fresh=usable.filter(x=>!used.has(mark(x)))
  const raw=fresh.length?pickOf(fresh):usable.length?usable.reduce((a,b)=>s.u.indexOf(mark(a))<=s.u.indexOf(mark(b))?a:b):null
  if(!raw)return null
  s.u=s.u.filter(k=>k!==mark(raw)).concat(mark(raw)).slice(-30)
  return Array.isArray(raw)?raw.map(t=>fill(t,v)):fill(raw,v)
 }
 const outletName=(i,v)=>opinion.fill(outlets()[i][0],v)
 function vars(extra={}){
  return {p:g.name,no:String(g.no),club:homeClub(),city:g.city,...extra}
 }
 // Gói biến nhỏ để lưu vào hàng đợi (mỗi giá trị là chuỗi ngắn).
 // Đóng góp bằng 0 ("0 bàn thắng") bị bỏ để câu cần {feat} không được chọn.
 const pack=v=>Object.fromEntries(['p','no','club','city','rival','line','r','feat','q'].filter(k=>v[k]!=null&&v[k]!==''&&!(k==='feat'&&/^0 /.test(v[k]))).map(k=>[k,String(v[k]).slice(0,120)]))
 function news(i,l,head,body,extra={}){
  article(outlets()[i]?outletName(i,{city:g.city}):'Tin nhanh',head,body)
  Object.assign(M().news[0],{outlet:i,lang:l,...extra})
 }
 const freshOutlet=list=>{
  const last=M().news.slice(0,6).map(n=>n.outlet)
  return list.find(i=>!last.includes(i))??list[0]
 }
 function fanComments(list,neg,l,n=3,seed=0){
  const pool=l==='en'?names.en:fanNames,out=[],used=new Set()
  for(let k=0;k<n;k++){
   const bad=neg&&k===n-1
   const opts=list[bad?1:0].filter(m=>!used.has(m))
   const msg=opts.length?pickOf(opts):pickOf(list[bad?1:0]);used.add(msg)
   out.push({name:pool[(seed+k*3)%pool.length],msg,neg:bad,lang:l})
  }
  return out
 }

 // 1. Sóng tin. Gọi ở đầu opinion.publish, trước bài chính, nên tin nhanh của báo lá cải nằm dưới bài chính trong danh sách.
 function wave(event,v){
  const group=T.groups[event]
  if(!group||g.retired||!M()||!L())return
  const s=state()
  if(s.w[group]!=null&&g.day-s.w[group]<7)return
  s.w[group]=g.day
  const l=lang(),x=pack({...v,feat:l==='en'?v.featEn||v.feat:v.feat})
  const pair=choose(T.flash[l][group],x)
  if(pair)news(freshOutlet(flashFrom[l]),l,pair[0],pair[1],{h201:'flash'})
  s.q.push({d:g.day+1,k:'analysis',e:group,l,v:x},{d:g.day+1,k:'fans',e:group,l,v:x},{d:g.day+2,k:'meme',e:group,l,v:x})
  s.q=s.q.slice(-12)
 }
 function release(it){
  const {k,e,l,v}=it
  if(k==='analysis'){
   const pair=choose(T.analysis[l][e],v)
   if(pair)news(freshOutlet(analystFrom[l]),l,pair[0],pair[1],{h201:'analysis'})
  }else if(k==='fans'){
   const B=T.fans[l],text=choose(B[e],v);if(!text)return
   social(fill(pickOf(B.author),v),text,e==='good'?1:e==='bad'?-1:0)
   const p=M().feed[0]
   Object.assign(p,{h201:'fans',t184:1,lang:l,comments:fanComments([B.pos.map(c=>fill(c,v)),B.neg],true,l,3,p.id)})
  }else if(k==='meme'){
   const B=T.meme[l],text=choose(B[e],v);if(!text)return
   social(fill(pickOf(B.author),v),text,0)
   const p=M().feed[0]
   p.likes*=3
   Object.assign(p,{h201:'meme',t184:1,lang:l,comments:fanComments([B.comments.map(c=>fill(c,v)),[]],false,l,3,p.id)})
  }else if(k==='quote')printQuote(it)
  else if(k==='argPress'){
   const [h,b]=T.argue.press[l].map(x=>fill(x,v))
   if(ok(h)&&ok(b))news(gossipFrom[l],l,h,b,{h201:'argue'})
  }
 }

 // 2. Tin đồn leo thang.
 function rumor(rival){
  if(!rival||g.retired||!M()||!L())return false
  const s=state(),l=lang()
  if(s.rum.filter(r=>r.s<3).length>=2)return false
  const list=rumorFrom[l].filter(i=>!s.block.includes(i))
  if(!list.length)return false
  const o=pickOf(list),truth=Math.random()*100<s.cred[o]
  const r={id:++s.n,o,rival:String(rival).slice(0,80),s:0,t:truth,d:g.day+2,b:-1,l,day:g.day}
  s.rum.push(r);s.rum=s.rum.slice(-6)
  stage(r)
  return true
 }
 function rumorVars(r){return vars({rival:r.rival,outlet:outletName(r.o,{city:g.city})})}
 function stage(r){
  const v=rumorVars(r),B=T.rumor[r.l]
  if(r.s<2){
   if(state().block.includes(r.o))return
   const pair=choose(B[r.s],v)
   if(pair)news(r.o,r.l,pair[0],pair[1],{r201:r.id})
   return
  }
  const s=state()
  if(r.t){
   const pair=choose(B[2],v)
   if(pair)news(r.o,r.l,pair[0],pair[1],{r201:r.id})
   s.cred[r.o]=Math.min(95,s.cred[r.o]+8)
   impact(pro()?1200:60,1,4)
   note('Người đại diện xác nhận '+r.rival+' đã chính thức hỏi về bạn.')
  }else{
   const pair=choose(B.debunk,v),i=analystFrom[r.l][0]
   if(pair)news(i,r.l,pair[0],pair[1],{r201:r.id,h201:'debunk'})
   s.cred[r.o]=Math.max(5,s.cred[r.o]-15)
  }
  // Người chơi đã chọn tin hay không tin.
  if(r.b===1)r.t?impact(0,2,0):impact(0,-2,5)
  if(r.b===0&&!r.t)impact(0,3,-4)
  r.s=3
 }
 function advance(r){
  if(r.s>=3||r.d>g.day)return
  r.s=r.s===0?1:2
  r.d=g.day+2
  stage(r)
 }
 const credName=c=>c>=70?'Rất đáng tin':c>=50?'Khá tin cậy':c>=30?'Hay đồn đoán':'Chuyên tin vịt'
 // Thêm vào danh sách tòa soạn trong Dư luận.
 function credTag(i){
  if(![...rumorFrom.vi,...rumorFrom.en].includes(i))return ''
  const s=state()
  return ' • Tin đồn: '+credName(s.cred[i])+(s.block.includes(i)?' • đã chặn':'')
 }
 // Khối hiện dưới bài báo tin đồn.
 function story(p){
  if(!p.r201||!g.heat201)return ''
  const s=state(),r=s.rum.find(x=>x.id===p.r201);if(!r)return ''
  const v=rumorVars(r),B=T.rumor,o=outletName(r.o,{city:g.city}),blocked=s.block.includes(r.o)
  const status=r.s>=3?(r.t?'Tin đồn đã được xác nhận.':'Tin đồn đã bị bác bỏ.'):['Giai đoạn 1/3 • Mới là đồn đoán.','Giai đoạn 2/3 • Đang được cho là đàm phán.','Giai đoạn 3/3'][r.s]
  const mine=r.b===1?' Bạn đã chọn tin nguồn này.':r.b===0?' Bạn đã chọn không tin.':''
  const live=!g.retired&&!L()?.live
  return '<div class=box><p class=tag>TIN ĐỒN • '+esc(r.rival)+'</p><p>'+esc(status+mine)+'</p><small>'+esc(o)+' • độ tin cậy '+s.cred[r.o]+' • '+credName(s.cred[r.o])+'</small></div>'
   +(live&&r.s<3&&r.b<0?choice(B.believe[0],B.believe[1],'heat201.trust('+p.id+',1)')+choice(B.doubt[0],B.doubt[1],'heat201.trust('+p.id+',0)'):'')
   +(live?choice(esc(fill(B[blocked?'unblock':'block'][0],{outlet:o})),B[blocked?'unblock':'block'][1],'heat201.block('+p.id+')'):'')
 }
 function trust(newsId,yes){
  const p=M().news.find(n=>n.id===newsId),s=state(),r=s.rum.find(x=>x.id===p?.r201)
  if(!r||r.s>=3||r.b>=0||g.retired||L()?.live)return
  r.b=yes?1:0
  if(yes)impact(pro()?300:15,0,3)
  note(yes?'Bạn tin tin đồn về '+r.rival+'.':'Bạn chờ xác nhận chính thức về '+r.rival+'.')
  save();readStory(newsId)
 }
 function block(newsId){
  const p=M().news.find(n=>n.id===newsId),s=state(),r=s.rum.find(x=>x.id===p?.r201)
  if(!r||g.retired||L()?.live)return
  const k=s.block.indexOf(r.o)
  k>=0?s.block.splice(k,1):s.block.push(r.o)
  save();readStory(newsId)
 }

 // 3. Khẩu chiến dưới bài kết quả.
 function match({rival,line,won,lost,derby,rating,hits=0}){
  if(g.retired||!M()||!rival)return
  const p=M().feed.find(x=>x.art==='result'&&x.day===g.day&&!x.arg201)
  if(!p)return
  if(!(derby||rating>=8.5||rating<=5.5||Math.random()<.35))return
  const l=lang(),B=T.argue[l],k=won?'win':lost?'loss':'draw'
  const feat=l==='en'?hits+' '+['goal','assist','tackle','save'][g.pos]+(hits===1?'':'s'):hits+' '+['bàn thắng','kiến tạo','pha cản phá','pha cứu thua'][g.pos]
  const v=pack(vars({rival,line,feat}))
  const who=side=>{const n=B.names[side].map(x=>fill(x,v)).filter(ok);return pickOf(n)}
  const say=list=>choose(list,v)||list[0]
  const t=[['r',who('r'),say(B[k].r)],['h',who('h'),say(B[k].h)],['r',who('r'),say(B[k].r2)],['n',who('n'),say(B[k].n)]]
  p.arg201={k,l,t:t.map(x=>x.map(y=>String(y).slice(0,160))),j:-1,v}
 }
 function html(p){
  const a=p.arg201;if(!a)return ''
  const B=T.argue[a.l],colour={r:'warm',h:'mint',n:'',me:'mint'}
  const label={r:a.l==='en'?'Rival fan':'CĐV đối thủ',h:a.l==='en'?'Home fan':'CĐV nhà',n:a.l==='en'?'Neutral':'Trung lập',me:'Bạn'}
  const live=!g.retired&&!L()?.live
  return '<p class=tag>'+esc(B.title)+'</p>'+a.t.map(([side,name,msg],i)=>'<div class=log style="'+(i?'margin-left:18px;border-left:2px solid #2a4060;padding-left:8px':'')+'"><small class="'+colour[side]+'">'+(i?'↳ ':'')+esc(name)+' • '+label[side]+'</small><div>'+esc(msg)+'</div></div>').join('')
   +(a.j>=0?'<p><small>'+esc(B.joined)+'</small></p>':live?'<button class="tiny response" onclick="heat201.argue('+p.id+')">'+esc(B.join0)+'</button>':'')
 }
 function argue(id){
  const p=M().feed.find(x=>x.id===id),a=p?.arg201
  if(!a||a.j>=0||g.retired||L()?.live)return
  const B=T.argue[a.l]
  modal(esc(B.title),'<p class=box>'+esc(a.t[0][1]+': '+a.t[0][2])+'</p>'+B.join.map(([name,text,hint],k)=>choice(esc(name)+' • “'+esc(fill(text,a.v))+'”',hint,'heat201.join('+id+','+k+')')).join('')+back(0))
 }
 function join(id,k){
  const p=M().feed.find(x=>x.id===id),a=p?.arg201
  if(!a||a.j>=0||g.retired||L()?.live||![0,1,2].includes(k))return
  const B=T.argue[a.l],o=opinion.state()
  a.t.push(['me',g.name,fill(B.join[k][1],a.v)])
  const [side,yes,no]=B.after[k]
  a.t.push([side,pickOf(B.names[side].map(x=>fill(x,a.v)).filter(ok)),fill(k===1&&Math.random()<.5?no:yes,a.v)])
  a.j=k
  if(k===0){impact(pro()?500:25,0,3,0,1);if(o){opinion.mood(HOME,3);opinion.mood(RIVAL,-2)}}
  if(k===1){
   impact(pro()?900:45,-1,10,0,2);if(o){opinion.mood(HOME,2);opinion.mood(RIVAL,-6);opinion.mood(NEUTRAL,-1)}
   state().q.push({d:g.day+1,k:'argPress',e:'argue',l:a.l,v:a.v})
  }
  if(k===2){impact(0,2,-3);if(o){opinion.mood(NEUTRAL,3);opinion.mood(RIVAL,2)}}
  note(['Bạn đứng về phía CĐV nhà.','Bạn cà khịa CĐV '+a.v.rival+'.','Bạn kêu gọi hai bên bình tĩnh.'][k])
  render();comments(id)
 }

 // 4. Câu trả lời sau trận lên báo sáng hôm sau. tone: 0 khiêm tốn, 1 tự tin, 2 đá xoáy.
 const toneOf=i=>i<=1?0:i<=3?1:i===5?2:-1
 function quote(i,q,f){
  const tone=toneOf(i)
  if(tone<0||g.retired||!M()||!f)return
  const l=lang(),rival=opinion.rivalFrom(f.line,homeClub())
  const e=tone===2&&f.loss?'backfire':String(tone)
  state().q.push({d:g.day+1,k:'quote',e,l,v:pack(vars({q,rival,line:f.line,r:f.score}))})
 }
 function printQuote({e,l,v}){
  const pair=choose(T.quote[l][e],v)
  if(!pair)return
  const i=e==='0'?warmFrom[l]:e==='1'?analystFrom[l][0]:gossipFrom[l]
  news(i,l,pair[0],pair[1],{h201:'quote',quote:v.q||''})
  const o=opinion.state()
  if(e==='0'){impact(pro()?400:20,1,-1);if(o){opinion.mood(HOME,2);opinion.mood(NEUTRAL,2)}}
  if(e==='1'){impact(pro()?600:30,0,2);if(o){opinion.mood(HOME,2);opinion.mood(NEUTRAL,-1);opinion.mood(RIVAL,-1)}}
  if(e==='2'||e==='backfire'){
   e==='2'?impact(pro()?900:45,-1,6):impact(pro()?-300:-15,-2,10)
   if(o){opinion.mood(HOME,e==='2'?3:-2);opinion.mood(RIVAL,e==='2'?-6:-4);opinion.mood(NEUTRAL,e==='2'?-2:-3)}
   const text=choose(T.quote.rivalPost[l],v)
   if(text&&v.rival){
    social(fill(T.quote.rivalAuthor[l],v),text,-1)
    const B=T.argue[l],p=M().feed[0]
    Object.assign(p,{h201:'rivalPost',t184:1,lang:l,comments:[
     {name:pickOf(B.names.r.map(x=>fill(x,v))),msg:choose(B.loss.r2,v)||B.loss.r2[0],neg:true,lang:l},
     {name:pickOf(B.names.h.map(x=>fill(x,v))),msg:choose(B.win.h,v)||B.win.h[0],neg:false,lang:l},
     {name:pickOf(B.names.n),msg:choose(B.draw.n,v)||B.draw.n[0],neg:false,lang:l}]})
   }
  }
 }
 // Câu đá xoáy trong phỏng vấn sau trận.
 function jabLine(f){
  const rival=opinion.rivalFrom(f.line,homeClub())||'Đối thủ'
  return fill(T.jab.line[f.win?'win':f.loss?'loss':'draw'],{rival})
 }

 // Gọi mỗi sáng: phát các đợt tin đến hạn và đẩy tin đồn sang giai đoạn tiếp.
 function tick(){
  if(!g?.heat201||!M()||g.retired)return
  const s=state(),due=s.q.filter(x=>x.d<=g.day)
  s.q=s.q.filter(x=>x.d>g.day)
  for(const it of due)try{release(it)}catch{}
  for(const r of s.rum)try{advance(r)}catch{}
 }
 function validate(p){
  const s=p.heat201;if(s===undefined)return
  const int=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi,str=(x,n)=>typeof x==='string'&&x.length<=n
  const lang=x=>x==='vi'||x==='en',max=press81.outlets.length-1
  const vars=v=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.values(v).every(x=>str(x,120))
  if(!s||typeof s!=='object'||!Number.isSafeInteger(s.n)||s.n<0
   ||!Array.isArray(s.q)||s.q.length>12||!s.q.every(x=>x&&int(x.d,0,p.day+3)&&['analysis','fans','meme','quote','argPress'].includes(x.k)&&str(x.e,10)&&lang(x.l)&&vars(x.v))
   ||!Array.isArray(s.rum)||s.rum.length>6||!s.rum.every(r=>r&&int(r.id,1,s.n)&&int(r.o,0,max)&&str(r.rival,80)&&int(r.s,0,3)&&typeof r.t==='boolean'&&int(r.d,0,p.day+3)&&int(r.b,-1,1)&&lang(r.l)&&int(r.day,0,p.day))
   ||!Array.isArray(s.cred)||s.cred.length>max+1||!s.cred.every(c=>int(c,0,100))
   ||!Array.isArray(s.block)||s.block.length>max+1||!s.block.every(i=>int(i,0,max))
   ||!(s.u===undefined||Array.isArray(s.u)&&s.u.length<=30&&s.u.every(k=>str(k,24)))
   ||!s.w||typeof s.w!=='object'||Array.isArray(s.w)||!Object.entries(s.w).every(([k,d])=>['good','bad','drama'].includes(k)&&int(d,0,p.day)))throw Error()
 }
 return {state,wave,tick,rumor,story,trust,block,credTag,match,html,argue,join,quote,jabLine,validate,toneOf}
})()
