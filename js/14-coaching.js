// V0.7.6 • Chỉ số sơ đồ thi đấu độc lập với ô đăng ký và chuyển nhượng.
const systems=['Pressing cao','Kiểm soát bóng','Phản công','Khối thấp']
const principles=['Ép mất bóng sớm, tốn thêm thể lực','Luân chuyển bóng để kéo giãn hàng thủ','Đánh vào khoảng trống sau lưng đối thủ','Giữ cự ly, giảm cơ hội của cả hai đội']
const tasks=['Ghi ít nhất 1 bàn','Kiến tạo ít nhất 1 bàn','Cắt bóng ít nhất 1 lần','Cứu thua ít nhất 1 lần']
function ensureCoaching(){
 if(pro()&&!g.coaching){
  // Keep the seeded results of an imported season reproducible.
  g.coaching={since:yearNo()+Number(!!(round()||L().live||g.cups?.log?.length||g.day>L().opening+1)),log:[]}
 }
}
const tacticalSeason=()=>!!pro()&&yearNo()>=g.coaching?.since
// V0.19.3: t = thời điểm (năm × 1000 + vòng); mỗi lần đổi HLV (coach193) sinh HLV mới từ seed khác.
function manager(id,t){
 const k=coach193.gen(id,t),base=W().seed+id*37
 const name=seed=>{const c=cupCountry(id),[a,b]=nameSets[c];return [a[seed%a.length],c===9?pickMiddle(id):'',b[Math.floor(seed/7)%b.length]].filter(Boolean).join(' ').replaceAll('_',' ')}
 // HLV mới không trùng tên HLV trước.
 let seed=base+k*7919
 if(k&&name(seed)===name(base+(k-1)*7919))seed+=3
 return {name:name(seed),style:(Math.floor(seed/11)+id)%4}
}
function strategy(id,gap,lead){
 if(lead<0||gap>=9&&lead===0)return 0
 if(lead>0||gap<=-10)return 3
 if(gap<=-5)return 2
 return manager(id).style
}
// Row vs column. Pressure disrupts possession, counters bypass pressure.
const matchup=[[0,3,-3,1],[-3,0,2,3],[3,-2,0,-2],[-1,-3,2,0]]
function duel(a,b,home=3,leg=0){
 const gap=cupPower(a)-cupPower(b)+home
 const us=strategy(a,gap,leg),them=strategy(b,-gap,-leg)
 return {us,them,edge:matchup[us][them],leg,gap}
}
function cupDuel(c,r,m){
 return duel(m.a,m.b,cupFinal(c,r)?0:3,m.first?m.first[0]-m.first[1]:0)
}
function leagueGoals(u,v){
 const diff=strength(u)-strength(v)+(tacticalSeason()?duel(pro()*100+u,pro()*100+v).edge:0)
 return [sim(47+diff),sim(40-diff)]
}
function instruction(){
 if(!pro()||finished()||nextNT())return null
 if(L().live)return L().live.plan||null
 const id=cupId(),x=nextCup(),home=venue(round())==='Sân nhà'
 const other=x?cupOther(x.m):pro()*100+opponent(round())
 const lead=x?.m.first?(x.m.first[0]-x.m.first[1])*(x.m.a===id?1:-1):0
 const p=duel(id,other,x&&cupFinal(x.c,x.r)?0:home?3:-3,lead)
 const q=g.coaching?.request
 if(q?.day===matchDay()&&q.id===id&&q.other===other){
  p.request=q
  if(q.ok)p.us=q.style
 }
 p.other=other;p.initial=p.us;p.opposing=p.them;p.edge=matchup[p.us][p.them]
 return p
}
function adjustPlan(a,minute){
 const p=a.plan
 if(!p||p.checked||minute<60)return
 p.checked=true
 const margin=a.us-a.them+p.leg
 if(!margin)return
 p.us=margin>0?3:0;p.them=margin>0?0:3
 p.edge=matchup[p.us][p.them]
 if(p.us!==p.initial||p.them!==p.opposing){
  p.change=minute+'′ • '+(margin>0?'Bảo vệ lợi thế':'Tìm bàn gỡ')+' • '+systems[p.us]+' gặp '+systems[p.them]
  a.events.push(p.change)
 }
}
const tempoBias=p=>p?.us===0?2:p?.us===3?-2:0
function planBias(){
 const p=L().live?.plan
 return p?p.edge+tempoBias(p)*(g.pos<2?1:-1):0
}
function tacticalCost(a){
 const p=a.plan
 return (a.start?72:36)+(p?((a.start&&p.initial===0?5:0)+(p.us===0?3:0)):0)
}
function assess(a,rating){
 const p=a.plan
 if(!p)return
 const passed=a.hits>=1||rating>=7.5
 a.trust+=passed?3:-1
 const verdict=(passed?'Đạt':'Chưa đạt')+' mục tiêu • Niềm tin HLV '+(passed?'+3':'−1')
 a.events.push(verdict)
 g.coaching.log.unshift({day:g.day,club:cupId(),other:p.other,style:p.initial,final:p.us,passed,rating})
 g.coaching.log.length=Math.min(8,g.coaching.log.length)
 delete g.coaching.request
}
function eleven(squad,style){
 const pool=squad.slice(0,24).sort((a,b)=>b.o-a.o||a.k-b.k)
 return shapeFor(style).slice(0,11).map(pos=>pool.splice(pool.findIndex(p=>p.pos===pos),1)[0])
}
function starterSlot(side){
 return side.findLastIndex(p=>p.pos===g.pos)
}
function selection(){
 const p=instruction()
 const style=p?.initial??manager(cupId()).style
 const id=cupId(),cache=universe.elevens??={}
 const side=cache[id*4+style]??=eleven(Array.from({length:24},(_,k)=>playerInfo(pro(),L().team,k)),style)
 const rival=side[starterSlot(side)],fit=[0,1,0,2][style]===g.pos||g.pos===3&&style===3
 const needed=49+.65*(rival.o-ovr())-(fit?5:0)+(g.deal.role-1)*7-(formLevel()-7)*3-(g.style===0?3:0)+Math.round(fitLoad()/10)
 return {side,rival,fit,need:Math.max(34,Math.min(85,Math.round(needed)))}
}
function propose(style){
 const p=instruction()
 if(!p||p.request||L().live||absence()||style===p.us||!Number.isInteger(style)||!systems[style])return
 const ok=g.c>=(matchup[style][p.them]>=p.edge?60:85)
 g.coaching.request={id:cupId(),other:p.other,day:matchDay(),style,ok}
 save();coachRoom()
}
function matchupLabel(edge){
 return edge>0?'Có lợi trước lối chơi đối thủ':edge<0?'Dễ bị đối thủ khắc chế':'Hai lối chơi cân bằng'
}
function coachLink(){
 const p=instruction()
 return choice('HLV & chiến thuật',p?tactics[p.us]+' • '+systems[p.us]:'Xem nhận xét sau trận','coachRoom()')
}
function pitchXI(style,side){
 const players=side.slice()
 if(first()&&!absence())players[starterSlot(players)]={id:0,name:'Bạn',o:ovr()}
 return '<div class="xi76">'+[...tactics[style].split('-').reverse(),1].map(n=>'<div>'+players.splice(-Number(n)).map(p=>
 '<button '+(p.id?'':'class=me76 ')+'onclick="dossier('+p.id+')"><b>'+p.o+'</b><span>'+esc(p.name.split(' ').at(-1))+'</span></button>').join('')+'</div>').join('')+'</div>'
}
function coachRoom(){
 const p=instruction(),boss=manager(cupId())
 let html='<div class=wMenu>'+mini('Đội hình','squad()')+(gameDay()&&!finished()?mini('Trận đấu →','fixture()'):'')+'</div><b>HLV '+boss.name+'</b><p>'+homeClub()+' • Sở trường '+systems[boss.style]+'</p>'+coach193.note()+style190.card()+setp187.link()
 if(p){
  const {side,rival,fit,need}=selection(),q=p.request
  const reason=p.leg?(p.leg>0?'Dẫn':'Thua')+' '+Math.abs(p.leg)+' bàn sau lượt đi':p.gap>=9?'Chiếm ưu thế về lực lượng':p.gap<=-5?'Đối thủ mạnh hơn':'Ưu tiên sở trường'
  html+='<div class=box><b class=mint>'+tactics[p.us]+' · '+systems[p.us]+'</b><p>'+date(matchDay())+' • '+venue(round())+' gặp '+cupName(p.other)+' • '+systems[p.them]+'</p><small>'+(p.change|| (q?.ok?'Đã nhận đề xuất của bạn':reason))+' • '+principles[p.us]+'. '+matchupLabel(p.edge)+'.</small></div>'
  html+='<p><b>'+(absence()||(first()?'Đá chính':limitedReturn()?'Giới hạn sau chấn thương':'Dự bị từ đầu trận'))+'</b> • '+positions[g.pos]+'</p>'
  html+=pitchXI(p.initial,side)
  html+='<small>Đội hình xuất phát • Chạm cầu thủ để xem hồ sơ</small><p>Niềm tin '+g.c+'/'+need+' • Năng lượng '+g.e+'/60 • Tải '+fitLoad()+'</p><small>Cạnh tranh với '+esc(rival.name)+' ('+rival.o+') • Phong độ '+formLevel().toFixed(1)+(fit?' • Hợp sơ đồ':'')+'</small>'
  if(!absence())html+='<p>Mục tiêu • '+tasks[g.pos]+' hoặc đạt 7,5 điểm. Niềm tin +3 nếu đạt, −1 nếu trượt.</p>'
  if(q&&!q.ok)html+='<p>HLV từ chối '+systems[q.style]+' vì niềm tin chưa đủ khi đề xuất.</p>'
  if(!q&&!L().live&&!absence())html+='<details><summary>Đề xuất chiến thuật • 1 lần/trận</summary><p>Cần 60 niềm tin, hoặc 85 nếu phương án bất lợi hơn.</p>'+systems.map((s,i)=>i===p.us?'':choice(tactics[i]+' • '+s,matchupLabel(matchup[i][p.them])+' • '+principles[i],'propose('+i+')')).join('')+'</details>'
 }else html+='<p>'+(finished()?'Mùa giải đã kết thúc.':nextNT()?'Bạn đang tập trung đội tuyển.':'Trận đấu đang diễn ra.')+'</p>'
 html+='<h3>Nhận xét sau trận</h3>'+(g.coaching.log.map(m=>'<div class=box><b>'+date(m.day)+' • '+cupName(m.club)+' – '+cupName(m.other)+'</b><p>'+systems[m.style]+(m.final!==m.style?' → '+systems[m.final]:'')+' • '+m.rating+'/10</p><small>'+(m.passed?'Đạt mục tiêu • HLV +3':'Chưa đạt • HLV −1')+'</small></div>').join('')||'<small>Chưa có đánh giá từ HLV.</small>')
 wModal('HLV & chiến thuật',html)
}
function validateCoaching(p){
 const h=p.coaching,live=p.league?.live?.plan
 const style=n=>Number.isInteger(n)&&n>=0&&n<4
 const club=id=>Number.isInteger(id)&&!!teams[cupCountry(id)]?.[id%100]&&id>=100
 const day=n=>Number.isInteger(n)&&n>=0&&n<=30000
 const request=q=>club(q.id)&&club(q.other)&&day(q.day)&&style(q.style)&&typeof q.ok==='boolean'
 if(h!=null){
  if(!p.league?.country||!day(h.since)||!Array.isArray(h.log)||h.log.length>8||h.request!=null&&!request(h.request))throw Error()
  for(const m of h.log)if(!club(m.club)||!club(m.other)||!day(m.day)||m.day>p.day||!style(m.style)||!style(m.final)||typeof m.passed!=='boolean'||!(Number.isFinite(m.rating)&&m.rating>=0&&m.rating<=10))throw Error()
 }
 if(live!=null&&(!h||!club(live.other)||![live.initial,live.opposing,live.us,live.them].every(style)||live.edge!==matchup[live.us][live.them]||!Number.isInteger(live.leg)||!Number.isFinite(live.gap)||live.request!=null&&!request(live.request)||live.change!=null&&(typeof live.change!=='string'||live.change.length>150||live.change.includes('<'))))throw Error()
 for(const m of p.league?.rounds||[])if(m.shape!=null&&!style(m.shape))throw Error()
 for(const d of Object.values(p.cups?.all||{}))for(const r of d?.rounds||[])for(const m of r)if(m.player?.shape!=null&&!style(m.player.shape))throw Error()
}

