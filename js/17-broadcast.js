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
   <g class="pitch214">
   <rect width="720" height="456" fill="url(#turf79)"/><rect width="720" height="456" fill="url(#stripe79)"/>
   <rect class="tint215" width="720" height="456" opacity="0"/>
   <g stroke="#e3fff0" stroke-width="2" fill="none"><rect x="24" y="24" width="672" height="408"/><path d="M360 24V432"/><circle cx="360" cy="228" r="58"/><circle cx="360" cy="228" r="3" fill="white"/></g>
   <use href="#end79"/><use href="#end79" transform="translate(720 0) scale(-1 1)"/>
   <g class="sides79"></g>
   </g>
   <g class="air215" pointer-events="none"></g>
   <g class="names120" stroke="#041927" stroke-width="4" paint-order="stroke"></g>
   <polyline class="trail210" fill="none" stroke="#fff7bb" stroke-width="5" stroke-linecap="round" opacity=".55"/>
   <ellipse class="shade79" rx="9" ry="5" fill="#041927" opacity=".45"/>
   <g class="caption214" visibility="hidden">
    <rect width="320" height="55" rx="12" fill="#06172b" opacity=".94"/>
    <path d="M4 12V43" stroke="#60f4cb" stroke-width="7"/>
    <text class="banner120" x="19" y="37"></text>
    <text class="subject214" y="37" fill="white" font-size="24" font-weight="700"></text>
   </g>
   <g class="lift214"><g class="ball79"><circle r="9" fill="white" stroke="#142332" stroke-width="2"/><path d="M0 -5L5 -1L3 4H-3L-5 -1Z" fill="#142332"/></g></g>
  </svg>`
 }
 // One row per tactical line. The goalkeeper remains near the goal.
 // V0.12.0: change = s.change sau phút 70 (−1 thêm hậu vệ, 1 thêm tiền đạo) đẩy một tiền vệ lên hoặc xuống.
 function lineup(style,away,change=0){
  const rows=tactics[style].split('-').map(Number)
  if(change&&rows.length>2){const mid=rows.length-2;if(rows[mid]>1){rows[mid]--;rows[change<0?0:rows.length-1]++}}
  const points=[[38,228]]
  rows.forEach((n,i)=>{
   for(let j=0;j<n;j++)points.push([161+316*i/(rows.length-1),45+366*(j+.5)/n])
  })
  return away?points.map(([x,y])=>[720-x,456-y]):points
 }
 // Sân 0–100 (đội bạn tấn công sang phải) sang tọa độ SVG.
 const spot=(x,y)=>[24+x*6.72,24+y*4.08]
 const short=n=>String(n||'').split(' ').filter(Boolean).at(-1)||''
 // V0.12.0 • Đạo diễn sân 2D: đội hình theo thế trận, pha bóng theo kịch bản, tên người chạm bóng,
 // phát lại bàn thắng và camera theo bóng. Chỉ đọc kết quả đã tính, không gọi Math.random.
 function director(svg,a,initial){
  const group=svg.querySelector('.sides79'),ball=svg.querySelector('.ball79'),shadow=svg.querySelector('.shade79')
  const tags=svg.querySelector('.names120'),banner=svg.querySelector('.banner120')
  const numbers=[1,2,4,5,3,6,8,10,7,9,11,12].filter(n=>n!==+g.no)
  const players=Array.from({length:22},(_,i)=>{
   const fill=i===0?'#8752d7':i===11?'#ffad23':i<11?'#115fe6':'#e0414f'
   return `<g class="player79">${i%11===0?motion213.kit:''}<ellipse cy="9" rx="14" ry="9" fill="#05223266"/><circle r="14" stroke="white" stroke-width="2" fill="${fill}"/><text text-anchor="middle" y="6" font-weight="bold" font-size="17" fill="white"></text></g>`
  })
  group.innerHTML=players.join('')
  tags.innerHTML=Array.from({length:22},()=>'<text text-anchor="middle" font-size="15" font-weight="bold"></text>').join('')
  const nodes=[...group.children],labels=[...tags.children]
  let previous=initial?.previous,origin=initial?.origin??center
  const pitch=svg.querySelector('.pitch214'),liftLayer=svg.querySelector('.lift214')
  const caption=svg.querySelector('.caption214'),subject=svg.querySelector('.subject214')
  const shirts=nodes.map(node=>node.querySelector('text'))
  let lastTurn
  const s=a.track
  const atmosphere=stadium215.attach(svg,s.park215)
  const slotOf=()=>formation(a.plan?.us??0).slice(0,11).lastIndexOf(g.pos)
  // Tên theo ô trên sân: đội bạn bỏ ô của bạn trong s.sq[0].
  function nameAt(i,slot){
   const sq=s.sq
   if(i<11){
    if(i===slot)return g.name
    return sq?.[0]?.[i<slot?i:i-1]?.[0]??''
   }
   return sq?.[1]?.[i-11]?.[0]??''
  }
  function indexOf(team,name,slot){
   if(!name||!s.sq)return -1
   if(!team&&name===g.name)return slot
   const j=s.sq[team].findIndex(x=>x[0]===name)
   if(j<0)return -1
   return team?11+j:j<slot?j:j+1
  }
  return scene=>{
   const m=s.minute,style=a.plan?.us??0,away=a.plan?.them??3
   const slot=slotOf()
   const me=(a.start||m>=60)&&!a.off?slot:-1
   const side=scene.side??0,sign=side?-1:1
   // Thế trận kéo cả hai khối đội hình: đội đang ép dâng cao, đội bị ép lùi sâu.
   const mo=Math.max(-60,Math.min(60,s.mo??0)),tilt=mo*1.5
   const wing=Math.sin(m*1.63),lane=wing>0?1:-1
   const change=m>=70?s.change||0:0
   const back=scene.counter?-sign*70:0
   const points=[...lineup(style,false,change),...lineup(away,true)].map(([x,y],i)=>{
    const keeper=i%11===0
    const push=(scene.shot?70:34)+18*Math.cos(m*.83)
    return [x+(sign*push+tilt+back)*(keeper?.08:1)+Math.sin(i*7+m)*7,y+wing*(keeper?12:26)+Math.sin(i*3+m)*11]
   })
   // V0.19.1: khối đội hình và đường bóng theo bản sắc tấn công của hai đội.
   const ids=pitch191.ids(s),id=ids[side]
   pitch191.shape(points,ids,side)
   const p=scene.action
   if(p&&me>=0)points[me]=spot(p.x,p.y)
   const keeper=side?0:11
   // Người chạm bóng: ưu tiên người ghi bàn và kiến tạo thật của trận.
   const pickSide=(base,k)=>side*11+base+k%3
   let shooter=indexOf(side,scene.scorer,slot),helper=indexOf(side,scene.assist,slot)
   if(scene.shot&&p?.type==='finish'&&side===0&&me>=0&&!scene.scorer)shooter=me
   if(shooter<0)shooter=pickSide(8,m)
   if(shooter===me&&p&&p.type!=='finish'&&!scene.scorer)shooter=pickSide(8,m+1)
   if(helper<0||helper===shooter)helper=pickSide(5,m+1)
   if(helper===shooter)helper=side*11+4
   const at=i=>[points[i][0]+sign*14,points[i][1]+9]
   const goalMouth=[360+sign*344,228+lane*16]
   const savePoint=[360+sign*326,228+lane*26]
   const end=scene.goal?goalMouth:scene.onTarget?savePoint:[360+sign*340,228+lane*70]
   let route,actors=[helper,shooter],pen=false,lift=null,kind=''
   const where=scene.sh?spot(scene.sh[2],scene.sh[3]):null
   if(scene.pen&&scene.shot){
    // Phạt đền: mọi người đứng ngoài vòng cấm, thủ môn trên vạch.
    pen=true
    const spotXY=[360+sign*266,228]
    let line=0
    points.forEach((q,i)=>{
     if(i===keeper||i===shooter||i%11===0)return
     q[0]=360+sign*(188-40*Math.floor(line/10))
     q[1]=48+40*(line%10)
     line++
    })
    points[shooter]=[spotXY[0]-sign*16,spotXY[1]]
    points[keeper]=[360+sign*328,228]
    route=[spotXY,spotXY,end]
    actors=[shooter,keeper]
   }else if(scene.shot){
    const from=where??[360+sign*(200+(m%5)*18),228+wing*70]
    points[shooter]=[from[0]-sign*12,from[1]]
    // Tạt bóng khi cú sút ở trung lộ gần khung thành, chọc khe khi sút ngoài vòng cấm.
    const cross=Math.abs(from[1]-228)<70&&Math.abs(from[0]-360)>230
    points[helper]=cross?[360+sign*296,228+lane*165]:[from[0]-sign*130,from[1]-lane*60]
    const start=scene.counter?[360-sign*150,228-lane*40]:origin
    route=p?.type==='finish'||p?.type==='save'?[from,from,end]:[start,at(helper),from,end]
    if(!p&&id>=0){
     const plan=pitch191.shot(id,{sign,lane,from,end,start,points,helper,shooter,side,m})
     if(plan)({route,lift,kind}=plan)
    }
    actors=scene.onTarget?[helper,shooter,keeper]:[helper,shooter]
   }else if(scene.setup){
    route=[origin,at(helper),me>=0?at(me):center]
    actors=[helper,me]
   }else if(p){
    const hero=me>=0?at(me):center
    route=[hero,mix(hero,at(helper),.46),at(helper)]
    actors=[me,helper]
   }else{
    route=[origin,at(helper),at(shooter)]
    const plan=id>=0?pitch191.build(id,{sign,lane,origin,points,helper,shooter,side,m}):null
    if(plan)({route,lift,kind}=plan)
   }
   // Đẩy bóng ra biên sau khi găng chạm bóng.
   if(scene.shot&&scene.corner&&!scene.goal){
    const corner=[360+sign*331,228+lane*198]
    if(scene.onTarget)route.push(corner)
    else route[route.length-1]=corner
   }
   // Tách các chấm quá gần, không đẩy người đang chạm bóng.
   const fixed=new Set([me,shooter,helper,keeper])
   for(let pass=0;pass<4;pass++)for(let i=0;i<22;i++)for(let j=0;j<i;j++){
    const q=points[i],r=points[j],dx=q[0]-r[0],dy=q[1]-r[1],d=Math.hypot(dx,dy)||1
    if(d>=34)continue
    const shift=(34-d)/d/(fixed.has(i)||fixed.has(j)?1:2)
    if(!fixed.has(i)){q[0]+=dx*shift;q[1]+=dy*shift}
    if(!fixed.has(j)){r[0]-=dx*shift;r[1]-=dy*shift}
   }
   for(const xy of points){xy[0]=Math.max(37,Math.min(683,xy[0]));xy[1]=Math.max(39,Math.min(417,xy[1]))}
   // Ăn mừng: người ghi bàn chạy về cột cờ, đồng đội kéo đến.
   const flag=[360+sign*300,228+lane*170]
   const party=points.map((q,i)=>{
    if(Math.floor(i/11)!==side)return [q[0]-sign*40,q[1]]
    if(i===shooter)return flag
    const k=i%11
    return k===0?q:[flag[0]-sign*(26+(k%3)*22),flag[1]-lane*(12+Math.floor(k/3)*20)]
   })
   const stamina=me>=0&&s.v===9?matchEngine.stamina(a):100
   let index=0
   const names=nodes.map((node,i)=>{
    node.style.display=a.sentOff&&i===slot?'none':''
    node.classList.toggle('mine79',i===me)
    node.classList.toggle('tired120',i===me&&stamina<45)
    node.querySelector('text').textContent=i===me?g.no:i>=11?i-10:numbers[index++]??g.no
    return nameAt(i,slot)
   })
   const show=new Set(actors.filter(i=>i>=0))
   labels.forEach((t,i)=>{t.textContent=show.has(i)?short(i===me?g.name:names[i]):'';t.setAttribute('fill',i<11?'#d8e8ff':'#ffd9dc')})
   const from=pen?points.map((q,i)=>i===shooter?[q[0]-sign*42,q[1]+lane*14]:q):previous||points.map(([x,y],i)=>[x+(i%11===0?0:i<11?-20:20),y])
   const motion=motion213.plan({points,from,side,shooter,helper,keeper,scene,route,kind,pen,lane,hidden:a.sentOff?slot:-1})
   const gloves=nodes[keeper].querySelector('.dive213')
   const other=nodes[keeper===0?11:0].querySelector('.dive213')
   other.setAttribute('visibility','hidden')
   const high=scene.shot||p?.type==='pass'
   const segs=route.length-1
   function flight(t){
    const k=Math.min(segs-1,Math.floor(t*segs)),v=t*segs-k
    if(route[k]===route[k+1])return [...route[k],0]
    const [x,y]=mix(route[k],route[k+1],1-(1-v)**1.2)
    const last=scene.shot&&k===segs-1
    return [x,y,Math.sin(Math.PI*v)*(lift?lift[k]??3:high&&(last||k>0)?16:3)]
   }
   function place({pos,phase},t,replay,slow=false,celebrating=false){
    const {turn,box:view}=camera214.frame({scene,sign,t,slow,celebrating,hero:pos[shooter],kick:motion.kick,flight,narrow:svg.clientWidth<560})
    atmosphere(view,celebrating?1-phase:t,side,celebrating||scene.goal&&t>.9,reduced.matches)
    if(lastTurn!==turn){
     lastTurn=turn
     const directions=turn===1?['↓','↑']:turn===-1?['↑','↓']:['→','←']
     svg.parentElement?.querySelectorAll('.dir214').forEach((el,i)=>el.textContent=directions[i])
     pitch.setAttribute('transform','rotate('+turn*90+' 360 228)')
     shirts.forEach(el=>el.setAttribute('transform','rotate('+(-turn*90)+')'))
     svg.setAttribute('aria-label',turn?'Sân 2D nhìn từ sau cầu môn, đội tấn công hướng xuống':'Sân 2D, đội bạn tấn công sang phải')
    }
    gloves.setAttribute('visibility',phase>0?'visible':'hidden')
    gloves.setAttribute('transform','rotate('+motion.angle+') scale('+phase.toFixed(3)+')')
    const [x,y,h]=flight(t)
    const [px,py]=camera214.project(turn,x,y)
    const projected=pos.map(([x,y])=>camera214.project(turn,x,y))
    nodes.forEach((node,i)=>{
     const [x,y]=pos[i]
     node.setAttribute('transform','translate('+x.toFixed(1)+' '+y.toFixed(1)+')')
     if(!show.has(i))return
     const [tx,ty]=projected[i],tag=labels[i]
     const width=tag.textContent.length*5+5
     const line=[ty+33,ty-21].find(v=>v>view[1]+16&&v<view[1]+view[3]-4&&
      Math.abs(tx-view[0]-view[2]/2)<view[2]/2-width&&
      (Math.abs(tx-px)>width+12||Math.abs(v-6-py+h)>23)&&
      !projected.some(([ax,ay])=>Math.abs(tx-ax)<width+13&&Math.abs(v-6-ay)<22))
     tag.setAttribute('visibility',line&&!celebrating?'visible':'hidden')
     tag.setAttribute('x',tx.toFixed(1))
     tag.setAttribute('y',(line??ty).toFixed(1))
    })
    // Lấy mẫu cùng quỹ đạo để vệt bóng vẫn đúng khi tua ngược.
    const trail=[]
    if(!reduced.matches&&t>0&&t<1)for(let j=6;j>=0;j--){
     const [bx,by,bh]=flight(Math.max(0,t-j*.045/segs))
     const [px,py]=camera214.project(turn,bx,by)
     trail.push(px.toFixed(1)+','+(py-bh).toFixed(1))
    }
    svg.querySelector('.trail210').setAttribute('points',trail.join(' '))
    shadow.setAttribute('transform','translate('+px.toFixed(1)+' '+(py+5).toFixed(1)+')')
    liftLayer.setAttribute('transform','translate('+(px-x).toFixed(1)+' '+(py-y).toFixed(1)+')')
    ball.setAttribute('transform','translate('+x.toFixed(1)+' '+(y-h).toFixed(1)+') rotate('+Math.round(t*660)+') scale('+(1+h/70).toFixed(3)+')')
    banner.textContent=replay
    svg.setAttribute('viewBox',view.map(n=>n.toFixed(1)).join(' '))
    caption.setAttribute('visibility',replay?'visible':'hidden')
    if(replay){
     const scale=view[2]/720
     const label=celebrating?short(scene.scorer||names[shooter]):turn?'Sau gôn':''
     const offset=celebrating?106:223
     subject.textContent=label
     subject.setAttribute('x',offset)
     caption.querySelector('rect').setAttribute('width',offset+label.length*17+12)
     caption.setAttribute('transform','translate('+(view[0]+16*scale)+' '+(view[1]+16*scale)+') scale('+scale+')')
    }
   }
   const draw=t=>{
    if(scene.goal&&scene.shot&&!scene.review){
     // Cùng quỹ đạo khi phát chậm. Ăn mừng từ đúng vị trí khi bóng vào lưới.
     if(t<.42){const u=t/.42;place(motion.sample(u),u,'')}
     else if(t<.8){const u=(t-.42)/.38;place(motion.sample(u),u,'PHÁT LẠI',true)}
     else{
      const u=ease((t-.8)/.2),last=motion.sample(1)
      place({pos:last.pos.map((q,i)=>mix(q,party[i],u)),phase:1-u},1,'VÀO!',false,true)
     }
     if(t===1){previous=party;origin=goalMouth}
     return
    }
    const frame=motion.sample(t)
    place(frame,t,'')
    if(t===1){previous=frame.pos;origin=route.at(-1)}
   }
   // V0.19.1: kiểu đường bóng của cảnh (để kiểm thử và chú thích).
   draw.initial={previous,origin}
   draw.kick216=motion.kick
   draw.contact216=motion.contact
   draw.kind=kind;draw.route=route;draw.lift=lift
   return draw
  }
 }
 // Compare the counters on either side of one engine step, including corners and saves.
 function capture(a,step){
  const s=a.track,before=s.teams.map(t=>({...t})),scores=[a.us,a.them],n=a.events.length,c=s.cm?.length??0
  const lastShot=s.sh?.at(-1),lastGoal=s.goals?.at(-1)
  step()
  const shot=s.teams.findIndex((t,i)=>t.shots>before[i].shots)
  const side=shot>=0?shot:+(s.teams[1].pos>before[1].pos)
  const team=s.teams[side],old=before[side]
  // V0.12.0: vị trí cú sút, người ghi bàn, kiến tạo và loại pha (phạt đền, phản công) từ dữ liệu trận.
  const events=a.events.slice(n),text=events.join(' '),sh=s.sh?.at(-1)!==lastShot?s.sh.at(-1):null,gl=s.goals?.at(-1)!==lastGoal?s.goals.at(-1):null
  return {side,shot:shot>=0,goal:scores[side]!==[a.us,a.them][side],onTarget:team.target>old.target,corner:team.corners>old.corners,events,
   sh:sh&&sh[1]===side?sh:null,scorer:gl&&gl[1]===side?gl[2]:null,assist:gl&&gl[1]===side?gl[3]:null,
   pen:/11 m|penalty/i.test(text),counter:/phản công|counter/i.test(text),
   // V0.9.2: dòng bình luận mới. Khi danh sách đã đầy (80 dòng) thì quay về câu mô tả thường.
   cm:s.cm?s.cm.slice(c).map(x=>x[1]):[]}
 }
 function clip(a,scene){
  const svg=pop.querySelector('.field79')
  const draw=director(svg,a)(scene),sound=crowd216.session(svg,a.track)
  sound.activate(true)
  const cue=sound.cue(scene,draw,a.track.minute,a.us-a.them)
  const start=performance.now()
  let last=0
  function frame(now){
   if(!owns(svg,a))return
   const t=reduced.matches?1:clamp01((now-start)/1150)
   draw(t)
   cue(last,t);last=t
   if(t<1)requestAnimationFrame(frame)
   else sound.tail()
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
  if(!m)return a.track.cm?.[0]?'🎙 '+a.track.cm[0][1]:'Trận đấu bắt đầu.'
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
   ${stadium215.stands(s.park215)}${field()}${crowd216.controls()}
   <div class="row key79"><span><span id="role79"></span> <span class="dir214">→</span></span><span id="rating79"></span></div>
   <div id="mo90"></div>
   <div id="ord91"></div>
   ${s.cm?`<small class=blv92>🎙 ${esc(commentary92.name(s.cl,s.blv))}</small>`:''}
   <div id="voice79" aria-live="polite"></div>
   <div class="tools79">
    <button id="pause79">Tạm dừng</button>
    ${[1,2,4].map(n=>`<button data-speed="${n}">${n}×</button>`).join('')}
    <button id="skip79">Tua hết</button>
    <div class="studio210"><button id="cam120" class="angle214"></button><button class="zoom214"></button><button id="review210"></button></div>
   </div>
   <label class="mode79"><input id="auto79" type="checkbox"> Tự động xử lý các pha của tôi</label>
   <div id="decide79"></div>
   <details><summary>Thống kê trực tiếp</summary><div id="stats79"></div></details>
   <details><summary>Diễn biến chính</summary><div id="events79"></div></details>
  </section>`)
  const root=$('live79'),make=director(root.querySelector('.field79'),a)
  const pause=$('pause79'),auto=$('auto79'),box=$('decide79')
  const due=()=>a.times[a.i]===s.minute
  let paused=false,waiting=false,draw,elapsed=0,span=0,stamp=0,frame=0,ended=false
  let reviewing=false,cue
  const sound=crowd216.session(root,s)
  sound.activate(true)
  if(!s.minute)sound.whistle()
  const review=$('review210')
  review.onclick=()=>{
   if(reviewing||!s.sh?.length)return
   reviewing=true
   replay210.open(root,a,names,()=>{
    reviewing=false;stamp=0;syncCamera();redrawCamera()
    sound.activate(!paused)
    if(!waiting||elapsed<span)scheduleFrame()
   })
  }
  function scheduleFrame(){
   if(!reviewing&&!frame&&!paused&&!ended&&owns(root,a))frame=requestAnimationFrame(tick)
  }
  function show(scene,duration){
   draw=make(scene)
   cue=sound.cue(scene,draw,s.minute,a.us-a.them)
   if(scene.sh)replay210.remember(a,scene,draw.initial)
   review.disabled=!s.sh?.length
   review.textContent='↺ Xem lại ('+(s.sh?.length??0)+')'
   elapsed=0;span=duration
   draw(reduced.matches?1:0)
   $('minute79').textContent=s.minute+'′'+(a.extra?' · Hiệp phụ':'')
   $('score79').textContent=a.us+' – '+a.them
   $('role79').textContent=a.off?'Đã rời sân':!a.start&&s.minute<60?'Dự bị':'#'+g.no+' · '+codes[g.pos]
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
    if(waiting&&celeb181.state().pend<0)act(0)
   })
  }
  function halftime(){
   sound.whistle()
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
   ended=true;cancelAnimationFrame(frame);sound.activate(false)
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
   const scene=capture(a,()=>touchBall(k,mode.auto||'live'))
   scene.action=s.plays.at(-1)
   if(!scene.shot&&!scene.action.ok)scene.side=1
   show(scene,scene.goal&&scene.shot?4600:2400)
   if(!mode.auto&&celeb181.state().pend>=0)cheer()
   store();scheduleFrame()
  }
  // V0.20.10: bạn vừa ghi bàn: dừng để chọn kiểu ăn mừng ngay trên màn hình trực tiếp.
  function cheer(){
   waiting=true;pause.disabled=true
   box.innerHTML=celeb181.prompt(a,'live')
   box.querySelectorAll('[data-cel]').forEach(b=>b.onclick=()=>celebrate(+b.dataset.cel))
  }
  function celebrate(i){
   if(ended||!owns(root,a)||celeb181.state().pend<0)return
   celeb181.apply(a,i)
   waiting=false;pause.disabled=false;box.replaceChildren()
   const [name,,icon]=celeb181.list[i]
   show({side:0,text:icon+' '+name+' • '+celeb181.say(i,a)},2200)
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
   box.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>act(b.dataset.k?+b.dataset.k:i))
  }
  function next(){
   if(!mode.auto&&matchEngine.talkDue(a))return halftime()
   if(due())return decision()
   if(s.minute>=(a.extra?120:90))return finish(false)
   const scene=capture(a,()=>matchEngine.advance(a,s.minute+1))
   show(scene,scene.goal&&scene.shot?5200:scene.shot||scene.events.length?1850:1050)
   store()
  }
  function tick(now){
   frame=0
   if(reviewing)return
   if(ended||!owns(root,a))return
   const delta=stamp?Math.min(100,now-stamp):0
   stamp=now
   if(!paused&&!document.hidden){
    if(elapsed<span){
     const before=elapsed/span
     elapsed=Math.min(span,elapsed+delta*mode.speed)
     cue(before,elapsed/span)
     if(!reduced.matches)draw(elapsed/span)
    }
    if(elapsed>=span&&!waiting)next()
   }
   if(!waiting||elapsed<span)scheduleFrame()
  }
  pause.onclick=()=>{
   paused=!paused
   sound.activate(!paused)
   pause.textContent=paused?'Tiếp tục':'Tạm dừng'
   pause.setAttribute('aria-pressed',String(paused))
   stamp=0;scheduleFrame()
  }
  $('skip79').onclick=()=>finish(true)
  const redrawCamera=()=>draw?.(reduced.matches?1:span?elapsed/span:0)
  const syncCamera=camera214.bind(root,redrawCamera)
  auto.checked=mode.auto
  auto.onchange=()=>{
   mode.auto=auto.checked;store()
   if(mode.auto&&waiting)celeb181.state().pend>=0?celebrate(celeb181.auto(a)):act(matchEngine.autoChoice(a))
  }
  for(const b of root.querySelectorAll('[data-speed]'))b.onclick=()=>{setSpeed(+b.dataset.speed);store()}
  setSpeed(mode.speed)
  if(!mode.auto&&matchEngine.talkDue(a)){halftime();scheduleFrame();return}
  // Mở lại trận khi còn bàn thắng chưa chọn kiểu ăn mừng.
  if(!mode.auto&&celeb181.state().pend>=0){show({side:0,text:'Bạn vừa ghi bàn!'},800);cheer();scheduleFrame();return}
  if(due())decision()
  else show({side:0,text:a.extra&&s.minute===90?'Tỷ số vẫn cân bằng. Bắt đầu hiệp phụ.':s.minute?'Tiếp tục trận đấu • '+s.minute+'′':undefined},800)
  scheduleFrame()
 }
 return {open,field,clip,capture,director}
})()

