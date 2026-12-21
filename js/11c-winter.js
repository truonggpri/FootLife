// V0.11.2 • Kỳ chuyển nhượng mùa đông.
// Mở trong 3 vòng tính từ giữa mùa. Thỏa thuận ra đi của V0.11.1 (g.ap.s 1 hoặc 5) có thể hoàn tất ngay.
// L().wi = {c, t: CLB nửa đầu mùa, n: số vòng đã đá ở giải cũ, day, rounds: các vòng của nửa đầu (giữ nguyên bản ghi),
//           cups: các cúp đã ra sân cho CLB cũ (bị cup-tied với CLB mới), fee}
// Thế giới giả lập giữ một suất "đóng băng" (id -1) ở CLB cũ để thống kê nửa đầu mùa không mất.
// Ở giải mới, các vòng trước khi bạn tới được ghi là vắng mặt ('Chưa gia nhập').
// transferData().winter = [[năm, từ, đến, phí, loại?]] (năm theo cách ghi của kỳ hè kế tiếp; loại 'wloan' hoặc 'recall' từ V0.11.3).
const winter112=(()=>{
 const half=()=>Math.ceil(total()/2)
 const open=()=>!!pro()&&!g.retired&&!!L()&&!L().wi&&!L().live&&!finished()&&round()>=half()&&round()<half()+3
 const ready=()=>open()&&g.ap?.y===yearNo()&&(g.ap.s===1||g.ap.s===5)
 const tied=c=>!!L()?.wi?.cups.includes(c)
 const reason='Chưa gia nhập'
 function move(){
  if(!ready())return false
  const a=g.ap;a.s=6
  return shift({c:a.c,id:a.id,fee:a.fee,deal:{country:a.c,id:a.id,role:a.role,years:a.years,wage:a.wage,bonus:a.bonus,cup:a.cup}})
 }
 // V0.11.3: dùng chung cho chuyển nhượng, cho mượn nửa mùa (kind 'wloan') và gọi về sớm (kind 'recall').
 // t = {c, id, fee, deal, kind?, head?, body?}
 function shift(t){
  if(!open())return false
  const l=L(),old={c:pro(),t:l.team},from=cupId(),to=t.c*100+t.id,previous=homeClub(),oldCity=here()
  if(from===to)return false
  const n=round(),k=Math.min(lengthOf(t.c)-1,n)
  // Kết quả giải mới đến thời điểm chuyển, lấy từ thế giới giả lập trước khi đổi giải.
  let games
  if(t.c===old.c)games=l.rounds.map(w=>w.games)
  else{
   const d=universe.data[t.c]??=makeLeague(t.c)
   while(d.rounds.length<k)runWeek(d)
   games=d.rounds.slice(0,k).map(rs=>rs.map(m=>[m.a,m.b,m.x,m.y]))
  }
  const cups=[...new Set((g.cups?.season===l.opening?g.cups.log:[]).map(x=>x.c))].filter(c=>c===0||c===old.c)
  const source=signingContext()
  career198.capture(yearNo(),true,source.price)
  l.wi={cupCount198:g.cups?.log.length||0,c:old.c,t:old.t,n,day:g.day,rounds:l.rounds,cups,fee:t.fee}
  l.rounds=games.slice(0,k).map(x=>({games:x,missed:reason,start:false,rating:null,hits:0,events:[reason]}))
  l.country=t.c;l.team=t.id
  g.deal=t.deal
  g.c=[85,70,40][t.deal.role]
  delete l.offers;delete l.request;delete l.extension;delete l.lo
  const data=transferData()
  ;(data.winter??=[]).push([yearNo()+1,from,to,t.fee,...(t.kind?[t.kind]:[])])
  finance204.book(from,to,t.fee) // V0.20.4: ghi cả hai phía.
  configure();universe=null;ensureWorld();advanceWorld();syncCups()
  if(oldCity!==here())life().home=-1
  // Truyền thông: bài chính thức, mạng xã hội, dư luận đổi CLB.
  impact(2200,2,-4)
  prestige196.joined(to)
  article(t.kind?'Cho mượn':'Chính thức',t.head||g.name+' gia nhập '+homeClub()+' giữa mùa',t.body||'Rời '+previous+' ở kỳ chuyển nhượng mùa đông với giá '+pounds(t.fee)+'. Số '+g.no+' ra mắt ngay ở vòng '+(k+1)+'.')
  signingPosts(source,t.kind||(t.fee?'transfer':'free'),t.fee)
  opinion.season(previous,true)
  loyalty215.transfer(source,t.kind||"winter")
  lifeEvent((t.kind==='recall'?'Trở về ':t.kind?'Đến theo dạng cho mượn ':'Gia nhập ')+homeClub()+' giữa mùa')
  note((t.kind==='recall'?'Gọi về sớm':t.kind?'Cho mượn nửa mùa':'Kỳ chuyển nhượng mùa đông')+' • '+homeClub());save();render();profile()
  return true
 }
 // Các trận giải VĐQG ở nửa đầu mùa (cho phong độ và thống kê mùa).
 function weeks(){
  const w=L()?.wi
  if(!w)return []
  return w.rounds.flatMap((m,i)=>m.missed?[]:[{day:L().opening+(i+1)*7,rating:m.rating,start:m.start,hits:m.hits,...(m.ast!=null?{ast:m.ast}:{}),...(m.gl?{gl:m.gl}:{})}])
 }
 // Bản ghi của người chơi cho đội t ở vòng r của giải c (dùng trong runWeek).
 function record(c,t,r){
  const l=L()
  if(!l)return null
  const w=l.wi
  if(w&&c===w.c&&t===w.t&&r<w.n)return w.rounds[r]
  if(c===pro()&&t===l.team)return l.rounds[r]??null
  return null
 }
 function games(c,r){
  const l=L()
  if(!l)return null
  if(c===pro())return l.rounds[r]?.games??null
  if(l.wi&&c===l.wi.c&&r<l.wi.n)return l.wi.rounds[r].games
  return null
 }
 // Suất đóng băng ở CLB cũ.
 function frozen(c,t){
  const w=L()?.wi
  if(!w||w.c!==c||w.t!==t)return null
  return {id:-1,c,t,k:24,name:g.name,nation:9,pos:g.pos,age:g.age,o:ovr(),salary:0,worth:value(),apps:0,goals:0,assists:0,clean:0,points:0}
 }
 function rows(){
  return (transferData()?.winter??[]).map(([y,from,to,fee,kind])=>transferRow([0,null,from,to,fee,kind||'winter'],y))
 }
 function button(){
  if(!ready())return ''
  return choice('Hoàn tất chuyển nhượng ngay','Kỳ chuyển nhượng mùa đông · Ra mắt '+teams[g.ap.c][g.ap.id]+' từ vòng '+(Math.min(lengthOf(g.ap.c)-1,round())+1),'winter112.move()')+
   '<small>Hoặc chờ đến kỳ hè. Kỳ đông đóng sau vòng '+(half()+2)+'.</small>'
 }
 function validate(p){
  const w=p.league?.wi,int=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi
  if(w!==undefined){
   if(!w||!compIds.includes(w.c)||!int(w.t,0,teams[w.c].length-1)||!int(w.n,0,lengthOf(w.c))||!int(w.day,0,p.day)||!Array.isArray(w.rounds)||w.rounds.length!==w.n||!w.rounds.every(x=>x&&Array.isArray(x.games))||!Array.isArray(w.cups)||!w.cups.every(c=>int(c,0,9))||!int(w.fee,0,1e11))throw Error()
   if(w.c===p.league.country&&w.t===p.league.team)throw Error()
  }
  const list=p.world?.transfers?.winter
  if(list!==undefined&&(!Array.isArray(list)||!list.every(x=>Array.isArray(x)&&(x.length===4||x.length===5&&['wloan','recall'].includes(x[4]))&&int(x[0],0,100)&&!!teams[cupCountry(x[1])]?.[x[1]%100]&&!!teams[cupCountry(x[2])]?.[x[2]%100]&&x[1]!==x[2]&&int(x[3],0,1e11))))throw Error()
 }
 return {open,ready,tied,move,shift,weeks,record,games,frozen,rows,button,validate,half}
})()
