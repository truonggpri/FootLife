// V0.21.3 • Mỗi khung hình chỉ phụ thuộc cảnh và thời điểm trên thanh tua.
const motion213=(()=>{
 const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x))
 function step(t,start,end){
  const u=clamp((t-start)/(end-start),0,1)
  return u*u*(3-2*u)
 }
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 // Hai tay và găng sau số áo. Hệ tọa độ cục bộ hướng về điểm chạm bóng.
 const kit='<g class="dive213" visibility="hidden"><path d="M-6 -4L-27 -6M-6 4L-27 6" stroke="#142332" stroke-width="7" stroke-linecap="round"/><path d="M3 -8L27 -6M3 8L27 6" stroke="white" stroke-width="6"/><path d="M26 -6H32M26 6H32" stroke="#ffea8a" stroke-width="9" stroke-linecap="round"/></g>'
 function plan({points,from,side,shooter,helper,keeper,scene,route,kind,pen,lane,hidden}){
  const sign=side?-1:1,base=side*11,goal=[360+sign*336,228]
  const shot=scene.shot,parry=shot&&scene.corner&&scene.onTarget&&!scene.goal
  const segments=route.length-1,contact=parry?1-1/segments:1
  const kick=shot?contact-1/segments:1
  const attack=points[shooter],locked=new Set([keeper,shooter,helper,hidden])
  // Giữ người làm tường ở điểm nhận bóng trong các pha ban bật và bóng dài.
  if(kind==='onetwo'||kind==='long'){
   for(let i=base+1;i<base+11;i++){
    if(route.some(b=>dist([points[i][0]+sign*14,points[i][1]+9],b)<1))locked.add(i)
   }
  }
  const defenders=[],runners=[]
  points.forEach((q,i)=>{
   if(locked.has(i)||i%11===0)return
   if(Math.floor(i/11)!==side)defenders.push(i)
   else runners.push(i)
  })
  // Người gần nhất chặn hướng sút, người thứ hai theo chân chạy chỗ.
  defenders.sort((i,j)=>dist(points[i],attack)-dist(points[j],attack))
  runners.sort((i,j)=>sign*(points[j][0]-points[i][0]))
  const [press,mark,cover]=defenders,[runner,wide]=runners
  const flank=points[runner][1]<228?-1:1
  const channel=kind==='cross'?-lane:flank
  const runTo=[clamp(attack[0]+sign*36,112,608),228+channel*(kind==='cross'?42:82)]
  const block=mix(attack,goal,Math.min(.6,40/Math.max(1,dist(attack,goal))))
  const dive=shot&&(scene.goal||scene.onTarget)
  // Bàn thắng có thể đến từ cú sút khiến thủ môn lỡ đà hoặc phản ứng muộn.
  const late=scene.goal&&!pen&&Math.abs(attack[1]-228)>45
  const direction=scene.goal&&!late?-lane:lane
  const ready=[360+sign*(pen?324:312),228+(pen?0:clamp((attack[1]-228)*.07,-8,8))]
  const reach=[360+sign*300,228+direction*6]
  const angle=Math.atan2(direction*20,sign*26)*180/Math.PI
  const arrival=points.map((q,i)=>{
   // Người nhận đường chuyền đến điểm hẹn khi bóng tới.
   const touch=route.findIndex(b=>dist(q,b)<24)
   if(i===shooter&&shot)return kick
   if(touch>0&&i>=base&&i<base+11)return touch/segments
   return .72+(i*7%9)*.03
  })
  function sample(t){
   const reaction=late?.62:.12
   const phase=dive?step(t,kick+(contact-kick)*reaction,contact)*(late?.58:1):0
   const pos=points.map((q,i)=>{
    const end=arrival[i],delay=Math.min(end*.22,(i*5%7)*.02)
    const u=step(t,delay,end),v=4*u*(1-u)
    const xy=mix(from[i],q,u)
    if(i%11!==0&&i!==shooter)xy[1]+=v*(i%2?1:-1)*Math.min(22,dist(from[i],q)*.18)
    return xy
   })
   if(!pen&&!scene.setup){
    const surge=step(t,.08,shot?kick+.16:.94)
    const support=step(t,.22,1)
    pos[runner]=mix(pos[runner],runTo,surge)
    pos[runner][1]+=channel*28*4*surge*(1-surge)
    pos[wide]=mix(pos[wide],[runTo[0]-sign*86,228-channel*144],support*.78)
    pos[press]=mix(pos[press],block,step(t,.05,shot?kick+.08:.84))
    pos[mark]=mix(pos[mark],[pos[runner][0]+sign*34,pos[runner][1]-channel*14],step(t,.16,.96))
    pos[cover]=mix(pos[cover],mix(block,goal,.5),support*.85)
   }
   if(shot){
    const set=mix(from[keeper],ready,step(t,0,kick))
    pos[keeper]=mix(set,reach,phase)
    pos[keeper][0]-=sign*7*Math.sin(Math.PI*phase)
   }
   // Tách các cầu thủ đứng sát nhau, giữ nguyên người chạm bóng.
   if(!pen)for(let i=1;i<22;i++){
    if(i===hidden)continue
    for(let j=0;j<i;j++){
     if(j===hidden||locked.has(i)&&locked.has(j))continue
     const a=pos[i],b=pos[j],dx=a[0]-b[0],dy=a[1]-b[1]
     const gap=i===keeper||j===keeper?33+12*phase:31
     if(Math.abs(dx)>=gap||Math.abs(dy)>=gap)continue
     const d=Math.hypot(dx,dy)
     if(d>=gap)continue
     const push=(gap-d)*step(t,0,.14)/(locked.has(i)||locked.has(j)?1:2)
     const x=d?dx/d*push:0,y=d?dy/d*push:push
     if(!locked.has(i)){a[0]+=x;a[1]+=y}
     if(!locked.has(j)){b[0]-=x;b[1]-=y}
    }
   }
   for(const xy of pos){xy[0]=clamp(xy[0],37,683);xy[1]=clamp(xy[1],39,417)}
   return {pos,phase}
  }
  return {sample,angle,runner,wide,press,mark,cover,kick,contact}
 }
 return {kit,plan}
})()
