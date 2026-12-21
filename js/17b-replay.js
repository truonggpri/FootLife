// Băng hình chỉ tồn tại trong phiên chơi. Sau khi tải lại, dựng từ s.sh và s.goals.
const replay210=(()=>{
 const tapes=new WeakMap()
 function remember(a,scene,initial){
  tapes.set(scene.sh,{scene,initial,match:{...a,plan:{...a.plan},track:{...a.track}}})
 }
 function open(root,a,names,back){
  const s=a.track,shots=s.sh
  // Thẻ đỏ được ghi trong nhật ký pha bóng, còn thay người dùng s.out.
  const redMinute=a.sentOff?s.plays?.find(p=>p.msg?.includes('🟥'))?.minute:null
  const results=['Chệch đích','Trúng đích','Vào lưới']
  // Giữ chỉ số gốc để tra cảnh, tỷ số và các bàn trùng phút.
  const groups=[
   ['Tất cả',()=>true],
   ['Bàn thắng',sh=>sh[5]===2],
   ['Trúng đích (kể cả bàn)',sh=>sh[5]>0],
   ['Chệch đích',sh=>sh[5]===0],
   ...names.map((name,team)=>[name,sh=>sh[1]===team])
  ].map(([label,test])=>({label,ids:shots.flatMap((sh,i)=>test(sh)?[i]:[])}))
  const saved=document.createDocumentFragment(),scroll=pop.scrollTop
  saved.append(...root.childNodes)
  const dots=shots.map(([m,team,x,y,,out],i)=>
   `<button data-shot="${i}" class="team210-${team} out210-${out}" style="left:${x}%;top:${y}%" aria-label="Cú ${i+1}, phút ${m}, ${esc(names[team])}, ${results[out]}"></button>`).join('')
  root.innerHTML=`<section id="tape210">
   <div class="row"><b id="index210"></b><button id="back210">Trở lại trận</button></div>
   <div class="clubs210"><b>${esc(names[0])} →</b><strong id="score210"></strong><b>← ${esc(names[1])}</b></div>
   ${broadcast.field()}
   <div class="row"><b id="result210"></b><strong id="xg210"></strong></div>
   <div id="detail210"></div>
   <input id="seek210" aria-label="Tua pha bóng" type="range" min="0" max="1000">
   <div class="controls210">
    <button id="prev210" aria-label="Cú sút trước">‹</button>
    <button id="play210"></button><button id="slow210" aria-label="Tốc độ phát"></button>
    <button id="next210" aria-label="Cú sút sau">›</button>
   </div>
   <div class="filters211">
    <select id="filter211" aria-label="Lọc cú sút">${groups.map(({label,ids},i)=>
     `<option value="${i}" ${ids.length?'':'disabled'}>${esc(label)} (${ids.length})</option>`).join('')}</select>
    <button id="series211" aria-pressed="false">Phát chuỗi</button>
   </div>
   <div class="strip210" aria-label="Các cú sút theo phút">${shots.map(([m,team,,,,out],i)=>
    `<button class="team210-${team}" data-shot="${i}">${out===2?'⚽ ':''}${m}′</button>`).join('')}</div>
   <div class="map210" role="group" aria-label="Chọn vị trí sút">${dots}</div>
   <small>Chọn chấm để xem lại · Chấm đặc là bàn thắng, nét đứt là cú sút chệch.</small>
  </section>`
  pop.scrollTop=0
  const tape=$('tape210'),svg=tape.querySelector('svg'),buttons=[...tape.querySelectorAll('[data-shot]')]
  const play=$('play210'),seek=$('seek210'),slow=$('slow210')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const series=$('series211'),filter=$('filter211')
  let ids=groups[0].ids,position,continuous=false,hold=0
  function setSeries(on){
   continuous=on
   series.setAttribute('aria-pressed',String(on))
   series.textContent=on?'Dừng chuỗi':'Phát chuỗi'
  }
  let draw,time,frame=0,last=0,speed=.5,playing=false
  function render(t){
   time=t;seek.value=Math.round(t*1000)
   draw(t)
   play.textContent=playing?'Dừng':t===1&&!continuous?'Xem lại':'Phát'
  }
  function tick(now){
   frame=0
   if(!playing||!pop.open||!tape.isConnected||L()?.live!==a)return
   const dt=last&&!document.hidden?Math.min(100,now-last):0
   last=now
   const t=Math.min(1,time+dt*speed/2400)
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
    setSeries(false)
   }
   render(t)
   if(playing)frame=requestAnimationFrame(tick)
  }
  function run(on,t){
   last=0;hold=0;playing=on
   render(t)
   if(on&&!frame)frame=requestAnimationFrame(tick)
  }
  function select(pos){
   position=pos
   const i=ids[pos]
   const sh=shots[i],[m,side,,,xg,out]=sh,goal=out===2
   const record=tapes.get(sh)
   // Ghép từ cuối để phân biệt hai bàn cùng phút, kể cả khi danh sách bị cắt.
   const later=shots.slice(i+1).filter(r=>r[0]===m&&r[1]===side&&r[5]===2).length
   const gl=goal?s.goals?.filter(r=>r[0]===m&&r[1]===side).at(-1-later):null
   const scene=record?.scene??{side,sh,shot:true,goal,onTarget:out>0,scorer:gl?.[2],assist:gl?.[3]}
   const match=record?.match??{...a,track:{...s,minute:m},
    off:a.off&&(redMinute??s.out?.[0]??0)<=m,sentOff:a.sentOff&&(redMinute??0)<=m}
   draw=broadcast.director(svg,match,record?.initial)({...scene,review:true})
   $('index210').textContent='Cú sút '+(pos+1)+' / '+ids.length
   const score=[a.us,a.them]
   for(const r of shots.slice(i+1))if(r[5]===2)score[r[1]]--
   $('score210').textContent=score.join(' – ')
   $('result210').textContent=m+'′ · '+results[out]
   $('xg210').textContent=(xg/100).toFixed(2)+' xG'
   $('detail210').textContent=[names[side],scene.scorer,scene.assist&&'Kiến tạo: '+scene.assist,scene.pen?'Phạt đền':scene.counter?'Phản công':'',!record&&'Tái dựng'].filter(Boolean).join(' · ')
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
  play.onclick=()=>run(!playing,time===1&&!continuous?0:time)
  seek.oninput=()=>run(false,+seek.value/1000)
  const rate=()=>{slow.textContent=speed+'×'}
  slow.onclick=()=>{speed=speed===1?.25:speed*2;rate()}
  $('back210').onclick=()=>{
   playing=false;cancelAnimationFrame(frame)
   root.replaceChildren(saved)
   $('review210').focus({preventScroll:true})
   pop.scrollTop=scroll
   back()
  }
  rate();select(shots.length-1)
  $('back210').focus({preventScroll:true})
 }
 return {remember,open}
})()
