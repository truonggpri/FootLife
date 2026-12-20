// V0.7.4 • Xếp hạng trên bản sao thống kê CLB. Không sửa đội hình hoặc bảng điểm.
const bootWeights=[0,2,2,2,2,2,1.5,1.5,1,1]
const honourNames=['Quả bóng vàng','Chiếc giày vàng']
const awardYear=y=>(2027+y)+' / '+String(2028+y).slice(-2)
const average74=p=>p.apps?p.points/p.apps:0
const ballScore=p=>+(6*average74(p)+p.rolePoints+5*p.leagueApps/p.played+p.bonus).toFixed(2)
const contribution74=p=>p.pos===0?2*p.goals+p.assists:p.pos===1?2*p.assists+p.goals:p.clean
const bootOrder=(a,b)=>b.shoe-a.shoe||b.leagueAssists-a.leagueAssists||a.leagueApps-b.leagueApps||a.id-b.id
const ballOrder=(a,b)=>b.score-a.score||average74(b)-average74(a)||b.apps-a.apps||a.id-b.id
function rankHonours(players){
 const eligible=players.filter(p=>p.leagueApps>0&&p.leagueApps*2>=p.played)
 // Các cầu thủ có cùng đóng góp được nhận số điểm vị trí bằng nhau.
 for(let pos=0;pos<4;pos++){
  const peers=eligible.filter(p=>p.pos===pos).sort((a,b)=>contribution74(a)-contribution74(b))
  let below=0
  peers.forEach((p,i)=>{
   if(i&&contribution74(p)!==contribution74(peers[i-1]))below=i
   p.rolePoints=+(25*below/Math.max(1,peers.length-1)).toFixed(2)
   p.score=ballScore(p)
  })
 }
 const ball=eligible.sort(ballOrder)
 const boot=players.filter(p=>p.leagueGoals>0).sort(bootOrder)
 ball.forEach((p,i)=>p.ballRank=i+1)
 boot.forEach((p,i)=>p.bootRank=i+1)
 return {ball:ball.slice(0,10),boot:boot.slice(0,10),me:players.find(p=>p.id===0)}
}
function seasonHonours(){
 const players=new Map()
 for(const c of compIds){
  const d=seasonData(c),champ=d.rounds.length===lengthOf(c)?leagueRows(d)[0].id:null
  for(const p of d.players){
   const {id,name,pos,apps,goals,assists,clean,points}=p
   players.set(id,{id,name,pos,team:c*100+p.t,apps,goals,assists,clean,points,
    played:d.rounds.length,leagueApps:apps,leagueGoals:goals,leagueAssists:assists,
    shoe:goals*bootWeights[c],bonus:champ===p.t&&apps?2:0})
  }
 }
 for(const [c,d] of g.cups.all.entries()){
  for(const p of cupStats(c).players){
   if(!p.apps)continue
   const row=players.get(p.id)
   for(const key of ['apps','goals','assists','clean','points'])row[key]+=p[key]
   if(row.team===d.champ)row.bonus+=c?1:3
  }
 }
 // V0.11.2: gộp thống kê nửa đầu mùa (suất đóng băng id -1) vào người chơi.
 const half=players.get(-1)
 if(half){
  const me=players.get(0)
  if(me){for(const key of ['apps','goals','assists','clean','points','leagueApps','leagueGoals','leagueAssists','shoe','bonus'])me[key]+=half[key];me.played=Math.max(me.played,half.played)}
  else players.set(0,{...half,id:0})
  players.delete(-1)
 }
 return {year:yearNo(),age:g.age,ovr:ovr(),place:rank(),...rankHonours([...players.values()])}
}
function syncHonours(){
 if(!pro()||g.retired||!finished()||g.honours?.at(-1)?.year===yearNo())return
 const s=seasonHonours()
 g.honours??=[]
 g.honours.push(s)
 for(const [i,winner] of [s.ball[0],s.boot[0]].entries()){
  if(!winner)continue
  const label=honourNames[i]+' • '+awardYear(s.year)
  const detail=i?winner.leagueGoals+' bàn ở giải VĐQG • '+winner.shoe+' điểm':winner.apps+' trận CLB • '+winner.score+' điểm'
  article(label,winner.name+' giành '+honourNames[i],cupName(winner.team)+' • '+detail)
  if(winner.id===0){
   impact(i?15000:30000,i?5:10)
   lifeEvent('Giành '+label)
   note('Bạn đã giành '+label+'!')
  }
 }
}
function honourSeasons(){
 const list=[...(g.honours||[])]
 if(pro()&&!g.retired&&list.at(-1)?.year!==yearNo())list.push(seasonHonours())
 return list
}
function awardRoll(tab){
 const key=tab?'boot':'ball'
 const results=(g.honours||[]).filter(s=>s[key].length).reverse()
 if(!results.length)return ''
 return '<details><summary>Bảng vàng qua các mùa</summary>'+results.map(s=>{
  const p=s[key][0]
  return choice(awardYear(s.year)+' • '+esc(p.name),cupName(p.team)+' • '+(tab?p.shoe:p.score)+' điểm','awardsHub('+tab+','+s.year+')')
 }).join('')+'</details>'
}
function personalAwards(id){
 const medals=[]
 for(const s of g.honours||[])for(const [i,key] of ['ball','boot'].entries()){
  const p=s[key][0]
  if(p?.id===id)medals.push(choice(honourNames[i]+' • '+awardYear(s.year),cupName(p.team)+' • Xem kết quả','awardsHub('+i+','+s.year+')'))
 }
 return medals.length?'<details><summary>Giải thưởng cá nhân • '+medals.length+'</summary>'+medals.reverse().join('')+'</details>':''
}
const winCount74=(key,list=g.honours||[])=>list.filter(s=>s[key][0]?.id===0).length
function honourLink(){
 return pro()?choice('Giải thưởng & di sản',winCount74('ball')+' Quả bóng vàng • '+winCount74('boot')+' Chiếc giày vàng','awardsHub()'):''
}
function awardArt(boot){
 const icon=boot?
 '<path d="M13 74L21 28Q34 42 49 28L80 51Q88 57 106 58Q121 61 116 75Q76 84 56 76L13 80Z"/><path d="M18 80L22 89H31L34 79M43 79L45 88H54L57 77M85 79L89 88H97L100 78M54 35L45 45M62 41L54 51M70 47L63 56M17 64Q78 78 116 68"/>':
 '<circle cx="64" cy="49" r="41"/><path fill="#875018" d="M64 29L82 42L75 62H53L46 42Z"/><path d="M64 29V16L51 10M64 16L76 10M82 42L96 38L96 24M96 38L105 51M75 62L84 75L98 72M84 75L78 87M53 62L44 75L30 72M44 75L50 87M46 42L32 38L32 24M32 38L23 51"/>'
 return '<svg aria-hidden="true" viewBox="0 0 128 112"><defs><linearGradient id="metal74" x2=".9" y2=".65"><stop stop-color="#fff6c8"/><stop offset=".32" stop-color="#e99c25"/><stop offset=".56" stop-color="#fff1a7"/><stop offset="1" stop-color="#a6590a"/></linearGradient></defs><g stroke="#704118" stroke-width="2.5" stroke-linejoin="round" fill="url(#metal74)">'+icon+'<path d="M38 92H90L102 105H26Z"/></g></svg>'
}
function awardRow(p,boot){
 const place=boot?p.bootRank:p.ballRank
 const detail=boot?p.leagueGoals+' bàn × '+bootWeights[cupCountry(p.team)]+' • '+p.leagueAssists+' kiến tạo':p.apps+' trận • TB '+average74(p).toFixed(2)+' • '+(p.pos>=2?p.clean+' sạch lưới':p.goals+' bàn, '+p.assists+' kiến tạo')
 const score=boot?p.shoe:p.score
 return '<details class="row74 '+(p.id?'':'self74')+'"><summary><span>'+(place||'–')+'</span><span>'+esc(p.name)+'<small>'+cupName(p.team)+' • '+codes[p.pos]+'</small></span><b>'+(score??'–')+'</b></summary><p>'+detail+'</p>'+
 (!boot&&place?'<small>Điểm trận '+(6*average74(p)).toFixed(2)+' • Vị trí '+p.rolePoints+' • Ra sân '+(5*p.leagueApps/p.played).toFixed(2)+' • Vô địch '+p.bonus+'</small>':'')+
 (findPlayer(p.id)?mini('Hồ sơ hiện tại','dossier('+p.id+')'):'<small>Đã giải nghệ</small>')+'</details>'
}
function awardsHub(tab=0,year=yearNo()){
 const list=honourSeasons()
 const nav='<div class=wMenu>'+['Quả bóng vàng','Chiếc giày vàng','Di sản'].map((label,i)=>'<button class="wMini '+(tab===i?'selected':'')+'" onclick="awardsHub('+i+','+year+')">'+label+'</button>').join('')+'</div>'
 if(!list.length)return wModal('Giải thưởng',nav+'<p>Chưa có dữ liệu mùa chuyên nghiệp từ V0.7.4.</p>'+choice('Lịch sử sự nghiệp','Xem các mùa cũ','historyView()'))
 if(tab===2)return wModal('Di sản sự nghiệp',nav+legacyPanel(list))
 const s=list.find(v=>v.year===year)||list.at(-1),final=finished()||s.year!==yearNo()
 const rows=tab?s.boot:s.ball,winner=rows[0]
 const rules=tab?'Chỉ tính bàn tại giải VĐQG. Anh, Tây Ban Nha, Ý, Đức, Pháp nhân 2. Bồ Đào Nha và Hà Lan nhân 1,5. Ả Rập Xê Út và Việt Nam nhân 1. Khi bằng điểm, ưu tiên nhiều kiến tạo rồi ít trận hơn tại giải VĐQG.':
 'Cần chơi ít nhất nửa số vòng VĐQG đã đấu. Điểm trung bình các trận CLB nhân 6, cộng tối đa 25 điểm theo tỷ lệ đối thủ cùng vị trí có đóng góp thấp hơn và 5 điểm theo tỷ lệ ra sân ở giải VĐQG. Tiền đạo tính bàn × 2 + kiến tạo, tiền vệ tính kiến tạo × 2 + bàn, hậu vệ và thủ môn tính trận sạch lưới. Vô địch giải được 2 điểm, cúp quốc gia 1, Champions League 3 nếu đã ra sân tại giải đó. Khi bằng điểm, ưu tiên điểm trung bình rồi số trận CLB cao hơn.'
 const select='<select aria-label="Mùa giải" onchange="awardsHub('+tab+',+this.value)">'+list.slice().reverse().map(y=>'<option value="'+y.year+'" '+(s.year===y.year?'selected':'')+'>Mùa '+awardYear(y.year)+'</option>').join('')+'</select>'
 const hero='<div class=gold74>'+awardArt(tab)+'<small>'+(final?'ĐOẠT GIẢI':'DẪN ĐẦU TẠM THỜI')+'</small><h2>'+(winner?esc(winner.name):'Chờ kết quả')+'</h2>'+(winner?cupName(winner.team)+' • '+(tab?winner.shoe:winner.score)+' điểm':'Chưa có ứng viên')+'</div>'
 wModal(honourNames[tab],nav+select+hero+awardRoll(tab)+'<details><summary>Cách tính điểm</summary><p>'+rules+' Nếu vẫn hòa, ưu tiên ID thấp hơn. Kết quả chốt sau trận cuối mùa, kể cả World Cup.</p></details>'+
 (!rows.some(p=>!p.id)?'<p class=tag>THỨ HẠNG CỦA BẠN</p>'+awardRow(s.me,tab):'')+
 '<p class=tag>TOP 10 • '+awardYear(s.year)+'</p>'+rows.map(p=>awardRow(p,tab)).join('')+choice('Lễ trao giải','Các giải gala và đội hình tiêu biểu qua các mùa','gala170.history()')+choice('Pha bóng đẹp nhất mùa','Top 5 pha đẹp nhất và bình chọn Bàn thắng đẹp nhất vòng','goal171.view()')+pathHome())
}
function legacyPanel(list){
 const sum=key=>list.reduce((n,s)=>n+s.me[key],0)
 const caps=(g.nt?.seasons||[]).flatMap(y=>y.games).filter(m=>m.rating!=null)
 const ball=winCount74('ball'),boot=winCount74('boot')
 const apps=sum('apps'),peak=Math.max(...list.map(s=>s.ovr))
 const best=list.filter(s=>s.me.ballRank).sort((a,b)=>a.me.ballRank-b.me.ballRank||b.me.score-a.me.score)[0]
 const topBoot=list.filter(s=>s.me.bootRank).sort((a,b)=>a.me.bootRank-b.me.bootRank||b.me.shoe-a.me.shoe)[0]
 const finals=list.filter(s=>s.year!==yearNo()||finished())
 const average=apps?(sum('points')/apps).toFixed(2):'—'
 const totals=[['Trận CLB',apps],...(g.pos<2?[['Bàn',sum('goals')],['Kiến tạo',sum('assists')]]:[['Sạch lưới',sum('clean')],['Trận tuyển',caps.length]]),['Điểm TB',average]]
 const stat=g.pos===0?'goals':g.pos===1?'assists':'clean'
 const unit=g.pos===0?'bàn':g.pos===1?'kiến tạo':'trận sạch lưới'
 const recordSeason=finals.slice().sort((a,b)=>b.me[stat]-a.me[stat])[0]
 const clubs74=new Map()
 for(const {me} of list)clubs74.set(me.team,(clubs74.get(me.team)||0)+me.apps)
 const club=[...clubs74].sort((a,b)=>b[1]-a[1])[0]
 const record=(label,s,key)=>s?'<br>'+label+' • Hạng '+s.me[key]+' mùa '+awardYear(s.year)+(finals.includes(s)?'':' (tạm thời)'):''
 const milestones=[[100,'trận CLB',apps],[300,'trận CLB',apps],[50,'trận tuyển',caps.length],[10,'cúp tập thể',g.trophies],[1,'Quả bóng vàng',ball],[1,'Chiếc giày vàng',boot]]
 return '<div class=gold74><small>'+(g.retired?'ĐÃ GIẢI NGHỆ':'SỰ NGHIỆP')+' • '+finals.length+' MÙA HOÀN TẤT</small><h2>'+esc(g.name)+'</h2>'+ball+' Quả bóng vàng • '+boot+' Chiếc giày vàng<br>'+g.trophies+' danh hiệu tập thể</div>'+
 '<p class=tag>CLB CHUYÊN NGHIỆP TỪ MÙA '+awardYear(list[0].year)+'</p><div class=wStats>'+totals.map(([k,n])=>'<div><b>'+n+'</b><small>'+k+'</small></div>').join('')+'</div>'+
 '<p>OVR cao nhất đã ghi nhận • '+peak+
 (recordSeason?.me[stat]?'<br>Kỷ lục một mùa • '+recordSeason.me[stat]+' '+unit+' ('+awardYear(recordSeason.year)+')':'')+
 (apps?'<br>Gắn bó nhất • '+cupName(club[0])+' ('+club[1]+' trận)':'')+
 record('Quả bóng vàng',best,'ballRank')+record('Chiếc giày vàng',topBoot,'bootRank')+'</p>'+personalAwards(0)+
 choice('Việt Nam • '+caps.length+' trận',caps.reduce((n,m)=>n+m.hits,0)+' '+['bàn','kiến tạo','pha cản phá','pha cứu thua'][g.pos]+' • '+ntTitleText(),'ntHub()')+
 '<p class=tag>CỘT MỐC</p>'+milestones.map(([n,label,v])=>'<div class="log row"><span>'+n+' '+label+'</span><b class=mint>'+(v>=n?'Đã đạt ✓':v+' / '+n)+'</b></div>').join('')+
 '<p class=tag>HÀNH TRÌNH TỪNG MÙA</p>'+list.slice().reverse().map(s=>choice(awardYear(s.year)+' • '+cupName(s.me.team)+(finals.includes(s)?'':' • Đang đấu'),s.age+' tuổi • '+s.ovr+' OVR • Hạng '+s.place+' • '+s.me.apps+' trận • '+s.me[stat]+' '+unit,'awardsHub(0,'+s.year+')')).join('')+
 choice('Lịch sử sự nghiệp','Thành tích từng CLB và giá trị lúc chuyển nhượng','historyView()')
}
function validateHonours(p){
 if(p.honours==null)return
 const l=p.league,year=Math.floor(l?.opening/364)
 if(!l?.country||!Array.isArray(p.honours)||p.honours.length>40)throw Error()
 const count=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
 function check(row,season){
  const c=cupCountry(row.team)
  if(!allClubs.includes(row.team)||!count(row.id,4100000)||typeof row.name!=='string'||!count(row.pos,3))throw Error()
  // seasonHonours gộp hai nửa mùa theo số vòng của giải dài hơn.
  const winter=row.id===0&&p.world?.transfers?.winter?.find(([y,,to])=>y===season+1&&to===row.team)
  const played=winter?Math.max(lengthOf(c),lengthOf(cupCountry(winter[1]))):lengthOf(c)
  if(!count(row.apps,65)||!count(row.leagueApps,played)||row.played!==played||row.leagueApps>row.apps||!count(row.clean,row.apps))throw Error()
  if(!count(row.goals,1000)||!count(row.assists,1000)||!count(row.leagueGoals,row.goals)||!count(row.leagueAssists,row.assists))throw Error()
  if(!Number.isFinite(row.points)||row.points<0||row.points>row.apps*10||!count(row.bonus,winter?8:6)||!Number.isFinite(row.shoe))throw Error()
  // Chiếc giày vàng tính từng bàn theo hệ số giải tại thời điểm ghi bàn.
  const diff=winter?bootWeights[cupCountry(winter[1])]-bootWeights[c]:0
  const extra=row.shoe-row.leagueGoals*bootWeights[c]
  if(diff?!count(extra/diff,row.leagueGoals):extra!==0)throw Error()
  if(row.leagueApps*2>=row.played){
   const expected=ballScore(row)
   if(row.score!==expected||!Number.isFinite(row.rolePoints)||row.rolePoints<0||row.rolePoints>25||!Number.isFinite(row.score)||row.score<0||row.score>96||!count(row.ballRank,3937)||!row.ballRank)throw Error()
  }else if(row.ballRank!=null||row.score!=null)throw Error()
  if(row.leagueGoals?(!count(row.bootRank,3937)||!row.bootRank):row.bootRank!=null)throw Error()
 }
 for(const [i,s] of p.honours.entries()){
  if(!count(s.year,year)||i&&s.year!==p.honours[i-1].year+1||!count(s.age,40)||!count(s.ovr,99)||!count(s.place,20))throw Error()
  if(s.year===year&&(l.rounds.length!==lengthOf(l.country)||p.nt?.seasons.at(-1)?.games.some(m=>m.called&&m.x==null)))throw Error()
  check(s.me,s.year)
  if(s.me.id!==0||s.me.name!==p.name||s.me.pos!==p.pos||s.year===year&&s.me.team!==l.country*100+l.team)throw Error()
  for(const [key,order] of [['ball',ballOrder],['boot',bootOrder]]){
   const rows=s[key]
   if(!Array.isArray(rows)||rows.length!==10||new Set(rows.map(r=>r.id)).size!==rows.length)throw Error()
   rows.forEach((row,j)=>{
    check(row,s.year)
    if(row[key+'Rank']!==j+1||j&&order(rows[j-1],row)>0)throw Error()
   })
   const rank=s.me[key+'Rank']
   if(rank<=10?rows[rank-1]?.id!==0:rows.some(r=>!r.id))throw Error()
   if(rank<=10&&Object.keys(s.me).some(k=>s.me[k]!==rows[rank-1][k]))throw Error()
  }
 }
}

function awardSummary(){
 const s=g.honours?.at(-1)
 if(s?.year!==yearNo())return honourLink()
 const won=honourNames.filter((_,i)=>(i?s.boot:s.ball)[0]?.id===0)
 const banner=won.length?'<div class=gold74>'+awardArt(s.ball[0]?.id!==0)+'<small>VINH DANH • '+awardYear(s.year)+'</small><h2>'+esc(g.name)+'</h2>'+won.join(' & ')+'</div>':''
 return banner+choice('Quả bóng vàng • '+esc(s.ball[0]?.name||'—'),'Chiếc giày vàng • '+esc(s.boot[0]?.name||'—')+' · Xem kết quả','awardsHub()')
}

