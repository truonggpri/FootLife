// V0.11.0 • Bàn đàm phán hợp đồng.
// Mỗi đề nghị (không cố định, không phải hợp đồng mượn) có thể đàm phán nhiều vòng. CLB có giới hạn ẩn theo vị thế
// đàm phán (chanceDeal), có lòng kiên nhẫn và trả lời bằng đề nghị ngược.
// d.t = {o:[lương, mùa, vai trò] gốc, a: đề xuất của bạn, c: đề nghị của CLB, p: kiên nhẫn, n: số vòng,
//        s: 0 đang bàn, 1 đã chốt, 2 CLB chốt đề nghị cuối, 3 CLB rút lời mời, log:[[0 bạn | 1 CLB, chữ]]}
// Đề xuất và đề nghị đều là [lương % so với gốc, số mùa, vai trò, phí lót tay (tuần lương), điều khoản giải phóng 0/1].
// Hợp đồng đã chốt có thêm sb (phí lót tay £, trả khi ký) và rc (điều khoản giải phóng £).
const deal110=(()=>{
 const W=0,Y=1,R=2,S=3,C=4
 const lines={
  ok:['Được, chúng tôi đồng ý. Chào mừng bạn.','Thỏa thuận. Giấy tờ sẽ sẵn sàng trong hôm nay.','Chúng tôi chấp nhận. Mong bạn chứng minh mình xứng đáng.'],
  counter:['Mức đó vượt ngân sách. Đây là đề nghị của chúng tôi.','Chúng tôi muốn có bạn, nhưng phải hợp lý. Xem lại con số này nhé.','Ban lãnh đạo chỉ duyệt được đến đây.'],
  final:['Đây là đề nghị cuối cùng. Ký hoặc thôi.','Chúng tôi đã nhượng bộ hết mức. Không thể hơn được nữa.'],
  gone:['Yêu cầu quá cao. CLB rút lời mời.','Chúng tôi sẽ tìm phương án khác. Chúc bạn may mắn.']
 }
 // i = -1: gia hạn giữa mùa của V0.11.1 (g.ap.r). Còn lại là đề nghị trong L().offers.
 const get=i=>i===-1?g.ap?.r:L().offers?.[i]
 const back=i=>i===-1?star111.open():discuss(i)
 const pickLine=(k,n)=>lines[k][n%lines[k].length]
 const lever=()=>chanceDeal()/100
 const open0=d=>!d.fixed&&!d.parent&&!d.neg&&(!d.t||d.t.s===0||d.t.s===2)
 const home=d=>d.kind==='Gia hạn'||d.kind==='Ở lại'
 // Giới hạn ẩn của CLB, cố định theo vị thế lúc bắt đầu bàn.
 function limits(d,lv){
  const t=d.t,old=g.age>=31
  return {w:100+Math.round(10+40*lv),s:Math.floor(8*lv/2)*2,ylo:Math.max(1,t.o[1]-1),yhi:Math.min(old?2:5,t.o[1]+1),r:Math.max(0,t.o[2]-(lv>=.85?2:lv>=.6?1:0)),c:lv>=.4}
 }
 function start(d){
  if(d.t)return d.t
  const L=lever()
  d.t={o:[d.wage,d.years,d.role],a:[100,d.years,d.role,0,0],c:[100,d.years,d.role,0,0],p:3+g.agent,n:0,s:0,l:Math.round(L*100),log:[]}
  return d.t
 }
 const wageOf=(t,pct)=>Math.max(100,Math.round(t.o[0]*pct/100/100)*100)
 const clauseOf=t=>Math.max(Math.round(value()*1.5/100000)*100000,Math.round(value()*(3.2-1.6*t.l/100)/100000)*100000)
 function judge(d){
  const t=d.t,m=limits(d,t.l/100),a=t.a,bad=[]
  if(a[W]>m.w)bad.push(W)
  if(a[Y]<m.ylo||a[Y]>m.yhi)bad.push(Y)
  if(a[R]<m.r)bad.push(R)
  if(a[S]>m.s)bad.push(S)
  if(a[C]&&!m.c)bad.push(C)
  return {m,bad,far:a[W]-m.w>20||bad.length>=3}
 }
 function open(i){
  const d=get(i)
  if(!d||!open0(d))return back(i)
  start(d);save();table(i)
 }
 const stars=n=>'●'.repeat(Math.max(0,n))+'○'.repeat(Math.max(0,3+g.agent-n))
 function intel(d){
  const t=d.t,m=limits(d,t.l/100)
  if(!g.agent)return '<small>Bạn tự đại diện nên không biết giới hạn của CLB.</small>'
  const e=g.agent===1?10:4,seed=(d.country*131+d.id*17)%(2*e+1)-e,mid=m.w+Math.round(seed/2)
  return `<small>${esc(agents[g.agent][0])} ước tính: CLB trả được khoảng ${mid-e}–${mid+e}% lương ban đầu${g.agent===2?', phí lót tay tối đa '+m.s+' tuần lương':''}.</small>`
 }
 function terms(t,x){
  return [pounds(wageOf(t,x[W]))+' ('+x[W]+'%)',x[Y]+' mùa',roles[x[R]],x[S]?x[S]+' tuần lương':'Không',x[C]?'Có':'Không']
 }
 function table(i){
  const d=get(i),t=d.t,names=['Lương tuần','Thời hạn','Vai trò','Phí lót tay','Điều khoản giải phóng']
  const mine=terms(t,t.a),theirs=terms(t,t.c),live=t.s===0
  const step=(k,v,txt)=>`<button class=st110 aria-label="${names[k]} ${txt}" onclick="deal110.tweak(${i},${k},${v})" ${live?'':'disabled'}>${txt}</button>`
  const ctl=k=>k===C?step(k,t.a[C]?-1:1,t.a[C]?'Bỏ':'Đòi'):k===R?step(k,1,'▼')+step(k,-1,'▲'):step(k,-1,'−')+step(k,1,'+')
  const rows=names.map((n,k)=>`<div class="log row110"><div><span>${n}</span><small>CLB: ${theirs[k]}</small></div><div class=ctl110><b>${mine[k]}</b>${ctl(k)}</div></div>`).join('')
  modal('Bàn đàm phán · '+clubName(d),`<p>${d.kind} · ${leagues[d.country]} · Vòng ${t.n+1}</p>
  <div class="row box"><span>Kiên nhẫn của CLB</span><b class=pat110>${stars(t.p)}</b></div>${intel(d)}
  <p class=tag>CLB ĐỀ NGHỊ → BẠN ĐỀ XUẤT</p>${rows}
  ${t.a[C]?`<small>Điều khoản giải phóng do CLB đặt, khoảng ${pounds(clauseOf(t))}.</small>`:''}
  ${t.log.slice(-3).map(([w,s])=>`<div class=log>${w?'🏢':'🗣'} ${esc(s)}</div>`).join('')}
  ${live?choice('Gửi đề xuất','CLB trả lời ngay · Đòi quá cao làm CLB mất kiên nhẫn nhanh hơn','deal110.send('+i+')'):''}
  ${choice('Chấp nhận đề nghị của CLB',theirs[0]+' · '+theirs[1]+' · '+theirs[2],'deal110.take('+i+')')}
  ${choice('Rời bàn đàm phán',live?'Giữ đề nghị hiện tại, quay lại sau':'Đề nghị cuối vẫn còn hiệu lực','deal110.back('+i+')')}`)
 }
 function tweak(i,k,v){
  const d=get(i),t=d?.t
  if(!t||t.s!==0)return
  const a=t.a
  if(k===W)a[W]=Math.max(100,Math.min(160,a[W]+5*v))
  if(k===Y)a[Y]=Math.max(1,Math.min(5,a[Y]+v))
  if(k===R)a[R]=Math.max(0,Math.min(2,a[R]+v))
  if(k===S)a[S]=Math.max(0,Math.min(12,a[S]+2*v))
  if(k===C)a[C]=v>0?1:0
  table(i)
 }
 function send(i){
  const d=get(i),t=d?.t
  if(!t||t.s!==0)return
  t.n++
  t.log.push([0,'Đề xuất '+terms(t,t.a).slice(0,3).join(' · ')])
  const {m,bad,far}=judge(d)
  if(!bad.length){t.c=t.a.slice();t.log.push([1,pickLine('ok',t.n)]);return seal(i)}
  t.p-=far?2:1
  // Đề nghị ngược: nhượng dần về phía giới hạn sau mỗi vòng, không vượt đề xuất của bạn.
  const reach=Math.min(1,.55+.15*t.n),c=t.c
  c[W]=Math.min(t.a[W],Math.max(c[W],100+Math.floor((m.w-100)*reach/5)*5))
  c[Y]=Math.max(m.ylo,Math.min(m.yhi,t.a[Y]))
  c[R]=Math.max(m.r,t.a[R])
  c[S]=Math.min(t.a[S],m.s)
  c[C]=t.a[C]&&m.c?1:0
  if(t.p<=0){
   if(far&&i===-1){t.s=3;t.log.push([1,pickLine('gone',t.n)]);save();return star111.sold()}
   if(far&&!home(d)){t.s=3;d.neg='CLB đã rút lời mời.';t.log.push([1,pickLine('gone',t.n)]);note(clubName(d)+' rút lời mời');save();return back(i)}
   t.s=2;t.p=0;t.log.push([1,pickLine('final',t.n)])
  }else t.log.push([1,pickLine('counter',t.n)])
  save();table(i)
 }
 function take(i){
  const d=get(i),t=d?.t
  if(!t||t.s===1||t.s===3)return
  t.log.push([0,'Đồng ý đề nghị của CLB.']);seal(i)
 }
 // Chốt hợp đồng theo t.c.
 function seal(i){
  const d=get(i),t=d.t,c=t.c
  d.wage=wageOf(t,c[W]);d.bonus=Math.round(d.wage*.12);d.cup=d.wage*3
  d.years=c[Y];d.role=c[R]
  if(c[S])d.sb=d.wage*c[S];else delete d.sb
  if(c[C])d.rc=clauseOf(t);else delete d.rc
  t.s=1;d.neg='Đã chốt sau '+t.n+' vòng đàm phán.'
  if(i===-1)return star111.raised()
  note('Chốt điều khoản với '+clubName(d));save();back(i)
 }
 // Gọi khi hợp đồng có hiệu lực: trả phí lót tay một lần.
 function paid(d){if(d?.sb)bank(d.sb,'Phí lót tay • '+clubName(d))}
 const extra=d=>(d.sb?'<br>Phí lót tay '+pounds(d.sb):'')+(d.rc?'<br>Điều khoản giải phóng '+pounds(d.rc):'')
 const withdrawn=d=>d?.t?.s===3
 function validate(p){
  const money=v=>Number.isSafeInteger(v)&&v>0&&v<=1e10
  const deals=[p.deal,...(p.league?.offers??[]),p.ap?.r].filter(Boolean)
  for(const d of deals){
   if(d.sb!==undefined&&!money(d.sb)||d.rc!==undefined&&!money(d.rc))throw Error()
   const t=d.t
   if(t===undefined)continue
   const row=x=>Array.isArray(x)&&x.length===5&&Number.isInteger(x[W])&&x[W]>=100&&x[W]<=160&&Number.isInteger(x[Y])&&x[Y]>=1&&x[Y]<=5&&[0,1,2].includes(x[R])&&Number.isInteger(x[S])&&x[S]>=0&&x[S]<=12&&[0,1].includes(x[C])
   if(!t||!Array.isArray(t.o)||t.o.length!==3||!row(t.a)||!row(t.c)||!Number.isInteger(t.p)||t.p<-1||t.p>5||!Number.isInteger(t.n)||t.n<0||t.n>50||![0,1,2,3].includes(t.s)||!Number.isInteger(t.l)||t.l<5||t.l>95||!Array.isArray(t.log)||t.log.length>120||!t.log.every(x=>Array.isArray(x)&&[0,1].includes(x[0])&&typeof x[1]==='string'))throw Error()
  }
 }
 return {back,get,open,table,tweak,send,take,paid,extra,withdrawn,validate,limits,judge,start,open0,clauseOf}
})()
