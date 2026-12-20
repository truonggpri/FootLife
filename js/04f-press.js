// V0.15.1 • Báo chí năng nổ hơn.
// - Nhận định trước trận (sáng ngày thi đấu vòng giải): phong độ hai đội, dự đoán tỉ số, đội hình dự kiến.
// - Chấm điểm sau trận từ 3 tờ báo với giọng khác nhau (lá cải, chuyên môn, báo quê nhà), lệch theo quan hệ báo chí.
// - Tít bài sau trận đa dạng, không lặp lại tít vừa dùng.
// - Chuyên mục mỗi 4 vòng: so sánh với ngôi sao cùng vị trí, thống kê 4 trận, cột mốc sắp tới, tin đồn bám lời mời thật.
// Khi bạn chơi ở nước ngoài, báo quốc tế viết tiếng Anh; báo quê nhà vẫn viết tiếng Việt.
// M().p151 = {pre: roundKey đã viết nhận định, col: số chuyên mục đã đăng, h: tít sau trận gần nhất}
const press151=(()=>{
 const keep=80,perPage=10
 const st=()=>M().p151??={pre:'',col:0,h:''}
 const abroad=()=>pro()>=1&&pro()<=8
 const outletName=i=>press81.outlets[i][0].replace('{city}',g.city)
 const rel=i=>opinion.state()?.press?.[i]??50
 // Chọn ổn định theo hạt giống để bài không đổi khi tải lại.
 const pick=(list,seed)=>list[Math.abs(seed)%list.length]
 const half=x=>Math.round(x*2)/2
 function post(i,kind,headline,body,extra={}){
  article(outletName(i)+' • '+kind,headline,body)
  Object.assign(M().news[0],{outlet:i,lang:press81.outlets[i][1],...extra})
 }
 function teamForm(id){
  return L().rounds.slice(-5).map(w=>{const x=w.games.find(([a,b])=>a===id||b===id);if(!x)return ''
   const [a,,u,v]=x,us=a===id?u:v,them=a===id?v:u;return us>them?'T':us<them?'B':'H'}).join('')
 }
 const power=id=>pro()?worldStrength(pro(),id):60
 // ---------- Nhận định trước trận ----------
 function due(){
  return !g.retired&&L()&&!finished()&&!L().live&&!nextNT()&&!nextCup()&&round()<total()&&gameDay()&&st().pre!==roundKey()
 }
 function preview(){
  if(!due())return
  st().pre=roundKey()
  const n=round()+1,me=L().team,op=opponent(round()),rows=table(),pos=id=>rows.findIndex(t=>t.id===id)+1
  const diff=power(me)-power(op)+(pos(op)-pos(me))*.4,goals=[Math.max(0,Math.round(1.3+diff/12)),Math.max(0,Math.round(1.1-diff/12))]
  const start=first(),out=absence(),en=abroad(),i=en?4:1,home=leagueVenue(round())==='Sân nhà'
  const mates=pro()?seasonData(pro()).all[me].squad.slice(0,24).filter(p=>p.id>0).sort((a,b)=>b.o-a.o).slice(0,3).map(p=>p.name):[]
  const fa=teamForm(me)||'-',fb=teamForm(op)||'-'
  const v={club:homeClub(),rival:clubs[op],n,a:goals[0],b:goals[1],pa:pos(me),pb:pos(op),fa,fb,p:g.name,mates:mates.join(', ')}
  if(en){
   const role=out?v.p+' is ruled out.':start?v.p+' is expected to start'+(mates.length?' alongside '+v.mates:'')+'.':v.p+' looks set to begin on the bench.'
   post(i,'Preview',v.club+' v '+v.rival+': our prediction '+v.a+'-'+v.b,
    'Round '+n+(home?' at home. ':' away from home. ')+(n===1?'The season opener. ':v.club+' sit '+ord(v.pa)+' (form '+fa+'), '+v.rival+' are '+ord(v.pb)+' (form '+fb+'). ')+role+' '+(diff>=6?v.club+' should control this one.':diff<=-6?'A tough afternoon is on the cards.':'This looks finely balanced.'))
  }else{
   const role=out?v.p+' vắng mặt trận này.':start?'Dự kiến '+v.p+' đá chính'+(mates.length?' cùng '+v.mates:'')+'.':v.p+' nhiều khả năng bắt đầu trên ghế dự bị.'
   post(i,'Nhận định',pick(['Nhận định '+v.club+' vs '+v.rival+': '+v.a+'-'+v.b,v.club+' – '+v.rival+': dự đoán tỉ số '+v.a+'-'+v.b,'Trước vòng '+n+': '+v.club+(home?' tiếp đón ':' làm khách trên sân ')+v.rival],n),
    'Vòng '+n+(home?', sân nhà. ':', sân khách. ')+(n===1?'Trận mở màn mùa giải. ':v.club+' đứng thứ '+v.pa+' (phong độ '+fa+'), '+v.rival+' thứ '+v.pb+' (phong độ '+fb+'). ')+role+' '+(diff>=6?'Cửa trên thuộc về '+v.club+'.':diff<=-6?'Một trận đấu khó khăn đang chờ đợi.':'Hai đội được đánh giá ngang ngửa.'))
  }
  M().news[0].pre=1
 }
 const ord=k=>k+(k%10===1&&k%100!==11?'st':k%10===2&&k%100!==12?'nd':k%10===3&&k%100!==13?'rd':'th')
 // ---------- Tít bài sau trận ----------
 function headline(a,rating,n,club,rival){
  const win=a.us>a.them,loss=a.us<a.them,s=a.us+'-'+a.them,p=g.name,no=g.no
  let pool
  if(a.hits>=3&&g.pos===0)pool=[p+' lập hat-trick trước '+rival,'Cú ba của '+p+' nhấn chìm '+rival,p+' một mình định đoạt trận đấu với '+rival]
  else if(rating>=9)pool=['Điểm sáng của '+club+' mang áo số '+no,p+' chơi trận để đời trước '+rival,'Số '+no+' rực sáng, '+club+' '+(win?'thắng '+s:loss?'vẫn thua '+s:'hòa '+s)]
  else if(win&&a.us-a.them>=3)pool=[club+' đại thắng '+s+' trước '+rival,rival+' thua tan nát '+s,club+' trút mưa bàn thắng vào lưới '+rival]
  else if(win)pool=[club+' giành trọn 3 điểm trước '+rival,club+' vượt qua '+rival+' với tỉ số '+s,'Thắng '+rival+' '+s+', '+club+' lên thứ '+rank(),rival+' gục ngã trước '+club]
  else if(loss&&a.them-a.us>=3)pool=[club+' thảm bại '+s+' trước '+rival,'Ngày tệ hại của '+club+': thua '+rival+' '+s,rival+' vùi dập '+club]
  else if(loss)pool=[club+' mất điểm trước '+rival,club+' trắng tay trước '+rival,rival+' khiến '+club+' ôm hận',club+' thua '+s+', rơi xuống thứ '+rank()]
  else if(a.us===0)pool=[club+' và '+rival+' chia điểm trong trận cầu không bàn thắng','Hòa không bàn thắng, '+club+' bỏ lỡ cơ hội','0-0: '+club+' bế tắc trước '+rival]
  else pool=[club+' chia điểm với '+rival+' sau trận hòa '+s,rival+' cầm chân '+club+' '+s,'Rượt đuổi tỉ số, '+club+' và '+rival+' hòa '+s]
  let h=pick(pool,n+L().history.length*7)
  if(h===st().h)h=pick(pool,n+1+L().history.length*7)
  st().h=h
  return h
 }
 // ---------- Chấm điểm đa tờ báo ----------
 const verdicts={
  vi:{tabloid:['Quá đỉnh! Đáng giá từng xu.','Ổn, nhưng chưa đủ gây sốt.','Đi dạo trên sân. Thất vọng!'],
      analyst:['Chọn vị trí thông minh, hiệu quả cao.','Làm tròn vai, thiếu đột biến.','Mất vị trí nhiều, ít đóng góp.'],
      warm:['Niềm tự hào của quê nhà!','Cố gắng, sẽ còn hay hơn.','Một ngày không may, vẫn tin cậu ấy.']},
  en:{tabloid:['Unplayable! Worth every penny.','Decent, but nothing to shout about.','Went missing. Dreadful.'],
      analyst:['Smart movement, clinical in key moments.','Did the job without standing out.','Often out of position, little impact.'],
      warm:['A joy to watch, the fans loved it.','Plenty of effort, more to come.','An off day, but still backed by the fans.']}
 }
 function ratings(rating,seed){
  const ids=abroad()?[3,4,2]:[0,1,2]
  return ids.map((i,k)=>{
   const [,lang,voice]=press81.outlets[i],b=(rel(i)-50)/100
   const raw=voice==='tabloid'?rating+(rating-6.5)*.5+b:voice==='warm'?rating+.5+b*.5:rating+((seed+k)%3-1)*.5
   const score=Math.min(10,Math.max(3,half(raw))),tier=score>=8?0:score>=6?1:2
   return [i,score,verdicts[lang][voice][tier]]
  })
 }
 function report(a,rating,n){
  const r=ratings(rating,n)
  Object.assign(M().news[0],{rates:r})
  profile180.press(r)
 }
 const chips=p=>p.rates?.length?'<p class=rates151>'+p.rates.map(([i,s])=>'<span><small>'+esc(outletName(i))+'</small><b>'+s+'</b></span>').join('')+'</p>':''
 const table151=p=>p.rates?.length?'<p class=tag>CHẤM ĐIỂM TỪ BÁO CHÍ</p>'+p.rates.map(([i,s,t])=>'<div class=log><small>'+esc(outletName(i))+(press81.outlets[i][1]==='en'?' <i class=lang81>EN</i>':'')+'</small><p><b>'+s+'/10</b> • '+esc(t)+'</p></div>').join(''):''
 // ---------- Chuyên mục mỗi 4 vòng ----------
 const keyFor=()=>g.pos===0?'goals':g.pos===1?'assists':g.pos===3?'clean':'points'
 function compare(en,i){
  if(!pro())return false
  const d=seasonData(pro()),key=keyFor(),list=d.players.filter(p=>p.pos===g.pos).sort((a,b)=>b[key]-a[key]||b.o-a.o||a.id-b.id)
  const k=list.findIndex(p=>p.id===0),top=list[0],mine=list[k]
  if(!top||!mine)return false
  const unit=en?['goals','assists','','clean sheets'][g.pos]||'rating points':['bàn','kiến tạo','','trận sạch lưới'][g.pos]||'điểm đánh giá'
  const val=p=>key==='points'?(p.apps?(p.points/p.apps).toFixed(2):'0'):p[key]
  if(top.id===0)post(i,en?'Column':'Chuyên mục',en?g.name+' leads every '+positionsEn[g.pos]+' in '+title():g.name+' dẫn đầu mọi '+positions[g.pos].toLowerCase()+' ở '+title(),
   en?g.name+' tops the chart with '+val(mine)+' '+unit+'. Nearest rival '+(list[1]?.name||'-')+' has '+(list[1]?val(list[1]):0)+'.':g.name+' đứng số 1 với '+val(mine)+' '+unit+'. Người bám đuổi gần nhất là '+(list[1]?.name||'-')+' với '+(list[1]?val(list[1]):0)+'.',{col:'compare'})
  else post(i,en?'Column':'Chuyên mục',en?g.name+' vs '+top.name+': how they compare':g.name+' so với '+top.name+': khoảng cách còn bao xa?',
   en?top.name+' ('+teams[pro()][top.t]+') leads '+title()+' '+positionsEn[g.pos]+'s with '+val(top)+' '+unit+'. '+g.name+' ranks '+ord(k+1)+' with '+val(mine)+'.':top.name+' ('+teams[pro()][top.t]+') đang dẫn đầu các '+positions[g.pos].toLowerCase()+' của '+title()+' với '+val(top)+' '+unit+'. '+g.name+' xếp thứ '+(k+1)+' với '+val(mine)+'.',{col:'compare'})
  return true
 }
 const positionsEn=['striker','midfielder','defender','goalkeeper']
 function week(en,i){
  const last=matches71().slice(-4);if(last.length<2)return false
  const goals=last.reduce((s,m)=>s+(g.pos===0?m.hits:m.gl||0),0),ast=last.reduce((s,m)=>s+(m.ast||0),0),avg=(last.reduce((s,m)=>s+m.rating,0)/last.length).toFixed(1)
  const hot=+avg>=7.5,cold=+avg<6.3
  post(i,en?'Stats':'Thống kê',en?g.name+' over the last '+last.length+' games: '+(hot?'red hot':cold?'running cold':'steady'):last.length+' trận gần nhất của '+g.name+': '+(hot?'đang rất nóng':cold?'chững lại':'ổn định'),
   en?'Average rating '+avg+'. '+(g.pos===0?goals+' goals, ':'')+ast+' assists, '+last.filter(m=>m.start).length+' starts.':'Điểm trung bình '+avg+'. '+(g.pos===0?goals+' bàn, ':'')+ast+' kiến tạo, '+last.filter(m=>m.start).length+' lần đá chính.',{col:'week'})
  return true
 }
 function milestone(en,i){
  if(!pro())return false
  const me=seasonData(pro()).players.find(p=>p.id===0);if(!me)return false
  const key=g.pos===0?'goals':g.pos===1?'assists':g.pos===3?'clean':'apps',now=me[key]
  const marks=key==='apps'?[10,20,30,38]:[5,10,15,20,25,30,40,50],next=marks.find(x=>x>now);if(!next)return false
  const left=next-now,unit=en?{goals:'goals',assists:'assists',clean:'clean sheets',apps:'appearances'}[key]:{goals:'bàn',assists:'kiến tạo',clean:'trận sạch lưới',apps:'trận'}[key]
  post(i,en?'Milestone':'Cột mốc',en?g.name+' is '+left+' away from '+next+' '+unit:'Còn '+left+' '+unit+' nữa, '+g.name+' cán mốc '+next,
   en?'Currently on '+now+' '+unit+' this season in '+title()+'.':'Mùa này '+g.name+' đang có '+now+' '+unit+' ở '+title()+'.',{col:'milestone'})
  return true
 }
 function gossip(en,i){
  const ap=g.ap;if(!ap||ap.y!==yearNo())return false
  const buyer=teams[ap.c][ap.id],fee=pounds(ap.fee)
  const state=en?['awaits an answer','has an agreement for the summer','was turned down as '+g.name+' extended','was turned down','was rejected by '+homeClub(),'won after a pay rise','completed in January'][ap.s]:['đang chờ câu trả lời','đã chốt thỏa thuận cho kỳ hè','bị từ chối vì '+g.name+' gia hạn','bị từ chối','bị '+homeClub()+' bác bỏ','thành công sau khi tăng lương','đã hoàn tất ở kỳ đông'][ap.s]
  post(en?3:0,en?'Gossip':'Tin đồn',en?buyer+' bid for '+g.name+': '+fee:'Lời hỏi mua '+g.name+' từ '+buyer+': '+fee,
   en?'Sources confirm '+buyer+' made a '+fee+' offer. The bid '+state+'.':'Nguồn tin xác nhận '+buyer+' đã gửi đề nghị '+fee+'. Thương vụ '+state+'.',{col:'gossip'})
  return true
 }
 function column(n){
  if(n<4||n%4||g.retired)return
  const en=abroad(),i=en?4:1,kinds=[compare,week,milestone,gossip],s=st().col
  for(let k=0;k<kinds.length;k++)if(kinds[(s+k)%kinds.length](en,i)){st().col=s+k+1;return}
 }
 // ---------- Phân trang ----------
 let page=0
 function list(items){
  const pages=Math.max(1,Math.ceil(items.length/perPage));page=Math.min(page,pages-1)
  const body=items.slice(page*perPage,(page+1)*perPage).map(p=>newsCard(p)).join('')
  const nav=pages>1?'<div class=pager151><button '+(page?'':'disabled')+' onclick="press151.go(-1)">‹ Mới hơn</button><span>Trang '+(page+1)+'/'+pages+'</span><button '+(page<pages-1?'':'disabled')+' onclick="press151.go(1)">Cũ hơn ›</button></div>':''
  return body?body+nav:''
 }
 function go(d){page=Math.max(0,page+d);hub(1)}
 const reset=()=>{page=0}
 function validate(p){
  const s=p.media?.p151
  if(s!=null&&(typeof s!=='object'||typeof s.pre!=='string'||!Number.isInteger(s.col)||s.col<0||typeof s.h!=='string'))throw Error()
  if(!Array.isArray(p.media?.news)||p.media.news.length>keep)throw Error()
  for(const a of p.media.news)if(a.rates!=null&&(!Array.isArray(a.rates)||a.rates.length>3||a.rates.some(r=>!Array.isArray(r)||!press81.outlets[r[0]]||typeof r[1]!=='number'||r[1]<0||r[1]>10||typeof r[2]!=='string')))throw Error()
 }
 return {keep,preview,headline,report,ratings,column,chips,table:table151,list,go,reset,validate,state:st}
})()
