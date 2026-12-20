// V0.11.3 • Cho mượn.
// g.deal.parent: hợp đồng gốc với CLB chủ quản (fixed). g.deal.ln: điều khoản mượn
//   {fee: phí mượn, share: % lương CLB mượn trả (50/75/100), min: tỷ lệ đá chính cam kết (0/0.5/0.7),
//    buy: phí mua đứt (0 = không có), recall: 1 nếu CLB chủ quản được gọi về ở kỳ đông, day: ngày bắt đầu, r?: đã có báo cáo giữa mùa}
// Lương giữ nguyên theo hợp đồng gốc, thưởng theo CLB mượn. Không được đá với CLB chủ quản.
// Kỳ đông: CLB chủ quản đề xuất cho mượn nửa mùa khi bạn ít được đá chính (L().lo = {day, offers}),
// hoặc gọi về sớm khi hợp đồng mượn có điều khoản. Cả hai dùng winter112.shift.
const loan113=(()=>{
 const joined='Chưa gia nhập',clause='Điều khoản CLB chủ quản'
 const plans=[{share:100,min:.7,buy:1.15,recall:1,fee:0},{share:75,min:.5,buy:0,recall:1,fee:.04},{share:50,min:0,buy:.9,recall:0,fee:.08}]
 const on=()=>!!pro()&&!!g.deal?.parent
 const owner=()=>on()?g.deal.parent.country*100+g.deal.parent.id:cupId()
 const ownerName=()=>on()?clubName(g.deal.parent):homeClub()
 const role=(c,id)=>ovr()>=worldStrength(c,id)?0:1
 // Các vòng giải VĐQG của bạn ở CLB hiện tại (bỏ các vòng trước khi gia nhập).
 function stats(){
  const list=L().rounds.filter(r=>r.missed!==joined),played=list.filter(r=>!r.missed&&r.rating!=null)
  return {rounds:list.length,apps:played.length,starts:played.filter(r=>r.start).length,rating:played.length?mean(played.map(r=>r.rating)):0,hits:played.reduce((a,r)=>a+r.hits,0)}
 }
 // Cam kết thời gian thi đấu: HLV CLB mượn phải cho đá chính nếu tỷ lệ đang thấp hơn mức cam kết.
 function must(){
  if(!on()||!g.deal.ln?.min||!L()||L().live||finished()||nextCup()||nextNT())return false
  const s=stats()
  return s.starts<Math.ceil(g.deal.ln.min*(s.rounds+1)-1e-9)
 }
 function blocked(){
  if(!on()||nextNT()||finished())return ''
  const cup=nextCup(),rival=cup?cupOther(cup.m):pro()*100+opponent(round())
  return rival===owner()?clause:''
 }
 function picks(seed,except){
  const rng=seeded(W().seed+seed),o=ovr(),out=[]
  for(const c of compIds){
   let best=null,score=Infinity
   for(let id=0;id<teams[c].length;id++){
    if(except.includes(c*100+id))continue
    const gap=o-worldStrength(c,id)
    if(gap<-3)continue
    const sc=Math.abs(gap-4)+rng()*3-(c===pro()?1.5:0)
    if(sc<score){score=sc;best=id}
   }
   if(best!==null)out.push({c,id:best,score})
  }
  return out.sort((a,b)=>a.score-b.score).slice(0,3)
 }
 function terms(k,half){
  const p=plans[k],v=value()
  return {fee:Math.round(v*p.fee*(half?.5:1)/1000)*1000,share:p.share,min:p.min,buy:p.buy?Math.round(v*p.buy/10000)*10000:0,recall:half?0:p.recall}
 }
 const label=ln=>'Lương CLB mượn trả '+ln.share+'%'+' • '+(ln.min?'Cam kết đá chính '+Math.round(ln.min*100)+'%':'Không cam kết suất đá chính')+(ln.buy?' • Mua đứt '+pounds(ln.buy):'')+(ln.recall?' • Gọi về ở kỳ đông':'')
 // Kỳ hè: 3 lời mượn với điều khoản khác nhau. d là hợp đồng hiện tại (còn ít nhất 2 mùa).
 function summer(d){
  return picks(yearNo()*977+cupId(),[cupId()]).map((x,k)=>{
   const t=contract(x.c,x.id,1,role(x.c,x.id)),ln=terms(k,false)
   return {...t,wage:d.wage,kind:'Cho mượn',fee:ln.fee,ln,parent:{...d,years:Math.max(1,d.years-2),fixed:true}}
  })
 }
 // Hết hạn mượn: trở về (vai trò theo phong độ), mua đứt nếu có điều khoản, hoặc mượn thêm một mùa.
 function back(d){
  const {fixed,...p}=d.parent,s=stats(),enough=s.apps>=Math.ceil(s.rounds/3)
  const up=enough&&s.rating>=7.2,raise=enough&&s.rating>=7.5
  const out=[{...p,role:up?Math.max(0,p.role-1):p.role,wage:raise?Math.round(p.wage*1.15/100)*100:p.wage,fixed:true,kind:'Trở về CLB chủ quản'}]
  if(d.ln?.buy&&enough&&s.rating>=6.8)out.push({...contract(d.country,d.id,3,role(d.country,d.id)),kind:'Mua đứt sau mượn',fee:Math.min(d.ln.buy,fundsFor(cupId()))})
  if(d.ln&&g.age<=23&&p.years>=2){
   const ln={...d.ln,fee:Math.round(value()*plans[Math.max(0,plans.findIndex(x=>x.share===d.ln.share))].fee/1000)*1000}
   delete ln.day;delete ln.r
   out.push({...contract(d.country,d.id,1,role(d.country,d.id)),wage:p.wage,kind:'Mượn thêm một mùa',fee:ln.fee,ln,parent:{...p,years:p.years-1,fixed:true}})
  }
  return out
 }
 function verdict(s=stats()){
  if(!s.apps)return 'CLB chủ quản chưa có đủ dữ liệu để đánh giá.'
  if(s.rating>=7.5)return 'CLB chủ quản rất hài lòng và muốn trao vai trò lớn hơn khi bạn trở về.'
  if(s.rating>=7.2)return 'CLB chủ quản đánh giá cao và dự kiến nâng vai trò khi bạn trở về.'
  if(s.rating>=6.6)return 'CLB chủ quản ghi nhận bạn thi đấu ổn định.'
  return 'CLB chủ quản lo ngại về phong độ ở CLB mượn.'
 }
 // Lời đề nghị mượn nửa mùa ở kỳ đông khi ít được đá chính.
 function need(){
  if(on()||!winter112.open()||!g.deal||g.deal.yt||g.deal.years<2||g.age>30||star111.leaving()||L().request)return false
  const s=stats()
  return s.rounds>0&&s.starts<s.rounds*.4
 }
 function list(){
  const l=L()
  if(l.lo?.day!==l.opening){
   l.lo={day:l.opening,offers:picks(yearNo()*977+cupId()+31,[cupId()]).filter(x=>youth141.abroadNow(x.c)).slice(0,2).map((x,k)=>({c:x.c,id:x.id,role:role(x.c,x.id),ln:terms(k,true)}))}
   save()
  }
  return l.lo.offers
 }
 function out(i){
  if(!need())return false
  const x=list()[i]
  if(!x)return false
  const t=contract(x.c,x.id,1,x.role),name=teams[x.c][x.id],from=homeClub()
  const d={country:x.c,id:x.id,role:x.role,years:1,wage:g.deal.wage,bonus:t.bonus,cup:t.cup,parent:{...g.deal,years:Math.max(1,g.deal.years-1),fixed:true},ln:{...x.ln,day:g.day}}
  return winter112.shift({c:x.c,id:x.id,fee:x.ln.fee,deal:d,kind:'wloan',
   head:g.name+' đến '+name+' theo dạng cho mượn',body:from+' cho mượn đến hết mùa để tìm thời gian thi đấu. '+label(x.ln)+'.',post:'Chào mừng '+g.name+' đến theo dạng cho mượn từ '+from+'!'})
 }
 // Gọi về sớm ở kỳ đông (chỉ khi có điều khoản). CLB chủ quản đồng ý nếu bạn chơi tốt hoặc CLB mượn không giữ cam kết.
 function broken(s=stats()){return !!g.deal.ln?.min&&s.rounds>=3&&s.starts<g.deal.ln.min*s.rounds-1}
 const wants=(s=stats())=>s.apps>=3&&s.rating>=7
 const recallable=()=>on()&&!!g.deal.ln?.recall&&winter112.open()
 function home(){
  const s=stats()
  if(!recallable()||!wants(s)&&!broken(s))return false
  const {fixed,...p}=g.deal.parent,from=homeClub()
  return winter112.shift({c:p.country,id:p.id,fee:0,deal:{...p,years:p.years+1},kind:'recall',
   head:clubName(p)+' gọi '+g.name+' trở về giữa mùa',body:'Kết thúc sớm hợp đồng mượn ở '+from+' theo điều khoản gọi về. '+(broken(s)?'CLB mượn không giữ cam kết suất đá chính.':'Phong độ '+s.rating.toFixed(1)+' thuyết phục CLB chủ quản.'),post:'Chào mừng '+g.name+' trở về nhà!'})
 }
 function after(){
  const ln=g.deal?.ln
  if(!on()||!ln||ln.r||round()<Math.ceil(total()/2))return
  ln.r=1
  const s=stats()
  article('Cho mượn','Báo cáo giữa mùa của '+ownerName(),g.name+' có '+s.apps+' trận, '+s.starts+' lần đá chính ở '+homeClub()+'. '+verdict(s))
 }
 // Gọi trong nextYear khi bắt đầu mùa mới với hợp đồng d.
 function signed(d,previous){
  if(!d||!pro())return
  if(d.kind==='Cho mượn'||d.kind==='Mượn thêm một mùa'){d.ln.day=g.day;g.deal.ln={...d.ln,day:g.day};article('Cho mượn',g.name+' đến '+homeClub()+' theo dạng cho mượn',(d.kind==='Cho mượn'?previous:clubName(d.parent))+' cho mượn một mùa. '+label(d.ln)+'.')}
  else if(d.kind==='Trở về CLB chủ quản')article('Trở về',g.name+' trở lại '+homeClub(),'Hết hạn mượn ở '+previous+'. Vai trò mới: '+roles[d.role]+'.')
  else if(d.kind==='Mua đứt sau mượn')article('Chính thức',homeClub()+' mua đứt '+g.name,'Kích hoạt điều khoản mua đứt '+pounds(d.fee)+' sau mùa cho mượn.')
 }
 function extra(d){
  if(d.ln)return '<p>'+label(d.ln)+(d.fee?' • Phí mượn '+pounds(d.fee):'')+'. Lương giữ nguyên theo hợp đồng với '+clubName(d.parent)+'. Không được đá với CLB chủ quản.</p>'
  if(d.kind==='Trở về CLB chủ quản')return '<p>'+verdict()+'</p>'
  if(d.kind==='Mua đứt sau mượn')return '<p>CLB mượn kích hoạt điều khoản mua đứt sau mùa cho mượn.</p>'
  return ''
 }
 function link(){
  if(on())return choice('Báo cáo cho mượn','Từ '+ownerName()+' • '+stats().starts+' lần đá chính','loan113.view()')
  return need()?choice('CLB đề xuất cho mượn nửa mùa','Ít được đá chính • Kỳ đông đóng sau vòng '+(winter112.half()+2),'loan113.view()'):''
 }
 function view(){
  if(!on()){
   if(!need())return market()
   const s=stats()
   return modal('Cho mượn nửa mùa','<p>Bạn mới đá chính '+s.starts+'/'+s.rounds+' vòng. '+homeClub()+' đề xuất cho mượn đến hết mùa để có thời gian thi đấu. Hợp đồng gốc và lương giữ nguyên.</p>'+
    list().map((x,i)=>choice(teams[x.c][x.id]+' • '+leagues[x.c],roles[x.role]+' • '+label(x.ln)+(x.ln.fee?' • Phí '+pounds(x.ln.fee):''),'loan113.out('+i+')')).join('')+choice('Ở lại','Tiếp tục cạnh tranh suất','market()'))
  }
  const d=g.deal,s=stats(),ok=wants(s)||broken(s)
  modal('Báo cáo cho mượn','<div class=box><b>'+homeClub()+' • Mượn từ '+ownerName()+'</b><p>'+s.apps+' trận • '+s.starts+'/'+s.rounds+' đá chính • '+s.hits+' đóng góp • Điểm '+(s.apps?s.rating.toFixed(1):'—')+'</p><small>'+label(d.ln)+(d.ln.fee?' • Phí mượn '+pounds(d.ln.fee):'')+'</small></div><p>'+verdict(s)+(broken(s)?' CLB mượn chưa giữ cam kết suất đá chính.':'')+'</p><p>Hợp đồng gốc: '+detail(d.parent)+'. Không được đá với '+ownerName()+'.</p>'+
   (recallable()?choice('Trở về '+ownerName()+' ngay',ok?'Kỳ đông • CLB chủ quản đồng ý gọi về':'CLB chủ quản muốn bạn ở lại đến hết mùa','loan113.home()',!ok):'')+choice('Quay lại','Hợp đồng','market()'))
 }
 function validate(p){
  const int=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi
  const okTerms=ln=>ln&&int(ln.fee,0,1e11)&&[50,75,100].includes(ln.share)&&[0,.5,.7].includes(ln.min)&&int(ln.buy,0,1e11)&&[0,1].includes(ln.recall)&&(ln.day===undefined||int(ln.day,0,p.day))&&(ln.r===undefined||ln.r===1)
  const d=p.deal
  if(d?.ln!==undefined&&(!okTerms(d.ln)||!d.parent||!int(d.ln.day,0,p.day)))throw Error()
  if(d?.parent&&(!compIds.includes(d.parent.country)||!teams[d.parent.country][d.parent.id]||d.parent.country===d.country&&d.parent.id===d.id))throw Error()
  const lo=p.league?.lo
  if(lo!==undefined&&(!lo||!int(lo.day,0,p.day)||!Array.isArray(lo.offers)||lo.offers.length>3||!lo.offers.every(x=>x&&compIds.includes(x.c)&&!!teams[x.c][x.id]&&[0,1].includes(x.role)&&okTerms(x.ln))))throw Error()
 }
 return {on,owner,stats,must,blocked,summer,back,need,list,out,home,after,signed,extra,link,view,validate,verdict}
})()
