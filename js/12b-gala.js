// V0.17.0 • Lễ trao giải cuối mùa.
// Khi mùa kết thúc (sau syncHonours), game chốt thêm các giải: Cầu thủ trẻ xuất sắc (≤ 21 tuổi), Thủ môn xuất sắc,
// Cầu thủ xuất sắc nhất giải của bạn, Đội hình tiêu biểu thế giới và Đội hình tiêu biểu giải (4-3-3).
// Đêm gala công bố từng giải kèm 3 đề cử. Thắng thì chọn cách phát biểu, có tên trong đề cử mà trượt thì chọn cách phản ứng.
// Báo chí và mạng xã hội đưa tin. Không dự gala trước khi sang mùa thì game tự chọn phát biểu khiêm tốn.
// g.gala170 = {y, open: gala chưa dự, picks: {khóa giải: lựa chọn}, awards: [{k, w: [id, tên, đội, vị trí, giá trị], n: [đề cử]}],
//              xi: [[id, tên, đội, vị trí]], lxi: [...], past: [{y, awards, xi, lxi, me: [khóa đã thắng]}]}
const gala170=(()=>{
 const keepPast=25
 const names={ball:'Quả bóng vàng',boot:'Chiếc giày vàng',young:'Cầu thủ trẻ xuất sắc',gk:'Thủ môn xuất sắc',poty:'Cầu thủ xuất sắc nhất giải',goal:'Bàn thắng đẹp nhất mùa',xi:'Đội hình tiêu biểu thế giới',lxi:'Đội hình tiêu biểu giải'}
 const order=['young','gk','goal','poty','boot','lxi','xi','ball']
 const state=()=>g.gala170
 const row=p=>[p.id,p.name,p.team??p.c*100+p.t,p.pos,+(p.v??0)]
 // Cầu thủ đủ điều kiện: ra sân ít nhất nửa số vòng giải của mình.
 function pool(c){
  const list=[]
  for(const k of c?[c]:compIds){const d=seasonData(k,true);for(const p of d.players)if(p.id!==-1&&p.apps*2>=d.rounds.length&&d.rounds.length)list.push({...p,team:k*100+p.t,v:star111.score(p)})}
  return list.sort((a,b)=>b.v-a.v||a.id-b.id)
 }
 // Đội hình 4-3-3 theo điểm xếp hạng: 1 thủ môn, 4 hậu vệ, 3 tiền vệ, 3 tiền đạo.
 function eleven(list){
  return [[3,1],[2,4],[1,3],[0,3]].flatMap(([pos,n])=>list.filter(p=>p.pos===pos).slice(0,n)).map(p=>row(p).slice(0,4))
 }
 function build(s){
  const all=pool(0),league=pool(pro())
  const award=(k,list)=>list.length?{k,w:row(list[0]),n:list.slice(0,3).map(row)}:null
  const top=(list,key)=>list.slice(0,3).map(p=>[p.id,p.name,p.team,p.pos,+(key==='boot'?p.shoe:p.score)])
  const out=[
   award('young',all.filter(p=>p.age<=21)),
   award('gk',all.filter(p=>p.pos===3)),
   award('poty',league),
   goal171.award(all,s.year),
   s.boot[0]?{k:'boot',w:top(s.boot,'boot')[0],n:top(s.boot,'boot')}:null,
   s.ball[0]?{k:'ball',w:top(s.ball,'ball')[0],n:top(s.ball,'ball')}:null
  ].filter(Boolean)
  return {awards:out,xi:eleven(all),lxi:eleven(league)}
 }
 // Các giải bạn thắng và các giải bạn có tên trong đề cử.
 function mine(gl){
  const won=gl.awards.filter(a=>a.w[0]===0).map(a=>a.k),nom=gl.awards.filter(a=>a.w[0]!==0&&a.n.some(x=>x[0]===0)).map(a=>a.k)
  if(gl.xi.some(x=>x[0]===0))won.push('xi')
  if(gl.lxi.some(x=>x[0]===0))won.push('lxi')
  return {won,nom}
 }
 const speeches=[
  ['Cảm ơn đồng đội và HLV','Khiêm tốn • CĐV nhà và báo chí thiện cảm hơn'],
  ['Dành tặng gia đình và quê hương','Xúc động • Khán giả Việt Nam yêu mến hơn'],
  ['Tuyên bố sẽ còn giành nhiều hơn','Tự tin • Uy tín tăng, tranh cãi và đối thủ ghét hơn']
 ]
 const reactions=[['Đứng dậy vỗ tay chúc mừng','Fair-play • Khán giả trung lập thiện cảm'],['Thất vọng ra mặt','Thật lòng • CĐV nhà đồng cảm, báo lá cải khai thác']]
 const quotes={vi:['“Giải thưởng này thuộc về cả đội. Không có đồng đội, tôi chẳng là gì.”','“Con xin dành tặng bố mẹ và tất cả mọi người ở quê nhà.”','“Đây mới chỉ là khởi đầu. Mùa sau tôi sẽ giành nhiều hơn.”']}
 // Chạy trong render(): tạo gala khi mùa vừa xong, tự chốt gala cũ khi đã sang mùa mới.
 function sync(){
  if(!g||!pro()||g.retired)return
  const s=g.gala170??={y:-1,open:false,picks:{},awards:[],xi:[],lxi:[],past:[]}
  if(s.open&&s.y!==yearNo())finish(true)
  const h=g.honours?.at(-1)
  if(!finished()||!h||h.year!==yearNo()||s.y===yearNo())return
  Object.assign(s,{y:yearNo(),open:true,picks:{},...build(h)})
  const m=mine(s)
  if(m.won.length||m.nom.length)note('🏆 Bạn có tên tại Lễ trao giải '+awardYear(s.y)+'. Mở thông báo trên màn hình chính để tham dự.')
  for(const a of s.awards)if(!['ball','boot'].includes(a.k))article(names[a.k]+' • '+awardYear(s.y),a.w[1]+' giành '+names[a.k],cupName(a.w[2])+' • Đề cử: '+a.n.map(x=>x[1]).join(', ')+'.')
  article(names.xi+' • '+awardYear(s.y),'Đội hình tiêu biểu thế giới mùa '+awardYear(s.y),s.xi.map(x=>x[1]).join(', ')+'.')
 }
 function finish(auto=false){
  const s=state();if(!s?.open)return
  const m=mine(s)
  // Gala bị bỏ qua: tự chọn phát biểu khiêm tốn và vỗ tay chúc mừng.
  for(const k of m.won)if(s.picks[k]==null)pick(k,0,true)
  for(const k of m.nom)if(s.picks[k]==null)pick(k,0,true)
  s.past.unshift({y:s.y,awards:s.awards,xi:s.xi,lxi:s.lxi,me:m.won})
  s.past.length=Math.min(keepPast,s.past.length)
  s.open=false
  if(!auto)save()
 }
 // Lựa chọn khi thắng (phát biểu) hoặc khi trượt đề cử (phản ứng).
 function pick(k,i,quiet=false){
  const s=state(),m=mine(s);if(!s?.open||s.picks[k]!=null)return
  const won=m.won.includes(k);if(!won&&!m.nom.includes(k))return
  s.picks[k]=i
  const op=opinion.state(),press=d=>{if(op)op.press=op.press.map((x,j)=>Math.max(0,Math.min(100,x+(typeof d==='function'?d(j):d))))}
  if(won){
   const big=k==='goal'?.8:k==='ball'?2:k==='xi'||k==='poty'?1.2:1
   impact(Math.round((pro()?6000:600)*big),Math.round(3*big))
   lifeEvent('Nhận giải '+names[k]+' • '+awardYear(s.y))
   profile180.feature(k==='ball'?25:k==='xi'||k==='poty'?8:4)
   if(op){
    if(i===0){opinion.mood(0,3);opinion.mood(4,2);press(3)}
    if(i===1){opinion.mood(3,5);opinion.mood(0,1);press(j=>j===2?6:1)}
    if(i===2){impact(0,2,6);opinion.mood(2,-4);opinion.mood(4,1);press(j=>press81.outlets[j][2]==='tabloid'?6:-2)}
   }
   if(!quiet){
    article('Lễ trao giải • '+awardYear(s.y),g.name+' phát biểu khi nhận '+names[k],['Khiêm tốn','Xúc động','Đầy tự tin'][i]+' trên sân khấu gala.',quotes.vi[i])
    social(g.name,quotes.vi[i].replace(/[“”]/g,'')+' 🏆',1,'',true)
    Object.assign(M().feed[0],{verified:true,tags:['#'+names[k].replace(/\s+/g,'')+String(2028+s.y)]})
    voice199.gala(i,[M().feed[0],M().news[0]])
   }
  }else{
   if(op){if(i===0){opinion.mood(4,2);opinion.mood(2,1)}else{opinion.mood(0,1);opinion.mood(4,-3);impact(0,0,4);press(j=>press81.outlets[j][2]==='tabloid'?3:0)}}
   if(!quiet&&i===1)article('Lễ trao giải • '+awardYear(s.y),g.name+' không giấu được thất vọng','Máy quay bắt được khoảnh khắc số '+g.no+' lắc đầu khi '+names[k]+' được xướng tên người khác.')
  }
  if(!quiet)save()
 }
 // ---------- Giao diện ----------
 function link(){
  const s=g.gala170
  if(!s?.open||g.retired)return ''
  const m=mine(s)
  return '<button class="ticker gala170" onclick="gala170.open()"><b>🏆 GALA</b><span>Lễ trao giải '+awardYear(s.y)+(m.won.length?' • Bạn thắng '+m.won.length+' giải':m.nom.length?' • Bạn có đề cử':'')+'</span></button>'
 }
 const who=x=>'<b>'+esc(x[1])+'</b><small>'+esc(cupName(x[2]))+' • '+codes[x[3]]+'</small>'
 function xiView(list){
  const lines=[0,1,2,3].map(pos=>list.filter(x=>x[3]===pos)).reverse()
  return '<div class=xi170>'+lines.map(l=>'<div>'+l.map(x=>'<span class="'+(x[0]===0?'me170':'')+'">'+esc(x[1].split(' ').slice(-1)[0])+'<small>'+codes[x[3]]+'</small></span>').join('')+'</div>').join('')+'</div>'
 }
 function open(step=0){
  const s=state();if(!s)return
  const view=s.open?s:null,steps=view?order.filter(k=>k==='xi'||k==='lxi'||view.awards.some(a=>a.k===k)):[]
  if(!view)return history()
  if(step>=steps.length){finish();render();return history(0)}
  const k=steps[step],a=view.awards.find(x=>x.k===k),m=mine(view),won=m.won.includes(k),nom=m.nom.includes(k),done=view.picks[k]!=null
  let body='<div class=gala170v><small>LỄ TRAO GIẢI • '+awardYear(view.y)+' • '+(step+1)+'/'+steps.length+'</small><h1>'+esc(names[k])+(k==='poty'?' '+esc(title()):'')+'</h1>'
  if(a)body+='<p class=tag>ĐỀ CỬ</p>'+a.n.map(x=>'<div class="nom170 '+(x[0]===a.w[0]?'win170':'')+(x[0]===0?' me170':'')+'">'+who(x)+(x[0]===a.w[0]?'<i>🏆</i>':'')+'</div>').join('')
  else body+=xiView(k==='xi'?view.xi:view.lxi)
  body+='</div>'
  if((won||nom)&&!done){
   body+='<p class=tag>'+(won?'BẠN BƯỚC LÊN SÂN KHẤU. BẠN SẼ NÓI GÌ?':'TÊN NGƯỜI KHÁC ĐƯỢC XƯỚNG LÊN. BẠN PHẢN ỨNG THẾ NÀO?')+'</p>'+(won?speeches:reactions).map(([t,h],i)=>choice(t,h,'gala170.pick(\''+k+'\','+i+');gala170.open('+step+')')).join('')
  }else{
   if(done)body+='<p class=mint>'+(won?'Bạn đã phát biểu: '+speeches[view.picks[k]][0]:'Bạn đã '+reactions[view.picks[k]][0].toLowerCase())+'.</p>'
   body+='<button class=cta onclick="gala170.open('+(step+1)+')">'+(step+1<steps.length?'Giải tiếp theo →':'Kết thúc lễ trao giải')+'</button>'
  }
  modal('Lễ trao giải',body)
 }
 // Lịch sử các mùa gala.
 function history(i=0){
  const s=state(),list=s?.past||[]
  if(!list.length)return modal('Lễ trao giải','<p>Chưa có lễ trao giải nào. Gala diễn ra khi mùa giải chuyên nghiệp kết thúc.</p>')
  const x=list[Math.min(i,list.length-1)]
  const nav='<div class="chips150">'+list.map((y,j)=>'<button class="'+(j===i?'current':'')+'" onclick="gala170.history('+j+')">'+awardYear(y.y)+'</button>').join('')+'</div>'
  modal('Lễ trao giải',nav+(x.me.length?'<p class=mint>Bạn nhận: '+x.me.map(k=>names[k]).join(', ')+'</p>':'')+
   x.awards.map(a=>'<div class=log><small>'+esc(names[a.k])+'</small><p>'+who(a.w)+'</p></div>').join('')+
   '<p class=tag>'+names.xi.toUpperCase()+'</p>'+xiView(x.xi)+'<p class=tag>'+names.lxi.toUpperCase()+'</p>'+xiView(x.lxi))
 }
 const count=k=>(state()?.past||[]).filter(x=>x.me.includes(k)).length
 function validate(p){
  const s=p.gala170;if(s===undefined)return
  const int=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi
  const r=x=>Array.isArray(x)&&x.length>=4&&Number.isInteger(x[0])&&typeof x[1]==='string'&&x[1].length<=60&&Number.isInteger(x[2])&&int(x[3],0,3)
  const aw=list=>Array.isArray(list)&&list.length<=6&&list.every(a=>a&&Object.hasOwn(names,a.k)&&r(a.w)&&Array.isArray(a.n)&&a.n.length<=3&&a.n.every(r))
  const xi=list=>Array.isArray(list)&&list.length<=11&&list.every(r)
  if(!s||typeof s!=='object'||!int(s.y,-1,1000)||typeof s.open!=='boolean'||!s.picks||typeof s.picks!=='object'||!Object.entries(s.picks).every(([k,v])=>Object.hasOwn(names,k)&&int(v,0,2))
   ||!aw(s.awards)||!xi(s.xi)||!xi(s.lxi)||!Array.isArray(s.past)||s.past.length>keepPast||!s.past.every(x=>x&&int(x.y,0,1000)&&aw(x.awards)&&xi(x.xi)&&xi(x.lxi)&&Array.isArray(x.me)&&x.me.every(k=>Object.hasOwn(names,k))))throw Error()
 }
 return {sync,open,pick,link,history,count,validate,state,build,mine,names}
})()
