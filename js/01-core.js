const $=id=>document.getElementById(id),panel=$('panel'),pop=$('pop'),colors=['#1469ef','#e93853','#13ad89','#963cf5','#ff9729','#e4efff'],positions=['Tiền đạo','Tiền vệ','Hậu vệ','Thủ môn'],codes=['ST','CM','CB','GK'],cities=['Hà Nội','TP. Hồ Chí Minh','Đà Nẵng','Hải Phòng','Cần Thơ','Gia Lai'],key='footballLife01'
let g,shirt=0,audioOn=false,ac
function icon(d){return '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'}
function soundIcon(){$('sound').setAttribute('aria-pressed',String(audioOn));$('sound').innerHTML=icon('M3 9H7L12 5V19L7 15H3Z '+(audioOn?'M16 8Q20 12 16 16M19 5Q26 12 19 19':'M16 10L21 15M21 10L16 15'))}
document.addEventListener('click',e=>{
 if(!audioOn)return
 crowd216.unlock()
 if(!ac||e.target.closest('.sound216,#live79,#tape210')||pop.querySelector('.field79'))return
 try{let o=ac.createOscillator(),v=ac.createGain();o.frequency.value=640;o.connect(v);v.connect(ac.destination);v.gain.setValueAtTime(.07,ac.currentTime);v.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.12);o.start();o.stop(ac.currentTime+.13)}catch{}
})
function art(){
 // The stadium is procedural and independent of the match RNG.
 let seed=9,dots='',skyline=''
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<120;i++){
  const x=i*29-1740,h=20+rand()*125
  skyline+=`<rect x="${x}" y="${480-h}" width="28" height="${h}" fill="#231d59"/><path d="M${x+9} ${490-h}v${h}" stroke="#ffafaf" opacity=".6" stroke-width="5" stroke-dasharray="3 9"/>`
 }
 for(let i=0;i<135;i++)dots+=`<circle cx="${~~(rand()*120)}" cy="${~~(rand()*40)}" r="${1+rand()*1.8}" fill="${['#877eff','#ddd6ff','#4644c1','#e1abff'][i%4]}"/>`
 $('scene').innerHTML=`<svg viewBox="-400 0 800 900" aria-hidden="true"><defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#1b1445"/><stop offset=".51" stop-color="#6041df"/><stop offset=".80" stop-color="#ff6d8d"/><stop offset="1" stop-color="#ffc573"/></linearGradient>
 <radialGradient id="glow"><stop stop-color="#fff"/><stop offset=".22" stop-color="#d9edff" stop-opacity=".8"/><stop offset="1" stop-color="#a3aeff" stop-opacity="0"/></radialGradient>
 <linearGradient id="shade" x2="1" y2=".2"><stop stop-color="#101438" stop-opacity=".9"/><stop offset=".44" stop-color="#171740" stop-opacity=".08"/><stop offset="1" stop-color="#080828" stop-opacity=".73"/></linearGradient>
 <linearGradient id="rays80" x2="0" y2="1"><stop stop-color="white" stop-opacity=".4"/><stop offset="1" stop-color="#846fff" stop-opacity="0"/></linearGradient>
 <pattern id="crowd80" width="120" height="40" patternUnits="userSpaceOnUse">${dots}</pattern>
 <g id="lamp80">
 <path d="M-15 0L-24 380H24L15 0" fill="#161234"/>
 <rect x="-84" y="-35" rx="5" width="168" height="70" fill="#362d72" stroke="#aeabff" stroke-width="5"/>
 ${Array.from({length:36},(_,i)=>'<rect x="'+(i%9*18-79)+'" y="'+(Math.floor(i/9)*16-30)+'" width="13" height="12" rx="3" fill="white"/>').join('')}
 <ellipse rx="185" ry="115" fill="url(#glow)"/>
 <path d="M-81 19H81L285 495H-237Z" fill="url(#rays80)"/></g>
 </defs><g id="world">
 <rect x="-2000" width="4000" height="535" fill="url(#sky)"/>
 <circle cy="360" r="238" fill="#b87eff" opacity=".12" stroke="#e4dcff" stroke-width="2"/>
 <circle cy="360" r="271" stroke="#e4dcff" stroke-width="2" stroke-dasharray="2 5" opacity=".32" fill="none"/>
 <path d="M-670 187L-215 290L-290 307L-30 381L-670 263ZM660 175L114 331L296 317L-24 405L670 300Z" fill="#fcb3eb" opacity=".18"/>
 ${skyline}
 <path d="M-1800 418Q-800 249 0 477Q800 249 1800 418V731H-1800Z" fill="#171637"/>
 <path d="M-1800 430Q-800 261 0 489Q800 261 1800 430V710H-1800Z" fill="url(#crowd80)" opacity=".8"/>
 ${[0,1,2].map(i=>`<path d="M-1800 ${405+i*75}Q-840 ${272+i*149} 0 ${480+i*69}Q840 ${272+i*149} 1800 ${405+i*75}" fill="none" stroke="#1c174e" stroke-width="27"/>
 <path d="M-1800 ${406+i*75}Q-840 ${273+i*149} 0 ${481+i*69}Q840 ${273+i*149} 1800 ${406+i*75}" fill="none" stroke="${i===1?'#af8eff':'#ff9fbf'}" stroke-width="7"/>`).join('')}
 <rect x="-2000" y="684" width="4000" height="240" fill="#147f72"/>
 <path d="M-2000 698H2000M-550 900L-192 684M550 900L192 684" stroke="#b6f3d0" stroke-width="6"/>
 <g id="lights80"><use href="#lamp80" transform="translate(-236 275) rotate(-14)"/><use href="#lamp80" transform="translate(236 275) rotate(14)"/></g>
<g id="room"></g><g id="player">
<path fill="#a24739" d="M-52 262L-42 341L-95 370L0 424L91 367L43 340L51 248Z"/><path fill="#532735" d="M-49 269L-43 325L36 358L51 252Z"/>
<path fill="#f79a65" d="M-67 241Q-90 213-75 259L-61 282L-46 277H48L64 282L78 235L64 239L56 193H-62Z"/>
<path fill="#10172a" d="M-66 239L-77 209L-73 211L-80 181L-68 188L-71 162L-59 167L-41 143L-39 151L-5 133L-10 142L22 132L19 141L52 144L44 151L69 161L61 166L84 181L74 184L80 213L65 242L57 232L53 266L41 291L21 287L-6 292L-43 285L-57 254L-61 231Z"/>
<path fill="#27324b" d="M-71 194L-53 170L-51 176L-28 155L-35 166L-4 149L-8 156L36 146L14 162L51 157L68 176L44 167L52 177L10 165L-30 180L-22 171Z"/>
<path fill="#ffbc78" d="M52 149L70 160L63 167L86 181L76 186L82 212L66 240L73 205L66 181L53 174Z"/>
<path fill="#bc5e47" stroke="#ffb16a" stroke-width="4" d="M-203 535L-228 678L-192 874H-137L-155 682L-119 560M203 535L228 678L192 874H137L155 682L119 560"/>
<path id="kit" fill="#1469ef" d="M-56 324L-169 371Q-195 378-202 427L-224 557L-145 581L-130 536L-120 678L-149 856H149L120 678L130 536L145 581L224 557L202 427Q195 378 169 371L56 324Q0 358-56 324Z"/>
<path fill="url(#shade)" d="M-56 324L-169 371Q-195 378-202 427L-224 557L-145 581L-130 536L-120 678L-149 856H149L120 678L130 536L145 581L224 557L202 427Q195 378 169 371L56 324Q0 358-56 324Z"/>
<path fill="#031537" opacity=".52" d="M-171 382L-129 520L-90 458L-111 556L-72 694L-116 643L-116 665L-24 753L-120 706L-149 850H150L120 678L54 706L124 638L130 517L176 399L129 469L102 439L120 513L88 654L15 728L-78 678L-133 464Z"/>
<path stroke="#fff" opacity=".83" stroke-width="8" fill="none" d="M-61 332Q0 369 61 332M-79 341L-171 380M-65 349L-163 390M79 341L171 380M65 349L163 390M-220 543L-143 566M220 543L143 566"/>
<path fill="#ffd995" d="M56 324L178 373Q200 385 204 426L224 557L212 530L187 400Z"/>
<g fill="white" text-anchor="middle" font-family="FL Display" font-style="italic" font-weight="800"><text id="back" y="426" font-size="32" letter-spacing="3"></text><text id="num" y="660" font-size="280" stroke="white" stroke-width="5"></text></g></g></g></svg>`
}
function resize(){
 const scene=$('scene'),w=scene.clientWidth,h=scene.clientHeight
 if(!h||!w)return
 const width=900*w/h,landscape=width>1120
 scene.firstElementChild.setAttribute('viewBox',[-width/2,0,width,900].join(' '))
 const shift=landscape?width*.235:0
 $('player').setAttribute('transform',landscape?'translate('+shift+' -85) scale(1.16)':'translate(0 -42) scale(1.01)')
 $('lights80').setAttribute('transform','translate('+shift+' 0) scale('+(landscape?1.45:Math.min(1,width/620))+' 1)')
}
const opts=a=>a.map(x=>'<option>'+x+'</option>').join(''),esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;'),money=x=>x.toLocaleString('vi')+' ₫'
function preview(p){
 surroundings(p)
 const playing=!!p.attr,club=p.league?.country?clubs[p.league.team]:p.city
 const color=p.league?.country?paint[p.league.team]:colors[p.color]
 $('kit').setAttribute('fill',color)
 const ink=color==='#e4efff'?'#122f5e':'white'
 $('back').style.fill=$('num').style.fill=$('num').style.stroke=ink
 $('num').textContent=p.no
 $('back').textContent=p.name.trim().split(/\s+/).pop().toUpperCase().slice(0,8)
 const season=2027+(playing?yearNo():0)
 $('id80').innerHTML=`<div class="season80"><i></i> MÙA ${season}/${String(season+1).slice(-2)}</div>
 <div class="label80${p.name.length>16?' long80':''}"><div class="tag">${esc(club)} / <span style="white-space:nowrap">${p.age} TUỔI</span></div><div id="caption">${esc(p.name)||'Cầu thủ mới'}</div>
 <div class="meta80"><b>${codes[p.pos]}</b> ${positions[p.pos]} <span>•</span> #${esc(String(p.no))}</div></div>
 ${playing?'<button class="ovr80" onclick="profile()" aria-label="Hồ sơ, chỉ số '+ovr()+'"><b>'+ovr()+'</b>OVR</button>':''}`
 if(!playing){
  document.querySelectorAll('.role80').forEach((b,i)=>b.setAttribute('aria-pressed',i===p.pos))
  document.querySelectorAll('#f .sw').forEach((b,i)=>b.setAttribute('aria-pressed',i===p.color))
 }
 resize()
}
function draft(){return {name:$('name').value.trim(),age:$('age').value,city:$('city').value,pos:$('pos').selectedIndex,no:$('no').value.slice(0,2),foot:$('foot').value,color:shirt}}
function position80(i){
 const y=[8,19,28,35][i]
 return `<button class="role80" type="button" onclick="$('pos').selectedIndex=${i};preview(draft())">
 <svg viewBox="0 0 34 42" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="1" width="30" height="40" rx="2"/><path d="M2 21H32M10 1V8H24V1M10 41V34H24V41"/><circle cx="17" cy="21" r="4"/></g><circle cx="17" cy="${y}" r="4.4" fill="currentColor" stroke="#141720"/></svg>
 <span>${positions[i]}</span></button>`
}
function create(){
 phonePg=0;document.body.className='start80';panel.className=''
 $('readout80').replaceChildren()
 panel.innerHTML=`<div class="tag">Sự nghiệp mới</div><h1>Tạo cầu thủ</h1>
 <form id=f oninput="preview(draft())">
  <label>Họ và tên<input id=name maxlength=24 required value="Nguyễn Minh Anh" autocomplete="off"></label>
  <div class="fields80"><label>Tuổi U17<select id=age>${opts([16,15,14])}</select></label><label>Thành phố<select id=city>${opts(cities)}</select></label><label>Chân thuận<select id=foot>${opts(['Phải','Trái','Cả hai'])}</select></label></div>
  <div><label>Vị trí thi đấu<select id=pos hidden>${opts(positions)}</select></label>
   <div class="roles80" role="group" aria-label="Vị trí thi đấu">${positions.map((_,i)=>position80(i)).join('')}</div>
  </div>
  <div class="kit80"><label>Số áo<input id=no type=number inputmode=numeric min=1 max=99 required value=10></label>
   <div><label>Màu áo</label><div class="swatches80" role="group" aria-label="Màu áo">
    ${colors.map((c,i)=>`<button class="sw" aria-label="Màu ${['xanh dương','đỏ','xanh lá','tím','cam','trắng'][i]}" style="--kit80:${c}" type="button" onclick="shirt=${i};preview(draft())"></button>`).join('')}
   </div></div>
  </div>
  <div class="startActions80"><button class=cta>Bắt đầu tại U17 ${icon('M4 12H20 M14 6L20 12L14 18')}</button>
   <button type=button onclick="europe()">Chọn CLB chuyên nghiệp <span>18 tuổi ↗</span></button></div>
 </form>`
 preview(draft())
 $('f').onsubmit=e=>{e.preventDefault();let p=draft();if(!p.name){$('name').focus();return}p.no=String(+$('no').value);g={...p,day:1,h:7,e:90,m:75,c:20,cash:250000,skills:[46,46,46,46],log:[],done:[],read:false,stage:0,goals:0};g.skills[g.pos]+=8;note('Gia nhập học viện '+g.city);render();teamMail()}}
