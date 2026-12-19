// V0.7.9 • The view consumes committed results. Animation never rolls a match outcome.
const broadcast=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const clamp01=n=>Math.max(0,Math.min(1,n))
 const mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t)
 const ease=t=>t*t*(3-2*t)
 const owns=(node,a)=>node.isConnected&&pop.open&&L()?.live===a
 const center=[360,228]
 function field(){
  return `<svg class="field79" viewBox="0 0 720 456" role="img" aria-label="Sân 2D, đội bạn tấn công sang phải">
   <defs>
    <radialGradient id="turf79" r=".75"><stop stop-color="#259c69"/><stop offset="1" stop-color="#086245"/></radialGradient>
    <pattern id="stripe79" width="112" height="408" patternUnits="userSpaceOnUse" x="24"><rect width="56" height="408" fill="#003f35" opacity=".15"/></pattern>
    <pattern id="net79" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5V0H5" stroke="white" fill="none"/></pattern>
    <g id="end79" fill="none" stroke="#e3fff0" stroke-width="2">
     <path d="M24 100H130V356H24M24 170H58V286H24M130 183A57 57 0 0 1 130 273M24 38Q38 38 38 24M24 418Q38 418 38 432"/>
     <circle cx="94" cy="228" r="3" fill="white"/>
     <path d="M24 201H7V255H24Z" fill="url(#net79)"/>
    </g>
   </defs>
   <rect width="720" height="456" fill="url(#turf79)"/><rect width="720" height="456" fill="url(#stripe79)"/>
   <g stroke="#e3fff0" stroke-width="2" fill="none"><rect x="24" y="24" width="672" height="408"/><path d="M360 24V432"/><circle cx="360" cy="228" r="58"/><circle cx="360" cy="228" r="3" fill="white"/></g>
   <use href="#end79"/><use href="#end79" transform="translate(720 0) scale(-1 1)"/>
   <g class="sides79"></g>
   <ellipse class="shade79" rx="9" ry="5" fill="#041927" opacity=".45"/>
   <g class="ball79"><circle r="9" fill="white" stroke="#142332" stroke-width="2"/><path d="M0 -5L5 -1L3 4H-3L-5 -1Z" fill="#142332"/></g>
  </svg>`
 }
 // One row per tactical line. The goalkeeper remains near the goal.
 function lineup(style,away){
  const rows=tactics[style].split('-').map(Number)
  const points=[[38,228]]
  rows.forEach((n,i)=>{
   for(let j=0;j<n;j++)points.push([161+316*i/(rows.length-1),45+366*(j+.5)/n])
  })
  return away?points.map(([x,y])=>[720-x,456-y]):points
 }
 function director(svg,a){
  const group=svg.querySelector('.sides79'),ball=svg.querySelector('.ball79'),shadow=svg.querySelector('.shade79')
  const numbers=[1,2,4,5,3,6,8,10,7,9,11,12].filter(n=>n!==+g.no)
  const players=Array.from({length:22},(_,i)=>{
   const fill=i===0?'#8752d7':i===11?'#ffad23':i<11?'#115fe6':'#e0414f'
   return `<g class="player79"><ellipse cy="9" rx="14" ry="9" fill="#05223266"/><circle r="14" stroke="white" stroke-width="2" fill="${fill}"/><text text-anchor="middle" y="6" font-weight="bold" font-size="17" fill="white"></text></g>`
  })
  group.innerHTML=players.join('')
  const nodes=[...group.children]
  let previous,origin=center
  return scene=>{
   const m=a.track.minute,style=a.plan?.us??0,away=a.plan?.them??3
   const slot=formation(style).slice(0,11).lastIndexOf(g.pos)
   const me=(a.start||m>=60)&&!a.off?slot:-1
   const side=scene.side??0,sign=side?-1:1
   const wing=Math.sin(m*1.63)
   const points=[...lineup(style,false),...lineup(away,true)].map(([x,y],i)=>{
    const keeper=i%11===0
    const push=(scene.shot?94:52)+29*Math.cos(m*.83)
    return [x+sign*push*(keeper ? .06 : 1)+Math.sin(i*7+m)*9,y+wing*(keeper?14:31)+Math.sin(i*3+m)*14]
   })
   const p=scene.action
   if(p&&me>=0)points[me]=[24+p.x*6.72,24+p.y*4.08]
   const target=side?0:11
   const lane=wing>0?1:-1
   let runner=side*11+8+m%3
   if(runner===me&&p&&p.type!=='finish')runner=8+(m+1)%3
   const passer=side*11+5+(m+1)%3
   if(scene.shot&&runner!==me)points[runner]=[360+sign*192,228+wing*87]
   if(scene.shot&&target!==me)points[target]=[360+sign*302,228+lane*(scene.goal?6:22)]
   // Separate nearby markers without moving the selected player.
   for(let pass=0;pass<4;pass++)for(let i=0;i<22;i++)for(let j=0;j<i;j++){
    const q=points[i],r=points[j],dx=q[0]-r[0],dy=q[1]-r[1],d=Math.hypot(dx,dy)||1
    if(d>=37)continue
    const shift=(37-d)/d/(i===me||j===me?1:2)
    if(i!==me){q[0]+=dx*shift;q[1]+=dy*shift}
    if(j!==me){r[0]-=dx*shift;r[1]-=dy*shift}
   }
   let index=0
   nodes.forEach((node,i)=>{
    const xy=points[i]
    xy[0]=Math.max(37,Math.min(683,xy[0]));xy[1]=Math.max(39,Math.min(417,xy[1]))
    node.style.display=a.sentOff&&i===slot?'none':''
    node.classList.toggle('mine79',i===me)
    node.querySelector('text').textContent=i===me?g.no:i>=11?i-10:numbers[index++]??g.no
   })
   const from=previous||points.map(([x,y],i)=>[x+(i%11===0?0:i<11?-20:20),y])
   const atBall=i=>[points[i][0]+sign*14,points[i][1]+9]
   const hero=me>=0?atBall(me):center
   let route=[origin,atBall(passer),atBall(runner)]
   if(scene.setup)route=[origin,atBall(passer),hero]
   else if(p)route=[hero,atBall(passer),atBall(runner)]
   if(scene.shot){
    const goal=[360+sign*344,228+lane*16]
    const end=scene.goal?goal:scene.corner?[360+sign*331,228+lane*198]:
      scene.onTarget?atBall(target):[360+sign*332,228+lane*63]
    const direct=p?.type==='finish'||p?.type==='save'
    const start=p?.type==='finish'?hero:atBall(runner)
    route=direct?[start,mix(start,end,.47),end]:[p?hero:origin,atBall(runner),end]
    if(p?.type==='save'&&p.ok)route=[start,hero,scene.corner?end:hero]
   }else if(p&&!scene.setup)route=[hero,mix(hero,atBall(passer),.46),atBall(passer)]
   const high=scene.shot||p?.type==='pass'
   return t=>{
    const u=ease(clamp01(t*1.55))
    nodes.forEach((node,i)=>{
     const [x,y]=mix(from[i],points[i],u)
     node.setAttribute('transform','translate('+x.toFixed(1)+' '+y.toFixed(1)+')')
    })
    const k=t<.5?0:1,v=t*2-k
    const [x,y]=mix(route[k],route[k+1],1-(1-v)**1.2)
    const h=Math.sin(Math.PI*(scene.shot?t:v))*(high?16:3)
    shadow.setAttribute('transform','translate('+x+' '+(y+5)+')')
    ball.setAttribute('transform','translate('+x+' '+(y-h)+') rotate('+(t*660)+') scale('+(1+h/70)+')')
    if(t===1){previous=points;origin=route[2]}
   }
  }
 }
 // Compare the counters on either side of one engine step, including corners and saves.
 function capture(a,step){
  const s=a.track,before=s.teams.map(t=>({...t})),scores=[a.us,a.them],n=a.events.length,c=s.cm?.length??0
  step()
  const shot=s.teams.findIndex((t,i)=>t.shots>before[i].shots)
  const side=shot>=0?shot:+(s.teams[1].pos>before[1].pos)
  const team=s.teams[side],old=before[side]
  return {side,shot:shot>=0,goal:scores[side]!==[a.us,a.them][side],onTarget:team.target>old.target,corner:team.corners>old.corners,events:a.events.slice(n),
   // V0.9.2: dòng bình luận mới. Khi danh sách đã đầy (80 dòng) thì quay về câu mô tả thường.
   cm:s.cm?s.cm.slice(c).map(x=>x[1]):[]}
 }
 function clip(a,scene){
  const svg=pop.querySelector('.field79')
  const draw=director(svg,a)(scene),start=performance.now()
  function frame(now){
   if(!owns(svg,a))return
   const t=reduced.matches?1:clamp01((now-start)/1150)
   draw(t)
   if(t<1)requestAnimationFrame(frame)
  }
  frame(start)
 }
 function comment(a,scene,names){
  const m=a.track.minute,name=names[scene.side],en=a.track.cl==='en'
  // V0.9.2: pha của bạn giữ kết quả pha bóng rồi mới tới lời BLV. Các phút khác đọc lời BLV.
  const voice=scene.cm?.length?'🎙 '+scene.cm.join(' '):''
  if(scene.action)return scene.action.label+' • '+scene.action.msg+(voice?' '+voice:'')
  if(voice)return voice
  if(scene.events?.length)return scene.events.map(t=>t.replace(/^\d+′ • /,'')
    .replace(/^Đồng đội /,names[0]+' ').replace(/^Đối thủ /,names[1]+' ')).join(' ')
  if(scene.shot)return name+(scene.corner?' được hưởng phạt góc sau cú sút.':scene.onTarget?' dứt điểm trúng đích, thủ môn cản phá!':' sút chệch khung thành.')
  // V0.9.2: phút 0 đọc lời chào của BLV. Các mốc khác theo ngôn ngữ bình luận của trận.
  if(!m)return a.track.cm?.[0]?'🎙 '+a.track.cm[0][1]:'Trận đấu bắt đầu. Đội bạn tấn công sang phải →'
  if(m===45)return (en?'Half-time • ':'Kết thúc hiệp một • ')+a.us+' – '+a.them
  if(m===46)return en?'The second half is under way.':'Hai đội bước vào hiệp hai.'
  if(m===90||m===120)return (en?'That is '+m+' minutes • ':'Hết '+m+' phút • ')+a.us+' – '+a.them
  if(m===105)return en?'The teams change ends in extra time.':'Hai đội đổi sân trong hiệp phụ.'
  if(m===91)return en?'Extra time is under way.':'Hiệp phụ bắt đầu.'
  const phrases=commentary92.quiet[en?'en':'vi']
  return name+phrases[(m+scene.side*3)%phrases.length]
 }
 function open(a){
  const mode=a.live79,s=a.track,names=[nextNT()?'Việt Nam':homeClub(),nextRival()]
  const stage=nextNT()?ntStage(nextNT()):nextCup()?cupLabel(nextCup().c,nextCup().r):title()+' · Vòng '+(round()+1)
  modal('Trực tiếp 2D',`<section id="live79">
   <div class="row top79"><span>${esc(stage)}</span><b id="minute79"></b></div>
   <div class="score79"><b>${esc(names[0])}</b><strong id="score79"></strong><b>${esc(names[1])}</b></div>
   ${field()}
   <div class="row key79"><span id="role79"></span><span id="rating79"></span></div>
   <div id="mo90"></div>
   <div id="ord91"></div>
   ${s.cm?`<small class=blv92>🎙 ${esc(commentary92.name(s.cl,s.blv))}</small>`:''}
   <div id="voice79" aria-live="polite"></div>
   <div class="tools79">
    <button id="pause79">Tạm dừng</button>
    ${[1,2,4].map(n=>`<button data-speed="${n}">${n}×</button>`).join('')}
    <button id="skip79">Tua hết</button>
   </div>
   <label class="mode79"><input id="auto79" type="checkbox"> Tự động xử lý các pha của tôi</label>
   <div id="decide79"></div>
   <details><summary>Thống kê trực tiếp</summary><div id="stats79"></div></details>
   <details><summary>Diễn biến chính</summary><div id="events79"></div></details>
  </section>`)
  const root=$('live79'),make=director(root.querySelector('svg'),a)
  const pause=$('pause79'),auto=$('auto79'),box=$('decide79')
  const due=()=>a.times[a.i]===s.minute
  let paused=false,waiting=false,draw,elapsed=0,span=0,stamp=0,frame=0,ended=false
  function scheduleFrame(){
   if(!frame&&!paused&&!ended&&owns(root,a))frame=requestAnimationFrame(tick)
  }
  function show(scene,duration){
   draw=make(scene);elapsed=0;span=duration
   draw(reduced.matches?1:0)
   $('minute79').textContent=s.minute+'′'+(a.extra?' · Hiệp phụ':'')
   $('score79').textContent=a.us+' – '+a.them
   $('role79').textContent=a.off?'Đã rời sân':!a.start&&s.minute<60?'Dự bị':'#'+g.no+' · '+codes[g.pos]+' →'
   $('rating79').textContent=(a.plan?tactics[a.plan.us]+' · ':'')+matchEngine.grade(a).toFixed(1)+'/10'
   $('voice79').textContent=scene.text??comment(a,scene,names)
   $('voice79').classList.toggle('goal79',!!scene.goal)
   $('stats79').innerHTML=matchEngine.metrics(s)
   panel()
   $('events79').innerHTML=a.events.slice().reverse().map(t=>'<div class=log>'+esc(t)+'</div>').join('')||'<small>Chưa có sự kiện.</small>'
  }
  // V0.9.1: thế trận, thể lực và nút chỉ đạo. Gắn sự kiện lại mỗi lần vẽ.
  function panel(){
   $('mo90').innerHTML=matchEngine.pulse(a)
   const box91=$('ord91')
   box91.innerHTML=matchEngine.orders(a,'live')
   box91.querySelectorAll('[data-ord]').forEach(b=>b.onclick=()=>{if(matchEngine.order(a,+b.dataset.ord)){store();panel()}})
   box91.querySelectorAll('[data-leave]').forEach(b=>b.onclick=()=>{
    if(!matchEngine.leave(a))return
    store();panel()
    $('role79').textContent='Đã rời sân'
    if(waiting)act(0)
   })
  }
  function halftime(){
   waiting=true;pause.disabled=true
   show({side:0,text:'Giờ nghỉ • Phòng thay đồ. Bạn muốn nói gì với cả đội?'},900)
   box.innerHTML=matchEngine.talkButtons('live')
   box.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
    const text=matchEngine.talk(a,i)
    if(!text)return
    waiting=false;pause.disabled=false;box.replaceChildren()
    show({side:0,text},1800)
    store();scheduleFrame()
   })
  }
  function store(){
   if(!save())$('voice79').textContent='Không thể lưu. Hãy kiểm tra bộ nhớ trình duyệt.'
  }
  function setSpeed(n){
   mode.speed=n
   for(const b of root.querySelectorAll('[data-speed]'))b.setAttribute('aria-pressed',String(+b.dataset.speed===n))
  }
  function finish(skip){
   if(ended||!owns(root,a))return
   ended=true;cancelAnimationFrame(frame)
   if(skip){
    delete a.live79
    s.auto=true
    if(a.extra){matchEngine.advance(a,120);a.events.push('120′ • Kết thúc hiệp phụ.')}
    else matchEngine.quick(a)
   }else{
    s.auto=mode.auto
    if(a.extra)a.events.push('120′ • Kết thúc hiệp phụ.')
   }
   closeGame()
  }
  function act(k){
   if(ended||!owns(root,a)||!due())return
   waiting=false;pause.disabled=false;box.replaceChildren()
   const scene=capture(a,()=>touchBall(k,true))
   scene.action=s.plays.at(-1)
   if(!scene.shot&&!scene.action.ok)scene.side=1
   show(scene,2400)
   store();scheduleFrame()
  }
  function decision(){
   if(mode.auto)return act(matchEngine.autoChoice(a))
   // Đã rời sân: các pha còn lại tự bỏ qua.
   if(a.off&&s.v===9)return act(0)
   waiting=true;pause.disabled=true
   const o=matchEngine.options(a)
   show({setup:true,side:g.pos>=2?1:0,action:o,text:'Đến lượt bạn • '+o.prompt},900)
   box.innerHTML=matchEngine.buttons(o,'live')
   box.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>act(i))
  }
  function next(){
   if(!mode.auto&&matchEngine.talkDue(a))return halftime()
   if(due())return decision()
   if(s.minute>=(a.extra?120:90))return finish(false)
   const scene=capture(a,()=>matchEngine.advance(a,s.minute+1))
   show(scene,scene.goal?2900:scene.shot||scene.events.length?1850:1050)
   store()
  }
  function tick(now){
   frame=0
   if(ended||!owns(root,a))return
   const delta=stamp?Math.min(100,now-stamp):0
   stamp=now
   if(!paused&&!document.hidden){
    if(elapsed<span){
     elapsed=Math.min(span,elapsed+delta*mode.speed)
     if(!reduced.matches)draw(elapsed/span)
    }
    if(elapsed>=span&&!waiting)next()
   }
   if(!waiting||elapsed<span)scheduleFrame()
  }
  pause.onclick=()=>{
   paused=!paused
   pause.textContent=paused?'Tiếp tục':'Tạm dừng'
   pause.setAttribute('aria-pressed',String(paused))
   stamp=0;scheduleFrame()
  }
  $('skip79').onclick=()=>finish(true)
  auto.checked=mode.auto
  auto.onchange=()=>{
   mode.auto=auto.checked;store()
   if(mode.auto&&waiting)act(matchEngine.autoChoice(a))
  }
  for(const b of root.querySelectorAll('[data-speed]'))b.onclick=()=>{setSpeed(+b.dataset.speed);store()}
  setSpeed(mode.speed)
  if(!mode.auto&&matchEngine.talkDue(a)){halftime();scheduleFrame();return}
  if(due())decision()
  else show({side:0,text:a.extra&&s.minute===90?'Tỷ số vẫn cân bằng. Bắt đầu hiệp phụ.':s.minute?'Tiếp tục trận đấu • '+s.minute+'′':undefined},800)
  scheduleFrame()
 }
 return {open,field,clip,capture}
})()

