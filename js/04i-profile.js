// V0.18.0 • Trang cá nhân trên mạng xã hội và báo chí kéo người theo dõi.
// Báo chí: sau mỗi trận giải, 3 tờ báo chấm điểm (press151.report). Mỗi tờ có độ phủ riêng; bài khen kéo thêm người theo dõi
// (báo tiếng Việt kéo khán giả Việt Nam, báo tiếng Anh kéo khán giả quốc tế), bài chê làm tăng tranh cãi.
// Quan hệ tốt với tòa soạn khuếch đại bài khen và làm dịu bài chê. Siêu phẩm và giải thưởng lên báo cũng kéo người theo dõi.
// Trang cá nhân: ảnh bìa màu CLB, avatar, dấu tích xanh, tiểu sử, số người theo dõi, ghim bài, tab Bài viết, Khoảnh khắc,
// Được gắn thẻ, Thống kê (biểu đồ người theo dõi, tỉ lệ khán giả, báo chí mang lại bao nhiêu), Huy hiệu. Cột mốc người theo dõi có bài chúc mừng.
// g.prof180 = {y, bio, pin: id bài ghim (0 = không), av: khung avatar 0–3, hist: [[năm, vòng, người theo dõi]],
//              ms: số cột mốc đã đạt, press: [người theo dõi mỗi tòa soạn mang lại trong mùa], pt: tổng báo chí cả sự nghiệp, key: vòng đã ghi}
const profile180=(()=>{
 const keepHist=80,bioMax=120
 const marks=[10000,50000,100000,500000,1000000,5000000,10000000,50000000,100000000]
 // Độ phủ của 6 tòa soạn theo thứ tự press81.outlets: lá cải VN, chuyên môn VN, báo địa phương, lá cải quốc tế, chuyên môn quốc tế, châu Á.
 const reach=[1.2,.7,1,1.5,1,1.1]
 const frames=[['#7c3aed','#22d3ee'],['#f59e0b','#ef4444'],['#10b981','#3b82f6'],['#f472b6','#a855f7']]
 const fresh=()=>({y:yearNo(),bio:'',pin:0,av:0,hist:[],ms:marks.filter(x=>(M()?.fans??0)>=x).length,press:[0,0,0,0,0,0],pt:0,key:''})
 const state=()=>{const s=g.prof180??=fresh();if(s.y!==yearNo())Object.assign(s,{y:yearNo(),press:[0,0,0,0,0,0]});return s}
 const scale=()=>pro()?80:8
 const rel=i=>opinion.state()?.press?.[i]??50
 // ---------- Báo chí kéo người theo dõi ----------
 // rates = [[tòa soạn, điểm, lời bình]] từ press151.ratings.
 function press(rates){
  if(!g||!M()||!Array.isArray(rates))return 0
  const s=state();let total=0,heat=0
  for(const [i,score] of rates){
   if(!press81.outlets[i])continue
   const d=score-6.5,b=1+(rel(i)-50)/100
   // Bài khen: quan hệ tốt khuếch đại. Bài chê: quan hệ tốt làm dịu.
   const n=Math.round(scale()*reach[i]*(d>=0?d*b:d/b)*(d>=0?1.3:1))
   total+=n;s.press[i]+=n
   if(d>=1){if(press81.outlets[i][1]==='en')opinion.mood(5,1);else opinion.mood(3,1)}
   if(d<=-1.5)heat+=press81.outlets[i][2]==='tabloid'?3:1
  }
  impact(total,0,heat)
  s.pt+=total
  return total
 }
 // Bài báo đặc biệt (siêu phẩm, giải thưởng): kéo người theo dõi theo độ lớn. lang 'en' tính cho báo quốc tế.
 function feature(size,lang='vi'){
  if(!g||!M())return 0
  const s=state(),n=Math.round(scale()*size*(lang==='en'?1.3:1)),i=lang==='en'?4:1
  s.press[i]+=n;s.pt+=n;impact(n,0,0)
  return n
 }
 // ---------- Theo dõi ----------
 // Ghi người theo dõi sau mỗi vòng giải.
 function record(n){
  if(!g||!M())return
  const s=state(),key=yearNo()+'-'+n
  if(s.key===key)return
  s.key=key;s.hist.push([yearNo(),n,M().fans]);if(s.hist.length>keepHist)s.hist.splice(0,s.hist.length-keepHist)
 }
 // Chạy trong render(): cột mốc người theo dõi.
 function sync(){
  if(!g||!M()||g.retired)return
  const s=state(),fans=M().fans
  while(s.ms<marks.length&&fans>=marks[s.ms]){
   const x=marks[s.ms];s.ms++
   const label=short(x)
   social(homeClub(),'🎉 Chúc mừng '+g.name+' cán mốc '+label+' người theo dõi! Cảm ơn tất cả mọi người đã luôn đồng hành.',1,'',false)
   Object.assign(M().feed[0],{verified:true,ms180:x,tags:['#'+label.replace(/\s/g,'')+'Followers']})
   impact(0,x>=1000000?3:1,0)
   note('📈 Trang cá nhân của bạn vừa cán mốc '+label+' người theo dõi.'+(x>=1000000?' Các nhãn hàng lớn bắt đầu để ý tới bạn.':''))
  }
 }
 // Số gọn cho hàng đếm trên trang cá nhân: 6,1 tr • 61,2K.
 const compact=n=>n>=1e6?(n/1e6).toFixed(n>=1e8?0:1).replace('.',',')+' tr':n>=1e4?(n/1e3).toFixed(n>=1e5?0:1).replace('.',',')+'K':digits(n)
 const short=n=>n>=1e6?(n/1e6)+' triệu':n>=1e3?(n/1e3)+'K':String(n)
 // ---------- Dữ liệu cho trang ----------
 const verified=()=>M().fans>=100000||M().rep>=75
 const handle=()=>'@'+g.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^A-Za-z0-9]/g,'').toLowerCase()+g.no
 const bio=()=>state().bio||positions[g.pos]+' • '+(L()?homeClub():'Tự do')+' • Áo số '+g.no+' ⚽'
 const mine=()=>M().feed.filter(p=>p.mine)
 const likes=()=>mine().reduce((n,p)=>n+p.likes+Number(p.liked),0)
 const following=()=>{try{return 40+(R()?.all?.length??0)*3+Math.min(400,Math.round(M().fans/50000))}catch{return 40}}
 const tagged=()=>{const n=g.name;return M().feed.filter(p=>!p.mine&&(p.text.includes(n)||p.clip171||p.ms180))}
 function badges(){
  const out=[],add=(icon,name,n)=>{if(n)out.push([icon,name,n])}
  const gl=g.gala170?.past??[],count=k=>gl.filter(x=>x.me.includes(k)).length
  for(const [id,r] of Object.entries(g.loyalty215?.teams||{}))if(r.legend)add('🏟️','Huyền thoại • '+cupName(+id),1)
  add('🏆','Quả bóng vàng',count('ball'))
  add('👟','Chiếc giày vàng',count('boot'))
  add('🌟','Cầu thủ xuất sắc nhất giải',count('poty'))
  add('🌱','Cầu thủ trẻ xuất sắc',count('young'))
  add('🧤','Thủ môn xuất sắc',count('gk'))
  add('🎯','Bàn thắng đẹp nhất mùa',count('goal'))
  add('🌍','Đội hình tiêu biểu thế giới',count('xi'))
  add('📋','Đội hình tiêu biểu giải',count('lxi'))
  add('🗳️','Bàn thắng đẹp nhất vòng',g.goal171?.all??0)
  add('🎬','Clip highlight',g.goal171?.n??0)
  add('📈','Cột mốc người theo dõi',state().ms)
  if(g.brand182?.deals?.length)add('💼','Đại sứ nhãn hàng',g.brand182.deals.length)
  if(g.brand182?.deals?.some(d=>d.sig))add('👟','Giày signature',1)
  if(g.charity183?.on>=0)add('🤝','Quỹ từ thiện • dự án hoàn thành',g.charity183.done.length)
  if(g.celeb181?.sig>=0)add(celeb181.list[g.celeb181.sig][2],'Ăn mừng thương hiệu: '+celeb181.list[g.celeb181.sig][0],1)
  if(verified())out.unshift(['✔️','Tài khoản xác minh',1])
  return out
 }
 // Tỉ lệ khán giả theo nhóm của Dư luận (chỉ nhóm đang theo dõi).
 function audienceSplit(){
  const o=opinion.state(),names=['CĐV CLB hiện tại','CĐV CLB cũ','CĐV đối thủ','Khán giả Việt Nam','Người xem trung lập','Khán giả quốc tế']
  if(!o)return []
  const total=o.seg.reduce((n,x)=>n+Math.max(0,x[0]),0)||1
  return o.seg.map((x,i)=>[names[i],Math.round(100*Math.max(0,x[0])/total),x[1]]).filter(x=>x[1]>0)
 }
 // ---------- Giao diện ----------
 function chart(){
  const h=state().hist.filter(x=>x[0]===yearNo()||x[0]===yearNo()-1)
  if(h.length<2)return '<p>Chơi thêm vài vòng để thấy biểu đồ người theo dõi.</p>'
  const max=Math.max(...h.map(x=>x[2])),min=Math.min(...h.map(x=>x[2])),w=320,ht=110,span=Math.max(1,max-min)
  const pts=h.map((x,i)=>[Math.round(i*w/(h.length-1)),Math.round(ht-6-(x[2]-min)/span*(ht-16))])
  return '<svg class=chart180 viewBox="0 0 '+w+' '+ht+'" role="img" aria-label="Biểu đồ người theo dõi"><polyline fill="none" stroke="#a597ff" stroke-width="3" stroke-linejoin="round" points="'+pts.map(p=>p.join(',')).join(' ')+'"/><polygon fill="#a597ff22" points="0,'+ht+' '+pts.map(p=>p.join(',')).join(' ')+' '+w+','+ht+'"/></svg><div class=row><small>'+digits(min)+'</small><small>'+digits(max)+'</small></div>'
 }
 function head(){
  const s=state(),m=M(),[a,b]=frames[s.av%frames.length],club=L()?paint[L().team]:colors[g.color]
  const init=g.name.split(' ').map(x=>x[0]).slice(-2).join('').toUpperCase()
  return '<div class=prof180><div class=cover180 style="background:linear-gradient(135deg,'+club+',#0b1020)"><small>'+esc(L()?homeClub():'Football Life')+'</small></div>'+
   '<div class=id180><button class=av180 style="background:linear-gradient(135deg,'+a+','+b+')" onclick="profile180.frame()" aria-label="Đổi khung avatar"><b>'+esc(init)+'</b><i>'+esc(g.no)+'</i></button>'+
   '<div><h2>'+esc(g.name)+(verified()?' <span class=tick180 title="Tài khoản xác minh">✔</span>':'')+'</h2><small>'+esc(handle())+'</small></div></div>'+
   '<p class=bio180>'+esc(bio())+(g.brand182?.deals?.length?'<br><small class=amb180>Đại sứ: '+esc(brand182.ambassador().join(' • '))+'</small>':'')+' <button class=edit180 onclick="profile180.edit()">✏️ Sửa</button></p>'+
   '<div class=count180><div><b title="'+digits(m.fans)+'">'+compact(m.fans)+'</b><small>Người theo dõi</small></div><div><b>'+compact(following())+'</b><small>Đang theo dõi</small></div><div><b>'+compact(likes())+'</b><small>Lượt thích</small></div><div><b>'+m.posts+'</b><small>Bài viết</small></div></div></div>'
 }
 const tabs=['Bài viết','Khoảnh khắc','Được gắn thẻ','Thống kê','Huy hiệu','Ăn mừng','Ảnh']
 function open(tab=0){
  if(!M())return
  const s=state()
  let body=''
  if(tab===0){
   const list=mine(),pin=list.find(p=>p.id===s.pin)
   body=(g.retired?'':choice('＋ Tạo bài viết',postLimit()||'Chọn mẫu, ảnh và đồng đội','compose()',!!postLimit())+choice('Ảnh của tôi','Xem ảnh trong các bài gần đây','profile180.open(6)'))+(pin?'<p class=tag>📌 BÀI ĐÃ GHIM</p>'+postCard(pin)+'<button class=tiny onclick="profile180.pinIt(0)">Bỏ ghim</button>':'')+
    (list.filter(p=>p!==pin).map(p=>postCard(p)+'<button class=tiny onclick="profile180.pinIt('+p.id+')">📌 Ghim lên đầu trang</button>').join('')||(pin?'':'<p>Bạn chưa đăng bài nào. Vào Mạng XH để đăng bài đầu tiên.</p>'))
  }
  if(tab===1){
   const clips=M().feed.filter(p=>p.clip171),top=g.goal171?.y===yearNo()?g.goal171.top:[]
   body=(top.length?'<p class=tag>TOP PHA ĐẸP MÙA NÀY</p>'+top.map(x=>'<div class=log><small>'+esc(x.comp)+' • '+x.m+'′ • '+x.s+'/100</small><p>'+esc(goal171.desc[x.st][0])+'</p></div>').join(''):'')+
    (clips.map(p=>postCard(p)).join('')||(top.length?'':'<p>Chưa có clip highlight nào. Ghi bàn đẹp để lên clip.</p>'))
  }
  if(tab===2)body=tagged().map(p=>postCard(p)).join('')||'<p>Chưa có bài nào gắn thẻ bạn.</p>'
  if(tab===3){
   const sp=audienceSplit(),pt=s.press.reduce((x,y)=>x+y,0)
   body='<p class=tag>NGƯỜI THEO DÕI</p>'+chart()+
    '<p class=tag>KHÁN GIẢ</p>'+(sp.map(([n,p,mood])=>'<div class="log row"><span>'+n+'</span><b class="'+(mood<0?'warm':'mint')+'">'+p+'%</b></div>').join('')||'<p>Chưa có dữ liệu.</p>')+
    '<p class=tag>BÁO CHÍ MANG LẠI MÙA NÀY • '+change(pt)+'</p>'+press81.outlets.slice(0,s.press.length).map(([name,lang],i)=>'<div class="log row"><span>'+esc(name.replace('{city}',g.city))+(lang==='en'?' <i class=lang81>EN</i>':'')+'</span><b class="'+(s.press[i]<0?'warm':'mint')+'">'+change(s.press[i])+'</b></div>').join('')+
    '<p>Báo chí cả sự nghiệp: '+change(s.pt)+' người theo dõi. Báo tiếng Anh kéo khán giả quốc tế, báo trong nước kéo khán giả Việt Nam. Quan hệ tốt với tòa soạn giúp bài khen lan rộng hơn.</p>'
  }
  if(tab===4){
   const b=badges(),next=marks[s.ms]
   body=(b.map(([i,n,c])=>'<div class="badge180"><span>'+i+'</span><b>'+esc(n)+'</b><i>'+(c>1?'×'+c:'')+'</i></div>').join('')||'<p>Chưa có huy hiệu nào.</p>')+(next?'<p class=mint>Cột mốc tiếp theo: '+short(next)+' người theo dõi (còn '+digits(Math.max(0,next-M().fans))+').</p>':'')
  }
  if(tab===6)body=personal214.gallery(mine())
  if(tab===5)return celeb181.view()
  modal('Trang cá nhân',head()+'<div class=nav180 role=tablist>'+tabs.map((t,i)=>'<button class="'+(tab===i?'current':'')+'" onclick="profile180.open('+i+')">'+t+'</button>').join('')+'</div>'+body+back(0))
 }
 function edit(){
  modal('Sửa tiểu sử','<p>Tối đa '+bioMax+' ký tự. Để trống để dùng tiểu sử mặc định.</p><input id=bio180 maxlength='+bioMax+' value="'+esc(state().bio)+'">'+choice('Lưu tiểu sử','Hiển thị trên trang cá nhân','profile180.saveBio()')+'<button class="tiny goBack" onclick="profile180.open()">← Trang cá nhân</button>')
 }
 function saveBio(){
  const v=String($('bio180')?.value??'').replace(/[\u0000-\u001f]/g,'').trim().slice(0,bioMax)
  state().bio=v;save();open()
 }
 function pinIt(id){
  const s=state();s.pin=id&&mine().some(p=>p.id===id)?id:0;save();open()
 }
 function frame(){state().av=(state().av+1)%frames.length;save();open()}
 function validate(p){
  const s=p.prof180;if(s===undefined)return
  const int=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi
  if(!s||typeof s!=='object'||!int(s.y,0,1000)||typeof s.bio!=='string'||s.bio.length>bioMax||!int(s.pin,0,1e9)||!int(s.av,0,frames.length-1)||!int(s.ms,0,marks.length)
   ||!Array.isArray(s.press)||s.press.length!==6||!s.press.every(x=>int(x,-1e12,1e12))||!int(s.pt,-1e13,1e13)||typeof s.key!=='string'||s.key.length>20
   ||!Array.isArray(s.hist)||s.hist.length>keepHist||!s.hist.every(x=>Array.isArray(x)&&x.length===3&&int(x[0],0,1000)&&int(x[1],0,60)&&int(x[2],0,1e13)))throw Error()
 }
 return {press,feature,record,sync,open,edit,saveBio,pinIt,frame,validate,state,badges,verified,handle,marks}
})()
