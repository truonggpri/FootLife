// V0.19.4 • Sút cháy lưới.
// Một lựa chọn thêm trong pha bóng của bạn: chắc chắn ghi bàn. Mỗi trận dùng tối đa 1 lần;
// sau trận đã dùng phải đá thêm 2 trận mới hồi (dùng được 1 lần mỗi 3 trận).
// Không dùng cho pha cứu thua (bóng đang ở phía đối thủ) và khi đã rời sân.
// g.fire194 = {cd: số trận còn phải chờ (0–2), n: số lần đã dùng}; a.track.fire = 1 khi đã dùng trong trận.
const fire194=(()=>{
 const WAIT=2,K=4
 const state=()=>g.fire194??={cd:0,n:0}
 const live=a=>!!a?.track&&a.track.v===9
 // Lý do khóa, rỗng nếu dùng được.
 function lock(a,o){
  if(!live(a)||a.off)return 'Không dùng được lúc này'
  if(a.track.fire)return 'Đã dùng trong trận này'
  if(state().cd>0)return 'Hồi sau '+state().cd+' trận'
  if(o?.kind==='save')return 'Không dùng khi đang phòng ngự khung thành'
  return ''
 }
 const ready=(a,o)=>!lock(a,o)
 function button(a,o,mode){
  if(!live(a))return ''
  const why=lock(a,o)
  return choice('🔥 Sút cháy lưới',why||'100% ghi bàn · Dùng 1 lần mỗi 3 trận',mode==='live'?'':'touchBall('+K+')',!!why).replace('<button ','<button data-k="'+K+'" ')
 }
 function use(a){a.track.fire=1;state().n++}
 // Gọi khi kết thúc mỗi trận của bạn.
 function after(a){
  if(!live(a))return
  const s=state()
  s.cd=a.track.fire?WAIT:Math.max(0,s.cd-1)
 }
 function validate(p){
  const s=p.fire194
  if(s===undefined)return
  if(!s||!Number.isInteger(s.cd)||s.cd<0||s.cd>WAIT||!Number.isSafeInteger(s.n)||s.n<0)throw Error()
 }
 return {K,WAIT,lock,ready,button,use,after,validate,state}
})()
