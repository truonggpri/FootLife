// V0.13.3 • Hệ quả của đội tuyển.
// 1. Thành tích tuyển 2 mùa gần nhất cộng vào điểm xếp hạng thế giới (star111) và giá trị chuyển nhượng (value()).
// 2. Kết thúc giải lớn, dư luận Việt Nam phản ứng theo thành tích chung của đội (s.imp đánh dấu đã xử lý).
// 3. Sau mỗi trận tuyển có nguy cơ chấn thương vì di chuyển và lịch dày (m.ci). CLB phàn nàn.
// 4. AFF Cup ngoài lịch FIFA: CLB có thể không nhả người (s.rel: 0 chờ quyết định, 1 ở lại CLB, 2 lên tuyển).
const nt133=(()=>{
 const NATION=3,HOME=0
 const weights={world:3,asia:2,aff:1}
 const bound=(x,lo,hi)=>Math.min(hi,Math.max(lo,Math.round(x)))
 const recent=()=>(g?.nt?.seasons||[]).slice(-2)
 // Điểm cộng xếp hạng: phong độ các trận tuyển và danh hiệu trong 2 mùa gần nhất. Từ -2 đến +4.
 function rankBonus(){
  const list=recent(),games=list.flatMap(s=>s.games).filter(m=>m.rating!=null)
  if(!games.length)return 0
  const avg=mean(games.map(m=>m.rating)),form=Math.max(-2,Math.min(2,(avg-6.5)*2))*Math.min(1,games.length/4)
  const cups=list.reduce((n,s)=>n+(s.champ===0?weights[ntKind(s)]||0:stage(s)==='final'?.5:0),0)
  return +Math.max(-2,Math.min(4,form+cups)).toFixed(2)
 }
 // Giá trị chuyển nhượng: tối đa +12%, thấp nhất -6%.
 const worth=()=>1+rankBonus()*.03
 // Thành tích chung của Việt Nam ở giải lớn của mùa: champ, final, ko (vào vòng loại trực tiếp), out.
 function stage(s){
  if(s.champ==null||!ntCups[ntKind(s)])return ''
  if(s.champ===0)return 'champ'
  const deep=s.bracket.findLastIndex(ties=>ties.some(t=>t.a===0||t.b===0))
  return deep<0?'out':deep===s.bracket.length-1?'final':'ko'
 }
 const shift=(i,d)=>{const seg=g.opinion?.seg?.[i];if(seg)seg[1]=bound(seg[1]+d,-100,100)}
 const verdicts={
  champ:[22,'Cả nước vỡ òa cùng ','Người hâm mộ đổ ra đường mừng chức vô địch. Tên bạn được hô vang trên khắp các con phố.'],
  final:[10,'Việt Nam vào chung kết, khán giả tự hào về ','Dù chưa thể lên ngôi, hành trình tới chung kết được đánh giá cao.'],
  ko:[4,'Việt Nam dừng bước ở vòng loại trực tiếp, ','Người hâm mộ ghi nhận nỗ lực nhưng vẫn kỳ vọng nhiều hơn.'],
  out:[-12,'Việt Nam sớm dừng bước, CĐV chỉ trích các trụ cột như ','Mạng xã hội dậy sóng sau thất bại. Áp lực đổ dồn lên những cầu thủ quan trọng nhất.']
 }
 // Chốt dư luận khi giải lớn kết thúc. Chỉ khi bạn đã ra sân trong mùa đó.
 function verdict(s){
  const v=stage(s)
  if(!v||s.imp||!s.games.some(m=>m.rating!=null))return
  s.imp=1
  const [d,head,body]=verdicts[v],cup=ntCups[ntKind(s)].name
  opinion.sync();shift(NATION,d);shift(HOME,Math.round(d/4))
  article('Đội tuyển',head+g.name,cup+' • '+body)
  if(v==='champ'||v==='out')lifeEvent(v==='champ'?'Người hùng của cả nước sau '+cup:'Bị chỉ trích sau thất bại ở '+cup)
 }
 // AFF Cup: CLB nước ngoài thường không muốn nhả người, CLB trong nước chỉ khi đang đua vô địch.
 // Đi qua medicalRoll như mọi sự cố khác để kiểm thử điều khiển được.
 function release(s){
  if(s.rel!=null||g.retired)return
  const abroad=pro()>=1&&pro()<=8,chance=abroad?55:pro()===9&&rank()<=3?20:0
  if(!chance||!medicalRoll(chance))return
  s.rel=0
  note(homeClub()+' không muốn nhả bạn cho AFF Cup')
  article('Đội tuyển',homeClub()+' từ chối nhả '+g.name+' cho AFF Cup','AFF Cup không nằm trong lịch FIFA nên CLB không bắt buộc phải cho cầu thủ lên tuyển. Liên đoàn đang chờ quyết định cuối cùng của '+g.name+'.')
 }
 const pending=()=>{const s=ntSeason();return s&&ntKind(s)==='aff'&&s.rel===0?s:null}
 // Ở lại CLB: vắng AFF Cup, HLV CLB hài lòng, khán giả Việt Nam thất vọng.
 function stay(auto=false){
  const s=pending();if(!s)return
  s.rel=1
  for(const m of s.games)if(m.stage>=3&&m.x==null)m.called=false
  g.c=clamp(g.c+4);opinion.sync();shift(NATION,-8)
  article('Đội tuyển',g.name+' vắng mặt ở AFF Cup',(auto?'Không kịp có tiếng nói cuối cùng, ':'')+g.name+' ở lại '+homeClub()+'. Nhiều CĐV Việt Nam tỏ ra thất vọng.')
  note('Ở lại '+homeClub()+' • Vắng AFF Cup')
  affSync(s);save()
  if(!auto&&!batch){render();ntHub()}
 }
 // Lên tuyển bất chấp CLB: HLV CLB phật ý, khán giả Việt Nam ủng hộ.
 function go(){
  const s=pending();if(!s)return
  s.rel=2
  g.c=clamp(g.c-12);opinion.sync();shift(NATION,8);shift(HOME,-8)
  article('Đội tuyển',g.name+' quyết lên tuyển dự AFF Cup','Bất chấp sự phản đối của '+homeClub()+', '+g.name+' chọn khoác áo đội tuyển. Ban huấn luyện CLB không hài lòng.')
  lifeEvent('Chọn đội tuyển thay vì CLB ở AFF Cup')
  note('Lên tuyển dự AFF Cup • HLV CLB -12')
  save()
  if(!batch){render();ntHub()}
 }
 // Gọi mỗi khi syncNT chạy: hết hạn quyết định thì ở lại CLB, chốt dư luận khi giải kết thúc.
 function sync(){
  if(!g?.nt||g.retired)return
  const s=ntSeason()
  if(!s)return
  if(s.rel===0&&g.day>=ntAffDay(s)-1)stay(true)
  verdict(s)
 }
 // Sau trận tuyển: di chuyển và lịch dày có thể gây chấn thương khi về CLB.
 function camp(m){
  if(m.rating==null||g.retired||hurting(g.day+1))return
  const abroad=pro()>=1&&pro()<=8
  const chance=(abroad?4:2)+(g.e<45?3:0)+(g.age>=30?2:0)+(ntKO(m)?1:0)
  if(!medicalRoll(chance))return
  m.ci=1
  newInjury(medicalRoll(75)?0:1,'camp')
  g.c=clamp(g.c-3)
  article('Y tế',homeClub()+' phàn nàn sau đợt tập trung',g.name+' trở về CLB với chấn thương. Ban huấn luyện '+homeClub()+' cho rằng lịch thi đấu của đội tuyển quá dày.')
 }
 function card(){
  const s=pending(),b=rankBonus()
  return (s?'<div class=box><b>'+esc(homeClub())+' không muốn nhả bạn</b><p>AFF Cup ngoài lịch FIFA. Ở lại giúp HLV CLB hài lòng (+4) nhưng CĐV Việt Nam thất vọng. Lên tuyển khiến HLV CLB phật ý (-12). Nếu không quyết định trước ngày '+date(ntAffDay(s)-1)+', bạn sẽ ở lại CLB.</p></div>'+
   choice('Ở lại CLB','Vắng AFF Cup','nt133.stay()')+choice('Lên tuyển','Bất chấp CLB phản đối','nt133.go()'):'')+
   (b?'<div class="log row"><span>Ảnh hưởng của đội tuyển</span><b>'+(b>0?'+':'')+b.toFixed(1)+' xếp hạng • '+(b>0?'+':'')+Math.round(b*3)+'% giá trị</b></div>':'')
 }
 function validate(p){
  for(const s of p.nt?.seasons||[]){
   if(s.imp!==undefined&&s.imp!==1)throw Error()
   if(s.rel!==undefined&&(![0,1,2].includes(s.rel)||ntKind(s)!=='aff'))throw Error()
   for(const m of s.games)if(m.ci!==undefined&&(m.ci!==1||m.rating==null))throw Error()
  }
 }
 return {rankBonus,worth,stage,verdict,release,stay,go,sync,camp,card,validate,pending}
})()
