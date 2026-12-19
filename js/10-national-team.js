// Đội tuyển Việt Nam. Các mã đội ở đây độc lập với mã CLB.
const nations=['Việt Nam','Thái Lan','Indonesia','Nhật Bản','Hàn Quốc','Brazil','Pháp','Argentina','Anh','Tây Ban Nha','Đức','Bồ Đào Nha']
const ntPower=[72,69,67,79,78,85,86,85,83,84,82,81]
const ntWindows=[5,12,19],ntMinimum=6.7
const ntSeason=()=>pro()&&g.nt?.seasons.at(-1)?.opening===L().opening?g.nt.seasons.at(-1):null
const ntPending=()=>ntSeason()?.games.find(m=>m.called&&m.x==null)
// Cúp diễn ra 3 ngày sau vòng giải, tuyển sau 5 ngày.
const nextNT=()=>nextCup()?null:ntPending()
const ntStage=m=>m.stage<3?(m.world?'Vòng loại World Cup':'Giao hữu'):'World Cup • '+['Tứ kết','Bán kết','Chung kết'][m.stage-3]
const ntPoints=s=>s.games.slice(0,3).reduce((p,m)=>p+(m.x>m.y?3:m.x===m.y&&m.x!=null?1:0),0)
const ntLine=m=>nations[m.a]+' '+m.x+' – '+m.y+' '+nations[m.b]+(m.pk?' • Luân lưu '+m.pk.join('–'):'')
const ntWinner=m=>(m.pk?m.pk[0]>m.pk[1]:m.x>m.y)?m.a:m.b
function ntSim(m,knockout){
 const diff=ntPower[m.a]-ntPower[m.b]
 m.x=sim(43+diff);m.y=sim(43-diff)
 if(knockout&&m.x===m.y)m.pk=cupShoot(Math.random)
}
function syncNT(){
 if(!pro())return
 g.nt??={seasons:[]}
 let s=ntSeason()
 if(!s){
  s={opening:L().opening,world:yearNo()%4===0,games:[],bracket:[]}
  g.nt.seasons.push(s)
 }
 if(g.retired)return
 for(const [stage,r] of ntWindows.entries()){
  if(round()<r)break
  let m=s.games[stage]
  if(!m){
   const day=s.opening+r*7+5,form=formLevel()
   const called=day>=g.day&&form>=ntMinimum&&!hurting(day)
   m={a:0,b:stage+1,world:s.world,stage,day,called,form}
   if(day>=g.day&&hurting(day))m.injured=true
   s.games.push(m)
   if(called){
    const msg='Triệu tập ĐT Việt Nam • '+date(day)+' gặp '+nations[m.b]
    note(msg);article('Đội tuyển',msg,g.name+' đạt phong độ '+form.toFixed(2)+'/10 trong 5 trận gần nhất.')
   }
  }
  if(!m.called&&g.day>=m.day&&m.x==null)ntSim(m,false)
 }
 if(!leagueDone()||!s.world||s.champ!=null)return
 // Một danh sách triệu tập cho cả VCK. Mô phỏng các nhánh còn lại khi Việt Nam dừng bước.
 if(!s.bracket.length){
  const qualified=ntPoints(s)>=5
  s.injured=hurting(s.opening+300)
  s.squad=qualified&&formLevel()>=ntMinimum&&g.day<s.opening+300&&!s.injured
  s.bracket.push([{a:qualified?0:3,b:4},{a:5,b:6},{a:7,b:8},{a:9,b:10}])
  if(s.squad)note('Bạn được triệu tập dự World Cup!')
 }
 while(s.champ==null){
  const ties=s.bracket.at(-1),stage=s.bracket.length+2
  for(const tie of ties){
   if(tie.x!=null)continue
   if(tie.a===0&&s.squad){
    let game=s.games[stage]
    if(!game){
     s.games.push({...tie,stage,world:true,day:s.opening+300+7*(stage-3),called:true})
     return
    }
    if(game.x==null)return
    Object.assign(tie,{x:game.x,y:game.y,pk:game.pk})
   }else ntSim(tie,true)
  }
  const ids=ties.map(ntWinner)
  if(ids.length===1){
   s.champ=ids[0]
   article('World Cup',nations[s.champ]+' vô địch World Cup',ntLine(ties[0]))
  }else s.bracket.push(ids.flatMap((a,i)=>i%2?[]:[{a,b:ids[i+1]}]))
 }
}
function ntBoard(mid){
 return '<div class=score><div class=club><b style="color:#ffda63;background:#bc2037;padding:6px 12px;border-radius:9px">★</b>Việt Nam</div><b>'+mid+'</b><div class=club>'+nations[nextNT().b]+'</div></div>'
}
function closeNT(m){
 const a=L().live
 if(m.stage>=3&&a.us===a.them){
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
 const title=m.stage===5&&won,rating=matchEngine.finish(a,won,lost,ntStage(m),'Việt Nam',nations[m.b],m.pk)
 const label=ntStage(m),outcome=title?'Vô địch World Cup!':m.stage>=3?(won?'Giành vé đi tiếp':'Dừng bước'):(won?'Chiến thắng':lost?'Thất bại':'Hòa trận')
 offPitch.result(rating);growth100.learn(a,3)
 Object.assign(m,{x:a.us,y:a.them,rating,start:a.start,hits:a.hits,title})
 L().live=null
 g.h=20;g.e=clamp(g.e-tacticalCost(a)-(a.extra?12:0));g.m=clamp(g.m+(won?12:lost?-12:0))
 if(title){g.trophies++;lifeEvent('Cùng Việt Nam vô địch World Cup!')}
 m.paid=bank((m.stage>=3?2500:500)+(title?25000:0),label+' • Việt Nam')
 cupMedia({a,c:0,r:m.stage,won,lost,title,rating,outcome,line:ntLine(m),label,international:true})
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
  if(!Number.isInteger(s.opening)||s.opening<0||j&&s.opening!==seasons[j-1].opening+364||s.world!==(Math.floor(s.opening/364)%4===0))throw Error()
  if(!Array.isArray(s.games)||s.games.length>6||!Array.isArray(s.bracket)||s.bracket.length>(s.world?3:0))throw Error()
  for(const [i,m] of s.games.entries()){
   check(m)
   const day=s.opening+(i<3?ntWindows[i]*7+5:300+(i-3)*7)
   if(m.form!=null&&!Number.isFinite(m.form))throw Error()
   if(m.a!==0||m.stage!==i||m.world!==s.world||m.day!==day||typeof m.called!=='boolean')throw Error()
   if(i<3?m.b!==i+1:!s.squad||!m.called||s.bracket[i-3]?.[0]?.b!==m.b)throw Error()
   if(m.x==null&&(day<p.day||i!==s.games.length-1)||m.x!=null&&day>p.day)throw Error()
   if(m.missed!=null){
    if(!m.called||m.x==null||!['Chấn thương','Treo giò','Chấn thương và treo giò'].includes(m.missed)||m.rating!=null||m.hits!=null||m.paid!=null||m.title!=null&&!(m.stage===5&&m.title===true&&ntWinner(m)===0))throw Error()
   }else if(m.called&&m.x!=null){
    if(!Number.isFinite(m.rating)||!score(m.hits)||!Number.isFinite(m.paid)||typeof m.title!=='boolean')throw Error()
   }else if(m.rating!=null||m.hits!=null||m.title!=null)throw Error()
  }
  for(const [i,ties] of s.bracket.entries()){
   if(!Array.isArray(ties)||ties.length!==(4>>i))throw Error()
   ties.forEach(check)
  }
  if(s.champ!=null&&(!Number.isInteger(s.champ)||s.bracket.length!==3||ntWinner(s.bracket[2][0])!==s.champ))throw Error()
 }
}
function ntHub(){
 const s=ntSeason(),caps=g.nt.seasons.flatMap(y=>y.games).filter(m=>m.rating!=null)
 const feat=['bàn thắng','kiến tạo','pha cản phá','pha cứu thua'][g.pos]
 const upcoming=nextNT()
 const action=upcoming&&!g.retired?choice(L().live?'Tiếp tục trận đấu':gameDay()?(absence()?'Xem trận':'Ra sân'):'Tới trận tuyển',date(upcoming.day)+' • '+nations[upcoming.b],gameDay()?'fixture()':'advance(true)'):''
 const rows=y=>y.games.filter(m=>m.stage<3).map(m=>'<div class=log>'+date(m.day)+' • '+(m.x==null?'Việt Nam – '+nations[m.b]:ntLine(m))+'<br><small>'+(m.rating!=null?'Điểm '+m.rating+' • '+m.hits+' '+feat:m.missed|| (m.injured?'Chấn thương khi xét tuyển':m.called?'Được triệu tập':'Không được triệu tập'))+(m.form!=null?' • Phong độ '+m.form.toFixed(2):'')+'</small></div>').join('')
 const bracket=y=>y.bracket.map((ties,i)=>'<p class=tag>'+ntStage({stage:i+3})+'</p>'+ties.map(t=>'<div class=log>'+(t.x==null?date(y.opening+300+i*7)+' • '+nations[t.a]+' – '+nations[t.b]:ntLine(t))+(t.a===0&&y.games[i+3]?.missed?'<br><small>Vắng mặt • '+esc(y.games[i+3].missed)+'</small>':t.a===0&&y.games[i+3]?.rating!=null?'<br><small>Điểm '+y.games[i+3].rating+' • '+y.games[i+3].hits+' '+feat+'</small>':'')+'</div>').join('')).join('')
 const season=y=>'<h3>'+(y.world?'Vòng loại World Cup • '+ntPoints(y)+' điểm':'Giao hữu quốc tế')+'</h3>'+rows(y)+
 (y.world?'<p>Đạt 5 điểm sau 3 trận để dự vòng chung kết 8 đội.'+(y.bracket.length?(ntPoints(y)<5?' Việt Nam bị loại.':y.squad?' Bạn có tên trong danh sách.':y.injured?' Bạn vắng mặt vì chấn thương.':' Bạn không được triệu tập.'):'')+'</p>':'')+bracket(y)+(y.champ!=null?'<p class=mint>Vô địch • '+nations[y.champ]+'</p>':'')
 wModal('Đội tuyển Việt Nam','<div class="card nt72"><small>★ &nbsp; VIỆT NAM • SỰ NGHIỆP</small><h2>'+caps.length+' trận • '+caps.reduce((n,m)=>n+m.hits,0)+' '+feat+'</h2>'+caps.filter(m=>m.start).length+' đá chính • '+g.nt.seasons.filter(y=>y.games.some(m=>m.title)).length+' World Cup</div>'+action+
 '<p>Phong độ CLB '+(round()?formLevel().toFixed(2):'—')+' / 10. Cần từ 6,70 trong 5 trận gần nhất khi chốt danh sách sau vòng 5, 12, 19 và trước vòng chung kết. World Cup diễn ra 4 mùa một lần.</p>'+season(s)+
 ntWindows.map((r,i)=>s.games[i]||g.retired?'':'<div class=log>'+date(s.opening+r*7+5)+' • '+nations[i+1]+' • Chờ xét tuyển</div>').join('')+
 g.nt.seasons.slice(0,-1).reverse().map(y=>'<details><summary>Mùa '+(2027+Math.floor(y.opening/364))+'</summary>'+season(y)+'</details>').join(''))
}

