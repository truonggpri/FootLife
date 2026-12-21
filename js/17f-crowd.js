// V0.21.6 • Tổng hợp tại máy, không lấy mẫu ngẫu nhiên từ mô phỏng trận.
const crowd216=(()=>{
 const rate=16000,clips=new Map()
 const sine=Float32Array.from({length:2048},(_,i)=>Math.sin(i*Math.PI/1024))
 const supported=!!(window.AudioContext||window.webkitAudioContext)
 let volume=Number(read('fl-volume216')??55),current=null
 if(!Number.isFinite(volume)||volume<0||volume>100)volume=55
 audioOn=supported&&read('fl-sound216')==='1'
 // Chuẩn bị dần giữa các khung hình. Nếu cần phát sớm, hoàn tất phần còn lại.
 const pending=new Map()
 let warming=false
 function buffer(ctx,kind,partial=false){
  if(clips.has(kind))return clips.get(kind)
  if(!pending.has(kind))pending.set(kind,synthesize(ctx,kind))
  const job=pending.get(kind)
  do{
   const step=job.next()
   if(step.done){
    pending.delete(kind)
    clips.set(kind,step.value)
    return step.value
   }
  }while(!partial)
 }
 function warm(){
  warming=false
  if(!audioOn||!ac)return
  const kind=['bed','goal','save','miss','kick','whistle'].find(k=>!clips.has(k))
  if(!kind)return
  buffer(ac,kind,true)
  warming=true
  setTimeout(warm,4)
 }
 function* synthesize(ctx,kind){
  const duration={bed:6,goal:3.2,save:1.6,miss:1.3,kick:.24,whistle:.52}[kind]
  const b=ctx.createBuffer(2,Math.round(rate*duration),rate)
  const tau=2*Math.PI,bed=kind==='bed',goal=kind==='goal'
  const rand=seeded(216+b.length)
  for(let ch=0;ch<2;ch++){
   const data=b.getChannelData(ch)
   // Nhiều giọng lệch cao độ, thời điểm và vị trí. Khi bỏ lỡ, cao độ hạ dần.
   if(kind!=='kick'&&kind!=='whistle'){
    const count=bed?48:64
    for(let v=0;v<count;v++){
     if(v%6===0)yield
     const start=Math.floor(rate*(bed?rand()*duration:rand()*.32))
     const length=Math.floor(rate*(bed ? .4+rand()*1.7:(.36+.64*rand())*(duration-.32)))
     const freq=(bed?105:goal?185:150)*(1+rand()*1.05)
     const wobble=rand()*2048,amp=(.3+rand()*.7)*(bed ? .064 : .08)
     let phase=rand()*2048,pos=start
     for(let j=0;j<length;j++){
      const u=j/length
      const pitch=bed?1:goal?1+.26*Math.min(1,u*4)-.13*u:1.25-.48*u
      phase+=2048*freq/rate*(pitch+.028*sine[(wobble+j*.68)&2047])
      const voice=sine[phase&2047],harmonic=sine[(phase*2)&2047]
      const env=Math.min(1,u*10,(1-u)*4)
      data[pos]+=amp*env*(.44*voice+.62*harmonic+voice*harmonic)
      if(++pos===data.length)pos=0
     }
    }
    // Các tràng vỗ tay ngắn, dày hơn sau bàn thắng.
    for(let k=0;k<(bed?110:goal?240:55);k++){
     if(k%60===0)yield
     const start=Math.floor(rand()*(data.length-1200)),amp=.08+rand()*.19
     for(let j=0;j<1200;j++)data[start+j]+=amp*(rand()-.5)*Math.exp(-j/208)
    }
   }
   let low=0,mid=0,phase=0
   for(let i=0;i<data.length;i++){
    if(i%16384===0)yield
    const t=i/rate,u=t/duration,white=rand()*2-1
    mid+=.42*(white-mid);low+=.06*(white-low)
    if(kind==='kick'){
     phase+=tau*(69+137*Math.exp(-t*45))/rate
     data[i]=(.75*Math.sin(phase)+.45*white*Math.exp(-t*72))*Math.exp(-t*23)
    }else if(kind==='whistle'){
     phase+=tau*(1960+42*Math.sin(t*77))/rate
     data[i]=(.16*Math.sin(phase)+.10*Math.sin(phase*1.048))*(t>.18&&t<.25?0:1)
    }else{
     const swell=bed ? .86+.14*Math.sin(2*tau*u):Math.min(1,t*7)*(1-u*u)
     data[i]=Math.tanh((data[i]+(mid-low)*.5)*swell)
    }
    if(!bed)data[i]*=Math.min(1,i/100,(data.length-i)/900)
   }
  }
  return b
 }
 // Ước lượng sức cổ vũ theo đội thực hiện pha bóng và thời điểm trận đấu.
 function mix(scene,site,minute,margin,momentum,derby){
  const backing=site*(scene.side===1?-1:1)
  const late=minute>=75&&Math.abs(margin)<=1
  const bed=.16+(derby ? .045:0)+(late ? .04:0)+Math.min(60,Math.abs(momentum||0))*.001+(scene.shot ? .07:0)
  const kind=scene.goal?'goal':scene.onTarget?'save':'miss'
  const level=scene.goal ? .73+.2*backing+(late ? .1:0):scene.onTarget ? .51-.1*backing:.34+.08*backing
  return {bed,kind,level}
 }
 function controls(){
  return `<div class="sound216"><button class="toggle216" type="button"></button><input aria-label="Âm lượng sân vận động" type="range" min="0" max="100" step="5"><output></output></div>`
 }
 function refresh(){
  soundIcon()
  const bar=pop.querySelector('.sound216')
  if(!bar)return
  const button=bar.querySelector('button'),slider=bar.querySelector('input')
  button.textContent=!supported?'Không hỗ trợ':audioOn?'Âm thanh bật':'Âm thanh tắt'
  button.disabled=slider.disabled=!supported
  button.setAttribute('aria-pressed',String(audioOn))
  slider.value=volume
  bar.querySelector('output').textContent=volume+'%'
 }
 function unlock(){
  if(!audioOn)return
  try{
   ac??=new (window.AudioContext||window.webkitAudioContext)()
   if(!warming&&clips.size<6){warming=true;setTimeout(warm,0)}
   if(ac.state==='suspended')ac.resume().catch(()=>{})
  }catch{audioOn=false;refresh()}
 }
 function persist(){
  try{
   localStorage.setItem('fl-sound216',audioOn?'1':'0')
   localStorage.setItem('fl-volume216',volume)
  }catch{}
  refresh()
  current?.sync()
 }
 function toggle(){
  audioOn=supported&&!audioOn
  if(audioOn&&!volume)volume=55
  unlock();persist()
 }
 function session(owner,track){
  let bus,background,timer,running=false,level=.15
  const sources=new Set()
  function stop(){
   clearTimeout(timer)
   if(!bus)return
   const now=ac.currentTime
   bus.gain.cancelScheduledValues(now)
   bus.gain.setTargetAtTime(0,now,.008)
   for(const src of sources)src.stop(now+.05)
   sources.clear()
   bus=background=null
  }
  function play(kind,gain){
   if(!bus)return
   const src=ac.createBufferSource(),amp=ac.createGain()
   src.buffer=buffer(ac,kind)
   src.loop=kind==='bed'
   amp.gain.value=gain
   src.connect(amp);amp.connect(bus)
   sources.add(src)
   src.onended=()=>{sources.delete(src);src.disconnect();amp.disconnect()}
   src.start()
   return amp
  }
  function sync(){
   if(current!==player)return
   if(!running||!audioOn||!volume||document.hidden||!owner.isConnected||!pop.open)return stop()
   if(!ac)return
   try{
    if(!bus){
     bus=ac.createGain();bus.gain.value=0;bus.connect(ac.destination)
     background=play('bed',level)
    }
    bus.gain.setTargetAtTime(.68*volume/100,ac.currentTime,.025)
   }catch{stop()}
  }
  function tail(){
   if(current!==player)return
   running=false
   if(!bus)return
   background.gain.setTargetAtTime(0,ac.currentTime,.18)
   timer=setTimeout(stop,3300)
  }
  function activate(on){
   clearTimeout(timer)
   if(current!==player){
    current?.stop()
    current=player
    refresh()
   }
   if(on&&background)background.gain.setTargetAtTime(level,ac.currentTime,.12)
   running=on
   if(on)unlock()
   sync()
  }
  // Phát theo các mốc đã vượt qua trên đồng hồ, không theo số lần vẽ lại SVG.
  function cue(scene,draw,minute,margin,replay=false){
   const info=mix(scene,track.park215?.site??track.home??0,minute,margin,track.mo,track.derby)
   level=info.bed
   if(background)background.gain.setTargetAtTime(level,ac.currentTime,.18)
   const span=scene.goal&&!replay ? .42:1
   const strike=draw.kick216*span,impact=draw.contact216*span
   return (before,after)=>{
    if(current!==player||!bus||!scene.shot||after<=before)return
    if((before<strike||before===0&&strike===0)&&after>=strike)play('kick',.52)
    if(before<impact&&after>=impact)play(info.kind,info.level)
   }
  }
  const player={owner,activate,sync,stop,cue,tail,whistle:()=>play('whistle',.37)}
  const bar=owner.querySelector('.sound216')
  if(bar){
   bar.querySelector('button').onclick=toggle
   bar.querySelector('input').oninput=e=>{
    volume=Number(e.target.value)
    audioOn=volume>0
    unlock();persist()
   }
  }
  return player
 }
 function cleanup(){
  if(current&&(!pop.open||!current.owner.isConnected)){
   current.stop()
   current=null
  }
 }
 new MutationObserver(cleanup).observe(pop,{childList:true,attributes:true,attributeFilter:['open']})
 document.addEventListener('visibilitychange',()=>current?.sync())
 window.addEventListener('pagehide',()=>current?.stop())
 window.addEventListener('pageshow',()=>current?.sync())
 return {controls,session,toggle,unlock,buffer,mix}
})()
