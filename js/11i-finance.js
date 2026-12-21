// V0.20.4 • Tài chính CLB và ngân sách chuyển nhượng cho cả 164 CLB.
// Một chu kỳ = kỳ đông + kỳ hè ngay sau đó, mã chu kỳ = yearNo()+1 (giống cách ghi kỳ đông).
// W().finance204 = {y: chu kỳ hiện tại,
//   t: {id: [bản quyền, ngày thi đấu, tài trợ, hàng lưu niệm, thưởng, O, q%, C, S, P]} (£, số nguyên),
//   b: {id: [L lịch sử, F fan toàn cầu, B thương hiệu, d nhu cầu mỗi trận]},
//   k: {id: [cúp châu Âu, VĐQG, cúp quốc nội]} danh hiệu giành trong game (chỉ đội có danh hiệu),
//   h: {id: [[chu kỳ, P, S], ...]} tối đa 5 chu kỳ đã chốt, mới nhất ở cuối,
//   d: {id: [[chu kỳ, thu, trả], ...]} V0.20.7: khoản trả góp đến hạn ở các chu kỳ sau (tạo khi cần),
//   o: {id: [O, q%, từ chu kỳ, loại]} V0.20.7: chủ sở hữu đã đổi (loại 0 bơm tiền, 1 rút vốn, 2 giải cứu khi nợ)}
// C (t[id][7]) âm là nợ chuyển từ kỳ trước.
// fundsFor(team) đọc "Có thể chi thêm" từ đây. Mỗi thương vụ cộng P của bên mua và S của bên bán đúng một lần.
const finance204=(()=>{
 const D=finance204data,M=1e6,keep=5,X=D.plan207
 const sources=['Bản quyền','Ngày thi đấu','Tài trợ','Hàng lưu niệm','Thưởng']
 const caps={left:'Tiền còn lại',year:'Dư địa năm',three:'Dư địa ba chu kỳ'}
 const tenth=n=>Math.round(n*10)/10
 const within=(n,a,b)=>Math.max(a,Math.min(b,n))
 // Hồ sơ tĩnh: suy từ clubBase trong giải rồi ghi đè bằng dữ liệu CLB lớn.
 function profile(id){
  const c=cupCountry(id),t=id%100,m=D.markets[c],list=teams[c].map((_,i)=>clubBase(c,i))
  const lo=Math.min(...list),hi=Math.max(...list),s=hi>lo?(clubBase(c,t)-lo)/(hi-lo):1
  const mix=([a,b],e)=>a+(b-a)*s**e
  const o=D.clubs[teams[c][t]]||{}
  const cap=o.cap??Math.round(mix(m.cap,1.3)/100)*100
  return {c,s,m,cap,d:o.d??Math.round(cap*(.8+.25*s)/100)*100,gate:o.gate??m.gate,k:o.k??mix(m.k,2),
   L:o.L??Math.round(mix(m.L,1.5)),F:o.F??Math.round(mix(m.F,1.5)),o:Math.round((o.o??m.own*s**3)*M),q:o.q??30}
 }
 const brand=(L,F,P)=>tenth(.4*L+.4*F+.2*P)
 // Giai đoạn xa nhất ở cúp châu Âu: -1 không dự, 0 dự, 1 vào 1/8, 2 tứ kết, 3 bán kết, 4 chung kết, 5 vô địch.
 function stage(id){
  const e=g.cups?.all?.[0]
  if(!e?.ids?.includes(id))return -1
  if(e.champ===id)return 5
  const reached=r=>e.rounds[r]?.some(m=>cupHas(m,id))
  return reached(16)?4:reached(14)?3:reached(12)?2:reached(10)?1:0
 }
 // Doanh thu một mùa: hạng i (0 = nhất), n đội, giai đoạn châu Âu e, vô địch cúp quốc nội.
 function revenue(id,i,n,e,cup,[,F,B,d]){
  const p=profile(id),m=p.m,share=n>1?(n-1-i)/(n-1):1
  const euro=m.euro&&e>=0?D.euro.slice(0,e+1).reduce((a,b)=>a+b,0):0
  return [
   Math.round((m.tv[0]+m.tv[1]*share)*M),
   Math.round(Math.min(d,p.cap)*p.gate*(n-1)),
   Math.round(m.spon*p.k*(.5+B/200)*M),
   Math.round(m.merch*p.k*F/100*M),
   Math.round((m.prize*share**2+euro+(cup?m.cup:0))*M)
  ]
 }
 function leagueOrder(c){
  try{return leagueRows(seasonData(c,true)).map(r=>c*100+r.id)}catch{return null}
 }
 const estimate=c=>prestige196.order(c)
 function init(){
  const old=transferData()?.funds||{},y=yearNo()+1,s={y,t:{},b:{},k:{},h:{}}
  // Khoản bên bán đã được cộng ở kỳ đông của bản cũ: tách khỏi số dư cũ để dựng lại S và P.
  const winter=(transferData()?.winter||[]).filter(w=>w[0]===y)
  const credit={}
  for(const [,from,,fee] of winter)credit[from]=(credit[from]||0)+fee
  for(const c of compIds){
   const order=estimate(c),n=order.length
   order.forEach((id,i)=>{
    const p=profile(id),P=prestige196.score(id),b=s.b[id]=[p.L,p.F,brand(p.L,p.F,P),p.d]
    const r=revenue(id,i,n,g.cups?.all?.[0]?.ids?.includes(id)?0:-1,false,b),R=r.reduce((a,b)=>a+b,0)
    const carry=Math.min(Math.max(0,Math.round((old[id]||0)-(credit[id]||0))),Math.floor(.1*R))
    s.t[id]=[...r,p.o,p.q,carry,0,0]
   })
  }
  for(const [,from,to,fee] of winter){s.t[from][8]+=fee;s.t[to][9]+=fee}
  if(transferData())transferData().funds={}
  return s
 }
 const state=()=>W().finance204??=init()
 const R=id=>state().t[id].slice(0,5).reduce((a,b)=>a+b,0)
 // ---------- V0.20.7: trả góp ----------
 const owedList=id=>state().d?.[id]||[]
 const owed=id=>owedList(id).reduce((a,e)=>a+e[2],0)
 const owing=id=>owedList(id).reduce((a,e)=>a+e[1],0)
 // [trả ngay, kỳ sau, kỳ sau nữa]
 function split(fee,buyer){
  const r=state().t[buyer]?R(buyer):0
  if(fee<X.min*M||fee<X.share*r)return [fee,0,0]
  const a=Math.floor(fee*(1-X.now)/2)
  return [fee-2*a,a,a]
 }
 // Đủ sức mua: phần trả ngay nằm trong hạn mức, tổng nợ trả góp không vượt trần. extra: nợ đã cam kết thêm khi dự báo.
 function fits(id,fee,S=0,P=0,extra=0){
  const [n,a,b]=split(fee,id)
  return n<=avail(id,S,P)&&(!a||owed(id)+extra+a+b<=X.owe*R(id))
 }
 // Phí lớn nhất có thể trả (kể cả trả góp).
 function reach(id,S=0,P=0,extra=0){
  const a=avail(id,S,P),room=X.owe*R(id)-owed(id)-extra
  const f=Math.floor(Math.min(a/X.now,room/(1-X.now)))
  return f>a&&fits(id,f,S,P,extra)?f:a
 }
 function schedule(from,to,a,b,y){
  const d=state().d??={},t=state().t
  if(!t[from]||!t[to])return
  const add=(id,c,recv,pay)=>{
   const l=d[id]??=[]
   let e=l.find(x=>x[0]===c)
   if(!e){e=[c,0,0];l.push(e);l.sort((x,z)=>x[0]-z[0])}
   e[1]+=recv;e[2]+=pay
  }
  ;[a,b].forEach((v,k)=>{if(v){add(from,y+k+1,v,0);add(to,y+k+1,0,v)}})
 }
 const debt=id=>Math.max(0,-state().t[id][7])
 const net=id=>(state().h[id]||[]).slice(-2).reduce((a,[,P,S])=>a+P-S,0)
 // Các đại lượng của mục 4 trong kế hoạch. ds, dp: phí thu/trả thêm khi dự báo kỳ hè.
 function sheet(id,ds=0,dp=0){
  const x=state().t[id],r=R(id),S=x[8]+ds,P=x[9]+dp,N=net(id)
  const base=Math.floor(x[6]/100*r)+x[5]+x[7]
  const left=base+Math.floor(.8*S)-P,year=Math.floor(.45*r)+S-P,three=Math.floor(1.1*r)-N+S-P
  const lim=Math.min(left,year,three),by=lim===left?'left':lim===year?'year':'three'
  return {R:r,q:x[6],O:x[5],C:x[7],S,P,N,base,left,year,three,avail:Math.max(0,lim),by,
   carry:left<0?Math.max(left,-Math.floor(r)):Math.min(Math.floor(.25*left),Math.floor(.1*r))}
 }
 const avail=(id,ds=0,dp=0)=>sheet(id,ds,dp).avail
 // Ghi một thương vụ thật (kỳ đông hoặc kỳ hè): bên mua trả, bên bán thu, cùng một khoản.
 // V0.20.7: phí lớn được chia trả góp, kỳ này chỉ ghi phần trả ngay.
 function book(from,to,fee){
  fee=Math.max(0,Math.round(fee||0))
  if(!fee||from===to)return
  const t=state().t,[n,a,b]=t[from]&&t[to]?split(fee,to):[fee,0,0]
  if(t[from])t[from][8]+=n
  if(t[to])t[to][9]+=n
  schedule(from,to,a,b,state().y)
  if(universe)delete universe.forecast
 }
 // Chốt kỳ hè của chu kỳ year rồi mở chu kỳ year+1 theo kết quả mùa vừa xong.
 // V0.20.7: Chủ sở hữu có thể đổi sau mùa. Trả về [O, q, C, loại] hoặc null.
 function ownerRoll(id,year,O,q,C,r){
  const rng=seeded(W().seed+year*7919+id*131)
  if(rng()>=(C<0?X.broke:X.owner))return null
  const boost=()=>Math.max(O,Math.round(r*(X.boost[0]+rng()*(X.boost[1]-X.boost[0]))))
  if(C<0)return [boost(),Math.min(40,q+3),0,2]
  // Rút vốn: chủ cũ đòi lại khoản hỗ trợ kỳ trước, CLB gánh thành nợ.
  return rng()<X.takeover?[boost(),Math.min(40,q+3),C,0]:[0,Math.max(15,q-X.cut),Math.min(C,0)-Math.min(O,Math.floor(r/2)),1]
 }
 const ownerText=['Chủ mới bơm tiền','Chủ sở hữu rút vốn','Chủ mới giải cứu, xóa nợ']
 function close(year,cash,home=pro()?cupId():-1,later=[]){
  const s=state()
  if(s.y!==year)return
  for(const id in cash){const [S,P]=cash[id];s.t[id][8]+=S;s.t[id][9]+=P}
  for(const [from,to,a,b] of later)schedule(from,to,a,b,year)
  const changed=[]
  const actual=year===yearNo()+1,mine=home,before=mine>0?sheet(mine):null,was=mine>0?s.t[mine][4]:0
  for(const c of compIds){
   const order=(actual&&leagueOrder(c))||estimate(c),n=order.length
   const expected=estimate(c)
   order.forEach((id,i)=>{
    const x=s.t[id],sh=sheet(id),b=s.b[id],p=profile(id)
    ;(s.h[id]??=[]).push([year,x[9],x[8]])
    if(s.h[id].length>keep)s.h[id].shift()
    const e=actual?stage(id):(g.cups?.all?.[0]?.ids?.includes(id)?0:-1)
    const cup=actual&&g.cups?.all?.[c]?.champ===id
    if(actual){
     const k=s.k[id]||[0,0,0],won=[e===5,i===0,cup]
     won.forEach((w,j)=>{if(w)k[j]++})
     if(won.some(Boolean))s.k[id]=k
     b[0]=tenth(Math.min(100,b[0]+(won[0]?2:0)+(won[1]?1:0)+(won[2]?.25:0)))
     const gap=(expected.indexOf(id)-i)/Math.max(1,n-1)
     b[1]=tenth(within(b[1]+within(gap*3+(e>=2?1:e>=0?.3:0)-.1,-2,2),1,100))
     b[3]=Math.round(within(b[3]*within(1+gap*.08+(i===0?.02:0),.95,1.05),p.cap*.3,p.cap*1.6))
    }
    b[2]=tenth(.95*b[2]+.05*brand(b[0],b[1],prestige196.score(id)))
    const r=revenue(id,i,n,e,cup,b),own=s.o?.[id]
    let O=own?own[0]:p.o,q=own?own[1]:p.q,C=sh.carry
    const ev=actual&&ownerRoll(id,year,O,q,C,r.reduce((a,v)=>a+v,0))
    if(ev){[O,q,C]=ev;(s.o??={})[id]=[O,q,year+1,ev[3]];changed.push([id,ev[3]])}
    s.t[id]=[...r,O,q,C,0,0]
   })
  }
  s.y=year+1
  // Khoản trả góp đến hạn của chu kỳ mới.
  for(const id in s.d||{}){
   const l=s.d[id]
   while(l.length&&l[0][0]<=s.y){const [,recv,pay]=l.shift();s.t[id][8]+=recv;s.t[id][9]+=pay}
   if(!l.length)delete s.d[id]
  }
  const big=changed.filter(([id])=>id!==mine).sort((a,b)=>prestige196.score(b[0])-prestige196.score(a[0])).slice(0,3)
  if(actual&&big.length)article('Tài chính CLB','Biến động chủ sở hữu hè '+(2027+year),big.map(([id,k])=>cupName(id)+': '+ownerText[k].toLowerCase()).join('. ')+'.')
  if(universe)delete universe.forecast
  if(before&&actual){
   const after=sheet(mine),prize=s.t[mine][4],drop=before.R-after.R
   article('Tài chính CLB',cupName(mine)+' có thể chi '+pounds(after.avail)+' ở chu kỳ mới',
    'Doanh thu mùa '+yr()+' đạt '+pounds(after.R)+(drop>after.R*.05?', giảm '+pounds(drop)+' so với kỳ trước'+(was-prize>drop*.5?' vì hụt tiền thưởng':''):'')+'. Ban lãnh đạo dành '+after.q+'% cho chuyển nhượng'+(after.O?', chủ sở hữu hỗ trợ thêm '+pounds(after.O):'')+'.'
    +(after.P?' Khoản trả góp đến hạn: '+pounds(after.P)+'.':''))
   const ev=changed.find(([id])=>id===mine)
   if(ev)article('Tài chính CLB',cupName(mine)+(ev[1]===1?' bị chủ sở hữu rút vốn':' đổi chủ'),
    ev[1]===0?'Tập đoàn mới cam kết hỗ trợ '+pounds(after.O)+' mỗi kỳ và dành '+after.q+'% doanh thu cho chuyển nhượng.':
    ev[1]===2?'Chủ mới gánh toàn bộ khoản nợ cũ và hỗ trợ '+pounds(after.O)+' mỗi kỳ.':
    'Chủ cũ đòi lại khoản hỗ trợ'+(after.C<0?' '+pounds(-after.C):'')+'. Ban lãnh đạo chỉ dành '+after.q+'% doanh thu cho chuyển nhượng, CLB phải bán trước khi mua.')
   else if(after.C<0)article('Tài chính CLB',cupName(mine)+' mang nợ '+pounds(-after.C)+' sang mùa mới',
    'Các khoản trả góp đến hạn vượt quá vốn đầu kỳ. CLB khó mua thêm và sẵn sàng bán trụ cột nếu nhận được giá tốt.')
  }
 }
 // Màn hình ngân sách của một CLB.
 const money=n=>n<0?'−'+pounds(-n):pounds(n)
 const short=n=>(n<0?'−':'')+'£'+(Math.abs(n)>=1e8?Math.round(Math.abs(n)/1e6):tenth(Math.abs(n)/1e6))+'m'
 function show(id){
  const c=cupCountry(id),t=id%100,x=sheet(id),s=state(),b=s.b[id],p=profile(id),r=s.t[id].slice(0,5)
  const fill=Math.min(100,Math.round(Math.min(b[3],p.cap)/p.cap*100)),k=s.k[id]
  const line=(a,v,cls='')=>'<div class="fin204r '+cls+'"><span>'+a+'</span><b>'+v+'</b></div>'
  const limit=x.avail<=0?'Đã chạm giới hạn: '+caps[x.by]:'Giới hạn đang chi phối: '+caps[x.by]
  const hist=(s.h[id]||[]).slice().reverse()
  let html='<div class=wMenu>'+pathHome()+mini('Đội hình','clubView('+c+','+t+')')+mini('Thị trường','marketHub(0,0,'+id+')')+'</div>'
  html+='<div class="wHero fin204"><span class=tag>CÓ THỂ CHI THÊM • KỲ HÈ '+(2027+s.y)+'</span><h2>'+pounds(x.avail)+'</h2><small>'+limit+'</small></div>'
  html+='<div class=box><b>Ngân sách chu kỳ</b>'+line('Vốn đầu kỳ',money(x.base))
   +line(x.q+'% doanh thu',money(Math.floor(x.q/100*x.R)),'sub')+line('Chủ sở hữu hỗ trợ',money(x.O),'sub')+line(x.C<0?'Nợ từ kỳ trước':'Tiền dư kỳ trước',money(x.C),'sub'+(x.C<0?' lim':''))
   +line('Phí bán đã thu',money(x.S))+line('Tái đầu tư 80%',money(Math.floor(.8*x.S)),'sub')+line('Phí mua đã trả',money(x.P))
   +line(caps.left,money(x.left),x.by==='left'?'lim':'')+line(caps.year,money(x.year),x.by==='year'?'lim':'')+line(caps.three,money(x.three),x.by==='three'?'lim':'')
   +'<small>Dư địa năm = 45% doanh thu + phí bán − phí mua. Dư địa ba chu kỳ = 110% doanh thu − chi ròng hai kỳ trước ('+money(x.N)+') + phí bán − phí mua. Bán người mở thêm dư địa, tiền chủ sở hữu không nâng trần. Tối đa 25% tiền còn lại (≤ 10% doanh thu) được chuyển sang kỳ sau.</small></div>'
  const d=s.d?.[id],own=s.o?.[id]
  if(d)html+='<div class=box><b>Trả góp các kỳ sau</b>'+d.map(([y,recv,pay])=>line('Hè '+(2027+y),(recv?'Thu '+money(recv):'')+(recv&&pay?' • ':'')+(pay?'Trả '+money(pay):''))).join('')
   +'<small>Phí từ '+pounds(X.min*M)+' và từ '+Math.round(X.share*100)+'% doanh thu bên mua được trả '+Math.round(X.now*100)+'% ngay, phần còn lại chia đều hai kỳ sau. Tổng nợ trả góp tối đa '+Math.round(X.owe*100)+'% doanh thu ('+money(Math.floor(X.owe*x.R))+').</small></div>'
  if(own)html+='<div class=box><b>Chủ sở hữu</b>'+line(ownerText[own[3]],'Từ hè '+(2027+own[2]))+'</div>'
  html+='<div class=box><b>Doanh thu mùa đã chốt</b>'+line('Tổng',money(x.R))+r.map((v,i)=>line(sources[i],money(v),'sub')).join('')+'</div>'
  html+='<div class=box><b>Sân và cộng đồng</b>'+line('Sức chứa',p.cap.toLocaleString('vi-VN')+' chỗ')+line('Lấp đầy',fill+'%')
   +line('Fan địa phương mỗi trận',b[3].toLocaleString('vi-VN'))+line('Fan toàn cầu',b[1]+' / 100')+line('Lịch sử',b[0]+' / 100')+line('Thương hiệu',b[2]+' / 100')
   +(k?line('Danh hiệu trong game','🏆 '+k[0]+' C1 • '+k[1]+' VĐQG • '+k[2]+' cúp'):'')+'</div>'
  if(hist.length)html+='<div class=box><b>Lịch sử chu kỳ</b><table class=fin204t><tr><th>Kỳ hè<th>Chi<th>Thu<th>Ròng</tr>'+hist.map(([y,P,S])=>'<tr><td>'+(2027+y)+'<td>'+short(P)+'<td>'+short(S)+'<td>'+short(P-S)+'</tr>').join('')+'</table></div>'
  html+='<small>Tham số ước lượng để cân bằng game, không phải số liệu tài chính chính thức.</small>'
  wModal(cupName(id)+' • Ngân sách',html)
 }
 const label=id=>debt(id)?'Đang nợ '+pounds(debt(id)):caps[sheet(id).by]
 function validate(p){
  const s=p.world?.finance204
  if(s===undefined)return
  const fail=()=>{throw new Error('Tài chính CLB không hợp lệ.')}
  const obj=a=>a&&typeof a==='object'&&!Array.isArray(a)
  const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b
  const num=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b
  const now=Math.floor((p.league?.opening||0)/364)
  if(!obj(s)||!int(s.y,0,now+60)||!obj(s.t)||!obj(s.b)||!obj(s.k)||!obj(s.h))fail()
  const ids=new Set(allClubs.map(String))
  for(const key of ['t','b'])if(Object.keys(s[key]).length!==allClubs.length||!Object.keys(s[key]).every(k=>ids.has(k)))fail()
  for(const key of ['k','h'])if(!Object.keys(s[key]).every(k=>ids.has(k)))fail()
  for(const id in s.t){
   const x=s.t[id]
   if(!Array.isArray(x)||x.length!==10||!x.slice(0,6).every(n=>int(n,0,2e9))||!int(x[6],5,50)||!int(x[7],-2e9,2e9)||!int(x[8],0,1e11)||!int(x[9],0,1e11))fail()
   const b=s.b[id]
   if(!Array.isArray(b)||b.length!==4||!num(b[0],0,100)||!num(b[1],0,100)||!num(b[2],0,100)||!int(b[3],0,500000))fail()
  }
  for(const id in s.k){const k=s.k[id];if(!Array.isArray(k)||k.length!==3||!k.every(n=>int(n,0,1000)))fail()}
  for(const id in s.h){
   const h=s.h[id]
   if(!Array.isArray(h)||h.length>keep||!h.every((e,i)=>Array.isArray(e)&&e.length===3&&int(e[0],0,s.y-1)&&int(e[1],0,1e11)&&int(e[2],0,1e11)&&(!i||e[0]>h[i-1][0])))fail()
  }
  if(s.d!==undefined){
   if(!obj(s.d)||!Object.keys(s.d).every(k=>ids.has(k)))fail()
   let recv=0,pay=0
   for(const id in s.d){
    const l=s.d[id]
    if(!Array.isArray(l)||!l.length||l.length>3||!l.every((e,i)=>Array.isArray(e)&&e.length===3&&int(e[0],s.y+1,s.y+3)&&int(e[1],0,1e11)&&int(e[2],0,1e11)&&e[1]+e[2]>0&&(!i||e[0]>l[i-1][0])))fail()
    for(const e of l){recv+=e[1];pay+=e[2]}
   }
   if(recv!==pay)fail()
  }
  if(s.o!==undefined){
   if(!obj(s.o)||!Object.keys(s.o).every(k=>ids.has(k)))fail()
   for(const id in s.o){const o=s.o[id];if(!Array.isArray(o)||o.length!==4||!int(o[0],0,2e9)||!int(o[1],5,50)||!int(o[2],0,s.y)||!int(o[3],0,2))fail()}
  }
 }
 return {profile,revenue,sheet,avail,book,close,show,label,validate,state,R,stage,sources,split,fits,reach,owed,owing,debt,ownerText}
})()
