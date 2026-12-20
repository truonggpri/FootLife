// V0.18.2 • Nhãn hàng đại sứ theo người theo dõi.
// Khác với chiến dịch quảng cáo ngắn ở tab Quảng cáo: đây là hợp đồng đại sứ dài hạn, mỗi ngành một nhãn hàng (giày, đồng hồ, nước tăng lực, xe hơi).
// Ba cấp nhãn hàng: Việt Nam, châu Á, toàn cầu. Cấp cao cần nhiều người theo dõi, uy tín cao và ít tranh cãi.
// Lời mời đến đầu mùa và khi người theo dõi tăng. Mỗi lời mời có phí năm, số năm, thưởng mỗi đóng góp (bàn/kiến tạo/cứu thua) và thưởng vô địch.
// Có thể đàm phán thêm 15% (thất bại thì nhãn hàng rút lời mời). Phí năm trả 2 đợt: khi ký/đầu mùa và giữa mùa. Thưởng trả cuối mùa.
// Điều khoản đạo đức: tranh cãi từ 80 thì nhãn hàng chấm dứt hợp đồng. Hợp đồng giày toàn cầu và đủ nổi tiếng thì có giày signature mang tên bạn (thêm tiền bản quyền mỗi mùa).
// g.brand182 = {y, mid: đã trả đợt giữa mùa, offers: [{c, t, b, fee, yrs, bonus, day, x}], deals: [{c, t, b, fee, yrs, left, bonus, acc, since, sig}],
//              past: [{c, t, b, y0, y1, got, end}], got: tổng thực nhận, n: số bài nhãn hàng, last: ngày đăng bài nhãn hàng gần nhất}
const brand182=(()=>{
 const OFFER_DAYS=14,keepPast=20
 const cats=['Giày','Đồng hồ','Nước tăng lực','Xe hơi'],catsEn=['boots','watch','energy drink','car'],icons=['👟','⌚','⚡','🚗']
 // [tên nhãn hàng] theo ngành × cấp (0 Việt Nam, 1 châu Á, 2 toàn cầu). Tên hư cấu.
 const brands=[
  ['Sải Bước Pro','Kaze Boots','Apexa'],
  ['Đồng Hồ Thái Bình','Meridian Time','Chronoir'],
  ['Bùng Nổ','Tigra Energy','Surge X'],
  ['Lạc Hồng Auto','Kirin Motors','Aurex']
 ]
 const tiers=['Việt Nam','Châu Á','Toàn cầu'],tiersEn=['Vietnam','Asia','Global']
 // Điều kiện cấp: [người theo dõi, uy tín, tranh cãi tối đa]
 const need=[[20000,40,70],[200000,55,65],[1000000,65,60]]
 const base=[[30000,240000,1500000],[20000,160000,1100000],[15000,120000,900000],[25000,200000,1300000]]
 const SIG_FANS=5000000
 const fresh=()=>({y:yearNo(),mid:false,offers:[],deals:[],past:[],got:0,n:0,last:-99,cool:[0,0,0,0]})
 const state=()=>{const s=g.brand182??=fresh();s.cool??=[0,0,0,0];return s}
 const lang=()=>pro()>=1&&pro()<=8?'en':'vi'
 const name=(c,t)=>brands[c][t]
 // Phí năm theo người theo dõi, hình ảnh, người đại diện và hạng thế giới.
 function feeOf(c,t){
  const m=M(),top=star111.me?.()?.rank??999
  const star=top<=10?2:top<=50?1.4:1
  return Math.round(base[c][t]*(1+Math.min(20,m.fans/1000000))*fx84.sponsor()*(1+offPitch.agentBonus()/100)*star/1000)*1000
 }
 // Cấp cao nhất bạn đủ điều kiện (-1 nếu chưa đủ cấp nào).
 function tierFor(){
  const m=M();if(!m||!pro())return -1
  let t=-1
  need.forEach(([f,r,h],i)=>{if(m.fans>=f&&m.rep>=r&&m.heat<h)t=i})
  return t
 }
 const dealOf=c=>state().deals.find(d=>d.c===c)
 // Tạo lời mời cho ngành chưa có hợp đồng hoặc khi bạn lên được cấp cao hơn hợp đồng hiện tại.
 function offer(){
  const s=state(),t=tierFor();if(t<0)return 0
  let made=0
  for(let c=0;c<cats.length;c++){
   const d=dealOf(c)
   if(d&&d.t>=t||s.offers.some(o=>o.c===c&&o.t>=t)||s.cool[c]>g.day)continue
   s.offers=s.offers.filter(o=>o.c!==c)
   const r=(g.day*7+c*13)%3
   s.offers.push({c,t,b:t,fee:feeOf(c,t),yrs:1+r,bonus:Math.round(feeOf(c,t)*.004/100)*100,day:g.day,x:0})
   made++
  }
  if(made)note('💼 '+made+' nhãn hàng muốn bạn làm đại sứ. Mở Mạng XH → Quảng cáo → Nhãn hàng đại sứ.')
  return made
 }
 // Chạy trong render().
 function sync(){
  if(!g||!M()||g.retired)return
  const s=state()
  // Sang mùa: trả thưởng, trừ năm hợp đồng, trả đợt đầu mùa mới.
  if(s.y!==yearNo()){
   for(const d of [...s.deals]){
    if(d.acc>0)pay(d,d.acc,'Thưởng mùa');d.acc=0
    if(d.sig)pay(d,Math.round(d.fee*.3),'Bản quyền giày signature')
    d.left--
    if(d.left<=0)end(d,'Hết hạn')
    else pay(d,Math.round(d.fee/2),'Phí đại sứ đợt 1')
   }
   s.y=yearNo();s.mid=false
  }
  // Điều khoản đạo đức.
  if(M().heat>=80)for(const d of [...s.deals]){
   end(d,'Điều khoản đạo đức');impact(0,-5,0)
   article(lang()==='vi'?'Thương mại':'Business',lang()==='vi'?name(d.c,d.t)+' chấm dứt hợp đồng với '+g.name:name(d.c,d.t)+' cut ties with '+g.name,lang()==='vi'?'Nhãn hàng viện dẫn điều khoản đạo đức sau chuỗi tranh cãi gần đây.':'The brand cited the morality clause after recent controversy.')
  }
  // Đợt giữa mùa.
  if(L()&&!s.mid&&round()>=Math.floor(total()/2)){
   s.mid=true
   for(const d of s.deals)if(d.since!==g.day)pay(d,Math.round(d.fee/2),'Phí đại sứ đợt 2')
  }
  s.offers=s.offers.filter(o=>{if(g.day-o.day<=OFFER_DAYS)return true;s.cool[o.c]=g.day+30;return false})
  if(L()&&!finished())offer()
  // Giày signature.
  const boots=dealOf(0)
  if(boots&&boots.t===2&&!boots.sig&&(M().fans>=SIG_FANS||(star111.me?.()?.rank??999)<=10)){
   boots.sig=1
   const shoe=name(0,2)+' '+g.name.split(' ').slice(-1)[0].toUpperCase()+' 1'
   note('👟 '+name(0,2)+' ra mắt giày signature mang tên bạn: '+shoe+'.')
   social(name(0,2),(lang()==='vi'?'🔥 RA MẮT: '+shoe+'. Đôi giày đầu tiên mang tên '+g.name+'. Lên kệ toàn cầu từ hôm nay.':'🔥 INTRODUCING: '+shoe+'. The first signature boot of '+g.name+'. Available worldwide today.'),1,'',false)
   Object.assign(M().feed[0],{verified:true,brand182:0,viral:true,tags:['#'+shoe.replace(/[^\p{L}\p{N}]/gu,'')]})
   impact(pro()?20000:0,4,0)
   article(lang()==='vi'?'Thương mại':'Business',lang()==='vi'?g.name+' có giày signature riêng':g.name+' gets a signature boot',lang()==='vi'?name(0,2)+' chọn '+g.name+' làm gương mặt cho dòng giày mới.':name(0,2)+' has built a new boot line around '+g.name+'.')
  }
 }
 function pay(d,amount,label){
  if(amount<=0)return 0
  const net=bank(amount,label+' • '+name(d.c,d.t))
  const s=state();s.got+=net;d.got=(d.got||0)+net
  M().paid+=net
  return net
 }
 function end(d,why){
  const s=state()
  s.deals=s.deals.filter(x=>x!==d)
  s.past.unshift({c:d.c,t:d.t,b:d.b,y0:d.y0,y1:yearNo(),got:d.got||0,end:why});s.past.length=Math.min(keepPast,s.past.length)
  note('💼 Hợp đồng đại sứ '+name(d.c,d.t)+' kết thúc • '+why)
 }
 // Sau mỗi trận: cộng thưởng theo đóng góp (bàn, kiến tạo, pha cản phá, cứu thua) và vô địch.
 function match(a,title=false){
  const s=state();if(!s.deals.length)return
  for(const d of s.deals){d.acc+=d.bonus*((a?.hits||0)+(a?.gl||0));if(title)d.acc+=Math.round(d.fee*.1)}
  // Nhãn hàng giày đăng bài khi bạn có pha đẹp, tối đa mỗi 7 ngày một bài.
  const boots=dealOf(0)
  if(boots&&a?.hits>=2&&g.day-s.last>=7){
   s.last=g.day;s.n++
   const l=lang(),shoe=boots.sig?name(0,2)+' '+g.name.split(' ').slice(-1)[0].toUpperCase()+' 1':name(0,boots.t)
   social(name(0,boots.t),l==='vi'?'⚡ '+a.hits+' pha đóng góp trong một trận. '+g.name+' và '+shoe+' không thể cản nổi.':'⚡ '+a.hits+' goal contributions in one game. '+g.name+' and '+shoe+' are unstoppable.',1,'',false)
   Object.assign(M().feed[0],{verified:true,brand182:0,tags:['#'+name(0,boots.t).replace(/[^\p{L}\p{N}]/gu,'')]})
  }
 }
 // ---------- Ký, đàm phán, từ chối ----------
 function accept(i){
  const s=state(),o=s.offers[i];if(!o||g.retired)return
  const old=dealOf(o.c)
  if(old)end(old,'Chuyển sang nhãn hàng cấp cao hơn')
  const d={c:o.c,t:o.t,b:o.b,fee:o.fee,yrs:o.yrs,left:o.yrs,bonus:o.bonus,acc:0,since:g.day,sig:0,y0:yearNo(),got:0}
  s.deals.push(d);s.offers.splice(i,1)
  pay(d,Math.round(d.fee/2),'Phí đại sứ đợt 1')
  const l=lang(),n=name(o.c,o.t)
  social(n,l==='vi'?'🤝 Chào mừng '+g.name+' trở thành đại sứ '+n+'! '+icons[o.c]:'🤝 Welcome to the family, '+g.name+'! Our new '+catsEn[o.c]+' ambassador '+icons[o.c],1,'',false)
  Object.assign(M().feed[0],{verified:true,brand182:1,tags:['#'+n.replace(/[^\p{L}\p{N}]/gu,'')+'Family']})
  impact(Math.round((pro()?[300,3000,15000][o.t]:0)),[1,2,3][o.t],0)
  article(l==='vi'?'Thương mại':'Business',l==='vi'?g.name+' trở thành đại sứ '+n:g.name+' signs with '+n,l==='vi'?'Hợp đồng '+o.yrs+' năm, cấp '+tiers[o.t].toLowerCase()+', ngành '+cats[o.c].toLowerCase()+'.':'A '+o.yrs+'-year '+tiersEn[o.t].toLowerCase()+' '+catsEn[o.c]+' deal.')
  save();open('Đã ký với '+n)
 }
 function haggle(i){
  const s=state(),o=s.offers[i];if(!o||o.x)return
  o.x=1
  const chance=45+offPitch.agentBonus()*2+Math.round((M().rep-50)/2)
  if(api.dice(chance)){o.fee=Math.round(o.fee*1.15/1000)*1000;o.bonus=Math.round(o.bonus*1.15/100)*100;save();return open('Nhãn hàng đồng ý tăng 15%.')}
  s.offers.splice(i,1);s.cool[o.c]=g.day+30;save();open(name(o.c,o.t)+' rút lời mời sau khi bạn đòi thêm.')
 }
 function decline(i){const s=state(),o=s.offers[i];if(!o)return;s.offers.splice(i,1);s.cool[o.c]=g.day+30;save();open()}
 // ---------- Giao diện ----------
 const ambassador=()=>state().deals.map(d=>name(d.c,d.t))
 function open(msg=''){
  const s=state(),t=tierFor(),m=M()
  const req=need.map(([f,r,h],i)=>'<div class="log row"><span>'+tiers[i]+'</span><small>'+digits(f)+' người theo dõi • uy tín '+r+' • tranh cãi dưới '+h+'</small></div>').join('')
  const deals=s.deals.map(d=>'<div class=card182><span>'+icons[d.c]+'</span><div><b>'+esc(name(d.c,d.t))+(d.sig?' • 👟 Signature':'')+'</b><small>'+cats[d.c]+' • '+tiers[d.t]+' • còn '+d.left+' năm</small><small>'+pounds(d.fee)+'/năm • thưởng '+pounds(d.bonus)+'/đóng góp • chờ trả '+pounds(d.acc)+'</small></div></div>').join('')
  const offers=s.offers.map((o,i)=>'<div class="card182 offer182"><span>'+icons[o.c]+'</span><div><b>'+esc(name(o.c,o.t))+'</b><small>'+cats[o.c]+' • '+tiers[o.t]+' • '+o.yrs+' năm • '+(OFFER_DAYS-(g.day-o.day)>0?'hết hạn sau '+(OFFER_DAYS-(g.day-o.day))+' ngày':'hết hạn hôm nay')+'</small><small>'+pounds(o.fee)+'/năm • thưởng '+pounds(o.bonus)+'/đóng góp • vô địch +'+pounds(Math.round(o.fee*.1))+'</small>'+(dealOf(o.c)?'<small class=warm>Thay hợp đồng '+esc(name(o.c,dealOf(o.c).t))+'</small>':'')+'</div></div>'+
   choice('Ký hợp đồng','Nhận ngay '+pounds(Math.round(o.fee/2))+' trước thuế và phí','brand182.accept('+i+')')+(o.x?'':choice('Đàm phán thêm 15%','Có thể bị rút lời mời','brand182.haggle('+i+')'))+choice('Từ chối','Bỏ lời mời này','brand182.decline('+i+')')).join('')
  const past=s.past.slice(0,6).map(p=>'<div class="log row"><span>'+icons[p.c]+' '+esc(name(p.c,p.t))+' • '+awardYear(p.y0)+'–'+awardYear(p.y1)+'</span><small>'+esc(p.end)+' • '+pounds(p.got)+'</small></div>').join('')
  modal('Nhãn hàng đại sứ',(msg?'<p class=mint>'+esc(msg)+'</p>':'')+
   '<div class=brand><small>Thực nhận từ nhãn hàng đại sứ</small><h1>'+pounds(s.got)+'</h1>'+s.deals.length+'/4 ngành • Cấp hiện tại: '+(t<0?'chưa đủ điều kiện':tiers[t])+'</div>'+
   '<p class=tag>HỢP ĐỒNG</p>'+(deals||'<p>Chưa có hợp đồng đại sứ.</p>')+
   '<p class=tag>LỜI MỜI</p>'+(offers||'<p>Chưa có lời mời. Nhãn hàng tìm đến đầu mùa và khi bạn đủ điều kiện cấp cao hơn.</p>')+
   '<p class=tag>ĐIỀU KIỆN</p>'+req+'<p>Phí năm trả 2 đợt (khi ký hoặc đầu mùa, và giữa mùa). Thưởng đóng góp và vô địch trả cuối mùa. Tranh cãi từ 80 sẽ kích hoạt điều khoản đạo đức. Hợp đồng giày toàn cầu kèm 5 triệu người theo dõi hoặc top 10 thế giới mở ra giày signature.</p>'+
   (past?'<p class=tag>ĐÃ KẾT THÚC</p>'+past:'')+back(3))
 }
 function validate(p){
  const s=p.brand182;if(s===undefined)return
  const int=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi,money=n=>Number.isFinite(n)&&n>=0&&n<=1e13
  const ct=x=>int(x.c,0,3)&&int(x.t,0,2)&&int(x.b,0,2)
  if(!s||typeof s!=='object'||!int(s.y,0,1000)||typeof s.mid!=='boolean'||!money(s.got)||!int(s.n,0,1e6)||!int(s.last,-99,30000)
   ||!Array.isArray(s.offers)||s.offers.length>4||!s.offers.every(o=>o&&ct(o)&&money(o.fee)&&int(o.yrs,1,3)&&money(o.bonus)&&int(o.day,0,30000)&&int(o.x,0,1))
   ||!Array.isArray(s.deals)||s.deals.length>4||new Set(s.deals.map(d=>d.c)).size!==s.deals.length||!s.deals.every(d=>d&&ct(d)&&money(d.fee)&&int(d.yrs,1,3)&&int(d.left,0,3)&&money(d.bonus)&&money(d.acc)&&int(d.since,0,30000)&&int(d.sig,0,1)&&int(d.y0,0,1000)&&money(d.got))
   ||s.cool!==undefined&&(!Array.isArray(s.cool)||s.cool.length!==4||!s.cool.every(x=>int(x,0,40000)))||!Array.isArray(s.past)||s.past.length>keepPast||!s.past.every(x=>x&&ct(x)&&int(x.y0,0,1000)&&int(x.y1,0,1000)&&money(x.got)&&typeof x.end==='string'&&x.end.length<=60))throw Error()
 }
 // dice tách riêng để kiểm thử có thể cố định kết quả đàm phán.
 const api={sync,match,offer,accept,haggle,decline,open,validate,state,tierFor,feeOf,ambassador,name,dice:p=>roll(p)}
 return api
})()
