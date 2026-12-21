// V0.17.1 • Mạng xã hội bàn tán chi tiết từng pha của bạn.
// Sau mỗi trận (giải, cúp, đội tuyển), đọc các pha của bạn trong a.track.plays để biết bàn thắng thuộc kiểu gì:
// sút xa, vô lê, cứa lòng, đá phạt, lốp bóng, đánh đầu, solo qua người, chân không thuận, Panenka...
// Kiến tạo (chọc khe, vẩy má ngoài, đánh gót, phất chéo sân...) và pha phòng ngự (xoạc bóng, phá bóng trên vạch, cứu thua) cũng được phân loại.
// Mỗi pha có điểm đẹp 0–100. Pha đẹp nhất trận lên clip highlight; điểm càng cao thì bình luận càng "glaze".
// Sau vòng giải có bình chọn Bàn thắng đẹp nhất vòng. Bàn đẹp nhất mùa được đưa vào Lễ trao giải (gala170).
// Giải nước ngoài viết tiếng Anh, V.League, U17 và đội tuyển viết tiếng Việt.
// g.goal171 = {y: năm, top: [{s, st, m, line, comp, d}] 5 pha đẹp nhất mùa, wk: số lần thắng bình chọn vòng trong mùa,
//              all: tổng số lần thắng, key: khóa trận gần nhất đã xử lý, vote: khóa vòng gần nhất đã bình chọn, n: số clip}
const goal171=(()=>{
 const keepTop=5
 const fresh=()=>({y:yearNo(),top:[],wk:0,all:0,key:'',vote:'',n:0})
 const state=()=>{const s=g.goal171??=fresh();if(s.y!==yearNo())Object.assign(s,{y:yearNo(),top:[],wk:0});return s}
 const seed=s=>[...String(s)].reduce((x,ch)=>x*31+ch.charCodeAt(0)>>>0,11)
 const pick=(list,s)=>list[seed(s)%list.length]
 const fill=(s,v)=>s.replace(/\{(\w+)\}/g,(m,k)=>v[k]??m)
 const letters=s=>String(s).replace(/[^\p{L}\p{N}]/gu,'')
 // ---------- Phân loại ----------
 // Nhãn lựa chọn trong engine → kiểu pha.
 const shots={'Đá bồi chìm':'place','Sút mu ngay lập tức':'volley','Cướp bóng dứt điểm sớm':'place','Lừa thủ môn rồi đệm bóng':'chip','Đệm lòng cận thành':'place','Đánh gót bất ngờ':'volley','Sút căng qua hàng rào':'fk','Đá xoáy vào góc cao':'curl','Xoay người sút sệt':'long','Ngả người móc bóng':'volley','Đánh đầu cận thành':'head','Móc bóng bằng chân':'volley','Đặt lòng góc xa':'place','Bấm bóng qua đầu':'chip','Đánh đầu đập đất':'head','Bay người đánh đầu':'dive','Sút qua hàng rào':'fk','Cứa lòng vào góc chết':'curl','Sút xa căng sệt':'long','Vô lê ngay nhịp đầu':'volley','Sút chìm sát cột':'pen','Sút chắc vào giữa':'pen','Bấm bóng vào giữa':'panenka','Dứt điểm bằng chân không thuận':'weak',
  // V0.18.6: tiền vệ, hậu vệ, thủ môn tự dứt điểm.
  'Sút căng sệt':'long','Sút mu chân cận thành':'volley','Đánh đầu chéo góc':'head','Bật cao đánh đầu dội đất':'head','Đánh đầu ngược về góc gần':'head','Ngả người vô lê':'volley','Bay người vô lê':'volley','Đánh đầu cắt mặt':'head','Vô lê nghiêng người':'volley'}
 const passes={'Treo bóng cột gần':'cross','Tạt xoáy ra cột xa':'cross','Chuyền ra cánh theo đà':'switch','Chọc khe giữa hai trung vệ':'through','Chuyền vào chân':'onetouch','Chọc khe một chạm':'through','Chuyền sệt vào khe':'through','Lốp bóng qua hàng thủ':'outside','Chuyền theo đà':'onetouch','Tạt chéo từ trung lộ':'cross','Đỡ bóng rồi chuyền ra cánh':'switch','Đệm bóng một chạm cho tiền đạo':'onetouch','Chuyền ngắn bật lại':'onetouch','Tạt chéo bất ngờ':'cross','Chuyền ngắn cho tiền vệ':'onetouch','Phất dài vượt tuyến':'switch','Phát bóng một chạm':'onetouch','Chọc khe sệt':'through','Rót bóng sau lưng hàng thủ':'through','Vẩy má ngoài':'outside','Tạt bóng sớm':'cross','Treo bóng cột gần':'cross','Tạt xoáy ra cột xa':'cross','Treo bóng vào giữa':'cross','Căng ngang qua hàng rào':'cross','Chuyền dọc biên':'switch','Phất chéo sân':'switch','Bật tường nhanh':'onetouch','Nhả bóng một chạm':'onetouch','Giật gót loại trung vệ':'heel','Đánh gót xuyên tuyến':'heel','Chuyền cho đồng đội':'square','Phát bóng dài phản công':'switch','Ném bóng nhanh':'onetouch'}
 const defence={'Xoạc bóng từ phía sau':'tackle','Áp sát đoạt bóng':'tackle','Cắt bóng trước mặt':'block','Đánh đầu phá ra biên':'aerial','Đánh đầu chuyền cho đồng đội':'aerial','Lao người chặn bóng':'line','Đứng chắn đường bóng':'block','Tắc bóng quyết đoán':'tackle','Đánh đầu ngược về thủ môn':'aerial','Dâng lên bẫy việt vị':'block','Kèm người ở cột xa':'block','Lao ra chân tiền đạo':'save','Đứng chờ khép góc':'save','Băng ra bắt bước một':'catch','Đổ người cản bóng':'save','Bắt gọn sát chân cột':'catch','Bật nhảy bắt dính':'catch','Lùi về đẩy bóng qua xà':'save','Nhích sớm về góc xa':'save','Phản xạ đẩy bóng':'save','Ôm bóng nằm xuống':'catch','Đẩy bóng qua xà':'save','Bắt gọn trước ngực':'catch','Xoạc bóng đúng nhịp':'tackle','Đổ người phá ngay trên vạch':'line','Bật cao khống chế':'aerial','Lao lên cắt đường chuyền':'block','Tắc bóng từ bên cạnh':'tackle','Băng ra cắt bóng':'block','Cướp bóng rồi bứt tốc':'tackle','Bật cao ôm gọn':'catch','Bắt dính':'catch','Bắt dính sát cột':'save','Lao ra cản phá':'save','Bay người đẩy bóng':'save','Phản xạ bằng chân':'save','Đoán hướng và bay sớm':'pensave','Chờ nhịp sút':'pensave','Giữ vị trí giữa khung thành':'pensave'}
 const base={long:72,volley:80,curl:76,fk:68,chip:70,dive:62,head:44,place:38,pen:14,panenka:46,weak:56,solo:70,shot:34,
  through:50,outside:66,switch:58,heel:70,cross:44,onetouch:42,square:28,trick:72,dribble:60,
  tackle:52,line:76,aerial:40,block:44,catch:48,save:58,pensave:80}
 // Tả pha bóng: [tiếng Việt, tiếng Anh].
 const desc={
  long:['cú sút xa căng như dây đàn','a thunderous strike from distance'],volley:['cú vô lê ngay nhịp đầu','a first-time volley'],
  curl:['cú cứa lòng vào góc chết','a curler into the top corner'],fk:['cú sút phạt qua hàng rào','a free kick over the wall'],
  chip:['cú lốp bóng qua đầu thủ môn','a delicate chip over the keeper'],dive:['cú bay người đánh đầu','a diving header'],
  head:['cú đánh đầu đập đất','a bullet header'],place:['pha đặt lòng lạnh lùng vào góc xa','a cool side-foot finish into the far corner'],
  pen:['quả phạt đền chìm sát cột','a penalty tucked into the corner'],panenka:['quả phạt đền kiểu Panenka','a Panenka penalty'],
  weak:['cú dứt điểm bằng chân không thuận','a finish with the weaker foot'],solo:['pha solo qua người rồi tự kết thúc','a solo run past defenders'],
  shot:['pha dứt điểm gọn gàng','a tidy finish'],
  through:['đường chọc khe xé toang hàng thủ','a defence-splitting through ball'],outside:['cú vẩy má ngoài kiến tạo','an outside-of-the-boot assist'],
  switch:['quả phất bóng dài như đặt','a raking long pass'],heel:['cú đánh gót kiến tạo','a backheel assist'],cross:['quả tạt như đặt vào đầu đồng đội','a pinpoint cross'],
  onetouch:['pha nhả bóng một chạm','a one-touch lay-off'],square:['đường chuyền nhường đồng đội','an unselfish square pass'],
  trick:['động tác kỹ thuật rồi kiến tạo','a piece of skill and an assist'],dribble:['pha đi bóng qua người rồi kiến tạo','a dribble past defenders and an assist'],
  tackle:['cú xoạc bóng đúng nhịp','a perfectly timed tackle'],line:['pha phá bóng ngay trên vạch vôi','a goal-line clearance'],aerial:['pha không chiến dũng mãnh','a dominant aerial duel'],
  block:['pha cắt bóng thông minh','a smart interception'],catch:['pha bắt bóng dính như keo','a rock-solid catch'],save:['pha cứu thua xuất thần','a stunning save'],
  pensave:['pha cản phá phạt đền','a penalty save']}
 const icon={long:'🚀',volley:'💥',curl:'🌀',fk:'🎯',chip:'🪶',dive:'🦅',head:'🗿',place:'🧊',pen:'🎯',panenka:'😎',weak:'🦶',solo:'🌪️',shot:'⚽',
  through:'🔑',outside:'🎨',switch:'📐',heel:'🪄',cross:'🎯',onetouch:'⚡',square:'🤝',trick:'🪄',dribble:'🌪️',tackle:'🧱',line:'🚧',aerial:'🗼',block:'🧠',catch:'🧤',save:'🧤',pensave:'🦸'}
 const tagOf={long:['#SiêuPhẩmSútXa','#Screamer'],volley:['#VôLêThầnSầu','#WorldieVolley'],curl:['#CứaLòngĐỉnhCao','#TopBins'],fk:['#ĐáPhạtThầnSầu','#FreeKickMagic'],chip:['#LốpBóngTinhTế','#ChipShot'],dive:['#BayNgườiĐánhĐầu','#DivingHeader'],
  head:['#KhôngChiến','#BulletHeader'],place:['#SátThủLạnhLùng','#IceCold'],pen:['#ChấmPhạtĐền','#Penalty'],panenka:['#Panenka','#Panenka'],weak:['#ChânTráiChânPhải','#WeakFootWho'],solo:['#SoloQuaNgười','#SoloGoal'],shot:['#BànThắng','#Goal'],
  through:['#ChọcKheĐỉnhCao','#ThroughBall'],outside:['#VẩyMáNgoài','#Trivela'],switch:['#ChuyềnDàiNhưĐặt','#Pinpoint'],heel:['#ĐánhGót','#BackheelAssist'],cross:['#TạtNhưĐặt','#AssistKing'],onetouch:['#MộtChạm','#OneTouch'],square:['#ĐồngĐộiTrênHết','#TeamPlayer'],
  trick:['#KỹThuậtĐườngPhố','#SkillAssist'],dribble:['#QuaNgườiKiếnTạo','#DribbleAssist'],tackle:['#XoạcBóngĐỉnhCao','#TackleOfTheSeason'],line:['#CứuThuaTrênVạch','#GoalLineHero'],aerial:['#KhôngChiến','#AerialKing'],block:['#ĐọcTìnhHuống','#Interception'],
  catch:['#GăngTayVàng','#SafeHands'],save:['#CứuThuaXuấtThần','#WorldClassSave'],pensave:['#CảnPhạtĐền','#PenaltySave']}
 // Đọc các pha của bạn trong trận. Trả về danh sách {st, s (điểm đẹp), m (phút), k (goal/assist/def), solo, late}.
 function classify(a,big=false){
  const t=a?.track;if(!t||!Array.isArray(t.plays))return []
  const out=[],me=g.name,last=a.us>=a.them
  const mine=t.goals?.filter(x=>x[1]===0&&(x[2]===me||x[3]===me))??[]
  t.plays.forEach((p,i)=>{
   if(!p||!p.ok&&!(p.msg||'').includes('⚽ '+me))return
   const msg=p.msg||'',goal=msg.includes('⚽ '+me),assist=msg.includes('(kiến tạo: '+me+')')
   const prev=t.plays[i-1],chain=prev&&prev.minute===p.minute&&prev.ok&&['dribble','duel'].includes(prev.type)
   let st=''
   if(goal){
    st=shots[p.label]??(p.type==='dribble'||p.type==='duel'||/^Động tác kỹ thuật/.test(p.label)?'solo':'shot')
    if(chain&&['shot','place','chip'].includes(st))st='solo'
    // V0.20.11: pha độc diễn: sút xa 40 mét hoặc solo qua người.
    if(p.so!=null)st=p.so===1?'long':'solo'
   }else if(assist){
    st=/^Động tác kỹ thuật/.test(p.label)?'trick':passes[p.label]??(p.type==='dribble'?'dribble':'onetouch')
   }else if(g.pos>=2&&p.ok&&defence[p.label]&&(p.k===1||p.type==='save'||defence[p.label]==='pensave'))st=defence[p.label]
   if(!st)return
   const kind=goal?'goal':assist?'assist':'def'
   // Phút cuối và quyết định: bàn của đội nhà sau phút 80 trong trận không thua, chênh tối đa 1.
   const late=kind!=='def'&&p.minute>=80&&last&&a.us-a.them<=1&&mine.length&&mine.at(-1)[0]===p.minute
   const noise=seed(t.seed+'-'+i+'-'+st)%13-6
   const s=Math.max(5,Math.min(99,base[st]+(p.k===1?8:0)+(p.k===3?14:0)+(chain&&kind==='goal'?12:0)+(p.so!=null&&kind==='goal'?[16,22,10][p.so]:0)+(late?10:0)+(big?5:0)+noise))
   out.push({st,s,m:p.minute,kind,solo:!!(chain&&kind==='goal'),late:!!late,trick:/^Động tác kỹ thuật (.+)$/.exec(p.label)?.[1]??''})
  })
  return out
 }
 const enNames=['Kev_1987','Ultras Ben','Sophie FC','Football Tom','Raj Gooner','Lena 9','Tactics Lab','Mo the Fan','Jake Hughes','Ana Silva']
 const tier=s=>s>=85?3:s>=65?2:s>=45?1:0
 // ---------- Chữ ----------
 const T={
  clip:{vi:['🎬 {m}′ • {p} ({club}) với {d}! • {line}','🎬 KHÔNG THỂ TIN NỔI: {d} của {p} • {line}','🎬 Phút {m}, {p} và {d} 😱 • {line}'],
   en:['🎬 {m}′ • {p} ({club}) with {d}! • {line}','🎬 UNREAL: {d} from {p} • {line}','🎬 Minute {m}: {p} produces {d} 😱 • {line}']},
  combo:{vi:'Hôm nay {p} có {n} pha để đời: {list}.',en:'{p} delivered {n} highlight moments today: {list}.'},
  acct:{vi:'Highlight Bóng Đá',en:'Goal Clips HD'},
  nerd:{vi:'Số Liệu Bóng Đá',en:'Football Numbers'},
  glaze:{
   3:{vi:['Bàn thắng của năm, khỏi bầu 🐐','Ông này không phải người, là hack game 😭','Xem lại 20 lần vẫn chưa hiểu sao làm được','Đặt tên đường theo số {no} đi chứ còn gì nữa','Tôi đã khóc. Thật sự đã khóc 😭','Sau này kể cho con cháu: tôi đã xem trực tiếp pha này','Thủ môn đối phương xin nghỉ hưu sớm 💀','Bóng đá Việt Nam chưa bao giờ có ai như thế này','Không cần VAR, cần bảo tàng để cất pha này','Tôi xin rút lại mọi lời từng chê số {no} 🙇'],
    en:['Goal of the season. No debate 🐐','This is not a human being 😭','Watched it 20 times and still cannot explain it','Frame it. Put it in a museum.','I am actually crying right now','The keeper is still looking for the ball 💀','Generational talent. We are witnessing history.','Give them the Golden Ball now.','Commentator lost his voice on that one','Apologising to number {no} for every doubt I ever had 🙇']},
   2:{vi:['Đẳng cấp là mãi mãi 🔥','Đôi chân này phải mua bảo hiểm','Số {no} đang chơi ở một level khác','BLV hét khản cổ luôn 😂','Ai còn chê số {no} nữa không?','Đẹp từ chạm bóng đến lúc ăn mừng','Đi xem trực tiếp mà sướng run người'],
    en:['Pure class 🔥','Insure those feet immediately','Number {no} is on another level','Commentator screaming 😂','Who was doubting number {no}?','Beautiful from first touch to celebration','Worth the ticket alone']},
   1:{vi:['Pha bóng đẹp đấy!','Gọn gàng, chuẩn chỉ','Đúng chất sát thủ 😎','Tiếp tục vậy nhé số {no}'],
    en:['Lovely stuff!','Clean and clinical','Ruthless 😎','Keep it up number {no}']}},
  glazeDef:{
   3:{vi:['Bức tường thành thật sự 🧱','Có số {no} ở đây thì tiền đạo nào cũng thành vô hại','Pha này đáng giá ngang một bàn thắng','Phải đúc tượng số {no} trước cổng sân','Xem pha này mà tim muốn ngừng đập 😭'],
    en:['An absolute wall 🧱','Strikers are scared of number {no}','That is worth as much as a goal','Build a statue of number {no} outside the stadium','My heart stopped watching that 😭']},
   2:{vi:['Phòng ngự là nghệ thuật 🔥','Đẳng cấp thế giới','Ai còn chê số {no} nữa không?','Một mình gánh cả hàng thủ'],
    en:['Defending is an art 🔥','World class','Who was doubting number {no}?','Carrying the whole back line']}},
  style:{
   long:{vi:['Thủ môn chỉ kịp đứng nhìn, bóng đi như tên lửa 🚀','Từ khoảng cách đó mà dám sút, đúng là gan'],en:['Keeper did not even move. Rocket 🚀','The audacity to shoot from there']},
   volley:{vi:['Không cho bóng chạm đất, kỹ thuật thượng thừa','Vô lê kiểu đấy tập cả đời chưa chắc làm được'],en:['Did not let it bounce. Technique off the charts','You practise a lifetime for a volley like that']},
   curl:{vi:['Đường cong như vẽ bằng compa 🌀','Góc chết thật sự, thủ môn bay cũng vô ích'],en:['That curve is drawn with a compass 🌀','Top bins. Keeper had zero chance']},
   fk:{vi:['Hàng rào xếp cho vui thôi 😂','Chuyên gia đá phạt mới của làng bóng'],en:['The wall was just decoration 😂','New free-kick specialist in town']},
   chip:{vi:['Lốp bóng nhẹ như lông hồng 🪶','Bình tĩnh đến đáng sợ'],en:['Soft as a feather 🪶','Ice in the veins']},
   dive:{vi:['Bay người như chim ưng 🦅','Dám lao đầu vào chỗ đó là hiểu khát khao'],en:['Flying like an eagle 🦅','Brave header, pure desire']},
   head:{vi:['Cú đánh đầu như búa bổ','Không chiến không ai cản nổi'],en:['Hammered it with the head','Nobody wins that aerial battle']},
   place:{vi:['Lạnh lùng như sát thủ 🧊','Không cần mạnh, chỉ cần chuẩn'],en:['Ice cold 🧊','Placement over power, every time']},
   pen:{vi:['Chấm 11 m không run tay','Thủ môn đoán đúng hướng cũng chịu'],en:['Nerves of steel from the spot','Keeper guessed right, still no chance']},
   panenka:{vi:['Panenka ở thời điểm đó?? Thần kinh thép 😎','Người bình thường không dám làm vậy đâu'],en:['A Panenka in that moment?? Nerves of steel 😎','Only the brave try that']},
   weak:{vi:['Chân không thuận mà như chân thuận 🦶','Hai chân như một, hậu vệ nào đoán được'],en:['Weak foot? What weak foot? 🦶','Two-footed menace']},
   solo:{vi:['Qua người như qua cọc tập 🌪️','Hàng thủ đối phương thành khán giả'],en:['Treated defenders like training cones 🌪️','The defence became spectators']},
   shot:{vi:['Có cơ hội là ghi bàn, thế mới là tiền đạo','Đúng chỗ, đúng lúc'],en:['Chance, goal. That is a striker','Right place, right time']},
   through:{vi:['Đường chuyền này chia đôi hàng thủ 🔑','Nhìn thấy khe mà người thường không thấy'],en:['Split the defence in two 🔑','Sees passes nobody else sees']},
   outside:{vi:['Vẩy má ngoài nghệ thuật 🎨','Kiến tạo kiểu này chỉ có trong game'],en:['Outside of the boot. Art 🎨','That assist belongs in a video game']},
   switch:{vi:['Chuyền 50 m vào đúng chân','Như có GPS trong giày'],en:['Fifty yards onto a sixpence','GPS in those boots']},
   heel:{vi:['Đánh gót không cần nhìn 🪄','Kiến tạo mà như ảo thuật'],en:['No-look backheel 🪄','That assist is a magic trick']},
   cross:{vi:['Tạt như đặt vào đầu đồng đội','Đồng đội chỉ việc đánh đầu'],en:['Put it on a plate','Teammate just had to nod it in']},
   onetouch:{vi:['Một chạm là xong ⚡','Tư duy nhanh hơn cả hậu vệ'],en:['One touch, done ⚡','Thinking faster than the defence']},
   square:{vi:['Có thể tự sút nhưng chọn nhường, quá đẳng cấp','Không ích kỷ chút nào'],en:['Could have shot, chose the team. Class','Zero selfishness']},
   trick:{vi:['Động tác đó làm hậu vệ gãy cổ chân 😂','Đường phố mang lên sân cỏ'],en:['That skill broke ankles 😂','Street football on the big stage']},
   dribble:{vi:['Đi bóng xong còn kiến tạo, đỉnh','Qua người rồi chuyền, chơi như thầy'],en:['Beat the man and served it up','Dribble, pass, masterclass']},
   tackle:{vi:['Cú xoạc sạch như lau nhà 🧱','Đúng nhịp từng mili giây'],en:['Clean as a whistle 🧱','Timed to the millisecond']},
   line:{vi:['Cứu cả đội ngay trên vạch 🚧','Phá bóng kiểu này đáng giá như ghi bàn'],en:['Saved the team on the line 🚧','A clearance worth a goal']},
   aerial:{vi:['Không chiến như tòa tháp 🗼','Tiền đạo đối phương không chạm được bóng'],en:['Tower in the air 🗼','The striker never got a sniff']},
   block:{vi:['Đọc tình huống như đọc sách 🧠','Thông minh hơn cả tiền đạo'],en:['Read it like a book 🧠','One step ahead of the striker']},
   catch:{vi:['Tay dính keo 🧤','Bắt bóng không chút lo lắng'],en:['Glue on those gloves 🧤','Zero drama, just safe hands']},
   save:{vi:['Phản xạ như mèo 🧤','Cứu thua kiểu này là thủ môn đẳng cấp thế giới'],en:['Cat-like reflexes 🧤','That is a world-class save']},
   pensave:{vi:['Đoán đúng hướng, bay đúng nhịp 🦸','Người hùng chấm 11 m'],en:['Guessed right, flew right 🦸','Penalty hero']}},
  star:{vi:['Có mùi {star} trong pha này đấy','{star} xem xong chắc phải xin học lại 😂','Ai nói {star} hay nhất thế giới? Xem lại pha này đi','{star} làm được thì số {no} làm đẹp hơn'],
   en:['That has {star} written all over it','{star} is taking notes 😂','Still think {star} is the best in the world?','{star} could not do it better']},
  rival:{vi:['Ghét {club} nhưng pha này phải công nhận 😤','CĐV đội khách cũng phải vỗ tay'],en:['I hate {club} but I have to respect that 😤','Even the away end clapped']},
  hater:{vi:['Ăn may thôi, thủ môn đứng sai 🙄','Một pha thì chưa nói lên gì'],en:['Lucky. Keeper was out of position 🙄','One moment does not make a player']},
  nerdLine:{vi:{goal:'📊 {d}: khoảng cách {dist} m, tốc độ bóng {spd} km/h, xG chỉ {xg}. Điểm đẹp {s}/100.',assist:'📊 Đường chuyền dài {dist} m, vượt qua {lines} tuyến phòng ngự. Điểm đẹp {s}/100.',def:'📊 Phản ứng trong {ms} mili giây, ngăn một cơ hội xG {xg}. Điểm đẹp {s}/100.'},
   en:{goal:'📊 {d}: {dist} m out, {spd} km/h, xG just {xg}. Beauty score {s}/100.',assist:'📊 A {dist} m pass that took out {lines} defensive lines. Beauty score {s}/100.',def:'📊 Reaction time {ms} ms, denying a chance worth {xg} xG. Beauty score {s}/100.'}},
  article:{vi:['Siêu phẩm của {p}','{p} và khoảnh khắc khiến khán đài nổ tung'],en:['{p} produces a moment of magic','A highlight to remember from {p}']},
  vote:{vi:'🗳️ BÀN THẮNG ĐẸP NHẤT VÒNG {n}',en:'🗳️ GOAL OF THE ROUND {n}'},
  voteAcct:{vi:'Bình Chọn Bóng Đá',en:'Fan Vote Live'},
  voteSay:{win:{vi:['Bầu cho {p} từ phút đầu tiên 🗳️','Không có cửa cho ai khác','Số {no} xứng đáng 1000%','Cả nhóm chat tôi bầu cho {p} 😂'],en:['Voted {p} the second I saw it 🗳️','Was never in doubt','Number {no} deserved that 1000%','My whole group chat voted {p} 😂']},
   lose:{vi:['Bị xử ép rồi, bàn của {p} đẹp hơn!','Đòi kiểm phiếu lại 😤','Không sao, tuần sau {p} lại làm siêu phẩm khác','Bàn kia đẹp thật, nhưng tôi vẫn bầu số {no}'],en:['Robbed! {p} had the better goal','Recount please 😤','No worries, {p} will produce another one next week','Fair play to the winner, still voted number {no}']}}
 }
 // Số liệu "chuyên gia" cho tài khoản thống kê, cố định theo pha.
 function nerd(h,lang,key){
  const r=seed(key),D={long:[24,32],fk:[20,28],volley:[14,22],curl:[16,24],chip:[12,18],dive:[5,9],head:[6,11],place:[8,14],pen:[11,11],panenka:[11,11],weak:[10,18],solo:[8,15],shot:[6,14],through:[20,35],outside:[15,30],switch:[40,55],heel:[3,8],cross:[25,40],onetouch:[5,12],square:[4,10],trick:[8,20],dribble:[10,25]}[h.st]??[25,48]
  const v={d:desc[h.st][lang==='vi'?0:1].replace(/^./,c=>c.toUpperCase()),dist:D[0]+r%(D[1]-D[0]+1),spd:88+r%41,xg:(0.02+(100-h.s)/100*.3).toFixed(2),lines:2+r%3,ms:160+r%140,s:h.s}
  return fill(T.nerdLine[lang][h.kind],v)
 }
 function starName(){
  const list=star111.rows?.()??[]
  return list.find(x=>x.p.id!==0&&x.p.pos===g.pos)?.p.name??list.find(x=>x.p.id!==0)?.p.name??''
 }
 function comments(h,lang,v,key){
  const t=tier(h.s),out=[],add=(name,msg,neg=false)=>out.push({name,msg:fill(msg,v),neg,lang})
  const names=lang==='vi'?fanNames:enNames
  const glaze=(h.kind==='def'&&t>=2?T.glazeDef[t]:T.glaze[Math.max(1,t)])[lang],at=seed(key)
  let j=0;const who=()=>names[(at+j++*3)%10]
  add(who(),pick(T.style[h.st][lang],key))
  add(T.nerd[lang],nerd(h,lang,key))
  for(let i=0;i<(t>=3?4:t>=2?2:1);i++)add(who(),glaze[(at+i*3)%glaze.length])
  if(t>=2&&v.star)add(who(),pick(T.star[lang],key+'s'))
  if(t>=2)add(who(),pick(T.rival[lang],key+'r'))
  if(t<3&&M().heat>=45)add(who(),pick(T.hater[lang],key+'h'),true)
  return out
 }
 // ---------- Sau trận ----------
 // ctx = {line, club, comp, big, lang, league (vòng giải: bình chọn), n (vòng)}
 // Gộp các pha cùng kiểu: "cú cứu thua xuất thần (7′, 69′, 82′)".
 function group(list,li){
  const by=new Map()
  for(const h of [...list].sort((x,y)=>x.m-y.m))by.set(h.st,[...(by.get(h.st)??[]),h.m])
  return [...by].slice(0,4).map(([st,ms])=>desc[st][li]+' ('+ms.map(m=>m+'′').join(', ')+')').join(', ')
 }
 function after(a,ctx){
  if(!g||g.retired||!M())return []
  const s=state(),key=roundKey()+'-'+g.day
  if(s.key===key)return []
  s.key=key
  const list=classify(a,ctx.big).sort((x,y)=>y.s+(y.kind==='goal'?8:0)-x.s-(x.kind==='goal'?8:0))
  if(!list.length)return list
  const best=list[0],lang=ctx.lang,li=lang==='vi'?0:1
  const keep={s:best.s,st:best.st,m:best.m,line:String(ctx.line).slice(0,80),comp:String(ctx.comp).slice(0,40),d:g.day}
  if(best.kind==='goal'){s.top.push(keep);s.top.sort((x,y)=>y.s-x.s);s.top.length=Math.min(keepTop,s.top.length)}
  // Clip highlight: bàn thắng và kiến tạo từ mức khá, pha phòng ngự từ mức cao.
  if(tier(best.s)<(best.kind==='def'?2:1))return list
  const v={p:g.name,no:g.no,club:ctx.club,line:ctx.line,m:best.m,d:desc[best.st][li],star:starName()}
  let text=fill(pick(T.clip[lang],key+best.st),v)
  if(list.length>1)text+='\n'+fill(T.combo[lang],{p:g.name,n:list.length,list:group(list,li)})
  social(T.acct[lang],text,1,'',false)
  const p=M().feed[0],t=tier(best.s),boost=[1,1.4,2.4,4.5][t]
  Object.assign(p,{clip171:{st:best.st,s:best.s,m:best.m,k:best.kind},verified:true,likes:Math.round(p.likes*boost),comments:comments(best,lang,v,key),tags:[tagOf[best.st][li],'#'+letters(g.name)]})
  p.views=Math.round(p.likes*(14+best.s/3));p.shares=Math.round(p.likes*(.04+t*.05))
  if(t>=3)p.viral=true
  s.n++
  // Lan truyền: pha càng đẹp càng hút CĐV, khán giả trung lập và quốc tế.
  impact(Math.round((pro()?260:30)*t*(1+best.s/100)),t>=2?1:0,t>=3?-2:0)
  if(t>=2){opinion.mood(4,t);if(lang==='en')opinion.mood(5,t)}
  if(best.s>=80)profile180.feature((best.s-70)/4,lang)
  if(best.s>=80)article(lang==='vi'?'Siêu phẩm • '+ctx.comp:'Highlight • '+ctx.comp,fill(pick(T.article[lang],key),v),(lang==='vi'?'Phút '+best.m+', '+g.name+' tạo ra '+desc[best.st][0]+'. Đoạn clip đạt hàng triệu lượt xem chỉ sau vài giờ.':'In minute '+best.m+', '+g.name+' produced '+desc[best.st][1]+'. The clip racked up millions of views within hours.'))
  const goal=list.find(h=>h.kind==='goal')
  if(ctx.league&&goal)vote(goal,ctx,key)
  return list
 }
 // Bình chọn Bàn thắng đẹp nhất vòng: bạn và 2 cầu thủ AI cùng giải.
 function vote(best,ctx,key){
  const s=state();if(!pro()||best.s<50||s.vote===key)return
  s.vote=key
  const lang=ctx.lang,li=lang==='vi'?0:1,d=seasonData(pro()),styles=['long','volley','curl','fk','chip','solo','dive']
  const others=d.players.filter(p=>p.id>0&&p.goals>0&&p.pos<2).sort((x,y)=>y.goals-x.goals||x.id-y.id)
  const r=seed(key+'v'),picks=[others[r%Math.max(1,Math.min(8,others.length))],others[(r>>>3)%Math.max(1,Math.min(12,others.length))]].filter(Boolean)
  const rows=[[g.name,best.st,best.s+Math.min(10,Math.log10(Math.max(10,M().fans)))],...picks.filter((p,i,l)=>l.indexOf(p)===i).map((p,i)=>[p.name,styles[(r>>>(i*4+5))%styles.length],48+(r>>>(i*5+2))%46])]
  const total=rows.reduce((x,y)=>x+y[2]**2,0)
  const pct=rows.map(x=>Math.round(100*x[2]**2/total)),won=pct[0]>=Math.max(...pct)
  if(won){s.wk++;s.all++;impact(pro()?900:80,1,0)}
  const text=T.vote[lang].replace('{n}',ctx.n)+'\n'+rows.map((x,i)=>(i===0?'⭐ ':'• ')+x[0]+' • '+desc[x[1]][li]+' • '+pct[i]+'%').join('\n')+'\n'+(won?(lang==='vi'?'🏆 '+g.name+' thắng bình chọn!':'🏆 '+g.name+' wins the vote!'):(lang==='vi'?'Bàn của '+g.name+' xếp sau, tiếc thật!':g.name+' just missed out!'))
  social(T.voteAcct[lang],text,won?1:0,'',false)
  const names=lang==='vi'?fanNames:enNames,at=seed(key+'c'),bank=T.voteSay[won?'win':'lose'][lang]
  Object.assign(M().feed[0],{vote171:won?1:0,verified:true,tags:[lang==='vi'?'#BànThắngĐẹpNhấtVòng':'#GoalOfTheRound'],comments:[0,1,2].map(i=>({name:names[(at+i*3)%10],msg:fill(bank[(at+i)%bank.length],{p:g.name,no:g.no}),neg:false,lang}))})
 }
 // ---------- Lễ trao giải ----------
 // Bàn thắng đẹp nhất mùa cho gala170: bàn đẹp nhất của bạn (từ 60 điểm) đấu với 2 bàn của cầu thủ AI trong danh sách đủ điều kiện.
 function award(all,y){
  const s=g.goal171,me=s?.y===y?s.top[0]:null,r=seed('goal-season-'+y+'-'+g.name)
  const ai=all.filter(p=>p.id!==0&&p.pos<2&&p.goals>0).slice(0,20)
  const rows=[0,1].map(i=>ai[(r>>>(i*4))%Math.max(1,ai.length)]).filter((p,i,l)=>p&&l.indexOf(p)===i).map((p,i)=>[p.id,p.name,p.team,p.pos,72+(r>>>(i*5+8))%25])
  if(me&&me.s>=60)rows.push([0,g.name,pro()*100+L().team,g.pos,me.s])
  if(!rows.length)return null
  rows.sort((x,z)=>z[4]-x[4]||(x[0]===0?-1:1))
  return {k:'goal',w:rows[0],n:rows.slice(0,3)}
 }
 // ---------- Giao diện ----------
 function art(p){
  const c=p.clip171;if(!c||!desc[c.st])return ''
  const stars='★★★★★'.slice(0,1+tier(c.s)+(c.s>=95?1:0))
  return '<div class=clip171><span>'+(icon[c.st]||'⚽')+'</span><div><b>▶ '+c.m+'′</b><small>'+stars+' '+c.s+'/100</small></div></div>'
 }
 function view(){
  const s=g.goal171,list=s?.y===yearNo()?s.top:[]
  modal('Pha bóng đẹp nhất mùa','<p class=mint>Thắng bình chọn Bàn thắng đẹp nhất vòng: '+(s?.y===yearNo()?s.wk:0)+' lần mùa này • '+(s?.all??0)+' lần cả sự nghiệp</p>'+
   (list.length?list.map((x,i)=>'<div class=log><small>#'+(i+1)+' • '+esc(x.comp)+' • '+x.m+'′</small><p>'+(icon[x.st]||'⚽')+' '+esc(desc[x.st][0])+' • '+x.s+'/100</p><small>'+esc(x.line)+'</small></div>').join(''):'<p>Chưa có bàn thắng đẹp nào mùa này.</p>'))
 }
 function validate(p){
  const s=p.goal171;if(s===undefined)return
  const int=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi,str=(x,n)=>typeof x==='string'&&x.length<=n
  if(!s||typeof s!=='object'||!int(s.y,0,1000)||!int(s.wk,0,100)||!int(s.all,0,5000)||!int(s.n,0,1e6)||!str(s.key,80)||!str(s.vote,80)||!Array.isArray(s.top)||s.top.length>keepTop
   ||!s.top.every(x=>x&&int(x.s,0,100)&&Object.hasOwn(desc,x.st)&&int(x.m,0,130)&&str(x.line,80)&&str(x.comp,40)&&int(x.d,0,30000)))throw Error()
 }
 return {classify,after,vote,award,art,view,validate,state,desc,tier}
})()
