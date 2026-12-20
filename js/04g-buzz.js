// V0.15.2 • Mạng xã hội sôi động.
// - Tài khoản thế giới: sao AI và CLB đăng bài về sự kiện của bản tin nóng (hat-trick, trận đậm, địa chấn, vô địch, bom tấn...).
// - Hashtag thế giới: mỗi tin nóng tạo hoặc hâm nóng một hashtag, nguội dần theo ngày.
// - Thread trận đấu sau mỗi vòng giải của bạn, kèm meme khi trận có điểm nhấn.
// - Tin nhắn riêng từ cầu thủ khác: đối thủ vừa gặp, ngôi sao của CLB đang hỏi mua bạn.
// Tài khoản ở giải nước ngoài viết tiếng Anh, tài khoản V.League viết tiếng Việt.
// g.buzz152 = {day, tags: [{tag, lang, k, c, heat, day, count}], th: roundKey thread gần nhất, dm: ngày nhắn gần nhất, ap: năm đã nhắn mời, n: số bài thế giới}
const buzz152=(()=>{
 const maxTags=6,feedCap=40
 const letters=s=>String(s).replace(/[^\p{L}\p{N}]/gu,'')
 const fresh=()=>({day:g.day,tags:[],th:'',dm:-99,ap:-1,n:0})
 const state=()=>g.buzz152??=fresh()
 const seed=s=>[...String(s)].reduce((x,ch)=>x*31+ch.charCodeAt(0)>>>0,7)
 const pickBy=(list,s)=>list[seed(s)%list.length]
 const langOf=c=>c===9?'vi':'en'
 // ---------- Chữ ----------
 const T={
  tag:{war:{vi:v=>'#'+letters(v.p)+'Ve'+letters(v.t),en:v=>'#'+letters(v.p)+'To'+letters(v.t)},
   hat:{vi:v=>'#'+letters(v.p)+'Hattrick',en:v=>'#'+letters(v.p)+'Hattrick'},
   rout:{vi:v=>'#'+letters(v.t)+letters(v.o),en:v=>'#'+letters(v.t)+letters(v.o)},
   upset:{vi:v=>'#ĐịaChấn'+letters(v.t),en:v=>'#'+letters(v.t)+'Shock'},
   lead:{vi:v=>'#'+letters(v.t)+'ĐầuBảng',en:v=>'#'+letters(v.t)+'TopOfTheTable'},
   title:{vi:v=>'#'+letters(v.t)+'VôĐịch',en:v=>'#'+letters(v.t)+'Champions'},
   goals:{vi:v=>'#'+letters(v.p)+'Goals',en:v=>'#'+letters(v.p)+'Goals'},
   move:{vi:v=>'#Welcome'+letters(v.p),en:v=>'#Welcome'+letters(v.p)},
   top:{vi:v=>'#'+letters(v.p)+'Số1',en:v=>'#'+letters(v.p)+'No1'}},
  star:{vi:['Không thể vui hơn! Cảm ơn đồng đội và các CĐV đã luôn bên cạnh 🙏','Ngày hôm nay sẽ ở lại trong tim tôi mãi mãi ⚽❤️','Làm việc chăm chỉ rồi sẽ được đền đáp. Tiếp tục nào! 💪'],
   en:['What a night! Thank you teammates and fans, this one is for you 🙏','Dreams do come true ⚽❤️ Back to work tomorrow.','Hard work pays off. Onto the next one 💪']},
  club:{rout:{vi:v=>'KẾT THÚC: '+v.t+' '+v.s+' '+v.o+' 💥 Một buổi chiều hoàn hảo!',en:v=>'FULL TIME: '+v.t+' '+v.s+' '+v.o+' 💥 What a performance!'},
   upset:{vi:v=>'KẾT THÚC: '+v.t+' '+v.s+' '+v.o+'. Không gì là không thể! 🔥',en:v=>'FULL TIME: '+v.t+' '+v.s+' '+v.o+'. Believe! 🔥'},
   lead:{vi:v=>'Chúng ta đang ở vị trí số 1 🔝 Cảm ơn các CĐV!',en:v=>'Top of the league 🔝 Keep believing!'},
   title:{vi:v=>'🏆 VÔ ĐỊCH! '+v.t+' là nhà vua mùa này!',en:v=>'🏆 CHAMPIONS! '+v.t+' are the kings this season!'},
   move:{vi:v=>'✍️ CHÀO MỪNG '+v.p.toUpperCase()+'! Chính thức gia nhập '+v.t+'.',en:v=>'✍️ WELCOME '+v.p.toUpperCase()+'! Officially a '+v.t+' player.'}},
  fans:{vi:['Đỉnh thật sự! 🔥','Mùa này ai cản nổi?','Xem lại highlight 10 lần rồi 😂','Không thể tin được!','Bao giờ V.League mình có được như vậy?','Hay quá trời ơi'],
   en:['Absolute cinema 🔥','Who stops them now?','Watched the highlights ten times 😂','Unreal!','This is why we love football','GOAT behaviour']},
  dm:{rival:{vi:['Trận hay đấy {nick}. Lần sau tôi sẽ không để ông thoải mái vậy đâu 😄','Chúc mừng nhé, hôm nay ông chơi quá ổn. Hẹn lượt về!'],
    en:['Great game today {nick}. Next time I will not give you that much space 😄','Respect, you were class today. See you in the return fixture!']},
   buyer:{vi:['Nghe nói ông có thể về {club} 👀 Bên này đang chờ ông đấy!','Phòng thay đồ {club} đang bàn tán về ông. Về đây chơi cùng tụi tôi đi!'],
    en:['Heard you might join us at {club} 👀 The lads are waiting!','The {club} dressing room keeps talking about you. Come and play with us!']}},
  back:{vi:[['Cảm ơn ông, hẹn gặp lại trên sân!','Chắc chắn rồi, giữ sức nhé!'],['Lần sau tôi còn ghi nhiều hơn 😏','Ha, để xem nhé!']],
   en:[['Thanks mate, see you on the pitch!','For sure, take care!'],['Next time I will score even more 😏','Ha, we will see about that!']]},
  meme:{vi:{hat:['Thủ môn {rival} sau trận: 😵‍💫','Ba bàn, một chiếc bóng mang về nhà ⚽⚽⚽'],star:['Số {no} hôm nay bật chế độ 🎮 Huyền thoại','Đối thủ: lên kế hoạch cả tuần. Số {no}: 🫠'],flop:['Số {no} hôm nay: 🚶 đi dạo 90 phút','HLV khi nhìn số {no} hôm nay: 🤦'],big:['{club} hôm nay đá như phim hành động 🎬','{rival} xin được về sớm 🏃'],nil:['0-0, khán giả ngủ gật lúc nào không hay 😴','Hai thủ môn được nghỉ ngơi cả trận 🧘']},
   en:{hat:['{rival} keeper after the game: 😵‍💫','Three goals, one match ball ⚽⚽⚽'],star:['Number {no} today: cheat codes activated 🎮','Opponents: a week of planning. Number {no}: 🫠'],flop:['Number {no} today: 🚶 a 90-minute walk','The manager watching number {no} today: 🤦'],big:['{club} played like an action movie today 🎬','{rival} asking to go home early 🏃'],nil:['0-0. Everyone fell asleep 😴','Both keepers had a spa day 🧘']}},
  crowd:{win:{vi:['3 điểm ngọt ngào! 🔥','Đá vậy thì ai cản nổi','Hôm nay xứng đáng'],en:['Massive three points 🔥','Proper performance that','Deserved win']},
   draw:{vi:['Một điểm cũng là điểm','Tiếc thật sự, ăn được mà','Bế tắc quá anh em ơi'],en:['A point is a point','Should have won that','Lacked ideas today']},
   loss:{vi:['Thôi, làm lại từ đầu 😞','Hàng thủ hôm nay như đi chợ','Buồn nhưng vẫn ủng hộ'],en:['Back to the drawing board 😞','Defending was shambolic','Gutted, but we go again']}},
  laugh:{vi:['😂😂😂','Chuẩn không cần chỉnh','Admin lầy quá','Cười đau bụng'],en:['😂😂😂','Spot on','Admin is cooking','I am crying']},
  meme_acct:{vi:'Hội Chế Ảnh Bóng Đá',en:'Footy Memes Daily'},
  thread_acct:{vi:'Góc Trận Đấu',en:'Matchday Live'}
 }
 const fill=(s,v)=>s.replace(/\{(\w+)\}/g,(m,k)=>v[k]??m)
 // ---------- Hashtag thế giới ----------
 function sync(){
  if(!g?.media||!L())return
  const s=state(),gone=Math.max(0,g.day-s.day)
  if(gone){s.tags.forEach(t=>t.heat-=8*gone);s.tags=s.tags.filter(t=>t.heat>0);s.day=g.day}
 }
 function hashtag(x){
  const v=x.v||{},make=T.tag[x.k]?.[x.lang];if(!make||!(v.p||v.t))return null
  const tag=make(v).slice(0,60);if(tag.length<3)return null
  const s=state(),old=s.tags.find(t=>t.tag===tag)
  if(old){old.heat=Math.min(100,old.heat+30);old.count+=500;return tag}
  s.tags.push({tag,lang:x.lang,k:x.k,c:x.c,heat:Math.min(100,x.heat),day:g.day,count:800+seed(tag)%9000+(x.c>=1&&x.c<=5?20000:0)})
  s.tags.sort((a,b)=>b.heat-a.heat);s.tags.length=Math.min(maxTags,s.tags.length)
  return tag
 }
 // ---------- Tài khoản thế giới ----------
 // Gọi từ wire150.sync với các tin vừa chọn. Mỗi lần chỉ đăng một bài (tin nóng nhất) để bảng tin không bị ngập.
 function world(items){
  if(g.retired||!g.media||!items.length)return
  sync()
  const tags=items.map(x=>[x,hashtag(x)])
  const [x,tag]=tags.sort((a,b)=>b[0].heat-a[0].heat)[0],v=x.v||{}
  const lang=langOf(x.c),solo=['hat','goals','top'].includes(x.k)
  const author=solo?v.p:x.k==='move'?v.t:v.t
  if(!author)return
  const text=solo?pickBy(T.star[lang],author+g.day):T.club[x.k]?.[lang]?.(v)
  if(!text)return
  social(author,text,1,'',false)
  const p=M().feed[0],big=x.c>=1&&x.c<=5
  p.likes=Math.round((big?60000:8000)*(1+seed(author+x.k)%40/10))
  Object.assign(p,{world152:solo?'star':'club',verified:true,views:p.likes*14,shares:Math.round(p.likes*.06),club:leagues[x.c]||'',tags:tag?[tag]:[],
   comments:[0,1,2].map(i=>({name:fanNames[(seed(author)+i*3)%10],msg:pickBy(T.fans[lang],author+i),neg:false,lang}))})
  M().feed.length=Math.min(feedCap,M().feed.length)
  state().n++
 }
 function strip(){
  const s=g.buzz152;if(!s?.tags.length)return ''
  return '<p class=tag>THẾ GIỚI ĐANG BÀN</p><div class="trends82 world152">'+s.tags.map((t,i)=>'<button onclick="buzz152.view('+i+')">'+esc(t.tag)+'<small>'+feed82.compact(t.count)+' bài'+(t.lang==='en'?' • EN':'')+'</small></button>').join('')+'</div>'
 }
 function view(i){
  const t=g.buzz152?.tags[i];if(!t)return
  const list=M().feed.filter(p=>p.tags?.includes(t.tag))
  modal(t.tag,'<div class=brand><small>'+esc(leagues[t.c]||'Thế giới')+' • '+(t.lang==='en'?'Mạng quốc tế':'Mạng Việt Nam')+'</small><h1>'+feed82.compact(t.count)+'</h1><small>bài viết dùng hashtag này</small></div>'+(list.map(p=>postCard(p)).join('')||'<p>Bài gốc đã trôi khỏi bảng tin.</p>')+back(0))
 }
 // ---------- Thread trận đấu và meme ----------
 function match(a,rating,n,club,rival,line){
  if(g.retired)return
  const s=state(),key=roundKey();if(s.th===key)return
  s.th=key
  const lang=pro()>=1&&pro()<=8?'en':'vi',v={club,rival,no:g.no,p:g.name}
  const moments=lang==='vi'?a.events.filter(e=>/^\d+(′| m) • /.test(e)).slice(-3):[]
  const head=lang==='vi'?'🧵 THREAD: '+line+' • Vòng '+n:'🧵 MATCH THREAD: '+line+' • Round '+n
  social(T.thread_acct[lang],head+(lang==='vi'?'. Vào đây bàn luận nào!':'. Discuss!'),a.us>a.them?1:a.us<a.them?-1:0,'',false)
  const p=M().feed[0],rate=lang==='vi'?'Số '+g.no+' hôm nay '+rating+' điểm, các ông thấy sao?':'Number '+g.no+' rated '+rating+'. Fair?'
  const mood=a.us>a.them?'win':a.us<a.them?'loss':'draw',crowd=T.crowd[mood][lang]
  p.comments=[...moments.map((m,i)=>({name:fanNames[(n+i)%10],msg:m,neg:false,lang})),{name:fanNames[(n+5)%10],msg:rate,neg:rating<6,lang},...[0,1].map(i=>({name:fanNames[(n+7+i)%10],msg:crowd[(n+i)%crowd.length],neg:mood==='loss',lang}))]
  Object.assign(p,{thread152:1,verified:true,views:p.likes*11,shares:Math.round(p.likes*.03)})
  // Meme khi trận có điểm nhấn.
  // Meme điểm cao/thấp đã có ở feed82 (theo sự kiện dư luận), ở đây chỉ làm hat-trick, trận đậm và 0-0.
  const kind=a.hits>=3&&g.pos===0?'hat':Math.abs(a.us-a.them)>=3?'big':a.us+a.them===0?'nil':''
  if(kind){
   const text=fill(pickBy(T.meme[lang][kind],line+n),v)
   social(T.meme_acct[lang],text,1,'',false)
   const q=M().feed[0]
   Object.assign(q,{meme152:kind,verified:true,likes:q.likes*3,views:q.likes*36,shares:Math.round(q.likes*.15),comments:[0,1,2].map(i=>({name:fanNames[(n+i*2)%10],msg:T.laugh[lang][(n+i)%4],neg:false,lang}))})
  }
  M().feed.length=Math.min(feedCap,M().feed.length)
  dmAfter(a,rating,n)
 }
 const memeArt=p=>p.meme152?'<div class=meme152><b>'+esc(p.text)+'</b><span>'+({hat:'⚽⚽⚽',star:'🎮',flop:'🚶',big:'🎬',nil:'😴'}[p.meme152]||'😂')+'</span></div>':''
 // ---------- Tin nhắn từ cầu thủ khác ----------
 function contact(name,club,lang,age){
  let p=R().all.find(x=>x.role==='Sao'&&x.name===name)
  if(!p){p=npc(name,'Sao',age||25,'Cầu thủ '+club,false,30);p.lang83=lang;p.look=seed(name)%6}
  p.club152=club
  return p
 }
 function dm(p,line){
  say(p,fill(line,{nick:String(g.name).trim().split(/\s+/).slice(-2).join(' '),club:p.club152}))
  p.ask152=1;state().dm=g.day
 }
 function dmAfter(a,rating,n){
  if(!R()||!pro()||g.day-state().dm<14)return
  const ap=g.ap
  if(ap&&ap.y===yearNo()&&ap.s===0&&state().ap!==yearNo()){
   const d=seasonData(ap.c),star=d.all[ap.id]?.squad.filter(x=>x.id>0).sort((x,y)=>y.o-x.o)[0]
   if(star){const lang=langOf(ap.c),p=contact(star.name,teams[ap.c][ap.id],lang,star.age);dm(p,pickBy(T.dm.buyer[lang],star.name));state().ap=yearNo();return}
  }
  if(rating<8&&a.hits<2)return
  const op=opponent(n-1),d=seasonData(pro()),star=d.all[op]?.squad.filter(x=>x.id>0).sort((x,y)=>y.o-x.o)[0]
  if(!star)return
  const lang=langOf(pro()),p=contact(star.name,clubs[op],lang,star.age)
  dm(p,pickBy(T.dm.rival[lang],star.name+n))
 }
 function quick(p){
  if(!p.ask152||g.retired)return ''
  const lang=p.lang83==='en'?'en':'vi'
  return '<p class=tag>TRẢ LỜI NHANH</p>'+T.back[lang].map(([mine],k)=>choice(esc(mine),k?'Đá xoáy • Tự tin +2':'Thân thiện • Gắn bó +3','buzz152.reply('+p.id+','+k+')')).join('')
 }
 function reply(id,k){
  const p=person(id);if(!p||!p.ask152||g.retired)return
  const [mine,back]=T.back[p.lang83==='en'?'en':'vi'][k]
  say(p,mine,true);say(p,back);p.unread=false
  if(k)offPitch.shift(1,2);else bond(p,3,2)
  delete p.ask152;p.last=g.day
  chatWith(id)
 }
 function validate(p){
  const s=p.buzz152;if(s===undefined)return
  const int=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi
  if(!s||typeof s!=='object'||!int(s.day,0,p.day)||typeof s.th!=='string'||!int(s.dm,-99,p.day)||!int(s.ap,-1,1000)||!int(s.n,0,1e6)
   ||!Array.isArray(s.tags)||s.tags.length>maxTags||!s.tags.every(t=>t&&typeof t.tag==='string'&&t.tag.startsWith('#')&&t.tag.length<=60&&['vi','en'].includes(t.lang)&&Object.hasOwn(T.tag,t.k)&&int(t.c,0,9)&&int(t.heat,1,100)&&int(t.day,0,p.day)&&int(t.count,0,1e9)))throw Error()
 }
 return {sync,world,hashtag,strip,view,match,memeArt,quick,reply,validate,state,feedCap}
})()
