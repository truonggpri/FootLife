// Keys keep the league and local team IDs separate from league fixtures.
const cupNames=['Champions League','FA Cup','Copa del Rey','Coppa Italia','DFB-Pokal','Coupe de France','Taça de Portugal','KNVB Beker','King’s Cup','Cúp Quốc gia']
const quotas=[0,6,6,6,5,5,4,4,0,0]
const cupCountry=k=>Math.floor(k/100), cupName=k=>teams[cupCountry(k)][k%100], cupId=()=>pro()?pro()*100+L().team:-1
const cupPower=k=>worldStrength(cupCountry(k),k%100)
const cupSeeds=()=>compIds.flatMap(c=>(W().qualified?.[c]||teams[c].map((_,t)=>t)).slice(0,quotas[c]).map(t=>c*100+t))
const domesticSlots=[1,4,8,16,21],euroSlots=[2,3,5,6,7,9,10,11,12,13,14,15,17,18,19,20,22]
const cupDate=(c,r)=>L().opening+7*Math.round((c?domesticSlots:euroSlots)[r]*(pro()?total():38)/23)+3
const cupLabel=(c,r)=>c?['Sơ loại','Vòng 1/8','Tứ kết','Bán kết','Chung kết'][r]:r<8?'Lượt '+(r+1)+' / 8':r===16?'Chung kết':['Play-off','Vòng 1/8','Tứ kết','Bán kết'][Math.floor((r-8)/2)]+' • '+(r%2?'về':'đi')
const cupFinal=(c,r)=>r===(c?4:16),cupKnock=(c,r)=>c>0||r>=8
const cupDecider=(c,r)=>c>0||r===16||r>=9&&r%2
const cupHas=(m,id=cupId())=>m.a===id||m.b===id
const cupOther=(m,id=cupId())=>m.a===id?m.b:m.a
const cupRng=(c,r)=>seeded(W().seed+Math.imul(yearNo()+1,1013904223)+c*5843+(r+5)*78157)
function cupShuffle(a,rng){
 let b=a.slice()
 for(let i=b.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
 return b
}
const cupPair=(a,b)=>({a,b})
function cupPairs(ids){return ids.filter((_,i)=>i%2===0).map((a,i)=>cupPair(a,ids[2*i+1]))}
// Draw eight perfect matchings. Orient the resulting even-degree graph by cycles for four home games each.
function euroDraw(ids){
 const rng=cupRng(0,-2),games=[],seen=new Map(ids.map(i=>[i,new Set()])),edges=new Map(ids.map(i=>[i,[]]))
 for(let r=0;r<8;r++){
  const draw=cupShuffle(ids,rng),left=draw.slice(0,18),right=draw.slice(18),pairs=new Map()
  function pair(a,visited){
   for(let b of right){
    if(visited.has(b)||cupCountry(a)===cupCountry(b)||seen.get(a).has(b))continue
    visited.add(b)
    if(!pairs.has(b)||pair(pairs.get(b),visited)){pairs.set(b,a);return true}
   }
   return false
  }
  if(!left.every(a=>pair(a,new Set()))){r--;continue}
  const day=[]
  for(let [b,a] of pairs){
   const m=cupPair(a,b)
   seen.get(a).add(b);seen.get(b).add(a);edges.get(a).push(m);edges.get(b).push(m);day.push(m)
  }
  games.push(day)
 }
 const oriented=new Set()
 for(let start of ids){
  let a=start
  while(true){
   const m=edges.get(a).find(x=>!oriented.has(x))
   if(!m)break
   oriented.add(m)
   if(m.b===a)[m.a,m.b]=[m.b,m.a]
   a=m.b
  }
 }
 return games
}
function cupNew(c){
 const ids=c?teams[c].map((_,i)=>100*c+i):cupSeeds()
 if(!c)return {ids,rounds:euroDraw(ids),r:0}
 let list=cupShuffle(ids,cupRng(c,-1)),n=ids.length>16?(ids.length-16)*2:2*(ids.length-8)
 const r=ids.length<16?1:0
 return {ids,rounds:[...(r?[[]]:[]),cupPairs(list.slice(0,n))],bye:list.slice(n),r}
}
function euroTable(d=g.cups.all[0]){
 const rows=new Map(d.ids.map(id=>[id,{id,name:cupName(id),pts:0,w:0,d:0,l:0,gf:0,gd:0}]))
 for(let games of d.rounds.slice(0,8))for(let {a,b,x,y} of games)if(x!=null){
  for(let [id,u,v] of [[a,x,y],[b,y,x]]){
   const z=rows.get(id);z[u>v?'w':u<v?'l':'d']++;z.pts+=u>v?3:u<v?0:1;z.gf+=u;z.gd+=u-v
  }
 }
 return leagueRows({all:[...rows.values()]})
}
function cupAdvance(c,d){
 const played=d.rounds[d.r],winners=played.map(m=>m.win),r=++d.r
 if(cupFinal(c,r-1)){d.champ=winners[0];return}
 const rng=cupRng(c,r)
 if(c){
  let pool=winners
  if(r===2&&d.ids.length===14)pool=pool.concat(d.bye)
  else if(r===1)pool=pool.concat(d.bye)
  d.rounds.push(cupPairs(r===1?cupShuffle(pool,rng):pool));return
 }
 if(r<8)return
 if(r===8){
  d.order=euroTable(d).map(z=>z.id)
  const lower=cupShuffle(d.order.slice(16,24),rng)
  d.rounds.push(d.order.slice(8,16).map((b,i)=>cupPair(lower[i],b)))
 }else if(r===10){
  const top=cupShuffle(d.order.slice(0,8),rng)
  d.rounds.push(winners.map((a,i)=>cupPair(a,top[i])))
 }else if(r%2)d.rounds.push(played.map(m=>({a:m.b,b:m.a,first:[m.y,m.x]})))
 else d.rounds.push(cupPairs(winners))
}
function cupAggregate(m){return [m.x+(m.first?.[0]||0),m.y+(m.first?.[1]||0)]}
function cupShoot(rng,first){
 let x=0,y=0
 for(let i=0;i<5||x===y;i++){
  x+=+(i===0&&first?.[0]!=null?first[0]:rng()<.76)
  if(i<5&&Math.abs(x-y)>(x>y?5-i:4-i))break
  y+=+(i===0&&first?.[1]!=null?first[1]:rng()<.76)
  if(i<5&&Math.abs(x-y)>4-i)break
  if(i>30&&x===y)x++
 }
 return [x,y]
}
function cupResult(c,r,m,rng){
 if(m.x==null){
  const diff=Math.min(.17,Math.max(-.17,(cupPower(m.a)-cupPower(m.b)+(tacticalSeason()?cupDuel(c,r,m).edge:0))*.009+(cupFinal(c,r)?0:.026)))
  const score=p=>[1,2,3,4,5].filter(()=>rng()<p).length
  m.x=score(.275+diff);m.y=score(.275-diff)
 }
 if(!cupDecider(c,r))return
 let [x,y]=cupAggregate(m)
 if(x===y&&!m.et){
  m.et=true
  if(rng()<.31)m.x++
  if(rng()<.31)m.y++
  ;[x,y]=cupAggregate(m)
 }
 if(x===y){m.pk??=cupShoot(rng);[x,y]=m.pk}
 m.win=x>y?m.a:m.b
}
function cupComplete(c){
 const d=g.cups.all[c],r=d.r
 const rng=cupRng(c,50+r)
 for(let m of d.rounds[r])cupResult(c,r,m,rng)
 cupAdvance(c,d)
}
function syncCups(){
 if(!L()||!W())return
 if(g.cups?.season!==L().opening){
  g.cups={season:L().opening,all:[0,...compIds].map(cupNew),legacy:round()>0||!!L().live,log:[]}
 }
 for(let c=0;c<=9;c++){
  const d=g.cups.all[c]
  while(!d.champ){
   let day=cupDate(c,d.r)
   if(!leagueDone()&&(day>g.day||day===g.day&&d.rounds[d.r].some(m=>cupHas(m))))break
   cupComplete(c)
  }
 }
}
const leagueDay=()=>L().opening+7*(round()+1)
function cupUpcoming(c){
 const d=g.cups.all[c]
 for(let r=d.r;r<d.rounds.length;r++){
  const m=d.rounds[r].find(m=>cupHas(m))
  if(m)return {c,r,m,day:cupDate(c,r)}
 }
}
function nextCup(){
 if(!pro()||g.cups?.season!==L().opening||leagueDone())return
 for(const c of [0,pro()]){
  if(winter112.tied(c))continue
  const x=cupUpcoming(c)
  if(x&&x.day<=leagueDay()&&x.day>=g.day)return x
 }
}
const nextRival=()=>nextNT()?nations[nextNT().b]:nextCup()?cupName(cupOther(nextCup().m)):clubs[opponent(round())]
const rivalStrength=()=>nextNT()?ntPower[nextNT().b]:nextCup()?cupPower(cupOther(nextCup().m)):strength(opponent(round()))
function cupArchive(){
 if(!g.cups)return
 syncCups()
 const past=W().past.at(-1)
 past.cups=g.cups.all.map(d=>d.champ)
 past.won=g.cups.log.filter(x=>x.title).map(x=>x.c).concat(g.cups.absentTitles||[])
 past.club=homeClub()
 past.played=g.cups.log.length
 W().qualified=[[],...compIds.map(c=>leagueRows(seasonData(c,true)).map(z=>z.id))]
}
function cupLine(m){
 const extra=m.first?' • Tổng '+cupAggregate(m).join('–'):''
 return cupName(m.a)+' '+m.x+' – '+m.y+' '+cupName(m.b)+(m.et?' (120′)':'')+extra+(m.pk?' • Luân lưu '+m.pk.join('–'):'')
}
function cupPenalty(){
 const a=L().live
 const keep=g.pos===3
 modal('Loạt luân lưu',board(a.us+' – '+a.them)+'<div class=pk71><div class=net71><span>01</span><span>02</span><span>03</span></div><div class=ball71>⚽</div></div><h3>'+(keep?'Đoán hướng sút đầu tiên':'Bạn sút lượt đầu tiên')+'</h3><p>Hai đội vẫn hòa sau 120 phút. '+(keep?'Chọn hướng đổ người.':'Chọn góc sút.')+' Các lượt còn lại sẽ được mô phỏng.</p><div class=wMenu>'+['Trái','Giữa','Phải'].map((n,i)=>mini(n,'takeCupPenalty('+i+')')).join('')+'</div>')
}
function takeCupPenalty(i){
 const a=L().live,x=nextCup()
 if(!a?.duel||(!x&&!nextNT()))return
 const first=[null,null],home=!!nextNT()||x.m.a===cupId(),keep=g.pos===3
 const same=a.duel.side===i,goal=same?a.duel.chance<(keep?.15:.22):a.duel.chance<(keep?.94:.89+ovr()*.0008)
 first[home!==keep?0:1]=goal
 a.events.push('11 m • '+(keep?(goal?'Đối thủ ghi bàn.':'Bạn cản phá thành công!'):(goal?'Bạn sút thành công!':'Bạn sút hỏng.')))
 a.duel.pk=cupShoot(Math.random,first)
 if(nextNT())return closeNT(nextNT())
 closeCupGame(x)
}
function closeCupGame({c,r,m}){
 const a=L().live,home=m.a===cupId(),id=cupId(),d=g.cups.all[c]
 const score=()=>{m.x=home?a.us:a.them;m.y=home?a.them:a.us}
 score()
 if(cupDecider(c,r)){
  const [x,y]=cupAggregate(m)
  if(x===y&&!a.extra){
   a.extra=true
   if(a.live79){
    delete m.x;delete m.y
    a.events.push('90′ • Hai đội bước vào hiệp phụ.')
    save();return broadcast.open(a)
   }
   if(a.track)matchEngine.advance(a,120)
   else{
    const diff=(strength(L().team)-cupPower(cupOther(m)))*.006
    if(roll(31+diff*100)){a.us++;a.events.push('101′ • Đồng đội ghi bàn trong hiệp phụ!')}
    if(roll(31-diff*100)){a.them++;a.events.push('114′ • Đối thủ ghi bàn trong hiệp phụ.')}
   }
   a.events.push('120′ • Kết thúc hiệp phụ.')
   score()
  }
  if(a.extra)m.et=true
  let [u,v]=cupAggregate(m)
  if(u===v&&!a.track?.auto&&a.grade==null&&!a.off){
   delete m.x;delete m.y;delete m.et
   if(!a.duel){a.duel={side:Math.floor(Math.random()*3),chance:Math.random()};save()}
   if(!a.duel.pk)return cupPenalty()
   score();m.et=true;m.pk=a.duel.pk
  }
 }
 cupComplete(c)
 const won=m.win!=null?m.win===id:a.us>a.them,lost=m.win!=null?!won:a.us<a.them
 const title=d.champ===id,eliminated=c===0&&r===7&&!d.order.slice(0,24).includes(id)||m.win!=null&&!won
 const rating=matchEngine.finish(a,won,lost,cupNames[c]+' · '+cupLabel(c,r),homeClub(),cupName(cupOther(m)),m.pk&&(home?m.pk:[m.pk[1],m.pk[0]]))
 const label=cupNames[c]+' • '+cupLabel(c,r),line=cupLine(m)
 const outcome=title?'Vô địch '+cupNames[c]+'!':eliminated?'Dừng bước tại '+cupNames[c]:m.win?'Giành vé đi tiếp':c===0&&r===7?(d.order.indexOf(id)<8?'Vào thẳng vòng 1/8':'Giành vé play-off'):won?'Chiến thắng!':lost?'Thất bại':'Hòa trận'
 assess(a,rating);growth100.learn(a,c?1:2)
 m.player={...(a.plan?{shape:a.plan.initial}:{}),hits:a.hits,...(a.track&&g.pos===0?{ast:a.ast||0}:{}),...(a.gl&&g.pos?{gl:a.gl}:{}),rating,start:a.start}
 const reward=Math.round(g.deal.wage*(c?.12:.35))+(a.hits+(a.gl||0))*g.deal.bonus+(title?g.deal.cup*(c?1:3):0)
 const paid=bank(reward,label+(title?' • Vô địch':''))
 g.cups.log.push({c,r,day:g.day,title,paid,rating,hits:a.hits,...(m.player.ast!=null?{ast:m.player.ast}:{}),...(m.player.gl?{gl:m.player.gl}:{}),start:a.start})
 L().live=null;g.h=20
 g.c=clamp(g.c+a.trust+(rating>=8?4:-2));g.e=clamp(g.e-tacticalCost(a)+(g.style===2?8:0)-(m.et?12:0));g.m=clamp(g.m+(won?12:lost?-12:0))
 grow(g.pos,rating>=8?.2:.06);grow(5,.09);sync()
 friendMatch(a,rating,true)
 loyalty215.match(cupOther(m))
 if(title){g.trophies++;lifeEvent('Vô địch '+cupNames[c]+' • '+homeClub());happy(10)}
 cupMedia({a,c,r,won,lost,title,rating,outcome,line,label})
 note(label+' • '+line+' • '+rating+'/10')
 g.day++;morning();syncCups()
 if(batch)return
 render()
 modal(outcome,(title?cupHero(c,'NHÀ VÔ ĐỊCH',homeClub(),cupNames[c]):'<p class=tag>'+label+'</p>')+'<p class=mint>'+line+'</p>'+(a.track?matchEngine.link():'')+a.events.map(e=>'<div class=log>'+esc(e)+'</div>').join('')+'<p>Điểm cá nhân '+rating+'/10 • HLV '+g.c+'/100<br>Thưởng sau thuế '+pounds(paid)+' • '+change(M().last.swing)+' người theo dõi</p><button class=cta onclick="cupView('+c+',1,'+r+')">Kết quả vòng đấu →</button>'+choice('Phỏng vấn sau trận','Trả lời phóng viên','hub(2)'))
}
function cupMedia({a,c,r,won,lost,title,rating,outcome,line,label,international=false,competition:named}){
 delete M().absent
 const team=international?'Việt Nam':homeClub(),competition=international?named??'World Cup':cupNames[c]
 const m=M(),start=m.fans,n=a.hits,hat=g.pos===0&&n>=3,feat=n+' '+['bàn thắng','kiến tạo','pha cản phá','pha cứu thua'][g.pos]+(a.gl&&g.pos?', ghi '+a.gl+' bàn':'')
 const star=rating>=9||n>=3||won&&n>=2&&rating>=8
 const detail=label+' • '+line+' • '+feat+' • '+rating+'/10'
 m.cupFacts={win:won,loss:lost,us:a.us,score:rating,n,feat,star,key:star||rating>=8||won&&n>0&&a.us-a.them===1,hat,line,stampLine:detail,day:g.day}
 m.questions=m.questions.filter(q=>!['intro','post'].includes(q.type))
 impact((c?230:700)*(rating-6.5+(won?1:lost?-1:0))+(title?(c?6000:25000):0),title?9:star?3:rating<6?-2:0,star?-5:0)
 const headline=title?team+' nâng cúp '+competition:hat?g.name+' lập hat-trick ở '+(international?label:competition):team+' • '+outcome
 article(label,headline,line+'. '+g.name+' có '+feat+', được chấm '+rating+'/10. '+outcome,a.events.at(-1))
 social('Khán đài '+team,detail,star||won?1:lost?-1:0,'kit')
 m.feed[0].comments=[{name:'Hà Vy',msg:hat?'Ba bàn! Nhớ mang bóng về nhé!':star?'Điểm '+rating+'/10, một trận quá hay!':outcome,neg:false},{name:'Long Đen',msg:title?'Cả thành phố sẽ thức trắng đêm nay!':lost?'Còn nhiều điều cần cải thiện.':won?'Xứng đáng với nỗ lực của cả đội!':'Cảm ơn cả đội đã chiến đấu đến cùng.',neg:false}]
 rareGoal186(a,team,competition)
 if(m.promise){
  const kept=m.promise==='win'?won:rating>=7
  impact(kept?200:-100,kept?4:-3,kept?-5:5)
  article('Lời hứa trước trận',kept?'Số '+g.no+' đã giữ lời':'Lời hẹn còn dang dở',detail)
  m.promise=null
 }
 brand182.match(a,!!title)
 charity183.match(a)
 celeb181.media(a,{line,club:team,comp:competition,lang:!international&&pro()>=1&&pro()<=8?'en':'vi'})
 goal171.after(a,{line,club:team,comp:competition,big:!!title||!international&&c===0,lang:!international&&pro()>=1&&pro()<=8?'en':'vi',league:false})
 m.last={line,swing:m.fans-start};afterQuestion(line,rating)
 opinion.match({kind:international?'nt':'cup',rating,won,lost,hits:n,start:a.start,rival:opinion.rivalFrom(line,team),line,comp:competition,title,elite:!international&&c===0})
}
function cupArt(c){
 const gold=c>0
 return `<svg class=trophy71 viewBox="0 0 132 140" aria-hidden="true"><defs><linearGradient id="steel${c}" x2="1" y2=".12"><stop stop-color="${gold?'#955421':'#7392ba'}"/><stop offset=".23" stop-color="${gold?'#ffd07b':'#ddefff'}"/><stop offset=".38" stop-color="#fffdf1"/><stop offset=".54" stop-color="${gold?'#df8520':'#94b5e0'}"/><stop offset=".82" stop-color="${gold?'#ffe49e':'#f4fbff'}"/><stop offset="1" stop-color="${gold?'#a85416':'#61779a'}"/></linearGradient></defs>
 <g stroke="url(#steel${c})" stroke-width="6" fill="none"><path d="M40 35C18 -9 4 26 17 55Q25 72 51 75M92 35C114 -9 128 26 115 55Q107 72 81 75"/></g>
 <g fill="url(#steel${c})"><path d="${gold?'M25 29H107C103 59 100 75 73 86L71 99L88 108H44L61 99L59 86C32 75 29 59 25 29':'M32 28H100C88 54 113 74 74 92L74 99L89 112H43L58 99L58 92C19 74 44 54 32 28'}"/><ellipse cx="66" cy="28" rx="${gold?42:35}" ry="5"/><rect x="39" y="108" width="54" height="7" rx="2"/><rect x="32" y="123" width="68" height="5" rx="2"/></g><ellipse cx="66" cy="28" rx="${gold?37:31}" ry="3" fill="${gold?'#8d4c20':'#455680'}"/><path d="M38 115H94L98 123H34Z" fill="#091934"/><path d="M54 116H78V122H54Z" fill="#ffdf99"/><path d="M66 40L70 51L82 51L72 59L76 71L66 64L56 71L60 59L50 51L62 51Z" fill="#fff" opacity=".65"/><path fill="white" d="M99 12L101 24L113 26L101 28L99 40L97 28L85 26L97 24Z"/></svg>`
}
function cupHero(c,tag,name,info,fn=''){
 const el=fn?'button':'div'
 return `<${el} class="hero71 ${c?'gold71':''}" ${fn?'onclick="'+fn+'"':''}>${cupArt(c)}<small>${tag}</small><strong>${name}</strong><span>${info}</span></${el}>`
}
const cupBack=()=>mini('← Các cúp','cupHub()')
const cupYear=()=>yr()+' / '+String(yr()+1).slice(-2)
function status71(c){
 const d=g.cups.all[c],id=cupId(),x=cupUpcoming(c)
 if(d.champ)return 'Vô địch • '+cupName(d.champ)
 if(x)return date(x.day)+' • Gặp '+cupName(cupOther(x.m))
 if(!d.ids.includes(id))return !c&&pro()?(quotas[pro()]?'Không dự mùa này • Cần top '+quotas[pro()]:'Chỉ dành cho các CLB châu Âu'):d.ids.length+' CLB'
 if(!c&&(d.r===8||d.r===9)&&d.order.indexOf(id)>=0&&d.order.indexOf(id)<8)return 'Đã vào thẳng vòng 1/8'
 if(c&&d.bye.includes(id)&&d.r===(c===9?1:0))return 'Miễn vòng đầu • Chờ bốc thăm'
 return 'Đã bị loại • Xem kết quả'
}
function cupHub(){
 if(!L()||!g.cups)return modal('Đấu cúp','<p>Gia nhập một CLB để mở lịch cúp quốc gia và Champions League.</p>')
 const home=pro()||9
 const cards=[0,home].map(c=>{
  let d=g.cups.all[c]
  return cupHero(c,(d.champ?'CHUNG CUỘC':cupLabel(c,d.r).toUpperCase())+' &nbsp; / &nbsp; '+cupYear(),cupNames[c],status71(c)+' &nbsp; ›','cupView('+c+')')
 }).join('')
 wModal('Đấu cúp',`<div class=wMenu>${pathHome()}${pro()?mini('Lịch của tôi','cupCalendar()'):''}${mini('Danh hiệu','cupHistory()')}</div>${cupShortcut()}${cards}
 ${g.cups.legacy?'<p><small>Đã tiếp nối bản lưu cũ. Các trận cúp trước ngày cập nhật được mô phỏng cho CLB và không tính vào thành tích cá nhân.</small></p>':''}
 <p class=tag>CÚP QUỐC GIA</p><div class=wGrid>${compIds.filter(c=>c!==home).map(c=>`<button class=division style="--accent:${accents[c]}" onclick="cupView(${c})"><small>${flags[c]} • ${countries[c]}</small><strong>${cupNames[c]}</strong><small>${g.cups.all[c].champ?cupName(g.cups.all[c].champ):cupLabel(c,g.cups.all[c].r)}</small></button>`).join('')}</div>`)
}
function cupHistory(){
 const all=[...W().past.filter(s=>s.cups)]
 if(!g.retired)all.push({year:yearNo(),club:homeClub(),cups:g.cups.all.map(d=>d.champ),won:g.cups.log.filter(x=>x.title).map(x=>x.c).concat(g.cups.absentTitles||[]),played:g.cups.log.length})
 const mine=all.flatMap(s=>s.won.map(c=>[s.year,s.club,c]))
 const worldCups=(g.nt?.seasons||[]).filter(s=>s.games.some(m=>m.title)).length,ntText=ntTitleText()
 wModal('Phòng danh hiệu',cupBack()+cupHero(1,'SỰ NGHIỆP • '+esc(g.name),g.trophies+' danh hiệu',mine.length+' cúp CLB • '+(g.trophies-mine.length-worldCups)+' VĐQG • '+ntText)+
 honourLink()+mine.reverse().map(([year,club,c])=>'<div class=log><b class=mint>'+cupNames[c]+'</b><br><small>'+(2027+year)+' / '+(2028+year)+' • '+club+'</small></div>').join('')+
 '<p class=tag>NHÀ VÔ ĐỊCH TỪNG MÙA</p>'+all.reverse().map((s,j)=>`<details ${j?'':'open'}><summary>${2027+s.year} / ${2028+s.year} • ${s.played} trận cúp</summary>${s.cups.map((id,c)=>'<div class="row log"><small>'+cupNames[c]+'</small><b class="'+(s.won.includes(c)?'mint':'')+'">'+(id?cupName(id):'—')+'</b></div>').join('')}</details>`).join(''))
}
function cupCalendar(){
 let all=ntSeason().games.map(m=>({day:m.day,tag:ntStage(m),name:nations[m.b],venue:m.called?'Việt Nam':'Vắng mặt',fn:'ntHub()',score:m.x==null?'':m.x+'–'+m.y}))
 for(let r=0;r<total();r++){
  const opp=opponent(r),game=L().rounds[r]?.games.find(([a,b])=>a===L().team||b===L().team)
  all.push({day:L().opening+7*(r+1),tag:title()+' • Vòng '+(r+1),name:clubs[opp],venue:leagueVenue(r),fn:'leagueView('+pro()+',1,'+r+')',score:game?(game[0]===L().team?[game[2],game[3]]:[game[3],game[2]]).join('–'):''})
 }
 for(let c of [pro(),0]){
  g.cups.all[c].rounds.forEach((ms,r)=>{
   let m=ms.find(m=>cupHas(m));if(!m)return
   all.push({day:cupDate(c,r),cup:true,tag:cupNames[c]+' • '+cupLabel(c,r),name:cupName(cupOther(m)),venue:cupVenue({c,r,m}),fn:'cupView('+c+',1,'+r+')',score:m.x!=null?(m.a===cupId()?[m.x,m.y]:[m.y,m.x]).join('–'):''})
  })
 }
 for(const row of all)if(medical().missed.some(m=>m.day===row.day))row.tag+=' • Vắng mặt'
 all.sort((a,b)=>a.day-b.day)
 const rows=played=>all.filter(a=>!!a.score===played).map(a=>`<button class="cal71 ${a.cup?'mid71':''}" onclick="${a.fn}"><b>${date(a.day)}</b><span><small>${a.tag}</small>${a.name}</span><small>${a.score||a.venue}</small></button>`).join('')
 wModal('Lịch của tôi','<div class=wMenu>'+cupBack()+mini('BXH quốc gia','standings()')+'</div><p><small>Đối thủ của '+homeClub()+' theo ngày thi đấu. Các vòng loại trực tiếp sẽ cập nhật sau khi có kết quả.</small></p><details '+(finished()?'open':'')+'><summary>Đã đá • '+all.filter(a=>a.score).length+' trận</summary>'+rows(true)+'</details>'+rows(false))
}
function cupRules(c){
 return '<details class=rules71><summary>Thể thức & tiền thưởng</summary><p>'+(c?'Các đội thuộc '+leagues[c]+' bốc thăm đá loại trực tiếp một lượt. '+(c===9?'Hai đội được miễn vòng 1/8.':'Các đội được miễn sơ loại vào thẳng vòng 1/8.'):'36 CLB thi đấu 8 lượt, 4 sân nhà và 4 sân khách. Xếp theo điểm, hiệu số, bàn thắng rồi tên CLB. Top 8 vào vòng 1/8, hạng 9–24 đá play-off, hạng 25–36 bị loại. Từ play-off đến bán kết đá hai lượt, không tính luật bàn thắng sân khách.</p><p>Phân suất mô phỏng theo BXH mùa trước. Khi chưa có BXH, game dùng thứ tự hạt giống ban đầu. Anh, Tây Ban Nha, Ý mỗi giải 6 suất. Đức, Pháp mỗi giải 5 suất. Bồ Đào Nha, Hà Lan mỗi giải 4 suất.')+'</p><p>Chung kết một trận trên sân trung lập. Nếu hòa khi cần phân thắng bại, hai đội đá hiệp phụ rồi luân lưu.</p><p>Mỗi lần ra sân nhận '+(c?'12':'35')+'% lương tuần cộng thưởng đóng góp. Vô địch nhận '+(c?'1':'3')+' lần khoản thưởng danh hiệu trong hợp đồng, trước thuế và hoa hồng.</p></details>'
}
function cupStats(c){
 const d=g.cups.all[c],map={},notes=new Map()
 for(let id of d.ids)map[id]={squad:seasonData(cupCountry(id)).all[id%100].squad.map(p=>({...p,goals:0,assists:0,apps:0,points:0,clean:0}))}
 d.rounds.forEach((games,r)=>games.forEach((m,j)=>{
  if(m.x==null)return
  let rnd=cupRng(c,1200+r*25+j)
  const plan=tacticalSeason()?cupDuel(c,r,m):null
  notes.set(m,[lineupStats(map[m.a],m.x,m.y,rnd,m.player,plan?.us),lineupStats(map[m.b],m.y,m.x,rnd,m.player,plan?.them)])
 }))
 return {notes,players:Object.values(map).flatMap(a=>a.squad)}
}
function euroRows(){
 return '<div class=legend71><span>1–8 &nbsp; Vòng 1/8</span><span>9–24 &nbsp; Play-off</span><span>25–36 &nbsp; Loại</span></div><table><tr><th>#<th>Đội<th>Tr<th>T<th>H<th>B<th>HS<th>Đ</tr>'+euroTable().map((t,i)=>`<tr class="${t.id===cupId()?'mine':''}"><td style="color:${i<8?'#61ffd0':i<24?'#ffd084':'#a2b3c7'}">${i+1}<td><button class=wLink onclick="clubView(${cupCountry(t.id)},${t.id%100})">${t.name}</button><td>${t.w+t.d+t.l}<td>${t.w}<td>${t.d}<td>${t.l}<td>${t.gd}<td><b>${t.pts}</b></tr>`).join('')+'</table>'
}
function cupRounds(c,r){
 const d=g.cups.all[c],games=d.rounds[r],min=c===9?1:0,max=d.rounds.length-1
 const stats=cupStats(c)
 let html='<div class=row>'+mini('‹','cupView('+c+',1,'+Math.max(min,r-1)+')')+'<select aria-label="Vòng cúp" onchange="cupView('+c+',1,+this.value)">'+d.rounds.map((a,i)=>a.length?'<option value="'+i+'" '+(r===i?'selected':'')+'>'+cupLabel(c,i)+' • '+date(cupDate(c,i))+'</option>':'').join('')+'</select>'+mini('›','cupView('+c+',1,'+Math.min(max,r+1)+')')+'</div>'
 html+=[...games].sort((a,b)=>+cupHas(b)-+cupHas(a)).map(m=>{
  const done=m.x!=null
  const row=`<div class=wMatch><span>${cupName(m.a)}</span><b>${done?m.x+' – '+m.y:'vs'}</b><span>${cupName(m.b)}</span></div>`
  return `<details class="${cupHas(m)?'mine':''}"><summary>${row}</summary>${m.first?'<p>Lượt đi • '+cupName(m.b)+' '+m.first[1]+' – '+m.first[0]+' '+cupName(m.a)+'</p>':''}
  ${done?'<p>'+cupLine(m)+'</p>'+(m.win?'<p class=mint>'+cupName(m.win)+(cupFinal(c,r)?' vô địch':' đi tiếp')+'</p>':'')+stats.notes.get(m).map((ev,h)=>ev.length?'<p><small>'+cupName(h?m.b:m.a)+'</small><br>'+ev.map(([p,a])=>'<button class=wLink onclick="dossier('+p.id+')">'+esc(p.name)+'</button>'+(a?' <small> • KT '+esc(a.name)+'</small>':'')).join('<br>')+'</p>':'').join('')+(m.player?'<small>Bạn • '+m.player.rating+'/10</small>':''):'<p>'+date(cupDate(c,r))+' • '+(cupFinal(c,r)?'Sân trung lập':'Chủ nhà '+cupName(m.a))+'</p>'}
  <div class=wMenu>${[m.a,m.b].map(id=>mini(shorts[cupCountry(id)][id%100]+' • Đội hình','clubView('+cupCountry(id)+','+id%100+')')).join('')}</div></details>`
 }).join('')
 if(c&&r===min&&d.bye.length)html+='<p><small>Miễn vòng này • '+d.bye.map(cupName).join(', ')+'</small></p>'
 return html
}
function cupTree(c){
 const d=g.cups.all[c],start=c?1:10,end=c?4:16
 let cols=''
 for(let r=start;r<=end;r+=c?1:2){
  let n=2**((end-r)/(c?1:2)),two=!c&&r<16,games=d.rounds[r]
  let rows=Array.from({length:n},(_,j)=>{
   let m=games?.[j],leg=two?d.rounds[r+1]?.[j]:null
   if(c===9&&r===1&&j>=6){
    const k=d.bye[j-6]
    return '<div><button class="'+(k===cupId()?'mytie71':'')+'" onclick="clubView(9,'+k%100+')"><span class=mint>'+cupName(k)+'</span><span>Miễn vòng 1/8</span></button></div>'
   }
   const score=m?.x==null?['','']:leg?.x!=null?cupAggregate(leg).reverse():[m.x,m.y]
   const final=leg||m
   const lines=[m?.a,m?.b].map((id,i)=>'<span class="'+(id&&final?.win===id?'mint':'')+'"><span>'+(id?cupName(id):'Chờ kết quả')+'</span><b>'+score[i]+(id&&final?.pk?' ('+final.pk[leg?1-i:i]+')':'')+'</b></span>').join('')
   return '<div><button '+(m?'onclick="cupView('+c+',1,'+(leg?r+1:r)+')"':'disabled')+' class="'+(m&&cupHas(m)?'mytie71':'')+'">'+lines+'</button></div>'
  }).join('')
  cols+='<section><b>'+cupLabel(c,r).split(' • ')[0]+'</b><div>'+rows+'</div></section>'
 }
 const prior=c===9?'':mini(c?'Xem vòng sơ loại':d.r<8?'Xem giai đoạn vòng bảng':'Xem play-off',c?'cupView('+c+',1,0)':d.r<8?'cupView(0,0)':'cupView(0,1,'+(d.rounds[9]?9:8)+')')
 return prior+'<p><small>Vuốt ngang để xem đường tới chung kết. Chạm vào cặp đấu để xem chi tiết. Số trong ngoặc là luân lưu.</small></p><div class=tree71>'+cols+'</div>'
}
function cupView(c,tab=-1,r=-1){
 const d=g.cups.all[c]
 if(tab<0)tab=c||d.r>=8?1:0
 if(r<0)r=Math.min(d.r,d.rounds.length-1)
 const menu=['BXH','Lịch đấu','Nhánh đấu','Ghi bàn','Kiến tạo'].map((s,i)=>c&&!i?'':`<button class="wMini ${tab===i?'selected':''}" onclick="cupView(${c},${i})">${s}</button>`).join('')
 let html='<div class=wMenu>'+cupBack()+(pro()?mini('Lịch của tôi','cupCalendar()'):'')+'</div>'+cupHero(c,d.champ?'NHÀ VÔ ĐỊCH':(cupLabel(c,d.r)+' • '+cupYear()).toUpperCase(),d.champ?cupName(d.champ):cupNames[c],d.champ?cupNames[c]:status71(c))+cupRules(c)+'<div class=wMenu>'+menu+'</div>'
 if(!tab)html+=euroRows()
 else if(tab===1)html+=cupRounds(c,r)
 else if(tab===2)html+=cupTree(c)
 else{
  const k=tab===3?'goals':'assists',list=leaderList(cupStats(c),k).filter(p=>p[k])
  html+=list.slice(0,30).map((p,i)=>playerRow(p,p[k],i+1)).join('')||'<p>Chưa có dữ liệu.</p>'
 }
 wModal(cupNames[c],html)
}
function cupSummary(){
 const log=g.cups.log,won=log.filter(x=>x.title).concat((g.cups.absentTitles||[]).map(c=>({c})))
 const line=won.map(x=>cupNames[x.c]).join(' • ')
 return choice((line?'Vô địch • '+line:'Thành tích đấu cúp'),log.length+' trận • '+log.reduce((a,x)=>a+x.hits,0)+' đóng góp • '+pounds(log.reduce((a,x)=>a+x.paid,0))+' tiền thưởng','cupHub()')
}
function cupVenue(x){return cupFinal(x.c,x.r)?'Sân trung lập':x.m.a===cupId()?'Sân nhà':'Sân khách'}
function cupBoard(mid,x){
 const other=cupOther(x.m),name=cupName(other)
 return '<div class=score>'+crest(L().team)+'<b>'+mid+'</b><div class=club>'+emblem(cupCountry(other),other%100)+name+'</div></div>'
}
function cupIntro(x){
 const {c,r,m}=x
 const reward=g.deal.cup*(c?1:3)
 return '<p class=tag>'+cupNames[c]+' • '+cupLabel(c,r)+'</p>'+cupBoard('VS',x)+(m.first?'<p class=box>Lượt đi • '+cupName(m.b)+' '+m.first[1]+' – '+m.first[0]+' '+cupName(m.a)+'</p>':'')+(cupFinal(c,r)?'<p class=mint>Thưởng vô địch • '+pounds(reward)+'</p>':'')
}
function qualify71(c,t){
 if(!quotas[c])return ''
 const list=finished()?leagueRows(seasonData(c,true)).map(z=>z.id):W().qualified?.[c]||teams[c].map((_,i)=>i)
 return list.indexOf(t)<quotas[c]?' • Champions League':''
}
function playerCups(p){
 if(!g.cups)return ''
 const rows=[p.c,0].filter(c=>g.cups.all[c].ids.includes(p.c*100+p.t)).map(c=>{
  const q=cupStats(c).players.find(q=>q.id===p.id)
  if(!q)return ''
  return '<button class="cal71" style="grid-template-columns:1fr auto" onclick="cupView('+c+')"><span>'+cupNames[c]+'<small>'+q.apps+' trận • '+(q.pos>=2?q.clean+' trận sạch lưới':q.goals+' bàn • '+q.assists+' kiến tạo')+'</small></span><b>'+(q.apps?(q.points/q.apps).toFixed(2):'—')+' ›</b></button>'
 })
 return rows.join('')
}
function matches71(){
 const l=L()
 if(!l)return []
 const weeks=winter112.weeks().concat(l.rounds.flatMap((m,i)=>m.missed?[]:[{day:l.opening+(i+1)*7,rating:m.rating,start:m.start,hits:m.hits,...(m.ast!=null?{ast:m.ast}:{}),...(m.gl?{gl:m.gl}:{})}]))
 if(g.cups?.season!==l.opening)return weeks
 return weeks.concat(g.cups.log).sort((a,b)=>a.day-b.day)
}
function validateCups(p){
 let q=p.world?.qualified
 if(q&&(!Array.isArray(q)||!compIds.every(c=>Array.isArray(q[c])&&q[c].length===teams[c].length&&new Set(q[c]).size===teams[c].length&&q[c].every(t=>Number.isInteger(t)&&teams[c][t]))))throw Error()
 if(!p.cups)return
 const extra=p.cups.absentTitles
 if(extra!=null&&(!Array.isArray(extra)||extra.length>2||new Set(extra).size!==extra.length||
    !extra.every(c=>[0,p.league.country].includes(c)&&p.cups.all[c].champ===p.league.country*100+p.league.team&&p.cups.log.some(m=>m.c===c)&&!p.cups.log.some(m=>m.c===c&&m.title))))throw Error()
 const {season,all,log}=p.cups
 if(!p.league||season!==p.league.opening||!Array.isArray(all)||all.length!==10||!Array.isArray(log)||log.length>22)throw Error()
 for(let [c,d] of all.entries()){
  const n=c?teams[c].length:36
  if(!Array.isArray(d.ids)||new Set(d.ids).size!==n||d.ids.length!==n||!d.ids.every(id=>Number.isInteger(id)&&teams[cupCountry(id)]?.[id%100]&&(c?cupCountry(id)===c:quotas[cupCountry(id)])))throw Error()
  if(!Number.isInteger(d.r)||d.r<0||d.r>(c?5:17)||!Array.isArray(d.rounds)||d.rounds.length!==(d.champ?d.r:Math.max(d.r+1,c?1:8)))throw Error()
  if(d.champ&&!d.ids.includes(d.champ)||c&&(!Array.isArray(d.bye)||!d.bye.every(id=>d.ids.includes(id)))||!c&&d.r>=8&&(!Array.isArray(d.order)||d.order.length!==36||!d.order.every(id=>d.ids.includes(id))))throw Error()
  for(let [r,ms] of d.rounds.entries()){
   if(!Array.isArray(ms)||ms.length>18)throw Error()
   for(let m of ms){
    if(!d.ids.includes(m.a)||!d.ids.includes(m.b)||m.a===m.b)throw Error()
    if((r<d.r||m.x!=null)&&![m.x,m.y].every(Number.isInteger))throw Error()
    for(let k of [m.pk,m.first])if(k&&(!Array.isArray(k)||k.length!==2||!k.every(Number.isInteger)))throw Error()
    if(m.player&&!Number.isFinite(m.player.rating))throw Error()
   }
  }
 }
 if(!log.every(x=>Number.isInteger(x.c)&&all[x.c]&&Number.isInteger(x.day)&&Number.isFinite(x.rating)&&Number.isFinite(x.paid)&&Number.isInteger(x.hits)))throw Error()
}
function cupTarget(){
 if(!pro()||g.retired||leagueDone()||L().live)return
 const upcoming=[]
 for(const c of [0,pro()]){
  const d=g.cups.all[c],x=cupUpcoming(c)
  if(x)upcoming.push(x)
  else if(c&&d.bye.includes(cupId())&&d.r===(c===9?1:0)){
   let r=d.r+1
   upcoming.push({c,r,day:cupDate(c,r)})
  }else if(!c&&(d.r===8||d.r===9)&&d.order.indexOf(cupId())>=0&&d.order.indexOf(cupId())<8)upcoming.push({c,r:10,day:cupDate(0,10)})
 }
 return upcoming.sort((a,b)=>a.day-b.day)[0]
}
function cupShortcut(){
 const x=cupTarget()
 if(!x)return ''
 const on=g.day===x.day
 return choice(on?(absence()?'Xem trận':'Ra sân ngay'):'Đến trận cúp kế tiếp →',date(x.day)+' • '+cupNames[x.c]+' • '+cupLabel(x.c,x.r)+(x.m?' • '+cupName(cupOther(x.m)):''),on?'fixture()':'cupSkip()')
}
function cupSkip(yes=false){
 const x=cupTarget()
 if(!x)return cupHub()
 const count=Math.max(0,Math.floor((x.day-L().opening)/7)-round())
 if(!yes)return modal('Đến trận cúp?',cupHero(x.c,cupLabel(x.c,x.r),cupNames[x.c],date(x.day)+' • '+(x.m?cupName(cupOther(x.m)):'Chờ bốc thăm'))+'<p>'+(count?'Máy sẽ mô phỏng '+count+' trận quốc gia, bỏ qua buổi tập và tiếp tục tính hạn quảng cáo, thu chi. ':'')+'Các trận tuyển xen giữa cũng được mô phỏng. Bạn sẽ nghỉ đến ngày thi đấu và tự quyết định cách chơi trận cúp.</p><button class=cta onclick="cupSkip(true)">Xác nhận →</button>')
 if(count)fast(count)
 if(nextNT()&&matchDay()<x.day){rest(matchDay()-g.day);kick(true)}
 if(nextCup()){rest(matchDay()-g.day);fixture()}else cupHub()
}

