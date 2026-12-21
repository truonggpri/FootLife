const R=()=>g.people,person=i=>R().all[i],partner=()=>person(R().partner),pick=a=>a[Math.floor(Math.random()*a.length)]
const traits=['Chung thủy','Tham vọng','Vật chất','Ghen tuông','Tự trọng','Bao dung','Hướng ngoại','Độc lập']
const happy=v=>R().joy=clamp(R().joy+v)
function lifeEvent(t){R().book.unshift([stamp(),g.age,t]);R().book.length=Math.min(220,R().book.length)}
function npc(name,role,age,job,female=false,bond=40){
 let p={id:R().all.length,name,role,age,job,female,bond,trust:bond,city:g.city,health:100,traits:traits.map(()=>Math.floor(Math.random()*90)+10),chat:[],mem:[],last:g.day,look:Math.floor(Math.random()*6),gifts:[],likes:pick(['Nhiếp ảnh','Du lịch','Bóng đá','Âm nhạc','Đọc sách','Ẩm thực'])}
 R().all.push(p);return p
}
function say(p,s,mine=false){
 p.chat.push([stamp(),s,mine]);if(p.chat.length>32)p.chat.shift()
 p.unread=!mine;p.sent=g.day
}
function remember(p,t){p.mem.unshift([stamp(),t]);p.mem.length=Math.min(18,p.mem.length)}
function bond(p,b,t,j=0){p.bond=clamp(p.bond+b);p.trust=clamp(p.trust+t);happy(j)}
const mates=()=>R()?.all.filter(p=>p.role==='team'&&!p.former&&p.club===homeClub()).sort((a,b)=>(a.slot??0)-(b.slot??0))||[]
const chemistry=()=>mates().length?Math.max(-4,Math.min(4,Math.round((mean(mates().map(p=>p.bond))-45)/11))):0
function setupPeople(){
 if(!R()){
 let level=pick([0,1,2])
 g.people={all:[],book:[],joy:72,level,partner:-1,day:g.day,month:monthNo(g.day),year:g.age,stage:0}
 let dad=npc(pick(['Minh Đức','Văn Hùng','Anh Tuấn']),'Bố',g.age+pick([25,29,32]),['Thợ mộc','Kỹ sư','Chủ doanh nghiệp'][level],false,80)
 let mum=npc(pick(['Ngọc Lan','Mai Hoa','Thu Hà']),'Mẹ',g.age+pick([23,25,28]),['Thợ may','Giáo viên','Bác sĩ'][level],true,85)
 dad.income=[7,21,90][level];mum.income=[6,14,53][level]
 if(roll(75))npc(pick(['Minh Châu','Thảo Vy']),'Em gái',Math.max(6,g.age-5),'Học sinh',true,70)
 if(roll(40))npc('Quốc Bảo','Anh trai',g.age+3,'Sinh viên',false,66)
 say(mum,'Con ăn cơm chưa? Rảnh thì gọi cho mẹ nhé.')
 say(dad,'Cả nhà luôn đứng sau con. Nhớ giữ đôi chân của mình đấy!')
 lifeEvent('Bắt đầu nhật ký • '+homeClub())
 for(let h of L()?.history||[])if(h.club)R().book.push(['Mùa trước','—',h.club+' • Hạng '+h.rank])
 }
 let r=R()
 // Migrate V0.7.2 contacts while their old squad slots are still known.
 if(pro()&&r.club===homeClub()&&r.rosterYear===yearNo()){
  for(const p of mates())if(p.playerId==null&&Number.isInteger(p.slot))p.playerId=playerInfo(pro(),L().team,p.slot).id
 }
 if(L()&&(r.club!==homeClub()||pro()&&r.rosterYear!==yearNo())){
 const joined=r.club!==homeClub(),id=L().team,shape=shapeFor(id)
 const contacts=new Map()
 for(const p of r.all)if(p.role==='team'){
  if(p.playerId!=null)contacts.set(p.playerId,p)
  p.former=true
 }
 r.club=homeClub();r.rosterYear=yearNo()
 for(let k=0;k<(pro()?24:15);k++){
 const who=pro()?playerInfo(pro(),id,k):null,pos=who?.pos??shape[k]
 const p=contacts.get(who?.id)??npc(who?.name||rosterName(id,k),'team',who?who.age-Math.max(0,g.age-r.year):16,positions[pos],false,pos===g.pos?32:48)
 p.former=false;p.playerId=who?.id
 p.slot=k;p.gen=who?.gen??0;p.club=r.club;p.city=here();p.rival=pos===g.pos;p.mentor=pro()&&who.age>=g.age+6&&!p.rival
 }
 if(joined&&!pro())say(mates()[0],'Chào mừng tới '+r.club+'! Khi nào rảnh đi ăn cùng đội nhé.')
 }
 if(g.age>=18&&!r.created){
 r.created=true
 ;[['Sofia Martínez','Madrid','Kiến trúc sư'],['Linh Đan',g.city,'Nhiếp ảnh gia'],['Mia Clarke','Manchester','Bác sĩ'],['Isla Reed','London','Ca sĩ'],['Lucía Vega','Barcelona','Nhà thiết kế'],['An Nhiên',g.city,'Phóng viên']].forEach(([n,c,j],i)=>{
 let p=npc(n,'date',Math.max(18,g.age+pick([-2,0,2,4])),j,true,15)
 p.city=i===0?c:i===1?here():c;p.fit=60+Math.floor(Math.random()*40);p.look=i
 })
 }
}
function rosterName(id,k){return ['Leo','Kai','Hugo','Raul','Noah','Marc','Eli','Omar','Ivan','Sam','Oscar','Bruno','James','Toni','Diego'][(id+k)%15]+' '+['Reyes','Mills','Diaz','Gomes','Berg','Kim','Castro','Silva','Stone','Rossi','Torres','Park','Costa','Holt','Dunn'][(k+id*3)%15]}
const children=()=>R().all.filter(p=>p.role==='Con')
function childBill(){return children().reduce((s,p)=>s+(p.age>=18?0:250+(p.school||0)+(p.academy?350:0)),0)}
function familyBill(){
 if(!R())return
 let m=life().month
 let bill=children().reduce((sum,p)=>sum+(m<monthNo(p.born+18*364)?250+(p.school||0)+(p.academy?350:0):0),0)
 if(R().baby&&monthNo(R().baby.due)<=m)bill+=250
 if(bill)ledger('Nuôi con & giáo dục',-bill)
 const help=family208.bill() // V0.20.8
 if(help)ledger('Gửi tiền cho gia đình',-help)
}
function tickPeople(){
 let r=R();if(!r||r.day===g.day)return
 let years=Math.max(0,g.age-r.year),months=Math.max(0,monthNo(g.day)-r.month),d=g.day-r.day
 r.year=g.age;r.month=monthNo(g.day);r.day=g.day
 for(let p of r.all){
 p.age+=years
 if(years&&p.role==='Em gái')p.job=p.age>=22?'Nhân viên văn phòng':p.age>=18?'Sinh viên':'Học sinh'
 if(years&&p.role==='Anh trai'&&p.age>=22)p.job='Kỹ sư'
 if(p.role==='Con'){p.age=Math.floor((g.day-p.born)/364);p.job=p.age<6?'Mầm non':p.age<18?'Học sinh':'Đã trưởng thành';if(p.age>=18){p.academy=false;p.school=0}if(p.academy)p.talent=limit(p.talent+years*2)}
 if(p===partner()&&p.trust>40)p.warned=false
 if(p.block&&g.day>=p.block){
 p.block=0
 if(p.traits[5]>45){say(p,'Mình đã bình tĩnh hơn rồi. Nói chuyện lại nhé?');bond(p,4,4)}else say(p,'Mình đã bỏ chặn. Mình vẫn cần một lời xin lỗi.')
 }
 if(p===partner()&&months&&p.trust>55&&p.traits[0]>65&&g.day-p.last<=28){bond(p,1,2,1)}
 if(months&&g.day-p.last>28&&(p.id<2||p===partner()||p.bond>=70)){
 let far=p===partner()&&p.city!==here()
 bond(p,-Math.min(8,months*(far&&p.traits[7]<60?3:1)),far?-1:0)
 }
 if(p.id<2&&months){
 p.health=clamp(p.health-years*2)
 if(!p.ill&&roll(Math.min(55,months*(p.age>55?6:2)))){p.health=clamp(p.health-23);p.ill=true;say(p,'Bác sĩ hẹn tái khám. Con rảnh gọi về nhé.');lifeEvent(p.role+' cần điều trị.');happy(-4)}
 }
 }
 if(months){let family=mean(r.all.slice(0,2).map(p=>p.bond)),mood=partner()?partner().bond:family
 happy(Math.round((family+mood-125)/20))}
 let p=partner()
 if(p&&g.day-p.last>=7&&!p.unread&&!p.block)say(p,p.city!==here()?'Em nhớ anh. Tối nay mình gọi video nhé?':'Cuối tuần mình đi đâu đó được không anh?')
 if(p&&p.trust<16&&!p.block&&!p.warned){say(p,'Em cần thời gian suy nghĩ.');p.block=g.day+3;p.warned=true}
 if(r.baby&&g.day>=r.baby.due&&!r.baby.ready){
 let baby=r.baby;baby.ready=true
 let kid=npc(baby.name,'Con',0,'Mầm non',baby.girl,85)
 kid.city=person(baby.mother).city;kid.born=baby.due;kid.age=Math.floor((g.day-kid.born)/364);kid.talent=Math.round((ovr()+person(baby.mother).traits[1])/2);kid.foot=g.foot;kid.traits[7]=person(baby.mother).traits[7];kid.mother=baby.mother
 lifeEvent('Chào đón '+kid.name+' ra đời');r.book[0][0]=new Date(Date.UTC(2027,6,11+kid.born)).toLocaleDateString('vi-VN');say(person(baby.mother),'Con chào đời rồi! Mình cùng chăm sóc con nhé.');happy(20);r.baby=null
 }
 if(g.day%7===3&&L()&&mates().length){let a=pick(mates());if(!a.block)say(a,a.rival?'Hôm nay đấu tập một trận chứ?':'Chúc cậu tập tốt. Nhớ nghỉ ngơi đấy!')}
 if(d>0&&g.day%14===0&&!person(1).unread)say(person(1),'Cả nhà vừa xem lại trận của con. Nhớ con nhiều!')
}
function titleOf(p){
 if(p.role==='date')return p===partner()?['','Đang yêu','Đính hôn','Đã kết hôn'][R().stage]:p.ex?'Người cũ':p.met?'Đang tìm hiểu':'Gợi ý kết đôi'
 if(p.role==='team')return (p.former||p.club!==homeClub()?'Đồng đội cũ':p.bond>=78?'Bạn thân':p.bond<20?'Kình địch':p.mentor?'Đàn anh':p.rival?'Cạnh tranh vị trí':p.bond<35?'Ganh đua':'Đồng đội')+' • '+p.club
 return p.role
}
function face(p){
 if(p.role==='Nhóm')return `<svg width="50" height="50" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="30" fill="#24345c"/><circle cx="20" cy="26" r="7" fill="#a597ff"/><circle cx="40" cy="26" r="7" fill="#4affa9"/><circle cx="30" cy="21" r="8" fill="#efb188"/><path d="M8 48Q20 34 30 36Q40 34 52 48Q30 60 8 48" fill="#142942"/></svg>`
 let col=pal[p.look],hair=['#341d28','#251c27','#604139','#d49152','#382632','#1c2436'][p.look],skin=['#efb188','#c47c55','#f5be99'][p.look%3]
 return `<svg width="50" height="50" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="30" fill="${col}"/><path d="M11 50Q11 9 30 8Q50 8 50 50" fill="${p.female?hair:'none'}"/><path d="M8 51Q30 32 52 51Q30 69 8 51" fill="#142942"/><rect x="15" y="10" width="30" height="34" rx="15" fill="${skin}"/><path d="M14 29Q9 6 30 6Q49 6 46 29L38 16Q31 21 18 20Z" fill="${hair}"/><circle cx="24" cy="28" r="1.6"/><circle cx="36" cy="28" r="1.6"/><path d="M26 35Q30 39 34 35" fill="none" stroke="#8a3633" stroke-width="1.5"/></svg>`
}
function contact(p,chat=false){
 let last=p.chat.at(-1)
 return `<button class=contact onclick="${chat?'chatWith':'visit'}(${p.id})">${face(p)}<span>${p.unread?'● ':''}${esc(p.name)}<small>${esc(chat&&last?last[1]:titleOf(p)+' • '+p.age+' tuổi')}</small></span><b>${chat?(room213.pending(p.id)||inbox83.pending(p.id)||npc206.pending(p.id)?'↩':'›'):p.bond+' ♥'}</b></button>`
}
function messages(){
 let r=R()
 const wait=inbox83.waiting()+npc206.waiting()
 modal('Tin nhắn',(wait?'<p class=tag>'+wait+' NGƯỜI ĐANG CHỜ BẠN TRẢ LỜI</p>':'')+room213.link()+choice('Hộp thư đội bóng',g.read?'Đã đọc':pro()?'Tin từ CLB hôm nay':'Lịch học viện và lời mời hôm nay','teamMail()')+r.all.filter(p=>p.chat.length).sort((a,b)=>Number(b.unread)-Number(a.unread)||b.sent-a.sent).map(p=>contact(p,true)).join(''))
}
function directory(tab=0){
 let r=R(),items=r.all.filter(p=>tab===0?p.role!=='team'&&p.role!=='Nhóm'&&p.role!=='Sao'&&p.role!=='Đại diện'&&(p.role!=='date'||p===partner()):tab===1?p.role==='date':p.role==='team')
 if(tab===3)return diary()
 let intro=tab===0?'Gia cảnh '+['khó khăn','ổn định','khá giả'][r.level]+' • '+g.city+'<br>Nuôi con '+pounds(childBill())+'/tháng':tab===1?g.age<18?'Mở khi tròn 18 tuổi.':'Mỗi người có công việc và sở thích riêng. Hãy dành thời gian tìm hiểu nhau.':'Ăn ý '+change(chemistry())+' điểm % khi thi đấu • Cần ăn ý từ 0 để đeo băng đội trưởng.'
 if(tab===2)items.sort((a,b)=>Number(b.club===homeClub())-Number(a.club===homeClub())||b.bond-a.bond)
 modal(['Gia đình','Hẹn hò','Bạn bè','Nhật ký'][tab],`<div class=love>${metric('Hạnh phúc',r.joy)}<small>${intro}</small></div>`+(tab===2&&L()?room213.link()+choice('Đội hình hiện tại','Chiến thuật và suất đá chính','squad()'):'')+(r.baby&&tab===0?'<p>Đang chờ '+esc(r.baby.name)+' • Còn '+(r.baby.due-g.day)+' ngày</p>':'')+items.map(p=>contact(p)).join('')+(tab===2&&!items.length?'<p>Gia nhập CLB để gặp đồng đội.</p>':''))
}
function diary(){
 modal('Nhật ký cuộc đời','<p class=tag>'+esc(g.name)+' • '+g.age+' TUỔI</p>'+R().book.map(([dt,a,t])=>`<div class=memory><small>${esc(dt)} • ${a} tuổi</small><p>${esc(t)}</p></div>`).join('')+choice('Hoạt động gần đây','Xem nhật ký hằng ngày','openApp(5)'))
}
function chatWith(id){
 let p=person(id);p.unread=false;render()
 modal(esc(p.name),'<div class=thread>'+p.chat.slice(-12).map(([dt,s,mine])=>`<div class="${mine?'minechat':'theirs'}">${p.role==='Nhóm'&&!mine&&s.includes(': ')?'<b>'+esc(s.slice(0,s.indexOf(': ')))+'</b><br>'+esc(s.slice(s.indexOf(': ')+2)):esc(s)}<small>${dt} • ${mine?'Đã xem':'Đã đọc'}</small></div>`).join('')+'</div>'+
 (p.block?'<p>Đã chặn liên lạc • Còn '+(p.block-g.day)+' ngày</p>':g.retired||busy()?'':(p.role==='Sao'?buzz152.quick(p):room213.quick(p)+(npc206.quick(p)||inbox83.quick(p)))+(p.role==='Nhóm'||p.role==='Sao'?'':[['Hỏi thăm','Quan tâm'],['Hẹn gặp','Mời đi chơi'],['Xin lỗi','Làm lành'],['Đừng làm phiền nữa','Có thể bị chặn']].map(([s,t],i)=>choice(s,t,'textFriend('+id+','+i+')',p.textDay===g.day)).join('')))+
 (p.role==='Nhóm'||p.role==='Sao'?'':choice('Mở hồ sơ','Gọi điện, gặp mặt, tặng quà','visit('+id+')'))+choice('← Tin nhắn','Xem hội thoại khác','messages()'))
 let thread=pop.querySelector('.thread');thread.scrollTop=thread.scrollHeight
}
const busy=()=>!!L()?.live||(!L()&&g.day===7&&g.stage<3)
function textFriend(id,k){
 let p=person(id)
 if(p.block||p.role==='Nhóm'||p.textDay===g.day||busy())return
 p.textDay=p.last=g.day
 say(p,['Hôm nay thế nào rồi?','Hôm nào gặp nhau nhé?','Mình xin lỗi vì đã làm bạn buồn.','Đừng làm phiền nữa!'][k],true)
 let msg=['Cảm ơn đã hỏi thăm. Vẫn ổn, nhớ giữ sức nhé!','Được đấy, chọn một hoạt động trong hồ sơ nhé!','Mình hiểu. Cùng cố gắng nhé.','Được, vậy tạm thời đừng liên lạc nữa.'][k]
 if(k===1&&p.trust<25){msg='Mình muốn trò chuyện thêm trước khi gặp.'}
 if(k===3){bond(p,-16,-20,-3);p.block=g.day+2+Math.floor(p.traits[4]/25);remember(p,'Bị gạt đi khi đang trò chuyện')}
 else if(k===2){bond(p,2,Math.round(p.traits[5]/10),2);remember(p,'Đã nhận lời xin lỗi')}
 else{bond(p,4,5,1);if(k===0&&p.mem.length)msg='Vẫn nhớ chuyện lần trước — '+p.mem[0][1]+'. Cảm ơn đã hỏi thăm!'}
 say(p,msg);chatWith(id)
}
function eventsFor(p){
 let a=[['Gọi video',0,1,6,8],['Ăn cơm cùng nhau',0,2,10,7],['Đi xem phim',30,2,11,6],['Nhà hàng',120,2,14,7],['Du lịch cuối tuần',1800,5,18,12]]
 if(p.id<2)a.push(['Về thăm nhà',pro()?750:0,5,16,15])
 if(p.ill)a.push(['Đưa đi điều trị',pro()?500:0,2,20,15])
 if(p.role==='Em gái'&&p.age<22)a.push(['Hỗ trợ học phí',300,1,15,10])
 if(p.role==='team')a.push(['Tập phối hợp',0,2,10,10],['Thách đấu',0,2,4,1])
 if(p.role==='Con')a.push(['Chơi cùng con',0,2,15,12])
 return a
}
function visit(id){
 let r=R(),p=person(id),dateNPC=p.role==='date',k=r.stage,partnerNow=p===partner(),s=face(p)+`<p>${esc(titleOf(p))} • ${p.age} tuổi<br>${esc(p.job)} • ${esc(p.city)} • ${esc(p.likes)}${p.income?'<br>'+p.income+' triệu ₫/tháng • Sức khỏe '+p.health+'/100'+(p.ill?' • Cần khám':''):''}${dateNPC?'<br>Tương thích '+p.fit+'%':''}</p>`
 s+=metric(dateNPC?'Tình cảm':'Gắn bó',p.bond)+metric('Tin tưởng',p.trust)
 s+='<details><summary>Tính cách & ký ức</summary>'+traits.map((t,i)=>'<div class="row log">'+t+'<small>'+(i<2||p.trust>=i*11?p.traits[i]+'/100':'Chưa rõ')+'</small></div>').join('')+p.mem.map(([d,t])=>'<p>'+d+' • '+esc(t)+'</p>').join('')+'</details>'
 if(g.retired||busy())return modal(esc(p.name),s)
 if(p.gifts.length)s+='<p>Quà đã nhận • '+esc(p.gifts.slice(-4).join(', '))+'</p>'
 if(p.role==='Con')s+='<p>Năng khiếu bóng đá '+p.talent+'/99 • Chân '+esc(p.foot)+'</p>'
 if(dateNPC&&!p.met)return modal(esc(p.name),s+choice('Gửi lời làm quen','Tôn trọng quyết định của đối phương','meet('+id+')',p.retry>g.day||!!partner()))
 if(p.age>=5)s+=choice('Tin nhắn',p.block?'Tạm bị chặn':'Xem trò chuyện','chatWith('+id+')')
 if(p.block)return modal(esc(p.name),s)
 s+=family208.line(p) // V0.20.8
 const act=(t,sub,key,disabled=false)=>choice(t,sub,'personal('+id+',\''+key+'\')',disabled)
 if(dateNPC&&!partner())s+=act(p.ex?'Đề nghị quay lại':'Tỏ tình','Cần tình cảm và tin tưởng • Có thể bị từ chối','ask',p.retry>g.day)
 if(partnerNow){
 if(!p.public)s+=act('Công khai tình cảm','Đăng bài chung lên mạng xã hội','public')
 if(!p.living||p.city!==here())s+=act('Mời về sống chung','Tùy công việc và mức độ tin tưởng','live')
 if(k===1)s+=act('Cầu hôn','Nhẫn £1.500 • Cần ít nhất 75 tình cảm và 65 tin tưởng','propose',g.wallet<1500||p.retry>g.day)
 if(k===2)s+=choice('Tổ chức đám cưới','Chọn nơi, ngân sách và khách mời','wedding()')
 if(k===3&&!r.baby)s+=choice('Cùng lên kế hoạch có con',g.age===39&&g.day+270>L().opening+365?'Không còn đủ 270 ngày trước khi giải nghệ':'Nuôi con từ £250/tháng • Cần cả hai đồng ý','babyPlan()',g.age===39&&g.day+270>L().opening+365)
 s+=choice(k===3?'Ly hôn':'Chia tay','Xem hậu quả trước khi quyết định','separate()')
 }
 if(p.role==='Con'&&p.age>=6&&p.age<18)s+=act(p.school?'Chuyển về trường công':'Chọn trường tư',p.school?'Miễn học phí':'+£500/tháng','school')+act(p.academy?'Rời học viện':'Vào học viện bóng đá',p.academy?'Ngừng đóng phí':'+£350/tháng','academy')
 s+=choice('Tặng quà','Hoa, trang sức, điện thoại, nhà và xe','gifts('+id+')',p.giftDay===g.day)
 s+='<p class=tag>GẶP GỠ • '+watch()+'</p>'+eventsFor(p).map(([t,v,h],i)=>choice(t,p.meetDay===g.day?'Đã gặp hôm nay':g.h+h>22?'Quá 22 giờ':pounds(v)+' • '+h+' giờ','hang('+id+','+i+')',p.meetDay===g.day||g.h+h>22||v>g.wallet||p.age<4&&i!==5)).join('')
 modal(esc(p.name),s)
}
function meet(id){
 let p=person(id);if(g.age<18||p.age<18||partner())return
 if(p.fit<70&&p.traits[4]>60&&!p.retry){p.retry=g.day+7;return modal(esc(p.name),'<p>Cảm ơn bạn. Tuần này mình chưa muốn làm quen.</p>')}
 p.met=true;say(p,'Chào anh! Em thích '+p.likes.toLowerCase()+'. Anh có sở thích gì ngoài bóng đá không?')
 lifeEvent('Làm quen với '+p.name);chatWith(id)
}
function hang(id,i){
 let p=person(id),[t,v,h,b,u]=eventsFor(p)[i]
 if((t==='Tập phối hợp'||t==='Thách đấu')&&hurting())return medicalHub()
 if(p.meetDay===g.day||g.h+h>22||v>g.wallet||p.block)return
 p.meetDay=p.last=g.day;g.h+=h
 if(v)ledger(t,-v)
 if(t==='Đưa đi điều trị'){p.health=95;p.ill=false;lifeEvent(p.name+' đã hồi phục')}
 if(t==='Tập phối hợp'){train(secondary(),p.mentor?3:2);g.e=clamp(g.e-12);if(pro())exertion(12)}
 if(t==='Thách đấu'){let win=roll(50);g.c=clamp(g.c+(win?3:-1));b=win&&p.rival?-6:6;t+=win?' • Bạn thắng':' • Bạn thua'}
 if(p.role==='date'){
 if(i>0&&p.city!==here()&&p.trust>=25){remember(p,'Hẹn gặp khi yêu xa tại '+p.city)}
 b+=Math.floor((p.fit-75)/8)+(p.traits[6]>65&&i>1?3:0)
 if(i>0&&p.trust<25){b=0;u=3;v&&ledger('Hoàn tiền',v);t='Từ chối hẹn • Cần thêm tin tưởng'}
 else if(i>0){p.dates=(p.dates||0)+1
 if(p.dates%3===1){article('Paparazzi',g.name+' được bắt gặp bên '+p.name,'Hai người vừa xuất hiện cùng nhau. '+(p.public?'Cổ động viên gửi lời chúc.':'Cả hai chưa xác nhận chuyện hẹn hò.'));impact(65,0,p.public?0:4)}
 }
 }
 bond(p,b,u,b>0?5:-1);remember(p,t);say(p,b>0?'Hôm nay vui lắm! Cảm ơn vì đã dành thời gian.':'Hôm nay có lẽ chưa phải lúc.')
 if(p.bond>=78&&!p.close&&p.role==='team'){p.close=true;lifeEvent('Trở thành bạn thân với '+p.name)}
 doneLife(t+' • '+p.name,()=>visit(id))
}
function gifts(id){
 let p=person(id)
 modal('Quà cho '+esc(p.name),choice('Một bó hoa','£20','give('+id+',-1)',g.wallet<20)+life().assets.filter(a=>a.i<18&&a.i!==life().home&&!a.rent).map(a=>choice(goods[a.i][0],'Chuyển quyền sở hữu • '+pounds(sale(a)),'giftCheck('+id+','+a.i+')')).join('')+'<p>Nhà đang ở hoặc cho thuê cần được để trống trước khi tặng.</p>')
}
function giftCheck(id,i){modal('Xác nhận tặng?',choice(goods[i][0],'Tặng vĩnh viễn cho '+esc(person(id).name),'give('+id+','+i+')'))}
function give(id,i){
 let p=person(id);if(p.giftDay===g.day)return
 let t=i<0?'Hoa':goods[i][0]
 if(i<0)ledger('Hoa',-20)
 else{let l=life();if(!owned(i))return;l.assets=l.assets.filter(a=>a.i!==i);if(l.car===i)l.car=-1;l.wear=l.wear.map(j=>j===i?-1:j);if(i<10)lifeEvent('Tặng '+t+' cho '+p.name)}
 p.giftDay=p.last=g.day;p.gifts.push(t);bond(p,i<0?5:9+Math.floor(p.traits[2]/10),3,4);remember(p,'Được tặng '+t);say(p,'Cảm ơn món quà nhé!');doneLife('Tặng '+t+' cho '+p.name,()=>visit(id))
}
function personal(id,key){
 let r=R(),p=person(id),t=''
 if(key==='school'||key==='academy'){p[key]=key==='school'?(p.school?0:500):!p.academy;t=key==='school'?(p.school?'Vào trường tư':'Vào trường công'):(p.academy?'Gia nhập học viện':'Rời học viện')}
 else{
 if(g.age<18||p.age<18||p.role!=='date')return
 if(key==='ask'){
 if(partner())return
 if(p.bond<52||p.trust<40+(p.traits[4]/6)||!p.dates){p.retry=g.day+2;say(p,'Em muốn thêm thời gian để hiểu nhau. Hãy thử hẹn gặp sau khi tin tưởng nhau hơn nhé.');return chatWith(id)}
 r.partner=id;r.stage=1;p.ex=false;t='Bắt đầu yêu nhau'
 }else if(!partner()||partner()!==p)return
 else if(key==='live'){
 if(p.trust<55+p.traits[1]/6){say(p,'Em chưa sẵn sàng đổi chỗ ở và công việc.');return chatWith(id)}
 p.living=true;p.city=here();children().filter(a=>a.mother===id).forEach(a=>a.city=here());t='Dọn về sống chung tại '+here()
 }else if(key==='public'){p.public=true;social(g.name,'Chúng mình đang hạnh phúc bên nhau • '+p.name,1,'stands',true,'Chúc hai bạn luôn hạnh phúc!');voice200.couple([M().feed[0]],p.name,M().feed[0].comments[0]);impact(450,3,2);t='Công khai tình cảm'}
 else if(key==='propose'){
 if(p.trust<65||p.bond<75||p.dates<2){p.retry=g.day+3;say(p,'Em chưa sẵn sàng. Em muốn chúng mình có ít nhất hai buổi hẹn và hiểu nhau hơn.');return chatWith(id)}
 ledger('Nhẫn đính hôn',-1500);r.stage=2;t='Đính hôn'
 }
 }
 bond(p,5,5,8);lifeEvent(t+' • '+p.name);remember(p,t);doneLife(t,()=>visit(id))
}
const venues=['Quê nhà','Bãi biển','Lâu đài'],budgets=[2500,15000,120000],guestLists=['Gia đình','Gia đình và đồng đội','Bạn bè, đội bóng và báo chí']
function wedding(){
 modal('Lễ cưới',`<form onsubmit="event.preventDefault();marry()"><p>Số dư ${pounds(g.wallet)}</p><label>Địa điểm<select id=venue6>${opts(venues)}</select></label><label>Ngân sách<select id=budget6>${opts(budgets.map(pounds))}</select></label><label>Khách mời<select id=guests6>${opts(guestLists)}</select></label><small>Sau cưới, khi ly hôn sẽ chia đôi phần tài sản ròng tăng thêm. Phần chia trừ vào tài khoản và có thể gây âm số dư.</small><button class=cta>Tổ chức đám cưới</button></form>`)
}
function marry(){
 let p=partner(),r=R(),v=budgets[$('budget6').selectedIndex],place=$('venue6').value,guests=$('guests6').value
 if(v>g.wallet)return modal('Chưa đủ tiền',choice('Đổi ngân sách','Số dư '+pounds(g.wallet),'wedding()'))
 if(!p||r.stage!==2)return
 ledger('Lễ cưới',-v);r.stage=3;r.wedDay=g.day;p.public=true;r.startWorth=wealth();bond(p,12,12,20)
 let t='Kết hôn với '+p.name+' • '+place+' • '+guests
 remember(p,t);lifeEvent(t);article('Lễ cưới',g.name+' kết hôn với '+p.name,place+' • '+guests+'.');impact(900,5,-5)
 if(guests!==guestLists[0])mates().forEach(a=>bond(a,4,2))
 doneLife(t,diary)
}
function babyPlan(){
 let p=partner()
 if(p.bond<65||p.trust<65)return modal('Cần thêm thời gian','<p>Em muốn cả hai ổn định hơn trước khi có con. Mình cần ít nhất 65 tình cảm và tin tưởng.</p>')
 modal('Đón thành viên mới','<form onsubmit="event.preventDefault();planChild()"><p>Hai bạn cùng muốn có con. Dự kiến đón bé sau 270 ngày trong game, bao gồm cả kỳ nghỉ giữa mùa.</p><label>Tên con<input id=bname required maxlength=25 value="Minh An"></label><button class=cta>Xác nhận kế hoạch</button></form>')
}
function planChild(){
 let name=$('bname').value.trim()
 if(!name||R().stage!==3||R().baby)return
 R().baby={name,due:g.day+270,mother:partner().id,girl:roll(50)}
 lifeEvent('Mong chờ bé '+name);doneLife('Gia đình sắp có thêm thành viên',()=>directory(0))
}
const splitAmount=()=>R().stage===3?Math.max(0,Math.round((wealth()-R().startWorth)/2)):0
function separate(){
 modal('Kết thúc mối quan hệ?',choice('Xác nhận '+(R().stage===3?'ly hôn':'chia tay'),'Chia tài sản '+pounds(splitAmount())+' • Vẫn tiếp tục nuôi con','endLove()'))
}
function endLove(){
 let r=R(),p=partner(),v=splitAmount(),t=r.stage===3?'Ly hôn':'Chia tay'
 if(v)ledger(t,-v)
 if(p.public)article('Đời tư',g.name+' và '+p.name+' đã chia tay','Hai người mong khán giả tôn trọng quyết định riêng.')
 lifeEvent(t+' • '+p.name);remember(p,t);p.ex=true;p.living=p.public=false;p.retry=g.day+7;bond(p,-35,-30,-24);p.dates=0
 r.partner=-1;r.stage=0;doneLife(t,()=>directory(1))
}
function decide(i){
 let p=partner(),l=L(),d=l.offers?.[i]
 if(!p||!d)return nextYear(i)
 let old=l.team,c=l.country;l.team=d.id;l.country=d.country
 let dest=here();l.team=old;l.country=c
 if(dest===here()||dest===p.city)return nextYear(i)
 let yes=p.trust+p.bond>=95+Math.floor(p.traits[1]/2)+children().length*4
 modal('Chuyển tới '+dest+'?',face(p)+'<p>'+esc(p.name)+' • “Em đang làm '+p.job.toLowerCase()+' ở '+p.city+'. '+(children().length?'Con cũng đã quen trường. ':'')+'Mình bàn kỹ trước khi ký nhé?”</p>'+
 choice('Ở lại CLB hoặc xem đề nghị khác','Chưa ký hợp đồng mới','windowMarket()')+
 choice('Cùng bàn chuyện chuyển nhà',yes?'Hai người đồng thuận • +6 tin tưởng':'Em chưa sẵn sàng chuyển việc.','relocate('+i+',0)',!yes)+
 choice('Chấp nhận yêu xa','Độ độc lập '+p.traits[7]+'/100 • Cần liên lạc thường xuyên','relocate('+i+',1)')+
 choice('Xin thêm thời gian','Đại diện thương lượng • +10 tin tưởng','relocate('+i+',2)',l.extension)+
 choice('Tự ký hợp đồng','−25 tin tưởng • −15 tình cảm','relocate('+i+',3)'))
}
function relocate(i,k){
 let p=partner()
 if(k===2){L().extension=true;bond(p,0,10,1);say(p,'Cảm ơn anh đã cho em thêm thời gian.');save();return decide(i)}
 if(k===0)bond(p,5,6,6)
 else{p.living=false;if(k===3)bond(p,-15,-25,-10);else bond(p,0,-Math.round((100-p.traits[7])/12),-3)}
 nextYear(i)
 if(k===0){p.living=true;p.city=here();children().filter(a=>a.mother===p.id).forEach(a=>a.city=p.city)}
 let t=k===0?'Cùng chuyển tới '+here():'Yêu xa • '+here()+' và '+p.city
 remember(p,t);lifeEvent(t);save()
}
function friendMatch(a,rating,cup=false){
 offPitch.result(rating)
 if(!R())return
 room213.after(rating)
 for(let p of mates())bond(p,p.rival&&rating>=9?-1:a.us>a.them&&rating>=8?1:0,0)
 if(rating>=9)happy(2)
 if(rating<6)happy(-2)
 if(g.pos===0&&a.hits>=3&&R().hat!==L().history.length){lifeEvent('Hat-trick đầu mùa • '+homeClub());R().hat=L().history.length}
 if(finished()&&rank()===1){lifeEvent('Vô địch '+title()+' • '+homeClub());happy(10)}
 if(!cup&&pro()&&round()%12===4){
 let p=partner(),msg='Một tấm hình tại sự kiện từ thiện làm dấy lên tin đồn bạn đang hẹn hò với một diễn viên.'
 article('Tin đồn tình cảm',g.name+' xuất hiện cùng người nổi tiếng',msg+' Chưa có xác nhận.')
 question('romance','Tin đồn tình cảm',msg+' Bạn muốn trả lời thế nào?')
 if(p){let n=Math.max(0,Math.round(p.traits[3]/12-p.trust/30));bond(p,0,-n,-2);say(p,'Em vừa đọc tin. Anh có thể giải thích chuyện này không?');remember(p,'Tin đồn ở sự kiện từ thiện')}
 }
}
function romanceQuote(i){
 let p=partner()
 if(p){bond(p,i===2?-7:4,i===2?-9:6,i===2?-3:3);say(p,i===2?'Em muốn anh nghiêm túc hơn.':'Cảm ơn anh đã nói rõ chuyện này.')}
 if(i===2){controversy('Phát ngôn mập mờ làm tin đồn hẹn hò lan rộng.');if(M().ad){M().ad=null;M().dealDate=round()+1;note('Hủy tài trợ vì tranh cãi');article('Tài trợ','Nhãn hàng chấm dứt hợp tác','Tranh cãi về đời tư làm chiến dịch bị hủy.')}}
}
replies.romance=['Đó là công việc. Mong mọi người tôn trọng đời tư.','Chúng tôi chỉ gặp nhau tại sự kiện từ thiện.','Biết đâu tin đồn lại đúng?']
const familyIcons=['M12 21L3 12Q-1 4 6 4Q10 4 12 8Q17 0 21 6Q24 11 12 21Z','M12 21L3 13Q-1 4 7 4L12 8L17 4Q25 4 21 13ZM4 12H9L11 10L13 15L15 12H20','M3 20Q3 12 9 12T15 20M5 7A4 4 0 1 0 13 7A4 4 0 1 0 5 7M17 4Q23 8 17 11M17 14Q22 14 22 20','M3 4Q7 3 12 6Q17 3 21 4V20Q17 19 12 21Q7 19 3 20ZM12 6V21']

