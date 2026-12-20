// V0.7.7 — Keep the off-pitch rules together in the portable HTML.
const offPitch=(()=>{
 const stories=[
  {title:'Một cuộc gọi về nhà',text:'Mẹ muốn cả nhà cùng xem lại đoạn phim đầu tiên bạn đá bóng. Một kênh thể thao cũng xin đăng clip này.',
   who:()=>person(1),options:[
    ['Giữ riêng cho gia đình',{pressure:-12,joy:5,bond:5}],
    ['Cùng mẹ kể chuyện trên sóng',{fans:240,rep:3,pressure:6,bond:2}]]},
  {title:'Cánh cửa chuyển nhượng',text:'Một phóng viên hỏi về tin bạn sắp rời đội. HLV muốn biết ý định của bạn trước buổi tập.',
   when:()=>pro(),options:[
    ['Khẳng định cam kết với CLB',{coach:4,rep:2,pressure:-5}],
    ['Để ngỏ khả năng ra đi',{fans:550,heat:12,coach:-4,confidence:6}]]},
  {title:'Căng thẳng trong phòng thay đồ',text:'Một đồng đội nói bạn thường giữ bóng quá lâu. Đoạn ghi âm đang lan truyền.',
   who:()=>mates()[0],options:[
    ['Hẹn tập phối hợp riêng',{bond:8,coach:3,pressure:-6}],
    ['Đáp trả trên mạng',{bond:-8,heat:15,fans:380,confidence:5}]]},
  {title:'Bức ảnh bị cắt ghép',text:'Một bức ảnh cũ khiến nhiều người tưởng bạn dự tiệc ngay trước trận. CĐV đang yêu cầu lời giải thích.',
   options:[
    ['Công bố ảnh gốc và ngày chụp',{heat:-14,rep:4,pressure:5}],
    ['Tắt thông báo và tập trung nghỉ ngơi',{pressure:-14,joy:4,heat:5}]]},
  {title:'Một tối không máy quay',text:'Người thương muốn có buổi tối riêng tư. Một tạp chí lại muốn hai người cùng lên trang bìa.',
   who:()=>partner(),options:[
    ['Dành tối nay cho nhau',{bond:7,joy:6,pressure:-8}],
    ['Nhận lời chụp hình',{fans:420,bond:-5,pressure:8}]]},
  {title:'Lịch quay dày đặc',text:'Người đại diện đề xuất thêm một buổi ghi hình để nâng giá hợp đồng tiếp theo.',
   when:()=>g.agent>0,options:[
    ['Nhận lời ghi hình',{agent:10,fans:320,pressure:12}],
    ['Ưu tiên thời gian hồi phục',{agent:-4,joy:4,pressure:-10}]]},
  {title:'Thử thách trước ống kính',text:'CĐV muốn bạn cam kết đạt ít nhất 7 điểm trong lần ra sân tiếp theo. Giữ lời được thêm 600 người theo dõi và 5 uy tín. Lỡ hẹn mất 200 người theo dõi và 3 uy tín.',
   when:()=>!!L()&&!state().pledge,options:[
    ['Nhận thử thách',{confidence:8,pressure:14,pledge:true}],
    ['Chỉ hứa sẽ chơi hết mình',{pressure:-6,coach:2}]]},
  {title:'Lời mời từ sân bóng cũ',text:'Các em nhỏ ở quê mời bạn hướng dẫn một buổi tập. Bạn cũng có thể gửi video động viên.',
   options:[
    ['Trực tiếp hướng dẫn',{rep:5,joy:6,pressure:4}],
    ['Gửi video kỹ thuật',{fans:150,confidence:4}]]}
 ]
 const state=()=>g.offPitch
 const eligible=s=>(!s.when||s.when())&&(!s.who||s.who())
 function sync(){
  const d=g.day
  const s=g.offPitch??={confidence:55,pressure:25,trust:[50,50,50],day:d,next:d,event:-1,last:-1,rest:-1,pledge:false,log:[]}
  const elapsed=Math.max(0,d-s.day)
  if(elapsed){
   s.pressure=Math.max(0,s.pressure-Math.min(15,elapsed))
   s.confidence+=Math.sign(55-s.confidence)*Math.min(elapsed,Math.abs(55-s.confidence))
   s.day=d
  }
  if(s.event>=0&&!eligible(stories[s.event]))s.event=-1
  if(d>=s.next){
   const pool=stories.map((_,i)=>i).filter(i=>i!==s.last&&eligible(stories[i]))
   s.event=g.retired?-1:pick(pool);s.last=s.event;s.next=d+7
  }
 }
 function shift(pressure,confidence=0){
  const s=state()
  if(!s)return
  s.pressure=clamp(s.pressure+pressure)
  s.confidence=clamp(s.confidence+confidence)
 }
 function bonus(){
  const s=state()
  if(!s)return 0
  return Math.max(-5,Math.min(5,Math.round((s.confidence-55+25-s.pressure+(R().joy-70)*.5-M().heat*.3)/15)))
 }
 function log(text){
  const a=state().log
  a.unshift(stamp()+' • '+text);a.length=Math.min(12,a.length)
 }
 function result(rating){
  const s=state(),good=rating>=7
  shift(good?-7:6,good?9:-5)
  if(s.pledge){
   s.pledge=false
   impact(good?600:-200,good?5:-3,good?-6:9)
   const msg=(good?'Giữ lời':'Lỡ hẹn')+' với CĐV • '+rating+'/10'
   social('Khán đài',msg,good?1:-1,'',false,good?'Đã hứa là làm được!':'Trận sau cố lên nhé!')
   const post=M().feed[0]
   log(msg);article('Thử thách',msg,g.name+' đã nhận mục tiêu 7 điểm trước lần ra sân này.')
   voice200.offPitch(good?'pledgeKeep':'pledgeMiss',[post,M().news[0]],good?.2:.55,'',post.comments[0])
  }
 }
 const labels={fans:'người theo dõi',rep:'uy tín',heat:'tranh cãi',coach:'HLV',pressure:'áp lực',confidence:'tự tin',joy:'hạnh phúc',bond:'thân thiết',agent:'tin cậy'}
 const describe=o=>Object.keys(labels).filter(k=>o[k]).map(k=>change(o[k])+' '+labels[k]).join(' · ')
 const locked=()=>g.retired||!!L()?.live
 function decide(id,i){
  const s=state(),story=stories[id]
  if(locked()||id!==s.event||!story?.options[i]||!eligible(story))return
  const [line,o]=story.options[i],p=story.who?.()
  s.event=-1
  shift(o.pressure||0,o.confidence||0)
  happy(o.joy||0)
  if(p){bond(p,o.bond,o.bond);remember(p,line)}
  if(o.agent)s.trust[g.agent]=clamp(s.trust[g.agent]+o.agent)
  if(o.pledge)s.pledge=true
  if(o.fans||o.heat||o.rep){
   article('Ngoài sân cỏ',story.title,g.name+' • '+line)
   social('Bên đường biên',g.name+' • '+story.title+' — '+line,o.heat>0?-1:1)
   // V0.20.0: bình luận bàn đúng câu chuyện và lựa chọn của bạn.
   voice200.offPitch(id+'-'+i,[M().feed[0],M().news[0]],o.heat>0?.55:.2,p?.name||'')
  }
  impact(o.fans,o.rep,o.heat,o.coach)
  lifeEvent(story.title+' • '+line);log(line+' • '+describe(o))
  note(line);render();open()
 }
 function pause(){
  const s=state()
  if(locked()||s.rest===g.day||g.h>=22||(L()?gameDay():g.day===7))return
  s.rest=g.day;g.h++;shift(-10,3);log('Nghỉ mạng xã hội • −10 áp lực · +3 tự tin')
  render();open()
 }
 function link(){
  return '<button class="pulse77" onclick="offPitch.open()"><span>'+(state().event>=0?'● ':'')+'Ngoài sân cỏ</span><small>Áp lực '+state().pressure+' · Tự tin '+state().confidence+' ›</small></button>'
 }
 function open(){
  const s=state(),story=stories[s.event],p=story?.who?.(),busy=locked()
  modal('Ngoài sân cỏ',`<div class="mind77">
   <div class=row>${metric('Tự tin',s.confidence)}${metric('Áp lực',s.pressure)}${metric('Hạnh phúc',R().joy)}</div>
   <p>Xác suất xử lý thành công <b>${bonus()?change(bonus())+' điểm phần trăm':'không đổi'}</b></p>
   <small>Tự tin và hạnh phúc giúp bạn chơi tốt hơn. Áp lực và tranh cãi kéo giảm hiệu quả, tối đa ±5 điểm phần trăm.</small>
   ${s.pledge?'<p>Đã hứa với CĐV • Đạt 7/10 ở lần ra sân tới.</p>':''}</div>`+
   (story?`<div class=box><small class=mint>CHUYỆN TRONG TUẦN · CÒN ${s.next-g.day} NGÀY</small><h2>${story.title}</h2>
   <p>${p?esc(p.name)+' • ':''}${story.text}</p>${story.options.map(([line,o],i)=>choice(line,describe(o),'offPitch.decide('+s.event+','+i+')',busy)).join('')}</div>`:
   '<p>Câu chuyện mới sau '+(s.next-g.day)+' ngày.</p>')+
   choice('Nghỉ mạng xã hội','1 giờ • −10 áp lực · +3 tự tin • Một lần mỗi ngày ngoài ngày đấu','offPitch.pause()',busy||s.rest===g.day||g.h>=22||(L()?gameDay():g.day===7))+
   (g.agent?'<p>'+agents[g.agent][0]+' • Tin cậy '+s.trust[g.agent]+'/100 · Giá hợp đồng quảng cáo '+change(agentBonus())+'%</p>':'')+
   '<div class=row><button onclick="hub(0)">Mạng XH</button><button onclick="hub(2)">Họp báo</button><button onclick="hub(3)">Tài trợ</button><button onclick="fx84.open()">Tác động</button><button onclick="charity183.open()">Quỹ</button></div>'+
   '<p class=tag>NHẬT KÝ</p>'+s.log.map(t=>'<div class=log>'+esc(t)+'</div>').join(''))
 }
 function agentBonus(){return g.agent?Math.round((state().trust[g.agent]-50)/5)||0:0}
 function validate(p,version){
  const s=p.offPitch
  if(s===undefined&&version<77)return
  const valid=n=>Number.isInteger(n)&&n>=0&&n<=100
  if(!s||!Array.isArray(s.trust)||s.trust.length!==3||![s.pressure,s.confidence,...s.trust].every(valid)
   ||![s.day,s.next,s.rest].every(Number.isSafeInteger)||s.day!==p.day||s.rest< -1||s.rest>p.day||s.next<p.day||s.next>p.day+7
   ||![s.event,s.last].every(n=>Number.isInteger(n)&&n>=-1&&n<stories.length)||typeof s.pledge!=='boolean'
   ||!Array.isArray(s.log)||s.log.length>12||!s.log.every(t=>typeof t==='string'&&t.length<=500))throw Error()
 }
 return {sync,shift,bonus,result,link,open,decide,pause,agentBonus,validate}
})()

