// Camera sân 2D. Chỉ lưu lựa chọn hiển thị trên thiết bị.
const camera214=(()=>{
 const modes=['film','0','1','goal'],names=['Điện ảnh','Toàn sân','Theo bóng','Sau gôn']
 const levels=[1,1.25,1.5]
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let mode=read('fl-cam'),zoom=Number(read('fl-zoom214'))
 if(!modes.includes(mode))mode='film'
 if(!levels.includes(zoom))zoom=1
 function bind(root,redraw){
  const angle=root.querySelector('.angle214'),scale=root.querySelector('.zoom214')
  function refresh(){
   const current=reduced.matches?'0':mode
   angle.textContent=names[modes.indexOf(current)]
   angle.setAttribute('aria-label','Góc quay: '+angle.textContent+'. Bấm để đổi góc')
   angle.disabled=reduced.matches
   scale.disabled=current==='0'
   scale.textContent=(scale.disabled?1:zoom).toLocaleString('vi-VN')+'×'
   scale.setAttribute('aria-label','Thu phóng: '+scale.textContent+'. Bấm để đổi mức')
  }
  function change(){
   try{localStorage.setItem('fl-cam',mode);localStorage.setItem('fl-zoom214',zoom)}catch{}
   refresh()
   redraw()
  }
  angle.onclick=()=>{mode=modes[(modes.indexOf(mode)+1)%modes.length];change()}
  scale.onclick=()=>{zoom=levels[(levels.indexOf(zoom)+1)%levels.length];change()}
  refresh()
  return refresh
 }
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
 function smooth(t){
  const u=clamp(t,0,1)
  return u*u*(3-2*u)
 }
 // Đưa cầu môn đang bị tấn công xuống cạnh dưới khung hình.
 const project=(turn,x,y)=>turn?[360-turn*(y-228),228+turn*(x-360)]:[x,y]
 function frame({scene,sign,t,slow,celebrating,hero,kick,flight,narrow}){
  if(reduced.matches||mode==='0')return {turn:0,box:[0,0,720,456]}
  const film=mode==='film'
  const reverse=mode==='goal'||film&&scene.goal&&(slow||scene.review)
  const turn=reverse?sign:0
  const close=film&&scene.shot?smooth((t-kick+.3)/.52):0
  const base=reverse?450:narrow?480:mode==='1'?600:660
  const width=(celebrating&&film?310:base+(300-base)*close)/zoom
  const height=width*456/720
  // Lấy mẫu cả hai phía để chuyển hướng êm và tua về đúng khung cũ.
  const [x,y,h]=flight(t),prev=flight(Math.max(0,t-.085)),next=flight(Math.min(1,t+.085))
  const [bx,by]=project(turn,x,y)
  let [cx,cy]=project(turn,x*.6+prev[0]*.16+next[0]*.24,y*.6+prev[1]*.16+next[1]*.24)
  cx=clamp(cx,bx-width*.32,bx+width*.32)
  cy=clamp(cy,by-h-height*.3,by-h+height*.3)
  if(celebrating&&film)[cx,cy]=hero
  const left=reverse?132:0,top=reverse?-132:0
  const box=[clamp(cx-width/2,left,720-left-width),clamp(cy-height/2,top,456-top-height),width,height]
  return {turn,box}
 }
 return {bind,frame,project}
})()
