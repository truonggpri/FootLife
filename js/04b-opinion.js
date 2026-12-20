// V0.8.1 • Dư luận: nhóm khán giả, mạch chuyện và quan hệ với các tòa soạn.
// Thay đổi chỉ xảy ra ở bước chốt sự kiện (trận đấu, chuyển CLB, phỏng vấn, tranh cãi, tin đồn).
// sync() chỉ làm nguội theo số ngày đã qua, nên gọi render() nhiều lần vẫn giữ nguyên kết quả.
// Chữ nằm trong press81 (04a-press-text.js). Báo và khán giả nước ngoài dùng tiếng Anh.
let newsLang81=''
// Bình luận dưới bài báo. Tên nhóm hiển thị để người chơi biết ai đang nói.
function opinionComments(p){
 if(!p.comments?.length)return ''
 return '<p class=tag>BÌNH LUẬN • '+p.comments.length+'</p>'+p.comments.map(c=>'<div class=log><small class="'+(c.neg?'warm':'mint')+'">'+esc(c.name)+' • '+(press81.segments[c.seg]?.[0]||'')+'</small><div>'+esc(c.msg)+'</div></div>').join('')
}
const opinion=(()=>{
 const T=press81,HOME=0,FORMER=1,RIVAL=2,NATION=3,NEUTRAL=4,GLOBAL=5
 const types=Object.keys(T.stories)
 const voices=['tabloid','analyst','warm']
 // Giọng ưu tiên của từng sự kiện. Giọng đầu được chọn thường xuyên nhất.
 const prefer={star:[1,2,0],poor:[0,1,2],streak:[1,2,0],slump:[0,1,2],bench:[0,1,2],transfer:[0,1,2],scandal:[0,1,2],move:[2,0,1],nationHero:[2,0,1],nationFlop:[0,1,2],trophy:[2,0,1]}
 const context={star:'good',streak:'good',nationHero:'good',trophy:'good',trait:'good',rank:'good',loyal:'good',approach:'transfer',poor:'bad',slump:'bad',bench:'bad',nationFlop:'bad',scandal:'drama',move:'move',transfer:'transfer'}
 const abroad=()=>pro()>=1&&pro()<=8
 const clubLang=()=>abroad()?'en':'vi'
 const bound=(x,lo,hi)=>Math.min(hi,Math.max(lo,Math.round(x)))||0
 const state=()=>g?.opinion

 function fresh(){
  const a=abroad()
  return {day:g.day,id:0,lang:clubLang(),league:pro(),seg:[[45,20],[0,0],[15,-10],[a?20:10,15],[a?10:28,0],[a?10:2,0]],former:'',formerLang:'',form:[],bench:0,stories:[],past:[],last:{},press:T.outlets.map((_,i)=>i===2?60:50)}
 }
 function sync(context=true){
  if(!g?.media)return
  const o=g.opinion??=fresh(),elapsed=Math.max(0,g.day-o.day)
  if(elapsed){
   o.seg.forEach((s,i)=>{s[1]=Math.round(s[1]*Math.pow(i===FORMER?.95:.97,elapsed))||0})
   for(const s of o.stories)s.heat-=4*elapsed
   o.stories.filter(s=>s.heat<=0).forEach(close)
   o.day=g.day
  }
  // V0.20.0: tòa soạn mới được nối vào cuối danh sách, quan hệ ban đầu 50.
  while(o.press.length<T.outlets.length)o.press.push(50)
  if(context){o.lang=clubLang();o.league=pro()}
 }
 function close(s){
  const o=state()
  o.stories=o.stories.filter(x=>x!==s)
  o.past.unshift({type:s.type,day:s.day,end:g.day,peak:s.peak})
  o.past.length=Math.min(8,o.past.length)
 }
 // Trả về 'new' khi mạch chuyện mới xuất hiện, 'peak' khi lần đầu lên tới đỉnh điểm, còn lại null.
 function bump(type,heat,data={}){
  const o=state(),s=o.stories.find(x=>x.type===type)
  if(s){
   s.heat=Math.min(100,s.heat+heat);s.last=g.day;s.peak=Math.max(s.peak,s.heat);Object.assign(s.data,data)
   if(s.heat>=70&&!s.peaked){s.peaked=true;return 'peak'}
   return null
  }
  const h=Math.min(100,heat)
  o.stories.push({id:++o.id,type,heat:h,day:g.day,last:g.day,peak:h,peaked:h>=70,data})
  if(o.stories.length>6)close(o.stories.reduce((a,b)=>a.heat<=b.heat?a:b))
  return 'new'
 }
 function cool(type,heat){
  const s=state().stories.find(x=>x.type===type)
  if(s&&(s.heat-=heat)<=0)close(s)
 }
 function mood(i,d){const s=state().seg[i];if(s[0]||i!==FORMER)s[1]=bound(s[1]+d,-100,100)}
 function weight(i,d){const s=state().seg[i];s[0]=bound(s[0]+d,0,100)}

 function fill(text,v){return text.replace(/\{(\w+)\}/g,(m,k)=>v[k]??m)}
 function vars(extra={}){
  return {p:g.name,no:g.no,club:homeClub(),city:g.city,old:state().former||'',rival:'',line:'',r:'',feat:'',featEn:'',comp:'',n:'',...extra}
 }
 const featEn=n=>n+' '+['goal','assist','tackle','save'][g.pos]+(n===1?'':'s')
 function rivalFrom(line,team){
  const m=/^(.+?) \d+ – \d+ (.+?)(?: \(|$)/.exec(line||'')
  return m?(m[1]===team?m[2]:m[1]):''
 }

 // Nhóm nào bình luận bằng ngôn ngữ nào. CĐV tuyển Việt Nam viết tiếng Việt cả dưới bài báo nước ngoài.
 function speakers(lang){
  const o=state(),club=clubLang(),out=[]
  if(club===lang)out.push(HOME,RIVAL)
  if(o.former&&o.formerLang===lang)out.push(FORMER)
  out.push(NATION)
  if(lang==='vi')out.push(NEUTRAL);else out.push(GLOBAL)
  return out.filter(i=>o.seg[i][0]>0)
 }
 // Ngôn ngữ mỗi nhóm dùng khi tự viết, ví dụ dưới bài đăng của bạn.
 function segLang(i){
  const o=state()
  return i===HOME||i===RIVAL?clubLang():i===FORMER?o.formerLang||'vi':i===GLOBAL?'en':'vi'
 }
 // lang 'all': mọi nhóm cùng bình luận, mỗi nhóm bằng ngôn ngữ của mình (dùng cho bài đăng mạng xã hội).
 // opts.bank thay kho câu (V0.8.2 dùng feed82text.comments), opts.ctx thay bối cảnh, opts.bias cộng vào xác suất khen.
 function comments(event,lang,v,count=4,opts={}){
  const o=state(),ctx=opts.ctx||context[event],used=new Set(),said=new Set(),out=[],banks=opts.bank||T.comments,recent=voice200.recent()
  const pool=lang==='all'?[HOME,FORMER,RIVAL,NATION,NEUTRAL,GLOBAL].filter(i=>o.seg[i][0]>0&&(i!==FORMER||o.former)):speakers(lang)
  const total=pool.reduce((n,i)=>n+o.seg[i][0],0)
  for(let k=0;k<count&&total;k++){
   let x=Math.random()*total,seg=pool[0]
   for(const i of pool){x-=o.seg[i][0];if(x<0){seg=i;break}}
   let p=.5+o.seg[seg][1]/200+(ctx==='good'?.25:ctx==='bad'?-.25:0)+(opts.bias||0)
   if(seg===RIVAL&&(ctx==='good'||ctx==='challenge'))p-=.2
   if(seg===FORMER&&ctx==='move')p-=.15
   const pos=Math.random()<Math.min(.95,Math.max(.05,p))
   const speak=lang==='all'?segLang(seg):seg===NATION?'vi':lang,bank=banks[speak]
   // CĐV tuyển có câu riêng khi bạn tỏa sáng ở tuyển hoặc ở nước ngoài, và khi bạn gây thất vọng ở tuyển.
   const pride=bank.nation&&seg===NATION&&pos&&(event==='nationHero'||abroad()&&ctx==='good'),shame=bank.nation&&seg===NATION&&!pos&&event==='nationFlop'
   const all=pride?bank.nation.pos:shame?bank.nation.neg:bank[pos?'pos':'neg'][ctx],unsaid=all.filter(s=>!said.has(s)),unseen=unsaid.filter(s=>!recent.has(fill(s,v))),lines=unseen.length?unseen:unsaid
   const names=T.names[speak].filter(n=>!used.has(n)),name=pick(names.length?names:T.names[speak]),line=pick(lines.length?lines:all)
   used.add(name);said.add(line)
   out.push({name,msg:fill(line,v),neg:!pos,seg,lang:speak})
  }
  return out
 }
 function outletFor(event,lang){
  const order=prefer[event]||[0,1,2],r=Math.random(),last=state().last?.[lang]
  let voice=voices[order[r<.55?0:r<.85?1:2]]
  // Không để một tòa soạn viết hai bài liền về cùng một kiểu sự kiện.
  if(last&&last[0]===event&&T.outlets[last[1]][2]===voice)voice=voices[order.find(k=>voices[k]!==voice)]
  return T.outlets.findIndex(([,l,s])=>l===lang&&s===voice)
 }
 // Viết tối đa một bài tiếng Việt và một bài tiếng Anh cho mỗi sự kiện.
 function publish(event,v,intl=false){
  if(g.retired||!T.articles[event])return
  // V0.20.1: sự kiện lớn mở một sóng tin (tin nhanh lá cải ngay, phân tích và CĐV hôm sau, meme sau hai ngày).
  heat201.wave(event,v)
  const langs=['vi'];if(abroad()||intl||state().formerLang==='en'&&event==='move')langs.push('en')
  for(const lang of langs){
   let i=outletFor(event,lang)
   if(lang==='en'&&!abroad()&&T.outlets[i][2]==='tabloid')i=T.outlets.findIndex(([,l,s])=>l==='en'&&s==='warm')
   // V0.20.0: tòa soạn chuyên mục có thể nhận bài, tiêu đề và nội dung chọn từ nhiều mẫu.
   i=voice200.outlet(event,lang,i)
   const [name]=T.outlets[i],[head,body]=voice200.article(event,lang,i,v),rel=state().press[i]
   const tail=rel<35?T.tails[lang][0]:rel>=70?T.tails[lang][1]:null
   // V0.9.2: bài sau trận nhắc một khoảnh khắc có thật của trận vừa đá.
   const moment=v.moment?.[lang]?' '+v.moment[lang]:''
   article(fill(name,v),head,body+moment+(tail?' '+fill(pick(tail),v):''))
   Object.assign(M().news[0],{outlet:i,lang,comments:comments(event,lang,v)})
   ;state().last[lang]=[event,i,g.day]
  }
  feed82.event(event,v)
  voice200.post(event,v)
  inbox83.event(event,v)
  fx84.event(event)
 }
 function count(test){let n=0;for(const r of state().form.slice().reverse()){if(!test(r))break;n++}return n}

 // Gọi sau mỗi trận người chơi ra sân. kind: league, cup hoặc nt.
 function match({kind,rating,won,lost,hits,start,rival='',line='',comp='',title=false,derby=false,elite=false}){
  sync()
  const o=state();if(!o||g.retired)return
  const d=bound((rating-6.5)*6+(won?4:lost?-4:0)+Math.min(3,hits)*2,-15,15),a=abroad()
  if(kind==='nt'){
   mood(NATION,d*1.6);mood(NEUTRAL,d*.6);mood(HOME,d*.3);mood(GLOBAL,d*.3);weight(NATION,2)
  }else{
   mood(HOME,d);mood(NEUTRAL,d*.5);mood(NATION,d*(a?.6:.4));mood(FORMER,d*.1)
   mood(RIVAL,derby&&hits>0?-4:d*.2)
   if(a||elite)mood(GLOBAL,d*(elite?.8:.4))
   if(elite||a&&rating>=8)weight(GLOBAL,1)
   o.form.push(rating);o.form.length>5&&o.form.shift()
   o.bench=start?0:o.bench+1
  }
  const v=vars({rival,line,r:rating,feat:hits+' '+['bàn thắng','kiến tạo','pha cản phá','pha cứu thua'][g.pos],featEn:featEn(hits),comp})
  v.moment=matchEngine.moment()
  const news=[]
  const story=(type,heat,n)=>{const e=bump(type,heat);if(e)news.push([type,n])}
  if(kind==='nt'){
   if(rating>=8){cool('nationFlop',50);story('nationHero',50)}
   else if(rating<6){cool('nationHero',30);story('nationFlop',40)}
  }else{
   if(rating>=7.5)cool('slump',45);if(rating<6.3)cool('streak',45)
   if(start)cool('bench',60)
   if(o.form.length>=3&&o.form.slice(-3).every(r=>r<6.3))story('slump',35,count(r=>r<6.3))
   if(o.form.length>=3&&o.form.slice(-3).every(r=>r>=7.5))story('streak',35,count(r=>r>=7.5))
   if(o.bench>=3)story('bench',30,o.bench)
  }
  if(title)story('trophy',70)
  const shifts={slump:[4,-2],streak:[-2,3],bench:[2,-1],nationHero:[-3,4],nationFlop:[3,-2],trophy:[-5,5]}
  news.forEach(([type])=>shifts[type]&&offPitch.shift(...shifts[type]))
  if(kind==='nt')v.club='Việt Nam'
  let [event,n]=news.at(-1)||(rating>=8.5||rating>=8&&hits>=2?[kind==='nt'?'nationHero':'star']:rating<=5.8?[kind==='nt'?'nationFlop':'poor']:[])
  // Trận hay hoặc tệ đơn lẻ chỉ lên báo khi tuần trước chưa có bài cùng loại. Mạch chuyện mới luôn được đưa tin.
  const prev=o.last?.vi
  if(event&&!news.length&&prev&&prev[0]===event&&g.day-prev[2]<14)event=null
  if(event)publish(event,{...v,n:n??''},kind==='nt'||elite)
 }
 // Gọi khi sang mùa mới, sau khi đã đổi CLB nhưng trước render(), nên o.lang và o.league vẫn là của CLB cũ.
 function season(old,moved){
  sync(false)
  const o=state();if(!o)return
  if(!moved){o.lang=clubLang();o.league=pro();return}
  const before=o.lang,sameLeague=o.league===pro()&&pro()>0
  o.former=old;o.formerLang=before
  o.seg[FORMER]=[bound(o.seg[HOME][0]*.6,1,100),bound(o.seg[HOME][1]-(sameLeague?45:15),-100,100)]
  o.seg[HOME]=[40,10]
  if(!sameLeague)o.seg[RIVAL]=[15,-10]
  if(abroad())weight(GLOBAL,5)
  o.form=[];o.bench=0
  o.lang=clubLang();o.league=pro()
  if(bump('move',60))publish('move',vars({old}),before==='en'||abroad())
 }
 function scandal(){
  sync()
  if(!state()||g.retired)return
  mood(HOME,-6);mood(NEUTRAL,-8);mood(RIVAL,-5);mood(NATION,-5);mood(GLOBAL,-3)
  if(bump('scandal',45))publish('scandal',vars())
 }
 function rumor(rival){
  sync()
  if(!state()||g.retired)return
  if(bump('transfer',40,{rival}))publish('transfer',vars({rival}))
 }
 // Lựa chọn phỏng vấn 0 khiêm tốn, 1 trung dung, 2 trở lên gây chú ý.
 function answered(i){
  sync()
  const o=state();if(!o)return
  const deltas=i===0?[2,2,2]:i===1?[1,1,1]:[4,-2,-1]
  T.outlets.forEach(([,lang,voice],k)=>{if(lang==='vi'||abroad())o.press[k]=bound(o.press[k]+deltas[voices.indexOf(voice)],0,100)})
  if(i===0)mood(HOME,2)
  if(i>=2){mood(NEUTRAL,-2);mood(RIVAL,-3);mood(HOME,1)}
 }

 const moodName=m=>m>=50?'Yêu mến':m>=15?'Có thiện cảm':m>-15?'Trung lập':m>-50?'Không thích':'Quay lưng'
 const relName=r=>r>=70?'Thân thiện':r>=35?'Bình thường':'Lạnh nhạt'
 // Điểm dư luận chung, có trọng số theo quy mô từng nhóm.
 function pulse(){
  const o=state();if(!o)return 0
  const w=o.seg.reduce((n,s)=>n+s[0],0)
  return w?Math.round(o.seg.reduce((n,s)=>n+s[0]*s[1],0)/w)||0:0
 }
 function bar(value,lo,hi,neg){
  const pct=(value-lo)/(hi-lo)*100
  return '<div class=bar81><i style="width:'+pct.toFixed(1)+'%;background:'+(neg?'#ff9b74':'#4affa9')+'"></i></div>'
 }
 // Thanh thái độ tính từ giữa: sang phải là thiện cảm, sang trái là ác cảm.
 function moodBar(m){
  const w=Math.abs(m)/2
  return '<div class="bar81 mid81"><i style="left:'+(m<0?50-w:50)+'%;width:'+w+'%;background:'+(m<0?'#ff9b74':'#4affa9')+'"></i></div>'
 }
 function open(){
  sync()
  const o=state();if(!o)return
  const total=o.seg.reduce((n,s)=>n+s[0],0)||1,v=vars(),lang=['vi','en']
  const segs=o.seg.map(([w,m],i)=>w?'<div class=seg81><div class=row><b>'+T.segments[i][0]+'</b><small>'+Math.round(w/total*100)+'% • '+moodName(m)+' ('+change(m)+')</small></div><small>'+esc(fill(T.segments[i][1],v))+(i===GLOBAL||i!==NATION&&i!==NEUTRAL&&(i===FORMER?o.formerLang:clubLang())==='en'?' • bình luận bằng tiếng Anh':'')+'</small>'+moodBar(m)+'</div>':'').join('')
  const stage=s=>s.heat>=70?'Đỉnh điểm':g.day-s.last<=3?'Đang nóng lên':s.heat<35?'Đang lắng xuống':'Còn được bàn tán'
  const live=o.stories.slice().sort((a,b)=>b.heat-a.heat).map(s=>'<div class=seg81><div class=row><b>'+T.stories[s.type]+'</b><small class="'+(s.heat>=70?'warm':'')+'">'+stage(s)+'</small></div>'+(s.data.rival?'<small>'+esc(s.data.rival)+'</small>':'')+bar(s.heat,0,100,['slump','bench','scandal','nationFlop'].includes(s.type))+'</div>').join('')
  const past=o.past.slice(0,4).map(s=>'<div class="log row"><span>'+T.stories[s.type]+'</span><small>'+Math.max(1,s.end-s.day)+' ngày • đỉnh '+s.peak+'</small></div>').join('')
  const press=T.outlets.map(([name,l],i)=>'<div class="log row"><span>'+esc(fill(name,v))+' <small class=lang81>'+l.toUpperCase()+'</small></span><small>'+relName(o.press[i])+' • '+o.press[i]+esc(heat201.credTag(i))+'</small></div>').join('')
  modal('Dư luận',`<div class=brand><small>Thiện cảm chung</small><h1>${change(pulse())}</h1><small>${moodName(pulse())}</small></div>
  <p class=tag>CÁC NHÓM KHÁN GIẢ</p>${segs}
  <p class=tag>MẠCH CHUYỆN ĐANG ĐƯỢC BÀN TÁN</p>${live||'<p>Chưa có câu chuyện nào nổi bật. Phong độ, tin đồn và tranh cãi sẽ tạo ra mạch chuyện mới.</p>'}
  ${past?'<p class=tag>ĐÃ LẮNG XUỐNG</p>'+past:''}
  ${choice('Tác động tới sự nghiệp','Chuyển nhượng, lương, tài trợ, HLV, gia đình','fx84.open()')}
  <p class=tag>QUAN HỆ VỚI BÁO CHÍ</p>${press}<p><small>Trả lời phỏng vấn khiêm tốn giúp báo chuyên môn và báo quê nhà thân thiện hơn. Phát ngôn gây chú ý được báo lá cải thích.</small></p>`+back(1))
 }
 function validate(p,version){
  const o=p.opinion
  if(o===undefined&&version<81)return
  const int=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi,day=n=>int(n,0,p.day)
  const lang=s=>s==='vi'||s==='en'
  const data=d=>d&&typeof d==='object'&&!Array.isArray(d)&&Object.values(d).every(x=>typeof x==='string'&&x.length<=80)
  if(!o||!day(o.day)||!Number.isSafeInteger(o.id)||o.id<0||!lang(o.lang)||!int(o.league,0,9)
   ||!Array.isArray(o.seg)||o.seg.length!==6||!o.seg.every(s=>Array.isArray(s)&&s.length===2&&int(s[0],0,100)&&int(s[1],-100,100))
   ||typeof o.former!=='string'||o.former.length>80||!(o.formerLang===''||lang(o.formerLang))
   ||!Array.isArray(o.form)||o.form.length>5||!o.form.every(r=>typeof r==='number'&&r>=0&&r<=10)||!int(o.bench,0,10000)
   ||!Array.isArray(o.stories)||o.stories.length>6||!o.stories.every(s=>s&&types.includes(s.type)&&int(s.id,1,o.id)&&int(s.heat,1,100)&&int(s.peak,s.heat,100)&&day(s.day)&&int(s.last,s.day,p.day)&&typeof s.peaked==='boolean'&&data(s.data))
   ||!Array.isArray(o.past)||o.past.length>8||!o.past.every(s=>s&&types.includes(s.type)&&day(s.day)&&int(s.end,s.day,p.day)&&int(s.peak,0,100))
   ||!Array.isArray(o.press)||o.press.length<6||o.press.length>T.outlets.length||!o.press.every(r=>int(r,0,100))
   ||!o.last||typeof o.last!=='object'||Array.isArray(o.last)||!Object.entries(o.last).every(([l,x])=>lang(l)&&Array.isArray(x)&&x.length===3&&T.articles[x[0]]&&int(x[1],0,T.outlets.length-1)&&T.outlets[x[1]][1]===l&&day(x[2])))throw Error()
 }
 return {sync,match,season,scandal,rumor,answered,pulse,open,validate,rivalFrom,state,comments,segLang,vars,fill,mood,abroad,clubLang,publish,storyHeat:type=>state()?.stories.find(s=>s.type===type)?.heat||0}
})()
