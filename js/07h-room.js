// Dùng liên hệ trong g.people và cùng đối thủ mà HLV dùng để xét đá chính.
const room213=(()=>{
 const state=()=>g?.room213
 const active=()=>pro()&&!g.retired&&state()?.club===cupId()&&state().season===L().opening
 const usable=p=>p&&!p.former&&!p.block&&p.role==='team'&&p.club===homeClub()
 const skipper=()=>mates().find(p=>!p.rival)||mates()[0]
 function opponent(){
  const id=selection().rival.id
  return mates().find(p=>p.playerId===id)
 }
 const pending=id=>active()&&state().asks.find(a=>a.id===id&&g.day-a.day<7&&usable(person(id)))
 function send(k,p,rating=0){
  if(!usable(p)||pending(p.id))return
  const s=state(),en=opinion.clubLang()==='en',pool=(en?roomEnglish:roomText)[k]
  const i=((s.cursor[k]??(W().seed%pool.length))+1)%pool.length
  s.cursor[k]=i
  const line=pool[i].split('|')[0].replace('{name}',g.name).replace('{club}',homeClub()).replace('{rating}',rating.toFixed(1))
  const target=k==='rival'?(ovr()>=selection().rival.o?7.5:7):0
  s.asks.push({id:p.id,k,i,day:g.day,target,line,en})
  say(p,line)
 }
 function sync(){
  if(!pro()||g.retired||!mates().length)return
  if(!active()){
   const prev=state(),fresh=M().debut?.club===cupId()&&M().debut.day===g.day
   g.room213={club:cupId(),season:L().opening,cursor:prev?.cursor||{},asks:[],log:[],games:0,meeting:-1,bet:null}
   if(fresh){
    const rival=opponent(),leader=skipper()
    if(!captain())send('captain',leader)
    send('rival',rival)
    const rest=mates().filter(p=>p!==leader&&!p.rival&&usable(p))
    send('buddy',rest.find(p=>p.mentor)||rest[0])
   }
  }
  const s=state()
  expire(s)
 }
 function expire(s){
  s.asks=s.asks.filter(a=>g.day-a.day<7&&usable(person(a.id)))
 }
 function responses(a){return (a.en?roomEnglish:roomText)[a.k][a.i].split('|').slice(1)}
 function log(text){
  state().log.unshift([stamp(),text])
  state().log.length=Math.min(8,state().log.length)
 }
 function after(rating){
  if(!active())return
  const s=state()
  expire(s)
  s.games++
  if(s.bet){
   const {id,target}=s.bet,p=person(id),won=rating>=target
   s.bet=null
   if(usable(p)){
    const text=won?'Giữ lời rồi nhé! Trận này cậu xứng đáng được tin tưởng.':'Chưa đạt mục tiêu rồi. Hôm sau mình cùng tập thêm nhé.'
    const english=won?'You kept your word. You earned that place today!':'Just short of the target. Let’s train together next time.'
    say(p,opinion.clubLang()==='en'?english:text)
    bond(p,won?5:1,won?6:-2)
    g.c=clamp(g.c+(won?3:-1))
    const result='Thử thách với '+p.name+' • '+rating.toFixed(1)+' / '+target+' điểm • HLV '+(won?'+3':'−1')
    remember(p,result);log(result)
   }
  }
  if(s.games%2||s.asks.length>=4)return
  if(s.games%6===0&&!finished()&&!s.bet){
   const rival=opponent()
   if(usable(rival)&&!pending(rival.id))return send('rival',rival)
  }
  const pool=mates().filter(p=>usable(p)&&!pending(p.id)&&!p.rival)
  if(pool.length)send(rating>=8?'good':rating<6.5?'poor':'draw',pool[(s.games/2)%pool.length],rating)
 }
 function quick(p){
  const a=pending(p.id)
  if(!a||busy())return ''
  const tips=['Gắn bó +6 · Tin tưởng +4',a.target?'Thử thách • Đạt '+a.target+' điểm trận CLB kế tiếp bạn ra sân':'HLV +1 · Tin tưởng +2','Tinh thần +3 · Gắn bó −4']
  return '<div class=box><small>PHÒNG THAY ĐỒ · Còn '+(7-g.day+a.day)+' ngày</small>'+(p.chat.at(-1)?.[1]===a.line?'':'<p>'+esc(a.line)+'</p>')+
   responses(a).map((t,i)=>choice(esc(t),tips[i],'room213.reply('+p.id+','+i+')')).join('')+'</div>'
 }
 function reply(id,i){
  const a=pending(id)
  if(!a||busy()||![0,1,2].includes(i))return
  const p=person(id),s=state(),text=responses(a)[i]
  s.asks=s.asks.filter(x=>x!==a)
  say(p,text,true)
  if(i===0)bond(p,6,4,1)
  else if(i===1&&a.target)s.bet={id,target:a.target}
  else if(i===1){bond(p,1,2);g.c=clamp(g.c+1)}
  else{bond(p,-4,-2);g.m=clamp(g.m+3)}
  const result=i===1&&a.target?'Đã hẹn đạt '+a.target+' điểm ở lần ra sân tiếp theo cùng CLB.':[ 'Gắn bó +6 • Tin tưởng +4','HLV +1 • Tin tưởng +2','Tinh thần +3 • Gắn bó −4'][i]
  remember(p,text);log(p.name+' • '+result)
  render();open()
 }
 function link(){
  if(!active())return ''
  const s=state()
  return choice('Phòng thay đồ'+(s.asks.length?' • '+s.asks.length+' tin':''),s.bet?'Thử thách '+s.bet.target+' điểm':'Đội trưởng • Cạnh tranh vị trí • Gắn kết','room213.open()')
 }
 function meet(i){
  if(!active()||busy()||![0,1].includes(i)||cooldown())return
  const s=state(),team=mates().filter(usable),rival=opponent()
  if(!team.length||i===1&&!usable(rival))return
  s.meeting=g.day
  if(i===0){
   team.forEach(p=>bond(p,2,1))
   log('Ăn cùng đội • Gắn bó +2 với '+team.length+' đồng đội')
  }else{
   bond(rival,5,4);g.c=clamp(g.c+2)
   log('Xem băng cùng '+rival.name+' • Gắn bó +5 • HLV +2')
  }
  render();open()
 }
 const cooldown=()=>state().meeting<0?0:Math.max(0,state().meeting+7-g.day)
 function open(){
  if(!active())return
  const s=state(),{rival,need}=selection(),team=mates(),other=opponent(),leader=skipper()
  const row=p=>'<button class="contact" onclick="chatWith('+p.id+')">'+face(p)+'<span>'+esc(p.name)+'<small>'+
   [p===leader&&!captain()?'Đội trưởng':'',p===other?'Tranh suất':p.mentor?'Đàn anh':p.job,pending(p.id)?'Chờ trả lời':''].filter(Boolean).map(esc).join(' • ')+
   '</small></span><b>'+p.bond+' ♥</b></button>'
  const priority=[...new Set([...s.asks.map(a=>person(a.id)),leader,other].filter(Boolean))]
  modal('Phòng thay đồ',`<div class=box><div class=row><b>${esc(homeClub())}</b><span class=mint>Ăn ý ${change(chemistry()||0)}</span></div>
  <p>Đội trưởng • ${esc(captain()?g.name:leader.name)}</p>
  <small>${codes[g.pos]} · Bạn ${ovr()} OVR • ${esc(rival.name)} ${rival.o} OVR</small>
  <p>Niềm tin HLV ${g.c}/${need} để cạnh tranh suất đá chính</p>
  ${s.bet?'<b class=mint>Thử thách với '+esc(person(s.bet.id).name)+' • Đạt '+s.bet.target+' điểm ở lần ra sân tiếp theo cho CLB</b>':''}</div>
  <p class=tag>${s.asks.length?'CHỜ TRẢ LỜI • '+s.asks.length:'ĐỒNG ĐỘI'}</p>${priority.map(row).join('')}
  <p class=tag>GẮN KẾT • ${cooldown()?'CÒN '+cooldown()+' NGÀY':'CHỌN MỘT HOẠT ĐỘNG MỖI 7 NGÀY'}</p>
  ${choice('Ăn cùng đội','Gắn bó +2 · Tin tưởng +1 với từng người','room213.meet(0)',!!cooldown()||busy())}
  ${choice('Xem băng cùng '+esc(rival.name),'Gắn bó +5 · Tin tưởng +4 · HLV +2','room213.meet(1)',!!cooldown()||busy()||!usable(other))}
  <details><summary>Danh sách đồng đội (${team.length})</summary>${team.map(row).join('')}</details>
  ${s.log.map(([date,t])=>'<div class=log><small>'+esc(date)+'</small><p>'+esc(t)+'</p></div>').join('')}`)
 }
 function validate(p){
  const s=p.room213
  if(s===undefined)return
  const id=n=>Number.isInteger(n)&&p.people?.all[n]?.role==='team'
  if(!s||![s.club,s.season,s.games,s.meeting].every(Number.isSafeInteger)||!s.cursor||
   !Object.entries(s.cursor).every(([k,i])=>Number.isInteger(i)&&typeof roomText[k]?.[i]==='string')||
   !Array.isArray(s.asks)||s.asks.length>4||new Set(s.asks.map(a=>a.id)).size!==s.asks.length||
   !s.asks.every(a=>id(a.id)&&Number.isInteger(a.i)&&typeof roomText[a.k]?.[a.i]==='string'&&Number.isInteger(a.day)&&typeof a.en==='boolean'&&typeof a.line==='string'&&[0,7,7.5].includes(a.target))||
   !Array.isArray(s.log)||s.log.length>8||!s.log.every(x=>Array.isArray(x)&&typeof x[0]==='string'&&typeof x[1]==='string')||
   s.bet&&(!id(s.bet.id)||![7,7.5].includes(s.bet.target)))throw Error()
 }
 return {skipper,sync,after,link,open,meet,reply,quick,pending,validate}
})()
