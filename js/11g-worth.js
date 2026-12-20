// V0.19.5 • Giá trị theo tài năng và thành tích.
// value() = cơ bản (OVR, tuổi, phong độ, đội tuyển) × tài năng trẻ × thành tích × danh tiếng.
// Tài năng trẻ: 1 + 0,12 × (24 − tuổi), từ 17 tuổi trở xuống tối đa ×1,84; từ 24 tuổi là ×1. Áp dụng cả cầu thủ AI.
// Thành tích: bàn + 0,6 × kiến tạo mỗi trận so với mức chuẩn theo vị trí, hoặc điểm trung bình so với 6,8,
//   nhân độ mạnh giải (V.League 0,25 → Premier League 1). Tính dần theo số trận (đủ 10 trận mới tính hết),
//   mùa trước góp nửa trọng số (g.worth195 = {n, gl, as, rt} chốt khi sang mùa).
// Danh tiếng: M().rep trên 40 cộng tới ×1,2.
const worth195=(()=>{
 const NORM=[.5,.3,.1,.1],GAMES=10,KMAX=2.5,KMIN=-.2
 const cap=(n,a,b)=>Math.max(a,Math.min(b,n))
 const youth=age=>1+cap(24-age,0,7)*.12
 const strong=c=>{const n=teams[c].length;let s=0;for(let t=0;t<n;t++)s+=worldStrength(c,t);return cap((s/n-55)/25,.25,1)}
 // Tổng mùa này từ các trận đã đá (giải và cúp).
 function season(){
  const rows=matches71().filter(m=>m.rating!=null)
  let gl=0,as=0,rt=0
  for(const m of rows){
   const hits=m.hits||0
   gl+=(g.pos===0?hits:0)+(m.gl||0)
   as+=g.pos===0?(m.ast||0):g.pos===1?hits:0
   rt+=m.rating
  }
  return {n:rows.length,gl,as,rt}
 }
 const valid=x=>x&&[x.n,x.gl,x.as,x.rt].every(v=>Number.isFinite(v)&&v>=0)
 // Hệ số thành tích và các thành phần để hiển thị.
 function form(){
  const now=season(),old=valid(g.worth195)?g.worth195:{n:0,gl:0,as:0,rt:0}
  const n=now.n+old.n*.5
  if(!n||!pro())return {k:0,w:0,mul:1,n:now.n,gl:now.gl,as:now.as}
  const gl=now.gl+old.gl*.5,as=now.as+old.as*.5,rt=now.rt+old.rt*.5
  const c=(gl+.6*as)/n,kg=(c/NORM[g.pos]-1)*.35,kr=(rt/n-6.8)*.25
  let k=g.pos>=2?Math.max(kr,Math.min(kg,kr+.3)):Math.max(kg,kr)
  if(k>0)k*=strong(pro())
  k=cap(k,KMIN,KMAX)
  const w=Math.min(1,n/GAMES)
  return {k,w,mul:1+w*k,n:now.n,gl:now.gl,as:now.as}
 }
 const fame=()=>1+cap(((M()?.rep??40)-40)/60,0,1)*.2
 const factor=()=>youth(g.age)*form().mul*fame()
 // Chốt thành tích mùa vừa xong trước khi sang mùa.
 function close(){if(pro())g.worth195=season()}
 const x=v=>'×'+v.toFixed(2).replace('.',',')
 function note(){
  const f=form()
  return '<small class=worth195>Tài năng trẻ '+x(youth(g.age))+' • Thành tích '+x(f.mul)+(f.n?' ('+f.gl+' bàn, '+f.as+' kiến tạo / '+f.n+' trận)':'')+' • Danh tiếng '+x(fame())+'</small>'
 }
 function validate(p){
  const s=p.worth195
  if(s!==undefined&&!(valid(s)&&Number.isInteger(s.n)&&s.n<=200&&s.gl<=400&&s.as<=400&&s.rt<=2000))throw Error()
 }
 return {youth,form,fame,factor,close,note,validate,season,strong}
})()
