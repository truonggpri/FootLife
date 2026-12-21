// Băng hình chỉ tồn tại trong phiên chơi. Sau khi tải lại, dựng từ s.sh và s.goals.
const replay210=(()=>{
 const tapes=new WeakMap()
 function remember(a,scene,initial){
  tapes.set(scene.sh,{scene,initial,match:{...a,plan:{...a.plan},track:{...a.track}}})
 }
 function link(i){
  const r=g.reports78[i]
  if(r.v!==9||!r.sh?.length)return ''
  return choice('▶ Highlight sau trận',esc(r.us)+' · '+esc(r.them)+' · '+r.sh.length+' cú sút','replay210.highlights('+i+')')
 }
 // Ghép các pha riêng vào khoảng giữa hai cú sút mà vẫn giữ khóa WeakMap.
 function timeline(r){
  const skipped=r.teams[0].shots+r.teams[1].shots-r.sh.length
  const actions=new Map(),extra=new Map()
  for(const p of r.plays){
   if(p.label==='Đã rời sân')continue
   const index=p.before212-skipped
   if(p.before212===undefined){
    // Bản cũ chỉ ghép pha dứt điểm hoặc cứu thua có tọa độ khớp duy nhất.
    const found=r.sh.filter(([m,t,x,y])=>m===p.minute&&x===p.x&&y===p.y&&
     (t===0&&p.type==='finish'||t===1&&p.type==='save'))
    if(found.length===1)actions.set(found[0],p)
    else if(!['finish','save'].includes(p.type)&&!r.sh.some(sh=>sh[0]===p.minute)){
     const next=r.sh.findIndex(sh=>sh[0]>p.minute)
     add(next<0?r.sh.length:next,p)
    }
   }else if(index>=0&&index<=r.sh.length){
    if(p.shot212){
     if(r.sh[index]?.[0]===p.minute)actions.set(r.sh[index],p)
    }
    else add(index,p)
   }
  }
  function add(i,p){
   const marker=[p.minute,0,p.x,p.y,null,-1]
   if(!extra.has(i))extra.set(i,[])
   extra.get(i).push(marker)
   actions.set(marker,p)
  }
  const rows=r.sh.flatMap((sh,i)=>[...(extra.get(i)??[]),sh])
  rows.push(...(extra.get(r.sh.length)??[]))
  return {rows,actions}
 }
 function highlights(i){
  const r=g.reports78[i]
  if(r?.v!==9||!r.sh?.length)return
  const [us,them]=r.styles212??[0,3]
  const track={park215:r.park215,sh:r.sh,goals:r.goals,plays:r.plays,out:r.out,sq:r.pr,ids:r.ids212??[-1,-1]}
  const a={track,us:r.score[0],them:r.score[1],plan:{us,them},start:r.start212??true,off:!!r.out||r.off,sentOff:r.off}
  open(pop,a,[r.us,r.them],()=>{},r)
 }
 function open(root,a,names,back,report){
  const s=a.track
  const {rows:shots,actions}=report?timeline(report):{rows:s.sh,actions:new Map()}
  // Ghép từ cuối để phân biệt hai bàn cùng phút, kể cả khi danh sách bị cắt.
  const goals=new Map(),remaining=[...(s.goals??[])]
  for(let i=shots.length-1;i>=0;i--){
   const sh=shots[i]
   if(sh[5]!==2)continue
   const j=remaining.findLastIndex(g=>g[0]===sh[0]&&g[1]===sh[1])
   if(j>=0)goals.set(sh,remaining.splice(j,1)[0])
  }
  function personal(sh){
   const goal=goals.get(sh)
   return actions.has(sh)||sh[1]===0&&(goal?.[2]===g.name||goal?.[3]===g.name)
  }
  const trigger=document.activeElement
  // Thẻ đỏ được ghi trong nhật ký pha bóng, còn thay người dùng s.out.
  const redMinute=a.sentOff?s.plays?.find(p=>p.msg?.includes('🟥'))?.minute:null
  const results=['Chệch đích','Trúng đích','Vào lưới']
  // Giữ chỉ số gốc để tra cảnh, tỷ số và các bàn trùng phút.
  const groups=[
   ...(report?[
    ['Toàn trận',()=>true],
    ['Pha của bạn',personal],
    ['Cứu thua',sh=>sh[5]===1],
    ['Bỏ lỡ ≥ 0,30 xG',sh=>sh[5]!==2&&sh[4]>=30]
   ]:[]),
   [report?'Tất cả cú sút':'Tất cả',sh=>sh[5]>=0],
   ['Bàn thắng',sh=>sh[5]===2],
   ['Trúng đích (kể cả bàn)',sh=>sh[5]>0],
   ['Chệch đích',sh=>sh[5]===0],
   ...names.map((name,team)=>[name,sh=>sh[5]>=0&&sh[1]===team])
  ].map(([label,test])=>({label,ids:shots.flatMap((sh,i)=>test(sh)?[i]:[])}))
  const saved=document.createDocumentFragment(),scroll=pop.scrollTop
  saved.append(...root.childNodes)
  const dots=shots.map(([m,team,x,y,,out],i)=>
   `<button data-shot="${i}" class="team210-${team} ${out<0?'action212':'out210-'+out}" style="left:${x}%;top:${y}%" aria-label="Cú ${i+1}, phút ${m}, ${esc(names[team])}, ${results[out]??'Xử lý cá nhân'}"></button>`).join('')
  root.innerHTML=`${report?'<h2 id="title80" class="heading212">Highlight sau trận</h2>':''}<section id="tape210">
   <div class="row"><b id="index210"></b><button id="back210">${report?'Quay lại':'Trở lại trận'}</button></div>
   <div class="clubs210"><b>${esc(names[0])} <span class="dir214">→</span></b><strong id="score210"></strong><b><span class="dir214">←</span> ${esc(names[1])}</b></div>
   ${stadium215.stands(s.park215)}${broadcast.field()}${crowd216.controls()}
   <div class="row"><b id="result210"></b><strong id="xg210"></strong></div>
   <div id="detail210"></div>
   <input id="seek210" aria-label="Tua pha bóng" type="range" min="0" max="1000">
   <div class="controls210">
    <button id="prev210" aria-label="Cú sút trước">‹</button>
    <button id="play210"></button><button id="slow210" aria-label="Tốc độ phát"></button>
    <button id="next210" aria-label="Cú sút sau">›</button>
   </div>
   <div class="camera214"><button class="angle214"></button><button class="zoom214"></button></div>
   <div class="filters211">
    <select id="filter211" aria-label="${report?'Lọc highlight':'Lọc cú sút'}">${groups.map(({label,ids},i)=>
     `<option value="${i}" ${ids.length?'':'disabled'}>${esc(label)} (${ids.length})</option>`).join('')}</select>
    <button id="series211" aria-pressed="false">Phát chuỗi</button>
   </div>
   ${report?'<button id="vote212" aria-pressed="false"></button><small id="status212" role="status"></small>':''}
   <div class="strip210" aria-label="Các cú sút theo phút">${shots.map(([m,team,,,,out],i)=>
    `<button class="team210-${team}" data-shot="${i}">${out===2?'⚽ ':''}${m}′</button>`).join('')}</div>
   <div class="map210" role="group" aria-label="Chọn vị trí sút">${dots}</div>
   <small>Chọn chấm để xem lại · Chấm đặc là bàn thắng, nét đứt là cú sút chệch.${report?' Ô vuông là pha xử lý không có cú sút.':''}</small>
  </section>`
  pop.scrollTop=0
  const tape=$('tape210'),svg=tape.querySelector('.field79'),buttons=[...tape.querySelectorAll('[data-shot]')]
  const play=$('play210'),seek=$('seek210'),slow=$('slow210')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const series=$('series211'),filter=$('filter211')
  let ids=groups[0].ids,position,continuous=false,hold=0
  function setSeries(on){
   continuous=on
   series.setAttribute('aria-pressed',String(on))
   series.textContent=on?'Dừng chuỗi':'Phát chuỗi'
  }
  const sound=crowd216.session(tape,s)
  let draw,cue,time,frame=0,last=0,speed=.5,playing=false
  function render(t){
   time=t;seek.value=Math.round(t*1000)
   draw(t)
   play.textContent=playing?'Dừng':t===1&&!continuous?'Xem lại':'Phát'
  }
  function tick(now){
   frame=0
   if(!playing||!pop.open||!tape.isConnected||(!report&&L()?.live!==a))return
   const dt=last&&!document.hidden?Math.min(100,now-last):0
   last=now
   const t=Math.min(1,time+dt*speed/2400)
   cue(time,t)
   if(t===1){
    // Giữ khung cuối để người xem thấy bóng vào lưới trước khi chuyển pha.
    if(continuous&&position<ids.length-1){
     if(time<1)render(1)
     else hold+=dt
     if(hold>=600)return select(position+1)
     frame=requestAnimationFrame(tick)
     return
    }
    playing=false
    sound.tail()
    setSeries(false)
   }
   render(t)
   if(playing)frame=requestAnimationFrame(tick)
  }
  function run(on,t){
   last=0;hold=0;playing=on
   sound.activate(on)
   render(t)
   if(on&&!frame)frame=requestAnimationFrame(tick)
  }
  const vote=tape.querySelector('#vote212')
  function showVote(){
   const picked=report.vote212===ids[position]
   vote.setAttribute('aria-pressed',String(picked))
   vote.textContent=picked?'★ Pha hay nhất trận':'☆ Bình chọn pha hay nhất'
   tape.querySelectorAll('.strip210 button').forEach((b,i)=>b.classList.toggle('best212',i===report.vote212))
  }
  if(report)vote.onclick=()=>{
   const old=report.vote212
   if(old===ids[position])delete report.vote212
   else report.vote212=ids[position]
   const ok=save()
   if(!ok){
    if(old===undefined)delete report.vote212
    else report.vote212=old
   }
   $('status212').textContent=ok?'':'Không lưu được bình chọn.'
   showVote()
  }
  function select(pos){
   sound.stop()
   position=pos
   const i=ids[pos]
   const sh=shots[i],[m,side,,,xg,out]=sh,goal=out===2
   const record=tapes.get(sh)
   const gl=goals.get(sh)
   const action=actions.get(sh)
   const scene=record?.scene??{side,sh,shot:out>=0,goal,onTarget:out>0,scorer:gl?.[2],assist:gl?.[3],action}
   if(report)showVote()
   const match=record?.match??{...a,track:{...s,minute:m},
    off:a.off&&(redMinute??s.out?.[0]??0)<=m,sentOff:a.sentOff&&(redMinute??0)<=m}
   draw=broadcast.director(svg,match,record?.initial)({...scene,review:true})
   $('index210').textContent=(report?'Pha ':'Cú sút ')+(pos+1)+' / '+ids.length
   const score=[a.us,a.them]
   for(const r of shots.slice(i+1))if(r[5]===2)score[r[1]]--
   cue=sound.cue(scene,draw,m,score[0]-score[1],true)
   $('score210').textContent=score.join(' – ')
   $('result210').textContent=m+'′ · '+(out<0?action.label:report&&out===1?'Cứu thua':results[out])
   $('xg210').textContent=out<0?'':(xg/100).toFixed(2)+' xG'
   $('detail210').textContent=[names[side],action&&(out<0?action.msg:action.label),scene.scorer,scene.assist&&'Kiến tạo: '+scene.assist,scene.pen?'Phạt đền':scene.counter?'Phản công':'',!record&&'Tái dựng'].filter(Boolean).join(' · ')
   $('prev210').disabled=pos===0;$('next210').disabled=pos===ids.length-1
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(i===+b.dataset.shot)))
   const strip=tape.querySelector('.strip210'),active=strip.children[i]
   strip.scrollLeft=active.offsetLeft-(strip.clientWidth-active.offsetWidth)/2
   const autoplay=continuous||!reduced.matches
   run(autoplay,autoplay?0:1)
  }
  filter.onchange=()=>{
   const current=ids[position]
   ids=groups[+filter.value].ids
   setSeries(false)
   series.disabled=ids.length<2
   buttons.forEach(b=>{b.hidden=!ids.includes(+b.dataset.shot)})
   select(ids.includes(current)?ids.indexOf(current):0)
  }
  series.disabled=ids.length<2
  series.onclick=()=>{
   setSeries(!continuous)
   if(continuous)select(0)
   else run(false,time)
  }
  buttons.forEach(b=>b.onclick=()=>select(ids.indexOf(+b.dataset.shot)))
  $('prev210').onclick=()=>select(position-1)
  $('next210').onclick=()=>select(position+1)
  play.onclick=()=>{
   if(time===1&&!continuous)sound.stop()
   run(!playing,time===1&&!continuous?0:time)
  }
  seek.oninput=()=>run(false,+seek.value/1000)
  const rate=()=>{slow.textContent=speed+'×'}
  slow.onclick=()=>{speed=speed===1?.25:speed*2;rate()}
  $('back210').onclick=()=>{
   playing=false;cancelAnimationFrame(frame);sound.activate(false)
   root.replaceChildren(saved)
   if(report)trigger?.focus({preventScroll:true})
   else $('review210').focus({preventScroll:true})
   pop.scrollTop=scroll
   back()
  }
  camera214.bind(tape,()=>draw(time))
  rate()
  if(report&&!reduced.matches&&shots.length>1)setSeries(true)
  select(report?0:shots.length-1)
  $('back210').focus({preventScroll:true})
 }
 return {remember,open,link,highlights}
})()
