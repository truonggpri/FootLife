// V0.19.8 • Thống kê CLB tách theo kỳ đông. Phí thực trả lấy từ sổ chuyển nhượng.
const career198=(()=>{
 const state=()=>g.career198??={seasons:[],prices:{}}
 const key=(year,winter)=>year*2+Number(winter)
 function capture(year,winter,price){
  state().prices[key(year,winter)]=price
 }
 function transfers(data=transferData()){
  const list=[]
  for(const window of data?.windows||[]){
   const m=window.moves.find(m=>m[0]===0)
   if(m)list.push({y:window.year,winter:false,from:m[2],to:m[3],fee:m[4],kind:m[5]})
  }
  // Sổ kỳ đông đánh số theo kỳ hè kế tiếp.
  for(const [year,from,to,fee,kind] of data?.winter||[])
   list.push({y:year-1,winter:true,from,to,fee,kind:kind||'winter'})
  return list.sort((a,b)=>key(a.y,a.winter)-key(b.y,b.winter))
 }
 function stint(id,rounds,cups,titles){
  const row={id,apps:0,goals:0,assists:0,titles}
  for(const m of [...rounds,...cups]){
   if(m.missed||m.rating==null)continue
   row.apps++
   row.goals+=g.pos===0?m.hits||0:m.gl||0
   row.assists+=g.pos===1?m.hits||0:m.ast||0
  }
  return row
 }
 function current(){
  const l=L(),w=l.wi,cups=g.cups?.season===l.opening?g.cups:null,log=cups?.log||[]
  // Với bản lưu cũ, quy tắc cup-tied xác định các cúp đã đá cho đội trước.
  const split=w?(w.cupCount198??log.filter(m=>w.cups.includes(m.c)&&m.day<=w.day).length):0
  const titles=log.filter(m=>m.title).map(m=>m.c).concat(cups?.absentTitles||[])
  const count=id=>titles.filter(c=>cups.all[c].champ===id).length
  const rows=[]
  if(w){
   const old=w.c*100+w.t
   rows.push(stint(old,w.rounds,log.slice(0,split),count(old)))
  }
  rows.push(stint(cupId(),l.rounds,log.slice(split),count(cupId())+Number(leagueDone()&&rank()===1)))
  return {y:yearNo(),rows}
 }
 function archive(){
  if(!pro()||state().seasons.at(-1)?.y===yearNo())return
  state().seasons.push(current())
 }
 // Trước V0.19.8, giải thưởng chỉ giữ tổng mùa. Không gán tổng đó cho đội cuối.
 function legacy(s,moves){
  const y=s.year,old=moves.find(m=>m.winter&&m.y===y)
  const past=W().past.find(a=>a.year===y),{apps,goals,assists,team}=s.me
  const row=id=>({id,titles:Number(s.place===1&&id===team)+(past?.won||[]).filter(c=>past.cups?.[c]===id).length})
  if(old)return {y,rows:[row(old.from),row(old.to)],combined:{apps,goals,assists}}
  return {y,rows:[{...row(team),apps,goals,assists}]}
 }
 const fields=['apps','goals','assists','titles','fee']
 const empty=()=>({apps:0,goals:0,assists:0,titles:0,fee:0})
 function add(to,row){
  for(const k of fields)to[k]+=row[k]||0
 }
 function data(){
  const moves=transfers(),byYear=new Map(),clubs=new Map(),total=empty()
  for(const m of moves)m.price=g.career198?.prices[key(m.y,m.winter)]
  for(const s of g.honours||[])if(s.me)byYear.set(s.year,legacy(s,moves))
  for(const s of g.career198?.seasons||[])byYear.set(s.y,s)
  if(pro()&&!g.retired)byYear.set(yearNo(),current())
  const seasons=[...byYear.values()].sort((a,b)=>a.y-b.y)
  for(const s of seasons){
   if(s.combined)add(total,s.combined)
   for(const row of s.rows){
    if(!clubs.has(row.id))clubs.set(row.id,{id:row.id,...empty(),years:0})
    const club=clubs.get(row.id)
    club.years++
    if(s.combined)club.missing=(club.missing||0)+1
    add(club,row);add(total,row)
   }
  }
  for(const m of moves){
   total.fee+=m.fee
   const club=clubs.get(m.to)
   if(club)club.fee+=m.fee
  }
  return {seasons,clubs:[...clubs.values()],total,moves}
 }
 const kind=m=>({winter:'Chuyển nhượng',wloan:'Cho mượn',recall:'Gọi về'})[m.kind]||dealKinds[m.kind]
 const money=m=>m.price==null?'Chưa ghi nhận':pounds(m.price)
 const year=y=>awardYear(y).replaceAll(' ','')
 function amounts(m){
  return `<div class=fees198><span>Phí chuyển nhượng <b>${pounds(m.fee)}</b></span><span>Giá trị thị trường <b>${money(m)}</b></span></div>`
 }
 function table198(d,byClub){
  function cells(r){
   const unknown=r.missing&&r.missing===r.years
   return ['apps','goals','assists','titles'].map(k=>'<td>'+(unknown&&k!=='titles'?'—':r[k]??'—')+'</td>').join('')
  }
  function line(r,sub,move){
   const info=move?amounts(move):byClub?'<small>Tổng phí đến CLB • '+pounds(r.fee)+'</small>':''
   return `<tr class=team198><th scope=row><small>${sub}</small>${cupName(r.id)}</th>${cells(r)}</tr>`+
    (info?`<tr><td colspan=5>${info}</td></tr>`:'')
  }
  const body=byClub?d.clubs.map(r=>line(r,r.years+' mùa'+(r.missing?' • thiếu số liệu':''))).join(''):
   d.seasons.map(s=>s.rows.map((r,i)=>{
    const move=d.moves.find(m=>m.y===s.y&&m.to===r.id&&m.winter===(i===1))
    const label=i===1?'Kỳ đông':move?kind(move):s.rows.length>1?'Đầu mùa':''
    return line(r,year(s.y)+(label?' • '+label:'')+(s.y===yearNo()&&!g.retired&&!leagueDone()&&r.id===cupId()?' • Đang đấu':''),move)
   }).join('')+(s.combined?`<tr><th>Tổng hai CLB</th>${cells({...s.combined,titles:s.rows.reduce((n,r)=>n+r.titles,0)})}</tr>`:'')).join('')
  return `<table><thead><tr><th>${byClub?'CLB':'Mùa / CLB'}</th><th>Trận</th><th>Bàn</th><th>KT</th><th aria-label="Danh hiệu">🏆</th></tr></thead><tbody>${body}</tbody>
   <tfoot><tr><th>Tổng</th>${cells(d.total)}</tr></tfoot></table>`
 }
 function panel(tab){
  const d=data()
  if(!d.seasons.length&&!d.moves.length)return ''
  const tabs=['Từng mùa','Theo CLB','Chuyển nhượng'].map((t,i)=>`<button aria-pressed="${tab===i}" onclick="historyView(${i})">${t}</button>`).join('')
  const deals=d.moves.slice().reverse().map(m=>`<div class=log><small>${year(m.y)} • ${m.winter?'Kỳ đông':'Kỳ hè'} • ${kind(m)}</small><div>${cupName(m.from)} → ${cupName(m.to)}</div>${amounts(m)}</div>`).join('')
  return `<section class=career198><div class=card><b>${d.seasons.length} mùa • ${d.clubs.length} CLB • ${d.total.titles} danh hiệu</b><p>Tổng phí chuyển nhượng và cho mượn</p><strong>${pounds(d.total.fee)}</strong></div>
   <nav>${tabs}</nav>${tab===2?deals||'<p>Chưa có thương vụ nào.</p>':table198(d,tab===1)}
   <small>KT là kiến tạo. Chỉ tính giải quốc nội và cúp CLB. Giá trị thị trường được ghi ngay trước mỗi thương vụ.</small>
   ${d.seasons.some(s=>s.combined)?'<p>Bản lưu cũ chỉ có tổng mùa khi đổi đội giữa mùa. Tổng theo CLB bỏ qua số trận, bàn và kiến tạo chưa thể tách.</p>':''}</section>`
 }
 function validate(p){
  const s=p.career198
  const w=p.league?.wi
  const int=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max
  if(w?.cupCount198!==undefined&&!int(w.cupCount198,p.cups?.log?.length))throw Error()
  if(s===undefined)return
  const y=Math.floor((p.league?.opening||0)/364)
  if(!s||!p.league?.country||!Array.isArray(s.seasons)||s.seasons.length>41||!s.prices||typeof s.prices!=='object'||Array.isArray(s.prices))throw Error()
  const moves=transfers(p.world?.transfers||{}),keys=new Set(moves.map(m=>String(key(m.y,m.winter))))
  for(const [k,v] of Object.entries(s.prices))if(!keys.has(k)||!int(v,1e11)||v===0)throw Error()
  let last=-1
  for(const a of s.seasons){
   if(!a||!int(a.y,p.retired?y:y-1)||a.y<=last||a.combined!==undefined||!Array.isArray(a.rows)||![1,2].includes(a.rows.length))throw Error()
   last=a.y
   const mid=moves.find(m=>m.y===a.y&&m.winter)
   if(mid?(a.rows.length!==2||a.rows[0].id!==mid.from||a.rows[1].id!==mid.to):a.rows.length!==1)throw Error()
   for(const r of a.rows)if(!r||!allClubs.includes(r.id)||!int(r.apps,65)||!int(r.goals,1000)||!int(r.assists,1000)||!int(r.titles,4)||r.fee!==undefined)throw Error()
  }
 }
 return {capture,archive,data,panel,validate}
})()
