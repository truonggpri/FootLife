// V0.10.0 • Kinh nghiệm từ trận đấu.
// Mỗi pha bạn xử lý cho kinh nghiệm (XP) đúng loại kỹ năng. Kinh nghiệm nuôi thẳng các chỉ số con liên quan,
// theo tuổi và tiềm năng. Chân không thuận và kỹ thuật chỉ lên sao khi bạn dám dùng chúng trong trận.
// g.xp = {t:[XP tích lũy theo loại], w: tiến độ chân không thuận, k: tiến độ kỹ thuật}
// V0.10.1 • Đặc điểm riêng: g.tr = {c:[bộ đếm], h:[[id, ngày mở khóa]]}. Báo cáo có tu = các đặc điểm mở trong trận.
// Báo cáo trận có thêm xp (XP theo loại, đã nhân hệ số trận), xm (hệ số trận ×100) và xl (1 chân yếu lên sao, 2 kỹ thuật lên sao).
const growth100=(()=>{
 const types=['finish','pass','dribble','duel','save']
 const names=['Dứt điểm','Chuyền bóng','Rê bóng','Tranh chấp','Cứu thua']
 // Chỉ số con được từng loại kinh nghiệm nuôi: [nhóm, chỉ số] trong g.attr.
 const feeds=[[[0,0],[0,1],[0,6]],[[1,0],[1,1],[1,3]],[[1,4],[1,5],[4,6]],[[2,3],[2,6],[2,1]],[[3,0],[3,1],[3,5]]]
 // XP mỗi pha theo lựa chọn: dễ, liều, an toàn, đặc biệt. Pha hỏng vẫn cho một ít.
 const won=[4,8,2,10],tried=[1,3,0,4]
 const need=level=>30*level
 // V0.10.1: [tên, tên tiếng Anh, bộ đếm, mốc, mô tả bộ đếm, tác dụng]. Bộ đếm: 0 bàn, 1 kiến tạo, 2 tranh chấp thắng,
 // 3 cứu thua, 4 bàn hoặc kiến tạo từ phút 80, 5 pha đặc biệt thành công.
 const traits=[
  ['Sát thủ vòng cấm','Box Predator',0,15,'bàn thắng','+4% khi dứt điểm'],
  ['Nhạc trưởng','The Maestro',1,10,'kiến tạo','+4% khi chuyền bóng'],
  ['Máy quét','Ball Winner',2,40,'pha tranh chấp thắng','+4% khi tranh chấp'],
  ['Người gác đền','The Wall',3,40,'pha cứu thua','+4% khi cứu thua'],
  ['Người hùng phút cuối','Mr. Clutch',4,3,'bàn hoặc kiến tạo từ phút 80','+5% mọi pha từ phút 80'],
  ['Ảo thuật gia','The Magician',5,12,'pha đặc biệt thành công','+6% pha đặc biệt']]
 const kindOf=['finish','pass','duel','save']
 const marks=()=>g.tr??={c:[0,0,0,0,0,0],h:[]}
 const has=i=>!!g.tr?.h.some(x=>x[0]===i)
 const label=(i,lang='vi')=>traits[i][lang==='en'?1:0]
 // Đặc điểm đang có tác dụng ở pha này. Trả về id hoặc -1.
 function active(kind,minute,special){
  if(!g.tr)return -1
  if(special&&has(5))return 5
  if(minute>=80&&has(4))return 4
  const i=kindOf.indexOf(kind)
  return i>=0&&has(i)?i:-1
 }
 // Cộng tỉ lệ thành công. Gọi trong options() của trận V0.9.
 function bend(o,minute){
  const id=active(o.kind,minute,!!o.special)
  if(id<0)return -1
  const cap=x=>Math.max(5,Math.min(97,x))
  if(id===5)o.rates[3]=cap(o.rates[3]+6)
  else for(let k=0;k<3;k++)o.rates[k]=cap(o.rates[k]+(id===4?5:4))
  return id
 }
 function count(a){
  const s=a.track,c=[0,0,0,0,0,0]
  for(const [m,team,who,help] of s.goals??[]){
   if(team)continue
   if(who===g.name)c[0]++
   else if(help===g.name)c[1]++
   if((who===g.name||help===g.name)&&m>=80)c[4]++
  }
  for(const p of s.plays){
   if(!p.ok||p.k==null)continue
   if(p.type==='duel')c[2]++
   if(p.type==='save')c[3]++
   if(p.k===3)c[5]++
  }
  return c
 }
 function unlock(a,r){
  const t=marks(),c=count(a),fresh=[]
  c.forEach((n,i)=>{t.c[i]+=n})
  traits.forEach(([vi,en,j,goal],i)=>{
   if(has(i)||t.c[j]<goal)return
   t.h.push([i,g.day]);fresh.push(i)
   note('Đặc điểm mới: '+vi)
   if(opinion.state())opinion.publish('trait',opinion.vars({trait:vi,traitEn:en,n:String(goal),what:traits[i][4]}))
  })
  if(fresh.length)r.tu=fresh
  return fresh
 }
 const state=()=>g.xp??={t:[0,0,0,0,0],w:0,k:0}
 const rate=()=>g.age<=21?1:g.age<=27?.74:g.age<=31?.42:.17
 // Hệ số trận: giải 1, cúp 1,15, Champions League 1,4, đội tuyển 1,5. Derby nhân thêm 1,25.
 // kind: 0 giải, 1 cúp, 2 Champions League, 3 đội tuyển.
 const scale=(kind,derby)=>+([1,1.15,1.4,1.5][kind]*(derby?1.25:1)).toFixed(2)
 function gain(p){
  if(p.k==null)return 0
  return p.ok?won[p.k]:tried[p.k]
 }
 function learn(a,kind=0){
  const r=a.track&&g.reports78?.[0]
  if(!r||r.day!==g.day||r.xp)return null
  const x=state(),m=scale(kind,a.track.derby),sum=[0,0,0,0,0]
  let w=0,k=0
  for(const p of a.track.plays){
   const i=types.indexOf(p.type),n=gain(p)
   if(i<0||!n)continue
   sum[i]+=n*m
   if(p.k===3){if(p.type==='finish')w+=n*m;else k+=n*m}
   else if(p.k===1&&p.ok&&p.type==='dribble')k+=3*m
  }
  const pace=rate()
  sum.forEach((n,i)=>{
   if(!n)return
   x.t[i]=+(x.t[i]+n).toFixed(1)
   for(const [j,f] of feeds[i]){
    const v=g.attr[j][f]
    g.attr[j][f]=limit(v+Math.max(0,Math.min(g.pot-v,n*.015*pace*(v>=85?.5:1))))
   }
  })
  let xl=0
  x.w=+(x.w+w).toFixed(1);x.k=+(x.k+k).toFixed(1)
  if(g.weak<5&&x.w>=need(g.weak)){x.w=+(x.w-need(g.weak)).toFixed(1);g.weak++;xl|=1;note('Chân không thuận lên '+g.weak+'★ nhờ kinh nghiệm thi đấu')}
  if(g.trick<5&&x.k>=need(g.trick)){x.k=+(x.k-need(g.trick)).toFixed(1);g.trick++;xl|=2;note('Kỹ thuật lên '+g.trick+'★ nhờ kinh nghiệm thi đấu')}
  if(g.weak>=5)x.w=0
  if(g.trick>=5)x.k=0
  sync()
  unlock(a,r)
  dev102.learn(2)
  r.xp=sum.map(n=>Math.round(n));r.xm=Math.round(m*100);r.xl=xl
  return r.xp
 }
 function bar(label,v,max){
  return `<div class=xp100><div class=row><span>${label}</span><b>${max?Math.floor(v)+'/'+max:'Tối đa'}</b></div><i style="width:${max?Math.min(100,Math.round(100*v/max)):100}%"></i></div>`
 }
 // Đặc điểm riêng trong thẻ cầu thủ: đã có và tiến độ.
 function badges(){
  const t=g.tr
  return '<p class=tag>ĐẶC ĐIỂM RIÊNG</p>'+traits.map(([vi,,j,goal,what,fx],i)=>has(i)
   ?`<div class="log tr101 on"><b>✦ ${vi}</b><br><small>${fx}</small></div>`
   :`<div class="log tr101"><div class=row><span>${vi}</span><b>${Math.min(goal,t?.c[j]??0)}/${goal}</b></div><small>${goal} ${what} · ${fx}</small></div>`).join('')
 }
 // Phần kinh nghiệm trong thẻ cầu thủ.
 function card(){
  const x=g.xp
  return badges()+`<p class=tag>KINH NGHIỆM THI ĐẤU</p>${x?names.map((n,i)=>x.t[i]?`<div class="row log">${n}<b>${Math.round(x.t[i])} XP</b></div>`:'').join(''):''}
  ${bar('Chân không thuận '+g.weak+'★ → '+Math.min(5,g.weak+1)+'★',x?.w??0,g.weak<5?need(g.weak):0)}
  ${bar('Kỹ thuật '+g.trick+'★ → '+Math.min(5,g.trick+1)+'★',x?.k??0,g.trick<5?need(g.trick):0)}
  <small>Mỗi pha trong trận cho kinh nghiệm đúng loại kỹ năng. Pha liều hoặc đặc biệt thành công cho nhiều nhất. Cúp, đội tuyển và derby cho thêm. Chân không thuận lên sao khi bạn dứt điểm bằng chân đó, kỹ thuật lên sao khi bạn dùng động tác kỹ thuật.</small>`
 }
 // Phần kinh nghiệm trong báo cáo trận.
 function report(r){
  if(!r.xp)return ''
  const rows=r.xp.map((n,i)=>n?`<div class="row log">${names[i]}<b class=mint>+${n} XP</b></div>`:'').join('')
  return `<p class=tag>KINH NGHIỆM${r.xm!==100?' · TRẬN LỚN ×'+(r.xm/100).toLocaleString('vi-VN'):''}</p>${rows||'<small>Trận này bạn chưa có pha đáng kể.</small>'}
  ${(r.tu??[]).map(i=>'<p class=mint>✦ Đặc điểm mới · '+traits[i][0]+'</p>').join('')}${r.xl&1?'<p class=mint>Chân không thuận lên sao!</p>':''}${r.xl&2?'<p class=mint>Kỹ thuật lên sao!</p>':''}`
 }
 function validate(p){
  const n=v=>Number.isFinite(v)&&v>=0&&v<=1e6
  if(p.xp!==undefined&&(!p.xp||typeof p.xp!=='object'||!Array.isArray(p.xp.t)||p.xp.t.length!==5||!p.xp.t.every(n)||!n(p.xp.w)||!n(p.xp.k)))throw Error()
  const t=p.tr
  if(t!==undefined&&(!t||typeof t!=='object'||!Array.isArray(t.c)||t.c.length!==6||!t.c.every(v=>Number.isInteger(v)&&v>=0&&v<=1e6)||!Array.isArray(t.h)||t.h.length>traits.length
   ||!t.h.every(x=>Array.isArray(x)&&x.length===2&&Number.isInteger(x[0])&&traits[x[0]]&&Number.isInteger(x[1])&&x[1]>=0&&x[1]<=p.day)||new Set(t.h.map(x=>x[0])).size!==t.h.length))throw Error()
  for(const r of p.reports78??[]){
   if(r.xp===undefined)continue
   if(r.tu!==undefined&&(!Array.isArray(r.tu)||!r.tu.length||!r.tu.every(i=>Number.isInteger(i)&&traits[i])))throw Error()
   if(!Array.isArray(r.xp)||r.xp.length!==5||!r.xp.every(n)||!Number.isInteger(r.xm)||r.xm<100||r.xm>200||![0,1,2,3].includes(r.xl))throw Error()
  }
 }
 // Dòng nhắc trên màn hình chọn pha.
 const hint=o=>o.trait>=0?'<small class=tr101>✦ '+traits[o.trait][0]+' · '+traits[o.trait][5]+'</small>':''
 return {learn,card,report,validate,scale,need,names,traits,has,label,bend,hint,count}
})()