function modal(title,body){pop.innerHTML=`<div class="row title80"><h2 id=title80>${title}</h2><button class=icon aria-label="Đóng" onclick="pop.close()">✕</button></div>${body}`;if(!pop.open)pop.showModal();pop.scrollTop=0}

const names=['Dứt điểm','Chuyền bóng','Phòng ngự','Bắt bóng'],paths=['M3 6V18M6 4V20M3 12H1M6 12H18M18 4V20M21 6V18M21 12H23','M3 20L4 16Q-2 4 12 3Q23 3 22 13Q21 22 8 19ZM8 10H16M8 14H13','M4 15L2 7L8 4Q12 10 16 4L22 7L20 15L17 13V21H7V13ZM12 11V16','M3 6H21V21H3ZM7 3V8M17 3V8M3 11H21M8 16H12','M3 10L12 3L21 10V21H3ZM9 21V14H15V21','M5 3H19V21H5ZM9 8H15M9 12H15M9 16H13']
function note(t){g.log.length=Math.min(249,g.log.length);g.log.unshift('Ngày '+g.day+' • '+g.h+':00 — '+t)}
function metric(t,v){return `<div class=metric>${t} <b style="float:right">${v}</b><br><progress max=100 value="${v}"></progress></div>`}

function choice(t,sub,fn,off=false){return `<button class=choice onclick="${fn}" ${off?'disabled':''}>${t}<small>${sub}</small></button>`}
function openApp(i){[()=>actions(0),messages,profile,calendar,()=>actions(1),()=>modal('Nhật ký',g.log.map(l=>'<div class=log>'+esc(l)+'</div>').join(''))][i]()}

