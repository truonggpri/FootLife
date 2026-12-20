// V0.18.3 • Quỹ từ thiện mang tên cầu thủ.
// Thành lập quỹ bằng tiền của bạn (£25.000, cần là cầu thủ chuyên nghiệp). Góp thêm tiền vào quỹ, hoặc cam kết góp theo mỗi đóng góp trong trận (bàn, kiến tạo, cản phá, cứu thua).
// Quỹ chi cho 4 loại dự án: trường học ở quê nhà, sân bóng cộng đồng, bệnh viện nhi, cứu trợ thiên tai (chỉ khi có lời kêu gọi). Mỗi dự án có quy mô nhỏ (14 ngày) hoặc lớn (45 ngày).
// Dự án hoàn thành thì có bài báo, bài đăng, thêm người theo dõi, uy tín, giảm tranh cãi và cải thiện thiện cảm nhóm khán giả liên quan.
// Tranh cãi từ 60 khi dự án hoàn thành: báo chí nghi "đánh bóng tên tuổi", uy tín chỉ cộng một nửa và không giảm tranh cãi.
// Mỗi mùa một đêm gala gây quỹ: CĐV và nhãn hàng đại sứ cùng quyên góp. Mỗi mùa có một lời kêu gọi cứu trợ 21 ngày; có quỹ mà im lặng thì khán giả Việt Nam phật lòng.
// Cam kết theo đóng góp mà không đủ tiền thì thất hứa: mất uy tín, tăng tranh cãi, cam kết bị hủy.
// g.charity183 = {y, on: ngày lập quỹ (-1 chưa lập), fund, given: tổng bạn góp, raised: tổng gây quỹ, pledge: mức cam kết 0–3, ps: cam kết mùa này,
//                 proj: [{k, sz, cost, start, end}], done: [{k, sz, y, d, pr}], gala: năm đã tổ chức gala, ap: {y, day, until, done, miss}, cnt: [4], n, last}
const charity183=(()=>{
 const FOUND=25000,APPEAL_DAYS=21,keepDone=30
 const causes=['Trường học quê nhà','Sân bóng cộng đồng','Bệnh viện nhi','Cứu trợ thiên tai'],icons=['🏫','⚽','🏥','🌊']
 const causesEn=['a school in his hometown','a community pitch','a children\'s hospital','disaster relief']
 const base=[20000,15000,40000,10000],sizes=['Nhỏ','Lớn'],mult=[1,8],days=[14,45]
 const pledges=[0,1000,5000,20000]
 const regions=['miền Trung','Quảng Bình','Hà Tĩnh','Quảng Nam','Yên Bái','Lào Cai','Thừa Thiên Huế']
 // Tác động khi hoàn thành dự án nhỏ: [người theo dõi, uy tín, tranh cãi, nhóm khán giả, thiện cảm]. Dự án lớn ×2,5.
 // Nhóm khán giả theo opinion: 0 CĐV nhà, 3 Việt Nam, 4 trung lập, 5 quốc tế.
 const effect=[[2000,2,-2,3,4],[3000,1,-1,0,4],[2000,3,-4,4,3],[5000,3,-3,3,6]]
 const fresh=()=>({y:yearNo(),on:-1,fund:0,given:0,raised:0,pledge:0,ps:0,proj:[],done:[],gala:-1,ap:null,cnt:[0,0,0,0],n:0,last:-99})
 const state=()=>g.charity183??=fresh()
 const lang=()=>pro()>=1&&pro()<=8?'en':'vi'
 const fundName=()=>'Quỹ '+g.name
 const founded=()=>state().on>=0
 const scale=()=>(pro()?1:.1)*(1+Math.min(10,(M()?.fans||0)/1e6))
 const costOf=(k,sz)=>base[k]*mult[sz]
 const region=()=>regions[yearNo()%regions.length]
 const appealOn=()=>{const a=state().ap;return !!a&&a.y===yearNo()&&!a.done&&g.day<=a.until}
 const running=k=>state().proj.find(p=>p.k===k)
 // Vòng xuất hiện lời kêu gọi cứu trợ trong mùa (cố định theo năm và quê nhà để tải lại không đổi).
 const appealRound=()=>4+(yearNo()*7+Math.max(0,cities.indexOf(g.city)))%12
 function post(text,extra={}){
  social(fundName(),text,1,'',false)
  Object.assign(M().feed[0],{verified:founded(),charity183:1,...extra})
  state().n++
 }
 // Chạy trong render().
 function sync(){
  if(!g||!M()||g.retired)return
  const s=state()
  if(s.y!==yearNo()){
   if(s.ps>0)article('Cộng đồng',g.name+' góp '+pounds(s.ps)+' theo từng pha đóng góp','Cam kết mùa trước của '+g.name+' đã chuyển hết vào '+fundName()+'.')
   s.y=yearNo();s.ps=0
  }
  // Dự án hoàn thành.
  for(const p of [...s.proj])if(g.day>=p.end)complete(p)
  // Lời kêu gọi cứu trợ mỗi mùa.
  if(L()&&pro()&&!finished()&&s.ap?.y!==yearNo()&&round()>=appealRound()){
   s.ap={y:yearNo(),day:g.day,until:g.day+APPEAL_DAYS,done:0,miss:0}
   note('🌊 Lũ lụt ở '+region()+'. Cả nước kêu gọi ủng hộ. Mở Ngoài sân cỏ → Quỹ từ thiện.')
   article('Xã hội','Lũ lụt nghiêm trọng ở '+region(),'Nhiều nghệ sĩ và vận động viên đã lên tiếng kêu gọi ủng hộ đồng bào vùng lũ.')
  }
  // Có quỹ mà im lặng trước lời kêu gọi.
  const a=s.ap
  if(a&&!a.done&&!a.miss&&g.day>a.until){
   a.miss=1
   if(founded()&&M().fans>=100000){
    opinion.mood(3,-3);impact(0,-1,2)
    article('Xã hội',fundName()+' im lặng trước lũ '+region(),'Nhiều khán giả Việt Nam thắc mắc vì sao quỹ mang tên '+g.name+' không tham gia cứu trợ.')
   }
  }
 }
 function complete(p){
  const s=state(),e=effect[p.k],k=p.sz?2.5:1,pr=M().heat>=60?1:0
  s.proj=s.proj.filter(x=>x!==p)
  s.done.unshift({k:p.k,sz:p.sz,y:yearNo(),d:g.day,pr});s.done.length=Math.min(keepDone,s.done.length)
  s.cnt[p.k]++
  impact(e[0]*k*scale(),Math.round(e[1]*k/(pr?2:1)),pr?0:Math.round(e[2]*k))
  opinion.mood(e[3],e[4]*k)
  if(p.k===2)opinion.mood(5,2*k)
  const what=causes[p.k]+(p.sz?' quy mô lớn':'')
  lifeEvent('Hoàn thành dự án '+what.toLowerCase())
  note(icons[p.k]+' '+fundName()+' hoàn thành dự án '+what.toLowerCase()+'.')
  const l=lang(),where=p.k===0?' ở '+g.city:''
  post(icons[p.k]+' '+(p.k===3?'Hàng cứu trợ đã đến tay bà con '+region()+'.':'Dự án '+causes[p.k].toLowerCase()+where+' đã hoàn thành.')+' Cảm ơn tất cả mọi người đã chung tay! ❤️',{tags:['#'+fundName().replace(/[^\p{L}\p{N}]/gu,'')]})
  if(pr)article('Cộng đồng','Từ thiện hay đánh bóng tên tuổi?','Dự án mới của '+fundName()+' ra mắt giữa lúc '+g.name+' đang vướng nhiều tranh cãi. Một số bình luận cho rằng đây là chiêu làm đẹp hình ảnh.')
  else article(l==='vi'?'Cộng đồng':'Community',l==='vi'?fundName()+' hoàn thành '+causes[p.k].toLowerCase():g.name+'\'s foundation funds '+causesEn[p.k],l==='vi'?'Dự án '+sizes[p.sz].toLowerCase()+' trị giá '+pounds(p.cost)+where+'. Người dân địa phương gửi lời cảm ơn.':'The '+pounds(p.cost)+' project was welcomed by the local community.')
 }
 // Sau mỗi trận: góp theo cam kết.
 function match(a){
  const s=state(),per=pledges[s.pledge],hits=(a?.hits||0)+(a?.gl||0)
  if(!founded()||!per||!hits||g.retired)return 0
  const amt=per*hits
  if(g.wallet<amt){
   s.pledge=0;impact(0,-3,5)
   note('💔 Không đủ tiền góp '+pounds(amt)+' theo cam kết. Cam kết bị hủy.')
   article('Cộng đồng',g.name+' thất hứa với quỹ từ thiện','Cầu thủ không thực hiện được cam kết góp tiền theo từng pha đóng góp.')
   return 0
  }
  ledger('Cam kết từ thiện • '+fundName(),-amt)
  s.fund+=amt;s.given+=amt;s.ps+=amt
  opinion.mood(3,Math.min(3,hits*.5))
  if(hits>=2&&g.day-s.last>=7){
   s.last=g.day
   post('⚽ '+hits+' pha đóng góp hôm nay = '+pounds(amt)+' cho '+fundName()+'. Cảm ơn '+g.name+'!')
  }
  return amt
 }
 // ---------- Hành động ----------
 function found(){
  const s=state();if(founded()||g.retired||!pro()||g.wallet<FOUND)return open()
  ledger('Thành lập '+fundName(),-FOUND)
  s.on=g.day;s.fund=FOUND;s.given=FOUND
  impact(1000*scale(),3,-3);opinion.mood(3,4)
  lifeEvent('Thành lập '+fundName())
  post('🤝 '+fundName()+' chính thức ra đời. Mục tiêu: trường học, sân bóng và bệnh viện cho trẻ em Việt Nam.')
  article('Cộng đồng',g.name+' thành lập quỹ từ thiện','Quỹ mang tên cầu thủ sẽ tài trợ trường học, sân bóng cộng đồng và bệnh viện nhi.')
  save();open('Đã thành lập '+fundName()+'.')
 }
 function donate(x){
  const s=state();if(!founded()||g.retired||!(x>0)||g.wallet<x)return open()
  ledger('Quyên góp • '+fundName(),-x)
  s.fund+=x;s.given+=x
  if(x>=100000)impact(0,1,0)
  save();open('Đã góp '+pounds(x)+' vào quỹ.')
 }
 function setPledge(i){
  const s=state();if(!founded()||g.retired||!pledges[i]&&i)return
  s.pledge=i;save()
  if(i)note('🤝 Cam kết góp '+pounds(pledges[i])+' cho mỗi pha đóng góp.')
  open(i?'Từ giờ mỗi pha đóng góp, bạn góp '+pounds(pledges[i])+' vào quỹ.':'Đã dừng cam kết.')
 }
 function galaAmount(){
  const deals=g.brand182?.deals||[]
  return Math.round((5000+M().fans*.02+deals.reduce((t,d)=>t+d.fee*.02,0))/100)*100
 }
 function gala(){
  const s=state();if(!founded()||g.retired||s.gala===yearNo()||!L())return open()
  const x=galaAmount()
  s.gala=yearNo();s.fund+=x;s.raised+=x
  impact(1500*scale(),1,-1);opinion.mood(0,2)
  post('✨ Đêm gala '+fundName()+' quyên góp được '+pounds(x)+'. Cảm ơn CĐV'+((g.brand182?.deals?.length)?' và các nhãn hàng đối tác':'')+'!')
  article('Cộng đồng','Gala từ thiện của '+g.name+' thu '+pounds(x),'Nhiều đồng đội, CĐV và đối tác thương mại có mặt tại đêm gala.')
  save();open('Gala gây quỹ được '+pounds(x)+'.')
 }
 function start(k,sz){
  const s=state(),cost=costOf(k,sz)
  if(!founded()||g.retired||running(k)||s.fund<cost||k===3&&!appealOn())return open()
  s.fund-=cost
  s.proj.push({k,sz,cost,start:g.day,end:g.day+days[sz]})
  if(k===3){
   s.ap.done=1;opinion.mood(3,3)
   post('🌊 '+fundName()+' chuyển '+pounds(cost)+' cứu trợ bà con '+region()+'. Hướng về miền lũ!')
  }
  note(icons[k]+' Khởi công dự án '+causes[k].toLowerCase()+' ('+sizes[sz].toLowerCase()+'). Hoàn thành sau '+days[sz]+' ngày.')
  save();open('Đã khởi động dự án '+causes[k].toLowerCase()+'.')
 }
 // ---------- Giao diện ----------
 function open(msg=''){
  const s=state(),busy=g.retired
  const head='<div class=brand><small>'+esc(fundName())+'</small><h1>'+pounds(s.fund)+'</h1>'+(founded()?'Bạn đã góp '+pounds(s.given)+' • Gây quỹ '+pounds(s.raised)+' • '+s.done.length+' dự án hoàn thành':'Chưa thành lập')+'</div>'
  const ap=s.ap?.y===yearNo()?'<div class="card183 '+(appealOn()?'appeal183':'')+'"><span>🌊</span><div><b>Lũ lụt ở '+region()+'</b><small>'+(s.ap.done?'Quỹ đã chuyển hàng cứu trợ.':appealOn()?'Còn '+(s.ap.until-g.day)+' ngày để ủng hộ.':'Lời kêu gọi đã kết thúc.')+'</small></div></div>':''
  let body
  if(!founded()){
   body='<p>Thành lập quỹ mang tên bạn để tài trợ trường học ở '+esc(g.city)+', sân bóng cộng đồng, bệnh viện nhi và cứu trợ thiên tai. Dự án hoàn thành giúp tăng uy tín, người theo dõi và giảm tranh cãi.</p>'+
    choice('Thành lập quỹ',pro()?'Vốn ban đầu '+pounds(FOUND)+' từ tài khoản (số dư '+pounds(g.wallet)+')':'Cần ký hợp đồng chuyên nghiệp','charity183.found()',busy||!pro()||g.wallet<FOUND)
  }else{
   const run=s.proj.map(p=>'<div class=card183><span>'+icons[p.k]+'</span><div><b>'+causes[p.k]+' • '+sizes[p.sz]+'</b><small>'+pounds(p.cost)+' • hoàn thành sau '+Math.max(0,p.end-g.day)+' ngày</small></div></div>').join('')
   const projects=causes.map((c,k)=>{
    if(running(k))return ''
    if(k===3&&!appealOn())return ''
    return '<p class=tag>'+icons[k]+' '+c.toUpperCase()+(s.cnt[k]?' • ĐÃ LÀM '+s.cnt[k]:'')+'</p>'+[0,1].map(sz=>choice(sizes[sz]+' • '+pounds(costOf(k,sz)),days[sz]+' ngày'+(s.fund<costOf(k,sz)?' • quỹ chưa đủ':''),'charity183.start('+k+','+sz+')',busy||s.fund<costOf(k,sz))).join('')
   }).join('')
   const gifts=[10000,100000,1000000].map(x=>choice('Góp '+pounds(x),'Từ tài khoản (số dư '+pounds(g.wallet)+')','charity183.donate('+x+')',busy||g.wallet<x)).join('')
   const pl='<div class="row pl183">'+pledges.map((x,i)=>'<button class="'+(s.pledge===i?'on183':'')+'" onclick="charity183.setPledge('+i+')" '+(busy?'disabled':'')+'>'+(x?'£'+x/1000+'K':'Tắt')+'</button>').join('')+'</div><small>Mỗi bàn, kiến tạo, cản phá hoặc cứu thua góp mức đã chọn vào quỹ. Không đủ tiền thì thất hứa. Mùa này: '+pounds(s.ps)+'.</small>'
   const done=s.done.slice(0,8).map(d=>'<div class="log row"><span>'+icons[d.k]+' '+causes[d.k]+' • '+sizes[d.sz]+'</span><small>'+awardYear(d.y)+(d.pr?' • bị nghi đánh bóng':'')+'</small></div>').join('')
   body=(run?'<p class=tag>ĐANG THỰC HIỆN</p>'+run:'')+projects+
    '<p class=tag>GÓP VÀO QUỸ</p>'+gifts+
    '<p class=tag>CAM KẾT THEO PHA ĐÓNG GÓP</p>'+pl+
    '<p class=tag>GALA GÂY QUỸ</p>'+choice('Tổ chức gala',s.gala===yearNo()?'Đã tổ chức mùa này':'Dự kiến thu khoảng '+pounds(galaAmount())+' • mỗi mùa một lần','charity183.gala()',busy||s.gala===yearNo()||!L())+
    (done?'<p class=tag>ĐÃ HOÀN THÀNH</p>'+done:'')+
    '<p><small>Tranh cãi từ 60 khi dự án hoàn thành thì báo chí nghi bạn đánh bóng tên tuổi: uy tín chỉ cộng một nửa, tranh cãi không giảm.</small></p>'
  }
  modal('Quỹ từ thiện',(msg?'<p class=mint>'+esc(msg)+'</p>':'')+head+ap+body+'<button class="tiny goBack" onclick="offPitch.open()">← Ngoài sân cỏ</button>')
 }
 function validate(p){
  const s=p.charity183;if(s===undefined)return
  const int=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi,money=n=>Number.isFinite(n)&&n>=0&&n<=1e13
  if(!s||typeof s!=='object'||!int(s.y,0,1000)||!int(s.on,-1,30000)||!money(s.fund)||!money(s.given)||!money(s.raised)||!int(s.pledge,0,pledges.length-1)||!money(s.ps)
   ||!int(s.gala,-1,1000)||!int(s.n,0,1e6)||!int(s.last,-99,30000)||!Array.isArray(s.cnt)||s.cnt.length!==4||!s.cnt.every(x=>int(x,0,1e4))
   ||!Array.isArray(s.proj)||s.proj.length>4||new Set(s.proj.map(x=>x.k)).size!==s.proj.length||!s.proj.every(x=>x&&int(x.k,0,3)&&int(x.sz,0,1)&&money(x.cost)&&int(x.start,0,30000)&&int(x.end,0,30100)&&x.end>=x.start)
   ||!Array.isArray(s.done)||s.done.length>keepDone||!s.done.every(x=>x&&int(x.k,0,3)&&int(x.sz,0,1)&&int(x.y,0,1000)&&int(x.d,0,30000)&&int(x.pr,0,1))
   ||s.ap!==null&&(!s.ap||typeof s.ap!=='object'||!int(s.ap.y,0,1000)||!int(s.ap.day,0,30000)||!int(s.ap.until,0,30100)||!int(s.ap.done,0,1)||!int(s.ap.miss,0,1)))throw Error()
 }
 return {sync,match,found,donate,setPledge,gala,start,open,validate,state,founded,costOf,galaAmount,appealOn,appealRound,pledges,causes,icons}
})()
