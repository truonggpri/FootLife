// V0.8.2 • Mạng xã hội: lượt xem, lan truyền, hashtag xu hướng, tài khoản nổi bật và trả lời bình luận.
// Dựa trên mô hình dư luận V0.8.1: bình luận chọn nhóm khán giả theo quy mô và thái độ, mỗi nhóm viết bằng ngôn ngữ của mình.
// Mọi số ngẫu nhiên được rút khi đăng bài hoặc khi sự kiện được chốt. sync() chỉ làm nguội xu hướng theo ngày.
const feed82=(()=>{
 const T=feed82text,HOME=0,RIVAL=2,NATION=3,NEUTRAL=4
 const topics=['training','thanks','challenge','ad']
 const state=()=>g?.social82
 const letters=s=>String(s).replace(/[^\p{L}\p{N}]/gu,'')
 // Người Việt thường gọi cầu thủ bằng hai chữ cuối của tên, ví dụ Nguyễn Minh Anh → MinhAnh.
 const short=()=>letters(String(g.name).trim().split(/\s+/).slice(-2).join(''))||'So'+g.no
 const vars=(extra={})=>({...opinion.vars(),short:short(),clubTag:letters(homeClub()),...extra})
 const compact=n=>n>=1e6?(n/1e6).toFixed(1).replace('.',',')+' Tr':n>=1e3?(n/1e3).toFixed(1).replace('.',',')+'K':String(n)

 function sync(){
  if(!g?.media)return
  const s=g.social82??={day:g.day,trends:[],viral:0,best:0},elapsed=Math.max(0,g.day-s.day)
  if(elapsed){
   s.trends.forEach(t=>t.heat-=8*elapsed)
   s.trends=s.trends.filter(t=>t.heat>0)
   s.day=g.day
  }
 }
 // Tạo hoặc hâm nóng một hashtag. Bài mẫu dưới hashtag được tạo một lần và lưu lại.
 function trend(event,lang,v,heat=60){
  sync();v=vars(v)
  const s=state(),[vi,en,pos]=T.tags[event],tag=opinion.fill(lang==='en'?en:vi,v)
  const fans=Math.max(50,M().fans),old=s.trends.find(t=>t.tag===tag)
  if(old){old.heat=Math.min(100,old.heat+heat);old.count+=Math.round(fans*.05);return old}
  const t={tag,lang,pos,event,heat:Math.min(100,heat),day:g.day,count:Math.round(fans*(.05+Math.random()*.15))+50,posts:opinion.comments(event,lang,v,3,event==='clapback'?{ctx:'drama'}:{})}
  s.trends.push(t)
  s.trends.sort((a,b)=>b.heat-a.heat)
  s.trends.length=Math.min(6,s.trends.length)
  return t
 }
 // Gọi từ opinion.publish mỗi khi một sự kiện lên báo.
 function event(type,v){
  if(g.retired||!T.tags[type])return
  const vv=vars(v),abroad=opinion.abroad()
  trend(type,'vi',vv)
  if(abroad)trend(type,'en',vv)
  const lang=abroad&&Math.random()<.5?'en':'vi'
  if(T.memes[lang][type]&&Math.random()<.6)meme(type,lang,vv)
 }
 function meme(type,lang,v){
  if(M().feed.some(p=>p.meme152&&p.day===g.day))return
  const acct=lang==='en'?3:2,good=T.tags[type][2]
  social(T.accounts[acct][0],opinion.fill(pick(T.memes[lang][type]),v),good?1:-1)
  const p=M().feed[0],viral=Math.random()<.25,mult=viral?4+Math.random()*6:1
  p.likes=Math.round(Math.max(p.likes*3,800+Math.random()*2400)*mult)
  Object.assign(p,{acct,verified:true,viral,views:Math.round(p.likes*(10+Math.random()*8)),shares:Math.round(p.likes*(.04+Math.random()*.06)),tags:[opinion.fill(T.tags[type][lang==='en'?1:0],v)]})
  p.comments=opinion.comments(type,'all',v,4)
  if(viral){state().viral++;impact(pro()?400:40,0,good?0:3)}
  state().best=Math.max(state().best,p.views)
 }
 function notable(topic,v){
  const out=[],lang=opinion.clubLang(),add=(name,kind,l,extra={})=>{
   const msg=T.notable[kind]?.[l]?.[topic]
   if(msg)out.push({name:opinion.fill(name,v),msg:opinion.fill(msg,v),neg:false,lang:l,verified:true,kind,...extra})
  }
  const roll55=()=>Math.random()<.55
  if(topic!=='challenge'||Math.random()<.4)roll55()&&add(T.accounts[0][0],'club',lang,{acct:0})
  const mate=pick(mates().filter(p=>p.bond>=35))
  if(mate&&roll55())add(mate.name,'mate',lang,{mate:mate.id})
  if(roll55())add(T.accounts[1][0],'fanclub','vi',{acct:1})
  if(topic==='challenge'||topic==='training'&&Math.random()<.3)add(T.accounts[lang==='en'?5:4][0],'pundit',lang,{acct:lang==='en'?5:4})
  // V0.20.0: thống kê, trang quê nhà, anti-fan hoặc KOL có thể chen vào hai bình luận đầu.
  const extra=voice200.notable(topic,v)
  if(extra)out.splice(Math.floor(Math.random()*(Math.min(1,out.length)+1)),0,extra)
  return out.slice(0,2)
 }
 // Gọi ngay sau khi bài của người chơi được tạo (p = M().feed[0]). topic: 0 tập luyện, 1 tri ân, 2 thách đấu, 3 quảng cáo.
 function afterPost(p,topic,tagIndex){
  sync()
  const s=state(),ctx=topics[topic],v=vars(),t=s.trends[tagIndex]
  const last=opinion.state()?.last?.vi,afterStar=last&&last[0]==='star'&&g.day-last[2]<=2
  const trouble=opinion.storyHeat('slump')+opinion.storyHeat('scandal')
  let chance=6+(topic===2?12:0)+(t?8:0)+(afterStar?12:0)+Math.min(20,M().heat/5)+(opinion.storyHeat('streak')?6:0)
  if(topic===3)chance/=2
  const viral=Math.random()*100<chance,mult=viral?4+Math.random()*8:1
  p.likes=Math.round(p.likes*(t?1.3:1)*mult)
  p.views=Math.round(p.likes*(9+Math.random()*6))
  p.shares=Math.round(p.likes*(.02+Math.random()*.05)*(viral?1.5:1))
  p.viral=viral;p.topic=topic
  if(t){p.tags=[t.tag];t.heat=Math.min(100,t.heat+(viral?30:10));t.count+=Math.round(p.likes/4)}
  const bias=(trouble?-.15:0)+(viral?.05:0)
  p.comments=[...notable(ctx,v),...opinion.comments('post','all',v,viral?3:4,{bank:T.comments,ctx,bias}),...(viral?opinion.comments('post','all',v,1,{bank:T.comments,ctx:'viral',bias}):[])]
  const k=viral?2:1,m=(i,d)=>opinion.mood(i,d*k)
  if(topic===0)m(HOME,1)
  if(topic===1){m(HOME,2);m(NATION,1);m(NEUTRAL,1)}
  if(topic===2){m(RIVAL,-4);m(NEUTRAL,-2);m(HOME,1)}
  if(topic===3){m(NEUTRAL,-1);m(HOME,trouble?-2:-1)}
  if(viral){
   s.viral++
   impact(Math.round((pro()?900:60)*mult/4),topic===2?-1:1,topic===2?6:0)
  }
  s.best=Math.max(s.best,p.views)
  if(viral){inbox83.event('viral',v);fx84.event('viral')}
  return viral
 }
 // Trả lời bình luận: 0 cảm ơn, 1 hẹn trên sân, 2 đá xoáy (chỉ với bình luận chê).
 function replyText(c,k){return T.replies[c.lang==='en'?'en':'vi'][k]}
 function replied(p,c,k){
  if(k===0){if(Number.isInteger(c.seg))opinion.mood(c.seg,c.neg?4:2);const mate=Number.isInteger(c.mate)&&R().all[c.mate];if(mate)bond(mate,3,1)}
  if(k===2){
   if(Number.isInteger(c.seg))opinion.mood(c.seg,-6)
   opinion.mood(NEUTRAL,-2)
   offPitch.shift(5,2)
   inbox83.event('clapback',vars());fx84.event('clapback')
   if(Math.random()<.3){
    p.viral=true;p.likes*=2;p.views=(p.views||p.likes*10)*2;state().viral++
    trend('clapback',c.lang==='en'?'en':'vi',vars(),50)
    impact(pro()?300:30,-2,8)
   }
  }
 }
 function strip(){
  const s=state();if(!s?.trends.length)return ''
  return '<p class=tag>XU HƯỚNG</p><div class=trends82>'+s.trends.map((t,i)=>'<button class="'+(t.pos?'':'warm')+'" onclick="feed82.view('+i+')">'+esc(t.tag)+'<small>'+compact(t.count)+' bài'+(t.lang==='en'?' • EN':'')+'</small></button>').join('')+'</div>'
 }
 function view(i){
  const t=state()?.trends[i];if(!t)return
  const mine=M().feed.filter(p=>p.tags?.includes(t.tag))
  modal(t.tag,'<div class=brand><small>'+(t.pos?'Đang được yêu thích':'Đang bị bàn tán')+' • '+(t.lang==='en'?'Mạng quốc tế':'Mạng Việt Nam')+'</small><h1>'+compact(t.count)+'</h1><small>bài viết dùng hashtag này</small></div>'+
   '<p class=tag>BÀI NỔI BẬT</p>'+t.posts.map(c=>'<div class=log><small class="'+(c.neg?'warm':'mint')+'">'+esc(c.name)+' • '+(press81.segments[c.seg]?.[0]||'')+'</small><div>'+esc(c.msg)+' '+esc(t.tag)+'</div></div>').join('')+
   (mine.length?'<p class=tag>CÓ NHẮC TỚI BẠN</p>'+mine.map(p=>postCard(p)).join(''):'')+back(0))
 }
 function tagOptions(){
  return (state()?.trends||[]).map((t,i)=>t.pos?'<option value="'+i+'">'+esc(t.tag)+'</option>':'').join('')
 }
 const kinds={club:'CLB chính thức',mate:'Đồng đội',fanclub:'Hội CĐV',pundit:'Bình luận viên'}
 function badges(p){
  return (p.verified?' <i class=tick82 aria-label="Tài khoản nổi bật">✓</i>':'')+(p.viral?' <i class=hot82>🔥 Lan truyền</i>':'')
 }
 function stats(p){
  return Number.isInteger(p.views)?'<span class=stat82>👁 '+compact(p.views)+'</span><span class=stat82>↻ '+compact(p.shares||0)+'</span>':''
 }
 function validate(p,version){
  const s=p.social82
  if(s===undefined&&version<82)return
  const int=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi,str=(x,n)=>typeof x==='string'&&x.length<=n
  if(!s||!int(s.day,0,p.day)||!int(s.viral,0,1e6)||!int(s.best,0,1e12)||!Array.isArray(s.trends)||s.trends.length>6
   ||!s.trends.every(t=>t&&str(t.tag,60)&&t.tag.startsWith('#')&&(t.lang==='vi'||t.lang==='en')&&typeof t.pos==='boolean'&&T.tags[t.event]
    &&int(t.heat,1,100)&&int(t.day,0,p.day)&&int(t.count,0,1e12)&&Array.isArray(t.posts)&&t.posts.length<=3
    &&t.posts.every(c=>c&&str(c.name,60)&&str(c.msg,300)&&typeof c.neg==='boolean'&&int(c.seg,0,5))))throw Error()
 }
 return {sync,event,trend,afterPost,replyText,replied,strip,view,tagOptions,badges,stats,validate,compact,kindName:k=>kinds[k]||voice200.kindName(k)||'Tài khoản nổi bật'}
})()
