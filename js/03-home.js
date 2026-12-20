function render(){
 pop.close();configure();init();initMedia();startLife();ensureWorld();ensureMedical();ensureCoaching();setupPeople();advanceWorld();wire150.sync();syncCups();syncNT();monthly();tickPeople();syncHonours();offPitch.sync();opinion.sync();feed82.sync();inbox83.sync();fx84.sync();buzz152.sync();press151.preview();rival160.sync();rival160.preview();rival160.tick();gala170.sync()
 let nx=nextNT(),cx=nextCup(),ok=save(),l=L(),f=l&&finished(),on=l?gameDay():g.day===7,live=l?.live
 document.body.className='playing'+(on?' bigday':'')
 panel.className='phone w'+wall
 preview(g)
 $('readout80').innerHTML=g.retired?'':`
  <div class="vitals80"><div class="row"><h2>Thể trạng</h2><button class=bare onclick="profile()">Hồ sơ ↗</button></div>
   ${metric('Năng lượng',g.e)}${metric('Tinh thần',g.m)}${metric('Hạnh phúc',R().joy)}
   ${offPitch.link()}
  </div>`
 if(g.retired){panel.innerHTML=`<div class=card><div class=tag>SỰ NGHIỆP</div><h1>${esc(g.name)}</h1>Giải nghệ • 40 tuổi<p>${l.history.length} mùa • ${g.trophies} cúp • ${pounds(g.wallet)}</p></div>`+choice('Y tế & kỷ luật','Xem bệnh án và thẻ phạt','medicalHub()')+choice('Di sản sự nghiệp','Giải thưởng, kỷ lục và cột mốc','awardsHub(2)')+(ntSeason()?choice('Đội tuyển Việt Nam','Thống kê quốc tế','ntHub()'):'')+choice('Phòng danh hiệu','Xem lịch sử đấu cúp','cupHistory()')+choice('Thế giới bóng đá','Xem 9 giải quốc gia','worldHome()')+choice('Lịch sử sự nghiệp','Xem thành tích từng mùa','historyView()')+choice('Thẻ cầu thủ','Xem chỉ số cuối cùng','profile()')+choice('Nhật ký cuộc đời','Gia đình và sự nghiệp','diary()')+choice('Gia đình','Xem người thân','directory(0)')+choice('Tài sản','Tổng kết tài chính','finance()')+choice('Truyền thông','Xem lại hành trình','hub()')+choice('Bản lưu','Bắt đầu sự nghiệp mới','slots()');resize();return}
 let status=l?(f?'Vô địch • '+table()[0].name:(first()?'Đá chính':'Dự bị')+' • HLV '+g.c+'/100'+(nx?' • Tuyển thủ':captain()?' • Đội trưởng':'')):'Ngày '+g.day+'/7 • HLV '+g.c+'/100'
 const unavailable=pro()&&!f?absence():''
 if(unavailable)status=unavailable+' • '+contestName(contest())
 const apps=menu80()
 const badges=[...paths,...morePaths,...mediaIcons,...extraIcons,...familyIcons]
 if(pro())badges[11]='M9 3H15V9H21V15H15V21H9V15H3V9H9Z'
 const nextAction=l?(on?'fixture()':'advance(true)'):'next()'
 const label=l?(f?'Tổng kết mùa':live?'Tiếp tục':on?(unavailable?'Xem trận':'Ra sân'):'Tới trận'):on?(g.stage===3?'Kết quả':'Tuyển chọn'):'Ngủ đến sáng mai'
 const contest80=nx?'Việt Nam':cx?cupNames[cx.c]:l?title():'Học viện'
 const stage80=nx?ntStage(nx):cx?cupLabel(cx.c,cx.r):l?(f?'Chung cuộc':'Vòng '+(round()+1)+' / '+total()):'Tuần thử việc'
 panel.innerHTML=`<div class="season">
  <div class="date80">
   <button onclick="lockPhone()" aria-label="Khóa màn hình lúc ${watch()}">${icon('M6 10H18V21H6ZM8 10V7A4 4 0 0 1 16 7V10')} ${watch()}</button>
   <span>${fullDate()}</span>
   <button onclick="finance()" aria-label="Tài chính">${icon(morePaths[1])} ${pro()?pounds(g.wallet):money(g.cash)}</button>
  </div>
  <section class="match80 ${nx?'national80':cx?'cup80':''}">
   <button class="fixture" onclick="${nx?'ntHub()':cx?'cupView('+cx.c+',1,'+cx.r+')':l?'standings()':'calendar()'}">
    <div class=row><span class=tag>${contest80}</span><small>${stage80} ›</small></div>
    ${l?(f?'<h2>Hạng '+rank()+' / '+clubs.length+'</h2>':board(live?live.us+' – '+live.them:on?'15:00':date(matchDay()))):
     '<div class="trial80"><h2>'+esc(g.city)+' · U17</h2><div>'+Array.from({length:7},(_,i)=>'<b class="'+(i+1===g.day?'today':i<g.day?'done':'')+'">'+(i+1)+'</b>').join('')+'</div></div>'}
    <div class="status80">${status}</div>
   </button>
   <div class="dock">${l&&!on?'<button onclick="advance()">Qua ngày</button>':''}<button class=cta onclick="${nextAction}">${label} ${icon('M4 12H20 M14 6L20 12L14 18')}</button></div>
  </section>
  <button class=ticker onclick="notifications()"><b>Tin mới</b><span>${esc(g.log[0].split(' — ').slice(1).join(' — '))}</span>${icon('M9 6L15 12L9 18')}</button>
  ${wire150.ticker()}
  ${rival160.link()}
  ${gala170.link()}
  <div class="pages7">
   <div class=pg7>
    <button onclick="setPage7(0)">Sự nghiệp</button>
    <button onclick="setPage7(1)">Đời sống</button>
    <button class=globe7 onclick="worldHome()">Thế giới</button>
    ${stats161.link()}
    ${l?'<button class=cups71 onclick="cupHub()">Cúp</button>':''}
    ${pro()?'<button onclick="ntHub()">Tuyển</button>':''}
    <button id=find80 aria-label="Tìm nhanh" onclick="search80()">${icon('M17 17L22 22M19 11A8 8 0 1 1 3 11A8 8 0 1 1 19 11')}</button>
   </div>
   <div class=apps>${apps.map((n,i)=>{
    const unread=i===1&&(!g.read&&!on||R().all.some(p=>p.unread))||i===11&&(hurting()||unavailable)||i===6&&f||i>=12&&M().unread[i-12]
    return `<button class=app onclick="launch(${i})" ${(on&&[0,4].includes(i))||(!l&&[8,9].includes(i))||((live||f)&&i===9)?'disabled':''}>
     <span class=tile>${icon(badges[i])}${unread?'<i aria-label="Tin mới"></i>':''}</span><span>${n}</span>
    </button>`
   }).join('')}</div>
  </div>
  <div id=save>${ok?'Đã lưu · Ô '+(active+1):'Không lưu được • Kiểm tra bộ nhớ trình duyệt'}</div>
 </div>`
 setPage7(phonePg)
}
function menu80(){
 return ['Tập luyện','Tin nhắn','Hồ sơ',L()?'Lịch & BXH':'Lịch','Đời sống','Nhật ký','Hợp đồng','Tài chính','Đội hình','Mô phỏng','Thông báo',pro()?'Y tế':'Chủ đề','Mạng XH','Báo chí','Họp báo','Quảng cáo','Nhà đất','Garage','Mua sắm','Đầu tư','Gia đình','Hẹn hò','Bạn bè','Cuộc đời']
}
function search80(){
 const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d')
 const apps=panel.querySelectorAll('.app')
 const results=menu80().map((label,i)=>[label,'launch('+i+')',apps[i].disabled])
 results.push(['Thế giới','worldHome()'],['Ngoài sân cỏ','offPitch.open()'],['Bản lưu','slots()'])
 if(L())results.push(['Cúp','cupHub()'])
 if(pro())results.push(['Thống kê mùa','stats161.open()'],['Đội tuyển Việt Nam','ntHub()'],['HLV & chiến thuật','coachRoom()'])
 if(g.reports78?.length)results.push(['Phân tích trận đấu','matchEngine.report()'])
 modal('Tìm nhanh','<input id="query80" type="search" aria-label="Tên chức năng" placeholder="Tên chức năng…" autocomplete="off"><div id="links80" aria-live="polite"></div>')
 const field=$('query80')
 field.oninput=()=>{
  const q=clean(field.value.trim())
  $('links80').innerHTML=results.filter(([s])=>clean(s).includes(q)).map(([s,fn,off])=>choice(s,off?'Tạm khóa':'Mở →',fn,off)).join('')||'<p>Không tìm thấy mục phù hợp.</p>'
 }
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('links80').querySelector('button:enabled')?.click()}
 field.oninput();field.focus()
}
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!pop.open&&$('find80')){
  e.preventDefault();search80()
 }
})
function setPage7(n){
 phonePg=n
 panel.querySelectorAll('.app').forEach((e,i)=>e.hidden=(Math.floor(i/12)!==n))
 panel.querySelectorAll('.pg7 button').forEach((e,i)=>{e.classList.toggle('sel7',n===i);if(i<2)e.setAttribute('aria-pressed',String(n===i))})
 resize()
}
function launch(i){if(i===11&&pro())return medicalHub();if(i>=20)return directory(i-20);if(i>=16)return shop(i-16);if(i===4)return leisure();if(i>=12)return hub(i-12);if(i<6)openApp(i);else [market,finance,squad,fastMenu,notifications,wallpaper][i-6]()}
function lockPhone(){
 document.querySelector('.ovr80')?.remove()
 $('readout80').replaceChildren()
 panel.innerHTML=`<div class=locked><div class=tag>FOOTBALL LIFE</div><h1>${watch()}</h1>${fullDate()}<p class=box>${esc(g.log[0])}</p><button class=cta onclick="render()">Mở khóa ↑</button><button onclick="wallpaper()">Chủ đề giao diện</button></div>`
 resize()
}
function wallpaper(){modal('Chủ đề giao diện',['Đêm sân cỏ','Hoàng hôn','Bắc cực quang'].map((x,i)=>`<button class="choice w${i}" onclick="wall=${i};try{localStorage.setItem('fl-wall',wall)}catch{}render()">${x} ${wall===i?'✓':''}</button>`).join(''))}
function notifications(){modal('Thông báo',choice('Truyền thông',digits(M().fans)+' người theo dõi • '+questions().length+' câu hỏi','hub(2)')+(M().ad?choice('Hợp đồng quảng cáo','Hạn trước vòng '+M().ad.end,'hub(3)'):'')+(!g.read&&!(L()?gameDay():g.day===7)?choice('Tin nhắn mới','Nhấn để xem','messages()'):'')+(L()&&finished()?choice('Mùa giải đã kết thúc','Xem bước tiếp theo','summary()'):'')+g.log.slice(0,6).map(x=>'<div class=log>'+esc(x)+'</div>').join(''))}
function help(){
 modal('Cách chơi V0.17.1','<details class=help80 open><summary>Điều khiển và thi đấu</summary><p>Nhấn kính lúp hoặc Ctrl + K để tìm nhanh một chức năng. Mỗi pha trong trận cho kinh nghiệm đúng kỹ năng, liều thành công và trận lớn cho nhiều hơn. Đạt cột mốc như 15 bàn hay 10 kiến tạo để mở đặc điểm riêng có tác dụng trong trận. Xem tiến độ trong Thẻ cầu thủ. Ở sân tập, đặt giáo án tuần để chọn trọng tâm và cường độ. HLV hé lộ dần khoảng tiềm năng của bạn. Ở kỳ chuyển nhượng, ngồi vào bàn đàm phán để mặc cả lương, thời hạn, vai trò, phí lót tay và điều khoản giải phóng. Đòi quá cao, CLB có thể rút lời mời. Lương có phụ phí ngôi sao theo hạng thế giới: siêu sao top 10 nhận gấp 2,4 lần ở 5 giải lớn và tới 6,5 lần ở Saudi Pro League. Saudi vẫn trả giá siêu sao cho huyền thoại từng giành Quả bóng vàng. Đá hay để leo bảng xếp hạng thế giới: ngôi sao có thể nhận lời mời giữa mùa dù còn hợp đồng, và chuyển ngay ở kỳ chuyển nhượng mùa đông (3 vòng từ giữa mùa). Còn ít mùa hợp đồng hoặc ít được đá chính, hãy chọn Cho mượn: điều khoản ghi rõ cam kết đá chính, mua đứt và gọi về. Chọn Trực tiếp 2D khi ra sân để xem cả trận, thay đổi tốc độ hoặc tự xử lý pha bóng. Trên điện thoại, nút Camera chuyển giữa theo bóng và toàn sân. Mở Hồ sơ → Phân tích trận đấu để xem 5 trận gần nhất. Mở Ngoài sân cỏ để xử lý chuyện trong tuần và theo dõi tâm lý. Vào Đội hình → HLV & chiến thuật để xem sơ đồ, đề xuất lối chơi và nhận mục tiêu. Khi ký chuyên nghiệp, mở Y tế để kiểm tra chấn thương và án treo giò. Tua nhanh sẽ nghỉ các trận bị cấm hoặc chưa bình phục. Nhấn đồng hồ để khóa màn hình hoặc đổi chủ đề giao diện.</p></details><details class=help80><summary>Trận đấu</summary><p>Số pha xử lý mỗi trận thay đổi theo OVR của bạn so với đối thủ, phong độ và tương quan hai đội: đá chính 3–10 pha, dự bị 2–5 pha, chưa tính pha nối tiếp. Tiền đạo và tiền vệ out trình đối thủ thì có nhiều bóng hơn; hậu vệ và thủ môn gặp đối thủ mạnh thì nhiều việc hơn. Màn hình trước trận ghi số pha dự kiến. Thanh Thế trận cho biết đội nào đang ép. Đội đang ép có nhiều cơ hội hơn và mọi lựa chọn của bạn dễ thành công hơn một chút. Câu dẫn thay đổi theo tỷ số và thời gian: đang thua cuối trận thì nên liều, đang dẫn thì nên chắc chắn. Rê bóng hoặc tranh chấp thành công có thể mở ra ngay một pha dứt điểm. Khi Dâng cao và đội đang ép, bóng có thể sớm quay lại chân bạn. Tiền đạo có nút Chuyền cho đồng đội ở mỗi cơ hội dứt điểm: hợp khi bạn ở góc hẹp hoặc xa khung thành, bàn thắng tính là kiến tạo của bạn. Thể lực giảm theo phút thi đấu và mỗi lựa chọn liều, dưới 60 thì kỹ năng giảm. Nút ★ là động tác đặc biệt khi chân không thuận hoặc kỹ thuật từ 2 sao. Tranh chấp liều thất bại có thể nhận thẻ, hai thẻ vàng là bị đuổi. Báo cáo trận ghi tên người ghi bàn, kiến tạo và biểu đồ thế trận.</p></details><details class=help80><summary>Tường thuật và phân tích</summary><p>Mỗi trận có BLV bình luận trực tiếp. Khi bạn chơi ở giải nước ngoài, BLV đài sở tại bình luận bằng tiếng Anh. Sau trận, mở Phân tích trận đấu để xem điểm của cả 22 cầu thủ, bản đồ cú sút và toàn bộ lời tường thuật. Báo chí sẽ nhắc lại khoảnh khắc nổi bật nhất của bạn trong trận.</p></details><details class=help80><summary>Chỉ đạo trong trận</summary><p>Khi còn trên sân, chọn Giữ vị trí, Dâng cao hoặc Pressing. Dâng cao giúp pha liều dễ thành công hơn nhưng trận đấu mở hơn. Pressing đẩy thế trận lên nhưng tốn sức nhất và dễ nhận thẻ. Ở phút 45 bạn chọn cách nói chuyện trong phòng thay đồ. Đòi hỏi cả đội chỉ hiệu quả khi tiếng nói của bạn đủ lớn: tuổi, băng đội trưởng, niềm tin HLV và uy tín. Khi thể lực dưới 50, bạn có thể xin rời sân để giảm nguy cơ chấn thương. Nếu đá chính mà chơi kém hoặc kiệt sức, HLV sẽ rút bạn ra ở phút 70.</p></details><details class=help80><summary>Mạng xã hội</summary><p>Mỗi bài đăng có lượt xem, lượt chia sẻ và có thể lan truyền. Bài thách đấu, bài đăng ngay sau trận hay và bài gắn hashtag đang thịnh hành dễ lan truyền hơn. Hashtag xu hướng xuất hiện sau các sự kiện lớn, chạm vào để xem mọi người đang nói gì. Tài khoản nổi bật có dấu ✓: CLB, đồng đội, hội CĐV, trang chế ảnh và bình luận viên. Khi trả lời một bình luận chê, bạn có thể đá xoáy lại. Cách này dễ gây tranh cãi và làm nhóm khán giả đó ác cảm hơn. Khán giả nước ngoài viết tiếng Anh, nên bạn cũng trả lời họ bằng tiếng Anh.</p></details><details class=help80><summary>Tác động</summary><p>Hình ảnh công chúng, tổng hợp từ dư luận, mạch chuyện, uy tín và tranh cãi, quyết định CLB nào để ý tới bạn, mức lương đề nghị, khả năng đàm phán và giá quảng cáo. Scandal và đá xoáy trên mạng có thể khiến nhãn hàng rút hợp đồng và HLV phật ý. Người đại diện tin bạn sẽ giới thiệu thêm CLB tốt hơn, còn mất tin cậy thì họ rời đi. Gia đình gắn bó giúp giảm áp lực và hồi phục chấn thương nhanh hơn. Xem chi tiết ở màn hình Tác động trong Dư luận, Ngoài sân cỏ hoặc Hợp đồng.</p></details><details class=help80><summary>Tin nhắn</summary><p>Gia đình, người yêu, đồng đội, nhóm chat của đội và người đại diện tự nhắn cho bạn sau các sự kiện lớn: trận hay hoặc tệ, tin chuyển nhượng, tranh cãi, chấn thương, vô địch. Đồng đội ở CLB nước ngoài nhắn tiếng Anh. Mỗi tin mới có 3 cách trả lời nhanh trong 3 ngày. Cách bạn trả lời ảnh hưởng tới độ gắn bó, áp lực, sự tự tin và quan hệ với người đại diện.</p></details><details class=help80><summary>Dư luận và báo chí</summary><p>Mở Mạng XH rồi chọn Dư luận để xem thái độ của từng nhóm khán giả: CĐV CLB hiện tại, CLB cũ, đối thủ, tuyển Việt Nam, người xem trung lập và khán giả quốc tế. Phong độ, tin đồn, tranh cãi và chuyển CLB tạo ra các mạch chuyện kéo dài nhiều tuần rồi lắng dần. Sáu tòa soạn có giọng khác nhau. Báo nước ngoài viết bằng tiếng Anh khi bạn chơi ở châu Âu, Ả Rập hoặc trong các trận quốc tế. Trả lời phỏng vấn khiêm tốn giúp báo chuyên môn và báo quê nhà thân thiện hơn, phát ngôn gây chú ý được báo lá cải thích. Sáng ngày thi đấu có bài nhận định với dự đoán tỉ số và đội hình dự kiến. Sau mỗi trận giải, ba tờ báo chấm điểm bạn theo giọng riêng. Cứ 4 vòng có một chuyên mục: so sánh với ngôi sao cùng vị trí, thống kê 4 trận, cột mốc sắp tới hoặc tin đồn từ lời hỏi mua thật. Mục Báo chí lưu 80 bài, chia trang 10 bài.</p><p>Bảng tin có tài khoản thế giới: sao AI và CLB đăng bài về hat-trick, trận đậm, địa chấn, vô địch và bom tấn, kèm hàng hashtag Thế giới đang bàn. Sau mỗi trận giải có thread trận đấu và meme khi trận có điểm nhấn. Cầu thủ đối thủ và ngôi sao của CLB đang hỏi mua bạn có thể nhắn tin riêng; trả lời thân thiện hoặc đá xoáy.</p><p>Khi đá chuyên nghiệp, một cầu thủ AI cùng vị trí, cùng lứa và đẳng cấp sát bạn trở thành kình địch. Chạm thanh KÌNH ĐỊCH trên màn hình chính để so kè số liệu mùa, hạng thế giới, thành tích đối đầu và lịch sử các mùa. Khi hai đội gặp nhau ở giải quốc nội có bài nhận định đại chiến, tin nhắn khiêu khích, bài báo và hashtag sau trận. Cuối mùa, ai có hạng thế giới cao hơn thắng cuộc đua mùa đó.</p></details><details class=help80><summary>Danh hiệu</summary><p>Vào Thế giới → Giải thưởng & di sản để xem hai cuộc đua cá nhân, cách tính điểm và hành trình sự nghiệp. Kết quả được chốt khi hoàn tất mùa chuyên nghiệp.</p><p>Hết mùa chuyên nghiệp, thanh LỄ TRAO GIẢI xuất hiện trên màn hình chính. Lần lượt xem đề cử và người thắng: Cầu thủ trẻ xuất sắc (tối đa 21 tuổi), Thủ môn xuất sắc, Cầu thủ xuất sắc nhất giải, Vua phá lưới, Đội hình tiêu biểu giải, Đội hình tiêu biểu thế giới và Quả bóng vàng. Khi được vinh danh, bạn chọn bài phát biểu khiêm tốn, xúc động hoặc tự tin; khi chỉ được đề cử, chọn cách phản ứng. Lựa chọn ảnh hưởng tới CĐV, uy tín, tranh cãi, tâm trạng và báo chí, kèm bài báo và bài đăng mạng xã hội. Xem lại các lễ trao giải trước ở Giải thưởng & di sản.</p><p>Mạng xã hội phân tích từng pha của bạn: sút xa, vô lê, cứa lòng, đá phạt, lốp bóng, đánh đầu, solo qua người, chân không thuận, Panenka; kiến tạo chọc khe, vẩy má ngoài, đánh gót; xoạc bóng, phá bóng trên vạch, cứu thua. Pha đẹp nhất trận lên clip highlight với điểm đẹp 0–100. Điểm càng cao bình luận càng cuồng nhiệt và càng hút CĐV. Sau mỗi vòng giải có bình chọn Bàn thắng đẹp nhất vòng; bàn đẹp nhất mùa được đề cử ở Lễ trao giải. Xem top 5 ở Giải thưởng & di sản → Pha bóng đẹp nhất mùa.</p></details><details class=help80><summary>Chuyển nhượng</summary><p>Vào Thế giới → Chuyển nhượng để xem tin đồn và cầu thủ trẻ. Trong Hợp đồng, chọn giải muốn đến trước khi ký. Mỗi đề nghị cho phép thương lượng một điều khoản.</p></details><details class=help80><summary>Đội tuyển Việt Nam</summary><p>Mở Tuyển để theo dõi lịch triệu tập. Đạt phong độ 6,70 trở lên sau vòng 5, 12 và 19 để khoác áo Việt Nam. Lịch 4 mùa: World Cup, AFF Cup, Asian Cup, AFF Cup. AFF Cup đá giữa mùa sau vòng 14 và không nằm trong lịch FIFA, nên CLB thiếu bạn trong thời gian tập trung. Asian Cup cần 4 điểm ở vòng loại. Mỗi HLV tuyển có sơ đồ và tiêu chí riêng. Bạn cạnh tranh suất đá chính với các tuyển thủ Việt Nam cùng vị trí. Đủ 20 trận, 25 tuổi và có uy tín, bạn có thể nhận băng đội trưởng. Thành tích ở đội tuyển cộng vào xếp hạng thế giới và giá trị chuyển nhượng, kết quả giải lớn làm thay đổi dư luận Việt Nam. Sau đợt tập trung có thể chấn thương. Với AFF Cup, CLB có thể không nhả người: bạn chọn ở lại hoặc lên tuyển.</p></details><details class=help80><summary>Bắt đầu sự nghiệp</summary><p>Tạo cầu thủ ở U17 hoặc ra mắt tại một trong 9 giải quốc gia. Từ OVR 55, CLB V.League có thể ký chuyên nghiệp sớm để bạn lên đội một từ 16 tuổi. Từ OVR 64, CLB nước ngoài có thể mời cả gia đình sang và đưa bạn vào học viện, rồi đôn lên đội một khi đủ trình hoặc khi bạn đủ 18 tuổi. Dưới 18 tuổi, bạn chỉ chuyển CLB trong nước theo luật FIFA. Mỗi ô lưu giữ một sự nghiệp trên trình duyệt này. Bấm Bản lưu để đổi cầu thủ.</p></details><details class=help80><summary>Tuần thử việc</summary><p>Trong tuần thử việc, tập cùng đội để tăng niềm tin HLV. Ngày 7 cần 65 điểm để đá chính. Mở Lịch để xem công thức.</p></details><details class=help80><summary>Tập luyện</summary><p>Sau khi gia nhập CLB, mở Đội hình để xem điều kiện ra sân. Tập luyện tăng dần chỉ số. Sau vòng 12 và 24, kỹ thuật và chân yếu lần lượt tăng một sao, tối đa 5 sao.</p></details><details class=help80><summary>Lịch và giải đấu</summary><p>Nút Thống kê cạnh Thế giới mở bảng xếp hạng cầu thủ mùa này theo bàn, kiến tạo, bàn + kiến tạo, sạch lưới, điểm trung bình (tối thiểu 40% số vòng) và số trận, cho từng giải hoặc gộp 9 giải. Dòng của bạn được làm nổi, kèm hạng thật nếu ngoài top 30. Mô phỏng cho phép chơi nhanh đến cuối mùa. Sau mùa U17 bạn có thể ký chuyên nghiệp ở tuổi 18. Mở Cúp để xem Champions League và cúp quốc gia. Lịch & BXH hiển thị các trận giữa tuần. Nhấn Tới trận để tới trận kế tiếp ở mọi đấu trường. Mở Thế giới để xem bảng điểm, lịch đấu, danh sách cầu thủ và những mùa đã qua. Các giải có 26, 34 hoặc 38 vòng. Cuối mùa, vào Hợp đồng để chọn CLB và thương lượng.</p></details><details class=help80><summary>Đời sống và bản lưu</summary><p>Ở trang Đời sống, hàng cuối mở gia đình, hẹn hò từ 18 tuổi, bạn bè và nhật ký. Giữ liên lạc để duy trì tin tưởng và hạnh phúc. Khi có con, chi phí học tập trừ theo tháng. Hàng trên mở nhà đất, xe, mua sắm và đầu tư. Thuế và chi phí là giả lập. Khi chuyển thành phố bạn trở về ký túc xá, vẫn giữ nhà đã mua. Mở Bản lưu để tải hoặc nhập tệp JSON. Bốn ứng dụng đầu trang Đời sống dành cho truyền thông. Thanh NÓNG trên màn hình chính là bản tin toàn cầu: hat-trick, trận đậm, địa chấn, đổi ngôi đầu, vô địch, cột mốc ghi bàn, bom tấn chuyển nhượng và số 1 thế giới ở cả 9 giải. Khi bạn chơi ở nước ngoài, bản tin viết bằng tiếng Anh. Bấm số người theo dõi để xem lượng CĐV và anti-fan. Bạn có thể đăng bài một lần mỗi ngày, trả lời phỏng vấn và nhận quảng cáo. Mức tranh cãi từ 65 sẽ chặn hợp đồng quảng cáo mới. Tất cả bài đăng và bình luận chỉ tồn tại trong game.</p></details><details class=help80><summary>Cài đặt</summary><p>Nhấn đồng hồ để khóa màn hình hoặc đổi chủ đề giao diện. Bật hoặc tắt âm thanh bằng nút loa. Lịch, đội hình, tiền tệ và hợp đồng đều được mô phỏng.</p></details>')
}
