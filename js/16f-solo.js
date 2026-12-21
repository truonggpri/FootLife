// V0.20.11 • Pha độc diễn.
// Thêm một nút ⚡ ở một pha chuyền hoặc rê bóng của bạn. Có 3 kiểu, mở khóa theo chỉ số con:
//  0 Độc diễn từ giữa sân (Rê bóng, Nhanh nhẹn, Tăng tốc, Thăng bằng): vượt người thứ nhất, vượt người thứ hai, đối mặt thủ môn.
//  1 Sút xa 40 mét (Sút xa, Lực sút): một cú sút, rất khó vào, vào thì là siêu phẩm.
//  2 Bứt tốc qua hậu vệ (Tăng tốc, Tốc độ): đua tốc độ với trung vệ, rồi đệm bóng.
// Mỗi trận tối đa 1 cơ hội. Tiền đạo khoảng 45% số trận, tiền vệ 38%, hậu vệ 12% (không có kiểu bứt tốc), thủ môn không có.
// Cơ hội chọn theo seed của trận lúc bắt đầu, lưu ở a.track.so = [ô trong bộ bài, kiểu, giai đoạn].
// Giai đoạn: 0 chưa dùng, 1 đang độc diễn, 2 ghi bàn, 3 thất bại, 4 nhả bóng cho đồng đội giữa chừng.
// Mỗi bước là một pha riêng chèn vào cùng phút, chỉ số pha ghi trong a.track.sx.
// Trượt thì mất điểm và HLV mất lòng tin. Thất bại 2 lần liền trở lên: báo chí và đồng đội chê ích kỷ.
// Ghi bàn: bài báo siêu phẩm, thêm người hâm mộ, điểm đẹp cao để tranh bàn thắng đẹp nhất mùa (goal171).
// g.solo211 = {n: số lần thử, ok: số bàn, f: số lần thất bại liên tiếp, sp: số siêu phẩm sút xa}.
const solo211=(()=>{
 const K=5,CHANCE=[45,38,12,0]
 const KINDS=[
  {name:'Độc diễn từ giữa sân',icon:'🌪️',stats:[[1,4],[4,6],[4,0],[4,3]],need:64,steps:3,x:[46,60,74,86],
   start:['Bạn nhận bóng ở giữa sân, trước mặt là cả hàng thủ. Bạn quyết định tự đi bóng!','{me} picks it up in midfield and decides to go it alone!']},
  {name:'Sút xa 40 mét',icon:'🚀',stats:[[0,2],[0,6]],need:66,steps:1,x:[62]},
  {name:'Bứt tốc qua hậu vệ',icon:'⚡',stats:[[4,0],[4,1]],need:66,steps:2,x:[58,76,88],
   start:['Đường chọc khe vượt qua đầu trung vệ, bạn tăng tốc lao theo!','A ball over the top and {me} is off to the races!']}]
 // Bước của từng kiểu: [lời dẫn, [nhãn, tỉ lệ gốc, chỉ số con] × 3, kiểu pha]. Bước cuối là dứt điểm.
 const STEPS=[
  [['Tiền vệ đối phương lao vào áp sát.',[['Đảo chân qua người',52,[[1,4],[4,6]]],['Xâu kim qua háng',38,[[1,4],[4,3]]],['Nhả bóng cho đồng đội',82,[[1,0],[5,5]]]],'dribble'],
   ['Bạn qua người! Trung vệ thứ hai bước lên chặn, hậu vệ biên lùi vào bọc lót.',[['Tăng tốc ngoặt bóng',48,[[4,0],[1,4]]],['Lừa ngược hướng',35,[[1,4],[4,6]]],['Chọc khe cho tiền đạo',76,[[1,3],[1,0]]]],'dribble'],
   ['Bạn bỏ lại cả hàng thủ phía sau, chỉ còn thủ môn trước mặt!',[['Sệt chìm góc xa',46,[[0,0],[5,0]]],['Lốp bóng qua đầu thủ môn',37,[[0,0],[5,0],[1,4]]],['Lừa qua thủ môn rồi đệm',33,[[1,4],[5,0]]]],'finish']],
  [['Bạn có khoảng trống ở cự ly 40 mét, thủ môn đứng hơi xa khung thành.',[],'finish']],
  [['Bạn và trung vệ đối phương cùng đua theo quả bóng.',[['Bứt tốc ngay',52,[[4,0],[4,1]]],['Tì vai giành vị trí',40,[[4,2],[4,1]]],['Giảm tốc chờ đồng đội',80,[[1,0],[5,5]]]],'duel'],
   ['Bạn vượt qua trung vệ, bóng lăn vào vòng cấm!',[['Đệm lòng góc xa',48,[[0,0],[0,1]]],['Cứa lòng vào góc chết',38,[[0,0],[1,4]]],['Chờ thủ môn đổ người rồi đẩy bóng',40,[[5,0],[0,1]]]],'finish']]]
 const cap=(n,lo,hi)=>Math.max(lo,Math.min(hi,Math.round(n)))
 const state=()=>g.solo211??={n:0,ok:0,f:0,sp:0}
 const value=list=>facet188.value(list)
 const need=k=>KINDS[k].need+(g.pos===2?10:0)
 const open=k=>g.pos<3&&!(g.pos===2&&k===2)&&value(KINDS[k].stats)>=need(k)
 const unlocked=()=>KINDS.map((_,k)=>k).filter(open)
 // Lúc bắt đầu trận: chọn ô trong bộ bài và kiểu. type(id) trả về kiểu pha của thẻ.
 function plan(deck,type,seed){
  const list=unlocked(),rng=seeded(seed+211003)
  if(!list.length||rng()*100>=CHANCE[g.pos])return null
  const slots=deck.map((id,j)=>j).filter(j=>deck[j]!==7&&deck[j]<19&&['pass','dribble'].includes(type(deck[j])))
  if(!slots.length)return null
  // Kiểu có chỉ số vượt ngưỡng càng nhiều càng dễ được chọn.
  const w=list.map(k=>1+Math.max(0,value(KINDS[k].stats)-need(k))/6),t=w.reduce((x,y)=>x+y,0)
  let r=rng()*t,i=0
  for(;i<list.length-1;i++){r-=w[i];if(r<0)break}
  return [slots[Math.floor(rng()*slots.length)],list[i],0]
 }
 // Tỉ lệ sút xa 40 mét.
 const far=skill=>cap((5+(value(KINDS[1].stats)-65)*.35+(skill-76)*.1)*[1,.9,.7][g.pos],2,22)
 // Nhãn và tỉ lệ của nút ⚡ ở pha có cơ hội.
 function offer(kind,skill){
  const n=KINDS[kind]
  return {k:kind,label:n.icon+' '+n.name,rate:kind===1?far(skill):0,note:kind===1?'Rất khó vào · Vào là siêu phẩm':(n.steps)+' bước · Hỏng bước nào mất bóng bước đó'}
 }
 // Lựa chọn của bước n (1…) trong kiểu kind. skill: kỹ năng sau khi trừ mệt.
 function step(kind,n,skill){
  const [prompt,list,type]=STEPS[kind][n-1],last=n===KINDS[kind].steps
  const rates=list.map(([,base,stats],k)=>{
   const v=value(stats)
   if(type==='finish')return cap((base+(v-65)*.45+(skill-76)*.2)*[1,.85,.7][g.pos],8,80)
   return k===2?cap(base+(v-65)*.2,40,92):cap(base+(v-65)*.7+(skill-76)*.3,10,88)
  })
  return {prompt,easy:list[0][0],hard:list[1][0],safe:list[2][0],kind:type,rates,last,x:KINDS[kind].x[n],facets:list.map(x=>x[2])}
 }
 // Câu BLV: [tiếng Việt, tiếng Anh].
 const TALK={
  start:['{me} quyết định tự đi bóng! Khán đài đứng hết cả dậy!','{me} goes on a solo run! The crowd is on its feet!'],
  pass:['{me} vượt qua một người! Vẫn đang lao tới!','{me} skips past one! Still going!'],
  race:['{me} thắng trong cuộc đua tốc độ!','{me} wins the race!'],
  lose:['Không được! {me} bị cướp bóng sau pha đi bóng một mình.','Crowded out! {me} loses it after trying to do it alone.'],
  goal:['KHÔNG THỂ TIN NỔI! {me} tự mình làm tất cả và ghi bàn!','UNBELIEVABLE! {me} does it all alone and scores!'],
  far:['TỪ 40 MÉT!!! {me} ghi một siêu phẩm!','FROM FORTY YARDS!!! {me} has scored a worldie!'],
  farMiss:['{me} thử vận may từ 40 mét, bóng đi chệch khung thành.','{me} tries a shot from forty yards. Off target.'],
  miss:['Đáng tiếc! Pha độc diễn tuyệt vời nhưng {me} dứt điểm không thành công.','So close! A brilliant run, but {me} cannot finish it.'],
  share:['{me} nhả bóng cho đồng đội vào đúng lúc.','{me} picks out a teammate at the right moment.']}
 const talk=(key,cl)=>TALK[key][cl==='en'?1:0].replaceAll('{me}',g.name)
 // Sau mỗi trận của bạn: tin tức, người hâm mộ, lời chê ích kỷ.
 function after(a){
  const s=a?.track,so=s?.so
  if(!so||so[2]<2||s.done211)return
  s.done211=1
  const st=state(),kind=so[1],name=KINDS[kind].name.toLowerCase()
  st.n++
  if(so[2]===2){
   st.ok++;st.f=0;if(kind===1)st.sp++
   impact(kind===1?2200:1500,kind===1?3:2,0,1,4)
   article(kind===1?'Siêu phẩm':'Độc diễn',kind===1?g.name+' ghi siêu phẩm từ 40 mét':g.name+' tự mình xé nát hàng thủ',
    kind===1?'Cú sút từ khoảng cách gần 40 mét khiến thủ môn đối phương chỉ biết đứng nhìn. Ứng viên sáng giá cho bàn thắng đẹp nhất mùa.':
    kind===0?'Nhận bóng ở giữa sân, '+g.name+' lần lượt vượt qua các hậu vệ rồi tự mình kết thúc. Một bàn thắng được chia sẻ khắp mạng xã hội.':
    g.name+' thắng trong cuộc đua tốc độ với trung vệ rồi dứt điểm lạnh lùng. Hàng thủ đối phương không có câu trả lời.')
  }else if(so[2]===3){
   st.f++
   if(st.f>=2){
    impact(-300,-2,4,-1,-3)
    for(const p of mates())p.bond=clamp(p.bond-2)
    article('Chỉ trích',g.name+' bị chê ích kỷ',g.name+' lại cố '+name+' và mất bóng ('+st.f+' lần liên tiếp). Nhiều người cho rằng '+g.name+' nên chơi vì tập thể hơn.')
    const m=mates()[st.f%Math.max(1,mates().length)]
    if(m)say(m,'Lần sau có người chạy chỗ thì chuyền đi bạn. Đừng ôm bóng một mình nữa.')
   }
  }else st.f=Math.max(0,st.f-1)
 }
 function validate(p){
  const s=p.solo211
  if(s!==undefined){
   const n=x=>Number.isSafeInteger(x)&&x>=0
   if(!s||!n(s.n)||!n(s.ok)||!n(s.f)||!n(s.sp)||s.ok>s.n||s.f>s.n||s.sp>s.ok)throw Error()
  }
 }
 // Kiểm tra a.track.so và a.track.sx của trận đang đá.
 function check(s,times){
  if(s.so!==undefined&&s.so!==null&&(!Array.isArray(s.so)||s.so.length!==3||!Number.isInteger(s.so[0])||s.so[0]<0||s.so[0]>=s.deck.length||![0,1,2].includes(s.so[1])||![0,1,2,3,4].includes(s.so[2])))throw Error()
  if(s.sx!==undefined&&(!Array.isArray(s.sx)||s.sx.length>3||!s.so||s.sx.length>KINDS[s.so[1]].steps||!s.sx.every((x,j)=>Number.isInteger(x)&&x>=1&&x<times.length&&(!j||x===s.sx[j-1]+1))))throw Error()
  if(s.done211!==undefined&&s.done211!==1)throw Error()
 }
 return {K,KINDS,STEPS,state,value,need,open,unlocked,plan,far,offer,step,talk,after,validate,check}
})()
