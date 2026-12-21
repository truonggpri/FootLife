// Media records live inside the active career, including all decisions and deadlines.
const M=()=>g.media, homeClub=()=>L()?clubs[L().team]:'Học viện '+g.city
const digits=n=>n.toLocaleString('vi-VN'), change=n=>n>0?'+'+digits(n):digits(n)
const stamp=()=>new Date(Date.UTC(2027,6,11+g.day)).toLocaleDateString('vi-VN')
const roundKey=()=>L()?L().history.length+'-'+round()+(nextNT()?'-nt'+nextNT().stage:nextCup()?'-cup'+nextCup().c:''):'trial'
const mediaTitles=['Mạng xã hội','Tin bóng đá','Phòng họp báo','Quảng cáo']
const mediaIcons=['M8 14L16 18M8 10L16 6M2 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0M16 5a3 3 0 1 0 6 0a3 3 0 1 0-6 0M16 19a3 3 0 1 0 6 0a3 3 0 1 0-6 0','M4 20H19Q22 20 22 17V8H18M18 18V4H3V18Q3 20 5 20M6 8H15M6 12H10V16H6ZM13 12H15M13 16H15','M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 10a7 7 0 0 0 14 0M12 17V22M8 22H16','M3 8H9L19 3V19L9 14H3ZM6 14L8 21H12L10 15M21 9V13']
const channels=['Bảng tin','Báo chí','Phỏng vấn','Tài trợ']
const fanNames=['Minh Quân','Sân cỏ 24h','Tú Anh','Duy Khang','Nam khán đài B','Hội mê bóng','Anh Thư','Hà Vy','Góc chiến thuật','Long Đen']
const supporter=['Lần tới ra sân nhớ ăn mừng trước khán đài B nhé!','Tôi theo dõi cậu từ học viện. Tiến bộ từng trận đấy.','Cứ giữ tinh thần này. Cả hội vẫn ở đây!','Cố lên, cả nhà mình sẽ xem trận tới.','Nhìn cách bạn tập là biết bạn muốn tiến xa.']
const critic=['Đợi đến lúc gặp đội mạnh rồi tính.','Lên mạng nhiều quá, bao giờ mới ra sân tập?','Tôi vẫn muốn HLV cho người khác thử sức.','Chưa thấy thuyết phục. Hẹn trận sau nhé.','Hy vọng trên sân cũng tự tin như trên mạng.']
function crowd(){
 let m=M()
 let ratio=Math.max(.05,Math.min(.82,.16+m.heat*.005+(50-m.rep)*.002))
 let opposed=Math.round(m.fans*ratio),loyal=Math.round((m.fans-opposed)*(.36+m.rep*.005))
 return [loyal,m.fans-loyal-opposed,opposed]
}
function audience(){
 let m=M(),split=crowd(),my=m.feed.filter(p=>p.mine)
 modal('Cộng đồng của bạn',`<div class=brand><small>Tổng người theo dõi</small><h1>${digits(m.fans)}</h1><div style="display:flex;height:10px;border-radius:5px;overflow:hidden">${split.map((n,i)=>'<div style="width:'+100*n/Math.max(1,m.fans)+'%;background:'+['#4affa9','#91bdf8','#ff9b74'][i]+'"></div>').join('')}</div></div>
 ${split.map((v,i)=>'<div class="log row"><span class="'+['mint','','warm'][i]+'">'+['CĐV trung thành','Người xem trung lập','Anti-fan'][i]+'</span><b>'+digits(v)+'</b></div>').join('')}
 <p>${m.heat>=65?'Tranh cãi đang khiến nhãn hàng tạm dừng đề nghị mới.':'Uy tín cao giúp giữ chân người hâm mộ. Tranh cãi làm tăng tỷ lệ phản đối.'}</p>
 ${choice('Trang cá nhân','Biểu đồ người theo dõi, khán giả, báo chí và huy hiệu','profile180.open(3)')}<div class=box>${m.posts} bài cá nhân • ${digits(my.reduce((n,p)=>n+p.likes+Number(p.liked),0))} lượt thích trên các bài cá nhân còn trong bảng tin.</div>
 <p class=tag>BIẾN ĐỘNG GẦN ĐÂY</p>${(m.trend||[]).slice(0,5).map(([when,d])=>'<div class="log row"><span>'+when+'</span><b class="'+(d<0?'warm':'mint')+'">'+change(d)+'</b></div>').join('')||'<p>Đăng bài hoặc thi đấu để bắt đầu.</p>'}`+back(0))
}
function reactions(p){
 if(p.mine&&p.tone<0)return ['Để xem khi gặp nhau trên sân bạn còn nói thế không.','Tự tin thì hay, nhưng đừng để đồng đội phải xin lỗi thay.']
 if(p.text.startsWith('#QuảngCáo'))return ['Lại quảng cáo nữa rồi. Nhớ đăng cả ảnh tập nhé!','Mong bạn đánh giá thật sau một thời gian sử dụng.']
 if(p.art==='result'){
  let n=round(),r=L().rounds.at(-1),rival=clubs[opponent(n-1)]
  let match=r.games.find(a=>a.slice(0,2).includes(L().team)),us=match[0]===L().team?2:3
  let lost=match[us]<match[5-us]
  let feat=['bàn','đường kiến tạo','lần cản phá','pha cứu thua'][g.pos]
  return [
   r.hits===0?'Trước '+rival+' có vẻ số '+g.no+' hơi căng cứng.':r.hits+' '+feat+' mà vẫn bị chê à? Tôi thấy vậy là ổn rồi.',
   !r.start?'Từ phút 60 mới được chơi, khó mà đánh giá cả trận.':lost?'Thua '+rival+' rồi, tuần tới HLV nên đổi cách tiếp cận.':'Điểm '+r.rating+'/10, mọi người thấy có hợp lý không?',
   lost?'Vòng '+n+' thế này thì HLV phải xem lại đội hình.':r.hits===0?'Lần tới hãy thử phương án khác ở vị trí này.':'Đừng quên công sức của những người còn lại.',
   'Từ '+g.city+' đến đây là một hành trình dài. Tiếp tục nhé!'
  ]
 }
 return ['Cả hội ở '+g.city+' vẫn dõi theo bạn đấy!', 'Tôi thích xem số '+g.no+' ra sân hơn là trả lời báo chí.', 'Đọc xong lại muốn tới sân cổ vũ '+homeClub()+'.']
}
function addVoices(p,rng=Math.random){
 let m=M(),opposed=crowd()[2]/Math.max(1,m.fans),msgs=reactions(p)
 if(p.art==='result'&&matchFacts()?.star){
  let f=matchFacts()
  p.comments=[{name:'Hà Vy',msg:f.hat?'Hat-trick! Nhớ giữ quả bóng làm kỷ niệm nhé!':f.feat+' quá ấn tượng!',neg:false},{name:'Góc chiến thuật',msg:f.score+'/10. Số '+g.no+' đã chơi rất hiệu quả.',neg:false},{name:'Long Đen',msg:f.win?'Trận này phải công nhận cậu đá hay. Cứ giữ phong độ nhé.':'Cá nhân hay, nhưng cả đội còn nhiều việc phải làm.',neg:false}]
  return
 }
 if(p.art==='result')p.comments[1]={name:fanNames[(p.id+3)%10],msg:msgs[1],neg:false}
 let neg=rng()*100<20+opposed*85+(p.tone<0?30:0)
 if(p.art==='result'&&neg&&L().rounds.at(-1).hits===0)p.comments[2].msg=msgs[2]
 if(p.tone<0&&p.art!=='result')p.comments[1].msg=p.mine?msgs[1]:critic[p.id%5]
 if(!neg&&p.tone>=0)p.comments[2]={name:fanNames[(p.id+6)%10],msg:msgs[0],neg:false}
 if(p.art==='result'&&m.rep>65)p.comments.push({name:fanNames[(p.id+8)%10],msg:msgs[3],neg:false})
}
function maturePosts(){
 let m=M()
 if(!m)return
 for(let p of m.feed){
  if(!p.mine||p.updated===g.day||!p.day||g.day<=p.day||g.day-p.day>3)continue
  p.updated=g.day
  const grow=Math.max(1,Math.floor(m.fans*(.004+m.rep*.00005)/(g.day-p.day))*(p.viral?3:1))
  p.likes+=grow
  if(Number.isInteger(p.views)){p.views+=grow*12;p.shares=(p.shares||0)+Math.ceil(grow/30)}
  if(g.day-p.day===1)p.comments.push(talk184.late(p))
  m.unread[0]=true
 }
}

