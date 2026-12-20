// V0.16.1 • Bảng thống kê mùa.
// Xếp hạng cầu thủ mùa này theo bàn, kiến tạo, bàn + kiến tạo, sạch lưới, điểm trung bình và số trận,
// cho từng giải hoặc gộp cả 9 giải. Dòng của bạn luôn được làm nổi; nếu ngoài top 30 thì hiện thêm ở cuối với hạng thật.
// Chỉ đọc dữ liệu thế giới đã mô phỏng, không lưu gì thêm vào bản lưu.
const stats161=(()=>{
 const top=30
 const keys=[['goals','Bàn'],['assists','Kiến tạo'],['ga','Bàn + KT'],['clean','Sạch lưới'],['avg','Điểm TB'],['apps','Ra sân']]
 const avg=p=>p.apps?p.points/p.apps:0
 const value=(p,k)=>k==='ga'?p.goals+p.assists:k==='avg'?avg(p):p[k]
 const show=(p,k)=>k==='avg'?avg(p).toFixed(2):String(value(p,k))
 // Điểm TB chỉ xét cầu thủ đá đủ 40% số vòng (tối thiểu 3 trận) để tránh người đá một trận hay.
 function minApps(scope){
  const n=scope?seasonData(scope).rounds.length:Math.max(...compIds.map(c=>seasonData(c).rounds.length))
  return Math.max(3,Math.ceil(n*.4))
 }
 function pool(scope){
  const list=scope?seasonData(scope).players:compIds.flatMap(c=>seasonData(c).players)
  return list.filter(p=>p.id!==-1)
 }
 // Danh sách xếp hạng đầy đủ: lọc theo chỉ số rồi sắp xếp giảm dần, hòa thì xét OVR và id.
 function ranking(scope,k){
  let list=pool(scope)
  if(k==='clean')list=list.filter(p=>p.pos===3)
  if(k==='avg'){const m=minApps(scope);list=list.filter(p=>p.apps>=m)}
  return list.filter(p=>value(p,k)>0).sort((a,b)=>value(b,k)-value(a,k)||b.o-a.o||a.id-b.id)
 }
 // Hạng của bạn (0 nếu chưa có trong bảng).
 const rankOf=(scope,k)=>ranking(scope,k).findIndex(p=>p.id===0)+1
 function open(scope=pro(),k='goals'){
  if(!pro())return modal('Thống kê mùa','<p>Bảng thống kê mùa mở khi bạn lên chơi chuyên nghiệp.</p>')
  const list=ranking(scope,k),mine=list.findIndex(p=>p.id===0),label=keys.find(x=>x[0]===k)[1]
  const chips=(items,cur,fn)=>'<div class="chips150 stats161">'+items.map(([v,s])=>'<button class="'+(v===cur?'current':'')+'" onclick="'+fn(v)+'">'+esc(s)+'</button>').join('')+'</div>'
  const scopes=chips([[0,'Toàn cầu'],...compIds.map(c=>[c,leagues[c]])],scope,v=>'stats161.open('+v+',\''+k+'\')')
  const metrics=chips(keys,k,v=>'stats161.open('+scope+',\''+v+'\')')
  const me=pool(pro()).find(p=>p.id===0)
  const mark=me?'<div class="brand mine161"><small>BẠN • '+esc(label.toUpperCase())+'</small><h1>'+(k==='clean'&&g.pos!==3?'—':show(me,k))+'</h1><small>'+
   (mine>=0?'Hạng '+(mine+1)+(scope?' ở '+esc(leagues[scope]):' toàn cầu'):k==='avg'&&me.apps<minApps(scope)?'Cần ít nhất '+minApps(scope)+' trận để xếp hạng':'Chưa có trong bảng')+
   (scope&&mine>=0&&scope===pro()?' • Hạng '+rankOf(0,k)+' toàn cầu':'')+'</small></div>':''
  const rows=list.slice(0,top).map((p,i)=>playerRow(p,show(p,k),i+1)).join('')
  const extra=mine>=top?'<p class="tag gap161">…</p>'+playerRow(list[mine],show(list[mine],k),mine+1):''
  const note='<small>'+(scope?esc(leagues[scope])+' • '+seasonData(scope).rounds.length+'/'+lengthOf(scope)+' vòng':'Gộp 9 giải')+' • Top '+top+(k==='avg'?' • Tối thiểu '+minApps(scope)+' trận':'')+'</small>'
  wModal('Thống kê mùa',scopes+metrics+mark+note+(rows?rows+extra:'<p>Chưa có dữ liệu.</p>'))
 }
 const link=()=>pro()&&!g.retired?'<button onclick="stats161.open()">Thống kê</button>':''
 return {open,ranking,rankOf,link,keys}
})()