const clamp=x=>Math.min(100,Math.max(0,x)),skill=()=>g.skills[g.pos],base=()=>.35*skill()+.25*g.c+.10*g.m+.10*g.e,score=()=>Math.round(base()+g.goals*20/3)
function calendar(){if(g.league)return pro()?cupCalendar():standings();modal('Lịch thử việc',`<p>12–17/07/2027 • Tập luyện tự do tại học viện. Mỗi ngày được tập một buổi cùng đội.</p><p>18/07/2027 • Trận tuyển chọn lúc 07:00. Chú ý hồi phục từ tối thứ Bảy.</p><div class=box><b>Điểm trước trận ‧ ${base().toFixed(1)}/80</b><p>Kỹ năng chính 35% • Niềm tin HLV 25% • Tinh thần 10% • Năng lượng 10%</p>Ba pha bóng mang lại tối đa 20 điểm. Từ 65 điểm sẽ được đá chính.</div>`)}
function teamMail(){if(g.league)return inbox();let texts=['Chào em! Thầy muốn thấy em tập cùng đội mỗi ngày. Đến Chủ nhật, thầy sẽ chọn đội hình chính.','Chiều nay ra công viên đá bóng với tụi mình nhé?','Mẹ vừa gửi đồ ăn lên ký túc xá. Nhớ ăn đủ bữa nhé con.','Em có muốn ở lại xem băng hình cùng thầy không?','Hôm nay cả đội đi ăn chè. Đi cùng nhé?','Mai tuyển chọn rồi. Nhớ để dành sức đấy!','Đến giờ rồi. Thầy tin em làm được.'],sender=['HLV Nam','Tuấn','Mẹ','HLV Nam','Tuấn','HLV Nam','HLV Nam'][g.day-1]
modal('Tin nhắn • '+sender,`<p class=box>${texts[g.day-1]}</p>`+(g.read?'<p>✓ '+g.reply+'</p>':g.day==7?choice('Em sẵn sàng!','Ra sân','match()'):choice(['Em sẽ cố gắng!','Ra sân cùng bạn','Gọi về nhà','Xem băng hình','Đi ăn chè','Nghe lời thầy'][g.day-1],['+5 niềm tin HLV','1 giờ • −10 năng lượng • +15 tinh thần','1 giờ • +15 tinh thần','1 giờ • +8 niềm tin HLV','1 giờ • −20.000 ₫ • +15 tinh thần','+10 năng lượng'][g.day-1],'reply(1)',(g.day>=2&&g.day<=5&&g.h>=22)||(g.day===5&&g.cash<20000))+choice('Đã đọc','Không trả lời','reply(0)')))}
function reply(y){g.read=true;g.reply=y?pop.querySelector('.choice').firstChild.textContent:'Đã đọc';if(y){if(g.day>=2&&g.day<=5)g.h++;if([2,3,5].includes(g.day))g.m=clamp(g.m+15);if(g.day==5)g.cash-=20000;if(g.day==2)g.e=clamp(g.e-10);if(g.day==6)g.e=clamp(g.e+10);g.c=clamp(g.c+([5,0,0,8,0,0][g.day-1]||0))}note(g.reply);render()}
function list(){let a=baseList();if(life()?.car>=0)for(let j=0;j<3;j++)a[j][1]--;return dev102.adjust(a)}
function baseList(){if(g.league)return seasonList();return [['Tập cùng đội',3,-30,-5,10,2,0],['Tập riêng • '+names[g.pos],2,-22,-6,0,3,0],['Tập chuyền và phối hợp',2,-18,-3,4,1,0],['Ăn phở',1,25,5,0,0,35000],['Ngủ trưa',2,30,0,0,0,0],['Chơi game với bạn',2,-5,18,0,0,0],['Phụ quán cà phê',3,-20,-5,0,0,-50000]]}
function actions(life){if(g.league&&gameDay())return fixture();if(!L()&&g.day==7)return match();if(!life)return trainingMenu();if(pro())return daily205.open();modal(life?'Đời sống':'Tập luyện','<p>'+g.h+':00 • '+g.e+' năng lượng • '+money(g.cash)+'</p>'+list().map(([t,h,e,m,c,k,v],i)=>{if((i>=3)!=life)return '';let reason=g.done.includes(i)?'Đã làm hôm nay':g.h+h>22?'Quá 22 giờ':g.e+e<0?'Cần hồi sức':v>g.cash?'Thiếu tiền':'';return choice(t,reason||[h+' giờ',...([e,m,c,k,-v].map((x,j)=>x?(x>0?'+':'')+(j==4?money(x):x+' '+['năng lượng','tinh thần','niềm tin HLV',names[g.league&&i==2?secondary():g.pos]][j]):'').filter(Boolean))].join(' • '),'act('+i+')',!!reason)}).join(''))}
function act(i){if(i<3&&hurting())return medicalHub();let [t,h,e,m,c,k,v]=list()[i];g.h+=h;g.e=clamp(g.e+e);g.m=clamp(g.m+m);g.c=clamp(g.c+c);let j=g.league&&i==2?secondary():g.pos;if(k)train(j,k);if(i<3)dev102.learn(1);g.cash-=v;g.done.push(i);note(t+(k?' • '+groups[j]+' '+mean(g.attr[j]).toFixed(2):''));if(pro()&&i<3)exertion(-e);render()}
function next(){if(g.league)return advance();if(g.day==7)return match();modal('Kết thúc ngày '+g.day+'?',`<p>Ngủ đến 07:00 ngày mai sẽ hồi 55 năng lượng và 5 tinh thần. ${g.day==6?'Sáng mai là trận tuyển chọn.':''}</p><button class=cta onclick="sleep()">Ngủ đến sáng mai</button>`)}
function sleep(){g.day++;g.h=7;g.done=[];g.read=false;g.e=clamp(g.e+55);g.m=clamp(g.m+5);note(g.day==7?'Ngày tuyển chọn đã đến!':'Bạn có tin nhắn mới.');render()}
const plays=[
[['Bạn đón đường căng ngang ở cột gần.','Đệm bóng','Đánh gót'],['Bạn thoát xuống đối mặt thủ môn.','Đặt lòng góc xa','Lốp bóng'],['Đội nhà được hưởng quả phạt sát vòng cấm.','Sút qua hàng rào','Sút xoáy bằng má ngoài']],
[['Đồng đội bứt tốc bên cánh.','Chọc khe','Vẩy bóng má ngoài'],['Đối thủ áp sát ở giữa sân.','Bật tường','Xoay người vượt qua'],['Hai tiền đạo đang chờ trong vòng cấm.','Tạt bóng sớm','Treo bóng bằng chân không thuận']],
[['Tiền đạo đối thủ bứt tốc.','Áp sát che góc','Xoạc bóng'],['Bóng được tạt về cột xa.','Đánh đầu phá bóng','Khống chế bằng ngực'],['Đối thủ phản công hai đánh một.','Lùi về câu giờ','Lao lên cắt bóng']],
[['Đối thủ sút xa trong mưa.','Đẩy bóng ra biên','Bắt dính'],['Một quả phạt góc bay vào khu vực đông người.','Đấm bóng','Bắt bóng trên không'],['Tiền đạo đối mặt với bạn.','Khép góc sút','Lao ra đoạt bóng']]]
function chance(i){return Math.min(97,Math.round(skill()*.6+g.e*.2+g.m*.2+6-i*18))}
function match(){if(g.stage==3)return result();let [q,a,b]=plays[g.pos][g.stage];modal('Phút '+[16,54,89][g.stage],`<p class=mint>${g.goals}/3 pha thành công</p><p>${q}</p>`+[a,b].map((s,i)=>choice(s,chance(i)+'% thành công'+(i?' • Nếu thành công, +10 niềm tin HLV':''),'play('+i+')')).join(''))}
function play(i){let win=Math.random()*100<chance(i);g.goals+=+win;if(win&&i)g.c=clamp(g.c+10);let t=plays[g.pos][g.stage][i+1]+(win?' thành công!':' không thành công.');g.stage++;g.h=g.stage==3?9:7+g.stage-1;note(t);render();modal('Pha bóng '+g.stage+'/3','<p>'+t+'</p><button class=cta onclick="match()">'+(g.stage==3?'Xem kết quả':'Tiếp tục')+'</button>')}
function result(){modal('Kết thúc tuần thử việc',`<p class=mint>${score()} / 100 điểm • ${g.goals}/3 pha thành công</p><h2>${score()>=65?'Bạn được chọn đá chính!':score()>=45?'Bạn có tên trong đội dự bị':'Bạn chưa vượt qua vòng tuyển chọn'}</h2><p>HLV Nam — ${score()>=65?'Thầy muốn em ra sân ngay trận mở màn.':g.c<60?'Hãy tập cùng đội đều đặn hơn để thầy thấy khả năng của em.':'Tập thêm kỹ năng '+names[g.pos].toLowerCase()+' và giữ sức cho ngày ra sân nhé.'}</p><p>${score()>=45?"Học viện "+g.city+" đăng ký em dự giải U17.":"Đội trẻ "+cities[alternate()]+" muốn cho em cơ hội từ ghế dự bị."}</p><button class=cta onclick="join()">Bước vào giải U17 →</button><button class=choice onclick="openApp(5)">Xem nhật ký</button>`)}
let clubs=['Hà Nội','Sài Gòn','Đà Nẵng','Hải Phòng','Cần Thơ','Gia Lai'],abbr=['HN','SG','ĐN','HP','CT','GL'],paint=['#8250e5','#e59222','#1265df','#df2c4c','#03a986','#237eaa']
const L=()=>g.league, alternate=()=>(cities.indexOf(g.city)+1)%6,secondary=()=>[1,0,1,2][g.pos]
function seasonList(){return [['Tập chiến thuật',3,-30,-4,6,1,0],['Tập riêng • '+names[g.pos],2,-22,-5,0,2,0],['Bổ trợ • '+names[secondary()],2,-18,-3,2,2,0],['Cơm gà',1,25,5,0,0,35000],['Ngủ trưa',2,30,0,0,0,0],['Chơi game với bạn',2,-5,18,0,0,0],['Phụ quán cà phê',3,-20,-5,0,0,-50000]]}
function join(){
 let s=score(),id=cities.indexOf(g.city)
 g.league={team:s>=45?id:alternate(),start:s>=65,history:[],rounds:[],live:null,opening:7}
 g.day=8;morning();seasonMedia('Học viện '+g.city);lifeEvent('Gia nhập U17 '+clubs[L().team]);note('Gia nhập U17 '+clubs[L().team]);render();inbox()
}
function morning(){monthly();youth141.tick();if(ntSeason()&&(ntWindows.includes(round())||round()>=ntAff))syncNT();if(R())tickPeople();maturePosts();heat201.tick();storm202.tick();family208.tick();npc206.tick();if(g.offPitch)offPitch.sync();Object.assign(g,{done:[],h:7,e:clamp(g.e+55+(hasUp(2)?8:0)),m:clamp(g.m+5+(hasUp(0)?2:0)),read:false,reply:''})}
const round=()=>L().rounds.length,leagueDone=()=>round()===total(),finished=()=>leagueDone()&&!ntPending(),matchDay=()=>nextCup()?.day??ntPending()?.day??leagueDay(),gameDay=()=>finished()||g.day===matchDay(),date=d=>new Date(Date.UTC(2027,6,11+d)).toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit',timeZone:'UTC'}),first=()=>L().live?.start??(limitedReturn()||absence()?false:nextNT()?nt131.starter():round()===0&&!L().history.length?L().start:g.e>=60&&(g.c>=threshold()||loan113.must()))
function pairs(r){
 if(pro())return schedule(pro(),r)
 let a=[0,1,2,3,4,5]
 for(let k=0;k<r;k++)a.splice(1,0,a.pop())
 return [0,1,2].map(i=>(r+i)%2?[a[5-i],a[i]]:[a[i],a[5-i]])
}
const opponent=r=>pairs(r).find(p=>p.includes(L().team)).find(i=>i!==L().team)
function table(){
 let rows=clubs.map((name,id)=>({name,id,w:0,d:0,l:0,gf:0,gd:0,pts:0}))
 for(let week of L().rounds)for(let [a,b,x,y] of week.games)for(let [id,u,v] of [[a,x,y],[b,y,x]]){
 let t=rows[id];t.gf+=u;t.gd+=u-v;t[u>v?'w':u<v?'l':'d']++;t.pts+=u>v?3:u===v?1:0}
 return rows.sort((a,b)=>b.pts-a.pts||b.gd-a.gd||b.gf-a.gf||a.name.localeCompare(b.name,'vi'))
}
const rank=()=>table().findIndex(t=>t.id===L().team)+1
function crest(i){return `<div class=club><div class=badge style="--color:${paint[i]}">${abbr[i]}</div>${clubs[i]}</div>`}
function board(mid){if(nextNT())return ntBoard(mid);if(nextCup())return cupBoard(mid,nextCup());return `<div class=score>${crest(L().team)}<b>${mid}</b>${crest(opponent(Math.min(total()-1,round())))}</div>`}

