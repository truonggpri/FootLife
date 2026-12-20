// Đội tuyển Việt Nam. Các mã đội ở đây độc lập với mã CLB.
const nations=['Việt Nam','Thái Lan','Indonesia','Nhật Bản','Hàn Quốc','Brazil','Pháp','Argentina','Anh','Tây Ban Nha','Đức','Bồ Đào Nha',
 'Malaysia','Singapore','Philippines','Úc','Iran','Ả Rập Xê Út','Qatar','Uzbekistan','Trung Quốc']
const ntPower=[72,69,67,79,78,85,86,85,83,84,82,81,65,61,60,80,79,76,74,75,73]
const ntWindows=[5,12,19],ntMinimum=6.7
// V0.13.0 • Lịch 4 năm: World Cup (năm 0), AFF Cup giữa mùa (năm 1 và 3), Asian Cup (năm 2).
// s.kind: 'world' | 'asia' | 'aff'. Mùa cũ không có kind: s.world quyết định World Cup, còn lại chỉ giao hữu.
// Giai đoạn (stage): 0–2 đợt FIFA sau vòng 5, 12, 19. World Cup/Asian Cup: 3–5 tứ kết, bán kết, chung kết sau mùa.
// AFF Cup: 3–5 vòng bảng (Việt Nam, Thái Lan, Indonesia, Malaysia) từ sau vòng 14, 6 chung kết. Không phải đợt FIFA nên CLB thiếu bạn.
const ntAff=14
const ntCups={
 world:{name:'World Cup',open:'Vòng loại World Cup',opp:[1,2,3],need:5,first:[[0,3,4],[5,6],[7,8],[9,10]],prize:25000},
 asia:{name:'Asian Cup',open:'Vòng loại Asian Cup',opp:[20,12,13],need:4,first:[[0,19,15],[3,18],[4,17],[16,20]],prize:12000},
 aff:{name:'AFF Cup',open:'Giao hữu',opp:[13,4,14],group:[1,2,12],prize:6000}}
