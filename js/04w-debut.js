// Lễ ra mắt và họp báo. Chỉ lưu khóa câu hỏi và lựa chọn, không lưu HTML.
const debut=(()=>{
 const state=()=>M()?.debut
 const labels=['Điềm tĩnh','Tự tin','Thẳng thừng']
 const outlets=['Bên đường biên','Nhịp sân cỏ','Phòng tin 90′']
 function draw(topic){
  const bank=debutText[topic],cursor=M().debutCursor??={}
  const i=Number.isSafeInteger(cursor[topic])&&cursor[topic]>=0?(cursor[topic]+1)%bank.length:Math.floor(Math.random()*bank.length)
  cursor[topic]=i
  return [topic,i]
 }
 function begin(old=null,kind='start',fee=0){
  const rival=old&&old.country===pro()&&(old.city===here()||
   [['Real Madrid','Barcelona'],['Manchester United','Liverpool']].some(pair=>pair.includes(old.club)&&pair.includes(homeClub())))
  const special={loan:'loan',wloan:'loan',recall:'back',return:'back',buy:'buy',free:'free'}[kind]
  const topics=[kind==='buy'?'buy':kind==='return'||kind==='recall'?'back':'reason']
  if(rival)topics.push('rival')
  if(special&&!topics.includes(special))topics.push(special)
  else if(fee&&kind==='transfer')topics.push('fee')
  const n=M().debutCount||0
  M().questions=M().questions.filter(q=>q.type!=='intro')
  if(topics.length===1)topics.push(old&&n%2?'old':n%2?'coach':'shirt')
  if(topics.length===2){
   const extra=['goal','coach','shirt']
   if(old&&kind!=='buy')extra.push('old')
   const pool=extra.filter(t=>!topics.includes(t))
   topics.push(pool[n%pool.length])
  }
  M().debutCount=n+1
  M().debut={club:cupId(),day:g.day,old:old?.club||'',former:!!old?.country&&kind!=='buy',
   coach:manager(cupId()).name,fee,qs:topics.map(draw),answers:[],photo:false,
   post:M().feed.find(p=>p.author===homeClub()&&p.art==='kit')?.id,
   news:M().news.find(p=>p.club===homeClub()&&['Hồ sơ','Chính thức','Cho mượn'].includes(p.tag))?.id}
  M().unread[2]=true
 }
 const valid=()=>pro()&&!g.retired&&state()?.club===cupId()
 const pending=()=>valid()&&state().answers.length<3&&g.day-state().day<7&&!L().live
 function link(onlyPending=false){
  if(!valid())return ''
  if(pending())return choice(state().photo?'🎙 Tiếp tục họp báo':'📸 Lễ ra mắt • '+esc(homeClub()),
   (state().photo?state().answers.length+'/3 câu':'Chọn số áo • Chụp ảnh • Họp báo')+' · Còn '+(7-g.day+state().day)+' ngày','debut.open()')
  return !onlyPending&&state().photo?choice('Ảnh ra mắt • #'+esc(String(g.no)),'Xem ảnh cùng HLV và phát biểu','debut.open()'):''
 }
 function options(){
  const taken=new Set(shirtNums.map(n=>n===+g.no?25:n))
  return Array.from({length:99},(_,i)=>i+1).filter(n=>!taken.has(n)||n===+g.no)
 }
 function photo(no,snapshot){
  const d=snapshot||state(),kit=snapshot?.kit??paint[L().team],club=esc(snapshot?.club??homeClub())
  return `<figure style="margin:10px 0 16px;background:#102440;border-radius:16px;overflow:hidden;text-align:center;color:#fff">
  <svg viewBox="0 0 340 206" width="100%" role="img" aria-label="HLV và cầu thủ giơ áo số ${no}" style="display:block">
  <path fill="#183656" d="M0 0H340L0 206Z"/><path fill="#24516a" d="M340 206V55L80 206Z"/>
  <g fill="#e5faff" text-anchor="middle" font-weight="bold"><text x="170" y="23" font-size="15">${club}</text>
  ${[0,1,2,3].map(i=>[0,1,2,3,4].map(j=>`<text opacity=".25" x="${34+j*68}" y="${48+i*35}" font-size="9">◆ FL / TV</text>`).join('')).join('')}</g>
  <path fill="#091927" d="M18 206L27 135Q32 120 81 110L130 127L166 206Z"/>
  <path fill="#f3f6fa" d="M60 115L84 179L106 115Z"/><path fill="#2aa9a1" d="M74 120H92L86 130L90 156L83 174L76 155L81 130Z"/>
  <path fill="#d69569" d="M56 66Q55 42 84 43T111 66L108 96L94 114H73L59 98Z"/>
  <path fill="#a9b5c7" d="M55 85L51 58Q60 32 98 40L115 53L110 84L102 59Q82 68 62 61Z"/>
  <g stroke="#182433" stroke-width="2" fill="none"><rect x="60" y="73" width="21" height="12" rx="5"/><rect x="86" y="73" width="21" height="12" rx="5"/><path d="M81 77H86M74 98Q83 104 93 98"/></g>
  <circle cx="71" cy="79" r="2"/><circle cx="96" cy="79" r="2"/>
  <svg x="182" y="35" width="150" height="160" viewBox="0 0 120 125">${portrait(true,kit)}</svg>
  <path d="M142 119L111 125L88 155L116 169L127 156V206H213V156L224 169L252 155L229 125L198 119Q170 142 142 119Z" fill="${kit}" stroke="#f4fbff" stroke-width="2"/>
  <g fill="#f8fcff" stroke="#102440" stroke-width="3" paint-order="stroke" text-anchor="middle" font-weight="bold">
  <text x="170" y="149" font-size="12">${esc(g.name.slice(0,16))}</text><text x="170" y="193" font-size="47">${no}</text></g>
  <rect x="106" y="119" width="22" height="13" rx="6" fill="#d69569"/><rect x="212" y="119" width="22" height="13" rx="6" fill="#e29261"/>
  </svg><figcaption style="padding:10px;font-size:13px">HLV ${esc(d.coach)} · ${esc(g.name)}</figcaption></figure>`
 }
 function lines(d,i){
  const [key,j]=d.qs[i],vars={club:homeClub(),old:d.old,no:g.no,coach:d.coach,fee:pounds(d.fee)}
  return debutText[key][j].split('|').map(s=>s.replace(/\{(\w+)\}/g,(_,k)=>vars[k]))
 }
 function open(){
  if(!valid())return
  const d=state(),n=d.answers.length
  if(!d.photo){
   if(!pending())return
   modal('Lễ ra mắt',`<div id="debutPhoto">${photo(+g.no)}</div>
   <label>Số áo còn trống hoặc đã giữ cho bạn<select id="debutNo" onchange="debut.preview()">${options().map(x=>`<option ${x===+g.no?'selected':''} value="${x}">#${x}${x===+g.no?' · Đang giữ':''}</option>`).join('')}</select></label>
   <button class="cta" onclick="debut.shoot()">Giơ áo và chụp ảnh cùng HLV</button>`)
  }else if(!pending()){
   modal('Kỷ niệm ra mắt',photo(+g.no)+d.answers.map((a,i)=>'<div class="log"><small>'+esc(lines(d,i)[0])+'</small><p>“'+esc(lines(d,i)[a+1])+'”</p></div>').join('')+back(0))
  }else{
   const [q,...answers]=lines(d,n)
   modal('Họp báo ra mắt',`<p class="tag">${outlets[n]} · ${n+1} / 3</p><h3>${esc(q)}</h3>`+
    answers.map((s,i)=>choice(esc(s),labels[i],'debut.answer('+n+','+i+')')).join(''))
  }
 }
 function preview(){
  const no=+$('debutNo').value
  if(options().includes(no))$('debutPhoto').innerHTML=photo(no)
 }
 function shoot(){
  const d=state(),no=+$('debutNo')?.value
  if(!pending()||d.photo||!options().includes(no))return
  const old=+g.no
  g.no=String(no)
  d.photo=true
  const post=M().feed.find(p=>p.id===d.post),news=M().news.find(p=>p.id===d.news)
  const update=s=>s.replace(/(\b[Ss]ố )(\d+)/gu,(all,label,num)=>+num===old?label+g.no:all)
  if(post&&post.author===homeClub()){
   post.no=g.no
   post.text=update(post.text)
   for(const c of post.comments)c.msg=update(c.msg)
  }
  if(news){news.headline=update(news.headline);news.body=update(news.body)}
  note('Ra mắt '+homeClub()+' • Áo số '+g.no)
  render()
  modal('Ảnh chính thức',photo(no)+'<p class="mint">Đã lưu ảnh trong Thẻ cầu thủ.</p><button class="cta" onclick="debut.open()">Bắt đầu họp báo</button>')
 }
 function answer(n,i){
  const d=state()
  if(!pending()||!d.photo||n!==d.answers.length||![0,1,2].includes(i))return
  const [q,...answers]=lines(d,n),s=answers[i],tense=d.qs[n][0]==='rival'
  const [fans,rep,heat,coach,home,former]=[[60,2,-3,2,2,4],[150,1,2,1,5,0],[310,-2,tense?16:9,-3,tense?7:-2,tense?-14:-5]][i]
  const m=M(),seg=opinion.state().seg,prior=[m.rep,m.heat,seg[0][1],seg[1][1]]
  impact(fans,rep,heat,coach)
  opinion.answered(i)
  opinion.mood(0,home)
  if(d.former)opinion.mood(1,former)
  d.answers.push(i)
  m.answers.unshift(['Ra mắt • '+homeClub(),s])
  m.answers.length=Math.min(10,m.answers.length)
  article('Họp báo ra mắt',g.name+' trả lời '+outlets[n],q,s)
  if(i===2||n===2)social(outlets[n],'“'+s+'” — '+g.name+' tại lễ ra mắt '+homeClub(),i===2?-1:1)
  render()
  const delta=(v,k)=>change(v-prior[k])
  modal('Sau câu trả lời',`<p>“${esc(s)}”</p><div class="log">Uy tín ${delta(m.rep,0)} · Tranh cãi ${delta(m.heat,1)}<p>Fan nhà ${delta(seg[0][1],2)}${d.former?' · Fan cũ '+delta(seg[1][1],3):''}</p></div>
  <button class="cta" onclick="debut.open()">${n===2?'Xem lại buổi ra mắt':'Câu tiếp theo'}</button>`)
 }
 function validate(p){
  const d=p.media.debut
  if(d===undefined)return
  const cursor=p.media.debutCursor
  if(!cursor||typeof cursor!=='object'||Array.isArray(cursor)||!Object.entries(cursor).every(([key,i])=>
    Array.isArray(debutText[key])&&Number.isInteger(i)&&i>=0&&i<debutText[key].length))throw Error()
  if(!Number.isSafeInteger(p.media.debutCount)||p.media.debutCount<1||!Number.isInteger(d?.club)||
    typeof d.photo!=='boolean'||typeof d.former!=='boolean'||typeof d.old!=='string'||typeof d.coach!=='string'||!Number.isInteger(d.day)||!Number.isFinite(d.fee)||
   !Array.isArray(d.qs)||d.qs.length!==3||!d.qs.every(a=>Array.isArray(a)&&Array.isArray(debutText[a[0]])&&Number.isInteger(a[1])&&typeof debutText[a[0]][a[1]]==='string')||
   !Array.isArray(d.answers)||(!d.photo&&d.answers.length>0)||d.answers.length>3||!d.answers.every(i=>[0,1,2].includes(i)))throw Error()
 }
 return {begin,photo,link,open,preview,shoot,answer,validate}
})()