function standings(){
 let rows=table()
 modal(title()+' • Mùa '+(1+L().history.length),(pro()?'<div class=wMenu>'+mini('Lịch của tôi','cupCalendar()')+mini('Đấu cúp','cupHub()')+'</div>'+(quotas[pro()]?'<p><small>Top '+quotas[pro()]+' dự Champions League mùa sau.</small></p>':''):'')+`<table><tr><th>#<th>CLB<th>T<th>H<th>B<th>HS<th>Đ</tr>${rows.map((t,i)=>`<tr class="${t.id===L().team?'mine':''}"><td>${i+1}<td>${t.name}<td>${t.w}<td>${t.d}<td>${t.l}<td>${t.gd}<td>${t.pts}</tr>`).join('')}</table><small>Xếp theo điểm, hiệu số, bàn thắng rồi tên CLB.</small>`+
 (pro()?choice('Chi tiết giải đấu','Ghi bàn, kiến tạo, giữ sạch lưới và đội hình','leagueView('+pro()+',1)')+choice('Thống kê mùa','Xếp hạng cầu thủ của giải và toàn cầu','stats161.open()'):'')+Array.from({length:total()},(_,r)=>`<p class=tag>VÒNG ${r+1} • ${date(L().opening+7*(r+1))}</p>`+(L().rounds[r]?.games||pairs(r)).map(([a,b,x,y])=>`<div class="log row ${[a,b].includes(L().team)?'mint':''}"><span style="flex:1">${clubs[a]}</span><b>${x==null?'vs':x+' – '+y}</b><span style="flex:1;text-align:right">${clubs[b]}</span></div>`).join('')).join(''))
}

