// V0.11.1 • Bảng xếp hạng cầu thủ thế giới và lời mời giữa mùa.
// Xếp hạng tính lại sau mỗi vòng từ dữ liệu thế giới (OVR, phong độ, đóng góp, đẳng cấp giải).
// g.st = {b: hạng cao nhất từng đạt, t: bậc hiện tại đã thông báo (0 siêu sao, 1 đẳng cấp thế giới, 2 ngôi sao giải, 3 chuyên nghiệp)}
// g.ap = lời mời giữa mùa {y năm, c, id, role, years, wage, bonus, cup, fee, f (1 = kích hoạt điều khoản giải phóng), day,
//        s: 0 chờ trả lời, 1 chốt ra đi, 2 ở lại với lương mới, 3 trung thành, 4 CLB giữ người, 5 CLB bán sau khi ép lương,
//        x: 1 đã làm căng, r: hợp đồng gia hạn đang đàm phán (dùng bàn đàm phán V0.11.0 với i = -1)}
const star111=(()=>{
 const tiers=['Siêu sao thế giới','Đẳng cấp thế giới','Ngôi sao giải đấu','Cầu thủ chuyên nghiệp']
 const tiersEn=['world superstar','world-class player','league star','professional']
 const depth=[0,0,0,-2,-2,-3,-6,-7,-8,-24]
 let cache=null
 function score(p){
  const n=p.apps||0,avg=n?p.points/n:6.5,w=Math.min(1,n/5)
  const out=n?(p.pos===0?p.goals+.5*p.assists:p.pos===1?p.assists+.5*p.goals:.5*p.clean)/n:0
  // V0.13.3: thành tích đội tuyển cộng vào điểm của bạn.
  return +(p.o+depth[p.c]*.5+Math.max(-4,Math.min(4,(avg-6.5)*4))*w+Math.min(8,out*10)*w+(p.id===0?nt133.rankBonus():0)).toFixed(2)
 }
 // Toàn bộ cầu thủ của 9 giải, xếp theo điểm. Lưu tạm theo ngày.
 function rows(){
  if(!pro()||!W())return []
  const key=g.day+'-'+round()+'-'+pro()+'-'+L().team
  if(cache?.owner===g&&cache.key===key)return cache.rows
  const list=[]
  for(const c of compIds)for(const p of seasonData(c).players)if(p.id!==-1)list.push({p,s:score(p)})
  list.sort((a,b)=>b.s-a.s||b.p.o-a.p.o||a.p.id-b.p.id)
  cache={owner:g,key,rows:list}
  return list
 }
 function me(){
  const list=rows(),i=list.findIndex(x=>x.p.id===0)
  if(i<0)return null
  const local=list.filter(x=>x.p.c===pro()).findIndex(x=>x.p.id===0)+1
  return {rank:i+1,local,score:list[i].s,tier:i<10?0:i<50?1:local<=3?2:3}
 }
 const club=(c,id)=>teams[c][id]
 function buyer(t){
  const here=worldStrength(pro(),L().team),pool=[]
  for(const c of compIds)for(let id=0;id<teams[c].length;id++){
   if(c===pro()&&id===L().team||!youth141.abroadNow(c))continue
   const s=worldStrength(c,id)
   if(s>=here-2)pool.push([s+8*war197.heat(c*100+id),c,id])
  }
  if(!pool.length)return null
  pool.sort((a,b)=>b[0]-a[0]||a[1]-b[1]||a[2]-b[2])
  const top=pool.slice(0,t===0?3:6)
  const keen=top.find(([,c,id])=>war197.heat(c*100+id))
  if(keen&&seeded(W().seed+yearNo()*197)()<.75)return keen
  return top[(yearNo()*7+Number(g.no))%top.length]
 }
 // Gọi sau mỗi trận ở giải VĐQG: thông báo khi lên bậc, gửi lời mời giữa mùa khi đủ điều kiện.
 function after(){
  if(!pro()||g.retired||!g.deal)return
  // Khi mô phỏng nhanh, chỉ xét ở mốc giữa mùa và cuối mùa để khỏi giả lập cả thế giới sau mỗi trận.
  if(batch&&round()!==Math.ceil(total()/2)&&!finished())return
  const m=me();if(!m)return
  const st=g.st??={b:m.rank,t:3}
  st.b=Math.min(st.b,m.rank)
  if(m.tier<st.t){
   note('Bảng xếp hạng thế giới • '+tiers[m.tier]+' • Hạng '+m.rank)
   if(opinion.state())opinion.publish('rank',opinion.vars({tier:tiers[m.tier].toLowerCase(),tierEn:tiersEn[m.tier],n:String(m.rank)}))
  }
  st.t=m.tier
  if(L().wi||g.ap?.y===yearNo()||round()<Math.ceil(total()/2)||m.tier>2||formLevel()<7||g.deal.years<2||g.deal.parent||g.deal.yt||g.age>=35||L().request||finished())return
  const b=buyer(m.tier);if(!b)return
  const [,c,id]=b,base=contract(c,id,4,m.tier===0||ovr()>=worldStrength(c,id)?0:1)
  const wage=Math.round(Math.max(base.wage,g.deal.wage)*1.3/100)*100
  // Giá hỏi mua theo bậc, không vượt ngân sách CLB mua. Điều khoản giải phóng được kích hoạt khi CLB đủ tiền và giá không quá cao.
  const funds=fundsFor(c*100+id),bid=Math.min(funds,Math.round(value()*[1.5,1.3,1.15][m.tier]/100000)*100000)
  const f=g.deal.rc&&g.deal.rc<=Math.min(funds,bid*1.25)?1:0
  g.ap={y:yearNo(),c,id,role:base.role,years:4,wage,bonus:Math.round(wage*.12),cup:wage*3,fee:f?g.deal.rc:bid,f,day:g.day,s:0,x:0}
  war197.report(g.ap)
  if(war197.reject(g.ap)){note('CLB từ chối lời mời • Mở Hợp đồng để phản hồi');save();return}
  note('📨 '+club(c,id)+' gửi lời mời! Mở Hợp đồng để trả lời.')
  if(opinion.state())opinion.publish('approach',opinion.vars({rival:club(c,id),n:pounds(g.ap.fee)}))
  save()
 }
 const pending=()=>g.ap?.y===yearNo()&&g.ap.s===0
 // Lời mời đã chốt ra đi: thành đề nghị duy nhất ở kỳ chuyển nhượng hè.
 const leaving=()=>g.ap?.y===yearNo()&&(g.ap.s===1||g.ap.s===5)
 function summerOffer(){
  const a=g.ap
  return {country:a.c,id:a.id,role:a.role,years:a.years,wage:a.wage,bonus:a.bonus,cup:a.cup,fee:a.fee,kind:'Thỏa thuận giữa mùa',fixed:true}
 }
 const states=['Chờ bạn trả lời','Đã chốt ra đi ở kỳ hè','Ở lại với hợp đồng mới','Từ chối để ở lại','CLB không bán','CLB đồng ý bán sau khi bạn ép lương','Đã chuyển ở kỳ đông']
 function open(){
  const a=g.ap
  if(!a||a.y!==yearNo())return market()
  const name=club(a.c,a.id),m=me()
  const head=`<div class=box><b>${name}</b> · ${leagues[a.c]}<p>${roles[a.role]} · ${pounds(a.wage)}/tuần · ${a.years} mùa</p><small>Lương hiện tại ${pounds(g.deal.wage)}/tuần · Phí chuyển nhượng ${pounds(a.fee)}${a.f?' · Kích hoạt điều khoản giải phóng':''}</small></div>`
  let body=''
  if(a.s===0){
   body=choice('Muốn ra đi',a.f?'Điều khoản giải phóng buộc CLB chủ quản nhả người':'CLB chủ quản quyết định có bán hay không','star111.leave()')+
    choice('Dùng lời mời để ép tăng lương','Mở bàn đàm phán gia hạn ngay · Vị thế đàm phán +15% · Ép quá tay, CLB có thể bán bạn','star111.press()')+
    choice('Từ chối, ở lại trung thành','+8 niềm tin HLV · +5 tinh thần · Hứa ở lại qua kỳ hè tới','star111.loyal()')
  }else if(a.s===4&&!a.x){
   body=choice('Làm căng để ra đi','Bỏ tập, công khai muốn đi · −20 niềm tin HLV · Có thể vẫn bị giữ','star111.force()')+choice('Chấp nhận ở lại','−5 tinh thần','star111.accept()')
  }else if(a.r&&a.r.t&&a.r.t.s!==1&&a.r.t.s!==3&&a.s===0){
   body=choice('Tiếp tục đàm phán','Bàn đàm phán gia hạn','star111.press()')
  }
  modal('Lời mời giữa mùa',`<p>${m?tiers[m.tier]+' · Hạng '+m.rank+' thế giới':''}</p>${head}<p class=tag>${states[a.s].toUpperCase()}</p>${body}${winter112.button()}${choice('Quay lại','Hợp đồng hiện tại','market()')}`)
 }
 function leave(){
  const a=g.ap;if(!pending())return
  if(war197.reject(a)){save();open();return}
  // CLB chủ quản chấp nhận khi điều khoản bị kích hoạt, giá cao, hoặc HLV không còn tin bạn.
  const yes=a.f||a.fee>=value()*1.45||g.c<45||roll(35)
  a.s=yes?1:4
  note(yes?'Chốt ra đi • '+club(a.c,a.id)+' ở kỳ hè':'CLB chủ quản từ chối bán bạn')
  if(yes)g.c=clamp(g.c-8)
  save();open()
 }
 function force(){
  const a=g.ap;if(a?.s!==4||a.x||a.y!==yearNo())return
  a.x=1;g.c=clamp(g.c-20);g.m=clamp(g.m-5)
  if(opinion.state())opinion.publish('scandal',opinion.vars({rival:club(a.c,a.id)}))
  if(roll(55)){a.s=1;note('CLB chấp nhận bán bạn sau căng thẳng')}else note('CLB vẫn giữ bạn đến hết hợp đồng')
  save();open()
 }
 function accept(){const a=g.ap;if(a?.s!==4||a.y!==yearNo())return;a.x=1;g.m=clamp(g.m-5);save();open()}
 function loyal(){
  const a=g.ap;if(!pending())return
  a.s=3;g.c=clamp(g.c+8);g.m=clamp(g.m+5)
  if(opinion.state())opinion.publish('loyal',opinion.vars({rival:club(a.c,a.id)}))
  loyalty215.promise()
  note('Từ chối '+club(a.c,a.id)+', ở lại trung thành');save();open()
 }
 // Gia hạn ngay giữa mùa với vị thế mạnh hơn nhờ lời mời.
 function press(){
  const a=g.ap;if(!pending())return
  if(!a.r){
   a.r={...contract(pro(),L().team,Math.min(5,g.deal.years+1),g.deal.role),kind:'Gia hạn'}
   a.r.wage=Math.max(a.r.wage,g.deal.wage);a.r.bonus=Math.round(a.r.wage*.12);a.r.cup=a.r.wage*3
   deal110.start(a.r);a.r.t.l=Math.min(95,a.r.t.l+15);save()
  }
  if(a.r.t.s===1||a.r.t.s===3)return open()
  deal110.table(-1)
 }
 function raised(){
  const a=g.ap,r=a.r,d=g.deal
  Object.assign(d,{wage:r.wage,bonus:r.bonus,cup:r.cup,years:r.years,role:r.role})
  if(r.rc)d.rc=r.rc
  if(r.sb)bank(r.sb,'Phí gia hạn • '+homeClub())
  a.s=2;r.neg='Đã gia hạn giữa mùa.';loyalty215.renew()
  note('Gia hạn với '+homeClub()+' • '+pounds(d.wage)+'/tuần');save();open()
 }
 function sold(){
  const a=g.ap;a.s=5;g.c=clamp(g.c-10)
  note(homeClub()+' quyết định bán bạn cho '+club(a.c,a.id));save();open()
 }
 // Bảng xếp hạng: top 50 và hàng của bạn.
 function view(){
  const list=rows(),m=me()
  const row=(x,i)=>`<div class="log row ${x.p.id===0?'mint':''}"><span>${i+1}. ${esc(x.p.name)} <small>${codes[x.p.pos]} · ${esc(club(x.p.c,x.p.t))}</small></span><b>${x.s.toFixed(1)}</b></div>`
  modal('Xếp hạng thế giới',`<p>Tính sau mỗi vòng từ OVR, phong độ, đóng góp và đẳng cấp giải đấu.</p>${m?`<div class=box><b>${tiers[m.tier]}</b><p>Hạng ${m.rank} thế giới · Hạng ${m.local} ${leagues[pro()]} · Cao nhất ${g.st?.b??m.rank}</p></div>`:''}
  <p class=tag>TOP 50</p>${list.slice(0,50).map(row).join('')}${m&&m.rank>50?row(list[m.rank-1],m.rank-1):''}`)
 }
 const link=()=>pro()&&!g.retired?choice('Xếp hạng thế giới',(()=>{const m=me();return m?tiers[m.tier]+' · Hạng '+m.rank:'Chưa có dữ liệu'})(),'star111.view()'):''
 const offerLink=()=>g.ap?.y===yearNo()&&!g.retired?choice('📨 Lời mời từ '+club(g.ap.c,g.ap.id),states[g.ap.s],'star111.open()'):''
 function validate(p){
  const int=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi
  if(p.st!==undefined&&(!p.st||!int(p.st.b,1,1e5)||!int(p.st.t,0,3)))throw Error()
  const a=p.ap
  if(a===undefined)return
  if(!a||!int(a.y,0,1000)||!compIds.includes(a.c)||!int(a.id,0,teams[a.c].length-1)||!int(a.role,0,2)||!int(a.years,1,5)||!int(a.wage,100,1e9)||!int(a.bonus,0,1e9)||!int(a.cup,0,1e10)||!int(a.fee,0,1e11)||![0,1].includes(a.f)||!int(a.day,0,p.day)||!int(a.s,0,6)||![0,1].includes(a.x))throw Error()
  if(a.r!==undefined&&(!a.r||typeof a.r!=='object'||!int(a.r.wage,100,1e9)))throw Error()
 }
 return {score,rows,me,after,open,leave,force,accept,loyal,press,raised,sold,view,link,offerLink,leaving,summerOffer,pending,validate,tiers}
})()
