// V0.18.1 • Ăn mừng bàn thắng.
// Khi bạn ghi bàn trong trận (engine V0.9), màn hình sau pha bóng cho chọn kiểu ăn mừng. Mô phỏng nhanh thì dùng kiểu mặc định.
// Mỗi kiểu có tác động riêng tới người theo dõi, các nhóm khán giả, uy tín, tranh cãi và niềm tin HLV.
// Bối cảnh: gặp CLB cũ (có thể không ăn mừng để tôn trọng), derby và đội của kình địch (đá xoáy bị khuếch đại).
// Dùng một kiểu từ 5 lần trở lên, nhiều nhất trong các kiểu, thì thành ăn mừng thương hiệu: thêm người theo dõi, hashtag riêng, fan nhí bắt chước.
// Sau trận, mạng xã hội đăng ảnh ăn mừng đáng chú ý nhất. Đá xoáy và không ăn mừng trước đội cũ có thể lên báo.
// g.celeb181 = {def: kiểu mặc định, resp: tự không ăn mừng trước CLB cũ, cnt: [số lần mỗi kiểu], sig: kiểu thương hiệu (-1 chưa có),
//               cur: {k: khóa trận, l: [[phút, kiểu, bối cảnh]]}, pend: phút bàn đang chờ chọn (-1 không có), n: số bài ảnh}
const celeb181=(()=>{
 const sigMin=5
 // [tên, tên tiếng Anh, biểu tượng, mô tả lựa chọn]
 const list=[
  ['Chạy về khán đài CĐV nhà','Sprint to the home fans','📣','CĐV nhà phấn khích'],
  ['Trượt gối ăn mừng','Knee slide','🛷','Khán giả trung lập thích thú'],
  ['Chỉ tay lên trời tri ân gia đình','Point to the sky for family','☝️','Khán giả Việt Nam xúc động'],
  ['Ôm đồng đội','Team huddle','🤝','HLV và phòng thay đồ hài lòng'],
  ['Nhào lộn trên không','Backflip','🤸','Pha ăn mừng dễ thành clip lan truyền'],
  ['Suỵt khán đài đối phương','Shush the away end','🤫','Gây bão, CĐV đối thủ nổi giận, báo lá cải thích'],
  ['Không ăn mừng','No celebration','🙏','Tôn trọng, hợp nhất khi gặp đội bóng cũ']
 ]
 const TAUNT=5,QUIET=6
 const fresh=()=>({def:0,resp:true,cnt:list.map(()=>0),man:list.map(()=>0),sig:-1,cur:{k:'',l:[]},pend:-1,n:0})
 const state=()=>{const s=g.celeb181??=fresh();s.man??=list.map(()=>0);return s}
 const key=()=>'d'+g.day
 const seed=s=>[...String(s)].reduce((x,ch)=>x*31+ch.charCodeAt(0)>>>0,13)
 const pick=(arr,s)=>arr[seed(s)%arr.length]
 // Bối cảnh trận: 1 gặp CLB cũ, 2 derby hoặc đội của kình địch, 0 bình thường.
 function context(a){
  const s=a?.track;if(!s)return 0
  const opp=s.tn?.[1],former=opinion.state()?.former
  if(former&&opp===former||loyalty215.former(opp))return 1
  const r=g.rival160&&rival160.find?.(g.rival160.id)
  if(s.derby||r&&r.c===pro()&&clubs[r.t]===opp)return 2
  return 0
 }
 // Bàn thắng của bạn vừa xảy ra trong pha cuối cùng?
 const scored=(a,p)=>!!p&&p.ok!==undefined&&String(p.msg||'').includes('⚽ '+g.name)
 // Gọi trong matchEngine.choose sau mỗi pha. Trả về true nếu cần hỏi người chơi.
 function after(a,auto){
  const s=state(),p=a?.track?.plays?.at(-1)
  if(s.pend>=0)apply(a,auto?auto_(a):s.def,true)
  if(!scored(a,p))return false
  if(s.cur.k!==key())s.cur={k:key(),l:[]}
  s.pend=p.minute
  if(auto){apply(a,auto_(a),true);return false}
  return true
 }
 // Lựa chọn tự động: kiểu mặc định; gặp CLB cũ và đang bật tôn trọng thì không ăn mừng; không tự đá xoáy.
 function auto_(a){
  const s=state(),c=context(a)
  if(c===1&&s.resp)return QUIET
  return s.def===TAUNT?0:s.def
 }
 const sig=()=>state().sig
 // Áp dụng lựa chọn cho bàn đang chờ.
 function apply(a,i,quiet=false){
  const s=state();if(s.pend<0||!list[i])return
  const c=context(a),m=s.pend
  s.pend=-1
  s.cnt[i]++
  if(!quiet)s.man[i]++
  s.cur.l.push([m,i,c]);if(s.cur.l.length>12)s.cur.l.shift()
  const big=pro()?1:.1,signature=i===s.sig
  const o=opinion.state(),mood=(seg,d)=>{if(o)opinion.mood(seg,d)}
  const x=signature?1.5:1
  if(i===0){impact(300*big*x,0,0);mood(0,2)}
  if(i===1){impact(400*big*x,0,0);mood(4,1)}
  if(i===2){impact(250*big*x,1,0);mood(3,2)}
  if(i===3){impact(150*big*x,0,0,1);mood(0,1)}
  if(i===4){impact(500*big*x,0,0);mood(4,2)}
  if(i===TAUNT){const k=c===2?2:1;impact(600*big*x*k,-1,6*k);mood(2,-4*k);mood(4,1);if(c===1&&o?.former===a.track?.tn?.[1])mood(1,-10)}
  if(i===QUIET){if(c===1){impact(200*big,2,-2);if(o?.former===a.track?.tn?.[1])mood(1,6);mood(4,1)}else{impact(-80*big,0,0);mood(0,-1)}}
  // Ăn mừng thương hiệu: kiểu bạn tự chọn nhiều nhất, từ 5 lần, không phải đá xoáy hay không ăn mừng.
  const top=s.man.reduce((b,n,j)=>j<TAUNT&&n>s.man[b]?j:b,0)
  if(s.man[top]>=sigMin&&s.sig!==top&&top<TAUNT){
   s.sig=top
   note('🌟 '+list[top][0]+' đã thành kiểu ăn mừng thương hiệu của bạn. Fan bắt đầu bắt chước khắp nơi.')
   impact(0,2,0)
  }
  if(!quiet)save()
 }
 // Màn hình sau bàn thắng: thêm lựa chọn ăn mừng.
 function prompt(a,mode){
  const c=context(a),s=state()
  const hint=c===1?'<p class=warm>Bạn vừa ghi bàn vào lưới đội bóng cũ.</p>':c===2?'<p class=warm>Trận cầu nóng: mọi hành động đều bị soi.</p>':''
  // V0.20.10: Trực tiếp 2D gắn sự kiện qua data-cel thay cho onclick.
  return '<p class=tag>BẠN ĂN MỪNG THẾ NÀO?</p>'+hint+list.map(([name,,icon,info],i)=>{
   const b=choice(icon+' '+name+(i===s.sig?' ★':''),info+(i===s.sig?' • Thương hiệu của bạn':''),mode==='live'?'':'celeb181.choose('+i+')')
   return mode==='live'?b.replace('<button ','<button data-cel="'+i+'" '):b
  }).join('')
 }
 function choose(i){
  const a=L()?.live;if(!a)return
  apply(a,i)
  const p=a.track.plays.at(-1)
  render()
  modal(clock81(p.minute)+' • '+list[i][2]+' '+list[i][0],board(a.us+' – '+a.them)+'<div class=hero78><small>ĂN MỪNG</small><h2>'+list[i][2]+'</h2>'+esc(line(i,context(a),'vi'))+'</div><button class=cta onclick="fixture()">'+(a.i===a.times.length?'Kết thúc trận':'Pha tiếp theo')+' →</button>')
 }
 const clock81=m=>m+'′'
 // ---------- Chữ ----------
 const T={
  say:{vi:[['Số {no} lao thẳng về khán đài, cả khu B nổ tung!'],['Một cú trượt gối dài cả chục mét trên mặt cỏ!'],['Số {no} chỉ tay lên trời, khoảnh khắc dành cho gia đình.'],['Cả đội ôm chầm lấy nhau, tinh thần tập thể tuyệt vời.'],['Một cú nhào lộn trên không, khán đài đứng bật dậy!'],['Số {no} đưa tay lên môi suỵt khán đài đối phương. Tiếng la ó vang khắp sân!'],['Không ăn mừng. Số {no} giơ tay xin lỗi khán đài.']],
   en:[['Number {no} sprints straight to the home end. Bedlam!'],['A knee slide that goes on forever!'],['Number {no} points to the sky. A moment for family.'],['The whole team piles on. What a spirit.'],['A backflip! The crowd is on its feet!'],['Number {no} shushes the away end. The boos are deafening!'],['No celebration. Number {no} raises both hands in respect.']]},
  acct:{vi:'Ống Kính Sân Cỏ',en:'Pitchside Lens'},
  post:{vi:'📸 {icon} {p} và màn ăn mừng "{name}" sau bàn thắng phút {m} • {line}',en:'📸 {icon} {p} celebrates with a {name} after scoring in minute {m} • {line}'},
  fans:{
   0:{vi:['Chạy về phía tụi tôi luôn 😭❤️','Khán đài B gào khản cổ'],en:['Came straight to us 😭❤️','Lost my voice in the home end']},
   1:{vi:['Trượt gối đẹp như phim','Cỏ sân nhà chắc mòn một vệt 😂'],en:['Knee slide straight out of a movie','That pitch will never recover 😂']},
   2:{vi:['Bố mẹ ở nhà chắc tự hào lắm 🥹','Khoảnh khắc làm tôi rưng rưng'],en:['Family must be so proud 🥹','Got a bit emotional there']},
   3:{vi:['Đội bóng đoàn kết thế này thì sợ gì ai','Ôm cả người kiến tạo, quá tình cảm'],en:['This squad is a family','Love the team spirit']},
   4:{vi:['Nhào lộn luôn hả trời 🤸','Vừa ghi bàn vừa làm xiếc 😂'],en:['A backflip?! 🤸','Goal and gymnastics 😂']},
   5:{vi:['Gắt quá số {no} ơi 🔥','Suỵt cả khán đài, đúng là gan','CĐV đội kia chắc tức lắm 😂'],en:['Absolute scenes 🔥','Shushing the whole away end, bold','Their fans are fuming 😂']},
   6:{vi:['Tôn trọng đội cũ, đẳng cấp con người','Không ăn mừng mà vẫn đẹp'],en:['Respect for the old club, class act','Classy without even celebrating']}},
  rival:{vi:['Vô lễ, không đáng mặt ngôi sao 😡','Lượt về chờ đấy!'],en:['Disrespectful. Not a real star 😡','Wait until the return fixture!']},
  former:{vi:['Cảm ơn đã nhớ đến chúng tôi ❤️','Vẫn yêu số {no} dù giờ là đối thủ'],en:['Thank you for remembering us ❤️','Still love number {no}, even as a rival']},
  signature:{vi:['Fan nhí cả nước đang tập kiểu ăn mừng này 😂','Kiểu ăn mừng thương hiệu, nhìn là biết số {no}'],en:['Every kid in the park is copying this now 😂','Trademark celebration. Instantly recognisable.']}
 }
 const fill=(s,v)=>s.replace(/\{(\w+)\}/g,(m,k)=>v[k]??m)
 function line(i,c,lang){return fill(T.say[lang][i][0],{no:g.no})}
 // ---------- Sau trận ----------
 // ctx = {line, club, comp, lang}
 function media(a,ctx){
  const s=state()
  if(s.pend>=0)apply(a,auto_(a),true)
  if(s.cur.k!==key()||!s.cur.l.length)return
  const l=s.cur.l;s.cur={k:'',l:[]}
  if(!M()||g.retired)return
  // Màn ăn mừng đáng chú ý nhất: đá xoáy > không ăn mừng trước đội cũ > thương hiệu > nhào lộn > còn lại.
  const rank=([,i,c])=>i===TAUNT?5:i===QUIET&&c===1?4:i===s.sig?3:i===4?2:1
  const best=[...l].sort((x,y)=>rank(y)-rank(x)||x[0]-y[0])[0],[m,i,c]=best,lang=ctx.lang,li=lang==='vi'?0:1
  // Ăn mừng thường chỉ lên ảnh khoảng 1/3 số trận để bảng tin không bị lặp.
  if(rank(best)<2&&seed(key()+'p')%3)return
  const v={p:g.name,no:g.no,icon:list[i][2],name:li?list[i][1].toLowerCase():list[i][0],m,line:ctx.line}
  social(T.acct[lang],fill(T.post[lang],v),i===TAUNT?0:1,'',false)
  const post=M().feed[0],names=lang==='vi'?fanNames:['Kev_1987','Ultras Ben','Sophie FC','Football Tom','Raj Gooner','Lena 9','Tactics Lab','Mo the Fan','Jake Hughes','Ana Silva']
  const at=seed(key()+i)
  const say=[...T.fans[i][lang].map(t=>[t,false])]
  if(i===TAUNT)say.push(...T.rival[lang].map(t=>[t,true]))
  if(i===QUIET&&c===1)say.push(...T.former[lang].map(t=>[t,false]))
  if(i===s.sig)say.push(...T.signature[lang].map(t=>[t,false]))
  const tag='#'+list[i][li].split(' ').map(w=>w[0].toUpperCase()+w.slice(1)).join('').replace(/[^\p{L}\p{N}]/gu,'')
  Object.assign(post,{celeb181:i,verified:true,likes:Math.round(post.likes*(i===TAUNT||i===4||i===s.sig?2.2:1.3)),tags:i===s.sig?[tag,'#'+g.name.replace(/[^\p{L}\p{N}]/gu,'')+'Celebration']:[tag],
   comments:say.slice(0,5).map(([t,neg],j)=>({name:names[(at+j*3)%10],msg:fill(t,{no:g.no}),neg,lang}))})
  post.views=Math.round(post.likes*16);post.shares=Math.round(post.likes*.06)
  if(i===TAUNT||i===4)post.viral=true
  s.n++
  if(i===TAUNT)article(lang==='vi'?'Tranh cãi • '+ctx.comp:'Controversy • '+ctx.comp,lang==='vi'?'Màn ăn mừng của '+g.name+' khiến khán đài dậy sóng':g.name+' celebration sparks fury',lang==='vi'?'Sau bàn thắng phút '+m+', số '+g.no+' quay về phía khán đài đối phương ra dấu suỵt. Ban tổ chức đang xem lại hình ảnh.':'After scoring in minute '+m+', number '+g.no+' turned to the away end with a finger on the lips. Officials are reviewing the footage.')
  if(i===QUIET&&c===1)article(lang==='vi'?'Tình người • '+ctx.comp:'Respect • '+ctx.comp,lang==='vi'?g.name+' không ăn mừng trước đội bóng cũ':g.name+' refuses to celebrate against former club',lang==='vi'?'Ghi bàn vào lưới đội cũ, số '+g.no+' giơ hai tay xin lỗi. Khán đài đội khách đáp lại bằng tràng pháo tay.':'Scoring against the old club, number '+g.no+' raised both hands in apology. The away end responded with applause.')
 }
 // ---------- Cài đặt ----------
 function view(){
  const s=state(),total=s.cnt.reduce((x,y)=>x+y,0)
  modal('Ăn mừng','<p>Kiểu mặc định dùng khi mô phỏng nhanh hoặc khi bạn bỏ qua lựa chọn. Tự chọn một kiểu từ '+sigMin+' lần, nhiều nhất trong các kiểu, để biến nó thành thương hiệu (mô phỏng nhanh không tính).</p>'+
   (s.sig>=0?'<p class=mint>🌟 Thương hiệu: '+list[s.sig][2]+' '+list[s.sig][0]+'</p>':'')+
   list.map(([name,,icon],i)=>'<div class="log row"><span>'+icon+' '+name+(i===s.def?' • <b class=mint>Mặc định</b>':'')+'</span><b>'+s.cnt[i]+'</b></div>').join('')+
   '<p class=tag>CHỌN KIỂU MẶC ĐỊNH</p>'+list.slice(0,TAUNT).map(([name,,icon],i)=>i===s.def?'':choice(icon+' '+name,'Đặt làm mặc định','celeb181.setDef('+i+')')).join('')+
   choice(s.resp?'✅ Không ăn mừng trước CLB cũ':'⬜ Không ăn mừng trước CLB cũ',s.resp?'Đang bật khi mô phỏng nhanh':'Đang tắt','celeb181.toggle()')+
   '<p>Tổng cộng '+total+' lần ăn mừng.</p><button class="tiny goBack" onclick="profile180.open()">← Trang cá nhân</button>')
 }
 function setDef(i){if(list[i]&&i<TAUNT){state().def=i;save()}view()}
 function toggle(){state().resp=!state().resp;save();view()}
 function validate(p){
  const s=p.celeb181;if(s===undefined)return
  const int=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi
  if(!s||typeof s!=='object'||!int(s.def,0,TAUNT-1)||typeof s.resp!=='boolean'||!Array.isArray(s.cnt)||s.cnt.length!==list.length||!s.cnt.every(n=>int(n,0,1e6))
   ||s.man!==undefined&&(!Array.isArray(s.man)||s.man.length!==list.length||!s.man.every(n=>int(n,0,1e6)))||!int(s.sig,-1,TAUNT-1)||!int(s.pend,-1,130)||!int(s.n,0,1e6)||!s.cur||typeof s.cur.k!=='string'||s.cur.k.length>60||!Array.isArray(s.cur.l)||s.cur.l.length>12
   ||!s.cur.l.every(x=>Array.isArray(x)&&x.length===3&&int(x[0],0,130)&&int(x[1],0,list.length-1)&&int(x[2],0,2)))throw Error()
 }
 const say=(i,a)=>line(i,context(a),'vi')
 return {after,apply,prompt,choose,media,view,setDef,toggle,validate,state,context,list,sig,say,auto:auto_}
})()
