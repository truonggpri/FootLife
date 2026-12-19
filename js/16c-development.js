// V0.10.2 • Giáo án tuần, đường cong tuổi và tiềm năng ẩn qua lời HLV.
// g.wk = {f: trọng tâm (-1 cân bằng, 0–5 nhóm chỉ số), i: cường độ (0 nhẹ, 1 vừa, 2 nặng), w: tuần đặt giáo án}
// g.sc = mức hiểu của ban huấn luyện về bạn (0–100). Càng cao, khoảng tiềm năng HLV đưa ra càng hẹp và càng đúng.
const dev102=(()=>{
 const levels=['Nhẹ','Vừa','Nặng']
 // Cường độ: hệ số tập chính, năng lượng cộng thêm mỗi buổi, tinh thần cộng thêm mỗi buổi.
 const power=[.8,1,1.25],energy=[6,0,-6],spirit=[1,0,-2]
 const week=()=>Math.floor(g.day/7)
 const plan=()=>L()&&g.wk?g.wk:null
 const locked=()=>!!g.wk&&g.wk.w===week()
 function set(f,i){
  if(!L()||locked())return false
  g.wk={f,i,w:week()};save();note('Giáo án tuần • '+(f<0?'Cân bằng':groups[f])+' • '+levels[i]);return true
 }
 // Gọi trong train() khi đã có CLB: tập chính theo cường độ, cộng thêm cho trọng tâm của tuần.
 function boost(j,k){
  const p=plan();if(!p)return k
  if(p.f>=0)grow(p.f,k*.07*power[p.i])
  return k*power[p.i]
 }
 // Năng lượng và tinh thần của 3 buổi tập trong ngày theo cường độ.
 function adjust(a){
  const p=plan();if(!p)return a
  for(let j=0;j<3;j++){a[j][2]=Math.min(-4,a[j][2]+energy[p.i]);a[j][3]+=spirit[p.i]}
  return a
 }
 function planMenu(){
  const p=g.wk,lock=locked()
  modal('Giáo án tuần',`<p>${lock?'Đã chốt giáo án cho tuần này. Đổi lại từ tuần sau.':'Chọn trọng tâm và cường độ. Giáo án áp dụng cho mọi buổi tập đến khi bạn đổi.'}</p>
  <div class=box>Hiện tại · ${p?(p.f<0?'Cân bằng':groups[p.f])+' · '+levels[p.i]:'Chưa có giáo án'}</div>
  <p class=tag>CƯỜNG ĐỘ</p>${levels.map((n,i)=>choice(n,['Tập chính ×0,8 · +6 năng lượng · +1 tinh thần','Tập chính ×1','Tập chính ×1,25 · −6 năng lượng · −2 tinh thần'][i],'dev102.pick('+i+')',lock)).join('')}
  <small>Chọn cường độ trước, rồi chọn trọng tâm. Trọng tâm nhận thêm một phần nhỏ của mỗi buổi tập.</small>`)
 }
 function pick(i){
  if(locked())return
  modal('Trọng tâm · '+levels[i],choice('Cân bằng','Không cộng thêm nhóm nào','dev102.set(-1,'+i+');trainingMenu()')+groups.map((n,f)=>choice(n,'Trung bình '+mean(g.attr[f]).toFixed(1),'dev102.set('+f+','+i+');trainingMenu()')).join(''))
 }
 function link(){
  if(!L())return ''
  const p=g.wk
  return choice('Giáo án tuần',p?(p.f<0?'Cân bằng':groups[p.f])+' · '+levels[p.i]+(locked()?' · Đã chốt tuần này':' · Có thể đổi'):'Chưa có · Chọn trọng tâm và cường độ','dev102.planMenu()')
 }

 // Đường cong tuổi khi qua mùa. Trả về mức thay đổi mỗi năm cho nhóm i, hoặc null để dùng grow() như cũ.
 // Trước 30: phát triển. 30: thể chất bắt đầu giảm. Tâm lý còn lên đến 33. Kỹ thuật giữ đến 31.
 function decline(i,age){
  if(age<30)return null
  if(i===4)return age>=33?-4:age>=31?-3:-1.5
  if(i===5)return age<34?null:-.25
  return age<32?(age<31?null:-.5):age>=35?-2.5:-1
 }
 const stages=[[21,'Phát triển','Tập luyện cho hiệu quả cao nhất'],[27,'Chín muồi','Vẫn lên đều nếu ra sân thường xuyên'],[30,'Đỉnh cao','Tăng chậm, thể chất sắp chững lại'],[33,'Kỳ cựu','Thể chất giảm, kinh nghiệm và tâm lý vẫn tăng'],[99,'Cuối sự nghiệp','Mọi nhóm chỉ số đều giảm dần']]
 const stage=()=>stages.findIndex(([n])=>g.age<=n)
 function curve(){
  const k=stage(),x=v=>Math.round((Math.min(40,Math.max(16,v))-16)/24*280)+10
  return `<p class=tag>ĐƯỜNG CONG TUỔI · ${stages[k][1].toUpperCase()}</p>
  <svg class=age102 viewBox="0 0 300 60" role="img" aria-label="Đường cong tuổi"><path d="M10 50 Q90 6 145 10 T290 54" fill="none" stroke="#9cffec" stroke-width="3"/>
  ${[21,27,30,33].map(a=>`<path d="M${x(a)} 4V56" stroke="#ffffff33"/>`).join('')}<circle cx="${x(g.age)}" cy="${g.age<=27?50-Math.min(40,(g.age-16)*3.6):g.age<=30?12:Math.min(54,12+(g.age-30)*5)}" r="5" fill="#ffd36b"><title>${g.age} tuổi</title></circle></svg>
  <small>${g.age} tuổi · ${stages[k][2]}.</small>`
 }

 // Tiềm năng ẩn: ban huấn luyện đưa ra khoảng ước lượng, hẹp dần khi hiểu bạn hơn.
 function learn(n){
  if(!L()||g.retired)return
  const before=Math.floor((g.sc??0)/25)
  g.sc=Math.min(100,(g.sc??0)+n)
  if(Math.floor(g.sc/25)>before)note('Ban huấn luyện đánh giá lại tiềm năng của bạn')
 }
 function seedOf(){let h=7;for(const c of String(g.name)+g.no)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h}
 function estimate(){
  const k=1-(g.sc??0)/100,width=Math.round(16*k),off=((seedOf()%9)-4)*k
  let lo=Math.round(g.pot+off-width/2),hi=lo+width
  if(hi>99){lo-=hi-99;hi=99}
  lo=Math.max(1,Math.min(lo,Math.round(g.pot))),hi=Math.max(hi,Math.round(g.pot))
  return [lo,hi]
 }
 function verdict(){
  const [lo,hi]=estimate(),mid=(lo+hi)/2,stars=mid<80?2:mid<86?3:mid<92?4:5
  const words=['','','Cầu thủ đá chính ổn định ở V.League.','Có thể khoác áo đội tuyển quốc gia.','Đủ sức chơi ở một giải hàng đầu châu Âu.','Tố chất của một ngôi sao thế giới.'][stars]
  return {lo,hi,stars,words}
 }
 function potential(){
  if(!g.attr)return ''
  const v=verdict(),sure=(g.sc??0)>=100
  return `<div class="box pot102"><div class=row><b>Tiềm năng · ${'★'.repeat(v.stars)}${'☆'.repeat(5-v.stars)}</b><b>${v.lo===v.hi?v.lo:v.lo+'–'+v.hi}</b></div>
  <small>Ban huấn luyện: “${v.words}” · ${sure?'Đánh giá đã chắc chắn':'Độ chắc chắn '+(g.sc??0)+'%. Tập luyện và ra sân để HLV hiểu bạn hơn'}.</small></div>`
 }
 function validate(p){
  const w=p.wk
  if(w!==undefined&&w!==null&&(typeof w!=='object'||!Number.isInteger(w.f)||w.f<-1||w.f>5||![0,1,2].includes(w.i)||!Number.isInteger(w.w)||w.w<0||w.w>Math.floor(p.day/7)))throw Error()
  if(p.sc!==undefined&&!(Number.isFinite(p.sc)&&p.sc>=0&&p.sc<=100))throw Error()
 }
 return {set,pick,planMenu,link,boost,adjust,decline,curve,learn,estimate,verdict,potential,validate,levels,week,locked}
})()
