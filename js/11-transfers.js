// V0.7.3 • Mã cầu thủ là mã gốc, không phụ thuộc vị trí đăng ký hiện tại.
// Mỗi khóa học viện dùng một khoảng ID riêng. ID 0 vẫn dành cho người chơi.
const allClubs=compIds.flatMap(c=>teams[c].map((_,t)=>c*100+t))
const rosterSlots=allClubs.flatMap(team=>Array.from({length:24},(_,k)=>team*100+k))
const slotClub=slot=>Math.floor(slot%100000/100)
const cohort=id=>Math.floor(id/100000)
const transferData=()=>W().transfers
const maxMoves=300 // V0.20.4: AI mua tối đa ba lượt, giữ bản lưu 20 mùa dưới giới hạn tệp.
function annualFunds(team){
 const c=cupCountry(team)
 return Math.round((4+Math.pow(1.16,38+prestige196.score(team)/1.9-64))*payScale[c]*1e6)
}
function ensureTransfers(){
 W().transfers??={start:yearNo(),slots:{},funds:{},windows:[]}
}
function identity(id,year){
 const origin=slotClub(id),c=cupCountry(origin),t=origin%100,k=id%100
 return originalPlayer(c,t,k,year,cohort(id))
}
function playerInfo(c,t,k,year=yearNo()){
 const slot=c*10000+t*100+k
 const p=identity(transferData().slots[slot]??slot,year)
 p.c=c;p.t=t;p.k=k
 p.salary=aiSalary(p.o,c)
 return p
}
// V0.14.0: cầu thủ AI từ 88 OVR cũng nhận phụ phí ngôi sao.
const aiSalary=(o,c)=>Math.max(100,Math.round(10*(o-35)**2/19*payScale[c]*(o>=88?1+(o-87)*.25:1))*100)
// V0.20.4: hạn mức "Có thể chi thêm" của tài chính CLB (finance204).
const fundsFor=team=>W()?.transfers?finance204.avail(team):annualFunds(team)
function retirementAge(p){
 const rng=seeded(W().seed+Math.imul(p.id,2654435761))
 return (p.pos===3?37:35)+Math.floor(rng()*3)
}
function teamNeeds(squad){
 // Ưu tiên tuyến yếu và những vị trí sắp cần người thay thế.
 const lines=codes.map((_,pos)=>{
  const players=squad.slice(0,11).filter(p=>p.pos===pos)
  const rating=p=>p.o-Math.max(0,p.age-30)*1.5
  return {pos,quality:mean(players.map(rating)),weak:players.sort((a,b)=>rating(a)-rating(b))[0]}
 })
 return lines.sort((a,b)=>a.quality-b.quality)
}
function planTransfers(year,signing=null){
 const rng=seeded(W().seed+year*17239),funds={},rosters={},moves=[],retired=[],used=new Set()
 const pools=codes.map(()=>[]),sales={},cash={},later=[],owe={}
 // V0.20.4: dòng tiền của kỳ hè [S thu, P trả]; hạn mức tính lại sau từng thương vụ.
 const room=team=>{const [S,P]=cash[team]||[0,0];return finance204.avail(team,S,P)}
 // V0.20.7: phí lớn trả góp; kỳ này chỉ ghi phần trả ngay, phần còn lại chuyển cho finance204.close.
 const pay=(from,to,fee)=>{
  if(!fee)return
  const [n,a,b]=finance204.split(fee,to)
  ;(cash[from]??=[0,0])[0]+=n;(cash[to]??=[0,0])[1]+=n
  if(a){later.push([from,to,a,b]);owe[to]=(owe[to]||0)+a+b}
  funds[from]=room(from);funds[to]=room(to)
 }
 const fits=(team,fee)=>{const [S,P]=cash[team]||[0,0];return finance204.fits(team,fee,S,P,owe[team]||0)}
 const reach=team=>{const [S,P]=cash[team]||[0,0];return finance204.reach(team,S,P,owe[team]||0)}
 for(const team of allClubs){
  funds[team]=room(team)
  const squad=rosters[team]=[]
  for(let k=0;k<24;k++){
   let p=playerInfo(cupCountry(team),team%100,k,year)
   if(p.age>=retirementAge(p)){
    const id=year*100000+team*100+k
    retired.push([p.id,id])
    p=identity(id,year)
   }
   squad.push(p)
   if(p.age>=19&&p.age<=32)pools[p.pos].push(p)
  }
 }
 if(signing&&pro()){
  // V0.11.3: khi đang mượn, cầu thủ thuộc CLB chủ quản (trừ khi trở về).
  const owner=loan113.owner(),to=signing.country*100+signing.id,ret=!!g.deal.parent&&to===owner,from=ret?cupId():owner
  if(from!==to){
   const fee=Math.min(reach(to),Math.max(0,Math.round(signing.fee||0)))
   pay(from,to,fee)
   const kind=signing.parent?'loan':ret?'return':fee?'transfer':'free'
   moves.push([0,null,from,to,fee,kind])
  }
 }
 const order=allClubs.map(team=>[team,rng()]).sort((a,b)=>a[1]-b[1])
 // V0.20.4: tối đa ba lượt, mỗi CLB mua nhiều nhất một người mỗi lượt và tính lại tuyến yếu sau mỗi lần mua.
 let active=order.map(([team])=>team)
 for(let turn=0;turn<3&&active.length;turn++){
  const next=[]
  for(const buyer of active){
   if(moves.length>=maxMoves)break
   if(buy(buyer))next.push(buyer)
  }
  active=next
 }
 function buy(buyer){
  const squad=rosters[buyer]
  for(const {weak} of teamNeeds(squad)){
   if(!weak||used.has(weak.id)||weak.age<19)continue
   let best=null,score=-Infinity,fee=0
   const budget=funds[buyer]
   for(const p of pools[weak.pos]){
    const seller=p.c*100+p.t
    const broke=finance204.debt(seller)>0
    if(sales[seller]>=(broke?4:3)||seller===buyer||used.has(p.id)||p.o<=weak.o||p.o-weak.o>10)continue
    const cost=Math.max(50000,p.worth-weak.worth,Math.round(p.worth*.2))
    if(!fits(buyer,cost))continue
    // Chỉ bán trụ cột khi có người thay thế phù hợp hoặc phí đủ cao (4% doanh thu bên bán). CLB đang nợ thì bán.
    if(!broke&&p.k<11&&weak.o+4<p.o&&cost<finance204.R(seller)*.04)continue
    const drop=prestige196.score(seller)-prestige196.score(buyer)
    if(p.o>=82&&drop>15&&budget<3*cost)continue
    const merit=p.o-.05*drop+.24*(p.pot-p.o)-.3*Math.max(0,p.age-27)-4*cost/Math.max(budget,1)+rng()*3
    if(merit>score){best=p;score=merit;fee=cost}
   }
   if(!best)continue
   const seller=best.c*100+best.t
   pay(seller,buyer,fee)
   sales[seller]=(sales[seller]||0)+1
   moves.push([best.id,weak.id,seller,buyer,fee])
   used.add(best.id);used.add(weak.id)
   rosters[seller][best.k]=weak;squad[weak.k]=best
   // Hai cầu thủ đã đổi chỗ: cập nhật vị trí trong đội mới.
   const k=best.k;best.k=weak.k;weak.k=k
   best.c=cupCountry(buyer);best.t=buyer%100;weak.c=cupCountry(seller);weak.t=seller%100
   return true
  }
  return false
 }
 return {year,rosters,funds,moves,retired,cash,later}
}
function closeWindow(year,signing){
 const data=transferData()
 if(data.windows.at(-1)?.year>=year)return
 const {rosters,moves,retired,cash,later}=planTransfers(year,signing)
 const slots={}
 for(const team of allClubs){
  const squad=rosters[team]
  // Xếp lại đội hình chính theo OVR, giữ sơ đồ chiến thuật.
  for(let pos=0;pos<codes.length;pos++){
   const line=squad.filter(p=>p.pos===pos).sort((a,b)=>b.o-a.o||a.id-b.id)
   for(let k=0;k<24;k++)if(squad[k].pos===pos){
    const id=line.shift().id,slot=team*100+k
    if(id!==slot)slots[slot]=id
   }
  }
  }
 data.slots=slots
 data.windows.push({year,moves,retired})
 finance204.close(year,cash,signing&&pro()?signing.country*100+signing.id:pro()?cupId():-1,later)
 for(const [id,other,from,to] of moves){
  if(W().favs.includes(id))article('Đang theo dõi',transferName(id)+' đến '+cupName(to),'Chia tay '+cupName(from)+' trong kỳ hè '+(2027+year)+'.')
  if(W().favs.includes(other))article('Đang theo dõi',transferName(other)+' đến '+cupName(from),'Rời '+cupName(to)+' theo chiều ngược lại.')
 }
 const gone=new Set(retired.map(pair=>pair[0]))
 for(const id of W().favs)if(gone.has(id))article('Giải nghệ',transferName(id)+' treo giày','Cầu thủ bạn theo dõi đã khép lại sự nghiệp vào hè '+(2027+year)+'.')
 W().favs=W().favs.filter(id=>!gone.has(id))
}
function marketNews(){
 const w=transferData().windows.at(-1)
 if(!w)return
 const top=[...w.moves].sort((a,b)=>b[4]-a[4])[0]
 if(top)article('Chuyển nhượng',cupName(top[3])+' chi '+pounds(top[4])+' cho '+transferName(top[0]),cupName(top[2])+' hoàn tất thương vụ. '+w.moves.length+' giao dịch trong kỳ, '+w.retired.length+' cầu thủ trẻ được đôn lên.')
}
const transferName=id=>id?identity(id,yearNo()).name:g.name
const dealKinds={winter:'Kỳ chuyển nhượng mùa đông',wloan:'Cho mượn ở kỳ đông',recall:'Gọi về ở kỳ đông',loan:'Cho mượn',return:'Trở về CLB chủ quản',transfer:'Chuyển nhượng',free:'Chuyển nhượng tự do'}
function transferRow([id,other,from,to,fee,kind],year){
 const active=findPlayer(id)
 const label=esc(transferName(id))
 const swap=other==null?'<small>'+dealKinds[kind]+'</small>':'<small>Chiều ngược lại • '+esc(transferName(other))+'</small>'
 const line='<div class=row><b>'+label+'</b><b class=mint>'+pounds(fee)+'</b></div><small>'+ (2027+year)+' • '+cupName(from)+' → '+cupName(to)+'</small>'+swap
 return active?'<button class="choice deal73" onclick="dossier('+id+')">'+line+'</button>':'<div class="log deal73">'+line+'<small>Đã giải nghệ</small></div>'
}
function moveHistory(id){
 const list=transferData().windows.flatMap(w=>w.moves.filter(m=>m[0]===id||m[1]===id).map(m=>transferRow(m,w.year))).concat(id===0?winter112.rows():[])
 return list.length?'<details><summary>Lịch sử chuyển nhượng • '+list.length+'</summary>'+list.reverse().join('')+'</details>':''
}
function marketHub(tab=0,page=0,team=0){
 const data=transferData(),last=data.windows.at(-1)
 const labels=['Tin đồn','Lịch sử','Kỷ lục','Học viện']
 const heading=team?cupName(team):'Chuyển nhượng'
 let body='<div class=wMenu>'+pathHome()+(team?mini('Đội hình','clubView('+cupCountry(team)+','+team%100+')'):'')+'</div>'
 if(team){
  const squad=seasonData(cupCountry(team)).all[team%100].squad
  body+='<div class=wHero><span class=tag>CÓ THỂ CHI THÊM</span><h2>'+pounds(fundsFor(team))+'</h2><small>Ưu tiên • '+positions[teamNeeds(squad)[0].pos]+' • '+finance204.label(team)+'</small></div>'+choice('Ngân sách chi tiết','Doanh thu, vốn đầu kỳ, giới hạn chi','finance204.show('+team+')')
 }else body+='<div class=wHero><span class=tag>THỊ TRƯỜNG • '+yr()+'</span><h2>'+(last?last.moves.length+' thương vụ':'Kỳ hè '+(yr()+1))+'</h2><small>'+(last?last.retired.length+' cầu thủ giải nghệ • '+last.retired.length+' tân binh học viện':'164 CLB • 9 giải đấu')+'</small></div>'
 body+='<div class=wMenu>'+labels.map((s,i)=>'<button class="wMini '+(i===tab?'selected':'')+'" onclick="marketHub('+i+',0,'+team+')">'+s+'</button>').join('')+'</div>'
 let rows=[],draw
 if(tab===3){
  rows=compIds.flatMap(c=>seasonData(c).players).filter(p=>p.id&&p.age<=21&&(!team||p.c*100+p.t===team)).sort((a,b)=>b.pot-a.pot||b.o-a.o)
  if(last){
   const intake=last.retired.filter(([,id])=>!team||slotClub(id)===team)
   body+='<details><summary>Khóa '+yr()+' • '+intake.length+' tân binh thay cầu thủ giải nghệ</summary>'+intake.map(([old,id])=>choice(esc(transferName(id)),cupName(slotClub(id))+' • Thay '+esc(transferName(old))+' giải nghệ','dossier('+id+')')).join('')+'</details>'
  }
  body+='<p>U21 • OVR hiện tại → Tiềm năng</p>'
  draw=p=>playerRow(p,p.o+' → '+p.pot)
 }else{
  if(tab===0){
   if(!g.retired)rows=(universe.forecast??=planTransfers(yearNo()+1).moves).map(m=>[m,yearNo()+1])
   body+='<p>Dự kiến cho mùa tới. CLB trả phí và đổi một cầu thủ cùng vị trí, tối đa ba lượt nếu còn ngân sách. Danh sách có thể thay đổi khi cập nhật danh tiếng cuối mùa hoặc khi bạn ký hợp đồng.</p>'
  }else rows=data.windows.slice().reverse().flatMap(w=>w.moves.map(m=>[m,w.year]))
  if(team)rows=rows.filter(([m])=>m[2]===team||m[3]===team)
  if(tab!==1)rows.sort((a,b)=>b[0][4]-a[0][4])
  draw=([m,y])=>transferRow(m,y)
 }
 const start=page*15
 body+='<div class=row>'+(page?mini('‹ Trước','marketHub('+tab+','+(page-1)+','+team+')'):'')+'<small>'+rows.length+' kết quả • '+(page+1)+' / '+Math.max(1,Math.ceil(rows.length/15))+'</small>'+(start+15<rows.length?mini('Sau ›','marketHub('+tab+','+(page+1)+','+team+')'):'')+'</div>'
 body+=rows.slice(start,start+15).map(draw).join('')||'<p>Chưa có dữ liệu cho mục này.</p>'
 wModal(heading,body)
}
function transferRequest(country){
 const l=L()
 if(!pro()||g.retired||g.deal.parent||g.age>=39||l.request)return
 if(!compIds.includes(country)){
  return modal('Yêu cầu chuyển nhượng','<p>Chọn giải muốn đến. Đại diện sẽ tìm thêm một CLB cần '+positions[g.pos].toLowerCase()+' trong kỳ hè. Bạn vẫn có thể ở lại. Chỉ gửi một yêu cầu mỗi mùa.</p>'+compIds.map(c=>choice(leagues[c],'Tìm đội phù hợp','transferRequest('+c+')')).join(''))
 }
 l.request=country
 if(l.offers)addRequestedOffer(l.offers)
 article('Tin chuyển nhượng',g.name+' muốn tìm thử thách tại '+leagues[country],homeClub()+' đã nhận yêu cầu. Đại diện đang tìm bến đỗ phù hợp.')
 note('Đã gửi yêu cầu • '+leagues[country]);save();market()
}
function addRequestedOffer(offers){
 const c=L().request
 if(!c||offers.some(d=>d.requested))return
 const candidates=seasonData(c).all.filter(team=>!(c===pro()&&team.id===L().team)&&!offers.some(d=>d.country===c&&d.id===team.id))
 const score=t=>teamNeeds(t.squad).findIndex(n=>n.pos===g.pos)*5+Math.abs(t.power-ovr())
 const target=candidates.sort((a,b)=>score(a)-score(b))[0]
 if(!target)return
 const fee=g.deal.years>1?Math.min(fundsFor(c*100+target.id),Math.round(value()*.85)):0
 offers.push({...contract(c,target.id,3,ovr()>=target.power?0:1),fee,requested:true,kind:'Theo yêu cầu'})
}
function requestAction(){
 if(!pro()||g.retired||g.deal.parent||g.age>=39)return ''
 return L().request?'<p class=mint>Đã yêu cầu chuyển tới '+leagues[L().request]+'</p>':choice('Yêu cầu chuyển nhượng','Chọn giải muốn đến • Một lần mỗi mùa','transferRequest()')
}
function validateTransfers(p){
 if(p.league?.request!=null&&!compIds.includes(p.league.request))throw Error()
 const data=p.world?.transfers
 if(data==null)return
 const year=Math.floor((p.league?.opening||0)/364),slots=new Set(rosterSlots)
 const valid=id=>Number.isSafeInteger(id)&&id>0&&cohort(id)<=year&&slots.has(id%100000)
 const amount=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e10
 if(!Number.isInteger(data.start)||data.start<0||year>40||!Array.isArray(data.windows)||data.windows.length!==year-data.start)throw Error()
 if(!data.slots||!data.funds||Array.isArray(data.slots)||Array.isArray(data.funds))throw Error()
 const active=new Map(rosterSlots.map(slot=>[slot,slotClub(slot)]))
 for(const [j,w] of data.windows.entries()){
  if(w.year!==data.start+j+1||!Array.isArray(w.moves)||w.moves.length>maxMoves+1||!Array.isArray(w.retired)||w.retired.length>slots.size)throw Error()
  for(const pair of w.retired){
   const [old,id]=pair
   if(!Array.isArray(pair)||pair.length!==2||cohort(old)>=w.year||!valid(id)||active.get(old)!==slotClub(id)||!active.delete(old)||cohort(id)!==w.year||active.has(id))throw Error()
   active.set(id,slotClub(id))
  }
  const used=new Set()
  for(const m of w.moves){
   const [id,other,from,to,fee,kind]=m
   if(!Array.isArray(m)||m.length!==(id===0?6:5)||!allClubs.includes(from)||!allClubs.includes(to)||from===to||!amount(fee))throw Error()
   if(id===0&&(!Object.hasOwn(dealKinds,kind)||typeof kind!=='string'||kind!=='loan'&&(kind==='transfer')!==(fee>0)))throw Error()
   if(id===0?other!==null:active.get(id)!==from||active.get(other)!==to||id===other)throw Error()
   if(id!==0){active.set(id,to);active.set(other,from)}
   if(used.has(id)||used.has(other))throw Error()
   used.add(id);used.add(other)
  }
 }
 for(const [key,n] of Object.entries(data.funds))if(!allClubs.includes(+key)||!amount(n))throw Error()
 for(const key of Object.keys(data.slots))if(!slots.has(+key)||!valid(data.slots[key]))throw Error()
 for(const slot of slots){
  const id=data.slots[slot]??slot
  if(active.get(id)!==slotClub(slot)||!active.delete(id)||formation(slotClub(slot)%100)[slot%100]!==formation(slotClub(id)%100)[id%100])throw Error()
 }
}