function advance(skip=false){
 let n=skip?matchDay()-g.day:1
 modal(skip?'Tới ngày thi đấu?':'Ngủ đến sáng mai?',`<p>Nghỉ ${n} đêm, đến 07:00 ngày ${date(g.day+n)}. Năng lượng sẽ lên ${clamp(g.e+n*(55+(hasUp(2)?8:0)))} và tinh thần lên ${clamp(g.m+n*(5+(hasUp(0)?2:0)))}. Các buổi tập còn lại trong thời gian này sẽ được bỏ qua.</p><button class=cta onclick="rest(${n})">Xác nhận</button>`)
}
function rest(n){for(let i=0;i<n&&!gameDay();i++){g.day++;morning()}note(gameDay()?'Hôm nay gặp '+nextRival():'Bạn có tin nhắn mới.');render()}
const mail=[
 ['HLV Nam','Tuần này gặp đội {club}. Em muốn xem lại cách họ pressing không?','Xem băng hình','+5 niềm tin HLV',5,0,0],
 ['Tuấn','Ra sân tập phối hợp cùng tớ nhé?','Ra sân','+2 kỹ năng bổ trợ • −12 năng lượng',0,0,-12],
 ['Mẹ','Cả nhà đang chờ con gọi video đấy.','Gọi về nhà','+12 tinh thần',0,12,0],
 ['HLV Nam','Đội cần người hướng dẫn các em khóa dưới. Em giúp thầy nhé?','Nhận lời','+8 niềm tin HLV • −15 năng lượng',8,0,-15],
 ['Tuấn','Tối nay đội mình xem phim ở ký túc xá. Cậu đến chứ?','Đi cùng đội','+10 tinh thần',0,10,0],
 ['Bác sĩ đội','Sáng mai đá rồi. Ghé phòng hồi phục nhé.','Đến hồi phục','+20 năng lượng',0,0,20]]