function initMedia(){
 if(g.media)return updatePress()
 let played=L()?.rounds.length||0
 g.media={context41:true,fans:pro()?12500+played*370:L()?680+played*120:140,rep:pro()?52:40,heat:8,feed:[],news:[],id:0,unread:[true,true,false,false],posts:0,lastPost:0,ad:null,paid:0,adCount:0,dealDate:0,answers:[],questions:[],cycle:0}
 const intro=played?g.name+' đã ra sân '+played+' trận mùa này. Điểm phong độ gần đây đạt '+formLevel().toFixed(1)+'/10.':g.name+' chọn áo số '+g.no+' và chơi ở vị trí '+positions[g.pos].toLowerCase()+'.'
 article('Hồ sơ',homeClub()+' • Gương mặt số '+g.no,intro+' Cùng theo dõi hành trình của cầu thủ đến từ '+g.city+'.')
 social(homeClub(),'Cùng chào đón '+g.name+' trên bảng tin của đội bóng. Ai sẽ có mặt trên khán đài trận tới?',1,'kit')
 if(!g.retired){
  if(played){
   let w=L().rounds.at(-1),[a,b,u,v]=w.games.find(x=>x.slice(0,2).includes(L().team))
   afterQuestion(clubs[a]+' '+u+' – '+v+' '+clubs[b],w.rating)
  }else question('intro','Ra mắt','Bạn muốn người hâm mộ '+homeClub()+' nhớ đến mình vì điều gì?')
 }
}
function impact(fans=0,rep=0,heat=0,coach=0,mood=0){
 let m=M(),old=m.fans
 m.fans=Math.max(0,m.fans+Math.round(fans));m.rep=clamp(m.rep+rep);m.heat=clamp(m.heat+heat)
 g.c=clamp(g.c+coach);g.m=clamp(g.m+mood)
 let trend=m.trend??=[]
 let d=stamp()
 if(trend[0]?.[0]===d)trend[0][1]+=m.fans-old
 else trend.unshift([d,m.fans-old])
 trend.length=Math.min(20,trend.length)
 return m.fans-old
}
function article(tag,headline,body,quote=''){
 let m=M()
 m.news.unshift({id:++m.id,tag,headline,body,quote,date:stamp(),club:homeClub(),seen:false})
 m.news.length=Math.min(press151.keep,m.news.length);m.unread[1]=true
}
function social(author,text,tone=0,art='',mine=false,feature='',rng=Math.random){
 let m=M(),id=++m.id,likes=Math.max(2,Math.round(m.fans*(.026+rng()*.042)*(1+m.rep/110)*(tone<0?.65:1)))
 let comments=Array.from({length:3},(_,i)=>{
  let neg=i===2||i===1&&(tone<0||m.heat>=45)
  let msg=i===0&&feature?feature:(neg?critic:supporter)[(id+i)%5]
  return {name:fanNames[(id+i*3)%10],msg,neg}
 })
 m.feed.unshift({id,author,text,tone,art,mine,likes,comments,liked:false,date:stamp(),club:homeClub(),colour:L()?paint[L().team]:colors[g.color],no:g.no})
 m.feed[0].day=g.day;addVoices(m.feed[0],rng);m.feed.length=Math.min(buzz152.feedCap,m.feed.length);m.unread[0]=true
}
// V0.18.6: bàn thắng hiếm của tiền vệ, hậu vệ, thủ môn. Bàn của thủ môn thành khoảnh khắc lan truyền.
function rareGoal186(a,team,comp){
 const n=a?.gl||0
 if(!n||!g.pos)return
 const late=a.track?.goals?.filter(x=>x[2]===g.name).at(-1)?.[0]
 if(g.pos===3){
  impact(2500+M().fans*.04,6,-6,4,10)
  article('Lan truyền','Thủ môn '+g.name+' ghi bàn cho '+team+'!',g.name+' bỏ khung thành dâng lên ở quả phạt góc cuối trận'+(late?' phút '+late:'')+' và ghi bàn tại '+comp+'. Khoảnh khắc hiếm có này đang được chia sẻ khắp mạng xã hội.','“Tôi chỉ nghĩ phải thử một lần.”')
  social('Bóng Đá Lan Truyền','🧤⚽ THỦ MÔN GHI BÀN! '+g.name+' lên tham gia phạt góc và đánh bại thủ môn đối phương. Không thể tin nổi!',1,'kit',false,'Xem lại 10 lần rồi vẫn nổi da gà!')
  M().feed[0].likes*=6
 }else if(g.pos===2){
  impact(300*n,2,0,1,3)
  social('Khán đài '+team,'💪 Trung vệ '+g.name+' dâng lên không chiến và ghi '+(n>1?n+' bàn':'bàn')+'! Hậu vệ mà như tiền đạo.',1,'',false,'Ông này đánh đầu như máy!')
 }else if(n>=2||Math.random()<.35){
  impact(150*n,1,0,0,2)
  social('Khán đài '+team,'🎯 '+g.name+' từ tuyến hai cũng biết ghi bàn: '+n+' bàn trong trận này.',1,'',false,'Tiền vệ toàn diện thật sự!')
 }
}
function question(type,tag,text,extra={}){
 let m=M()
 m.questions=m.questions.filter(q=>q.type!==type)
 m.questions.unshift({type,tag,text,id:++m.id,...extra});m.unread[2]=true
}
function beforeOpen(){
 return L()&&!finished()&&!L().live&&!g.retired&&!absence()&&M().before!==roundKey()
}
function beforeQuestion(){
 let rival=nextRival()
 return {type:'pre',tag:'Trước trận • '+(nextNT()?ntStage(nextNT()):nextCup()?cupNames[nextCup().c]+' • '+cupLabel(nextCup().c,nextCup().r):'Vòng '+(round()+1)),text:first()?'Bạn có tự tin sẽ thắng '+rival+' không?':'Bắt đầu trên ghế dự bị trước '+rival+', bạn có muốn nhắn gì với HLV?'}
}
function afterQuestion(line,rating){
 question('post','Sau trận • '+line,rating>=8?'Bạn được chấm '+rating+'/10. Ai là người giúp bạn chơi hay đến vậy?':rating>=6.5?'Bạn nhận '+rating+'/10. Bạn muốn cải thiện điều gì sau trận này?':'Chỉ được '+rating+'/10, bạn trả lời thế nào trước những chỉ trích?',{high:rating>=8})
}
function rumor(){
 let rival=pro()?teams[pro()===1?2:1][Math.min(19,Math.max(0,Math.round((88-ovr())*.63+(7-formLevel())*2-g.agent*2)+(pro()===1?-1:1)))]:teams[1][18]
 if(!heat201.rumor(rival))article('Tin đồn',rival+' đang theo dõi '+g.name+'?', 'Một nguồn tin bên lề cho rằng tuyển trạch viên của '+rival+' đã xem băng thi đấu của số '+g.no+'. Hai CLB chưa xác nhận. Hiện chưa có đề nghị chính thức.')
 question('rumor','Tin chuyển nhượng','Có tin '+rival+' đang liên hệ với bạn. Bạn có sẵn sàng rời '+homeClub()+'?')
 opinion.rumor(rival)
}
function controversy(reason){
 if(M().questions.some(q=>q.type==='crisis'))return
 impact(0,-4,12,-3,-4)
 opinion.scandal()
 article('Tranh cãi','Số '+g.no+' chịu sức ép từ khán đài',reason+' HLV yêu cầu một lời giải thích trước buổi tập tiếp theo.')
 question('crisis','Xử lý tranh cãi',reason+' Bạn muốn phản hồi thế nào?')
 storm202.crisis(reason)
}
function mediaMatch(a,rating,line){
 delete M().absent
 delete M().cupFacts
 let m=M(),openingFans=m.fans,victory=a.us>a.them,loss=a.us<a.them,n=round(),club=homeClub(),rival=clubs[opponent(n-1)]
 m.questions=m.questions.filter(q=>!['intro','post'].includes(q.type))
 let move=Math.round((pro()?210:22)*(rating-6.5+(victory?1:loss?-1:0)))
 let swing=impact(move,rating>=8?2:rating<6?-3:0,rating>=8?-4:rating<6?8:-1)
 let unit=['bàn thắng','kiến tạo','pha cản phá','pha cứu thua'][g.pos]
 let detail=g.name+(a.start?' đá chính':' vào sân từ ghế dự bị')+' và có '+a.hits+' '+unit+(a.gl&&g.pos?', ghi '+a.gl+' bàn':'')+'. Điểm cá nhân '+rating+'/10. '+club+' xếp thứ '+rank()+' sau vòng '+n+'.'
 press151.column(n)
 article(title()+' • Vòng '+n,press151.headline(a,rating,n,club,rival),line+'. '+detail,a.events.at(-1))
 press151.report(a,rating,n)
 buzz152.match(a,rating,n,club,rival,line)
 profile180.record(n)
 brand182.match(a,finished()&&rank()===1)
 charity183.match(a)
 rareGoal186(a,club,title())
 celeb181.media(a,{line,club,comp:title(),lang:pro()>=1&&pro()<=8?'en':'vi'})
 goal171.after(a,{line,club,comp:title(),big:!!a.track?.derby||finished(),lang:pro()>=1&&pro()<=8?'en':'vi',league:true,n})
 rival160.match(a,rating,n)
 social('Khán đài '+club,line+'. '+detail,rating>=8?1:loss?-1:0,'result',false,rating>=8?'Màn trình diễn đáng nhớ! Bình chọn cho số '+g.no+'.':loss?'Trận tới phải chắt chiu cơ hội hơn.':'Vẫn còn nhiều điều để chờ đợi ở đội bóng này.')
 m.last={line,swing}
 if(m.promise){
  let success=m.promise==='win'?victory:rating>=7
  impact(success?200:-100,success?4:-4,success?-5:8,success?2:-2)
  if(!success)controversy('Lời hứa trước trận bị chia sẻ lại sau kết quả '+line+'.')
  else article('Giữ lời',g.name+' làm được điều đã hứa','Người hâm mộ dành lời khen cho số '+g.no+' sau trận '+line+'.')
  m.promise=null
 }
 if(rating<6&&loss&&a.hits===0)controversy('Một đoạn video cắt riêng pha xử lý hỏng của bạn đang lan truyền.')
 if((n===3||n===18||n===34)&&!war197.muted()&&(batch||!pro()||!war197.hot()))rumor()
 if(finished()&&rank()===1){
  impact(pro()?10000:600,8,-10)
  article('Vô địch',club+' nâng cúp '+title(),g.name+' kết thúc mùa bóng trên đỉnh bảng. Đội giành '+table()[0].pts+' điểm.')
 }
 m.last.swing=m.fans-openingFans
 afterQuestion(line,rating)
 opinion.match({kind:'league',rating,won:victory,lost:loss,hits:a.hits,start:a.start,rival,line,comp:title(),title:finished()&&rank()===1,derby:!!pro()&&town(pro(),opponent(n-1))===here()})
 storm202.match(a,rating,n)
 heat201.match({rival,line,won:victory,lost:loss,derby:!!pro()&&town(pro(),opponent(n-1))===here(),rating,hits:a.hits})
 if(m.ad&&m.ad.end<=n)expireAd()
 m.unread[3]=m.ad?true:m.dealDate<=n&&m.heat<65&&!finished()
}
function seasonMedia(old,signing){
 delete M().absent
 let m=M()
 delete m.cupFacts;m.questions=[];m.before='';m.dealDate=0;m.promise=null;m.last=null
 let team=homeClub(),moved=team!==old
 if(moved)impact(pro()?2200:100,2,-4)
 article('Chính thức',g.name+(moved?' gia nhập ':' ở lại ')+team,(moved?'Rời '+old+', số '+g.no+' sẽ khoác áo '+team+'. ':'Ban huấn luyện tiếp tục đặt niềm tin vào số '+g.no+'. ')+(g.deal?'Vai trò dự kiến • '+roles[g.deal.role]+'.':'Mục tiêu tiếp theo là suất đá chính.'))
 if(signing)signingPosts(signing.source,signing.kind,signing.fee)
 else social(team,'Mùa mới, mục tiêu mới. Cùng sát cánh với '+g.name+'!',1,'kit')
 question('intro','Mùa mới','Bạn muốn người hâm mộ '+team+' nhớ đến mình vì điều gì?')
 opinion.season(old,moved)
}
const replies={
 intro:['Tôi muốn được nhớ vì những gì tôi làm cho cả đội.','Tôi muốn chơi thứ bóng đá khiến khán giả đứng dậy.','Tôi sẽ là ngôi sao số một ở đây.'],
 pre:['Chúng tôi đã chuẩn bị kỹ. Tôi tôn trọng đối thủ.','Tôi cam kết sẽ chơi tốt khi có cơ hội.','Tôi đảm bảo đội sẽ thắng trận này.'],
 bench:['Tôi tôn trọng quyết định của HLV.','Tôi sẽ chứng minh năng lực khi được vào sân.','Tôi xứng đáng đá chính. HLV đã sai.'],
 high:['Đồng đội đã tạo ra những khoảng trống tuyệt vời.','Gia đình luôn ở bên tôi. Xin cảm ơn mọi người!','Hôm nay chính tôi đã tạo ra khác biệt.'],
 post:['Tôi sẽ xem lại từng pha bóng cùng HLV.','Tôi nhận trách nhiệm. Cảm ơn mọi người đã góp ý.','Tôi cần được đồng đội hỗ trợ tốt hơn.'],
 rumor:['Tôi tập trung cho CLB hiện tại.','Hãy để người đại diện lo chuyện này.','Tôi sẵn sàng nghe mọi đề nghị.'],
 crisis:['Tôi xin lỗi. Tôi sẽ trao đổi trực tiếp với đội.','Tôi sẽ công bố đầy đủ bối cảnh và lắng nghe góp ý.','Họ cứ việc nói. Tôi không cần giải thích.']
}
function questions(){
 return [...M().questions,...(beforeOpen()?[beforeQuestion()]:[])]
}
function matchFacts(){
 if(M()?.absent)return null
 if(M()?.cupFacts)return M().cupFacts
 const w=L()?.rounds.at(-1)
 if(!w||w.missed)return null
 const [a,b,x,y]=w.games.find(pair=>pair.slice(0,2).includes(L().team)),home=a===L().team
 const us=home?x:y,them=home?y:x,win=us>them,loss=us<them,score=w.rating,n=w.hits
 const feat=n+' '+['bàn thắng','kiến tạo','pha cản phá','pha cứu thua'][g.pos]
 const star=score>=9||n>=3||win&&n>=2&&score>=8
 const key=star||score>=8||win&&n>0&&us-them===1
 const line=clubs[a]+' '+x+' – '+y+' '+clubs[b]
 const stampLine=line+' • '+feat+' • '+score+'/10'
 return {star,key,win,loss,n,us,score,feat,line,stampLine,hat:g.pos===0&&n>=3}
}
function reaction(f,i){
 const {star,key,win,loss,n,score,feat,hat}=f
 let praise=!n?'Tôi vẫn đánh giá cao cách bạn thi đấu.':hat?'Cú hat-trick nói thay tất cả.':feat+' là đóng góp đáng ghi nhận.'
 let headline,values,room,fan,other,crisis=false
 if(i===0){
  headline=star?'Tỏa sáng và chia công cho đồng đội':'Tinh thần đồng đội được ghi nhận'
  values=[star?35:7,star?6:2,-6,5,2]
  room='Cảm ơn vì đã nhắc đến anh em. Cứ thế mà đá nhé!'
  fan=star?praise+' Lại còn khiêm tốn nữa!':'Tôi thích cách bạn đứng về phía cả đội.'
  other=loss?'Tôi vẫn muốn biết đội sẽ sửa sai thế nào.':'Những người làm việc thầm lặng cũng xứng đáng được nhắc tên.'
 }else if(i===1){
  headline=score>=8?'Gửi lời tri ân sau trận đấu':'Thẳng thắn nhìn lại màn trình diễn'
  values=[key?25:10,3,-4,1,3]
  room=score>=8?'Gia đình cậu sẽ tự hào lắm.':'Mai cùng xem lại băng hình nhé.'
  fan=score>=8?'Một món quà đẹp dành cho gia đình!':'Cảm ơn vì đã lắng nghe khán giả.'
  other='Tôi sẽ đợi xem trận tới.'
 }else if(i===2&&key){
  headline=loss?'Cá nhân nổi bật trong ngày đội nhà thất bại':hat&&win?'Bản lĩnh ngôi sao sau cú hat-trick':win?'Lời khẳng định có cơ sở':'Dấu ấn cá nhân trong trận hòa'
  values=loss?[15,1,3,0,1]:win&&star?[50,5,-3,3,4]:[22,2,0,1,2]
  room=win?'Cậu có quyền tự hào. Bọn mình cần những khoảnh khắc như thế.':'Cậu đã làm tốt phần mình. Tiếc là đội chưa thắng.'
  fan=praise+' Tự tin thế mới đúng!'
  other=loss?'Đội vừa thua, tôi muốn nghe về cách cả đội sẽ đứng dậy.':'Tôi vẫn muốn cậu nhắc đến những người đã hỗ trợ mình.'
 }else if(i===5){
  // V0.20.1: đá xoáy đối thủ. Thua mà vẫn cà khịa thì phản tác dụng.
  const rival=opinion.rivalFrom(f.line,homeClub())||'đối thủ'
  headline=loss?'Lời cà khịa '+rival+' trong ngày thua trận':win?'Đá xoáy '+rival+' sau chiến thắng':'Câu nói gây sóng gió với '+rival
  values=loss?[8,-4,16,-2,-1]:win?[30,-1,10,-1,3]:[15,-2,12,-1,1]
  room=loss?'Thua rồi mà còn nói vậy, lượt về áp lực lắm đấy.':'Nói vậy là trận gặp lại căng đấy. Nhưng anh em thích!'
  fan=win?'Nói hay! '+rival+' phải nghe câu này.':'Tự tin thì tốt, nhưng trước hết phải thắng đã.'
  other='CĐV '+rival+' sẽ nhớ câu này đấy. Hẹn trận sau.'
 }else if(i===2){
  headline=score<6?'Lời tự khen khó thuyết phục':'Phát biểu tự tin gây ý kiến trái chiều'
  values=score<6?[10,-5,12,-4,-1]:[9,-1,4,-1,0]
  room='Cứ để màn trình diễn tiếp theo chứng minh nhé.'
  fan='Tôi vẫn ủng hộ tinh thần tự tin ấy.'
  other=score+'/10 mà tự chấm mình xuất sắc sao?'
 }else if(i===3){
  headline='Tuyên bố nhận hết công khiến đồng đội chạnh lòng'
  values=star?[24,-1,6,-3,0]:[12,-4,12,-5,-1]
  room='Cả đội cùng chiến đấu. Đâu chỉ có một mình cậu?'
  fan=key?praise+' Tôi hiểu vì sao bạn tự hào.':'Ai cũng muốn tạo dấu ấn, tôi hiểu.'
  other='Chỉ một người làm nên tất cả ư? Còn mười cầu thủ kia thì sao?'
 }else{
  crisis=score<6.5||loss&&!key
  headline=crisis?'Lời đổ lỗi gây phản ứng trong phòng thay đồ':'Đồng đội không đồng tình với lời trách móc'
  values=crisis?[5,-5,8,-5,-2]:[8,-2,6,-3,-1]
  room='Có chuyện thì nói với nhau trong phòng thay đồ trước đã.'
  fan='Tôi cũng muốn thấy các tuyến phối hợp tốt hơn.'
  other=score+'/10. Trước khi trách người khác hãy xem lại chính mình.'
 }
 const reporter=star?'An Nhiên • Phóng viên chiến thuật':'Đức Minh • Bình luận viên'
 const team=key?'Tuấn • Đồng đội thân thiết':'Minh • Đội phó'
 const voices=[[reporter,headline+'. '+feat+', '+score+'/10.',values[1]<0],[team,room,values[3]<0],['Hà Vy • CĐV trung thành',fan,false],['Góc khán đài • Khắt khe',other,i>=2||loss]]
 return {headline,values,voices,crisis}
}
const postLines=f=>[f.score>=8?'Đồng đội đã hỗ trợ tôi rất nhiều.':'Tôi sẽ xem lại từng pha bóng cùng HLV.',f.score>=8?'Gia đình luôn ở bên tôi. Xin cảm ơn mọi người!':'Tôi nhận trách nhiệm. Cảm ơn mọi người đã góp ý.',f.key?'Hôm nay chính tôi đã tạo ra khác biệt.':'Tôi đã chơi xuất sắc hôm nay.',f.win?'Đội thắng hoàn toàn nhờ tôi.':'Một mình tôi đã gánh cả đội.','Tôi cần được đồng đội hỗ trợ tốt hơn.',heat201.jabLine(f)]
function reportPost(f,i,s,repair=false){
 const m=M(),r=reaction(f,i),[fans,rep,heat,c,mood]=r.values
 impact(repair?0:fans*(pro()?10:1),rep,heat,c,mood)
 if(r.crisis)controversy('Sau trận '+f.line+', bạn trách đồng đội dù chỉ được chấm '+f.score+'/10.')
 article(repair?'Đính chính':'Phỏng vấn',g.name+' • '+r.headline,f.stampLine+'. '+r.voices[1][0]+' chia sẻ “'+r.voices[1][1]+'”',s)
 social('Phòng tin 90′','“'+s+'” — '+g.name+'\n'+f.stampLine,rep>0?1:-1)
 m.feed[0].comments=r.voices.map(([name,msg,neg])=>({name,msg,neg}))
 return '<div class=box><small>'+esc(f.stampLine)+'</small><p class=mint>'+r.headline+'</p>'+r.voices.map(([name,msg,neg])=>'<div class=log><small class="'+(neg?'warm':'mint')+'">'+name+'</small><div>'+msg+'</div></div>').join('')+'</div>'
}
function updatePress(){
 const m=M()
 if(m.context41)return
 m.context41=true
 const f=matchFacts(),q=m.questions.find(x=>x.type==='crisis'&&x.text.startsWith('Phát biểu của bạn khiến phòng thay đồ chia rẽ.'))
 if(!f||!f.key||!q||g.retired)return
 const [tag,s]=m.answers[0]||[]
 if(tag!=='Sau trận • '+f.line||s!==replies.high[2])return
 const items=m.news
 if(items[0]?.tag!=='Tranh cãi'||items[1]?.quote!==s||items[1]?.headline!==g.name+' • '+tag)return
 m.questions=m.questions.filter(x=>x!==q)
 items[0].tag='Tin cũ • Đã đính chính'
 impact(0,7,-26,8,-2)
 reportPost(f,2,s,true)
 note('Báo chí đã đính chính nhận xét sau trận '+f.line)
}

