// V0.18.8 • Chỉ số con quyết định từng tình huống.
// Mỗi lựa chọn trong trận gắn với 1–3 chỉ số con ([nhóm, chỉ số] trong g.attr), suy ra từ nhãn lựa chọn, lời dẫn và kiểu pha.
// Tỉ lệ thành công cộng (trung bình chỉ số − 65) × 0,25, giới hạn −12 … +10. Chỉ số 40 → −6, 90 → +6.
// Chỉ số Thể lực đổi tốc độ tụt thể lực trong trận (matchEngine.start): 30 → ×1,1, 50 → ×1, 90 → ×0,8.
// Không lưu gì thêm: tính lại mỗi lần từ g.attr, nên bản lưu cũ và trận đang đá dở vẫn dùng được.
const facet188=(()=>{
 const REF=65,K=.25,LOW=-12,HIGH=10
 const T=s=>s.toLowerCase()
 const has=(s,...w)=>w.some(x=>s.includes(x))
 // Quy tắc theo vị trí: trả về danh sách [nhóm, chỉ số].
 function pick(label,kind,prompt,pk,k){
  const l=T(label||''),p=T(prompt||'')
  if(k===3)return []
  // Lựa chọn an toàn chung.
  if(l==='chuyền về giữ nhịp'||l==='chuyền cho đồng đội')return [[1,0],[1,3]]
  if(l==='phá bóng ra biên')return g.pos===3?[[3,6],[5,2]]:[[2,4],[5,2]]
  if(l==='đẩy ra phạt góc')return [[3,0],[3,1]]
  if(l==='giữ vị trí giữa khung thành')return [[3,1],[5,2]]
  if(pk&&g.pos===3)return has(l,'đoán','bay sớm')?[[3,0],[5,1]]:[[3,1],[5,2]]
  if(pk)return [[0,5],[5,0]]
  if(kind==='finish'){
   if(has(p,'đá phạt')&&!has(l,'đánh đầu','vô lê'))return [[1,6],[0,6]]
   if(has(l,'đánh đầu'))return [[0,4],[4,5]]
   if(has(l,'vô lê','mu','móc','ngả người','gót'))return [[0,3],[4,3]]
   if(has(l,'sút xa','sút căng','sút qua')||has(p,'20 mét','25 mét','30 mét'))return [[0,2],[0,6]]
   if(has(l,'bồi','đệm','cận thành'))return [[0,0],[0,1]]
   if(has(l,'bấm','lốp','lừa'))return [[0,0],[5,0],[1,4]]
   return [[0,0],[5,0]]
  }
  if(kind==='save'){
   if(has(l,'hàng rào'))return [[3,6],[3,1]]
   if(has(l,'bắt','ôm'))return [[3,2],[3,1]]
   if(has(l,'lao ra','khép góc','chờ','đứng'))return [[3,5],[3,4]]
   if(has(l,'bay người','đổ người','đẩy','phản xạ','cản'))return [[3,0],[3,1]]
   return [[3,1],[3,0]]
  }
  if(g.pos===3){
   if(kind==='pass')return has(l,'ném','ngắn','khống chế')?[[3,3],[1,0]]:[[3,3],[1,1]]
   if(has(l,'đấm','bắt','băng ra','bật cao','ôm'))return [[3,6],[3,4],[4,5]]
   return [[3,1],[3,6]]
  }
  if(kind==='dribble'){
   if(has(l,'chuyền'))return [[1,0],[5,0]]
   if(has(l,'tốc','bứt'))return [[1,4],[4,0]]
   if(has(l,'che','giữ','tì'))return [[1,5],[4,2]]
   return [[1,4],[4,6]]
  }
  if(kind==='pass'){
   if(has(l,'tạt','treo','căng ngang','cột','vẩy'))return [[1,2],[1,3]]
   if(has(l,'phất','dài','chéo sân','vượt tuyến','dọc biên'))return [[1,1],[1,3]]
   if(has(l,'chọc khe','xuyên tuyến','lốp','rót'))return [[1,3],[1,0]]
   if(has(l,'gót','một chạm','bật tường'))return [[1,0],[5,6]]
   return [[1,0],[1,3]]
  }
  // Tranh chấp.
  if(has(l,'chạy','bứt','đua','vượt lên','tốc độ'))return [[4,1],[4,0]]
  if(has(l,'đổ người'))return [[2,4],[5,1]]
  if(has(l,'đánh đầu','bật cao'))return [[0,4],[4,5]]
  if(has(l,'xoạc'))return [[2,2],[2,6]]
  if(has(l,'tắc'))return [[2,6],[2,2]]
  if(has(l,'cắt','chặn','chắn'))return [[2,1],[2,5]]
  if(has(l,'kèm','đeo','theo người','ép'))return [[2,0],[5,2]]
  if(has(l,'bọc','lùi','che'))return [[2,4],[5,2]]
  if(has(l,'việt vị'))return [[2,5],[5,3]]
  if(has(l,'tì vai','giành','tranh'))return [[4,2],[2,3]]
  if(has(l,'cướp','đoạt','áp sát'))return [[2,6],[5,1]]
  return g.pos>=2?[[2,3],[4,2]]:[[4,2],[4,6]]
 }
 const value=list=>list.length?Math.round(list.reduce((n,[a,b])=>n+(g.attr?.[a]?.[b]??REF),0)/list.length):REF
 const bonus=list=>list.length?Math.max(LOW,Math.min(HIGH,Math.round((value(list)-REF)*K))):0
 const text=list=>list.map(([a,b])=>facets[a][b]+' '+Math.round(g.attr?.[a]?.[b]??REF)).join(' · ')
 // Hệ số tụt thể lực theo chỉ số Thể lực.
 const drain=()=>{const v=g.attr?.[4]?.[4]??50;return Math.max(.75,Math.min(1.15,1.25-v/200))}
 const note=(o,k)=>o.facets?.[k]?.length?' · '+text(o.facets[k]):''
 return {pick,bonus,value,text,drain,note}
})()
