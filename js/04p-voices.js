// V0.19.9 • Báo chí và mạng xã hội đa dạng lời hơn. Chữ nằm trong voice199text (04o-voices-text.js).
// - Nối thêm câu vào các kho có sẵn (press81, feed82text) khi nạp tệp. Kho gốc giữ nguyên thứ tự.
// - Thêm 6 tòa soạn chuyên mục (hậu trường, chuyển nhượng, bình luận gai góc) và 9 tài khoản mạng xã hội vào CUỐI danh sách.
// - Bài báo chọn giữa mẫu gốc và mẫu mới, tránh tiêu đề đã dùng trong 40 bài gần nhất, ghép thêm câu mở bài và câu số liệu thật.
// - Bình luận tránh câu đã xuất hiện ở các bài gần đây (opinion.comments gọi recent()).
// - Sau mỗi sự kiện lên báo, có thể có một bài của tài khoản mới (thống kê, nguồn tin, anti-fan, trang quê nhà, KOL). Tối đa một bài mỗi ngày.
// Không thêm trường lưu mới ngoài cờ v199 trên bài đăng. g.opinion.press được nối thêm cho tòa soạn mới (opinion.sync).
const voice199=(()=>{
 const T=voice199text,OUTLET0=press81.outlets.length,ACCOUNT0=feed82text.accounts.length
 press81.outlets.push(...T.outlets.map(o=>o.slice(0,3)))
 feed82text.accounts.push(...T.accounts)
 function merge(dst,src){
  for(const k of Object.keys(src)){
   if(Array.isArray(src[k])){const have=dst[k]||[];dst[k]=have.concat(src[k].filter(s=>!have.includes(s)))}
   else merge(dst[k]??={},src[k])
  }
 }
 merge(feed82text.memes,T.extra.memes)
 merge(press81.comments,T.extra.press)
 merge(feed82text.comments,T.extra.social)
 merge(press81.names,T.extra.names)

 const beat=i=>T.outlets[i-OUTLET0]?.[3]||''
 const context={star:'good',streak:'good',nationHero:'good',trophy:'good',trait:'good',rank:'good',loyal:'good',approach:'transfer',poor:'bad',slump:'bad',bench:'bad',nationFlop:'bad',scandal:'drama',move:'move',transfer:'transfer'}
 const positive=new Set(['star','streak','nationHero','trophy','trait','rank','loyal','move'])
 const negative=new Set(['poor','slump','bench','nationFlop','scandal'])
 const letters=s=>String(s).replace(/[^\p{L}\p{N}]/gu,'')
 // Biến rỗng coi như chưa có: câu cần biến đó sẽ bị bỏ.
 const fill=(s,v)=>s.replace(/\{(\w+)\}/g,(m,k)=>v[k]==null||v[k]===''?m:v[k])
 const ok=s=>!/\{\w+\}/.test(s)
 const lines=(list,v)=>(list||[]).map(s=>fill(s,v)).filter(ok)
 const rand=list=>list[Math.floor(Math.random()*list.length)]
 const units=['bàn thắng','kiến tạo','pha cản phá','pha cứu thua'],unitsEn=['goals','assists','tackles','saves']
 const ordinal=n=>n+(n%100>=11&&n%100<=13?'th':['th','st','nd','rd'][n%10]||'th')
 function money(n,en){
  if(!(n>0))return ''
  const m=n/1e6,t=m>=10?Math.round(m):Math.round(m*10)/10
  if(m<1)return en?'£'+Math.round(n/1e3)+'k':'£'+Math.round(n/1e3)+' nghìn'
  return en?'£'+t+'m':'£'+String(t).replace('.',',')+' triệu'
 }
 // Số liệu thật của mùa đang đá. Thiếu dữ liệu thì để trống.
 function ctx(){
  const out={age:g.age,fans:M()?feed82.compact(M().fans||0):''}
  try{
   const games=matches71().filter(m=>typeof m.rating==='number')
   if(games.length){
    const tot=games.reduce((n,m)=>n+(m.hits||0),0),last=games.slice(-5)
    out.apps=games.length;out.avg=(last.reduce((n,m)=>n+m.rating,0)/last.length).toFixed(1)
    if(tot>0)Object.assign(out,{tot,unit:units[g.pos],unitEn:unitsEn[g.pos]})
   }
   if(pro()&&L().rounds.length){
    const t=table(),i=t.findIndex(r=>r.id===L().team)
    if(i>=0)Object.assign(out,{pos:i+1,posEn:ordinal(i+1),pts:t[i].pts})
   }
   if(pro()){out.coach=manager(cupId()).name;const v=value();out.value=money(v,false);out.valueEn=money(v,true)}
  }catch{}
  return out
 }
 // Câu bình luận đã xuất hiện ở các bài gần đây.
 function recent(){
  const out=new Set(),m=M()
  if(!m)return out
  for(const p of [...m.news.slice(0,30),...m.feed.slice(0,30)])for(const c of p.comments||[])out.add(c.msg)
  return out
 }
 // Có thể nhường bài cho tòa soạn chuyên mục cùng ngôn ngữ. Báo tiếng Anh chỉ đổi khi bạn chơi ở nước ngoài.
 function outlet(event,lang,i){
  if(lang==='en'&&!opinion.abroad())return i
  const last=opinion.state()?.last?.[lang]
  const options=T.outlets.map((o,k)=>[o,OUTLET0+k]).filter(([o,k])=>o[1]===lang&&T.beats[o[3]].includes(event)&&!(last&&last[0]===event&&last[1]===k))
  return options.length&&Math.random()<.35?rand(options)[1]:i
 }
 // [tiêu đề, nội dung] cho tòa soạn i. Nội dung có thể thêm câu mở bài và câu số liệu.
 function article(event,lang,i,v){
  const [,,voice]=press81.outlets[i],b=beat(i),base=press81.articles[event][lang][voice],extra=T.articles[event]?.[lang]||{}
  const vv={...ctx(),...v}
  // Vị trí gần nhất của mỗi tiêu đề trong 40 bài gần đây (0 là bài mới nhất).
  const age=new Map();(M()?.news||[]).slice(0,40).forEach((n,k)=>age.has(n.headline)||age.set(n.headline,k))
  const make=pool=>pool.map(([h,x])=>[fill(h,vv),fill(x,vv)]).filter(([h,x])=>ok(h)&&ok(x))
  // Tòa soạn chuyên mục dùng mẫu riêng. Hết mẫu chưa dùng thì viết theo giọng gốc.
  const own=make(b?extra[b]||[]:[base,...(extra[voice]||[])]),common=b?make([base,...(extra[voice]||[])]):own
  const fresh=[own,common].map(list=>list.filter(([h])=>!age.has(h))).find(list=>list.length)
  // Mọi mẫu đều đã dùng: lấy mẫu đã lâu chưa xuất hiện nhất.
  const any=own.length?own:common,oldest=Math.max(...any.map(([h])=>age.get(h)))
  let [head,body]=fresh?rand(fresh):any.length?rand(any.filter(([h])=>age.get(h)===oldest)):[opinion.fill(base[0],v),opinion.fill(base[1],v)]
  const lead=lines(T.leads[lang][b||voice],vv)
  if(lead.length&&Math.random()<.4)body=rand(lead)+' '+body
  // Câu số liệu tiếng Anh chỉ khi đá ở nước ngoài, để tên HLV và CLB đúng ngôn ngữ của bài.
  if(lang==='vi'||opinion.abroad()){
   const said=(M()?.news||[]).slice(0,10).map(n=>n.body).join(' ')
   const facts=lines([...(T.facts[lang][context[event]]||[]),...T.facts[lang].any],vv).filter(s=>!body.includes(s)&&!said.includes(s))
   if(facts.length&&Math.random()<.5)body+=' '+rand(facts)
  }
  return [head,body]
 }
 // Bài của tài khoản mới sau sự kiện lên báo.
 const who={star:['stats','home','kol'],poor:['rivalfan','stats'],streak:['stats'],slump:['rivalfan','stats'],scandal:['kol','rivalfan'],transfer:['insider'],approach:['insider'],loyal:['insider'],move:['insider','home','kol'],bench:['insider','rivalfan'],nationHero:['home','stats'],nationFlop:['rivalfan'],trophy:['home','stats','kol'],rank:['home']}
 function account(kind,lang){
  const i=T.accounts.findIndex(a=>a[2]===kind&&(a[1]===lang||a[1]==='club'))
  return i<0?-1:ACCOUNT0+i
 }
 function names(){return {club:homeClub(),clubTag:letters(homeClub()),city:g.city}}
 // Bỏ chữ số để nhận ra cùng một mẫu câu dù điểm số khác nhau.
 const shape=s=>String(s).replace(/[\d.,]+/g,'#')
 function post(event,v,chance=.6){
  const m=M()
  if(!m||g.retired||!who[event]||m.feed.some(p=>p.v199&&p.day===g.day)||Math.random()>=chance)return null
  const vv={...ctx(),...v},abroad=opinion.abroad(),used=new Set(m.feed.slice(0,30).map(p=>shape(p.text)))
  const options=who[event].map(kind=>{
   const lang=kind==='home'?'vi':abroad?'en':'vi',acct=account(kind,lang),all=acct<0?[]:lines(T.posts[kind]?.[lang]?.[event],vv)
   return {kind,lang,acct,texts:all.filter(s=>!used.has(shape(s)))}
  }).filter(o=>o.texts.length)
  if(!options.length)return null
  const o=rand(options),tone=o.kind==='rivalfan'?-1:positive.has(event)?1:negative.has(event)?-1:0
  social(opinion.fill(feed82text.accounts[o.acct][0],names()),rand(o.texts),tone,'',false)
  const p=m.feed[0],reach=o.kind==='home'||o.kind==='stats'?1.5:2.5
  p.likes=Math.round(p.likes*reach)
  Object.assign(p,{acct:o.acct,verified:true,v199:o.kind,views:Math.round(p.likes*(8+Math.random()*6)),shares:Math.round(p.likes*(.03+Math.random()*.05))})
  p.comments=opinion.comments(event,'all',v,3)
  return p
 }
 // Bình luận của tài khoản mới dưới bài của bạn. topic: training, thanks, challenge, ad.
 const commenters={training:['stats','home'],thanks:['home'],challenge:['rivalfan','kol'],ad:['kol','rivalfan']}
 function notable(topic,v){
  if(Math.random()>=.45)return null
  const abroad=opinion.abroad(),vv={...ctx(),...v}
  const options=(commenters[topic]||[]).map(kind=>{
   const lang=kind==='home'?'vi':abroad?'en':'vi',acct=account(kind,lang),msg=T.notable[kind]?.[lang]?.[topic]
   return msg&&acct>=0&&ok(fill(msg,vv))?{kind,lang,acct,msg:fill(msg,vv)}:null
  }).filter(Boolean)
  if(!options.length)return null
  const o=rand(options)
  return {name:opinion.fill(feed82text.accounts[o.acct][0],names()),msg:o.msg,neg:o.kind==='rivalfan',lang:o.lang,verified:true,kind:o.kind,acct:o.acct}
 }
 // Bình luận đúng chủ đề cho chuyện ngoài sân cỏ. targets: bài mạng xã hội và bài báo vừa đăng.
 // Bài mạng xã hội được đánh dấu t184 để talk184 không thay bằng câu chung. lead giữ nguyên bình luận đầu của bài đầu tiên.
 function offPitch(key,targets,negShare,who='',lead=null){talk(T.offPitch[key],targets,negShare,{who},lead)}
 // Viết 4 bình luận từ kho [ủng hộ, chỉ trích] cho từng bài trong targets.
 function talk(bank,targets,negShare,extra={},lead=null){
  if(!bank)return
  const v={p:g.name,no:g.no,club:homeClub(),city:g.city,...extra},seen=recent(),names=talk184.names.vi,shared=new Set()
  const share=Math.min(.8,Math.max(.1,negShare-opinion.pulse()/400))
  targets.forEach((t,k)=>{
   if(!t)return
   const out=k===0&&lead?[lead]:[],used=new Set(out.map(c=>c.msg)),taken=new Set(out.map(c=>c.name))
   while(out.length<4){
    // Ưu tiên câu chưa có ở các bài gần đây và chưa dùng cho bài kia của cùng sự kiện.
    const neg=Math.random()<share,all=lines(bank[neg?1:0],v).filter(s=>!used.has(s)),fresh=all.filter(s=>!seen.has(s)&&!shared.has(s)),list=fresh.length?fresh:all
    if(!list.length)break
    const msg=rand(list),free=names.filter(n=>!taken.has(n)),name=rand(free.length?free:names)
    used.add(msg);taken.add(name);shared.add(msg)
    out.push({name,msg,neg,lang:'vi',seg:neg?rand([2,4]):0})
   }
   t.comments=out
  })
  if(targets[0])targets[0].t184=1
 }
 // Bài khoe đồ: kho theo loại đồ, cộng thêm kho bối cảnh khi vừa thua hoặc vừa chơi hay. Bối cảnh: 'bad', 'good' hoặc ''.
 function showOff(i,targets,mood,lead){
  const kind=i<5?'home':i<10?'car':i<20?'style':'biz',base=T.showOff[kind],extra=T.showOff[mood]
  // Vừa thua: chủ yếu bàn chuyện thời điểm đăng bài. Vừa chơi hay: khen phần thưởng xứng đáng.
  const bank=mood==='bad'?[[...extra[0],...base[0].slice(0,2)],[...extra[1],...base[1]]]:mood==='good'?[[...extra[0],...base[0]],[...extra[1],...base[1]]]:base
  talk(bank,targets,mood==='bad'?.65:mood==='good'?.12:.25,{item:goods[i][0]},lead)
 }
 function couple(targets,who,lead){talk(T.couple,targets,.25,{who},lead)}
 function gala(i,targets){talk(T.gala[i],targets,i===2?.45:.15)}
 return {ctx,recent,outlet,article,post,notable,offPitch,showOff,couple,gala,kindName:k=>T.kinds[k],beat,money}
})()
