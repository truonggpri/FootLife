const scenarios=plays.map((set,i)=>set.concat([
 [['Bóng bật ra sau cú sút của đồng đội.','Sút bồi ngay','Vô lê vào góc cao'],['Bạn đón đường tạt sát khung thành.','Đánh đầu đập đất','Đánh đầu ngược'],['Thủ môn đẩy bóng ra góc hẹp.','Sút vào góc gần','Cứa lòng về góc xa']],
 [['Cánh phải đang trống. Tiền đạo đã giơ tay xin bóng.','Căng ngang sệt','Tạt bóng bằng má ngoài'],['Đồng đội chạy cắt mặt ở cột gần.','Chọc khe ngắn','Giật gót qua hai hậu vệ'],['Đội nhà hưởng phạt góc.','Treo vào cột gần','Rót bóng ra mép vòng cấm']],
 [['Đối thủ vừa ngoặt vào trung lộ.','Chặn hướng sút','Chích bóng từ bên cạnh'],['Tiền đạo đang đè người chờ bóng bổng.','Bật cao tranh chấp','Vòng lên cắt bóng'],['Thủ môn đã rời khung thành.','Lùi về bọc lót','Băng ra tranh bóng']],
 [['Bóng đổi hướng sau khi chạm hậu vệ.','Dùng chân cản bóng','Đổ người ôm bóng'],['Đối thủ sút phạt qua hàng rào.','Bay người đẩy bóng','Bắt dính sát cột'],['Một cú đánh đầu ở cự ly gần!','Phản xạ bằng tay','Bay người bắt gọn']]
][i]))

const leagues=['U17','Premier League','La Liga']
const teams=[null,
['Arsenal','Liverpool','Manchester City','Chelsea','Manchester United','Tottenham','Newcastle','Aston Villa','Brighton','West Ham','Everton','Crystal Palace','Brentford','Fulham','Bournemouth','Wolves','Nottingham Forest','Leeds United','Burnley','Sunderland'],
['Real Madrid','Barcelona','Atlético Madrid','Athletic Bilbao','Villarreal','Real Betis','Real Sociedad','Valencia','Sevilla','Girona','Celta Vigo','Osasuna','Mallorca','Rayo Vallecano','Getafe','Espanyol','Alavés','Levante','Elche','Real Oviedo']]
const shorts=[null,'ARS LIV MCI CHE MUN TOT NEW AVL BHA WHU EVE CRY BRE FUL BOU WOL NFO LEE BUR SUN'.split(' '),'RMA BAR ATM ATH VIL BET RSO VAL SEV GIR CEL OSA MLL RAY GET ESP ALA LEV ELC OVI'.split(' ')]
const kits=[null,'e72839 b80830 61b4e7 1448bc da192e e4efff 343849 84264c 1760df 8a254c 184ec8 2946ae c82630 e4efff bf1e2a ffa918 cd1832 e4efff 83254c da263b','e4efff 9c1749 db2541 c81627 f3c51c 149957 145fd3 e4efff e4efff d72139 74bfee bd1429 d82b31 e4efff 156aca 225eab 145add 933254 e4efff 144eb9'].map(a=>a&&a.split(' ').map(x=>'#'+x))
const homeData=[clubs,abbr,paint],pro=()=>g?.league?.country||0,total=()=>pro()?lengthOf(pro()):5,title=()=>leagues[pro()]
function configure(){
 let n=pro()
 ;[clubs,abbr,paint]=n?[teams[n],shorts[n],kits[n]]:homeData
}

function selectTeam(n){
 modal(leagues[n],mini('← Đổi giải','europe()')+'<p>Chọn CLB để bắt đầu mùa giải giả lập. Các đội gặp nhau hai lượt sân nhà và sân khách.</p><div class=picker>'+teams[n].map((name,i)=>`<button onclick="offer(${n},${i})"><span class=badge style="--color:${kits[n][i]}">${shorts[n][i]}</span>${name}</button>`).join('')+'</div>')
}
function offer(n,i){
 let p=$('f')?draft():g
 modal(teams[n][i],`<p class=tag>${leagues[n]} • ${lengthOf(n)} VÒNG</p><div class=box>${esc(p.name)} • #${p.no} • ${positions[p.pos]}<p>Ra mắt ở tuổi ${Math.max(18,+p.age)} • Đá chính trận đầu</p>${quotas[n]&&i<quotas[n]?'<p class=mint>Có vé Champions League mùa đầu tiên.</p>':''}Thưởng theo đóng góp và danh hiệu. Áo đấu chuyển sang màu CLB.</div><p>Hợp đồng 2 mùa • Thu nhập tính bằng bảng Anh.</p><button class=cta onclick="sign(${n},${i})">Gia nhập ${teams[n][i]} →</button><button class=choice onclick="selectTeam(${n})">Chọn lại CLB</button>`)
}
function sign(n,i){
 let p=$('f')?draft():g,skills=p.skills?.slice()||[46,46,46,46]
 if(!p.skills)skills[p.pos]=54
 g={name:p.name,age:Math.max(18,+p.age),city:p.city,pos:p.pos,no:String(+p.no),foot:p.foot,color:p.color,skills,c:65,e:100,m:90,cash:p.cash??250000,day:1,log:[],league:{country:n,team:i,start:true,rounds:[],opening:0,history:[],live:null}}
 configure();morning();note('Gia nhập '+clubs[i]);render('debut')
}
function venue(r){return nextNT()?'Sân trung lập':nextCup()?cupVenue(nextCup()):leagueVenue(r)}
function leagueVenue(r){return pairs(r).some(([a])=>a===L().team)?'Sân nhà':'Sân khách'}
function strength(id){return worldStrength(pro(),id)}


