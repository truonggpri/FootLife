// V0.15.0 • Bản tin nóng toàn cầu.
// Tin lấy từ dữ liệu thế giới đã mô phỏng: hat-trick, trận đậm, địa chấn, đổi ngôi đầu, vô địch, cột mốc ghi bàn,
// bom tấn chuyển nhượng và số 1 thế giới. Mỗi tuần (một vòng của bạn) giữ tối đa 3 tin nóng nhất.
// Khi bạn chơi ở giải nước ngoài, bản tin dùng hãng tin quốc tế viết tiếng Anh.
// g.wire = {y: mùa, done: [số vòng đã đọc theo giải], lead: [đội đầu bảng], marks: [cột mốc đã đưa tin], win: số kỳ chuyển nhượng đã đọc,
//           top: id số 1 thế giới, read: ngày đã xem, items: [{day, c, k, lang, h, b, heat}]}
const wire150=(()=>{
 const perWeek=3,keepItems=60,goalMarks=[10,20,30]
 const outlet={vi:'Tin nóng thế giới',en:'Global Football Wire'}
 const lang=()=>pro()>=1&&pro()<=8?'en':'vi'
 const weight=c=>(c>=1&&c<=5?10:0)+(c===pro()?8:0)+(c===9?6:0)
 function fresh(){return {y:yearNo(),done:Array(10).fill(0),lead:Array(10).fill(-1),marks:[],win:transferData()?.windows.length??0,top:-1,read:0,items:[]}}
 const state=()=>g.wire??=fresh()
 const T={
  hat:{vi:v=>[v.p+' lập hat-trick, '+v.t+' thắng '+v.s,v.p+' ghi '+v.n+' bàn trong trận '+v.t+' – '+v.o+'.'],en:v=>[v.p+' hat-trick fires '+v.t+' past '+v.o,v.p+' scored '+v.n+' as '+v.t+' won '+v.s+'.']},
  rout:{vi:v=>[v.t+' đè bẹp '+v.o+' '+v.s,'Cách biệt '+v.n+' bàn, trận thắng đậm nhất vòng.'],en:v=>[v.t+' thrash '+v.o+' '+v.s,'A '+v.n+'-goal margin, the biggest win of the round.']},
  upset:{vi:v=>['Địa chấn: '+v.t+' hạ '+v.o+' '+v.s,'Đội yếu hơn '+v.n+' bậc sức mạnh tạo nên bất ngờ lớn nhất vòng.'],en:v=>['Shock: '+v.t+' stun '+v.o+' '+v.s,'The underdogs, '+v.n+' points weaker on paper, pulled off the upset of the round.']},
  lead:{vi:v=>[v.t+' chiếm ngôi đầu '+v.l,v.t+' có '+v.n+' điểm, vượt lên dẫn đầu bảng xếp hạng.'],en:v=>[v.t+' go top of '+v.l,v.t+' move to the summit on '+v.n+' points.']},
  title:{vi:v=>[v.t+' vô địch '+v.l+'!',v.t+' giành chức vô địch với '+v.n+' điểm.'],en:v=>[v.t+' crowned '+v.l+' champions',v.t+' finished the season on '+v.n+' points.']},
  goals:{vi:v=>[v.p+' cán mốc '+v.n+' bàn ở '+v.l,'Chân sút của '+v.t+' đang dẫn đầu danh sách ghi bàn.'],en:v=>[v.p+' reaches '+v.n+' goals in '+v.l,'The '+v.t+' forward leads the scoring charts.']},
  move:{vi:v=>['Bom tấn: '+v.t+' chi '+v.f+' mua '+v.p,v.p+' rời '+v.o+'. Thương vụ đắt giá nhất kỳ chuyển nhượng.'],en:v=>[v.t+' land '+v.p+' in '+v.f+' deal',v.p+' leaves '+v.o+' in one of the biggest moves of the window.']},
  top:{vi:v=>[v.p+' vươn lên số 1 thế giới',v.p+' ('+v.t+') đứng đầu bảng xếp hạng cầu thủ toàn cầu.'],en:v=>[v.p+' rises to world No. 1',v.p+' of '+v.t+' now tops the global player rankings.']}
 }
 // Câu mô tả thay thế để bản tin đỡ lặp. Chọn theo tên đội nên ổn định khi tải lại.
 const alt={
  upset:{vi:v=>[v.o+' bị chặn đứng trước đối thủ được đánh giá thấp hơn nhiều.','Không ai nghĩ '+v.t+' có thể làm được điều này.'],en:v=>[v.o+' were stunned by a side few gave a chance.','Nobody expected '+v.t+' to pull this off.']},
  rout:{vi:v=>[v.o+' có một buổi chiều đáng quên.',v.t+' gửi lời cảnh báo tới cả giải đấu.'],en:v=>[v.o+' endured an afternoon to forget.',v.t+' sent a warning to the rest of the league.']},
  hat:{vi:v=>['Một màn trình diễn hủy diệt của '+v.p+'.','Hàng thủ '+v.o+' bất lực trước '+v.p+'.'],en:v=>['A devastating display from '+v.p+'.',v.o+' simply could not handle '+v.p+'.']}
 }
 function text(k,v){
  const l=lang(),[h,b]=T[k][l](v),n=[...(v.t||'')+(v.o||'')].reduce((x,ch)=>x+ch.charCodeAt(0),0)%3
  return {lang:l,h,b:n&&alt[k]?alt[k][l](v)[n-1]:b,v:{p:v.p,t:v.t,o:v.o,s:v.s}}
 }
 // Ứng viên tin từ một vòng của giải c.
 function round150(d,c,r,out,week){
  const day=L().opening+7*week
  const add=(k,heat,v)=>out.push({day,c,k,heat:heat+weight(c),week,...text(k,v)})
  for(const m of d.rounds[r]){
   const A=d.all[m.a],B=d.all[m.b]
   if(c===pro()&&(m.a===L().team||m.b===L().team))continue
   const win=m.x>m.y?[A,B,m.x,m.y]:m.y>m.x?[B,A,m.y,m.x]:null
   for(const [side,events,other] of [[A,m.notes[0],B],[B,m.notes[1],A]]){
    const count=new Map()
    for(const [p] of events||[])if(p&&p.id>0)count.set(p,(count.get(p)||0)+1)
    for(const [p,n] of count)if(n>=3)add('hat',62+(n-3)*10,{p:p.name,t:side.name,o:other.name,n,s:(side===A?m.x+'–'+m.y:m.y+'–'+m.x)})
   }
   if(win&&win[2]-win[3]>=4)add('rout',48+(win[2]-win[3])*4,{t:win[0].name,o:win[1].name,s:win[2]+'–'+win[3],n:win[2]-win[3]})
   if(win&&win[1].power-win[0].power>=10)add('upset',38+Math.round((win[1].power-win[0].power)*1.5),{t:win[0].name,o:win[1].name,s:win[2]+'–'+win[3],n:Math.round(win[1].power-win[0].power)})
  }
 }
 // Tin của giải c sau khi đọc các vòng mới: đổi ngôi đầu, vô địch, cột mốc ghi bàn.
 function table150(d,c,out,week){
  const s=state(),day=L().opening+7*week,row=leagueRows(d)[0],l=leagues[c]
  const add=(k,heat,v)=>out.push({day,c,k,heat:heat+weight(c),week,...text(k,v)})
  if(d.rounds.length===lengthOf(c)&&!s.marks.includes('t'+c)){s.marks.push('t'+c);add('title',90,{t:row.name,l,n:row.pts});s.lead[c]=row.id;return}
  if(d.rounds.length>=4&&s.lead[c]!==row.id&&s.lead[c]>=0)add('lead',58,{t:row.name,l,n:row.pts})
  s.lead[c]=row.id
  const top=leaderList(d,'goals')[0]
  if(top&&top.id>0)for(const n of goalMarks)if(top.goals>=n&&!s.marks.includes('g'+c+'-'+n)){s.marks.push('g'+c+'-'+n);add('goals',44+n,{p:top.name,t:d.all[top.t]?.name??'',n,l})}
 }
 function sync(){
  if(!g||g.retired||!W()||!L()||!universe?.data)return
  let s=state()
  if(s.y!==yearNo()){const {items,read,win,top}=s;g.wire=fresh();Object.assign(g.wire,{items,read,win,top});s=g.wire}
  const out=[]
  for(const c of compIds){
   const d=universe.data[c]
   if(!d)continue
   const from=s.done[c]
   if(d.rounds.length<=from)continue
   for(let r=from;r<d.rounds.length;r++)round150(d,c,r,out,Math.max(1,Math.ceil((r+1)*total()/lengthOf(c))))
   s.done[c]=d.rounds.length
   table150(d,c,out,Math.max(1,Math.ceil(d.rounds.length*total()/lengthOf(c))))
  }
  // Bom tấn ở các kỳ chuyển nhượng mới.
  const wins=transferData()?.windows||[]
  for(let i=s.win;i<wins.length;i++){
   for(const mv of [...wins[i].moves].filter(m=>m[0]>0&&m[4]>0).sort((a,b)=>b[4]-a[4]).slice(0,3))
    out.push({day:g.day,c:Math.floor(mv[3]/100),k:'move',heat:60+Math.min(30,Math.round(mv[4]/5e6)),week:0,...text('move',{p:transferName(mv[0]),t:cupName(mv[3]),o:cupName(mv[2]),f:pounds(mv[4])})})
  }
  s.win=wins.length
  // Số 1 thế giới, xét mỗi 5 vòng.
  if(pro()&&round()&&round()%5===0){
   const first=star111.rows()[0]?.p
   if(first&&first.id!==s.top){if(s.top!==-1&&first.id>0)out.push({day:g.day,c:first.c,k:'top',heat:75,week:round(),...text('top',{p:first.name,t:teams[first.c][first.t]})});s.top=first.id}
  }
  if(!out.length)return
  // Mỗi tuần giữ 3 tin nóng nhất.
  const weeks=new Map()
  for(const x of out){const k=x.week;if(!weeks.has(k))weeks.set(k,[]);weeks.get(k).push(x)}
  const picked=[...weeks.values()].flatMap(pick)
  // V0.15.2: tài khoản thế giới đăng bài và tạo hashtag từ tin vừa chọn.
  buzz152.world(picked)
  for(const x of picked){delete x.week;delete x.v;s.items.unshift(x)}
  s.items.sort((a,b)=>b.day-a.day||b.heat-a.heat)
  s.items.length=Math.min(keepItems,s.items.length)
 }
 // Chọn tin nóng nhất, nhưng trừ điểm khi trùng loại tin hoặc trùng giải để bản tin đa dạng.
 function pick(list){
  const left=[...list],out=[]
  while(out.length<perWeek&&left.length){
   const score=x=>x.heat-25*out.filter(y=>y.k===x.k).length-12*out.filter(y=>y.c===x.c).length
   left.sort((a,b)=>score(b)-score(a))
   out.push(left.shift())
  }
  return out
 }
 const fresh150=()=>{const s=g?.wire;return s?s.items.filter(x=>x.day>s.read).length:0}
 // Thanh NÓNG trên màn hình chính.
 function ticker(){
  const s=g?.wire,x=s?.items[0]
  if(!x||g.retired)return ''
  const n=fresh150()
  return '<button class="ticker hot150" onclick="wire150.view()"><b>NÓNG</b><span>'+esc(x.h)+'</span>'+(n?'<small>'+n+'</small>':'')+'</button>'
 }
 function view(league=0){
  const s=state()
  const list=s.items.filter(x=>!league||x.c===league)
  const chips='<div class=chips150>'+[[0,'Tất cả'],...compIds.filter(c=>s.items.some(x=>x.c===c)).map(c=>[c,leagues[c]])].map(([c,n])=>'<button class="'+(league===c?'current':'')+'" onclick="wire150.view('+c+')">'+esc(n)+'</button>').join('')+'</div>'
  const card=x=>'<div class="log wire150'+(x.day>s.read?' new150':'')+'"><small>'+(x.lang==='en'?outlet.en:outlet.vi)+' • '+esc(leagues[x.c]||'')+' • '+date(x.day)+'</small><b>'+esc(x.h)+'</b><div>'+esc(x.b)+'</div></div>'
  s.read=Math.max(s.read,s.items[0]?.day??0)
  save();render()
  modal('Bản tin toàn cầu',chips+(list.map(card).join('')||'<p>Chưa có tin nóng. Tin sẽ xuất hiện sau vòng đấu đầu tiên.</p>'))
 }
 function validate(p){
  const w=p.wire
  if(w===undefined)return
  const int=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi,str=x=>typeof x==='string'&&x.length<=240
  if(!w||!int(w.y,0,1000)||!Array.isArray(w.done)||w.done.length!==10||!w.done.every(n=>int(n,0,60))||!Array.isArray(w.lead)||w.lead.length!==10||!w.lead.every(n=>int(n,-1,30))
   ||!Array.isArray(w.marks)||w.marks.length>60||!w.marks.every(m=>/^(t\d|g\d-\d{2})$/.test(m))||!int(w.win,0,1000)||!Number.isInteger(w.top)||!int(w.read,0,p.day)
   ||!Array.isArray(w.items)||w.items.length>keepItems||!w.items.every(x=>x&&int(x.day,0,p.day+400)&&int(x.c,0,9)&&Object.hasOwn(T,x.k)&&['vi','en'].includes(x.lang)&&str(x.h)&&str(x.b)&&int(x.heat,0,200)))throw Error()
 }
 return {sync,ticker,view,validate,state,fresh:fresh150}
})()
