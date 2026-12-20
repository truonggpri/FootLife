// V0.19.1 • Sân 2D chạy theo lối chơi.
// Đội hình và đường bóng trên sân 2D theo bản sắc tấn công (style190) của từng đội, lưu ở s.ids khi bóng lăn.
// Ban bật: khối đội hình hẹp, nhiều đường chuyền ngắn sát đất trước cú sút.
// Tạt cánh: dàn rộng, cầu thủ chạy biên, bóng tạt bổng từ đường biên ngang.
// Phản công: lùi sâu khi không có bóng, đẩy nhanh từ phần sân nhà với một người chạy dài.
// Bóng dài: đội hình kéo giãn, bóng phất cao từ hậu vệ cho người làm tường đánh đầu chỉnh.
// Sút xa: dâng cao áp đặt, người hỗ trợ đứng xa, cú sút bay căng.
// Chỉ đọc dữ liệu đã có (bản sắc, phút, làn tấn công), không gọi Math.random: hình ảnh không đổi kết quả trận.
const pitch191=(()=>{
 const mid=228
 // Bản sắc hai đội của trận: s.ids lưu khi bắt đầu, trận cũ suy lại từ đối thủ.
 const ids=s=>Array.isArray(s?.ids)&&s.ids.length===2?s.ids.map(x=>Number.isInteger(x)&&x>=0&&x<5?x:-1):style190.pair()
 // Dịch chuyển khối đội hình theo bản sắc. side là đội đang tấn công trong cảnh.
 function shape(points,id2,side){
  for(let t=0;t<2;t++){
   const id=id2[t],dir=t?-1:1,attack=t===side
   if(!(id>=0))continue
   const team=points.slice(t*11+1,t*11+11),mean=team.reduce((n,q)=>n+q[0],0)/team.length
   team.forEach(q=>{
    if(id===0){q[1]=mid+(q[1]-mid)*.84;if(attack)q[0]+=dir*12}
    else if(id===1){q[1]=mid+(q[1]-mid)*1.16;if(attack&&Math.abs(q[1]-mid)>120)q[0]+=dir*28}
    else if(id===2){if(!attack)q[0]-=dir*38;else if((q[0]-mean)*dir>0)q[0]+=dir*30}
    else if(id===3)q[0]=mean+(q[0]-mean)*1.2
    else if(id===4&&attack)q[0]+=dir*24
   })
  }
  return points
 }
 // Đường bóng của cú sút do đồng đội thực hiện (không phải pha của bạn, không phải phạt đền).
 // Trả về {route,lift} hoặc null để giữ cách vẽ cũ. lift là độ bổng của từng đoạn.
 function shot(id,c){
  const {sign,lane,from,end,start,points,helper,side,m}=c,at=i=>[points[i][0]+sign*14,points[i][1]+9]
  const near=Math.abs(from[0]-360)>=180
  const mate=side*11+5+(m%2)
  if(id===0){
   points[helper]=[from[0]-sign*72,from[1]-lane*34]
   if(mate!==helper&&mate!==c.shooter)points[mate]=[from[0]-sign*150,from[1]+lane*24]
   return {route:[start,at(mate),at(helper),from,end],lift:[3,3,3,7],kind:'onetwo'}
  }
  if(id===1&&near){
   points[helper]=[360+sign*300,mid+lane*168]
   return {route:[start,at(helper),from,end],lift:[5,26,9],kind:'cross'}
  }
  if(id===2){
   points[helper]=[from[0]-sign*170,from[1]-lane*80]
   return {route:[[360-sign*170,mid-lane*50],at(helper),from,end],lift:[4,6,9],kind:'run'}
  }
  if(id===3){
   const back=side*11+2
   points[helper]=[from[0]-sign*36,from[1]+lane*28]
   return {route:[at(back),at(helper),from,end],lift:[30,5,9],kind:'long'}
  }
  if(id===4){
   points[helper]=[from[0]-sign*92,from[1]+lane*60]
   return {route:[start,at(helper),from,end],lift:[4,5,15],kind:'drive'}
  }
  return null
 }
 // Pha triển khai không có cú sút: bóng đi theo bản sắc của đội cầm bóng.
 function build(id,c){
  const {sign,lane,origin,points,helper,shooter,side,m}=c,at=i=>[points[i][0]+sign*14,points[i][1]+9]
  if(id===0){
   const mate=side*11+5+(m%2)
   return mate===helper||mate===shooter?null:{route:[origin,at(mate),at(helper),at(shooter)],lift:[3,3,3],kind:'onetwo'}
  }
  if(id===1){
   points[helper]=[points[helper][0],mid+lane*175]
   return {route:[origin,at(helper),at(shooter)],lift:[4,24],kind:'cross'}
  }
  if(id===3)return {route:[origin,at(shooter)],lift:[30],kind:'long'}
  return null
 }
 return {ids,shape,shot,build}
})()
