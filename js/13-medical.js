// V0.7.5 • Thời gian hồi phục tính theo ngày, án phạt tính theo trận của từng giải.
const diagnoses=[
 ['Căng cơ','Nhẹ',6],['Bong gân','Trung bình',18],
 ['Gãy chân','Nặng',84],['Đứt dây chằng','Nặng',154]
]
const cardNames=['Thẻ vàng','Hai thẻ vàng','Thẻ đỏ trực tiếp']
const medical=()=>g?.medical
const injury=()=>medical()?.injuries.at(-1)
const hurting=(day=g.day)=>!!pro()&&!g.retired&&injury()?.until>day
function limitedReturn(){
 const p=injury()
 if(!pro()||!p||p.type<2||finished())return false
 const day=matchDay()
 return day>=p.until&&day<p.until+14
}
const contest=()=>nextNT()?'N':nextCup()?'C'+nextCup().c:'L'+pro()
const contestName=k=>k==='N'?'Đội tuyển':k[0]==='L'?leagues[+k.slice(1)]:cupNames[+k.slice(1)]
const cardLimit=k=>k==='N'?2:k[0]==='L'?5:3
const banned=k=>medical()?.rules[k]?.ban||0
const healthDate=d=>date(d)+'/'+new Date(Date.UTC(2027,6,11+d)).getUTCFullYear()
const fitLoad=()=>Math.max(0,medical().load-(g.day-medical().last)*10)
function ensureMedical(){
 if(!pro())return
 const h=g.medical??={season:L().opening,injuries:[],cards:[],missed:[],rules:{},last:g.day,load:0,style:1}
 if(h.season!==L().opening){
  h.season=L().opening
  for(const rule of Object.values(h.rules))rule.yellow=0
 }
}
function absence(day=matchDay()){
 if(!pro()||finished()||L().live||g.retired)return ''
 const ban=banned(contest())
 return hurting(day)?(ban?'Chấn thương và treo giò':'Chấn thương'):ban?'Treo giò':loan113.blocked()||ntBusy()||youth141.blocked()
}
function canRisk(){
 const p=injury()
 return hurting()&&!L().live&&!finished()&&gameDay()&&!banned(contest())&&p.until-g.day<=Math.ceil((p.until-p.day)/4)
}
function injuryRisk(cost=0){
 const fatigue=Math.max(0,75-g.e)*.06+Math.max(0,g.age-26)*.18+fitLoad()*.055
 return Math.min(20,cost?cost/35*(.5+fatigue*.32):1.6+fatigue)
}
function medicalRoll(chance){return Math.random()*100<chance}
// V0.9.0: thẻ trong pha tranh chấp. Tách riêng để kiểm thử điều khiển được, vẫn đi qua medicalRoll.
function matchCardRoll(chance){return medicalRoll(chance)}
function newInjury(type,source){
 const [name,severity,days]=diagnoses[type]
 // V0.8.4: gia đình gắn bó giúp rút ngắn thời gian nghỉ.
 const fast=Math.round(days*fx84.recovery())
 const p={day:g.day,until:g.day+days-fast,type,source,rehab:0,cost:0}
 medical().injuries.push(p)
 if(type>=2){
  g.attr[4]=g.attr[4].map(x=>limit(x-(type===3?4:2)))
  sync() // V0.20.9: tiềm năng luôn là 99, chấn thương không còn trừ.
  g.c=clamp(g.c-18)
 }
 const text=name+' • Nghỉ '+(days-fast)+' ngày'+(fast?' (gia đình giúp nhanh hơn '+fast+' ngày)':'')+(type>=2?' • Giảm thể chất và 18 điểm HLV':'')
 note(text);lifeEvent(text)
 inbox83.event('injury')
 article('Y tế',g.name+' gặp chấn thương',name+' ('+severity.toLowerCase()+'). Dự kiến trở lại ngày '+healthDate(p.until)+'.')
 // V0.20.3: một bài mạng xã hội kèm bình luận fan cho mỗi hồ sơ chấn thương.
 try{hurt203.post(p)}catch{}
 return text
}
function exertion(cost,early=false,scale=1){
 const h=medical(),chance=injuryRisk(cost)
 h.load=Math.min(100,fitLoad()+(cost||38));h.last=g.day
 if(early){
  const p=injury()
  p.early=g.day
  if(!medicalRoll(35))return 'Thi đấu sớm • Vẫn cần hồi phục đến '+healthDate(p.until)
  p.until=g.day
  return 'Tái phát • '+newInjury(p.type,'relapse')
 }
 if(!medicalRoll(chance*scale))return ''
 return newInjury(medicalRoll(65)?0:medicalRoll(80)?1:medicalRoll(65)?2:3,cost?'training':'match')
}
function recordCard(key,type){
 const h=medical(),rule=h.rules[key]??={yellow:0,ban:0}
 if(type===0){
  if(++rule.yellow===cardLimit(key)){rule.yellow=0;rule.ban=1}
 }else rule.ban=type===1?1:2
 const fine=Math.round(g.deal.wage*[.02,.15,.3][type])
 ledger('Phạt • '+cardNames[type]+' • '+contestName(key),-fine)
 g.c=clamp(g.c-[1,7,12][type])
 const text=cardNames[type]+' • Phạt '+pounds(fine)+(rule.ban?' • Treo giò '+rule.ban+' trận tại '+contestName(key):'')
 h.cards.push({day:g.day,key,type,fine,ban:rule.ban})
 if(rule.ban){
  impact(-100,-2,4)
  article('Kỷ luật',g.name+' bị treo giò',text)
  lifeEvent(text)
 }
 return text
}
function matchIncidents(a){
 if(!pro()||a.checked||a.extra||a.duel)return
 a.checked=true
 const style=medical().style
 const chance=[.55,1,1.6][style]*[11,15,19,5][g.pos]*(a.start?1:.6)+(a.hard||0)*2
 // V0.9.0: trận có track.v=9 xử lý thẻ phạt ngay trong pha tranh chấp. Phút 90 chỉ còn lỗi ngoài pha bóng,
 // xác suất bằng một nửa và chỉ khi bạn chưa nhận thẻ nào trong trận.
 const nine=a.track?.v===9
 if(!(nine&&(a.track.yc||a.off))&&medicalRoll(nine?chance/2:chance)){
  const type=medicalRoll(6)?2:medicalRoll(9)?1:0
  a.events.push('90′ • '+recordCard(contest(),type))
  if(type){
   a.off=true;a.sentOff=true
   if(medicalRoll(23)){matchEngine.goal(a,1);a.events.push('90+3′ • Đội bạn tận dụng lợi thế hơn người.')}
  }
 }
 // V0.9.1: đá tiếp khi kiệt sức tăng nguy cơ chấn thương, xin rời sân khi mệt thì giảm.
 const st=nine?matchEngine.stamina(a):100,scale=!nine?1:a.track.out?.[1]===0?.6:!a.off&&st<30?1.5:1
 const result=exertion(0,a.early,scale)
 if(a.plan)medical().load=Math.min(100,medical().load+tacticalCost(a)-(a.start?72:36))
 if(result){
  a.events.push(result)
  if(!a.early||injury().day===g.day)a.off=true
 }
}
const doctorFee=()=>Math.ceil(g.deal.wage*.4)
function recover75(action){
 const p=injury()
 if(!hurting()||L().live||finished()||g.h>=22)return
 const left=p.until-g.day
 if(action===1){
  if(p.cost||g.wallet<doctorFee()||left<2)return
  p.cost=doctorFee()
  ledger('Bác sĩ riêng',-p.cost)
  p.until-=Math.min(left-1,Math.ceil(left*.25))
 }else{
  if(p.lastSession===g.day||g.e<10||left<2||p.rehab>=Math.ceil(diagnoses[p.type][2]/4))return
  p.rehab++;p.lastSession=g.day;p.until--;g.e-=10
 }
 g.h++;note('Dự kiến trở lại • '+healthDate(p.until));render();medicalHub()
}
function riskReturn(){
 if(!canRisk())return
 modal('Ra sân trước hạn?',board('VS')+'<p>Chỉ áp dụng trận này. Nguy cơ tái phát 35%. Nếu tái phát, bạn phải điều trị lại từ đầu. Chấn thương nặng có thể tiếp tục giảm thể chất và tiềm năng.</p>'+choice('Thi đấu trước hạn','Tự xử lý tình huống','kick(false,true)')+choice('Tiếp tục nghỉ','Để đội tự thi đấu','kick(true)'))
}
function medicalStyle(i){
 if(!L().live&&!g.retired&&[0,1,2].includes(i)){medical().style=i;render();medicalHub()}
}
function healthHistory(){
 const h=medical()
 const rows=[...h.injuries.map(p=>[p.day,diagnoses[p.type][0],({match:'Thi đấu',training:'Tập luyện',relapse:'Tái phát',camp:'Sau tập trung ĐT'})[p.source]+' • '+(p.until-p.day)+' ngày • '+p.rehab+' buổi phục hồi'+(p.cost?' • Bác sĩ '+pounds(p.cost):'')+(p.early?' • Ra sân sớm':'')]),
 ...h.cards.map(c=>[c.day,cardNames[c.type],contestName(c.key)+' • '+pounds(c.fine)+(c.ban?' • Treo giò '+c.ban+' trận':'')]),
 ...h.missed.map(m=>[m.day,'Vắng mặt • '+esc(m.rival),contestName(m.key)+' • '+m.reason])]
 wModal('Bệnh án & kỷ luật',mini('← Y tế','medicalHub()')+(rows.sort((a,b)=>b[0]-a[0]).map(([d,title,text])=>'<div class=log><small>'+healthDate(d)+'</small><div>'+title+'</div><small>'+text+'</small></div>').join('')||'<p>Chưa có sự kiện.</p>'))
}
function medicalHub(){
 if(!pro())return wallpaper()
 const h=medical(),p=injury(),out=hurting(),left=out?p.until-g.day:0
 const yellow=h.cards.reduce((n,c)=>n+[1,2,0][c.type],0),red=h.cards.filter(c=>c.type>0).length
 const unavailable=!!L().live||finished()||g.h>=22||left<2
 const status=g.retired?'Đã giải nghệ':out?diagnoses[p.type][0]:absence()||(limitedReturn()?'Trở lại từ ghế dự bị':'Sẵn sàng')
 const keys=[...new Set(['L'+pro(),'C'+pro(),...(quotas[pro()]?['C0']:[]),'N',...Object.keys(h.rules).filter(banned)])]
 const hero='<div class="card med75"><small>✚ &nbsp; PHÒNG Y TẾ • '+g.age+' TUỔI</small><h2>'+status+'</h2>'+
 (out?diagnoses[p.type][1]+' • Còn '+left+' ngày • '+healthDate(p.until)+'<progress max="'+diagnoses[p.type][2]+'" value="'+(diagnoses[p.type][2]-left)+'"></progress>':g.retired?'Hồ sơ toàn sự nghiệp':'Tải vận động '+fitLoad()+'/100 • Nguy cơ chấn thương khi thi đấu hiện tại '+injuryRisk().toFixed(1)+'%')+'</div>'
 const history=choice('Bệnh án & kỷ luật','Nghỉ '+h.missed.length+' trận • '+h.injuries.length+' chấn thương • '+yellow+' vàng • '+red+' đỏ','healthHistory()')
 const checkup=g.retired?'':'<details><summary>Khám thể lực • Miễn phí</summary>'+
  '<p>Năng lượng '+g.e+'/100 • Thể chất '+mean(g.attr[4]).toFixed(1)+'/99 • Tải vận động '+fitLoad()+'/100</p>'+
  (finished()?'<p>Đã kết thúc mùa giải.</p>':'<p>'+healthDate(matchDay())+' • '+contestName(contest())+' • '+(absence()||(limitedReturn()?'Chỉ thi đấu dự bị':'Đủ điều kiện thi đấu'))+'</p>')+
  (out?'<p>'+diagnoses[p.type][0]+' từ '+healthDate(p.day)+'. CLB dự kiến cho tập lại ngày '+healthDate(p.until)+'.</p>':'<p>'+(fitLoad()>50||g.e<60?'Nên nghỉ để giảm tải.':'Có thể tập luyện bình thường.')+' Mỗi ngày giảm 10 điểm tải. Tuổi, thể lực và lịch thi đấu dày ảnh hưởng nguy cơ chấn thương.</p>')+
  (p?.type>=2?'<p>Chấn thương nặng làm giảm thể chất và tiềm năng. HLV chỉ cho vào sân từ ghế dự bị trong 14 ngày sau khi hồi phục.</p>':'')+'</details>'
 const treatment=out?'<p>CLB tự điều trị miễn phí mỗi ngày. Không tập nặng khi chấn thương. Có thể xin ra sân trong ¼ thời gian cuối với 35% nguy cơ tái phát.</p>'+
 (canRisk()?choice('Xin ra sân sớm','Xem rủi ro trước khi quyết định','riskReturn()'):'')+
 choice(p.cost?'Đã thuê bác sĩ riêng':'Thuê bác sĩ riêng • '+pounds(doctorFee()),'Giảm 25% thời gian còn lại • 1 giờ • Một lần'+(g.wallet<doctorFee()&&!p.cost?' • Thiếu tiền':''),'recover75(1)',unavailable||p.cost||g.wallet<doctorFee())+
 choice('Phục hồi chức năng • '+p.rehab+' / '+Math.ceil(diagnoses[p.type][2]/4),'Giảm 1 ngày • 1 giờ • −10 năng lượng • Một lần/ngày','recover75(0)',unavailable||p.lastSession===g.day||g.e<10||p.rehab>=Math.ceil(diagnoses[p.type][2]/4)):''
 const rules=keys.map(k=>'<div class="row log"><span>'+contestName(k)+'</span><b class="'+(banned(k)?'warm':'mint')+'">'+(banned(k)?'Nghỉ '+banned(k)+' trận':(h.rules[k]?.yellow||0)+' / '+cardLimit(k)+' vàng')+'</b></div>').join('')
 const styles=['Thận trọng','Cân bằng','Quyết liệt'].map((name,i)=>'<button class="wMini '+(h.style===i?'selected':'')+'" onclick="medicalStyle('+i+')" '+(L().live?'disabled':'')+'>'+name+'</button>').join('')
 wModal('Y tế & kỷ luật',hero+checkup+treatment+history+(g.retired?'':'<p class=tag>TRANH CHẤP</p><div class=wMenu>'+styles+'</div><small>'+['Giảm nguy cơ thẻ, −3 điểm % thành công.','Tỷ lệ xử lý và nguy cơ thẻ chuẩn.','Tăng nguy cơ thẻ, +3 điểm % thành công.'][h.style]+'</small>'+rules+
 '<details><summary>Luật thẻ phạt</summary><p>Đủ số thẻ vàng ở từng giải hoặc hai vàng trong trận sẽ nghỉ một trận. Đỏ trực tiếp nghỉ hai trận. Phạt 2%, 15% hoặc 30% lương tuần và trừ 1, 7 hoặc 12 điểm HLV. Sang mùa xóa thẻ tích lũy, giữ án chưa chấp hành. Đội tuyển tính chung các trận quốc tế.</p></details>'))
}
function unavailableFixture(){
 return modal('Vắng mặt • '+absence(),board('VS')+'<p>Đội sẽ tự thi đấu. Bạn không được tính lần ra sân, điểm trận hay thưởng cá nhân.</p>'+
 (canRisk()?choice('Xin ra sân sớm','35% nguy cơ tái phát','riskReturn()'):'')+
 choice('Mô phỏng trận đấu','Theo dõi kết quả','kick(true)')+choice('Y tế & kỷ luật','Kiểm tra tình trạng','medicalHub()'))
}
function missedFixture(reason){
 const key=contest(),cup=nextCup(),nt=nextNT(),rival=nextRival()
 const h=medical(),m=M()
 if(banned(key))h.rules[key].ban--
 h.missed.push({day:g.day,key,rival,reason})
 let line,paid=0
 if(nt){
  nt.missed=reason
  ntSim(nt,ntKO(nt))
  line=ntLine(nt)
  if(ntFinal(nt)&&ntWinner(nt)===0&&ntSeason().games.some(x=>x.rating!=null)){
   nt.title=true;g.trophies++;lifeEvent('Cùng Việt Nam vô địch '+ntCups[nt.kind??'world'].name+'!')
  }
 }else if(cup){
  const {c,m:game}=cup
  cupComplete(c)
  line=cupLine(game)
  if(g.cups.all[c].champ===cupId()&&g.cups.log.some(x=>x.c===c)){
   g.cups.absentTitles??=[]
   g.cups.absentTitles.push(c)
   g.trophies++;lifeEvent('Vô địch '+cupNames[c]+' • '+homeClub())
  }
 }else{
  const games=pairs(round()).map(([u,v])=>[u,v,...leagueGoals(u,v)])
  const [u,v,x,y]=games.find(([u,v])=>u===L().team||v===L().team)
  line=clubs[u]+' '+x+' – '+y+' '+clubs[v]
  L().rounds.push({games,missed:reason,start:false,rating:null,hits:0,events:[reason]})
  const champ=leagueDone()&&rank()===1
  if(champ){g.trophies++;lifeEvent('Vô địch '+title()+' • '+homeClub())}
  paid=bank(g.deal.wage+(champ?g.deal.cup:0),'Vòng '+round()+' • Vắng mặt'+(champ?' • Vô địch':''))
  if(m.ad&&m.ad.end<=round())expireAd()
 }
 delete m.cupFacts
 m.questions=m.questions.filter(q=>q.type!=='post')
 m.promise=null;m.last={line,swing:0};m.absent=true
 article(contestName(key),line,g.name+' vắng mặt. '+reason+'.')
 note(reason+' • '+line)
 g.h=17
 syncNT()
 if(!finished()){g.day++;morning()}
 syncCups()
 if(batch)return
 render()
 modal('Kết quả • '+reason,'<p class=mint>'+line+'</p>'+(paid?'<p>Thực nhận '+pounds(paid)+'</p>':'')+choice('Y tế & kỷ luật','Xem thời gian nghỉ','medicalHub()')+(finished()?choice('Tổng kết mùa','Xem kết quả','summary()'):''))
}
function validateMedical(p){
 const h=p.medical
 if(h==null)return
 const valid=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
 const key=k=>typeof k==='string'&&/^(N|L[1-9]|C[0-9])$/.test(k)
 if(!p.league?.country||h.season!==p.league.opening||!valid(h.load,100)||!valid(h.style,2)||!valid(h.last,p.day)||!h.rules||typeof h.rules!=='object'||Array.isArray(h.rules))throw Error()
 for(const [k,r] of Object.entries(h.rules))if(!key(k)||!valid(r.yellow,cardLimit(k)-1)||!valid(r.ban,2))throw Error()
 for(const list of [h.injuries,h.cards,h.missed]){
  if(!Array.isArray(list)||list.length>3000)throw Error()
  list.forEach((x,i)=>{if(!valid(x.day,p.day)||i&&x.day<list[i-1].day)throw Error()})
 }
 h.injuries.forEach((x,i)=>{
  if(!valid(x.type,3)||!['training','match','relapse','camp'].includes(x.source)||!valid(x.until-x.day,diagnoses[x.type][2])||!valid(x.rehab,Math.ceil(diagnoses[x.type][2]/4))||!valid(x.cost,1e10))throw Error()
  if(i&&h.injuries[i-1].until>x.day)throw Error()
  for(const d of [x.early,x.lastSession])if(d!=null&&(!valid(d,p.day)||d<x.day||d>x.until))throw Error()
  if(x.fan!=null&&(!Number.isSafeInteger(x.fan)||x.fan<1))throw Error()
 })
 for(const x of h.cards)if(!key(x.key)||!valid(x.type,2)||!valid(x.ban,2)||!valid(x.fine,1e10))throw Error()
 for(const x of h.missed)if(!key(x.key)||typeof x.rival!=='string'||!['Treo giò','Chấn thương','Chấn thương và treo giò','Tập trung AFF Cup','Điều khoản CLB chủ quản','Thi đấu cho đội trẻ'].includes(x.reason))throw Error()
}