function interview(index){
 const pending=questions()[index]
 if(pending?.type==='post'&&matchFacts()){
  const f=matchFacts()
  return modal('Phỏng vấn',`<div class=mic><small>${esc(f.stampLine)}</small><h2>${f.hat?'Bạn vừa lập hat-trick. Bạn đánh giá thế nào về đóng góp của mình?':f.loss?'Bạn nhìn lại vai trò của mình thế nào sau thất bại này?':'Bạn đánh giá màn trình diễn hôm nay thế nào?'}</h2></div>`+postLines(f).map((line,i)=>choice(line,['Đề cao tập thể',f.score>=8?'Tri ân gia đình':'Nhận trách nhiệm','Tự tin','Nhận hết công','Trách đồng đội',heat201text.jab.label+' • Lên báo sáng mai'][i],'answer('+index+','+i+')')).join('')+back(2))
 }

 let q=questions()[index];if(!q)return hub(2)
 let kind=q.high?'high':q.type==='pre'&&!first()?'bench':q.type
 modal('Phỏng vấn',`<div class="mic"><small>${esc(q.tag)}</small><h2>${esc(q.text)}</h2></div>`+
 replies[kind].map((s,i)=>choice(s,i===0?'Ưu tiên niềm tin HLV':i===1&&q.type==='pre'?'Cam kết đạt ít nhất 7/10':i===1?'Ưu tiên hình ảnh cá nhân':kind==='pre'?'Hứa chiến thắng • Rủi ro cao':'Thu hút chú ý • Dễ gây tranh cãi','answer('+index+','+i+')')).join('')+back(2))
}
function answer(index,i){
 let q=questions()[index];if(!q||g.retired)return
 let m=M(),kind=q.high?'high':q.type==='pre'&&!first()?'bench':q.type,s=replies[kind][i]
 if(q.type==='pre'){m.before=roundKey();m.promise=i===1?'rating':i===2&&kind==='pre'?'win':null}
 else m.questions=m.questions.filter(v=>v.id!==q.id)
 let was=[m.fans,m.rep,m.heat,g.c,g.m]
 let response=''
 if(q.type==='post'&&matchFacts()){
  const f=matchFacts()
  s=postLines(f)[i]
  response=reportPost(f,i,s)
  heat201.quote(i,s,f)
 }else{
 let [r,h,c,t]=[[2,-6,4,1],[4,-3,0,3],[-3,14,-5,2]][i]
 if(q.type==='crisis'&&i!==2)h=-32
 impact((pro()?10:1)*[5,13,33][i],r,h,c,t)
 article('Phỏng vấn',g.name+' • '+q.tag,q.text,s)
 social('Phòng tin 90′','“'+s+'” — '+g.name,i===2?-1:1)
 if(i===2&&kind==='bench'&&formLevel()<7)controversy('Phát biểu của bạn khiến phòng thay đồ chia rẽ.')
 }
 offPitch.shift(i===0?-4:i===1?4:9,i===0?1:3)
 if(q.type==='crisis')storm202.press(i)
 opinion.answered(i)
 if(kind==='romance')romanceQuote(i);if(q.type==='post')mates().forEach(p=>bond(p,i===0?2:i===3||i===4?-4:0,0));m.answers.unshift([q.tag,s]);m.answers.length=Math.min(m.answers.length,10)
 note('Đã trả lời phỏng vấn • '+q.tag)
 render()
 modal('Phản hồi sau phỏng vấn',`<p>“${esc(s)}”</p>${response}<div class=box>${[m.fans,m.rep,m.heat,g.c,g.m].map((n,j)=>'<div class="row log">'+['Người theo dõi','Uy tín','Tranh cãi','Niềm tin HLV','Tinh thần'][j]+'<b>'+change(n-was[j])+'</b></div>').join('')}</div>`+choice('Đọc bài báo','Xem trích dẫn của bạn','hub(1)')+back(2))
}
const countRound=()=>L()?round():0
const networks=[
 ['Sải Bước','Giày tập',0,0,1,350,'Từng bước nhỏ trên sân tập cùng Sải Bước.'],
 ['Mạch Sân','Trang phục',5000,50,2,2800,'Mặc áo Mạch Sân, sẵn sàng cho trận đấu mới.'],
 ['Vệt Sáng','Đồng hồ',25000,70,3,13500,'Mỗi phút trên sân đều đáng nhớ cùng Vệt Sáng.']]