let active=0,batch=false,wall=0
const storeKey=i=>'FL210-'+i, legacy=i=>i?key+'Europe'+i:key
function read(k){try{return localStorage.getItem(k)}catch{return null}}
function saved(i){try{return JSON.parse(read(storeKey(i))||read('FL209-'+i)||read('FL208-'+i)||read('FL207-'+i)||read('FL206-'+i)||read('FL205-'+i)||read('FL204-'+i)||read('FL203-'+i)||read('FL202-'+i)||read('FL201-'+i)||read('FL200-'+i)||read('FL198-'+i)||read('FL197-'+i)||read('FL196-'+i)||read('FL195-'+i)||read('FL194-'+i)||read('FL193-'+i)||read('FL192-'+i)||read('FL191-'+i)||read('FL190-'+i)||read('FL189-'+i)||read('FL188-'+i)||read('FL187-'+i)||read('FL186-'+i)||read('FL185-'+i)||read('FL184-'+i)||read('FL183-'+i)||read('FL182-'+i)||read('FL181-'+i)||read('FL180-'+i)||read('FL171-'+i)||read('FL170-'+i)||read('FL162-'+i)||read('FL160-'+i)||read('FL152-'+i)||read('FL151-'+i)||read('FL150-'+i)||read('FL141-'+i)||read('FL133-'+i)||read('FL132-'+i)||read('FL131-'+i)||read('FL130-'+i)||read('FL113-'+i)||read('FL112-'+i)||read('FL111-'+i)||read('FL110-'+i)||read('FL102-'+i)||read('FL101-'+i)||read('FL100-'+i)||read('FL92-'+i)||read('FL91-'+i)||read('FL90-'+i)||read('FL84-'+i)||read('FL83-'+i)||read('FL82-'+i)||read('FL81-'+i)||read('FL80-'+i)||read('FL79-'+i)||read('FL78-'+i)||read('FL77-'+i)||read('FL76-'+i)||read('FL75-'+i)||read('FL74-'+i)||read('FL73-'+i)||read('FL72-'+i)||read('FL71-'+i)||read('FL70-'+i)||read('FL60-'+i)||read('FL50-'+i)||read('FL40-'+i)||read('FL30-'+i)||read(legacy(i)))}catch{return null}}
function save(){
 try{localStorage.setItem(storeKey(active),JSON.stringify(g));localStorage.setItem('FL210-current',active);return true}catch{return false}
}
function load(i){phonePg=0;active=i;g=saved(i);if(g)g.pot=99;pop.close();configure();g?render():create()}
function slots(){
 modal('Sự nghiệp của bạn',(g&&!$('f')?choice('Xuất bản lưu hiện tại','Tải tệp JSON về máy','exportCareer()'):'')+'<label class="filepick">Nhập bản lưu từ tệp<input type=file accept=".json" onchange="importCareer(this.files[0])"></label>'+'<p>Chọn một bản lưu để tiếp tục. Chuyển CLB trong mục Hợp đồng sẽ giữ nguyên ô lưu.</p>'+[0,1,2,3,4].map(i=>{
 let p=saved(i),l=p?.league
 return choice((i+1)+' • '+(p?esc(p.name):'Tạo cầu thủ mới'),p?((l?(teams[l.country]||homeData[0])[l.team]:'Học viện')+' • '+p.age+' tuổi'+(p.retired?' • Giải nghệ':'')+(active===i?' • Đang chọn':'')):'Ô trống','load('+i+')')
 }).join('')+(saved(active)?choice('Thay cầu thủ ở ô '+(active+1),'Giữ nguyên các ô khác','resetAsk()'):''))
}
function resetAsk(){modal('Tạo lại sự nghiệp?', '<p>Bản lưu ở ô '+(active+1)+' sẽ được thay thế khi bạn bắt đầu chơi với cầu thủ mới.</p><button class=cta onclick="pop.close();create()">Tạo cầu thủ</button>')}
function europe(){
 if(!$('f')||!$('f').reportValidity()||!draft().name)return
 wModal('Ra mắt ở tuổi 18','<p>Chọn giải đấu và CLB khởi đầu. Lịch đấu, đội hình và danh sách CLB được mô phỏng.</p>'+leaguePicker(true))
}
const groups=['Tấn công','Kiến thiết','Phòng ngự','Thủ môn','Thể chất','Tâm lý']
const facets=[
 'Dứt điểm|Chọn vị trí|Sút xa|Vô lê|Đánh đầu|Phạt đền|Lực sút',
 'Chuyền ngắn|Chuyền dài|Tạt bóng|Tầm nhìn|Rê bóng|Giữ bóng|Đá phạt',
 'Kèm người|Cắt bóng|Xoạc bóng|Tranh chấp|Bọc lót|Đọc đường chuyền|Tắc bóng',
 'Đổ người|Phản xạ|Bắt dính|Phát bóng|Ra vào|Đối mặt|Chỉ huy',
 'Tăng tốc|Tốc độ|Sức mạnh|Thăng bằng|Thể lực|Bật nhảy|Nhanh nhẹn',
 'Bình tĩnh|Quyết đoán|Tập trung|Kỷ luật|Lãnh đạo|Đồng đội|Nhạy bén'].map(s=>s.split('|'))
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length,limit=x=>Math.max(1,Math.min(99,x)),styles=['Thủ lĩnh','Kỹ thuật','Bền bỉ']
function init(){
 if(g.attr)return
 g.age=+g.age
 let b=skill(),v=pro()?9:0
 g.attr=[...g.skills,b-2,b-3].map((x,i)=>[0,3,-3,5,-5,1,-1].map((j,k)=>limit(x+v+[0,3,-3,5,-5,1,-1][(k+i)%7])))
 g.pot=99;g.weak=g.foot==='Cả hai'?5:3;g.trick=g.pos<2?4:2
 g.style=g.pos%3;g.agent=0;g.wallet=0;g.pay=[];g.trophies=L()?(L().history.filter(x=>x.rank===1).length+(finished()&&rank()===1?1:0)):0;g.retired=false
 sync()
 if(pro())g.deal=contract(pro(),L().team,2,1)
}
function sync(){g.skills=g.attr.slice(0,4).map(x=>Math.round(mean(x)))}
function ovr(){let a=g.attr.map(mean);return Math.round(.47*a[g.pos]+.17*a[secondary()]+.2*a[4]+.16*a[5])}
const formLevel=()=>{const last=matches71().slice(-5);return last.length?mean(last.map(x=>x.rating)):7}
function grow(i,v){
 let rate=g.age<=21?1:g.age<=27?.74:g.age<=31?.42:.17
 g.attr[i]=g.attr[i].map(x=>limit(x+Math.max(0,Math.min(g.pot-x,rate*v*(formLevel()/7)*(x>=85?.5:1)))))
}
function train(j,k){
 k*=1+(hasUp(1)?.15:0)+(hasUp(3)?.25:0);if(!L())g.attr[j]=g.attr[j].map(x=>limit(x+k))
 else{k=dev102.boost(j,k);grow(j,k*.18);grow(4,k*.06);grow(5,k*.04)}
 sync()
}
const phase=()=>g.age<22?'Phát triển':g.age<31?'Đỉnh cao':'Kỳ cựu'
function ageUp(years){
 g.age+=years
 for(let i=0;i<6;i++){
 // V0.10.2: đường cong tuổi theo từng nhóm chỉ số.
 const d=dev102.decline(i,g.age)
 if(d!==null)g.attr[i]=g.attr[i].map(x=>limit(x+d))
 else grow(i,years*(i===5?2:1))
 }
 sync()
}
const coaches=['Minh Sơn','Evan Reed','Luis Vega'],tactics=['4-3-3','4-2-3-1','3-5-2','4-4-2']
function threshold(){
 if(!pro())return 55
 if(!nextNT())return selection().need
 let rivalIndex=g.pos===3?0:g.pos===2?1:g.pos===1?1+Number(tactics[L().team%4][0]):11-Number(tactics[L().team%4].slice(-1));let competition=playerInfo(pro(),L().team,rivalIndex).o-ovr(),fit=(L().team%4===g.pos?5:0)
 return Math.max(34,Math.min(85,Math.round(49+.65*competition-fit+(g.deal.role-1)*7-(formLevel()-7)*3-(g.style===0?3:0))))
}
const captain=()=>pro()&&chemistry()>=0&&g.c>=90&&g.age>=23&&formLevel()>=7.3
function squad(){
 if(pro())return clubView(pro(),L().team)
 let id=L().team,t=id%4,coach=[['Minh Sơn','Quốc Anh','Hoàng Duy'],['Evan Reed','Max Gray','Aiden Hall'],['Luis Vega','Pablo Gil','Juan Ortiz']][pro()][id%3]
 let shape=[3,...tactics[t].split('-').flatMap((num,i)=>Array(+num).fill(i===0?2:i===tactics[t].split('-').length-1?0:1)),3,2,1,0]
 let players=Array.from({length:15},(_,k)=>{
 let pos=shape[k]
 let name=['Leo','Kai','Hugo','Raul','Noah','Marc','Eli','Omar','Ivan','Sam','Oscar','Bruno','James','Toni','Diego'][(id+k)%15]+' '+['Reyes','Mills','Diaz','Gomes','Berg','Kim','Castro','Silva','Stone','Rossi','Torres','Park','Costa','Holt','Dunn'][(k+id*3)%15]
 return [pos,name,(pro()?strength(id):60)-((k*5+id)%12)]
 })
 let rival=players.findIndex(p=>p[0]===g.pos);if(first())players.push(...players.splice(rival,1));players.splice(first()?rival:11,0,[g.pos,esc(g.name),ovr(),true])
 modal('Phòng thay đồ',`<p>HLV ${coach} • ${tactics[t]} • Ưu tiên ${positions[t].toLowerCase()}</p><div class=box>${captain()?'Đội trưởng • ':''}${first()?'Đội hình chính':'Dự bị'}<p>Niềm tin ${g.c}/${threshold()} • Năng lượng ${g.e}/60</p><small>Sau trận ra mắt, vị trí phụ thuộc phong độ 5 trận, OVR, chiến thuật và vai trò trong hợp đồng.</small></div><table><tr><th>Vị trí<th>Cầu thủ<th>OVR</tr>${players.map(([p,n,v,m],i)=>(i===11?'<tr><td colspan=3>Dự bị</td></tr>':'')+`<tr class="${m?'mine':''}"><td>${codes[p]}<td>${n}<td>${v}</tr>`).join('')}</table>`)
}
function profile(){
 let l=L(),w=matches71()
 modal('Thẻ cầu thủ',debut.link()+room213.link()+loyalty215.link()+`<div class=card><div class=row><strong>${ovr()} OVR</strong><b>${codes[g.pos]} • #${g.no}</b></div>${portrait()}<h2>${esc(g.name)}</h2>${g.age} tuổi • ${phase()} • ${styles[g.style]}<br>Chân thuận ‒ ${g.foot}<br>Chân yếu ${g.weak}★ • Kỹ thuật ${g.trick}★</div>
 ${l?`<p>${clubs[l.team]} • ${w.length} trận • ${w.filter(x=>x.start).length} đá chính<br>${w.reduce((a,b)=>a+b.hits,0)} ${['bàn','kiến tạo','pha cản phá','pha cứu thua'][g.pos]}${g.pos===0&&w.some(x=>x.ast!=null)?' • '+w.reduce((a,b)=>a+(b.ast||0),0)+' kiến tạo':''}${g.pos&&w.some(x=>x.gl)?' • '+w.reduce((a,b)=>a+(b.gl||0),0)+' bàn':''} • Phong độ ${w.length?formLevel().toFixed(1):'—'}</p>`:''}
 ${l?choice('Lịch sử sự nghiệp','Từng mùa • Theo CLB • Chuyển nhượng','historyView()'):''}${matchEngine.link()}${star111.link()}${honourLink()}${pro()?cupSummary()+choice('Đội tuyển Việt Nam','Lịch và thống kê quốc tế','ntHub()'):''}
 ${growth100.card()}${dev102.potential()}${dev102.curve()}<p class=tag>42 CHỈ SỐ</p>
 ${groups.map((t,i)=>`<details><summary>${t} · ${mean(g.attr[i]).toFixed(1)}</summary>${facets[i].map((s,j)=>metric(s,Math.round(g.attr[i][j]))).join('')}</details>`).join('')}
 <p>Tập luyện hiệu quả nhất trước tuổi 22. Thể chất bắt đầu giảm từ tuổi 30, kỹ thuật từ 31, tâm lý còn tăng đến 33.</p>
 ${!g.retired?choice('Lối chơi • '+styles[g.style],'Đổi đặc tính thi đấu','styleMenu()'):''}${l&&g.cups?choice('Phòng danh hiệu',g.trophies+' danh hiệu','cupHistory()'):''}`)
}
function styleMenu(){modal('Chọn lối chơi',styles.map((n,i)=>choice(n,['Giảm 3 điểm niềm tin cần để đá chính','Tăng 2% khả năng xử lý bóng','Giữ thêm 8 năng lượng sau trận'][i],'g.style='+i+';render();profile()')).join(''))}
function historyView(tab=0){modal('Lịch sử sự nghiệp',loyalty215.link()+career198.panel(tab)+honourLink()+(g.cups?choice('Phòng danh hiệu',g.trophies+' danh hiệu','cupHistory()'):'')+'<details><summary>Kết quả các mùa đã qua</summary>'+(L().history.map((h,i)=>`<div class=log>Mùa ${i+1} • ${esc(h.club||'Mùa cũ')} • Hạng ${h.rank} • ${h.pts} điểm<br><small>${esc(h.detail||'')}</small></div>`).reverse().join('')||'<p>Chưa có mùa giải hoàn tất.</p>')+'</details>')}
function portrait(headOnly=false,kit=$('kit').getAttribute('fill')){
 const body=`<svg viewBox="0 0 120 125" width="87" style="float:right;margin:6px -8px 2px 4px;border-radius:35% 35% 12% 12%;background:#9cffec18">
 <path d="M37 77L44 71V56H76V71L83 77L60 103" fill="#ab513a"/>
 <path d="M0 125L6 97Q7 91 35 76L43 73Q60 104 77 73L85 76Q114 89 114 97L120 125" fill="${kit}"/>
 <path d="M12 96L33 83M108 96L87 83M37 76Q60 112 83 76" fill="none" stroke="#ffffffaa" stroke-width="4"/>
 <path d="M34 39Q24 35 31 51L37 55L42 66L54 76H66L78 66L84 55L89 50Q95 35 86 39L81 18H39Z" fill="#e29261"/>
 <path d="M58 76L45 64L42 49L45 28L34 33L37 55L42 66L54 76Z" fill="#bc654d"/>
 <path d="M31 40L27 20L33 22L36 9L41 13L56 3L55 8L72 2L70 8L89 14L85 16L93 23L86 40L82 44L78 25L67 30L65 25L42 30L37 44Z" fill="#071429"/>
 <path d="M41 40L54 42M66 42L79 40M55 62H65" stroke="#542d28" stroke-width="2.5"/><path d="M59 45L56 55L63 56" fill="none" stroke="#b15b3d" stroke-width="2"/>
 <g fill="#16203a"><circle cx="49" cy="47" r="2.5"/><circle cx="71" cy="47" r="2.5"/></g>`
 if(headOnly)return body.slice(body.indexOf('>')+1)
 return body+`<text x="82" y="114" fill="white" font-weight="bold" font-size="13">${g.no}</text></svg>`
}