function inbox(){
 if(pro()&&!finished()&&gameDay()&&absence())return unavailableFixture()
 const sender=pro()?(nextNT()?'HLV tuyển Việt Nam':'HLV '+manager(cupId()).name):'HLV Nam'
 if(gameDay())return modal(sender,'<p>'+(finished()?'Hẹn gặp em trong buổi tổng kết.':first()?'Hôm nay em đá chính.':'Em sẽ vào sân từ phút 60.')+'</p>')
 if(pro())return daily205.mail() // V0.20.5: hộp thư theo CLB, người gửi thật.
 if(!(g.day%7))return modal('Hộp thư','<p>Hôm nay không có tin mới.</p>')
 let [who,msg,t,sub,,,e]=mail[g.day%7-1]
 if(who==='HLV Nam')who=sender
 modal('Tin nhắn • '+who,'<p class=box>'+msg.replace('{club}',nextRival())+'</p>'+(g.read?'<p>✓ '+g.reply+'</p>':choice(t,'1 giờ • '+sub,'respond(true)',g.h>=22||g.e+e<0)+choice('Để dịp khác','Không tốn thời gian','respond(false)')))
}
function respond(y){if(y&&g.day%7===2&&hurting())return medicalHub();let [,,t,,c,m,e]=mail[g.day%7-1];g.read=true;g.reply=y?t:'Để dịp khác';if(y){g.h++;g.c=clamp(g.c+c);g.m=clamp(g.m+m);g.e=clamp(g.e+e);if(g.day%7===2){train(secondary(),2);if(pro())exertion(12)}}note(g.reply);render()}
const roll=p=>Math.random()*100<p
function sim(p){return +roll(p)+roll(p)+roll(p)}
function fixture(){
 if(finished())return summary()
 if(pro()&&absence())return unavailableFixture()
 let a=L().live
 if(!a)return modal((nextNT()?ntStage(nextNT()):nextCup()?'Đấu cúp':'Vòng '+(round()+1))+' • 15:00',(nextCup()?cupIntro(nextCup()):board('VS'))+stadium215.summary(stadium215.upcoming())+offPitch.link()+(pro()&&!nextNT()?coachLink():'')+style190.preview()+'<p>'+ matchEngine.chanceNote(first())+'</p><p>Chọn cách xử lý theo tỷ số. Phần trăm là cơ hội thực hiện thành công. Đồng đội vẫn phải dứt điểm sau đường chuyền của bạn.</p>'+choice('Trực tiếp 2D','Xem cả trận · Bình luận và tự chọn pha bóng','kick(false,false,true)')+choice('Thi đấu','Đến ngay các pha của bạn','kick(false)')+choice('Mô phỏng nhanh','Tự động xử lý theo diễn biến trận đấu','kick(true)')+(beforeOpen()?choice('Phỏng vấn trước trận','Phát biểu trước giờ bóng lăn','interview('+(questions().length-1)+')'):''))
 if(a.live79&&!a.duel)return broadcast.open(a)
 if(a.i===a.times.length)return closeGame()
 if(a.track)return matchEngine.controls(a)
 if(a.plan&&!a.plan.checked&&a.times[a.i]>=60){adjustPlan(a,a.times[a.i]);save()}
 let minute=a.times[a.i], [q,x,y]=scenarios[g.pos][([3,0,2,5,1][round()%5]+a.i)%6],rates=odds()
 modal('Phút '+minute+'′ • '+(nextNT()?ntStage(nextNT()):nextCup()?cupLabel(nextCup().c,nextCup().r):'Vòng '+(round()+1)),board(a.us+' – '+a.them)+pitch(a.i)+(a.plan?'<p class=mint>'+(a.plan.change||systems[a.plan.us]+' • '+tasks[g.pos]+' hoặc 7,5 điểm')+'</p>':'')+'<p>'+q+'</p>'+[x,y].map((t,i)=>choice(t,rates[i]+'% thành công • '+(i?'Khó • HLV +5':'An toàn • HLV +1'),'touchBall('+i+')')).join(''))
}
function pitch(i,px,py){
 let x=px?Math.round(20+px*2.75):g.pos>=2?49:244-i*13,y=py?Math.round(14+py*.92):44+i*17
 return `<svg viewBox="0 0 320 120" class=pitch><g fill="none" stroke="#fff9"><rect x="9" y="8" width="302" height="104"/><circle cx="160" cy="60" r="26"/><path d="M160 8V112M9 27H53V93H9M311 27H267V93H311M9 44H24V76H9M311 44H296V76H311"/></g>${[[18,60],[61,31],[88,90],[135,44],[189,94],[232,25],[101,52],[267,46],[262,81],[302,60],[214,64],[156,89]].map(([cx,cy],n)=>`<circle cx="${cx}" cy="${cy}" r="5" stroke="white" fill="${n<6?'#1572fc':'#fe485a'}"/>`).join('')}<circle cx="${x}" cy="${y}" r="11" stroke="#ffdf40" stroke-width="2" fill="#1262d4"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="11" font-weight="bold" fill="white">${g.no}</text><circle cx="${x+13}" cy="${y+6}" r="4" fill="white" stroke="black"/></svg>`
}
function odds(){let n=Math.round(offPitch.bonus()+planBias()+(pro()?(medical().style-1)*3:0)+chemistry()+boots()+0.35*ovr()+0.16*skill()+0.08*g.skills[secondary()]+(g.style===1?2:0)+0.17*g.e+0.17*g.m+12-(pro()?Math.max(-4,rivalStrength()-71)+(venue(round())==="Sân khách"?3:0):round()*2));return [Math.min(94,n),Math.min(89,n-19+g.weak+g.trick)]}
// Old live matches without track keep the V0.7.7 resolution path.
const matchAdvantage=()=>L().live?.plan?.gap??(nextNT()?ntPower[0]-rivalStrength():strength(L().team)-rivalStrength()+(venue(round())==='Sân nhà'?3:-3))
function kick(auto,early=false,watch=false){
 if(L().live||finished()||!gameDay())return
 const reason=absence()
 early=early&&canRisk()
 if(reason&&!early)return missedFixture(reason)
 let start=early?false:first()
 g.h=start?15:16
 const plan=instruction()
 const a=L().live={...(plan?{plan}:{}),early,start,times:matchEngine.chanceTimes(start),us:0,them:0,i:0,hits:0,trust:0,events:[]}
 matchEngine.start(a,auto)
 if(watch)a.live79={speed:1,auto:false}
 if(auto){matchEngine.quick(a);return closeGame()}
 render();fixture()
}
function touchBall(k,auto=false){
 if(!L()?.live)return
 if(L().live.track)return matchEngine.choose(L().live,k,auto)
 adjustPlan(L().live,L().live.times[L().live.i])
 let a=L().live,i=a.i++,ok=roll(odds()[k]),attack=g.pos<2,minute=a.times[i]
 if(k)a.hard=(a.hard||0)+1
 if(minute>=46)g.h=16
 let msg=ok?['Ghi bàn!','Kiến tạo thành bàn!','Cắt bóng thành công!','Cứu thua!'][g.pos]:attack?'Bỏ lỡ cơ hội.':'Đối thủ ghi bàn.'
 if(ok){a.hits++;a.trust+=k?5:1;if(attack)a.us++}else{a.trust-=4;if(!attack)a.them++}
 let delta=pro()?-matchAdvantage()-(a.plan?.edge||0)+tempoBias(a.plan)*(attack?1:-1):0;let side=roll(attack?42+delta:50-delta)
 if(side){if(attack)a.them++;else a.us++;msg+=attack?' Đội bạn ghi bàn ở pha tiếp theo.':' Đồng đội phản công ghi bàn!'}
 a.events.push(minute+'′ • '+msg)
 if(auto)return
 render();modal(minute+'′ • '+(ok?'Thành công':'Không thành công'),board(a.us+' – '+a.them)+'<p>'+msg+'</p><button class=cta onclick="fixture()">'+(a.i===a.times.length?'Kết thúc trận':'Pha tiếp theo')+' →</button>')
}
function closeGame(){
 if(L().live.track)matchEngine.advance(L().live,90)
 matchIncidents(L().live)
 if(nextNT())return closeNT(nextNT())
 if(nextCup())return closeCupGame(nextCup())
 let l=L(),a=l.live,r=round(),id=l.team
 let games=pairs(r).map(([u,v])=>[u,v,...(u===id?[a.us,a.them]:v===id?[a.them,a.us]:pro()?leagueGoals(u,v):[sim(45),sim(38)])])
 let win=a.us>a.them,draw=a.us===a.them,reward=win?150000:draw?75000:30000,rating=matchEngine.finish(a,win,!win&&!draw,title()+' · Vòng '+(r+1),clubs[id],clubs[opponent(r)])
 let text=clubs[id]+' '+a.us+' – '+a.them+' '+clubs[opponent(r)]
 assess(a,rating);growth100.learn(a,0)
 l.rounds.push({...(a.plan?{shape:a.plan.initial}:{}),games,rating,hits:a.hits,...(a.track&&g.pos===0?{ast:a.ast||0}:{}),...(a.gl&&g.pos?{gl:a.gl}:{}),start:a.start,events:a.events})
 // V0.9.2: báo cáo có điểm 22 cầu thủ thì giữ người xuất sắc nhất tính từ trận thật.
 if(a.track&&pro()&&!g.reports78[0].pr){
  const best=seasonData(pro()).rounds[r].find(m=>m.best)?.best
  if(best)g.reports78[0].star=[best[0],+best[1].toFixed(1)]
 }
 l.live=null;g.c=clamp(g.c+a.trust+(rating>=8?4:-2));if(!pro())g.cash+=reward;g.e=clamp(g.e-tacticalCost(a)+(g.style===2?8:0));g.m=clamp(g.m+(win?12:draw?0:-12));g.h=17;note(text+' • '+rating+'/10')
 let payout=settle(a,rating);mediaMatch(a,rating,text);star111.after();loan113.after();syncNT();if(!finished()){g.day++;morning()}if(batch)return
 render()
 modal(win?'Chiến thắng!':draw?'Hòa trận':'Thất bại',`<p class=mint>${text}</p>${a.track?matchEngine.link():''}${a.events.map(e=>'<div class=log>'+esc(e)+'</div>').join('')}<p>Điểm cá nhân ${rating}/10 • HLV ${g.c}/100<br>${pro()?"Thực nhận +"+pounds(payout):"Thưởng +"+money(reward)} • Hạng ${rank()}/${clubs.length}<br>Người theo dõi ${change(M().last.swing)}</p><button class=cta onclick="${finished()?'summary()':'standings()'}">${finished()?'Tổng kết mùa giải':'Xem bảng xếp hạng'} →</button>`+choice('Phỏng vấn sau trận','Trả lời câu hỏi của phóng viên','hub(2)'))
}

