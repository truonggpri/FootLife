// V0.8.4 • Hệ quả: dư luận, mạng xã hội và các mối quan hệ tác động lên sự nghiệp.
// Hình ảnh công chúng (image) được tính lại từ trạng thái hiện có, không lưu riêng.
// Thay đổi chỉ xảy ra ở bước chốt sự kiện (event) và ở lần kiểm tra hằng tuần trong sync(), có ghi ngày nên gọi render() nhiều lần không lặp lại.
const fx84=(()=>{
 const WEEK=7,OFFER_DAYS=5,LOG=12
 const brands={vi:['Nước tăng lực Bứt Tốc','Tai nghe Âm Vang','Ứng dụng Ship Nhanh','Sữa hạt Mầm Xanh'],en:['Volt Energy','Pulse Audio','QuickBite','Northline Watches']}
 const state=()=>g?.fx84
 const bound=(x,lo,hi)=>Math.min(hi,Math.max(lo,Math.round(x)))||0
 const heat=t=>opinion.storyHeat(t)
 const trust=()=>g.agent&&g.offPitch?g.offPitch.trust[g.agent]:50

 function sync(){
  if(!g?.media||!g.opinion)return
  const s=g.fx84??={day:g.day,next:g.day+WEEK,log:[],offer:null,clap:0,coach:0}
  if(s.offer&&g.day-s.offer.day>OFFER_DAYS){log('Lời mời chụp ảnh của '+s.offer.brand+' đã hết hạn');s.offer=null}
  // Kiểm tra hằng tuần. Nếu tua nhiều tuần một lúc, chỉ áp dụng một lần.
  if(g.day>=s.next){
   if(L()&&!g.retired&&!L().live)weekly()
   s.next=g.day+WEEK
  }
  s.day=g.day
 }
 function log(text){const a=state().log;a.unshift(stamp()+' • '+text);a.length=Math.min(LOG,a.length)}

 // Hình ảnh công chúng từ −100 đến 100.
 function image(){
  const o=opinion.state()
  if(!o||!M())return 0
  const x=opinion.pulse()+heat('streak')/5+heat('trophy')/4+heat('nationHero')/5-heat('scandal')/3-heat('slump')/5-heat('nationFlop')/5+(M().rep-50)/2-M().heat/4
  return bound(x,-100,100)
 }
 // Số bậc CLB quan tâm tốt hơn (dương) hoặc kém hơn (âm). Scandal nóng khiến CLB lớn chùn tay.
 const pull=()=>bound(Math.trunc(image()/30)-(heat('scandal')>=45?2:0),-3,3)
 // Hệ số lương đề nghị, mỗi 20 điểm hình ảnh thêm hoặc bớt 5%.
 const wage=()=>1+bound(Math.trunc(image()/20),-3,5)*.05
 // Hệ số giá quảng cáo, mỗi 20 điểm hình ảnh thêm hoặc bớt 10%.
 const sponsor=()=>1+bound(Math.trunc(image()/20),-4,5)*.1
 // Điểm phần trăm cộng vào xác suất đàm phán thành công.
 const deal=()=>bound(Math.trunc(image()/20),-5,5)+(g.agent?bound((trust()-50)/5,-10,10):0)
 // Khả năng nhãn hàng rút hợp đồng khi có ồn ào.
 const risk=ev=>bound(heat('scandal')+(ev==='clapback'?20:0)-Math.max(0,image()),0,95)
 function family(){
  const a=[person(0),person(1),partner()].filter(Boolean)
  return a.length?Math.round(a.reduce((n,p)=>n+p.bond,0)/a.length):50
 }
 // Phần thời gian nghỉ chấn thương được rút ngắn nhờ gia đình.
 const recovery=()=>(family()>=90?.1:0)+(partner()?.bond>=80?.05:0)

 function weekly(){
  const s=state(),home=opinion.state().seg[0][1]
  let coach=0
  if(heat('scandal')>=50){coach-=3;log('HLV không hài lòng vì ồn ào ngoài sân • −3 HLV')}
  if(s.clap){coach-=2*Math.min(2,s.clap);log('HLV nhắc nhở chuyện đá xoáy trên mạng • '+change(-2*Math.min(2,s.clap))+' HLV')}
  if(!coach&&home>=50&&M().heat<40){coach=1;log('CĐV nhà ủng hộ, HLV thêm tin tưởng • +1 HLV')}
  if(coach)g.c=clamp(g.c+coach)
  s.coach=coach;s.clap=0
  const f=family()
  if(f<35){happy(-3);offPitch.shift(3,0);log('Gia đình xa cách • −3 hạnh phúc · +3 áp lực')}
  else if(f>=90){offPitch.shift(-3,0);log('Gia đình là chỗ dựa • −3 áp lực')}
  if(g.agent&&trust()<20){
   const name=agents[g.agent][0],p=R().all.find(x=>x.role==='Đại diện'&&x.agent===g.agent)
   if(p)say(p,p.lang83==='en'?'I can\'t work like this any more. Our contract ends today. Good luck.':'Mình không thể làm việc tiếp như thế này. Hợp đồng đại diện kết thúc từ hôm nay. Chúc em may mắn.')
   g.offPitch.trust[g.agent]=30;g.agent=0
   article('Hậu trường',name+' chấm dứt hợp đồng đại diện với '+g.name,'Hai bên không còn tiếng nói chung sau nhiều lần bất đồng. Cầu thủ tạm thời tự đại diện.')
   note(name+' đã ngừng đại diện cho bạn');log(name+' ngừng đại diện vì tin cậy quá thấp')
  }
 }
 // Gọi ở bước chốt sự kiện, cùng chỗ với inbox83.event.
 function event(ev){
  sync()
  const s=state();if(!s||g.retired)return
  if(ev==='clapback')s.clap++
  const m=M()
  if((ev==='scandal'||ev==='clapback')&&m.ad&&roll(risk(ev))){
   const name=networks[m.ad.brand][0]
   m.ad=null;m.dealDate=countRound()+2;impact(0,-3,4)
   article('Tài trợ',name+' tạm dừng hợp tác với '+g.name,'Nhãn hàng muốn chờ ồn ào lắng xuống trước khi tiếp tục chiến dịch. Không có khoản thanh toán nào được thực hiện.')
   log(name+' rút hợp đồng quảng cáo vì ồn ào • −3 uy tín');note(name+' rút hợp đồng quảng cáo')
  }
  if(['viral','star','trophy','nationHero','streak'].includes(ev)&&pro()&&!s.offer&&!m.ad&&!L()?.live&&image()>=20){
   const lang=opinion.abroad()?'en':'vi',brand=pick(brands[lang])
   const fee=Math.round((pro()?3000:250)*(1+Math.min(2,m.fans/100000))*sponsor()*(1+offPitch.agentBonus()/100)/50)*50
   s.offer={brand,fee,day:g.day,lang}
   log(brand+' mời chụp ảnh quảng cáo • '+pounds(fee))
   const p=g.agent&&R().all.find(x=>x.role==='Đại diện'&&x.agent===g.agent)
   if(p)say(p,p.lang83==='en'?brand+' want a quick photo shoot after all this buzz. '+pounds(fee)+' for two hours. It\'s in your sponsors tab.':brand+' muốn mời em chụp ảnh quảng cáo nhanh. '+pounds(fee)+' cho 2 giờ, em xem trong mục Tài trợ nhé.')
  }
 }
 const busy=()=>g.retired||!!L()?.live||g.h+2>22
 function take(){
  const s=state(),o=s?.offer
  if(!o||busy())return
  g.h+=2
  const net=bank(o.fee,'Chụp ảnh • '+o.brand)
  offPitch.shift(4,2);impact(pro()?300:30,1,0)
  if(g.agent)g.offPitch.trust[g.agent]=clamp(g.offPitch.trust[g.agent]+3)
  log('Chụp ảnh cho '+o.brand+' • Thực nhận '+pounds(net));note('Thực nhận '+pounds(net)+' từ '+o.brand)
  s.offer=null;render();hub(3)
 }
 function decline(){
  const s=state();if(!s?.offer||g.retired)return
  log('Từ chối lời mời của '+s.offer.brand)
  offPitch.shift(-2,0);s.offer=null;render();hub(3)
 }
 // Thẻ lời mời chụp ảnh trong mục Tài trợ.
 function card(){
  const o=state()?.offer
  if(!o)return ''
  return '<div class="box fx84"><small class=mint>LỜI MỜI NHANH • CÒN '+Math.max(0,OFFER_DAYS-(g.day-o.day))+' NGÀY</small><h2>'+esc(o.brand)+' • '+pounds(o.fee)+'</h2><p>Buổi chụp ảnh 2 giờ, nhận tiền ngay. Có được nhờ hình ảnh công chúng đang tốt.</p>'+
   choice('Nhận lời','2 giờ • +4 áp lực · +2 tự tin','fx84.take()',busy())+choice('Từ chối','−2 áp lực','fx84.decline()',g.retired)+'</div>'
 }
 // Gắn thêm một CLB tốt hơn vào danh sách đề nghị khi người đại diện rất tin bạn.
 function agentOffer(out){
  if(!g.agent||trust()<75||!pro()||out.some(d=>d.agentPick))return
  // Lấy đề nghị có chỉ số đội nhỏ nhất mà vẫn còn CLB mạnh hơn chưa được đề nghị.
  for(const best of out.filter(d=>d.fee!==undefined&&!d.parent&&!d.fixed&&d.kind!=='Gia hạn').sort((a,b)=>a.id-b.id)){
   const c=best.country,taken=id=>out.some(d=>d.country===c&&d.id===id)||c===pro()&&id===L().team
   let id=Math.max(0,best.id-2);while(id<best.id&&taken(id))id++
   if(id>=best.id)continue
   const role=ovr()>=worldStrength(c,id)?0:ovr()>worldStrength(c,id)-11?1:2
   out.push({...contract(c,id,3,role),kind:'Đại diện giới thiệu',fee:best.fee?Math.min(value(),fundsFor(c*100+id)):0,agentPick:true})
   return
  }
 }
 function row(label,value,text,good){
  return '<div class=fxrow84><div class=row><b>'+label+'</b><span class="'+(good>0?'mint':good<0?'warm':'')+'">'+value+'</span></div><small>'+text+'</small></div>'
 }
 function open(){
  sync()
  const s=state();if(!s)return
  const im=image(),p=pull(),w=Math.round((wage()-1)*100),sp=Math.round((sponsor()-1)*100),d=deal(),f=family(),rec=Math.round(recovery()*100)
  const name=im>=40?'Được yêu mến':im>=15?'Tích cực':im>-15?'Bình thường':im>-40?'Tiêu cực':'Khủng hoảng'
  const rows=[
   row('CLB quan tâm',p?(p>0?'Tốt hơn '+p+' bậc':'Kém hơn '+(-p)+' bậc'):'Như bình thường','Khi thị trường mở, hình ảnh tốt giúp CLB mạnh hơn để ý. Scandal đang nóng khiến CLB lớn chùn tay.',p),
   row('Lương đề nghị',w?change(w)+'%':'Không đổi','Áp dụng cho các đề nghị mới, gồm cả gia hạn.',w),
   row('Đàm phán',d?change(d)+' điểm %':'Không đổi','Hình ảnh công chúng'+(g.agent?' và mức tin cậy với '+agents[g.agent][0]:'')+'.',d),
   row('Giá quảng cáo',sp?change(sp)+'%':'Không đổi','Hình ảnh từ 20 trở lên còn mở lời mời chụp ảnh nhanh sau các sự kiện tốt.',sp),
   row('Rủi ro nhãn hàng rút',M().ad?risk('scandal')+'%':'Chưa có hợp đồng','Khi có tranh cãi hoặc bạn đá xoáy trên mạng, nhãn hàng đang hợp tác có thể dừng chiến dịch.',M().ad&&risk('scandal')?-1:0),
   row('HLV tuần trước',s.coach?change(s.coach)+' HLV':'Không đổi','Scandal nóng và đá xoáy làm HLV phật ý. CĐV nhà yêu mến giúp HLV tin bạn hơn. Điểm HLV quyết định suất đá chính.',s.coach),
   row('Người đại diện',g.agent?trust()+'/100':'Tự đại diện',g.agent?trust()<20?'Sắp chấm dứt hợp đồng!':trust()<35?'Dưới 20 điểm, người đại diện sẽ rời đi.':trust()>=75?'Sẽ giới thiệu thêm một CLB tốt hơn khi thị trường mở.':'Từ 75 điểm, người đại diện tìm thêm CLB tốt hơn.':'Thuê người đại diện trong mục Hợp đồng.',g.agent?(trust()>=75?1:trust()<35?-1:0):0),
   row('Gia đình',f+'/100',f<35?'Xa cách: mỗi tuần −3 hạnh phúc và +3 áp lực.':f>=90?'Chỗ dựa vững chắc: mỗi tuần −3 áp lực.':'Từ 90 giúp giảm áp lực, dưới 35 gây áp lực.',f>=90?1:f<35?-1:0),
   row('Hồi phục chấn thương',rec?'Nhanh hơn '+rec+'%':'Bình thường','Gia đình gắn bó từ 90 rút ngắn 10%, người yêu gắn bó từ 80 rút thêm 5% thời gian nghỉ.',rec?1:0)
  ].join('')
  modal('Tác động',`<div class=brand><small>Hình ảnh công chúng</small><h1>${change(im)}</h1><small>${name}</small></div>
  <p><small>Tổng hợp từ thiện cảm các nhóm khán giả, mạch chuyện đang nóng, uy tín và mức tranh cãi.</small></p>
  <p class=tag>ĐANG TÁC ĐỘNG TỚI SỰ NGHIỆP</p>${rows}
  ${s.log.length?'<p class=tag>GẦN ĐÂY</p>'+s.log.map(t=>'<div class=log>'+esc(t)+'</div>').join(''):''}
  <div class=row><button onclick="opinion.open()">Dư luận</button><button onclick="offPitch.open()">Ngoài sân cỏ</button><button onclick="market()">Hợp đồng</button></div>`)
 }
 function validate(p,version){
  const s=p.fx84
  if(s===undefined&&(version<84||!p.opinion))return
  const int=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi
  if(!s||typeof s!=='object'||!int(s.day,0,p.day)||!int(s.next,0,p.day+WEEK)||!int(s.clap,0,1000)||!int(s.coach,-10,10)
   ||!Array.isArray(s.log)||s.log.length>LOG||!s.log.every(t=>typeof t==='string'&&t.length<=200)
   ||s.offer!==null&&!(s.offer&&typeof s.offer.brand==='string'&&[...brands.vi,...brands.en].includes(s.offer.brand)&&int(s.offer.fee,0,1e7)&&int(s.offer.day,0,p.day)&&(s.offer.lang==='vi'||s.offer.lang==='en')))throw Error()
 }
 return {sync,image,pull,wage,sponsor,deal,risk,family,recovery,event,take,decline,card,agentOffer,open,validate,state}
})()