const agents=[['Tự đại diện',0,0],['Mai Linh',4,10],['Alex Costa',8,22]],roles=['Ngôi sao','Đá chính','Xoay tua'],pounds=n=>'£'+Math.round(n).toLocaleString('en-GB')
const value=()=>Math.round(1000000*Math.pow(1.127,ovr()-56)*Math.max(.12,1-Math.max(0,g.age-26)*.064)*(formLevel()/7)*nt133.worth()*worth195.factor())
// V0.14.0 • Phụ phí ngôi sao theo hạng thế giới (star111): siêu sao top 10, đẳng cấp thế giới top 50, ngôi sao giải đấu.
// Saudi Pro League trả cao nhất cho tên tuổi lớn, kể cả huyền thoại đã qua đỉnh cao (từng giành Quả bóng vàng hoặc 2 lần vào top 3).
const starPayTable=[null,[2.4,1.5,1.12],[2.4,1.5,1.12],[2.4,1.5,1.12],[2.4,1.5,1.12],[2.4,1.5,1.12],[1.6,1.3,1.1],[1.6,1.3,1.1],[6.5,3.2,1.6],[3,2,1.3]]
const legend140=()=>!!g.honours&&(winCount74('ball')>=1||g.honours.filter(s=>s.ball.slice(0,3).some(p=>p.id===0)).length>=2)
function starPay(country){
 const me=pro()&&!g.retired?star111.me():null
 let tier=me?me.tier:3
 if(country===8&&legend140())tier=0
 return starPayTable[country]?.[tier]??1
}
const yearly=w=>{const n=w*52;return n>=1e6?'£'+(n/1e6).toFixed(1).replace('.',',')+' triệu/năm':pounds(n)+'/năm'}
function contract(country,id,years,role){
 let wage=Math.max(1,Math.round(Math.max(2,(ovr()-45)**2/15)*(clubBase(country,id)/85)*payScale[country]*(1.12-role*.1)*formLevel()/7*fx84.wage()*starPay(country)*(1+(60-prestige196.score(country*100+id))/400)*10))*100
 return {country,id,years,role,wage,bonus:Math.round(wage*.12),cup:wage*3}
}
function bank(amount,label){return salary(amount,label)}
function settle(a,rating){friendMatch(a,rating);
 grow(g.pos,rating>=8?.26:.08);grow(5,.12);grow(4,.07);sync()
 if(finished()&&rank()===1)g.trophies++
 if(!pro())return 0
 let d=g.deal,champ=finished()&&rank()===1
 return bank(d.wage+(a.hits+(a.gl||0))*d.bonus+(champ?d.cup:0),'Vòng '+round()+' • '+(a.hits+(a.gl||0))+' đóng góp'+(champ?' • Vô địch':''))
}
function oldFinance(){
 modal('Tài chính',`<div class=card><small>Tài khoản cầu thủ</small><h1>${pounds(g.wallet)}</h1>Ví sinh hoạt • ${money(g.cash)}</div><p>Quy đổi trong game • £1 = 32.000 ₫</p>`+(!g.retired?choice('Chuyển £100 vào ví','+3.200.000 ₫','convertMoney()',g.wallet<100):'')+'<p class=tag>GIAO DỊCH GẦN ĐÂY</p>'+g.pay.map(([day,t,x,f])=>`<div class=log>${day} • ${t}<br><b class=mint>${pounds(x)}</b> <small>• Phí ${pounds(f)}</small></div>`).join(''))
}
function convertMoney(){if(g.wallet>=100)exchange(1)}
function agentMenu(){modal('Người đại diện','<p>Hoa hồng trừ trực tiếp khi nhận lương và thưởng. Đại diện giỏi hơn giúp đàm phán và tìm CLB mạnh hơn.</p>'+agents.map(([name,fee,p],i)=>choice(name+(g.agent===i?' ✓':''),fee+'% hoa hồng • +'+p+' điểm % khi đàm phán','agentSet('+i+')')).join(''))}
function agentSet(i){g.agent=i;note('Đại diện • '+agents[i][0]);render();market()}
const clubName=d=>teams[d.country][d.id],detail=d=>(d.yt?'Học viện':roles[d.role])+' • '+pounds(d.wage)+'/tuần ('+yearly(d.wage)+') • '+d.years+' mùa'
function market(){
 if(g.retired)return historyView()
 let d=g.deal,l=L(),end=l&&finished(),exit=end&&g.age>=39
 let s=`<p class=tag>GIÁ TRỊ ƯỚC TÍNH • ${pounds(value())}</p>`+(pro()?worth195.note():'')
 if(d)s+=`<div class=box><b>${clubName(d)} ${d.parent?'• Mượn từ '+clubName(d.parent):''}</b><p>${detail(d)}</p><small>Thưởng mỗi ${['bàn thắng','kiến tạo','pha cản phá','pha cứu thua'][g.pos]} ${pounds(d.bonus)} • Vô địch ${pounds(d.cup)}${d.rc?' • Điều khoản giải phóng '+pounds(d.rc):''}</small></div>`
 else s+='<p>Học viện • Hoàn thành mùa U17 để nhận lời mời từ các CLB chuyên nghiệp.</p>'
 if(end&&!exit)return windowMarket()
 modal('Hợp đồng',s+youth141.card()+loan113.link()+star111.offerLink()+star111.link()+requestAction()+choice('Thị trường toàn cầu','Tin đồn, lịch sử và cầu thủ trẻ','marketHub()')+choice(agents[g.agent][0],'Đại diện • '+agents[g.agent][1]+'% hoa hồng','agentMenu()')+choice('Tác động tới sự nghiệp','Hình ảnh '+change(fx84.image())+' • Lương đề nghị '+change(Math.round((fx84.wage()-1)*100))+'%','fx84.open()')+choice('Tài chính',pounds(g.wallet)+' • Xem sao kê','finance()')+'<p>'+(exit?'Đã đến lúc giải nghệ.':'Thị trường mở sau vòng '+total()+'. Hợp đồng tính cả mùa hiện tại. Lương chuyên nghiệp trả sau mỗi vòng, phần còn lại của 52 tuần trả khi kết mùa.')+'</p>')
}
function getOffers(){
 let l=L(),d=g.deal
 // V0.11.1: đã chốt ra đi giữa mùa thì chỉ còn thỏa thuận đó.
 if(star111.leaving()){if(l.offers?.[0]?.kind!=='Thỏa thuận giữa mùa'){l.offers=[star111.summerOffer()];save()}return l.offers}
 if(l.offers&&(d?.parent||l.offers.length>=9))return l.offers
 let out=[]
 if(d?.parent){
 out.push(...loan113.back(d))
 }else{
 if(d)out.push(d.years>1?{...d,years:d.years-1,kind:'Ở lại',fixed:true}:{...contract(pro(),l.team,2,1),kind:'Gia hạn'})
 for(let c of compIds){
 let slot=Math.max(0,Math.min(teams[c].length-1,Math.round((clubBase(c,0)-ovr())*.63+(7-formLevel())*2-g.agent*2-fx84.pull())+(c===1?1:-1)))
 let id=prestige196.order(c)[slot]%100
 if(c===pro()&&l.team===id)id=(id+1)%teams[c].length
 let role=ovr()>=worldStrength(c,id)?0:ovr()>worldStrength(c,id)-11?1:2
 out.push({...contract(c,id,2+(c%2),role),kind:!d?'Ký chuyên nghiệp':d.years<=1?'Chuyển nhượng tự do':'Chuyển nhượng',fee:d?.years>1?Math.min(value(),fundsFor(c*100+id)):0})
 }
 youth141.offers(out)
 // V0.11.3: ba lời mượn với điều khoản khác nhau.
 if(d?.years>1&&!d.yt)out.push(...loan113.summer(d))
 }
 if(!d?.parent)fx84.agentOffer(out)
 addRequestedOffer(out)
 // V0.14.1: dưới 18 tuổi chỉ chuyển trong nước, trừ học viện nước ngoài.
 out=out.filter(youth141.allowed)
 // V0.19.2: lời mời mới chỉnh theo độ hợp lối chơi của CLB.
 fit192.adjust(out)
 if(l.offers)out=out.map(a=>l.offers.find(b=>b.kind===a.kind&&a.country===b.country&&a.id===b.id)||a)
 l.offers=out;save();return out
}
function windowMarket(){
 let offers=getOffers()
 modal('Kỳ chuyển nhượng',`<p>OVR ${ovr()} • ${pounds(value())} • ${formLevel().toFixed(1)}/10</p>`+
 (g.deal?.parent?'<p>Hết hạn mượn. Trở về CLB chủ quản, hoặc chọn phương án CLB mượn đưa ra nếu có.</p>':'')+
 requestAction()+
 offers.map((d,i)=>choice(d.kind+' • '+clubName(d),deal110.withdrawn(d)?'Đã rút lời mời':leagues[d.country]+' • '+detail(d)+qualify71(d.country,d.id)+fit192.tag(d)+'<br>'+prestige196.line(d.country,d.id),'discuss('+i+')',deal110.withdrawn(d))).join('')+
 (!pro()&&g.age<17?choice('Ở lại U17','Phát triển thêm 1 mùa','nextYear(-1)'):'')+
 choice('Đại diện • '+agents[g.agent][0],'Đổi đại diện chỉ tác động đến đàm phán và các đợt tìm CLB tiếp theo.','agentMenu()'))
}
function chanceDeal(){return Math.min(95,Math.max(5,Math.round(30+agents[g.agent][2]+(formLevel()-6)*10+ovr()/6+fx84.deal())))}
function discuss(i){
 let d=L().offers[i]
 modal(clubName(d),`<p>${d.kind} • ${leagues[d.country]}</p>${youth141.note(d)}${fit192.box(d)}<p>${prestige196.line(d.country,d.id)}</p><div class=box>${detail(d)}<p>Thưởng đóng góp ${pounds(d.bonus)}<br>Thưởng vô địch ${pounds(d.cup)}${deal110.extra(d)}</p>Thực nhận lương tuần ${pounds(d.wage*(1-agents[g.agent][1]/100)*(1-taxes[d.country]))}</div><p>${d.fee?'Phí giữa hai CLB '+pounds(d.fee)+'. ':''}${!pro()?'Tua đến tuổi 18 để ra mắt chuyên nghiệp. ':''}${d.neg||''}</p>${loan113.extra(d)}`+
 (deal110.open0(d)?choice('Ngồi vào bàn đàm phán',(d.t?.s===2?'CLB đã chốt đề nghị cuối':d.t?'Tiếp tục · Vòng '+(d.t.n+1):'Đề xuất lương, thời hạn, vai trò, phí lót tay, điều khoản giải phóng'),'deal110.open('+i+')'):'')+
 (deal110.withdrawn(d)?'':'<button class=cta onclick="decide('+i+')">Xác nhận và sang mùa →</button>')+choice('Quay lại','So sánh đề nghị','windowMarket()'))
}
function negotiate(i,term){
 const d=L().offers?.[i]
 if(!d||d.neg||d.t||d.fixed||d.parent||![0,1,2,3].includes(term))return
 if(term===1&&!d.role||term===3&&d.years<=1)return
 let ok=roll(chanceDeal())
 if(ok){
  if(term===0)d.wage=Math.round(d.wage*1.15)
  if(term===1)d.role--
  if(term===2)d.years++
  if(term===3)d.years--
 }
 d.neg=ok?'CLB đồng ý điều khoản mới.':'CLB giữ nguyên đề nghị.';save();discuss(i)
}
function archive(){
 syncHonours();archiveWorld();cupArchive();career198.archive()
 let l=L(),w=matches71()
 l.history.push({rank:rank(),pts:table()[rank()-1].pts,club:(l.wi?teams[l.wi.c][l.wi.t]+' → ':'')+clubs[l.team],detail:g.age+' tuổi • '+w.length+' trận • '+w.reduce((a,b)=>a+b.hits,0)+' đóng góp • '+ovr()+' OVR'})
}
function nextYear(i){
 if(!finished()||g.retired||i>=0&&deal110.withdrawn(L().offers?.[i]))return
 let oldCity=here(),previous=homeClub(),l=L(),d=i<0?null:l.offers[i],years=!pro()&&d?Math.max(1,youth141.target(d)-g.age):1
 const buy=d?.kind==='Mua đứt sau mượn'
 const source=d?signingContext(buy):null
 const before=pro()&&d?source.price:null
 archive();worth195.close()
 for(let step=1;step<=years;step++)closeWindow(yearNo()+step,step===years?d:null)
 const move=before!=null?transferData().windows.at(-1)?.moves.find(m=>m[0]===0):null
 if(move)career198.capture(yearNo()+years,false,before)
 if(pro())bank((52-total())*g.deal.wage,(52-total())+' tuần nghỉ giữa hai mùa')
 monthly(l.opening+364*years+1);ageUp(years);g.deal=d?{country:d.country,id:d.id,role:d.role,years:d.years,wage:d.wage,bonus:d.bonus,cup:d.cup,...(d.parent?{parent:d.parent}:{}),...(d.ln?{ln:d.ln}:{}),...(d.rc?{rc:d.rc}:{}),...(d.yt?{yt:{day:0,r:0}}:{})}:null
 let same=d&&pro()===d.country&&l.team===d.id
 const signing=d&&(buy||!same)?{source,kind:buy?"buy":move?.[5]??"first",fee:move?.[4]??0}:null
 l.opening+=364*years;g.day=l.opening+1
 if(d){l.team=d.id;l.country=d.country;g.c=same?g.c:d.yt?40:clamp([85,70,40][d.role]+fit192.trust(d))}
 if(g.deal?.yt&&!g.deal.yt.day)g.deal.yt.day=g.day
 if(d&&!same)prestige196.joined(d.country*100+d.id)
 youth141.signed()
 deal110.paid(d)
 l.rounds=[];l.live=null;delete l.wi;delete l.lo;delete l.offers;delete l.extension;delete l.request;configure();if(oldCity!==here())life().home=-1;morning();g.e=100;marketNews();seasonMedia(previous,signing);lifeEvent((previous===homeClub()?'Ở lại ':'Gia nhập ')+homeClub());loan113.signed(d,previous)
 note(g.age+' tuổi • '+clubs[l.team]+' • '+ovr()+' OVR');render();profile()
}
function summary(){
 if(!finished())return ntHub()
 modal(rank()===1?'Vô địch '+title()+'!':'Tổng kết mùa giải',`<div class=card>${clubs[L().team]} • Mùa ${1+L().history.length}<h1>Hạng ${rank()} / ${clubs.length}</h1>${table()[rank()-1].pts} điểm • ${ovr()} OVR • ${g.age} tuổi</div>`+
 (pro()?awardSummary():'')+
 (ntSeason()?.champ!=null?choice('World Cup • '+nations[ntSeason().champ]+' vô địch','Xem hành trình của Việt Nam','ntHub()'):'')+
 (pro()?cupSummary()+(quotas[pro()]?'<p>'+(rank()<=quotas[pro()]?'Đã giành vé Champions League mùa sau.':'CLB nằm ngoài top '+quotas[pro()]+', không dự Champions League mùa sau.')+'</p>':''):'')+
 (g.age>=39?'<p>Mùa cuối đã khép lại. Bạn sẽ giải nghệ ở tuổi 40.</p><button class=cta onclick="retire()">Khép lại sự nghiệp</button>':'<button class=cta onclick="market()">Kỳ chuyển nhượng →</button>')+
 choice('Bảng xếp hạng','Xem toàn bộ kết quả','standings()')+choice('Hồ sơ','Xem quá trình phát triển','profile()'))
}
function retire(){if(g.retired||!finished())return;archive();bank((52-total())*g.deal.wage,'Thanh toán cuối hợp đồng');monthly(L().opening+365);g.day=L().opening+365;g.age=40;g.retired=true;lifeEvent('Giải nghệ');render();historyView()}
function fastMenu(){
 modal('Mô phỏng lịch đấu',cupShortcut()+(M().ad?'<p class=warm>Chưa hoàn thành quảng cáo '+networks[M().ad.brand][0]+'. Hạn trước vòng '+M().ad.end+'.</p>':'')+'<p>Khi vắng mặt, bạn vẫn nhận lương nhưng không có điểm trận. Các trận cúp và trận tuyển sẽ được mô phỏng cùng vòng quốc gia. Tua nhanh vẫn tính hạn quảng cáo, lãi vay và các khoản thu chi hằng tháng. '+(pro()?'Máy mô phỏng cơ hội của cả đội dựa trên sức mạnh, vị trí và thời gian trên sân.':'Máy tự chọn phương án an toàn.')+' Cầu thủ nghỉ giữa các trận và nhận lương, thưởng. Các buổi tập và tin nhắn trong khoảng này sẽ bị bỏ qua.</p>'+[5,total()-round()].filter((n,i,a)=>n<=total()-round()&&a.indexOf(n)===i).map(n=>choice(n===total()-round()?'Đến hết mùa':n+' vòng tiếp theo',n+' vòng quốc gia'+(pro()?' cùng cúp và trận tuyển':'')+' • Tự động lưu','fast('+n+')')).join(''))
}
function fast(n){
 if(g.retired||L().live)return
 batch=true
 const target=Math.min(total(),round()+n)
 try{while((round()<target||target===total())&&!finished()){let day=matchDay();while(g.day<day){g.day++;morning()}kick(true);syncCups()}}finally{batch=false;war197.skip();render()}
 finished()?summary():standings()
}