function expireAd(){
 let m=M(),name=networks[m.ad.brand][0]
 m.ad=null;m.dealDate=countRound()+1;impact(0,-6,8)
 article('Tài trợ',name+' dừng hợp tác với '+g.name,'Chiến dịch không đủ bài đăng trước hạn. Không có khoản thanh toán nào được thực hiện.')
 note('Đã lỡ hạn quảng cáo • '+name)
}
function eligibility(b){
 let [name,theme,f,r,n]=networks[b],m=M()
 return !L()?'Gia nhập CLB để mở khóa':finished()?'Chờ mùa tiếp theo':L().live?'Hoàn thành trận đấu trước':m.dealDate>round()?'Mở lại sau vòng '+m.dealDate:m.heat>=65?'Cần mức tranh cãi dưới 65':m.fans<f||m.rep<r?'Cần '+digits(f)+' người theo dõi và '+r+' uy tín':total()-round()<n?'Không đủ vòng đấu còn lại':''
}
const adFee=b=>Math.round(networks[b][5]*(1+offPitch.agentBonus()/100)*fx84.sponsor()*(1+Math.min(2,M().fans/100000))*(pro()?1:.2))
function signAd(b){
 if(eligibility(b)||M().ad||g.retired)return
 let n=networks[b],price=adFee(b),end=Math.min(total(),round()+n[4]+1)
 modal(n[0],`<div class=card><div class=tag>${n[1]}</div><h1>${pounds(price)}</h1>${n[4]} bài • Trước khi đá vòng ${end}</div><p>Mỗi ngày được đăng một bài, kể cả nội dung tài trợ. Nhận ${pounds(price*(1-agents[g.agent][1]/100)*(1-rate()))} sau thuế và phí đại diện hiện tại khi đủ bài. Nếu lỡ hạn, mất 6 uy tín và không được thanh toán.</p><button class=cta onclick="activateAd(${b})">Ký hợp đồng</button>`+back(3))
}
function activateAd(b){
 if(eligibility(b)||M().ad||g.retired)return
 M().ad={brand:b,fee:adFee(b),done:0,end:Math.min(total(),round()+networks[b][4]+1)}
 note('Đã ký với '+networks[b][0]);render();hub(3)
}
function finishAd(){
 let m=M(),a=m.ad,brand=networks[a.brand]
 if(++a.done<brand[4])return 'Đã đăng '+a.done+'/'+brand[4]+' bài cho '+brand[0]
 let net=bank(a.fee,'Tài trợ • '+brand[0])
 if(g.agent)g.offPitch.trust[g.agent]=clamp(g.offPitch.trust[g.agent]+5)
 offPitch.shift(-5,4)
 m.paid+=net;m.adCount++;m.ad=null;m.dealDate=round()+2
 article('Thương mại',brand[0]+' khép lại chiến dịch cùng '+g.name,'Đại diện nhãn hàng xác nhận cầu thủ hoàn thành đúng cam kết quảng cáo.')
 return 'Thực nhận '+pounds(net)+' từ '+brand[0]
}
function ads(){
 let m=M(),a=m.ad
 return choice('💼 Nhãn hàng đại sứ',(brand182.state().offers.length?brand182.state().offers.length+' lời mời đang chờ • ':'')+brand182.state().deals.length+'/4 hợp đồng dài hạn','brand182.open()')+fx84.card()+`<div class=brand><small>Thu nhập quảng cáo sau phí</small><h1>${pounds(m.paid)}</h1>${m.adCount} chiến dịch đã hoàn thành</div>`+
 (a?`<div class=box><b>${networks[a.brand][0]} • ${pounds(a.fee)}</b><p>${a.done}/${networks[a.brand][4]} bài • Đăng đủ trước khi đá vòng ${a.end}.</p>${choice('Đăng bài tài trợ',postLimit()||'Có gắn nhãn quảng cáo','compose(true)',!!postLimit())}</div>`:
 networks.map(([name,t,f,r,n],b)=>choice(name+' • '+pounds(adFee(b)),t+' • '+n+' bài • '+(eligibility(b)||'Xem đề nghị →'),'signAd('+b+')',!!eligibility(b))).join(''))+choice('Sao kê tài chính','Phí đại diện hiện tại '+agents[g.agent][1]+'%','finance()')
}
const postLimit=()=>g.retired?'Đã giải nghệ':L()?.live?'Đang thi đấu':M().lastPost===g.day?'Hôm nay bạn đã đăng bài':''
function compose(ad=false){
 if(postLimit()||ad&&!M().ad)return
 let text=ad?networks[M().ad.brand][6]:''
 modal(ad?'Bài đăng tài trợ':'Tạo bài viết',`<form onsubmit="event.preventDefault();publish(${ad})">
 <label><p>${esc(g.name)} • ${homeClub()}</p><textarea maxlength="220" required id=captionText rows=4 placeholder="Hôm nay trên sân có gì đáng nhớ?">${text}</textarea></label>
 ${ad?'<b class=mint>#QuảngCáo • '+networks[M().ad.brand][0]+'</b>':'<label>Chủ đề<select id=topic><option>Tập luyện • Tăng niềm tin HLV</option><option>Tri ân CĐV • Tăng uy tín</option><option>Thách đấu • Dễ gây tranh cãi</option></select></label>'}
 ${!ad&&feed82.tagOptions()?'<label>Gắn hashtag đang thịnh hành<select id=tag82><option value="">Không gắn hashtag</option>'+feed82.tagOptions()+'</select></label>':''}
 <label>Ảnh minh họa<select id=pic><option value="kit">Áo đấu của tôi</option><option value="stands">Sân vận động</option><option value="">Chỉ văn bản</option></select></label>
 <small>Mỗi ngày một bài. Nội dung chỉ hiển thị trong game.</small><button class=cta>Đăng bài →</button></form>`+back(ad?3:0))
}
function publish(ad){
 let t=$('captionText').value.trim()
 if(!t){$('captionText').focus();return}
 if(postLimit()||ad&&!M().ad)return
 let m=M(),topic=ad?3:$('topic').selectedIndex,angry=topic===2,start=m.fans,tag=$('tag82')?.value
 let gain=impact(Math.round((pro()?90:12)*(1+m.rep/100)*[1,1.4,3,.7][topic]),[1,2,-3,-1][topic],[-2,-5,20,3][topic],[2,0,-4,0][topic],1)
 social(g.name,(ad?'#QuảngCáo • '+networks[m.ad.brand][0]+'\n':'')+t,angry?-1:1,$('pic').value,true,['Chờ xem thành quả trên sân nhé!','Cảm ơn vì luôn nhớ đến khán giả.','Hẹn trên sân xem ai hơn ai!','Có mẫu nào dành cho cổ động viên không?'][topic])
 const viral=feed82.afterPost(m.feed[0],topic,tag?+tag:-1)
 offPitch.shift(angry?10:ad?4:-3,angry?3:1)
 m.lastPost=g.day;m.posts++
 if(angry)controversy('Bài thách đấu của bạn khiến cổ động viên đối phương phản ứng.')
 let message=ad?finishAd():'Bài mới • '+change(m.fans-start)+' người theo dõi'+(viral?' • 🔥 Bài đang lan truyền':'')
 note(message);render();hub(0,message)
}
function likeIt(id,one=false){
 let p=M().feed.find(x=>x.id===id);if(!p)return
 p.liked=!p.liked;war197.like(p);save()
 let b=$('heart'+id);if(!b)return
 if(p.liked&&p.war197)b.closest('article')?.querySelector('.warHint')?.remove()
 b.classList.toggle('liked',p.liked);b.textContent=(p.liked?'♥ ':'♡ ')+digits(p.likes+Number(p.liked))
}
function comments(id){
 let p=M().feed.find(x=>x.id===id);if(!p)return
 modal('Bình luận',postCard(p,true)+p.comments.map((c,i)=>`<div class=log><small class="${c.neg?'warm':'mint'}">${esc(c.name)}${c.verified?' <i class=tick82>✓</i>':''} • ${c.side?({buy:'CĐV muốn mua',home:'CĐV nhà',neutral:'Trung lập'})[c.side]:Number.isInteger(c.seg)?press81.segments[c.seg][0]:c.verified?feed82.kindName(c.kind):c.neg?'Chỉ trích':'Ủng hộ'}</small><div>${esc(c.msg)}</div>${c.reply?'<p class=response>Bạn • '+esc(c.reply)+'</p>':g.retired||p.replied||L()?.live?'':'<button class="tiny response" onclick="replyTo('+id+','+i+')">Phản hồi</button>'}</div>`).join('')+heat201.html(p)+storm202.html(p)+back(0))
}
function replyTo(id,i){
 let c=M().feed.find(x=>x.id===id).comments[i]
 const clap=c.neg&&Number.isInteger(c.seg)
 modal('Trả lời '+esc(c.name),'<p class=box>'+esc(c.msg)+'</p>'+choice(esc(feed82.replyText(c,0)),'+1 uy tín • −2 tranh cãi'+(Number.isInteger(c.seg)?' • Nhóm này thêm thiện cảm':''),'sendReply('+id+','+i+',0)')+choice(esc(feed82.replyText(c,1)),'+5 tranh cãi • +2 tinh thần','sendReply('+id+','+i+',1)')+(clap?choice(esc(feed82.replyText(c,2)),'Đá xoáy • +10 tranh cãi • Có thể lan truyền • Nhóm này ác cảm hơn','sendReply('+id+','+i+',2)'):'')+'<p>Mỗi bài cho phép phản hồi một lần.'+(c.lang==='en'?' Bạn trả lời bằng tiếng Anh vì người bình luận là khán giả nước ngoài.':'')+'</p>'+back(0))
}
function sendReply(id,i,k){
 let p=M().feed.find(x=>x.id===id)
 const c=p?.comments[i]
 if(!c||p.replied||g.retired||L()?.live||k===2&&!(c.neg&&Number.isInteger(c.seg)))return
 c.reply=feed82.replyText(c,k)
 p.replied=true;impact(k===2?20:k?12:4,k===2?0:k?0:1,k===2?10:k?5:-2,0,k?2:0)
 feed82.replied(p,c,k)
 render();comments(id)
}
function graphic(p){if(p.meme152)return buzz152.memeArt(p);if(p.clip171)return goal171.art(p);if(Number.isInteger(p.asset)&&goods[p.asset]&&Number.isInteger(p.paint))return artItem(p.asset,p.paint);
 if(!p.art)return ''
 let kit=p.art==='kit'
 return `<div class="poster ${kit?'jersey':''}"><svg viewBox="0 0 360 135" width="100%" role="img" aria-label="Minh họa ${kit?'áo đấu':'sân vận động'}">
 <circle cx="275" cy="47" r="31" fill="#ffeab5"/><path fill="#21395a" d="M0 22Q175 120 360 28V135H0Z"/>
 ${[0,7,14,21].map((y,i)=>'<path d="M0 '+(32+y)+'Q175 '+(119+y*.45)+' 360 '+(39+y)+'" stroke="'+(i%2?'#ffca92':'#99cde8')+'" stroke-width="3" fill="none" stroke-dasharray="3 3 1 3"/>').join('')}
 <path d="M0 64Q170 119 360 67V135H0Z" fill="#13585c"/><path d="M0 111H360M180 90V135" stroke="#bdeedf" opacity=".7"/><ellipse cx="180" cy="111" rx="52" ry="10" stroke="#bdeedf" fill="none"/>
 ${kit?`<path d="M159 14L131 26L114 58L141 70L145 59V125H215V59L219 70L246 58L229 26L201 14Q180 34 159 14Z" fill="${p.colour}" stroke="#fff9" stroke-width="2"/><path d="M159 14Q180 40 201 14M120 50L142 60M239 50L218 60" fill="none" stroke="#fff8" stroke-width="4"/><text x="180" y="95" font-family="Arial" font-size="52" fill="${p.colour==='#e4efff'?'#14254b':'white'}" font-weight="bold" text-anchor="middle">${p.no}</text>`:''}
 </svg>${p.art==='result'?'<b>'+esc(p.text.split('. ')[0])+'</b>':''}</div>`
}
function postCard(p,single=false){
 return `<article class="post${p.viral?' viral82':''}"><div class=byline><b>${esc(p.author.slice(0,1))}</b><div><b>${esc(p.author)}</b>${feed82.badges(p)}<br><small>${p.date} • ${esc(p.club)}</small></div></div>
 <p>${esc(p.text)}</p>${p.tags?.length?'<p class=tags82>'+p.tags.map(esc).join(' ')+'</p>':''}${graphic(p)}
 <div class=tools><button class="${p.liked?'liked':''}" id="heart${p.id}" onclick="likeIt(${p.id})" aria-label="Thích bài viết">${p.liked?'♥':'♡'} ${digits(p.likes+Number(p.liked))}</button>${feed82.stats(p)}${single?'':'<button onclick="comments('+p.id+')">'+(p.comments.length+Number(!!p.replied))+' bình luận ›</button>'}</div>${war197.button(p)}</article>`
}
function newsCard(p){
 return `<button class=story onclick="readStory(${p.id})"><small>${p.seen?'':'● '}${esc(p.tag)}${p.lang==='en'?' <i class=lang81>EN</i>':''} • ${p.date}</small><h3>${esc(p.headline)}</h3><div>${esc(p.body)}</div>${press151.chips(p)}</button>`
}
function readStory(id){
 let p=M().news.find(n=>n.id===id);if(!p)return
 p.seen=true;save()
 modal('Bản tin 90′',`<div class=article><p class=tag>${esc(p.tag)} • ${p.date}</p><h1>${esc(p.headline)}</h1><p>${esc(p.body)}</p>${p.quote?'<blockquote>'+esc(p.quote)+'</blockquote>':''}${press151.table(p)}<small>${p.outlet!=null?esc(p.tag)+' • '+(p.lang==='en'?'Báo quốc tế':'Báo trong nước'):'Ban thể thao'} • ${esc(p.club)}</small></div>${heat201.story(p)}${opinionComments(p)}`+back(1))
}
function back(tab){return '<button class="tiny goBack" onclick="hub('+tab+')">← '+channels[tab]+'</button>'}
function pressDesk(){
 let m=M()
 return (g.retired?'':L()?.live?'<p>Trận đấu đang diễn ra.</p>':questions().map((q,i)=>choice(esc(q.tag),esc(q.text),'interview('+i+')')).join('')||'<p>Đã trả lời hết câu hỏi. Hẹn gặp lại sau trận tới.</p>')+
 '<p class=tag>PHÁT BIỂU GẦN ĐÂY</p>'+m.answers.map(([tag,s])=>'<div class=log><small>'+esc(tag)+'</small><p>“'+esc(s)+'”</p></div>').join('')
}
function hub(tab=0,msg=''){
 let m=M();m.unread[tab]=false;render()
 let contents
 if(tab===0)contents='<button class="prof180btn" onclick="profile180.open()">👤 Trang cá nhân'+(profile180.verified()?' ✔':'')+'</button>'+(g.retired?'':`<button class=cta onclick="compose()" ${postLimit()?'disabled':''}>${postLimit()||'＋ Đăng bài mới'}</button>`)+storm202.strip()+feed82.strip()+buzz152.strip()+m.feed.map(p=>postCard(p)).join('')
 if(tab===1)contents='<div class=filter81>'+[['','Tất cả'],['vi','Trong nước'],['en','Quốc tế']].map(([k,s])=>'<button class="'+(newsLang81===k?'current':'')+'" onclick="newsLang81=\''+k+'\';press151.reset();hub(1)">'+s+'</button>').join('')+'</div>'+(press151.list(m.news.filter(p=>!newsLang81||(p.lang||'vi')===newsLang81))||'<p>Chưa có bài viết nào.</p>')
 if(tab===2)contents=pressDesk()
 if(tab===3)contents=g.retired?'<p>Thu nhập quảng cáo • '+pounds(m.paid)+'</p>':ads()
 modal(mediaTitles[tab],`<div class=media><div class=buzz><button class=bare onclick="audience()"><b>${digits(m.fans)}</b>Người theo dõi ›</button><div><b>${m.rep}</b>Uy tín</div><div><b class=warm>${m.heat}</b>Tranh cãi</div><button class=bare onclick="opinion.open()"><b class="${opinion.pulse()<0?'warm':''}">${change(opinion.pulse())}</b>Dư luận ›</button></div>
 <nav>${channels.map((s,i)=>`<button class="${tab===i?'current':''}" onclick="hub(${i})">${s}</button>`).join('')}</nav>
 ${msg?'<p class=mint>'+esc(msg)+'</p>':''}${contents}</div>`)
}


