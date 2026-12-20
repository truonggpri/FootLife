// V0.20.3 • Fan phản ứng khi cầu thủ chấn thương. Kế hoạch: docs/V0.20.0-injury-fan-reactions-plan.md. Chữ trong hurt203text.
// newInjury() gọi hurt203.post(hồ sơ) sau tin Y tế: đăng đúng một bài mạng xã hội cho mỗi hồ sơ chấn thương (kể cả tái phát).
// - Mức tiếc nuối = vai trò (ngôi sao 2, đá chính 1, xoay tua 0) + phong độ (TB 5 trận gần nhất, cần ít nhất 3 trận: ≥7,5 → +1, <6,5 → −1), giới hạn 0–3.
// - 4 bình luận: 1 câu động viên, đúng số câu tiếc nuối bằng mức tiếc nuối, các chỗ còn lại cho tái phát, fan tuyển, cà khịa, fan đội cũ, trung lập.
// - Ca nặng (gãy chân, đứt dây chằng hoặc từ 28 ngày) và tái phát không có câu hả hê. “Đáng đời” chỉ có 10% khi đá dở, fan nhà bất mãn (≤ −40), ca nhẹ.
// - Tối đa hai câu cà khịa. Chọn câu bằng hạt giống từ ID bài, nên tải lại hay mở bảng tin nhiều lần không đổi nội dung.
// Lưu: hồ sơ chấn thương có thêm fan = ID bài. Bài có hurt203 = {type, source, days, regret} và t184 để talk184 không viết lại.
const hurt203=(()=>{
 const T=hurt203text,HOME=0,FORMER=1,RIVAL=2,NATION=3,NEUTRAL=4,GLOBAL=5
 const rngFrom=seed=>{let x=Math.abs(Math.floor(seed))%2147483646+1;return ()=>(x=x*16807%2147483647)/2147483647}
 const letters=s=>String(s).replace(/[^\p{L}\p{N}]/gu,'')
 const last=s=>String(s).trim().split(/\s+/).slice(-1)[0]
 const fill=(s,v)=>s.replace(/\{(\w+)\}/g,(m,k)=>v[k]??m)
 // Phong độ: tối đa 5 trận gần nhất có điểm. Thiếu mẫu (dưới 3 trận) thì không cộng trừ.
 function form(){
  const list=matches71().filter(m=>typeof m.rating==='number').slice(-5)
  if(list.length<3)return {n:list.length,avg:null,score:0,poor:false}
  const avg=list.reduce((a,m)=>a+m.rating,0)/list.length
  return {n:list.length,avg,score:avg>=7.5?1:avg<6.5?-1:0,poor:avg<6.5}
 }
 function regretOf(){
  const role=g.deal?.role,base=role===0?2:role===1?1:0,f=form()
  return {regret:Math.max(0,Math.min(3,base+f.score)),form:f,role}
 }
 function plan(rec,rng){
  const o=opinion.state(),seg=i=>o?.seg[i]||[0,0],weight=i=>seg(i)[0]>0
  const home=seg(HOME)[1],days=rec.until-rec.day,heavy=rec.type>=2||days>=28,relapse=rec.source==='relapse'
  const {regret,form:f,role}=regretOf()
  const out=[]
  const homeSeg=weight(HOME)||!o?HOME:NEUTRAL
  // 1. Lời động viên.
  const cheer=heavy?'cheerHeavy':relapse?'cheerRelapse':f.poor&&home>=40?'cheerSlump':role===2?'cheerRotation':'cheer'
  out.push([homeSeg,cheer,false])
  // 2. Câu tiếc nuối về khoảng trống trong đội.
  for(let k=0;k<regret;k++)out.push([homeSeg,k===0?'gapPos':'gap',false])
  // 3. Các chỗ còn lại.
  let jabs=0
  const extra=[]
  if(relapse)extra.push([homeSeg,'relapse',true])
  if(rec.source==='camp'&&o&&weight(NATION))extra.push([NATION,'camp',false])
  if(f.poor&&home<0&&!heavy&&!relapse&&jabs<2){
   const gloat=home<=-40&&rec.type<=1&&rng()<.1
   extra.push([homeSeg,gloat?'gloat':'benchJab',true]);jabs++
   if(gloat)extra.push([homeSeg,'defend',false])
  }
  if(o&&weight(RIVAL)&&jabs<2){extra.push([RIVAL,heavy||relapse?'rivalHeavy':'rival',!(heavy||relapse)]);if(!(heavy||relapse))jabs++}
  if(o&&o.former&&weight(FORMER))extra.push([FORMER,'former',false])
  if(o&&weight(NATION)&&rec.source!=='camp')extra.push([NATION,'nation',false])
  for(let k=0;k<4;k++)extra.push([opinion.clubLang()==='en'&&o&&weight(GLOBAL)?GLOBAL:NEUTRAL,heavy?'neutralHeavy':'neutral',false])
  // Câu “Đáng đời” luôn đi kèm lời bênh, nên giữ cả hai khi còn chỗ.
  const need=4-out.length,gi=extra.findIndex(x=>x[1]==='gloat')
  let chosen=extra.slice(0,need)
  if(gi>=0&&gi<need&&!chosen.some(x=>x[1]==='defend'))chosen=[...chosen.slice(0,need-1),extra.find(x=>x[1]==='defend')]
  return {list:out.concat(chosen),regret,form:f,heavy,relapse,days}
 }
 function write(items,rec,rng,v){
  const usedName=new Set(),usedLine=new Set(),pos=g.pos
  return items.map(([seg,kind,neg])=>{
   const lang=opinion.state()?opinion.segLang(seg):'vi',B=T.lines[lang]
   let pool=kind==='gapPos'?B.gapPos[pos]||B.gap:B[kind]
   const fresh=pool.filter(s=>!usedLine.has(s)),list=fresh.length?fresh:B.gap.filter(s=>!usedLine.has(s))
   const line=list.length?list[Math.floor(rng()*list.length)]:pool[0]
   usedLine.add(line)
   const names=(press81.names[lang]||press81.names.vi).filter(n=>!usedName.has(n)),name=names[Math.floor(rng()*names.length)]||'Fan'
   usedName.add(name)
   return {name,msg:fill(line,v),neg,seg,lang,k203:kind}
  })
 }
 function post(rec){
  if(!rec||rec.fan!=null||!g.media||g.retired)return
  const lang=opinion.state()?(rec.source==='camp'?'vi':opinion.clubLang()):'vi'
  const days=rec.until-rec.day
  const v={p:g.name,s:last(g.name),no:g.no,club:homeClub(),days,diag:T.diag[lang][rec.type],where:T.where[lang][rec.source]||''}
  social(rec.source==='camp'?T.nt[lang]:homeClub(),fill(T.post[lang],v),0)
  const p=M().feed[0],rng=rngFrom(p.id*7919+rec.type*31+days)
  const r=plan(rec,rng)
  p.comments=write(r.list,rec,rng,v)
  Object.assign(p,{t184:1,lang,hurt203:{type:rec.type,source:rec.source,days,regret:r.regret},tags:[fill(T.tag[lang],{s:letters(last(g.name))})]})
  rec.fan=p.id
 }
 return {post,plan,form,regretOf,rngFrom}
})()
