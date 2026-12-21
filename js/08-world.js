// The season calendar and player IDs use the order in this catalog. Append new competitions at the end.
const countries=['Việt Nam','Anh','Tây Ban Nha','Ý','Đức','Pháp','Bồ Đào Nha','Hà Lan','Ả Rập Xê Út','Việt Nam']
const flags=['','ENG','ESP','ITA','GER','FRA','POR','NED','KSA','VIE']
const accents=['','#ba8cff','#ff7065','#57a3ff','#ff696a','#c1ef55','#77dfca','#ffa053','#61d8ae','#ffd970']
const taxes=[0,.32,.35,.34,.33,.37,.28,.31,.05,.15],living=[0,1600,1300,1250,1350,1450,940,1250,1150,340]
const payScale=[1,1,.93,.8,.79,.73,.45,.44,1.35,.056]
const cityList=[null,null,null]
function registerLeague(name,clubsText,ab,colorsText,cityText){
 leagues.push(name);teams.push(clubsText.split('|'));shorts.push(ab.split(' '));kits.push(colorsText.split(' ').map(s=>'#'+s));cityList.push(cityText.split('|'))
}
registerLeague('Serie A','Inter Milan|Napoli|Juventus|AC Milan|Atalanta|Roma|Lazio|Fiorentina|Bologna|Como|Torino|Udinese|Genoa|Sassuolo|Parma|Cagliari|Verona|Lecce|Pisa|Cremonese','INT NAP JUV MIL ATA ROM LAZ FIO BOL COM TOR UDI GEN SAS PAR CAG VER LEC PIS CRE','154bad 259bdc 232536 d92331 1362c4 96202b 6fc3eb 7842af b61f3e 0d6fed 841c37 363847 b72f39 16814c f4c332 a62439 2957b6 f5b51a 1a5ab0 e84249','Milano|Napoli|Torino|Milano|Bergamo|Roma|Roma|Firenze|Bologna|Como|Torino|Udine|Genova|Sassuolo|Parma|Cagliari|Verona|Lecce|Pisa|Cremona')
registerLeague('Bundesliga','Bayern Munich|Dortmund|Leverkusen|RB Leipzig|Frankfurt|Stuttgart|Freiburg|Wolfsburg|Mainz|Werder Bremen|Mönchengladbach|Hoffenheim|Union Berlin|Augsburg|Hamburg|Köln|St. Pauli|Heidenheim','BAY BVB LEV RBL SGE VFB SCF WOB M05 SVW BMG TSG FCU FCA HSV KOE STP HDH','e31a38 ffc620 d51d27 e4efff 191f2d e14750 d52b41 60b530 d72a4b 27966b 258052 1874c5 c42338 377a42 2467cc e4efff 71483b c5213a','Munich|Dortmund|Leverkusen|Leipzig|Frankfurt|Stuttgart|Freiburg|Wolfsburg|Mainz|Bremen|Mönchengladbach|Sinsheim|Berlin|Augsburg|Hamburg|Köln|Hamburg|Heidenheim')
registerLeague('Ligue 1','Paris Saint-Germain|Marseille|Monaco|Lille|Lyon|Nice|Lens|Strasbourg|Rennes|Brest|Toulouse|Nantes|Auxerre|Paris FC|Lorient|Angers|Metz|Le Havre','PSG OM ASM LIL OL NIC RCL RCS REN BRE TFC NAN AUX PFC LOR ANG MET HAC','153870 58b6e6 e32b42 cf1039 e4efff b72237 f1b936 2681ce bd233e e63746 7741b8 ffcb33 4269cc 172954 f47938 313646 882740 56a2ce','Paris|Marseille|Monaco|Lille|Lyon|Nice|Lens|Strasbourg|Rennes|Brest|Toulouse|Nantes|Auxerre|Paris|Lorient|Angers|Metz|Le Havre')
registerLeague('Liga Portugal','Benfica|Sporting CP|Porto|Braga|Vitória Guimarães|Santa Clara|Famalicão|Estoril|Casa Pia|Moreirense|Rio Ave|Nacional|Arouca|Gil Vicente|Estrela Amadora|Alverca|Tondela|AVS','BEN SCP POR BRA VIT SCL FAM EST CAS MOR RIO NAC ARO GIL AMA ALV TON AVS','dd293c 199451 1957cf eb2b43 e4efff e32c34 3073d6 f9bd22 323646 329e71 237f51 1b2936 f6bd24 e23947 278a62 3858bd f5be33 e52943','Lisboa|Lisboa|Porto|Braga|Guimarães|Ponta Delgada|Famalicão|Estoril|Lisboa|Moreira|Vila do Conde|Funchal|Arouca|Barcelos|Amadora|Alverca|Tondela|Aves')
registerLeague('Eredivisie','PSV|Ajax|Feyenoord|AZ Alkmaar|Twente|Utrecht|Go Ahead Eagles|Heerenveen|Groningen|NEC Nijmegen|Sparta Rotterdam|Fortuna Sittard|PEC Zwolle|Heracles|Excelsior|Volendam|NAC Breda|Telstar','PSV AJA FEY AZ TWE UTR GAE HEE GRO NEC SPA FOR PEC HER EXC VOL NAC TEL','e8313e cc1036 ed3048 da3044 e22536 d63742 f7ad1d 2f5bc8 219868 238658 e63246 e9bd24 306ccd 272f3c c2253d f98724 eac532 e4efff','Eindhoven|Amsterdam|Rotterdam|Alkmaar|Enschede|Utrecht|Deventer|Heerenveen|Groningen|Nijmegen|Rotterdam|Sittard|Zwolle|Almelo|Rotterdam|Volendam|Breda|Velsen')
registerLeague('Saudi Pro League','Al Hilal|Al Nassr|Al Ittihad|Al Ahli|Al Qadsiah|Al Shabab|Al Ettifaq|Al Taawoun|NEOM|Al Fateh|Al Khaleej|Al Fayha|Al Riyadh|Damac|Al Hazem|Al Kholood|Al Najma|Al Okhdood','HIL NAS ITT AHL QAD SHA ETT TAA NEO FAT KHA FAY RIY DAM HAZ KHO NAJ OKH','1b59e9 ffca24 f4bb22 1a925d c7313d e4efff 209357 eac427 2864db 2879b6 ecc331 f47735 c13545 ec273b f4bf23 209658 319166 215ab0','Riyadh|Riyadh|Jeddah|Jeddah|Khobar|Riyadh|Dammam|Buraidah|Tabuk|Al Hofuf|Saihat|Al Majmaah|Riyadh|Khamis Mushait|Ar Rass|Ar Rass|Unaizah|Najran')
registerLeague('V.League','Thép Xanh Nam Định|Công An Hà Nội|Hà Nội FC|Thể Công Viettel|Becamex TP.HCM|Hải Phòng FC|Đông Á Thanh Hóa|Hoàng Anh Gia Lai|Hồng Lĩnh Hà Tĩnh|Công An TP.HCM|SHB Đà Nẵng|Sông Lam Nghệ An|Quảng Nam|Cần Thơ FC','NĐ CAHN HN TCV BCM HP TH HAGL HT CATP ĐN SLNA QN CT','ffbe21 e21a36 7544be d72b37 235fe0 d62230 f2bf24 e4efff 971d2d db2338 e8752b efbc21 3165ce 19a075','Nam Định|Hà Nội|Hà Nội|Hà Nội|TP. Hồ Chí Minh|Hải Phòng|Thanh Hóa|Pleiku|Hà Tĩnh|TP. Hồ Chí Minh|Đà Nẵng|Vinh|Tam Kỳ|Cần Thơ')
const compIds=leagues.slice(1).map((_,i)=>i+1)
const lengthOf=c=>2*(teams[c].length-1)
function schedule(c,r){
 const a=teams[c].map((_,i)=>i),n=a.length
 for(let j=0;j<r%(n-1);j++)a.splice(1,0,a.pop())
 return a.slice(0,n/2).map((id,i)=>(r+i)%2?[a[n-1-i],id]:[id,a[n-1-i]])
}
function clubBase(c,i){
 return ([89,88,87,84,83,82,81,80,79,78,78,77,77,76,75,75,74,73,72,71][i]||70)+[0,0,0,-2,-2,-3,-6,-7,-8,-24][c]-(c>=6&&i>3?4:0)
}
const yearNo=()=>Math.floor((L()?.opening||0)/364)
const W=()=>g.world
let universe=null,phonePg=0
function seeded(x){
 return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}
}
function ensureWorld(){
 if(!W()){
  g.world={seed:Math.floor(Math.random()*2147483646)+1,favs:[],past:[],legacy:{}}
  for(let p of g.people?.all||[])if(p.role==='team'){
   for(let c of compIds){
    let t=teams[c].indexOf(p.club)
    if(t<0)continue
    let id=c+'-'+t,list=W().legacy[id]??=[]
    if(list.length<15)list.push([p.name,p.age-yearNo()])
   }
  }
 }
 prestige196.ensure()
 ensureTransfers()
 if(universe?.owner!==g||universe.year!==yearNo()){
  universe={owner:g,year:yearNo(),data:[],ratings:{},shapes:{}}
 }
}
const nameSets=[null,
 ['Oliver Jack Theo Henry Jude Sam Ezra Felix Ethan Harry Cole Finn Archie Charlie Louis Lewis George Max Toby James Mason Joe Adam Noah', 'Walker Ross Mills Baker Evans Wilson Allen King Fox Cooper Webb Bell Grant Young Lane Brooks Green Wood Cook Wright Owen Clarke Hart Reed'],
 ['Diego Mateo Carlos Martín Iker Juan Pablo Luis Marco Mario Álvaro David Joel Miguel Dani Hugo Pedro Adrián Saúl Sergio Leo Jorge Rubén Nico','Luna Ortiz Díaz Reyes Gil Vega Torres Santos Costa Gómez Vidal León Ríos Pardo Marin López Mesa Serra Cruz Flores Iglesias Ramos Herrera Villa'],
 ['Luca Paolo Enzo Matteo Marco Federico Fabio Nico Davide Giorgio Mario Leonardo Carlo Pietro Sandro Alessandro Riccardo Lorenzo Andrea Simone Luigi Gianni Bruno Elio','Rossi Villa Riva Moretti Esposito Romano Ricci Gallo Russo Greco Ferri Conti Lombardi Costa Bianchi Marino Caruso Leone Mancini Bruno Serra Sala Fontana DeLuca'],
 ['Felix Elias Leon Timo Jonas Finn Jan Thomas Niklas Moritz Luca Nico Tim Florian Paul Julian Kai Max Noah Theo Ben Lukas Lars Robin','Bauer Wolf Koch Weber Klein Wagner Schmidt Fischer Schmid Richter Meyer König Werner Lang Winter Kraus Roth Stark Vogel Kaiser Berg Stein Brandt Müller'],
 ['Louis Hugo Maxime Jules Mathis Léo Lucas Gabin Théo Enzo Rémi Alexis Étienne Paul Noah Amine Axel Antoine Nathan Malik Karim Sami Marc Félix','Martin Petit Bernard Dubois Roy Blanc Fontaine Lefèvre Leroy Simon Moreau Henry Girard Renaud Marchand Robert David Laurent Vidal Fabre Roux Garcia Diallo Laurent'],
 ['João Pedro Gabriel Filipe José Luís Miguel Tomás Tiago Vasco Rodrigo Gonçalo Diogo Matias Rafael Daniel Nuno Paulo Bruno Afonso Hugo David André Marcos','Silva Santos Costa Sousa Pereira Gomes Pinto Fernandes Martins Ferreira Alves Lima Almeida Lopes Ribeiro Melo Neto Ramos Castro Rocha Duarte Correia Nunes Gomes'],
 ['Bram Finn Luuk Daan Bas Gijs Max Noah Sem Tim Jens Mees Jan Lars Ruben Joris Niels Teun Levi Sven Rik Thijs Cas Stijn','de_Vries Jansen Visser Smit de_Jong Kok Mulder de_Boer Peters Bakker Vos van_Dijk Bos Meijer Jacobs de_Wit van_Dam de_Groot Blom Vermeer Maas Hendriks van_Rijn Willems'],
 ['Salem Ali Omar Abdullah Faisal Hassan Ahmed Yasser Nasser Fahad Khalid Mohammed Bader Sultan Saad Abdulaziz Nawaf Rayan Saud Talal Zaid Abdullah Adel Sami','Al_Hassan Al_Salem Al_Otaibi Al_Harbi Al_Ghamdi Al_Shehri Al_Nasser Al_Yami Al_Mutairi Al_Anazi Al_Malki Al_Zahrani Al_Asiri Al_Omar Al_Fahad Al_Mousa Al_Salem Al_Mohammed Al_Zaid Al_Ali Al_Saad Al_Jaber Al_Sultan Al_Rashid'],
 ['Nguyễn Trần Phan Lê Đặng Đỗ Vũ Hồ Bùi Dương Hoàng Huỳnh Cao Võ Tạ Mai Phạm Lý Vương Đinh Trương Hà Ngô Lâm','Hải Tuấn Long Anh Tài Hưng Minh Dũng Huy Khang Phúc Sơn Nam Toàn Quân Vinh Phong Tâm Đức Kiên Hiếu Bảo Hoàng Khánh']
].map(a=>a?.map(s=>s.split(' ')))
const shirtNums=[1,2,3,4,5,6,8,10,7,9,11,12,13,14,15,16,17,18,19,20,21,22,23,24]
function shapeFor(t){
 let i=t%4
 return universe.shapes[i]??=formation(i)
}
function formation(t){
 const i=t%4
 return [3,...tactics[i].split('-').flatMap((num,j)=>Array(+num).fill(j===0?2:j===tactics[i].split('-').length-1?0:1)),3,2,1,0,2,2,1,1,0,0,1,2,3]
}
function originalPlayer(c,t,k,year,batchYear){
 const id=batchYear*100000+c*10000+t*100+k
 const old=W().legacy[c+'-'+t]?.[k]
 const baseAge=old?.[1]??(17+(id*13+W().seed)%18)
 const gen=batchYear||Math.floor((baseAge+transferData().start-16)/24)
 const age=batchYear?16+year-batchYear:baseAge+year-gen*24
 const rng=seeded(W().seed+Math.imul(id,2654435761)+gen*312451)
 const nation=rng()<.76?c:1+Math.floor(rng()*9),pos=shapeFor(t)[k]
 const [a,b]=nameSets[nation]
 const firstName=a[Math.floor(rng()*a.length)],lastName=b[Math.floor(rng()*b.length)]
 let middle=nation===9?pickMiddle(id):'';if(middle===firstName||middle===lastName)middle=pickMiddle(id+1)
 let name=old&&gen===0?old[0]:[firstName,middle,lastName===firstName?b[(b.indexOf(lastName)+1)%b.length]:lastName].filter(Boolean).join(' ').replaceAll('_',' ')
 const peak=limit(clubBase(c,t)+(k<11?3:k<16?0:-4)+Math.floor(rng()*11)-6)
 const pot=limit(peak+Math.floor(batchYear?Math.pow(rng(),2)*9:rng()*6))
 const o=limit((batchYear?pot:peak)-Math.max(0,23-age)*(batchYear?3:2)-Math.max(0,age-(pos===3?34:31))*2)
 const h=(pos===3?185:pos===2?178:167)+Math.floor(rng()*16)
 const foot=rng()<.07?'Cả hai':rng()<.28?'Trái':'Phải'
 const worth=Math.round(100*Math.pow(1.124,o-56)*Math.max(.1,1-Math.max(0,age-26)*.068)*worth195.youth(age))*10000
 return {id,c,t,k,name,nation,pos,age,o,pot,h,kg:h-108+Math.floor(rng()*13),foot,worth,gen,apps:0,goals:0,assists:0,clean:0,points:0}
}
function pickMiddle(id){return ['Văn','Minh','Quang','Duy','Đức','Gia','Hữu','Hoàng','Đình','Thành','Khải'][(id+W().seed)%11]}
function worldStrength(c,t){
 if(!c||!universe||universe.owner!==g)return clubBase(c,t)
 return universe.ratings[c*100+t]??=Math.round(mean(Array.from({length:11},(_,k)=>playerInfo(c,t,k).o)))
}
function makeLeague(c){
 let all=teams[c].map((name,t)=>{
  let squad=Array.from({length:24},(_,k)=>playerInfo(c,t,k))
  if(c===pro()&&t===L().team)squad.push({id:0,c,t,k:24,name:g.name,nation:9,pos:g.pos,age:g.age,o:ovr(),salary:g.deal.wage,worth:value(),apps:0,goals:0,assists:0,clean:0,points:0})
  // V0.11.2: suất đóng băng ở CLB nửa đầu mùa sau kỳ chuyển nhượng mùa đông.
  else{const old=winter112.frozen(c,t);if(old)squad.push(old)}
  return {name,id:t,w:0,d:0,l:0,gf:0,gd:0,pts:0,squad,power:worldStrength(c,t)}
 })
 return {c,all,rounds:[],players:all.flatMap(t=>t.squad)}
}
function lineupStats(team,scored,conceded,rnd,record,style,best){
 const user=team.squad[24]
 if(user&&record?.shape!=null)style=record.shape
 const side=style==null?team.squad.slice(0,11):eleven(team.squad,style)
 if(style!=null){
  const bench=team.squad.slice(0,24).filter(p=>p.pos!==3&&!side.includes(p))
  for(let i=0;i<2;i++)side.push(bench.splice(Math.floor(rnd()*bench.length),1)[0])
 }else{
  // Keep the original RNG sequence when replaying pre-76 seasons.
  if(rnd()<.55){let i=1+Math.floor(rnd()*10),sub=team.squad.slice(11,24).filter(p=>p.pos===side[i].pos);side[i]=sub[Math.floor(rnd()*sub.length)]}
  for(let j=0;j<2;j++){
   let k=11+Math.floor(rnd()*13)
   if(!side.includes(team.squad[k])&&team.squad[k].pos!==3)side.push(team.squad[k])
  }
 }
 if(user&&record&&!record.missed){
  if(record.start)side[style==null?side.findIndex(p=>p.pos===user.pos):starterSlot(side.slice(0,11))]=user
  else side.push(user)
 }
 let field=side.filter(p=>p.id>0&&p.pos!==3)
 let finish=field.flatMap(p=>Array([7,3,1][p.pos]).fill(p)),assist=field.flatMap(p=>Array([3,6,2][p.pos]).fill(p))
 let events=[]
 for(let i=0;i<scored;i++){
  let own=user&&record&&!record.missed&&i<record.hits
  // V0.18.6: bàn của tiền vệ (sau các bàn kiến tạo), hậu vệ, thủ môn lưu ở record.gl.
  const off=user?.pos===1?record?.hits||0:0,mine=user&&record&&!record.missed&&user.pos>0&&i>=off&&i<off+(record.gl||0)
  let shooter=own&&user.pos===0||mine?user:finish[Math.floor(rnd()*finish.length)]
  // V0.13.2: tiền đạo có số kiến tạo thật từ trận, các bàn tiếp theo sau bàn của bạn là bàn bạn kiến tạo.
  const made=user&&record&&!record.missed&&user.pos===0&&i>=record.hits&&i<record.hits+(record.ast||0)
  let helper=own&&user.pos===1||made?user:rnd()<.77?assist[Math.floor(rnd()*assist.length)]:null
  if(helper===shooter)helper=null
  shooter.goals++;if(helper)helper.assists++
  events.push([shooter,helper])
 }
 for(let p of side){
  p.apps++
  if(!conceded&&p.pos>=2)p.clean++
  let bonus=events.reduce((n,[a,b])=>n+(a===p?1.15:b===p?.7:0),0)
  const mark=p.id<=0?record.rating:Math.min(10,Math.max(3,5.5+rnd()*1.8+bonus+(scored>conceded?.55:0)+(p.pos>=2?(conceded?-.25*conceded:.9):0)))
  p.points+=mark
  if(best&&mark>best[1]){best[0]=p.name;best[1]=mark}
 }
 return events
}
function runWeek(d){
 let c=d.c,r=d.rounds.length,rng=seeded(W().seed+Math.imul((yearNo()+1)*11111+c*101+r,194891))
 let results=[]
 // V0.11.2: kết quả thật lấy từ giải hiện tại hoặc nửa đầu mùa ở giải cũ, bản ghi cầu thủ theo từng đội.
 let fixed=winter112.games(c,r),real=c===pro()?L().rounds[r]:null
 for(let [a,b] of schedule(c,r)){
  let A=d.all[a],B=d.all[b],plan=tacticalSeason()?duel(c*100+a,c*100+b):null,diff=A.power-B.power+(plan?.edge||0)
  const rollGoals=v=>[0,1,2,3,4].filter(()=>rng()<Math.max(.07,Math.min(.66,v))).length
  let x=rollGoals(.292+.008*diff),y=rollGoals(.245-.008*diff)
  if(fixed){
   const match=fixed.find(m=>m[0]===a&&m[1]===b)
   if(match){x=match[2];y=match[3]}
  }
  let notes=[],best=real&&(a===L().team||b===L().team)?["",0]:null
  for(let [side,u,v] of [[A,x,y],[B,y,x]]){
   side.gf+=u;side.gd+=u-v;side[u>v?'w':u===v?'d':'l']++;side.pts+=u>v?3:u===v?1:0
   notes.push(lineupStats(side,u,v,rng,winter112.record(c,side.id,r),side===A?plan?.us:plan?.them,best))
  }
  results.push({a,b,x,y,notes,best})
 }
 d.rounds.push(results)
}
function seasonData(c,finish=false){
 let d=universe.data[c]??=makeLeague(c)
 const count=finish?lengthOf(c):!L()?0:pro()?Math.floor(round()*lengthOf(c)/total()):round()
 while(d.rounds.length<count)runWeek(d)
 if(c===pro()){let p=d.all[L().team].squad[24];p.o=ovr();p.worth=value();p.salary=g.deal.wage;p.age=g.age}
 return d
}
function leagueRows(d){return [...d.all].sort((a,b)=>b.pts-a.pts||b.gd-a.gd||b.gf-a.gf||a.name.localeCompare(b.name,'vi'))}
function leaderList(d,key){return d.players.filter(p=>key!=='clean'||p.pos===3).slice().sort((a,b)=>b[key]-a[key]||b.o-a.o||a.id-b.id)}
function advanceWorld(){
 if(!W()||!L())return
 for(let c of compIds)seasonData(c)
}
function archiveWorld(){
 if(!W()||W().past.at(-1)?.year===yearNo())return
 const data=compIds.map(c=>{
  let d=seasonData(c,true),r=leagueRows(d)[0],top=leaderList(d,'goals')[0]
  return [r.id,r.pts,top.name,top.goals,top.t]
 })
 W().past.push({year:yearNo(),data})
}
function wModal(title,html){
 modal(title,'<section class="world7">'+html+'</section>')
}
const emblem=(c,t)=>`<span class="badge" style="--color:${kits[c][t]}">${shorts[c][t]}</span>`
const mini=(s,fn)=>`<button class="wMini" onclick="${fn}">${s}</button>`
const pathHome=()=>mini('← Thế giới','worldHome()')
const yr=()=>2027+yearNo()
function leaguePicker(play=false){
 return '<div class="wGrid">'+compIds.map(c=>{
 let d=play?null:seasonData(c),leader=d?.rounds.length?leagueRows(d)[0]:null
 return `<button class="division" style="--accent:${accents[c]}" onclick="${play?'selectTeam':'leagueView'}(${c})"><small>${flags[c]} &nbsp; / &nbsp; ${countries[c]}</small><strong>${leagues[c]}</strong><small>${teams[c].length} CLB • ${play?'':(d.rounds.length+'/')}${lengthOf(c)} vòng</small>${leader?'<span>1 &nbsp; '+leader.name+' · '+leader.pts+'đ</span>':''}</button>`
 }).join('')+'</div>'
}
function mySeasonCard(){
 const d=seasonData(pro()),p=findPlayer(0),key=['goals','assists','clean','clean'][p.pos]
 const list=leaderList(d,key).filter(q=>p.pos!==2||q.pos===2)
 const place=1+list.filter(q=>q[key]>p[key]).length
 const label=['bàn thắng','kiến tạo','trận sạch lưới','trận sạch lưới'][p.pos]
 return choice(esc(p.name)+' • '+p[key]+' '+label,(p[key]?'Hạng '+place+(p.pos===2?' trong nhóm trung vệ':'')+' • ':'')+leagues[pro()]+' • Xem hồ sơ','dossier(0)')
}
function worldHome(){
 let current=pro()||9
 const n=compIds.reduce((v,c)=>v+seasonData(c).rounds.length*teams[c].length/2,0)
 wModal('Thế giới bóng đá',`<div class=wHero><svg viewBox="0 0 140 140"><g transform="rotate(30 70 70)" fill="none" stroke="#7afbdd" stroke-width="1"><circle cx="70" cy="70" r="65"/>${[20,38,53,62].map(x=>'<ellipse cx="70" cy="70" rx="'+x+'" ry="65"/><ellipse cx="70" cy="70" rx="65" ry="'+x+'"/>').join('')}</g></svg><span class=tag>MÙA ${yr()} / ${String(yr()+1).slice(-2)}</span><h2>${digits(n)} trận đã đấu</h2><small>9 giải • 164 CLB • 3.936 cầu thủ mô phỏng</small></div>
 ${L()?choice('Đấu cúp','Champions League • 9 cúp quốc gia','cupHub()'):''}
 ${honourLink()}
 ${choice('Danh tiếng CLB','Top 50 thế giới • Xếp hạng từng giải','prestige196.show()')}
 ${choice('Chuyển nhượng','Tin đồn • Thương vụ • Học viện','marketHub()')}
 ${pro()?mySeasonCard():''}
 <div class=wMenu>${mini('Cầu thủ','scout()')}${mini('Theo dõi '+W().favs.length,'scout(1)')}${mini('Lịch sử','worldPast()')}</div>
 ${pro()?choice('Đội của bạn • '+homeClub(),title()+' • Hạng '+rank()+' • Mở đội hình','clubView('+current+','+L().team+')'):''}
 <p class=tag>GIẢI VÔ ĐỊCH QUỐC GIA</p>${leaguePicker()}
 <p><small>Danh sách CLB, đội hình và lịch thi đấu giả lập. Các giải tiến theo tỷ lệ số vòng đã chơi. Khi bạn ở U17, mỗi vòng tương ứng một tuần. Phần còn lại được tính khi kết mùa.</small></p>`)
}
function worldPast(){
 wModal('Lịch sử các giải',pathHome()+(W().past.length?W().past.slice().reverse().map((s,j)=>`<details ${j===0?'open':''}><summary>Mùa ${2027+s.year} / ${2028+s.year}</summary>${s.data.map(([id,points,name,count,t],i)=>`<div class=log><small>${leagues[i+1]}</small><div>${teams[i+1][id]} • ${points} điểm</div><small class=mint>Vua phá lưới • ${esc(name)} (${teams[i+1][t]}) • ${count} bàn</small></div>`).join('')}</details>`).join(''):'<p>Nhà vô địch và vua phá lưới của 9 giải sẽ được ghi lại sau khi kết mùa đầu tiên ở V0.7.</p>'))
}
function leagueView(c,mode=0,r=-1){
 const d=seasonData(c),n=d.rounds.length
 if(r<0)r=Math.max(0,n-1)
 let titleBar=`<div class=row>${pathHome()}<small>${countries[c]} • ${n}/${lengthOf(c)} vòng</small></div><div class=wMenu>${['Bảng điểm','Lịch đấu','Ghi bàn','Kiến tạo','Sạch lưới'].map((s,i)=>`<button class="wMini ${mode===i?'selected':''}" onclick="leagueView(${c},${i})">${s}</button>`).join('')}</div>`
 let html=''
 if(mode===0){
 html='<table><tr><th>#<th>CLB<th>T<th>H<th>B<th>HS<th>Đ</tr>'+leagueRows(d).map((t,i)=>`<tr class="${c===pro()&&t.id===L().team?'mine':''}"><td>${i+1}<td><button class=wLink onclick="clubView(${c},${t.id})">${t.name}</button><td>${t.w}<td>${t.d}<td>${t.l}<td>${t.gd}<td><b>${t.pts}</b></tr>`).join('')+'</table><small>Chạm vào tên CLB để xem đội hình và phong độ. Xếp hạng theo điểm, hiệu số, bàn thắng rồi tên đội.</small>'
 }else if(mode===1){
 html=`<div class=row>${mini('‹','leagueView('+c+',1,'+Math.max(0,r-1)+')')}<select aria-label="Chọn vòng" onchange="leagueView(${c},1,+this.value)">${Array.from({length:lengthOf(c)},(_,k)=>'<option value="'+k+'" '+(k===r?'selected':'')+'>Vòng '+(k+1)+'</option>').join('')}</select>${mini('›','leagueView('+c+',1,'+Math.min(lengthOf(c)-1,r+1)+')')}</div>`
 html+=schedule(c,r).map(([a,b],j)=>{
 const m=d.rounds[r]?.[j],fixture=`<div class=wMatch><span>${teams[c][a]}</span><b>${m?m.x+' – '+m.y:'vs'}</b><span>${teams[c][b]}</span></div>`
 if(!m)return '<div class=log>'+fixture+'</div>'
 return '<details><summary>'+fixture+'</summary>'+m.notes.map((ev,h)=>ev.length?'<p><small>'+teams[c][h?b:a]+'</small><br>'+ev.map(([f,a])=>'<button class=wLink onclick="dossier('+f.id+')">'+esc(f.name)+'</button>'+(a?' <small> • Kiến tạo <button class=wLink onclick="dossier('+a.id+')">'+esc(a.name)+'</button></small>':'')).join('<br>')+'</p>':'').join('')+(!m.x&&!m.y?'<p>Không có bàn thắng.</p>':'')+'</details>'
 }).join('')
 }else{
 let key=['goals','assists','clean'][mode-2]
 let listed=leaderList(d,key).filter(p=>p[key]>0)
 html='<small>'+(mode===4?'Số trận giữ sạch lưới của thủ môn':mode===2?'Vua phá lưới':'Kiến tạo thành bàn')+' • Top 30 • Chỉ tính giải VĐQG</small>'+(pro()?'<button class=wLink onclick="stats161.open('+c+',\''+key+'\',1)">Xem cả cúp ở Thống kê mùa ›</button>':'')+ (listed.slice(0,30).map((p,i)=>playerRow(p,p[key],i+1)).join('')||'<p>Chưa có dữ liệu.</p>')
 }
 wModal(leagues[c],titleBar+html)
}
function playerRow(p,v,num=''){
 return `<button class="athlete ${p.id<=0?'mine':''}" onclick="dossier(${p.id})"><span>${num||codes[p.pos]}</span>${emblem(p.c,p.t)}<span>${esc(p.name)}<small>${teams[p.c][p.t]} • ${codes[p.pos]} • ${p.age} tuổi</small></span><b>${v}</b></button>`
}
function clubView(c,t){
 let d=seasonData(c),team=d.all[t],roster=team.squad.slice().sort((a,b)=>b.o-a.o)
 let form=d.rounds.slice(-5).map(w=>{let m=w.find(m=>m.a===t||m.b===t),v=(m.x-m.y)*(m.a===t?1:-1);return '<span style="color:'+(v===0?'#b2c4db':v>0?'#56f9ca':'#ff8d87')+'">'+(v===0?'H':v>0?'T':'B')+'</span>'}).join(' · ')
 wModal(team.name,`<div class=wMenu>${pathHome()}${mini(leagues[c],'leagueView('+c+')')}</div>
 <div class="brand row">${emblem(c,t)}<div><b>${town(c,t)} • HLV ${manager(c*100+t).name} • ${tactics[manager(c*100+t).style]}</b><p>Hạng ${leagueRows(d).indexOf(team)+1} • ${team.pts} điểm • ${team.gf} bàn</p><p>${prestige196.line(c,t)}</p><small>5 trận gần đây &nbsp; ${form||'—'}</small></div></div>
 ${c===pro()&&t===L().team&&!g.retired?room213.link()+coachLink()+`<div class=box><b>${captain()?'Đội trưởng • ':''}${finished()?'Đã kết mùa':absence()||(first()?'Đá chính':'Dự bị')}</b><p>Niềm tin HLV ${g.c}/${threshold()} • Năng lượng ${g.e}/60</p><small>Sau trận ra mắt, suất đá chính phụ thuộc phong độ 5 trận, đối thủ cùng vị trí, chiến thuật và vai trò trong hợp đồng.</small></div>`:''}
 ${choice('Ngân sách • Có thể chi '+pounds(fundsFor(c*100+t)),'Doanh thu '+pounds(finance204.R(c*100+t))+' • Ưu tiên '+positions[teamNeeds(team.squad)[0].pos].toLowerCase(),'finance204.show('+(c*100+t)+')')}
 <div class="row log"><b>Đội hình • ${roster.length}</b><span class=mint>OVR</span></div>${roster.map(p=>playerRow(p,p.o)).join('')}`)
}
function findPlayer(id){
 if(!id)return pro()?seasonData(pro()).all[L().team].squad[24]:null
 if(!universe.byId){
  universe.byId=new Map()
  for(const c of compIds)for(const player of seasonData(c).players)universe.byId.set(player.id,player)
 }
 return universe.byId.get(id)
}
function scoutAttributes(p){
 const rng=seeded(W().seed+Math.imul(p.id,991)+p.gen*193)
 const mod=[[4,-8,-46,-72,-1,-3],[-8,4,-14,-72,-4,0],[-34,-13,4,-70,0,-2],[-66,-30,-50,4,-8,-1]][p.pos]
 return '<details><summary>Chỉ số cầu thủ</summary>'+groups.map((name,i)=>metric(name,Math.max(5,limit(p.o+mod[i]+Math.floor(rng()*11)-5)))).join('')+'</details>'
}
function dossier(id){
 if(id===-1)id=0
 const p=findPlayer(id),fav=W().favs.includes(id)
 if(!p)return worldHome()
 let number=p.id?shirtNums[p.k]:g.no
 if(id&&p.c===pro()&&p.t===L().team&&number===+g.no)number=25
 const val=p.apps?(p.points/p.apps).toFixed(2):'—'
 const bio=id?`${countries[p.nation]} • ${p.h} cm • ${p.kg} kg<br>Chân ${p.foot.toLowerCase()} • Tiềm năng ${p.pot}`:`${g.city} • Chân ${g.foot.toLowerCase()}`
 wModal(esc(p.name),`<div class=wMenu>${pathHome()}${mini('Tìm cầu thủ','scout()')}</div>
 <div class=wHero style="--club:${kits[p.c][p.t]}"><div class=bigshirt>${number}</div><span class=tag>${codes[p.pos]} • ${p.age} TUỔI</span><h2>${p.o} OVR</h2><small>${bio}</small></div>
 ${choice(teams[p.c][p.t],leagues[p.c]+' • Mở đội hình','clubView('+p.c+','+p.t+')')}
 <p class=tag>${leagues[p.c]}</p><div class=wStats>${[['Ra sân',p.apps],['Bàn',p.goals],['Kiến tạo',p.assists],['TB',val]].map(([n,v])=>'<div><b>'+v+'</b><small>'+n+'</small></div>').join('')}</div>
 ${playerCups(p)}<p>Giá trị • ${pounds(p.worth)}<br>Lương tuần • ${pounds(p.salary)}${p.pos===3?'<br>Giữ sạch lưới • '+p.clean:''}</p>
 ${id&&cohort(id)?'<p class=mint>Học viện '+cupName(slotClub(id))+' • Khóa '+(2027+cohort(id))+'</p>':''}
 ${personalAwards(id)}${moveHistory(id)}
 ${id?scoutAttributes(p):''}
 ${id?choice(fav?'Bỏ theo dõi':'Theo dõi cầu thủ',fav?'Đang có trong danh sách':'Lưu vào danh sách theo dõi','followPlayer('+id+')'):choice('Thẻ cầu thủ của bạn','Xem chỉ số đầy đủ','profile()')}
 ${id&&p.c===pro()&&p.t===L().team&&mates()[p.k]?choice('Mở hồ sơ đồng đội','Trò chuyện, luyện tập cùng nhau','visit('+mates()[p.k].id+')'):''}`)
}
function followPlayer(id){
 let f=W().favs,i=f.indexOf(id)
 if(i>=0)f.splice(i,1);else f.push(id)
 save();dossier(id)
}
let query7='',country7=0,sort7=0,watch7=false,position7=0
const fold7=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d')
function scout(watch=false){
 watch7=!!watch
 if(watch7){country7=0;query7='';position7=0;sort7=0}
 wModal(watch?'Đang theo dõi':'Tìm cầu thủ',pathHome()+`<input type=search id=s7 placeholder="Nhập tên cầu thủ hoặc CLB" oninput="query7=this.value;scoutRows()">
 <div class="wFilters"><select aria-label="Giải" id=c7 onchange="country7=+this.value;scoutRows()">${['Mọi giải',...leagues.slice(1)].map((n,j)=>'<option value="'+j+'">'+n+'</option>').join('')}</select><select aria-label="Vị trí" id=p7 onchange="position7=this.selectedIndex;scoutRows()">${opts(['Vị trí',...codes])}</select><select aria-label="Sắp xếp" id=k7 onchange="sort7=this.selectedIndex;scoutRows()">${opts(['OVR','Giá trị','Lương','U21','Bàn','Kiến tạo'])}</select></div><div id=r7></div>`)
 $('s7').value=query7;$('c7').value=country7;$('k7').selectedIndex=sort7;$('p7').selectedIndex=position7;scoutRows()
}
function scoutRows(page=0){
 const key=['o','worth','salary','o','goals','assists'][sort7],q=fold7(query7.trim())
 let players=(country7?[country7]:compIds).flatMap(c=>seasonData(c).players).filter(p=>(!watch7||W().favs.includes(p.id))&&(!position7||p.pos===position7-1)&&(sort7!==3||p.age<=21)&&(!q||fold7(p.name+' '+teams[p.c][p.t]).includes(q)))
 players.sort((a,b)=>b[key]-a[key]||b.o-a.o||a.id-b.id)
 const value7=v=>sort7===1||sort7===2?'£'+(v>=1e6?(v/1e6).toFixed(1)+'M':(v/1000).toFixed(1)+'K'):v
 const nav='<div class="row log">'+(page?mini('‹','scoutRows('+(page-1)+')'):'')+'<small>'+digits(players.length)+' kết quả • Trang '+(page+1)+' / '+Math.max(1,Math.ceil(players.length/25))+'</small>'+((page+1)*25<players.length?mini('›','scoutRows('+(page+1)+')'):'')+'</div>'
 $('r7').innerHTML=nav+players.slice(page*25,page*25+25).map((p,j)=>playerRow(p,value7(p[key]),j+1+25*page)).join('')+(players.length>10?nav:'')+(!players.length?'<p>Chưa có cầu thủ phù hợp.</p>':'')
 pop.scrollTop=0
}