// Chụp dữ liệu trước khi đổi giải, xóa lịch đấu và cập nhật danh tiếng.
function signingContext(buy=false){
 const parent=buy?g.deal?.parent:null
 return {
  club:parent?teams[parent.country][parent.id]:homeClub(),
  colour:parent?kits[parent.country][parent.id]:paint[L().team],
  country:parent?.country??pro(),city:parent?town(parent.country,parent.id):here(),
  form:matches71().length?formLevel():null,rep:M().rep,price:pro()?value():0
 }
}
function signingPosts(old,kind,fee){
 const club=homeClub(),name=g.name,loan=kind==='loan'||kind==='wloan'
 const back=kind==='return'||kind==='recall',buy=kind==='buy',first=kind==='first'
 const derby=old.country&&old.country===pro()&&old.city===here()
 const academy=first&&g.deal.yt
 const price=fee?pounds(fee):'',term=g.deal.years+' mùa'
 const terms=loan?(kind==='wloan'?'đến hết mùa':'một mùa')+(fee?' • Phí mượn '+price:'')
  :back?'':('Hợp đồng '+term+(first?'':fee?' • Phí chuyển nhượng '+price:' • Chuyển nhượng tự do'))
 const goodbye=loan?name+' sẽ khoác áo '+club+' theo dạng cho mượn '+terms+'. Hẹn ngày trở lại!'
  :back?'Cảm ơn '+name+'! Thời gian cho mượn đã kết thúc. Chúc bạn thành công khi trở về '+club+'.'
  :'Cảm ơn '+name+' vì những ngày tháng cùng '+old.club+'! Chúc bạn thành công tại '+club+'.'
 const welcome=back?'Chào mừng '+name+' trở về từ '+old.club+(kind==='recall'?' trước hạn!':'!')
  :buy?club+' chính thức mua đứt '+name+' từ '+old.club+' sau thời gian cho mượn!'
  :academy?'Chào mừng '+name+' từ '+old.club+' gia nhập học viện '+club+'!'
  :'Chào mừng '+name+' đến với '+club+' từ '+old.club+(loan?' theo dạng cho mượn '+terms:'')+'!'
 function post(out,text){
  const author=out?old.club:club
  social(author,text,1,'kit')
  const p=M().feed[0],names=talk184.names.vi
  Object.assign(p,{club:author,colour:out?old.colour:p.colour,verified:true,lang:'vi',
   signing:{kind,out},comments:[],views:p.likes*14,shares:Math.round(p.likes*.06)})
  function fan(msg,neg=false){
   p.comments.push({name:names[(p.id*7+p.comments.length)%names.length],msg,neg})
  }
  if(out){
   fan(loan?'Mong bên '+club+' cho cậu đá chính thường xuyên.':back?'Tiếc quá, muốn giữ cậu ấy thêm một mùa nữa!':
    academy?'Chúc cậu học hỏi được thật nhiều ở học viện mới!':first?'Từ sân trẻ lên đội chuyên nghiệp rồi, tự hào quá!':'Lần tới gặp lại, khán đài '+author+' vẫn sẽ vỗ tay cho cậu.')
   if(buy)fan('Thế là hết hy vọng đón cậu ấy về rồi.',true)
  }else{
   fan(academy?'Mong sớm thấy cậu được đôn lên đội một!':back?'Cuối cùng cũng được thấy số '+g.no+' trở lại!':buy?'Chờ mãi tin này, giờ thì ký hẳn rồi!':
    loan?'Mong hết hạn mượn đội mình giữ được cậu ấy.':'Áo số '+g.no+' in tên '+name+' bao giờ mở bán vậy?')
  }
  if(derby)fan(out?'Bao nhiêu đội mà lại chọn đối thủ cùng thành phố sao?':'Trận derby tới gặp '+old.club+' sẽ nóng lắm đây!',out)
  else if(old.country&&old.country===pro()&&!back&&!loan)fan(out?'Lượt tới gặp '+club+' ai kèm cậu ấy đây?':'Quen giải rồi, chắc sẽ bắt nhịp nhanh thôi.')
  if(!loan&&!back&&!first){
   const high=fee>old.price*1.2||fee>=80000000
   if(!fee)fan(out?'Để cậu ấy đi miễn phí, tiếc thật.':'Không mất phí chuyển nhượng, quá hời!',out)
   else if(high)fan(out?'Thu về '+price+' thì phải đầu tư lại vào đội hình nhé!':price+' cho một cầu thủ, liệu có đáng không?',!out)
   else fan(out?'Với '+price+' liệu tìm được người thay thế không?':'Với giá '+price+' thì đáng để chờ xem trận ra mắt.',out)
  }
  if(old.form>=7.5)fan(out?'Đang đá hay thế mà phải chia tay!':'Giữ được phong độ '+old.form.toFixed(1)+' điểm gần đây là ngon rồi.',out)
  else if(old.form!=null&&old.form<6.5)fan(out?'Mong đổi môi trường sẽ giúp cậu tìm lại phong độ.':'Mấy trận gần đây hơi đuối, mong ban huấn luyện có cách.',!out)
  if(g.age<=23&&g.pot-ovr()>=10)fan(out?'Mới '+g.age+' tuổi, còn tiến xa lắm. Cố lên!':'Cho cậu ấy thời gian nhé, tiềm năng còn lớn lắm.')
  else if(g.age>=32)fan(out?'Cảm ơn người đàn anh trong phòng thay đồ.':'Kinh nghiệm quý đấy, chỉ lo thể lực khi đá liên tục.',!out)
  if(old.rep>=75)fan(out?'Sẽ nhớ tiếng cả sân gọi tên '+name+'!':'Có tên tuổi lớn thế này, trận tới chắc kín sân!')
  fan(ovr()>=80?(out?'Chất lượng như thế, tìm người thay đâu dễ!':'Đẳng cấp này đủ sức cạnh tranh suất đá chính ngay!'):
   (out?'Hẹn gặp lại trên sân nhé, '+name+'!':'Để xem cậu ấy cạnh tranh vị trí thế nào đã.'),ovr()>=80?out:!out)
 }
 post(true,goodbye)
 post(false,welcome+' 👕 Số '+g.no+(!back&&!loan?' • '+terms:''))
}
