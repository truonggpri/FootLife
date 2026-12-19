// V0.7.8 • Both play modes advance the same clock. Save only plain data in live.track.
const matchEngine=(()=>{
 const kinds={finish:'Dứt điểm',pass:'Chuyền bóng',dribble:'Rê bóng',duel:'Tranh chấp',save:'Cứu thua'}
 // Prompt, two approaches, action, pitch coordinates, chance quality (%).
 const cards=[
  [
   ['Bạn thoát xuống đối mặt thủ môn.','Đặt lòng góc xa','Bấm bóng qua đầu','finish',84,52,41],
   ['Bóng bổng đến cột xa.','Đánh đầu đập đất','Bay người đánh đầu','finish',91,34,24],
   ['Hậu vệ dâng cao, để lộ khe giữa hai người.','Chạy cắt mặt','Giả vờ lùi rồi bứt tốc','duel',74,70,32],
   ['Thủ môn đứng lệch khi đội nhà được đá phạt.','Sút qua hàng rào','Cứa lòng vào góc chết','finish',73,39,10],
   ['Bạn nhận bóng sát đường biên.','Ngoặt vào trong','Xâu kim hậu vệ','dribble',78,14,21],
   ['Bạn có khoảng trống từ 25 mét.','Sút xa căng sệt','Vô lê ngay nhịp đầu','finish',69,60,8],
   ['Đồng đội băng lên ở cánh phải.','Nhả bóng một chạm','Đánh gót xuyên tuyến','pass',66,76,16],
   ['Trọng tài chỉ tay vào chấm 11 m!','Sút chìm sát cột','Bấm bóng vào giữa','finish',88,50,76]
  ],[
   ['Tiền đạo vừa phá bẫy việt vị.','Chọc khe sệt','Rót bóng sau lưng hàng thủ','pass',65,41,38],
   ['Đối thủ áp sát ở vòng tròn giữa sân.','Đổi hướng','Xoay người qua hai cầu thủ','dribble',51,54,20],
   ['Đồng đội vẫy tay ở cột xa.','Tạt bóng sớm','Vẩy má ngoài','pass',76,87,27],
   ['Bạn điều tiết đợt phản công từ phần sân nhà.','Chuyền dọc biên','Phất chéo sân','pass',36,32,18],
   ['Đội nhà hưởng phạt góc.','Treo bóng cột gần','Tạt xoáy ra cột xa','pass',96,7,15],
   ['Hai cầu thủ cùng lao vào bóng bật ra.','Tì vai giành bóng','Cướp bóng rồi bứt tốc','duel',59,63,23],
   ['Tường phòng ngự vừa tách ra.','Bật tường nhanh','Giật gót loại trung vệ','pass',79,45,34],
   ['Đội nhà được đá phạt bên trái.','Treo bóng vào giữa','Căng ngang qua hàng rào','pass',71,19,17]
  ],[
   ['Tiền đạo bứt tốc sát biên.','Ép ra biên','Xoạc bóng đúng nhịp','duel',27,83,25],
   ['Quả tạt rơi ở cột xa.','Đánh đầu phá bóng','Bật cao khống chế','duel',10,32,36],
   ['Đối thủ phản công hai đánh một.','Lùi về bọc lót','Lao lên cắt đường chuyền','duel',32,51,42],
   ['Hai tiền đạo khóa đường lên bóng.','Chuyền cho hậu vệ biên','Chuyền xuyên tuyến','pass',22,66,24],
   ['Đối thủ ngoặt bóng vào trung lộ.','Che góc sút','Tắc bóng từ bên cạnh','duel',17,59,29],
   ['Thủ môn đã rời khung thành.','Lùi về chắn bóng','Đổ người phá ngay trên vạch','duel',5,46,65],
   ['Bạn bị ép sát đường biên.','Đổi chân thoát pressing','Xâu kim tiền đạo','dribble',38,12,22],
   ['Đối phương đá phạt nhanh.','Theo người ở cột gần','Băng ra cắt bóng','duel',12,70,32]
  ],[
   ['Đối thủ sút xa, bóng nảy trước mặt bạn.','Đẩy bóng ra biên','Bắt dính','save',5,55,16],
   ['Bóng từ quả phạt góc đang xoáy vào cầu môn.','Đấm bóng','Bật cao ôm gọn','duel',9,37,28],
   ['Tiền đạo thoát xuống đối mặt.','Khép góc sút','Lao ra cản phá','save',13,52,44],
   ['Bạn vừa ôm gọn bóng, cánh trái đang trống.','Ném bóng nhanh','Phát bóng dài phản công','pass',14,29,14],
   ['Cú sút phạt vòng qua hàng rào.','Bay người đẩy bóng','Bắt dính sát cột','save',4,61,25],
   ['Cú đánh đầu cận thành!','Cản bằng tay','Phản xạ bằng chân','save',4,42,39],
   ['Tiền đạo đuổi theo đường chuyền về.','Chuyền ngắn ra biên','Phất lên tuyến trên','pass',10,70,22],
   ['Đối thủ được hưởng phạt đền.','Chờ nhịp sút','Đoán hướng và bay sớm','save',3,50,76]
  ]
 ]
 const cap=(n,min,max)=>Math.max(min,Math.min(max,n))
 const clock=m=>m+'′'
 const side=()=>({pos:0,shots:0,target:0,xg:0,corners:0})
 function start(a,auto){
  const derby=!!a.plan&&town(cupCountry(a.plan.other),a.plan.other%100)===here()
  const pool=[0,1,2,3,4,5,6]
  if(g.pos===1||g.pos===2||roll(12))pool.push(7)
  const deck=a.times.map(()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0])
  a.track={auto,derby,deck,minute:0,teams:[side(),side()],plays:[],change:0,taunt:roll(derby?75:22)?1:-1}
  if(derby)a.events.push('Derby • Hai đội cùng thành phố, nhịp trận đấu tăng.')
  if(!a.start)a.events.push('Bạn bắt đầu trận đấu trên ghế dự bị.')
 }
 function shot(a,team,xg,goal,onTarget=false){
  const t=a.track.teams[team]
  t.shots++;t.xg+=xg
  if(goal||onTarget||roll(30))t.target++
  if(goal)a[team?'them':'us']++
  else if(roll(32))t.corners++
 }
 // Advance the play between decisions, never replaying a minute on reload.
 function advance(a,to){
  const s=a.track
  if(s.minute>=to)return
  const gap=pro()?matchAdvantage():0
  while(s.minute<to){
   const m=++s.minute
   if(m===60){
    adjustPlan(a,m)
    if(!a.start)a.events.push('60′ • Bạn được tung vào sân.')
   }
   if(m===70){
    s.change=a.us>a.them?-1:1
    a.events.push('70′ • HLV '+(s.change<0?'thêm một hậu vệ để giữ tỷ số.':'tung tiền đạo mới vào sân để tăng sức ép.'))
   }
   const p=a.plan,edge=gap+(p?.edge||0)
   const control=style=>style===1?6:style===3?-5:0
   const team=roll(cap(50+(a.sentOff?-10:0)+edge*.62+control(p?.us)-control(p?.them)+s.change*3,30,70))?0:1
   s.teams[team].pos++
   const tempo=tempoBias(p)+(p?.them===0?2:p?.them===3?-2:0)
   // Personal actions replace some of the background chances on the same side.
   const involved=m<=90&&(a.start||m>=60)&&team===(g.pos<2?0:1)
   if(!roll(21+tempo+(s.derby?4:0)+s.change*2-(involved?[12,9,9,12][g.pos]:0)))continue
   const penalty=roll(1),xg=penalty?76:pick([4,6,8,11,14,19])
   const goal=roll(xg)
   if(goal&&!penalty&&roll(6)){
    a.events.push(clock(m)+' • VAR hủy bàn của '+(team?'đối thủ':'đội nhà')+' do việt vị.')
    continue
   }
   shot(a,team,xg,goal)
   if(goal||penalty)a.events.push(clock(m)+' • '+(team?'Đối thủ':'Đồng đội')+(goal?' ghi bàn':' đá hỏng')+(penalty?' từ chấm 11 m':'')+' • '+a.us+' – '+a.them)
  }
 }
 function options(a){
  const s=a.track,id=s.deck[a.i],[prompt,easy,hard,kind,x,y,baseQuality]=cards[g.pos][id]
  const pk=id===7&&(g.pos===0||g.pos===3)
  const quality=pk?baseQuality:Math.round(baseQuality*[.85,1,1,.72][g.pos])
  const [base,risk]=odds(),tired=Math.max(0,a.i-2)*2
  const annoyed=a.i===s.taunt
  const skill=cap(base-tired-(annoyed?5:0),32,96)
  const rates=[skill,cap(skill+risk-base-3,18,90),Math.min(97,skill+7)]
  if(kind==='finish'||kind==='save'){
   const n=(kind==='save'?100-quality:quality)+Math.round((skill-76)*.45)
   rates[0]=cap(n,5,94);rates[1]=cap(n+(pk?-6:6),5,95)
  }
  const safe=pk?(g.pos===3?'Giữ vị trí giữa khung thành':'Sút chắc vào giữa'):kind==='save'?'Đẩy ra phạt góc':g.pos>=2?'Phá bóng ra biên':'Chuyền về giữ nhịp'
  if(pk||kind==='save')rates[2]=pk?Math.max(5,rates[0]-12):Math.min(95,rates[0]+7)
  return {prompt,easy,hard,kind,x,y,quality,pk,safe,rates,annoyed}
 }
 function grade(a,final=0){
  const points=a.track.plays.reduce((n,p)=>n+p.delta,0)
  return cap(+(6.1+points+final).toFixed(1),4,10)
 }
 function play(a,k){
  const s=a.track,minute=a.times[a.i]
  const {easy,hard,safe,rates,kind,quality,x,y,pk}=options(a)
  const simple=k===2&&!pk&&kind!=='save',type=simple?(g.pos>=2?'duel':'pass'):kind
  const ok=roll(rates[k]),label=[easy,hard,safe][k]
  let msg,hit=false,delta=ok?[.18,.38,.06][k]:[-.22,-.42,-.12][k]
  if(k===1)a.hard=(a.hard||0)+1
  if(type==='finish'){
   shot(a,0,quality,ok)
   hit=ok;msg=ok?'Vào! Bạn ghi bàn.':'Bỏ lỡ cơ hội.'
   delta=ok?(pk?.8:1.12):-(quality/100+(k===1?.15:0))
  }else if(type==='save'){
   const rival=s.teams[1],before=rival.corners
   shot(a,1,quality,!ok,true)
   if(ok&&k===2&&!pk)rival.corners=before+1
   hit=ok;msg=ok?'Cứu thua!':'Đối thủ ghi bàn.'
   delta=ok?.25+quality/100:-(100-quality)/100-(k===1?.15:0)
  }else if(ok){
   msg='Giữ bóng thành công.'
   if(!simple&&g.pos<2){
    const xg=Math.round(quality*(g.pos===1 ? .55 : .8))+(k===1?9:0),goal=roll(xg)
    shot(a,0,xg,goal)
    hit=goal&&g.pos===1&&type==='pass'
    msg=goal?(hit?'Kiến tạo thành bàn!':'Đồng đội ghi bàn!'):'Đồng đội dứt điểm không thành công.'
    if(goal)delta+=hit ? .8 : .45
   }else if(g.pos>=2&&type==='duel'){
    hit=!simple&&g.pos===2
    msg=simple?'Phá bóng giải nguy.':'Ngăn chặn đợt tấn công!'
    if(!simple)delta+=.2
   }
  }else{
   msg='Mất bóng.'
   if(g.pos>=2||k===1){
    const xg=g.pos>=2?quality:12,goal=roll(xg)
    shot(a,1,xg,goal)
    msg+=goal?' Đối thủ ghi bàn!':' Đối thủ sút hỏng.'
    if(goal)delta-=.4
   }
  }
  if(hit)a.hits++
  a.trust+=ok?[1,3,0][k]:[-1,-2,-1][k]
  s.plays.push({minute,x,y,type,ok,label,delta:+delta.toFixed(2),msg})
  a.events.push(clock(minute)+' • '+label+' • '+msg)
  a.i++
  if(minute>=46)g.h=16
  return msg
 }
 const autoChoice=a=>roll(a.us<a.them?48:22)?1:0
 function quick(a){
  while(a.i<a.times.length){
   advance(a,a.times[a.i])
   play(a,autoChoice(a))
  }
  advance(a,90)
 }
 function metrics(s){
  const [u,v]=s.teams,pct=Math.round(100*u.pos/(u.pos+v.pos||1))
  const rows=[['Kiểm soát bóng',pct+'%',(100-pct)+'%',pct],
   ['Cú sút',u.shots,v.shots],['Trúng đích',u.target,v.target],
   ['xG',(u.xg/100).toFixed(2),(v.xg/100).toFixed(2)],['Phạt góc',u.corners,v.corners]]
  return rows.map(([label,l,r,p])=>`<div class=row><b>${l}</b><small>${label}</small><b>${r}</b></div><div class=bar78><div style="width:${p??(+l + +r?100*l/(+l + +r):50)}%"></div></div>`).join('')
 }
 function buttons(o,mode){
  return (o.annoyed?'<small class=warm>Đối thủ khiêu khích • Giảm 5 điểm kỹ năng ở pha này.</small>':'')+
   [o.easy,o.hard,o.safe].map((label,k)=>choice(label,o.rates[k]+'% thành công · '+['HLV +1','HLV +3 · Phạt nặng hơn khi hỏng','HLV +0'][k],mode==='live'?'':'touchBall('+k+')')).join('')
 }
 function controls(a){
  advance(a,a.times[a.i]);save()
  const s=a.track,o=options(a),m=a.times[a.i]
  const last=s.plays.at(-1)
  const msgs=last?a.events.slice(a.events.findLastIndex(e=>e.startsWith(clock(last.minute)+' • '+last.label))+1):a.events
  modal(clock(m)+' • Pha '+(a.i+1)+'/'+a.times.length,
   board(a.us+' – '+a.them)+
   `<div class=row><small>${s.derby?'DERBY · ':''}${a.plan?systems[a.plan.us]:positions[g.pos]}</small><b class=mint>${grade(a).toFixed(1)} / 10</b></div>`+
   msgs.map(t=>'<div class=log>'+esc(t)+'</div>').join('')+
   broadcast.field()+'<h3>'+o.prompt+'</h3>'+buttons(o)+
   '<details><summary>Thống kê trực tiếp</summary>'+metrics(s)+'</details>')
  broadcast.clip(a,{setup:true,action:o,side:g.pos>=2?1:0})
 }
 function choose(a,k,auto){
  if(a.i>=a.times.length||![0,1,2].includes(k))return
  advance(a,a.times[a.i])
  if(auto)return play(a,k)
  const before=grade(a)
  const scene=broadcast.capture(a,()=>play(a,k))
  const p=a.track.plays.at(-1)
  render()
  modal(clock(p.minute)+' • '+p.label,board(a.us+' – '+a.them)+broadcast.field()+
   `<div class=hero78><small>ĐIỂM CÁ NHÂN</small><h2>${before.toFixed(1)} → ${grade(a).toFixed(1)}</h2>${esc(p.msg)}</div>
   <button class=cta onclick="fixture()">${a.i===a.times.length?'Kết thúc trận':'Pha tiếp theo'} →</button>`)
  broadcast.clip(a,{...scene,action:p,side:scene.shot?scene.side:+!p.ok})
 }
 // Other candidates are estimated by role, not season totals.
 function star(a,rating,us,them){
  const [u,v]=a.track.teams
  const candidates=[[g.name,rating]]
  function add(team,goals,conceded,saves,isUs){
   const scored=goals-(isUs&&g.pos===0?a.hits:0)
   if(scored>0)candidates.push(['Tiền đạo · '+team,6.6+.72*scored+(goals>conceded?.35:0)])
   if(!isUs||g.pos!==3)candidates.push(['Thủ môn · '+team,6+.24*saves+(conceded===0?.7:0)])
  }
  add(us,a.us,a.them,v.target-a.them,true)
  add(them,a.them,a.us,u.target-a.us,false)
  return candidates.map(([name,n])=>[name,Math.min(10,+n.toFixed(1))]).sort((x,y)=>y[1]-x[1])[0]
 }
 function finish(a,won,lost,competition,us,them,pk=null){
  if(!a.track)return a.grade??+(5+4*a.hits/a.i+(won?1:lost?0:.5)).toFixed(1)
  const s=a.track
  const result=won ? .4 : lost ? -.3 : 0
  const clean=g.pos>=2&&a.them===0 ? .5 : 0
  const adjustment=result+clean-(a.sentOff?1:0)
  const rating=a.grade??grade(a,adjustment)
  const reports=g.reports78??=[]
  reports.unshift({day:g.day,competition,us,them,score:[a.us,a.them],pk,rating,adjustment,star:star(a,rating,us,them),
   teams:s.teams,plays:s.plays,events:a.events,extra:!!a.extra,derby:s.derby})
  reports.length=Math.min(reports.length,5)
  return rating
 }
 function map(s){
  return `<svg class=pitch viewBox="0 0 300 150" role="img" aria-label="Vị trí các pha xử lý">
   <defs><radialGradient id="heat78"><stop stop-color="#ff7340"/><stop offset=".48" stop-color="#ffc445" stop-opacity=".75"/><stop offset="1" stop-color="#ffe373" stop-opacity="0"/></radialGradient></defs>
   <g fill="none" stroke="#fff8"><rect x="4" y="4" width="292" height="142"/><circle cx="150" cy="75" r="22"/><path d="M150 4V146M4 30H49V120H4M296 30H251V120H296M4 54H20V96H4M296 54H280V96H296"/></g>
   ${s.plays.map(p=>`<circle cx="${p.x*3}" cy="${p.y*1.5}" r="32" fill="url(#heat78)"/>`).join('')}
   ${s.plays.map(p=>`<circle cx="${p.x*3}" cy="${p.y*1.5}" r="3" fill="#fff"/>`).join('')}</svg>`
 }
 function link(){
  return g.reports78?.length?choice('Phân tích trận đấu','Thống kê, bản đồ nhiệt và điểm từng pha','matchEngine.report()'):''
 }
 function report(i=0){
  const r=g.reports78[i],failed=r.plays.filter(p=>!p.ok)
  const coach=failed.length?'Tập thêm '+kinds[failed[0].type].toLowerCase()+'. Xem lại pha ở phút '+failed[0].minute+'.':'Xử lý chắc chắn. Tiếp tục giữ nhịp ở trận tới.'
  const stats=Object.entries(kinds).map(([key,name])=>{
   const rows=r.plays.filter(p=>p.type===key),ok=rows.filter(p=>p.ok).length
   return rows.length?`<div class="row log">${name}<b>${ok}/${rows.length} · ${Math.round(100*ok/rows.length)}%</b></div>`:''
  }).join('')
  modal('Phân tích trận đấu',
   `<select aria-label="Trận gần đây" onchange="matchEngine.report(+this.value)">${g.reports78.map((m,j)=>`<option value="${j}" ${i===j?'selected':''}>${date(m.day)} · ${esc(m.them)} · ${m.score.join('–')}</option>`).join('')}</select>
   <div class=hero78><small>${esc(r.competition)}${r.derby?' · DERBY':''}${r.extra?' · 120 PHÚT':''}</small>
   <div class=score78><b>${esc(r.us)}</b><strong>${r.score.join(' – ')}</strong><b>${esc(r.them)}</b></div>
   ${r.pk?'<p class=mint>Luân lưu · '+r.pk.join(' – ')+'</p>':''}
   ${metrics(r)}<small>xG là tổng xác suất ghi bàn ước tính của các cú sút, không tính loạt luân lưu.</small></div>
   <p class=mint>★ Xuất sắc nhất trận · ${esc(r.star[0])} · ${r.star[1]}/10</p>
   <div class=row><h3>Điểm cá nhân</h3><b class=mint>${r.rating.toFixed(1)}/10</b></div>
   <small>HLV · ${coach}</small><p class=tag>CÁC PHA BẠN XỬ LÝ</p>${stats}
   <h3>Bản đồ nhiệt</h3>${map(r)}<small>Vị trí các pha bạn xử lý · Tấn công →</small>
   <h3>Điểm từng pha</h3>${r.plays.map(p=>`<div class=log><div class=row><b>${clock(p.minute)} · ${esc(p.label)}</b><b class="${p.delta>=0?'mint':'warm'}">${change(p.delta)}</b></div>${esc(p.msg)}</div>`).join('')}
   <div class="row log">Điều chỉnh cuối trận<b>${change(r.adjustment)}</b></div>
   <small>Điểm khởi đầu 6,1. Kết quả trận đấu, giữ sạch lưới và thẻ đỏ ảnh hưởng đến điểm cuối. Điểm được làm tròn và giới hạn từ 4 đến 10.</small>
   <details><summary>Diễn biến trận đấu</summary>${r.events.map(t=>'<div class=log>'+esc(t)+'</div>').join('')}</details>
   ${choice('Phản ứng sau trận','Báo chí và người hâm mộ gần đây','hub(1)')}`)
 }
 function validate(p){
  const num=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max
  const str=t=>typeof t==='string'&&t.length<=400
  const list=(x,n)=>Array.isArray(x)&&x.length<=n
  const score=x=>Number.isFinite(x)&&x>=0&&x<=10
  function check(s){
   if(!list(s.teams,2)||s.teams.length!==2||!list(s.plays,6)||typeof s.derby!=='boolean')throw Error()
   for(const t of s.teams)if(!num(t.pos,120)||!num(t.shots,150)||!num(t.target,t.shots)||!num(t.xg,t.shots*100)||!num(t.corners,t.shots))throw Error()
   for(const z of s.plays)if(!num(z.x,100)||!num(z.y,100)||!num(z.minute,90)||!Object.hasOwn(kinds,z.type)||!str(z.label)||!str(z.msg)||typeof z.ok!=='boolean'||!Number.isFinite(z.delta)||Math.abs(z.delta)>2)throw Error()
  }
  const a=p.league?.live,s=a?.track
  if(a?.live79!=null){
   if(!s||!Array.isArray(a.times)||typeof a.start!=='boolean'||!num(a.i,a.times.length)||
      (a.extra&&a.i!==a.times.length)||![1,2,4].includes(a.live79.speed)||typeof a.live79.auto!=='boolean'||
      s.minute<(a.times[a.i-1]??0)||s.minute>(a.times[a.i]??120))throw Error()
  }
  if(s){
   check(s)
   const times=schedule(a.start)
   if(!list(a.events,150)||!a.events.every(str)||![a.us,a.them].every((n,j)=>num(n,s.teams[j].target))||
      !num(s.minute,a.extra?120:90)||!list(s.deck,6)||s.deck.length!==times.length||!s.deck.every(n=>num(n,7))||s.plays.length!==a.i||!list(a.times,6)||a.times.length!==times.length||!a.times.every((n,j)=>n===times[j])||![-1,0,1].includes(s.change)||![-1,1].includes(s.taunt)||typeof s.auto!=='boolean')throw Error()
  }
  if(p.reports78===undefined)return
  if(!list(p.reports78,5))throw Error()
  for(const r of p.reports78){
   check(r)
   if(r.pk!=null&&(!list(r.pk,2)||r.pk.length!==2||!r.pk.every(n=>num(n,40))||r.pk[0]===r.pk[1]))throw Error()
   if(!Number.isFinite(r.adjustment)||Math.abs(r.adjustment)>2||!num(r.day,p.day)||![r.competition,r.us,r.them].every(str)||!score(r.rating)||!list(r.star,2)||!str(r.star[0])||!score(r.star[1])||!list(r.score,2)||r.score.length!==2||!r.score.every((n,j)=>num(n,r.teams[j].target))||!list(r.events,150)||!r.events.every(str))throw Error()
  }
 }
 const schedule=start=>start?[9,26,43,61,76,89]:[63,77,89]
 function goal(a,team){
  if(a.track)shot(a,team,25,true)
  else a[team?'them':'us']++
 }
 return {start,schedule,advance,goal,controls,choose,quick,finish,link,report,validate,autoChoice,options,buttons,metrics,grade}
})()