function surroundings(p){
 let target=$('room')
 if(!p.attr){target.innerHTML='';return}
 let locker=p.league&&gameDay()&&!L().live&&!finished()
 if(locker){
 let shirt=paint[L().team]
 target.innerHTML=`<defs><linearGradient id="oak" x2="0" y2="1"><stop stop-color="#1d3550"/><stop offset=".48" stop-color="#0a1526"/><stop offset="1" stop-color="#102039"/></linearGradient><linearGradient id="beam" x2="0" y2="1"><stop stop-color="#cafcff" stop-opacity=".24"/><stop offset="1" stop-color="#cff" stop-opacity="0"/></linearGradient></defs>
 <rect x="-3000" width="6000" height="900" fill="#061325"/>
 ${Array.from({length:13},(_,i)=>`<g transform="translate(${(i-5)*318} 0)">
 <rect x="-155" y="90" width="310" height="720" fill="url(#oak)" stroke="#304561" stroke-width="6"/>
 <rect x="-148" y="109" width="296" height="78" fill="#0b182e"/><rect x="-123" y="184" width="246" height="5" fill="#c5ffff"/>
 <path d="M0 246v24l-91 40h182L0 270" fill="none" stroke="#65778b" stroke-width="6"/>
 <path d="M-36 276Q0 312 36 276L93 299L129 380L76 401L69 382L76 563L-76 563L-69 382L-76 401L-129 380L-93 299Z" fill="${shirt}"/>
 <path d="M-91 301L-70 379M91 301L70 379M-41 278Q0 326 41 278" stroke="#0004" stroke-width="10" fill="none"/>
 <text y="460" text-anchor="middle" font-size="106" fill="${shirt==='#e4efff'?'#122f5e':'white'}" font-weight="bold">${(i+14)==p.no?8:i+14}</text>
 <path d="M-122 189H122L164 564H-164Z" fill="url(#beam)"/>
 <text y="159" text-anchor="middle" font-size="27" letter-spacing="5" fill="#d9eeff" font-weight="bold">${abbr[L().team]}</text></g>`).join('')}
 <rect x="-3000" y="645" width="6000" height="180" fill="#102342"/><path d="M-3000 650H3000" stroke="#526486" stroke-width="23"/>`
 }else if(p.h>=17&&!p.league?.live||p.retired){
 target.innerHTML=`<rect x="-2200" width="4600" height="900" fill="#051026" opacity=".35"/><path stroke="#0b1629" stroke-width="23" d="M-2200 605H2500M-2200 112H2500M-250 0V700M250 0V700M-520 0V700M520 0V700"/><rect x="-2400" y="612" width="4900" height="310" fill="#0b192b"/><rect x="142" y="548" rx="36" width="640" height="180" fill="#304264"/><rect x="170" y="657" rx="22" width="630" height="57" fill="#47567a"/><path d="M-346 414V715" stroke="#ac8164" stroke-width="9"/><circle cx="-346" cy="394" r="210" fill="url(#glow)" opacity=".57"/><path d="M-394 303H-298L-269 420H-423Z" fill="#ffe3b5"/>`
 }else target.innerHTML=''
}
function drillGain(j,k){
 let before=mean(g.attr[j]),old=g.attr.map(row=>row.slice())
 train(j,k)
 let gain=mean(g.attr[j])-before
 g.attr=old;sync()
 return gain<.005?'Đạt giới hạn':('+'+gain.toFixed(2)+' '+groups[j])
}
function trainingMenu(){
 if(hurting())return medicalHub()
 modal('Sân tập',`<p>${g.h}:00 • ${g.e} năng lượng • OVR ${ovr()}</p>`+list().slice(0,3).map(([t,h,e,m,c,k],i)=>{
 let j=L()&&i===2?secondary():g.pos
 let reason=g.done.includes(i)?'Đã tập hôm nay':g.h+h>22?'Quá 22 giờ':g.e+e<0?'Cần hồi sức':''
 return choice(t,reason||h+' giờ • '+e+' năng lượng • '+m+' tinh thần'+(c?' • +'+c+' HLV':'')+' • '+drillGain(j,k),'act('+i+')',!!reason)
 }).join('')+(L()?choice('Bài tập chuyên sâu','2 giờ • −20 năng lượng • Chọn một trong 42 chỉ số','focusMenu()',g.done.includes(7)||g.h>20||g.e<20)+dev102.link():''))
}
function focusMenu(){
 modal('Bài tập chuyên sâu','<p>Chọn một chỉ số để tập riêng. Mức tăng phụ thuộc tuổi, phong độ và tiềm năng.</p>'+groups.map((n,i)=>`<details><summary>${n}</summary>${facets[i].map((s,j)=>choice(s,'Hiện tại '+g.attr[i][j].toFixed(1),'focusDrill('+i+','+j+')',g.attr[i][j]>=g.pot)).join('')}</details>`).join(''))
}
function focusDrill(i,j){
 if(hurting())return medicalHub()
 if(g.done.includes(7)||g.h>20||g.e<20)return
 let row=g.attr[i].slice();grow(i,2);row[j]=g.attr[i][j];g.attr[i]=row;sync()
 g.done.push(7);g.h+=2;g.e-=20;dev102.learn(1);note(facets[i][j]+' • '+row[j].toFixed(1));if(pro())exertion(20);render()
}

const morePaths=['M6 3H16L20 7V21H4V3ZM15 3V8H20M8 12H16M8 16H13','M3 6H20V20H3ZM4 6L17 2V6M21 11H15V15H21Z','M3 20V17Q3 13 9 13T15 17V20ZM6 7A3 3 0 1 0 12 7A3 3 0 1 0 6 7M16 5Q22 8 16 11M18 14Q22 14 22 20','M4 5L12 12L4 19ZM13 5L21 12L13 19Z','M4 17H20L18 14V9A6 6 0 0 0 6 9V14ZM10 21H14','M4 4H20V20H4ZM4 17L9 12L13 15L17 10L20 13M10 8H11']
const watch=()=>String(g.h).padStart(2,'0')+':00'
const fullDate=()=>new Date(Date.UTC(2027,6,11+g.day)).toLocaleDateString('vi-VN',{weekday:'long',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
