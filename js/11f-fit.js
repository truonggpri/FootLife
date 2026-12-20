// V0.19.2 • Độ hợp lối chơi trong chuyển nhượng.
// Mỗi lời mời ghi bản sắc tấn công của CLB (style190) và độ hợp của bạn với lối chơi đó.
// Lời mời mới (không phải ở lại/gia hạn, mượn, học viện, trở về) được chỉnh một lần khi tạo:
//   Rất hợp: lương +8% và hứa vai trò cao hơn một bậc; Hợp: lương +4%; Bình thường: giữ nguyên; Chưa hợp: lương −5%.
// Đến CLB mới, độ tin tưởng ban đầu của HLV (g.c) cộng thêm −6 / 0 / +3 / +6.
// Lưu ở lời mời: d.f192 = 1..4 (Chưa hợp → Rất hợp), chỉ có khi đã chỉnh.
const fit192=(()=>{
 const LABELS=['Chưa hợp','Bình thường','Hợp','Rất hợp']
 const WAGE=[.95,1,1.04,1.08],TRUST=[-6,0,3,6]
 const styleOf=d=>d&&Number.isInteger(d.country)&&Number.isInteger(d.id)?style190.club(d.country*100+d.id,coach193.ahead()):-1
 // Mức độ hợp 0..3, −1 khi không áp dụng (thủ môn, học viện, chưa rõ bản sắc).
 function level(d){
  const s=styleOf(d),f=s>=0?style190.fit(s):null
  return f?LABELS.indexOf(f.label):-1
 }
 const here=d=>pro()&&d.country===pro()&&d.id===L()?.team
 const skip=d=>!d||d.fixed||d.parent||d.yt||d.ln||d.f192||here(d)
 // Chỉnh các lời mời vừa tạo (trước khi ghép với lời mời đã lưu).
 function adjust(out){
  for(const d of out){
   if(skip(d))continue
   const lv=level(d)
   if(lv<0)continue
   d.wage=Math.max(100,Math.round(d.wage*WAGE[lv]/100)*100)
   d.bonus=Math.round(d.wage*.12);d.cup=d.wage*3
   if(lv===3&&d.role>0)d.role--
   d.f192=lv+1
  }
  return out
 }
 const trust=d=>d?.f192?TRUST[d.f192-1]:0
 const icon=s=>style190.icons[s]+' '+style190.names[s]
 // Dòng ngắn trong danh sách lời mời.
 function tag(d){
  const s=styleOf(d)
  if(s<0)return ''
  const lv=d.f192?d.f192-1:level(d)
  return '<br>'+icon(s)+(lv>=0?' • '+LABELS[lv]:'')
 }
 // Khối chi tiết khi xem một lời mời.
 function box(d){
  const s=styleOf(d)
  if(s<0)return ''
  const f=style190.fit(s),lv=d.f192?d.f192-1:level(d)
  const effect=d.f192?['Lương thấp hơn 5% • HLV dè dặt hơn lúc đầu','Không ảnh hưởng điều khoản','Lương cao hơn 4% • HLV tin tưởng hơn lúc đầu','Lương cao hơn 8% • Hứa vai trò cao hơn • HLV tin tưởng ngay'][d.f192-1]:here(d)?'Lối chơi CLB hiện tại':'Không ảnh hưởng điều khoản'
  return '<div class="box fit192"><b>Lối chơi • '+icon(s)+'</b><p>'+style190.blurb[s]+'</p>'+
   (f?'<small>Độ hợp của bạn: <b>'+LABELS[lv]+'</b> ('+(f.d>=0?'+':'')+f.d+') • '+f.keys.join(' · ')+'<br>'+effect+'</small>':'<small>Thủ môn ít bị ảnh hưởng bởi lối chơi.</small>')+'</div>'
 }
 function validate(p){
  for(const d of p.league?.offers??[])if(d&&d.f192!==undefined&&![1,2,3,4].includes(d.f192))throw Error()
 }
 return {LABELS,styleOf,level,adjust,trust,tag,box,validate}
})()
