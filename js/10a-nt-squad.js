// V0.13.1 • Vị trí trong đội tuyển.
// Danh sách tuyển lấy từ cầu thủ Việt Nam trong thế giới giả lập (nation 9), tính lại mỗi mùa.
// HLV tuyển đổi theo chu kỳ 4 năm, có sơ đồ và tiêu chí riêng. Bạn tranh suất đá chính với người cùng vị trí.
// g.nt.cap: ngày nhận băng đội trưởng. g.nt.ms: các cột mốc đã đạt (['c10','g1',…]).
const nt131=(()=>{
 const coaches=[['Trần Quốc Bảo',1,'Phong độ'],['Park Ji-hoon',3,'Kỷ luật'],['Philippe Moreau',0,'Kinh nghiệm'],['Lê Minh Khang',2,'Trẻ hóa']]
 const capMarks=[1,10,25,50,75,100],goalMarks=[1,10,25,50],record={caps:110,goals:45}
 let cache=null
 const coach=(year=yearNo())=>coaches[(Math.floor(year/4)+(W()?.seed??0))%coaches.length]
 const style=()=>coach()[1]
 // Cầu thủ Việt Nam đang thi đấu ở các CLB, xếp theo OVR (bỏ người chơi).
 function pool(){
  const key=yearNo()+'-'+(transferData()?.windows.length??0)
  if(cache?.key===key&&cache.owner===g)return cache.list
  const list=[]
  for(const c of compIds)for(let t=0;t<teams[c].length;t++)for(let k=0;k<24;k++){
   const p=playerInfo(c,t,k)
   if(p.nation===9&&p.id!==0)list.push({id:p.id,name:p.name,pos:p.pos,o:p.o,age:p.age,club:teams[c][t]})
  }
  list.sort((a,b)=>b.o-a.o||a.id-b.id)
  cache={key,owner:g,list}
  return list
 }
 const caps=()=>(g.nt?.seasons||[]).flatMap(y=>y.games).filter(m=>m.rating!=null)
 const goals=()=>caps().reduce((n,m)=>n+(g.pos===0?m.hits:m.gl||0),0)
 // Điểm tuyển của bạn: OVR, phong độ CLB, kinh nghiệm quốc tế, theo tiêu chí HLV.
 function score(){
  const n=caps().length,[,,way]=coach()
  const w=way==='Phong độ'?6:way==='Kinh nghiệm'?3:4
  return ovr()+(formLevel()-7)*w+Math.min(n,40)/(way==='Kinh nghiệm'?4:8)+(way==='Trẻ hóa'?Math.max(0,24-g.age)*.6:0)+(g.nt?.cap?1.5:0)
 }
 const rivalScore=p=>p.o+(coach()[2]==='Trẻ hóa'?Math.max(0,24-p.age)*.6:0)
 const slots=()=>formation(style()).slice(0,11).filter(p=>p===g.pos).length
 function depth(){
  const rivals=pool().filter(p=>p.pos===g.pos).slice(0,4),me=score()
  const rank=1+rivals.filter(p=>rivalScore(p)>me).length
  return {rivals,me,rank,slots:slots(),starter:rank<=slots()}
 }
 // Đá chính ở trận tuyển khi đủ thể lực và đứng trong nhóm đá chính ở vị trí của bạn.
 const starter=()=>g.e>=50&&depth().starter
 // Đồng đội trên sân: người giỏi nhất cho từng vị trí trong sơ đồ (bỏ ô của bạn).
 function eleven(xi,mine){
  const used=new Set(),list=pool()
  return xi.flatMap((pos,k)=>{
   if(k===mine)return []
   const p=list.find(x=>x.pos===pos&&!used.has(x.id))||list.find(x=>!used.has(x.id))
   if(!p)return [['Cầu thủ số '+(k+1),pos]]
   used.add(p.id)
   return [[p.name,pos]]
  })
 }
 function captainCheck(){
  const n=caps().length
  if(g.nt.cap||n<20||g.age<25||mean(g.attr[5])<68||!depth().starter)return
  g.nt.cap=g.day
  article('Đội tuyển',g.name+' nhận băng đội trưởng Việt Nam','HLV '+coach()[0]+' trao băng thủ quân sau '+n+' trận khoác áo đội tuyển.')
  lifeEvent('Đội trưởng đội tuyển Việt Nam');note('Băng đội trưởng ĐT Việt Nam')
 }
 // Gọi sau mỗi trận tuyển đã ra sân.
 function after(){
  if(!g.nt)return
  g.nt.ms??=[]
  const n=caps().length,gl=goals(),ms=g.nt.ms
  for(const c of capMarks)if(n>=c&&!ms.includes('c'+c)){
   ms.push('c'+c)
   article('Đội tuyển',c===1?g.name+' ra mắt đội tuyển Việt Nam':g.name+' cán mốc '+c+' trận cho đội tuyển',c===1?'Trận đầu tiên trong màu áo đỏ.':'Cột mốc mới trong sự nghiệp quốc tế.')
  }
  for(const c of goalMarks)if(gl>=c&&!ms.includes('g'+c)){
   ms.push('g'+c)
   article('Đội tuyển',c===1?'Bàn thắng đầu tiên của '+g.name+' cho đội tuyển':g.name+' cán mốc '+c+' bàn cho đội tuyển','Kỷ lục ghi bàn của đội tuyển đang là '+record.goals+' bàn.')
  }
  for(const [k,v] of [['rc',n>record.caps],['rg',gl>record.goals]])if(v&&!ms.includes(k)){
   ms.push(k)
   article('Kỷ lục',g.name+' phá kỷ lục '+(k==='rc'?'ra sân':'ghi bàn')+' của đội tuyển',(k==='rc'?n+' trận':gl+' bàn')+' cho Việt Nam.')
   lifeEvent('Phá kỷ lục '+(k==='rc'?'ra sân':'ghi bàn')+' đội tuyển')
  }
  captainCheck()
 }
 function card(){
  const [name,st,way]=coach(),d=depth(),n=caps().length,gl=goals()
  const next=capMarks.find(c=>c>n)
  return '<div class=box><b>HLV '+esc(name)+' • '+tactics[st]+'</b><p>Tiêu chí chọn người: '+way+'. '+(g.nt?.cap?'Bạn là đội trưởng.':'Băng đội trưởng: từ 20 trận, 25 tuổi, tâm lý tốt và đá chính.')+'</p>'+
   '<small>'+codes[g.pos]+' • '+(d.starter?'Đá chính':'Dự bị')+' • Xếp '+d.rank+' / '+(d.rivals.length+1)+' ở vị trí, '+d.slots+' suất đá chính</small></div>'+
   '<p class=tag>CẠNH TRANH VỊ TRÍ</p>'+[{name:g.name,club:homeClub(),o:Math.round(d.me),me:true},...d.rivals.map(p=>({...p,o:Math.round(rivalScore(p))}))].sort((a,b)=>b.o-a.o).map((p,i)=>'<div class="log row'+(p.me?' me92':'')+'"><span>'+(i+1)+'. '+esc(p.name)+' <small>'+esc(p.club)+'</small></span><b>'+p.o+'</b></div>').join('')+
   '<p class=tag>CỘT MỐC</p><div class="log row"><span>Ra sân</span><b>'+n+(next?' / '+next:'')+'</b></div>'+(g.pos<2?'<div class="log row"><span>Bàn thắng</span><b>'+gl+' / kỷ lục '+record.goals+'</b></div>':'')+'<div class="log row"><span>Kỷ lục ra sân</span><b>'+record.caps+'</b></div>'+
   '<details><summary>Danh sách triệu tập gần nhất</summary>'+[3,2,1,0].map(pos=>'<p class=tag>'+positions[pos]+'</p>'+pool().filter(p=>p.pos===pos).slice(0,[3,8,8,4][pos]).map(p=>'<div class="log row"><span>'+esc(p.name)+' <small>'+esc(p.club)+' • '+p.age+' tuổi</small></span><b>'+p.o+'</b></div>').join('')).join('')+'</details>'
 }
 function validate(p){
  const nt=p.nt
  if(!nt)return
  if(nt.cap!==undefined&&(!Number.isInteger(nt.cap)||nt.cap<0||nt.cap>p.day))throw Error()
  if(nt.ms!==undefined&&(!Array.isArray(nt.ms)||nt.ms.length>14||!nt.ms.every(k=>/^(c(1|10|25|50|75|100)|g(1|10|25|50)|rc|rg)$/.test(k))||new Set(nt.ms).size!==nt.ms.length))throw Error()
 }
 return {coach,style,pool,score,depth,starter,eleven,after,card,validate,caps,record}
})()
