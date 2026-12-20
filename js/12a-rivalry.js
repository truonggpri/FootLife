// V0.16.0 • Kình địch.
// Một cầu thủ AI cùng vị trí, tuổi gần bằng và đẳng cấp sát bạn trở thành kình địch xuyên nhiều mùa.
// - So kè thống kê mùa, hạng thế giới; đối đầu trực tiếp khi hai đội gặp nhau ở giải quốc nội.
// - Báo chí nhận định trước đại chiến và đưa tin sau trận, mạng xã hội có hashtag đại chiến, kình địch nhắn tin khiêu khích.
// - Cuối mùa chốt người thắng cuộc đua (theo điểm xếp hạng thế giới), lưu lịch sử từng mùa.
// - Kình địch chuyển CLB thì lên báo; giải nghệ hoặc biến mất khỏi dữ liệu thì chọn kình địch mới.
// g.rival160 = {id, name, c, t, since, h2h: [thắng, hòa, thua], duel: [bạn hơn, ngang, họ hơn], wins: [mùa bạn thắng, mùa họ thắng],
//   meets: [{y, n, us, them, mg, ma, hg, ha, r}], seasons: [{y, me: [số liệu, hạng], him: [số liệu, hạng], c, t}], cur: {y, me, him, mr, hr},
//   heat, pre: roundKey đã viết nhận định, done: roundKey đã ghi trận, dm: ngày nhắn gần nhất, n: số kình địch đã có}
const rival160=(()=>{
 const keepMeets=12,keepSeasons=20
 const state=()=>g.rival160
 const en=()=>pro()>=1&&pro()<=8
 const key=()=>g.pos===0?'goals':g.pos===1?'assists':g.pos===3?'clean':'points'
 const unit=(l=en()?'en':'vi')=>({vi:{goals:'bàn',assists:'kiến tạo',clean:'trận sạch lưới',points:'điểm TB'},en:{goals:'goals',assists:'assists',clean:'clean sheets',points:'avg rating'}})[l][key()]
 const stat=p=>!p?0:key()==='points'?(p.apps?+(p.points/p.apps).toFixed(2):0):p[key()]
 const letters=s=>String(s).replace(/[^\p{L}\p{N}]/gu,'')
 const surname=s=>String(s).trim().split(/\s+/).slice(-1)[0]
 const pl=(n,w)=>n+' '+w+(n===1?'':'s')
 const tag=s=>'#'+letters(String(g.name).trim().split(/\s+/).slice(-1)[0])+'Vs'+letters(surname(s.name))
 // Tìm kình địch trong dữ liệu thế giới mùa hiện tại.
 function find(id){
  for(const c of compIds){const p=seasonData(c).players.find(x=>x.id===id);if(p)return p}
  return null
 }
 function rankOf(id){const i=star111.rows().findIndex(x=>x.p.id===id);return i<0?0:i+1}
 // Ứng viên: cùng vị trí, chênh tuổi tối đa 3, không cùng đội; điểm xếp hạng gần bạn, ưu tiên nhỉnh hơn một chút và cùng giải.
 function choose(skip=-1){
  const rows=star111.rows(),mine=rows.find(x=>x.p.id===0);if(!mine)return null
  let best=null,bestScore=Infinity
  for(const {p,s} of rows){
   if(p.id<=0||p.id===skip||p.pos!==g.pos||Math.abs(p.age-g.age)>3||p.c===pro()&&p.t===L().team)continue
   // Phải là cầu thủ ra sân thường xuyên ở giải của mình.
   const played=seasonData(p.c).rounds.length;if(played>=2&&p.apps<played*.6)continue
   const d=Math.abs(s-(mine.s+1.5))-(p.c===pro()?2.5:0)-(p.c>=1&&p.c<=5?1:0)
   if(d<bestScore){bestScore=d;best=p}
  }
  return best
 }
 function article2(head,body,extra={}){
  const lang=en()?'en':'vi',i=lang==='en'?3:0
  article(press81.outlets[i][0].replace('{city}',g.city)+(lang==='en'?' • Rivalry':' • Kình địch'),head,body)
  Object.assign(M().news[0],{outlet:i,lang,rival160:1,...extra})
 }
 function start(p,old){
  const s=g.rival160={id:p.id,name:p.name,c:p.c,t:p.t,since:yearNo(),h2h:[0,0,0],duel:[0,0,0],wins:[0,0],meets:[],seasons:old?.seasons||[],cur:null,heat:20,pre:'',done:'',dm:-99,n:(old?.n||0)+1}
  const club=teams[p.c][p.t],l=en()
  article2(l?g.name+' and '+p.name+': a new rivalry is born':'Kình địch mới của '+g.name+': '+p.name,
   l?p.name+' ('+club+', '+p.age+') plays in the same position and is chasing the same spotlight. The race starts now.':p.name+' ('+club+', '+p.age+' tuổi) đá cùng vị trí, cùng lứa và đang cạnh tranh trực tiếp với '+g.name+'. Cuộc đua bắt đầu từ hôm nay.')
  if(old)M().news[0].body+=l?' The previous rivalry with '+old.name+' is over.':' Mạch đối đầu với '+old.name+' đã khép lại.'
  return s
 }
 // Chạy trong render(): chọn hoặc cập nhật kình địch, ghi số liệu mùa, chốt mùa cũ, đưa tin chuyển CLB.
 function sync(){
  if(!g||g.retired||!pro()||!L()||!W()||!g.media)return
  let s=state()
  if(s&&s.cur&&s.cur.y!==yearNo())close(s)
  let p=s&&!s.end?find(s.id):null
  if(!s||!p){
   if(round()<1&&!s)return
   const q=choose(s?.id??-1);if(!q)return
   s=start(q,s);p=q
  }
  if(p.c!==s.c||p.t!==s.t){
   const from=teams[s.c][s.t],to=teams[p.c][p.t],l=en()
   article2(l?'Rival '+s.name+' moves to '+to:'Kình địch '+s.name+' chuyển sang '+to,l?s.name+' leaves '+from+'. '+(p.c===pro()?'The two will now meet in '+title()+'.':'The race continues from afar.'):s.name+' rời '+from+'. '+(p.c===pro()?'Hai người sẽ gặp nhau ở '+title()+'.':'Cuộc đua tiếp tục từ xa.'))
   s.c=p.c;s.t=p.t
  }
  const me=seasonData(pro()).players.find(x=>x.id===0)
  s.cur={y:yearNo(),me:[stat(me),me?.apps||0],him:[stat(p),p.apps||0],mr:rankOf(0),hr:rankOf(s.id)}
 }
 // Chốt mùa: ai có hạng thế giới cao hơn thì thắng cuộc đua mùa đó.
 function close(s){
  const c=s.cur;s.cur=null
  if(!c||!c.me[1]&&!c.him[1])return
  const mine=c.mr&&(!c.hr||c.mr<c.hr),theirs=c.hr&&(!c.mr||c.hr<c.mr)
  if(mine)s.wins[0]++;else if(theirs)s.wins[1]++
  s.seasons.unshift({y:c.y,me:[c.me[0],c.mr],him:[c.him[0],c.hr],name:s.name})
  s.seasons.length=Math.min(keepSeasons,s.seasons.length)
  const l=en(),u=unit()
  article2(mine?(l?g.name+' wins the season race against '+s.name:g.name+' thắng cuộc đua mùa giải trước '+s.name):theirs?(l?s.name+' edges the season race':s.name+' thắng cuộc đua mùa này'):(l?'No winner in the '+g.name+' – '+s.name+' race':'Cuộc đua '+g.name+' – '+s.name+' bất phân thắng bại'),
   l?'Final numbers: '+g.name+' '+c.me[0]+' '+u+' (world No. '+(c.mr||'-')+'), '+s.name+' '+c.him[0]+' (No. '+(c.hr||'-')+'). Overall: '+s.wins[0]+'–'+s.wins[1]+' in seasons won.':'Chốt mùa: '+g.name+' '+c.me[0]+' '+u+' (hạng '+(c.mr||'-')+' thế giới), '+s.name+' '+c.him[0]+' (hạng '+(c.hr||'-')+'). Tổng số mùa thắng: '+s.wins[0]+'–'+s.wins[1]+'.',{season160:1})
  s.heat=Math.max(10,s.heat-20)
  // Một bên bỏ xa bên kia (hạng gấp 3 lần) thì mùa sau tìm kình địch mới.
  if(c.mr&&c.hr&&(c.mr*3<c.hr||c.hr*3<c.mr))s.end=1
 }
 const meetingAt=r=>{const s=state();return !!s&&s.c===pro()&&r>=0&&r<total()&&opponent(r)===s.t}
 const meeting=r=>!nextNT()&&!nextCup()&&meetingAt(r)
 // Nhận định đại chiến vào sáng ngày thi đấu.
 function preview(){
  const s=state()
  if(!s||g.retired||!L()||finished()||L().live||!gameDay()||!meeting(round())||s.pre===roundKey())return
  s.pre=roundKey()
  const l=en(),club=teams[s.c][s.t],c=s.cur,u=unit()
  article2(l?'Rivals collide: '+g.name+' v '+s.name:'Đại chiến kình địch: '+g.name+' đối đầu '+s.name,
   l?homeClub()+' face '+club+' today. Season so far: '+g.name+' '+(c?.me[0]??0)+' '+u+', '+s.name+' '+(c?.him[0]??0)+'. Head-to-head: '+s.h2h.join('-')+'.':homeClub()+' gặp '+club+' hôm nay. Mùa này '+g.name+' có '+(c?.me[0]??0)+' '+u+', '+s.name+' có '+(c?.him[0]??0)+'. Thành tích đối đầu (T-H-B): '+s.h2h.join('-')+'.',{pre160:1})
  s.heat=Math.min(100,s.heat+10)
 }
 const dmLines={
  before:{vi:['Mai gặp nhau rồi. Chuẩn bị tinh thần đi nhé 😏','Hẹn gặp trên sân. Lần này tôi không nhường đâu.'],en:['See you tomorrow. Get ready 😏','See you on the pitch. No favours this time.']},
  won:{vi:['Hôm nay ông hơn. Lượt về tính tiếp.','Được rồi, trận này của ông. Đừng quen nhé.'],en:['You got me today. Return leg is mine.','Fine, this one is yours. Do not get used to it.']},
  lost:{vi:['Hôm nay hơi buồn cho ông nhỉ 😄','Bảng tỉ số nói lên tất cả rồi.'],en:['Tough day for you, huh 😄','The scoreboard says it all.']}
 }
 function dm(kind,s){
  if(!R()||s.dm===g.day)return
  const lang=s.c>=1&&s.c<=8?'en':'vi'
  let p=R().all.find(x=>x.role==='Sao'&&x.name===s.name)
  if(!p){p=npc(s.name,'Sao',25,'Kình địch • '+teams[s.c][s.t],false,20);p.lang83=lang;p.look=s.id%6}
  p.club152=teams[s.c][s.t];p.job='Kình địch • '+teams[s.c][s.t]
  const pool=dmLines[kind][lang]
  say(p,pool[(s.meets.length+s.id)%pool.length]);p.ask152=1;s.dm=g.day
 }
 // Gọi trong mediaMatch sau trận giải.
 function match(a,rating,n){
  const s=state()
  if(!s||g.retired||!meetingAt(n-1)||s.done===roundKey())return
  s.done=roundKey()
  const d=seasonData(pro()),res=d.rounds[n-1]?.find(r=>r.a===s.t&&r.b===L().team||r.b===s.t&&r.a===L().team)
  let hg=0,ha=0
  if(res){const side=res.a===s.t?0:1;for(const [sh,he] of res.notes?.[side]||[]){if(sh?.id===s.id)hg++;if(he?.id===s.id)ha++}}
  const mg=g.pos===0?a.hits:0,ma=a.ast||0,won=a.us>a.them,lost=a.us<a.them
  s.h2h[won?0:lost?2:1]++
  // Ai hơn trong trận: đóng góp bàn + kiến tạo, hòa thì xét kết quả đội.
  const mine=mg+ma,his=hg+ha,duel=mine>his?0:mine<his?2:won?0:lost?2:1
  s.duel[duel]++
  s.meets.unshift({y:yearNo(),n,us:a.us,them:a.them,mg,ma,hg,ha,r:rating})
  s.meets.length=Math.min(keepMeets,s.meets.length)
  s.heat=Math.min(100,s.heat+15+(duel===1?0:10))
  const l=en(),score=a.us+'-'+a.them
  const head=duel===0?(l?g.name+' wins the duel with '+s.name:g.name+' thắng màn so tài với '+s.name):duel===2?(l?s.name+' gets the better of '+g.name:s.name+' lấn lướt '+g.name+' trong đại chiến'):(l?g.name+' and '+s.name+' cancel each other out':g.name+' và '+s.name+' bất phân thắng bại')
  article2(head,(l?homeClub()+' '+score+' '+teams[s.c][s.t]+'. '+g.name+': '+pl(mg,'goal')+', '+pl(ma,'assist')+', '+rating+'/10. '+s.name+': '+pl(hg,'goal')+', '+pl(ha,'assist')+'. Duels won: '+s.duel[0]+'–'+s.duel[2]+'.':homeClub()+' '+score+' '+teams[s.c][s.t]+'. '+g.name+': '+mg+' bàn, '+ma+' kiến tạo, '+rating+'/10. '+s.name+': '+hg+' bàn, '+ha+' kiến tạo. Thắng tay đôi: '+s.duel[0]+'–'+s.duel[2]+'.'),{meet160:1})
  // Mạng xã hội: hashtag đại chiến và phản ứng khán giả.
  social(l?'Rivalry Watch':'Soi Kình Địch',(l?'⚔️ '+g.name+' vs '+s.name+': ':'⚔️ '+g.name+' đấu '+s.name+': ')+mg+'+'+ma+(l?' vs ':' đấu ')+hg+'+'+ha+'. '+(duel===0?(l?'Round to '+g.name+'!':'Hiệp này thuộc về '+g.name+'!'):duel===2?(l?s.name+' takes it.':s.name+' thắng hiệp này.'):(l?'All square.':'Hòa nhau.')),duel===2?-1:1,'',false)
  Object.assign(M().feed[0],{verified:true,rival160:1,tags:[tag(s)],views:M().feed[0].likes*18,shares:Math.round(M().feed[0].likes*.08)})
  if(opinion.state()){opinion.mood(0,duel===0?3:duel===2?-3:0);opinion.mood(2,duel===0?-3:1)}
  dm(duel===0?'won':duel===2?'lost':'won',s)
 }
 // Nhắc trước trận một ngày bằng tin nhắn khiêu khích.
 function tick(){
  const s=state()
  if(!s||g.retired||!L()||finished()||L().live||!meeting(round()))return
  if(matchDay()-g.day===1)dm('before',s)
 }
 // ---------- Giao diện ----------
 function link(){
  const s=g.rival160,c=s?.cur
  if(!s||g.retired||!pro())return ''
  return '<button class="ticker rival160" onclick="rival160.view()"><b>⚔ KÌNH ĐỊCH</b><span>'+esc(s.name)+' • '+(c?c.me[0]+' – '+c.him[0]+' '+unit('vi'):'Mùa mới')+'</span><small>'+s.wins[0]+'–'+s.wins[1]+'</small></button>'
 }
 function view(){
  const s=state();if(!s)return
  const p=find(s.id),c=s.cur||{me:[0,0],him:[0,0],mr:0,hr:0}
  const row=(label,a,b)=>'<tr><td>'+a+'</td><th>'+label+'</th><td>'+b+'</td></tr>'
  const me=seasonData(pro()).players.find(x=>x.id===0)
  const heat=s.heat>=70?'Nảy lửa':s.heat>=40?'Căng thẳng':'Âm ỉ'
  modal('Kình địch',`<div class=rival160v><div class=vs160><div><b>${esc(g.name)}</b><small>${esc(homeClub())} • ${g.age} tuổi</small></div><span>VS</span><div><b>${esc(s.name)}</b><small>${esc(teams[s.c][s.t])} • ${p?.age??'-'} tuổi</small></div></div>
   <p class=tag>MÙA NÀY • MỨC ĐỘ: ${heat.toUpperCase()}</p><table class=duel160>${row('OVR',ovr(),p?.o??'-')+row('Hạng thế giới',c.mr||'-',c.hr||'-')+row('Trận',me?.apps??0,p?.apps??0)+row('Bàn',me?.goals??0,p?.goals??0)+row('Kiến tạo',me?.assists??0,p?.assists??0)+row('Điểm TB',me?.apps?(me.points/me.apps).toFixed(2):'-',p?.apps?(p.points/p.apps).toFixed(2):'-')}</table>
   <p class=tag>ĐỐI ĐẦU</p><table class=duel160>${row('Thắng đối đầu',s.h2h[0],s.h2h[2])+row('Hòa',s.h2h[1],s.h2h[1])+row('Thắng tay đôi',s.duel[0],s.duel[2])+row('Mùa thắng cuộc đua',s.wins[0],s.wins[1])}</table>
   ${s.meets.length?'<p class=tag>CÁC LẦN GẶP NHAU</p>'+s.meets.map(m=>'<div class=log><small>Mùa '+(2027+m.y)+'/'+(2028+m.y)+' • Vòng '+m.n+' • '+m.us+'-'+m.them+'</small><p>Bạn '+m.mg+' bàn, '+m.ma+' kiến tạo ('+m.r+') • '+esc(s.name)+' '+m.hg+' bàn, '+m.ha+' kiến tạo</p></div>').join(''):'<p>Hai người chưa gặp nhau ở giải quốc nội.</p>'}
   ${s.seasons.length?'<p class=tag>LỊCH SỬ CÁC MÙA</p>'+s.seasons.map(x=>'<div class=log><small>Mùa '+(2027+x.y)+'/'+(2028+x.y)+' • vs '+esc(x.name||s.name)+'</small><p>Bạn '+x.me[0]+' (hạng '+(x.me[1]||'-')+') • Đối thủ '+x.him[0]+' (hạng '+(x.him[1]||'-')+')</p></div>').join(''):''}</div>`)
 }
 function validate(p){
  const s=p.rival160;if(s===undefined)return
  const int=(n,lo,hi)=>Number.isInteger(n)&&n>=0&&n>=lo&&n<=hi,trio=a=>Array.isArray(a)&&a.length===3&&a.every(n=>int(n,0,1e4))
  if(!s||typeof s!=='object'||!Number.isInteger(s.id)||s.id<=0||typeof s.name!=='string'||s.name.length>60||!int(s.c,1,9)||!int(s.t,0,30)||!int(s.since,0,1000)
   ||!trio(s.h2h)||!trio(s.duel)||!Array.isArray(s.wins)||s.wins.length!==2||!s.wins.every(n=>int(n,0,1000))||!int(s.heat,0,100)||typeof s.pre!=='string'||typeof s.done!=='string'||!Number.isInteger(s.dm)||!int(s.n,1,1000)
   ||!Array.isArray(s.meets)||s.meets.length>keepMeets||!s.meets.every(m=>m&&int(m.y,0,1000)&&int(m.n,1,60)&&int(m.us,0,30)&&int(m.them,0,30)&&int(m.mg,0,20)&&int(m.ma,0,20)&&int(m.hg,0,20)&&int(m.ha,0,20)&&typeof m.r==='number')
   ||!Array.isArray(s.seasons)||s.seasons.length>keepSeasons||!s.seasons.every(x=>x&&int(x.y,0,1000)&&Array.isArray(x.me)&&Array.isArray(x.him))
   ||s.cur!=null&&(typeof s.cur!=='object'||!int(s.cur.y,0,1000)||!Array.isArray(s.cur.me)||!Array.isArray(s.cur.him)))throw Error()
 }
 return {sync,preview,match,tick,link,view,validate,state,choose,find}
})()