const ntKindOf=year=>year%4===0?'world':year%4===2?'asia':'aff'
const ntKind=s=>s?.kind??(s?.world?'world':null)
const ntSeason=()=>pro()&&g.nt?.seasons.at(-1)?.opening===L().opening?g.nt.seasons.at(-1):null
// Trận tuyển kế tiếp chỉ tới lượt khi trước vòng giải kế tiếp (AFF Cup xen giữa các vòng).
const ntPending=()=>{const m=ntSeason()?.games.find(m=>m.called&&m.x==null);return m&&(leagueDone()||m.day<=leagueDay())?m:undefined}
// Cúp diễn ra 3 ngày sau vòng giải, tuyển sau 5 ngày.
const nextNT=()=>nextCup()?null:ntPending()
const ntGame=(s,stage)=>s.games.find(m=>m.stage===stage)
const ntAffDay=s=>s.opening+ntAff*7+5
function ntDay(s,stage){
 if(stage<3)return s.opening+ntWindows[stage]*7+5
 return ntKind(s)==='aff'?ntAffDay(s)+7*(stage-3):s.opening+300+7*(stage-3)
}
const ntKO=m=>(m.kind??(m.world?'world':null))==='aff'?m.stage===6:m.stage>=3
const ntFinal=m=>m.stage===((m.kind??(m.world?'world':null))==='aff'?6:5)
function ntStage(m){
 const kind=m.kind??(m.world?'world':null),cup=ntCups[kind]
 if(m.stage<3)return cup&&kind!=='aff'?cup.open:'Giao hữu'
 if(kind==='aff')return 'AFF Cup • '+(m.stage===6?'Chung kết':'Vòng bảng')
 return cup.name+' • '+['Tứ kết','Bán kết','Chung kết'][m.stage-3]
}
const ntPoints=s=>s.games.filter(m=>m.stage<3).reduce((p,m)=>p+(m.x>m.y?3:m.x===m.y&&m.x!=null?1:0),0)
const ntLine=m=>nations[m.a]+' '+m.x+' – '+m.y+' '+nations[m.b]+(m.pk?' • Luân lưu '+m.pk.join('–'):'')
const ntWinner=m=>(m.pk?m.pk[0]>m.pk[1]:m.x>m.y)?m.a:m.b
// Số danh hiệu theo giải: {world, asia, aff}.
function ntTitles(){
 const out={world:0,asia:0,aff:0}
 for(const y of g.nt?.seasons||[])if(y.games.some(m=>m.title))out[ntKind(y)]++
 return out
}
const ntTitleText=()=>{const t=ntTitles();return [['world','World Cup'],['asia','Asian Cup'],['aff','AFF Cup']].filter(([k])=>t[k]).map(([k,n])=>t[k]+' '+n).join(' • ')||'Chưa có danh hiệu'}
function ntSim(m,knockout){
 const diff=ntPower[m.a]-ntPower[m.b]
 m.x=sim(43+diff);m.y=sim(43-diff)
 if(knockout&&m.x===m.y)m.pk=cupShoot(Math.random)
}
function ntCall(day){return day>=g.day&&formLevel()>=ntMinimum&&!hurting(day)}
// Bảng AFF Cup: các trận của Việt Nam (stage 3–5) và các trận còn lại (s.group).
function affTable(s){
 const rows=[0,...ntCups.aff.group].map(id=>({id,p:0,pts:0,gf:0,ga:0}))
 const add=(a,b,x,y)=>{const A=rows.find(r=>r.id===a),B=rows.find(r=>r.id===b);A.p++;B.p++;A.gf+=x;A.ga+=y;B.gf+=y;B.ga+=x;if(x>y)A.pts+=3;else if(x<y)B.pts+=3;else{A.pts++;B.pts++}}
 for(const m of s.games)if(m.stage>=3&&m.stage<=5&&m.x!=null)add(m.a,m.b,m.x,m.y)
 for(const m of s.group||[])if(m.x!=null)add(m.a,m.b,m.x,m.y)
 return rows.sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.id-b.id)
}
// Đang tập trung AFF Cup: CLB thiếu bạn ở các vòng giải và trận cúp xen giữa.
function ntBusy(){
 const s=ntSeason()
 if(!s||ntKind(s)!=='aff'||!ntGame(s,3)?.called||nextNT()||finished())return ''
 const day=matchDay(),last=Math.max(...s.games.filter(m=>m.stage>=3&&m.called).map(m=>m.day))
 return day>ntAffDay(s)&&day<=last?'Tập trung AFF Cup':''
}
// V0.13.3: sau mỗi lần đồng bộ, nt133 xử lý tranh chấp nhả người và dư luận cuối giải.
function syncNT(){try{return syncNT130()}finally{if(pro())nt133.sync()}}
function syncNT130(){
 if(!pro())return
 g.nt??={seasons:[]}
 let s=ntSeason()
 if(!s){
  s={opening:L().opening,world:yearNo()%4===0,kind:ntKindOf(yearNo()),games:[],bracket:[]}
  g.nt.seasons.push(s)
 }
 if(g.retired)return
 const kind=ntKind(s),cup=ntCups[kind]
 for(const [stage,r] of ntWindows.entries()){
  if(round()<r)break
  let m=ntGame(s,stage)
  if(!m){
   const day=ntDay(s,stage),form=formLevel()
   const called=ntCall(day)
   m={a:0,b:cup?cup.opp[stage]:stage+1,world:s.world,stage,day,called,form,...(s.kind?{kind:s.kind}:{})}
   if(day>=g.day&&hurting(day))m.injured=true
   s.games.push(m)
   if(called){
    const msg='Triệu tập ĐT Việt Nam • '+date(day)+' gặp '+nations[m.b]
    note(msg);article('Đội tuyển',msg,g.name+' đạt phong độ '+form.toFixed(2)+'/10 trong 5 trận gần nhất.')
   }
  }
  if(!m.called&&g.day>=m.day&&m.x==null)ntSim(m,false)
 }
 if(kind==='aff')return affSync(s)
 if(!leagueDone()||!cup||s.champ!=null)return
 // Một danh sách triệu tập cho cả VCK. Mô phỏng các nhánh còn lại khi Việt Nam dừng bước.
 if(!s.bracket.length){
  const qualified=ntPoints(s)>=cup.need
  s.injured=hurting(s.opening+300)
  s.squad=qualified&&formLevel()>=ntMinimum&&g.day<s.opening+300&&!s.injured
  s.bracket.push(cup.first.map(t=>t.length===3?{a:qualified?t[0]:t[1],b:t[2]}:{a:t[0],b:t[1]}))
  if(s.squad)note('Bạn được triệu tập dự '+cup.name+'!')
 }
 while(s.champ==null){
  const ties=s.bracket.at(-1),stage=s.bracket.length+2
  for(const tie of ties){
   if(tie.x!=null)continue
   if(tie.a===0&&s.squad){
    let game=ntGame(s,stage)
    if(!game){
     s.games.push({...tie,stage,world:s.world,day:ntDay(s,stage),called:true,...(s.kind?{kind:s.kind}:{})})
     return
    }
    if(game.x==null)return
    Object.assign(tie,{x:game.x,y:game.y,pk:game.pk})
   }else ntSim(tie,true)
  }
  const ids=ties.map(ntWinner)
  if(ids.length===1){
   s.champ=ids[0]
   article(cup.name,nations[s.champ]+' vô địch '+cup.name,ntLine(ties[0]))
  }else s.bracket.push(ids.flatMap((a,i)=>i%2?[]:[{a,b:ids[i+1]}]))
 }
}
function affSync(s){
 const start=ntAffDay(s),cup=ntCups.aff
 if(round()>=ntAff&&!s.group){
  const form=formLevel(),called=ntCall(start)
  s.games.push(...cup.group.map((b,k)=>({a:0,b,world:false,stage:3+k,day:start+7*k,called,form,kind:'aff',...(start>=g.day&&hurting(start)?{injured:true}:{})})))
  const [t1,t2,t3]=cup.group
  s.group=[[t2,t3,0],[t1,t3,1],[t1,t2,2]].map(([a,b,k])=>({a,b,day:start+7*k}))
  if(called){
   const msg='Triệu tập AFF Cup • '+date(start)+' gặp '+nations[t1]
   note(msg);article('Đội tuyển',msg,g.name+' lên tuyển dự AFF Cup. Giải đấu không nằm trong lịch FIFA nên '+homeClub()+' sẽ thiếu bạn trong thời gian tập trung.')
   nt133.release(s)
  }
 }
 if(!s.group)return
 for(const m of s.group)if(m.x==null&&g.day>=m.day)ntSim(m,false)
 for(const m of s.games)if(m.stage>=3&&!m.called&&m.x==null&&g.day>=m.day)ntSim(m,ntKO(m))
 const done=s.group.every(m=>m.x!=null)&&s.games.filter(m=>m.stage>=3&&m.stage<=5).every(m=>m.x!=null)
 if(!done||s.champ!=null)return
 if(!s.bracket.length){
  const [x,y]=affTable(s)
  const tie={a:x.id,b:y.id}
  if(tie.b===0)Object.assign(tie,{a:0,b:x.id})
  s.bracket.push([tie])
  if(tie.a===0){
   const called=ntGame(s,3).called&&!hurting(start+21)
   s.games.push({a:0,b:tie.b,world:false,stage:6,day:start+21,called,form:formLevel(),kind:'aff'})
   article('AFF Cup','Việt Nam vào chung kết AFF Cup','Đối thủ ở trận chung kết là '+nations[tie.b]+'.')
  }
 }
 const tie=s.bracket[0][0]
 if(tie.a===0){
  const game=ntGame(s,6)
  if(!game.called&&game.x==null&&g.day>=game.day)ntSim(game,true)
  if(game.x==null)return
  Object.assign(tie,{x:game.x,y:game.y},game.pk?{pk:game.pk}:{})
 }else if(g.day>=start+21)ntSim(tie,true)
 else return
 s.champ=ntWinner(tie)
 article('AFF Cup',nations[s.champ]+' vô địch AFF Cup',ntLine(tie))
}
function ntBoard(mid){
 return '<div class=score><div class=club><b style="color:#ffda63;background:#bc2037;padding:6px 12px;border-radius:9px">★</b>Việt Nam</div><b>'+mid+'</b><div class=club>'+nations[nextNT().b]+'</div></div>'
}
function closeNT(m){
 const a=L().live
 if(ntKO(m)&&a.us===a.them){
  if(!a.extra){
   a.extra=true
   if(a.live79){
    a.events.push('90′ • Hai đội bước vào hiệp phụ.')
    save();return broadcast.open(a)
   }
   if(a.track)matchEngine.advance(a,120)
   else{
    if(roll(28))a.us++
    if(roll(32))a.them++
   }
   a.events.push('120′ • Kết thúc hiệp phụ.')
  }
  if(a.us===a.them){
   if(!a.track?.auto&&a.grade==null&&!a.duel?.pk&&!a.off){
    a.duel??={side:Math.floor(Math.random()*3),chance:Math.random()}
    save();return cupPenalty()
   }
   m.pk=a.duel?.pk||cupShoot(Math.random)
  }
 }
 const won=m.pk?ntWinner(m)===0:a.us>a.them,lost=m.pk?!won:a.us<a.them
 const cup=ntCups[m.kind??(m.world?'world':null)]
 const title=ntFinal(m)&&won,rating=matchEngine.finish(a,won,lost,ntStage(m),'Việt Nam',nations[m.b],m.pk)
 const label=ntStage(m),outcome=title?'Vô địch '+cup.name+'!':ntKO(m)?(won?'Giành vé đi tiếp':'Dừng bước'):(won?'Chiến thắng':lost?'Thất bại':'Hòa trận')
 offPitch.result(rating);growth100.learn(a,3)
 Object.assign(m,{x:a.us,y:a.them,rating,start:a.start,hits:a.hits,...(a.gl&&g.pos?{gl:a.gl}:{}),title})
 nt131.after();nt133.camp(m)
 L().live=null
 g.h=20;g.e=clamp(g.e-tacticalCost(a)-(a.extra?12:0));g.m=clamp(g.m+(won?12:lost?-12:0))
 if(title){g.trophies++;lifeEvent('Cùng Việt Nam vô địch '+cup.name+'!')}
 m.paid=bank((m.stage>=3?2500:500)+(title?cup.prize:0),label+' • Việt Nam')
 cupMedia({a,c:0,r:m.stage,won,lost,title,rating,outcome,line:ntLine(m),label,international:true,competition:cup?.name??'Giao hữu quốc tế'})
 note(label+' • '+ntLine(m))
 syncNT()
 if(!finished()){g.day++;morning()}
 if(batch)return
 render()
 modal(outcome,'<p class=mint>'+ntLine(m)+'</p>'+(a.track?matchEngine.link():'')+a.events.map(e=>'<div class=log>'+esc(e)+'</div>').join('')+'<p>Điểm '+rating+'/10 • Thưởng +'+pounds(m.paid)+'</p>'+choice('Đội tuyển Việt Nam','Thống kê và lịch đấu','ntHub()')+choice('Phỏng vấn sau trận','Gặp báo chí','hub(2)'))
}
function validateNT(p){
 if(p.nt==null)return
 const seasons=p.nt.seasons
 if(!p.league?.country||!Array.isArray(seasons)||seasons.length>40||seasons.at(-1)?.opening!==p.league.opening)throw Error()
 const score=n=>Number.isInteger(n)&&n>=0&&n<=100
 function check(m){
  if(![m.a,m.b].every(i=>Number.isInteger(i)&&nations[i])||m.a===m.b)throw Error()
  if((m.x!=null||m.y!=null)&&![m.x,m.y].every(score))throw Error()
  if(m.pk!=null&&(!Array.isArray(m.pk)||m.pk.length!==2||!m.pk.every(score)||m.x!==m.y||m.pk[0]===m.pk[1]))throw Error()
 }
 for(const [j,s] of seasons.entries()){
  const year=Math.floor(s.opening/364)
  if(!Number.isInteger(s.opening)||s.opening<0||j&&s.opening!==seasons[j-1].opening+364||s.world!==(year%4===0))throw Error()
  // V0.13.0: mùa mới có kind theo chu kỳ 4 năm. Mùa cũ không có kind.
  if(s.kind!==undefined&&s.kind!==ntKindOf(year))throw Error()
  const kind=ntKind(s),aff=kind==='aff',maxStage=aff?6:kind?5:2
  if(!Array.isArray(s.games)||s.games.length>maxStage+1||!Array.isArray(s.bracket)||s.bracket.length>(aff?1:kind?3:0))throw Error()
  const stages=new Set()
  let open=false
  for(const [i,m] of s.games.entries()){
   check(m)
   if(!Number.isInteger(m.stage)||m.stage<0||m.stage>maxStage||stages.has(m.stage))throw Error()
   stages.add(m.stage)
   const day=ntDay(s,m.stage)
   if(m.form!=null&&!Number.isFinite(m.form))throw Error()
   if(m.a!==0||m.world!==s.world||m.kind!==s.kind||m.day!==day||typeof m.called!=='boolean'||i&&day<s.games[i-1].day)throw Error()
   const cup=ntCups[kind]
   if(m.stage<3){if(m.b!==(cup&&s.kind?cup.opp[m.stage]:m.stage+1))throw Error()}
   else if(aff&&m.stage<6){if(m.b!==cup.group[m.stage-3])throw Error()}
   else if(aff){if(s.bracket[0]?.[0]?.a!==0||s.bracket[0][0].b!==m.b)throw Error()}
   else if(!s.squad||!m.called||s.bracket[m.stage-3]?.[0]?.b!==m.b)throw Error()
   // Các trận chưa đá nằm cuối danh sách và chưa tới ngày.
   if(m.x==null){open=true;if(day<p.day&&m.called)throw Error()}
   else if(open||day>p.day)throw Error()
   if(m.missed!=null){
    if(!m.called||m.x==null||!['Chấn thương','Treo giò','Chấn thương và treo giò'].includes(m.missed)||m.rating!=null||m.hits!=null||m.paid!=null||m.title!=null&&!(ntFinal(m)&&m.title===true&&ntWinner(m)===0))throw Error()
   }else if(m.called&&m.x!=null){
    if(!Number.isFinite(m.rating)||!score(m.hits)||m.gl!==undefined&&!(Number.isInteger(m.gl)&&m.gl>=1&&m.gl<=9)||!Number.isFinite(m.paid)||typeof m.title!=='boolean')throw Error()
   }else if(m.rating!=null||m.hits!=null||m.gl!=null||m.title!=null)throw Error()
   if(m.missed!=null&&m.gl!=null)throw Error()
  }
  if(aff){
   if(s.group!==undefined){
    if(!Array.isArray(s.group)||s.group.length!==3)throw Error()
    s.group.forEach((m,k)=>{check(m);if(m.day!==ntAffDay(s)+7*k||m.x!=null&&m.day>p.day||![m.a,m.b].every(t=>ntCups.aff.group.includes(t)))throw Error()})
   }
   for(const ties of s.bracket){if(!Array.isArray(ties)||ties.length!==1)throw Error();ties.forEach(check)}
   if(s.champ!=null&&(!s.bracket.length||ntWinner(s.bracket[0][0])!==s.champ))throw Error()
  }else{
   for(const [i,ties] of s.bracket.entries()){
    if(!Array.isArray(ties)||ties.length!==(4>>i))throw Error()
    ties.forEach(check)
   }
   if(s.champ!=null&&(!Number.isInteger(s.champ)||s.bracket.length!==3||ntWinner(s.bracket[2][0])!==s.champ))throw Error()
  }
 }
}
function ntHub(){
 const s=ntSeason(),caps=g.nt.seasons.flatMap(y=>y.games).filter(m=>m.rating!=null)
 const feat=['bàn thắng','kiến tạo','pha cản phá','pha cứu thua'][g.pos]
 const upcoming=nextNT()
 const action=upcoming&&!g.retired?choice(L().live?'Tiếp tục trận đấu':gameDay()?(absence()?'Xem trận':'Ra sân'):'Tới trận tuyển',date(upcoming.day)+' • '+nations[upcoming.b],gameDay()?'fixture()':'advance(true)'):''
 const note=m=>'<br><small>'+(m.rating!=null?'Điểm '+m.rating+' • '+m.hits+' '+feat+(m.gl?' • '+m.gl+' bàn':''):m.missed||(m.injured?'Chấn thương khi xét tuyển':m.called?'Được triệu tập':'Không được triệu tập'))+(m.form!=null?' • Phong độ '+m.form.toFixed(2):'')+'</small>'
 const row=m=>'<div class=log>'+date(m.day)+' • '+(m.x==null?'Việt Nam – '+nations[m.b]:ntLine(m))+note(m)+'</div>'
 const rows=(y,lo,hi)=>y.games.filter(m=>m.stage>=lo&&m.stage<=hi).map(row).join('')
 const bracket=y=>y.bracket.map((ties,i)=>'<p class=tag>'+ntStage({stage:i+3,kind:ntKind(y)})+'</p>'+ties.map(t=>{const m=t.a===0&&ntGame(y,i+3);return '<div class=log>'+(t.x==null?date(ntDay(y,i+3))+' • '+nations[t.a]+' – '+nations[t.b]:ntLine(t))+(m?.missed?'<br><small>Vắng mặt • '+esc(m.missed)+'</small>':m?.rating!=null?'<br><small>Điểm '+m.rating+' • '+m.hits+' '+feat+'</small>':'')+'</div>'}).join('')).join('')
 function aff(y){
  if(!y.group)return '<p>AFF Cup diễn ra từ sau vòng '+ntAff+'. Danh sách chốt theo phong độ lúc đó. Giải không nằm trong lịch FIFA nên bạn vắng mặt ở CLB khi tập trung.</p>'
  const table='<table><tr><th>#<th>Đội<th>Tr<th>HS<th>Đ</tr>'+affTable(y).map((r,i)=>'<tr class="'+(r.id===0?'mine':'')+'"><td>'+(i+1)+(i<2?' ★':'')+'<td>'+nations[r.id]+'<td>'+r.p+'<td>'+(r.gf-r.ga)+'<td>'+r.pts+'</tr>').join('')+'</table><small>★ Hai đội đầu bảng vào chung kết.</small>'
  const final=y.bracket[0]?.[0],m=ntGame(y,6)
  return '<p class=tag>AFF CUP • VÒNG BẢNG</p>'+rows(y,3,5)+y.group.filter(t=>t.x!=null).map(t=>'<div class=log>'+date(t.day)+' • '+ntLine(t)+'</div>').join('')+table+
   (final?'<p class=tag>CHUNG KẾT</p>'+(m?row(m):'<div class=log>'+(final.x==null?date(ntDay(y,6))+' • '+nations[final.a]+' – '+nations[final.b]:ntLine(final))+'</div>'):'')
 }
 function season(y){
  const kind=ntKind(y),cup=ntCups[kind]
  if(kind==='aff'||!kind)return '<h3>Giao hữu quốc tế</h3>'+rows(y,0,2)+(kind?aff(y):'')+(y.champ!=null?'<p class=mint>Vô địch AFF Cup • '+nations[y.champ]+'</p>':'')
  return '<h3>'+cup.open+' • '+ntPoints(y)+' điểm</h3>'+rows(y,0,2)+
   '<p>Đạt '+cup.need+' điểm sau 3 trận để dự vòng chung kết '+cup.name+' 8 đội sau mùa giải.'+(y.bracket.length?(ntPoints(y)<cup.need?' Việt Nam bị loại.':y.squad?' Bạn có tên trong danh sách.':y.injured?' Bạn vắng mặt vì chấn thương.':' Bạn không được triệu tập.'):'')+'</p>'+bracket(y)+(y.champ!=null?'<p class=mint>Vô địch '+cup.name+' • '+nations[y.champ]+'</p>':'')
 }
 const cup=ntCups[ntKind(s)]
 wModal('Đội tuyển Việt Nam','<div class="card nt72"><small>★ &nbsp; VIỆT NAM • SỰ NGHIỆP</small><h2>'+caps.length+' trận • '+caps.reduce((n,m)=>n+m.hits,0)+' '+feat+(caps.some(m=>m.gl)?' • '+caps.reduce((n,m)=>n+(m.gl||0),0)+' bàn':'')+'</h2>'+caps.filter(m=>m.start).length+' đá chính • '+ntTitleText()+(g.nt.cap?' • Đội trưởng':'')+'</div>'+action+(g.retired?'':nt133.card()+nt131.card())+
 '<p>Phong độ CLB '+(round()?formLevel().toFixed(2):'—')+' / 10. Cần từ 6,70 trong 5 trận gần nhất khi chốt danh sách sau vòng 5, 12, 19, trước AFF Cup và trước vòng chung kết. Lịch 4 mùa: World Cup, AFF Cup, Asian Cup, AFF Cup.</p>'+season(s)+
 ntWindows.map((r,i)=>ntGame(s,i)||g.retired?'':'<div class=log>'+date(ntDay(s,i))+' • '+nations[cup&&s.kind?cup.opp[i]:i+1]+' • Chờ xét tuyển</div>').join('')+
 g.nt.seasons.slice(0,-1).reverse().map(y=>'<details><summary>Mùa '+(2027+Math.floor(y.opening/364))+(ntKind(y)?' • '+ntCups[ntKind(y)].name:'')+'</summary>'+season(y)+'</details>').join(''))
}
