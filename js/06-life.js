const life=()=>g.life,monthNo=d=>{let dt=new Date(Date.UTC(2027,6,11+d));return dt.getUTCFullYear()*12+dt.getUTCMonth()},monthLabel=m=>(m%12+1)+'/'+Math.floor(m/12)
const goods=[
 ['Studio ven sông',85000,550],['Căn hộ trung tâm',220000,1400],['Penthouse Ánh Dương',640000,3950],['Biệt thự sân vườn',1250000,7200],['Dinh thự Đồi Thông',3600000,17500],
 ['Mây City',12000,85],['Atlas GT',58000,320],['Raven SUV',98000,490],['Aero V12',350000,1750],['Nova RS',720000,3200],
 ['Áo khoác phố',180,0],['Vest Ý',2400,0],['Đồng hồ cơ',8500,1],['Chrono vàng',65000,1],['Điện thoại S',950,2],['Điện thoại Fold',1900,2],['Dây chuyền bạc',650,3],['Nhẫn kim cương',12000,3],['Giày Sprint • +1%',230,4],['Giày Elite • +2%',1250,4],
 ['Cà phê góc phố',20000],['Nhà hàng ven sông',80000],['Thương hiệu thời trang',140000],['Học viện bóng đá',400000]]
const upgrades=[['Nội thất',5000,'+2 tinh thần mỗi sáng'],['Phòng gym',18000,'Tập hiệu quả hơn 15%'],['Hồ bơi',35000,'+8 năng lượng mỗi sáng'],['Sân bóng',65000,'Tập hiệu quả hơn 25%']]
const section=i=>i<5?0:i<10?1:i<20?2:3,owned=i=>life()?.assets.find(a=>a.i===i),pal=['#f34756','#21c6b7','#458bfc','#ffd164','#dee6f5','#485069']
const here=()=>!pro()?g.city:town(pro(),L().team)
const town=(c,t)=>c>2?cityList[c][t]:c===1?['London','Liverpool','Manchester','London','Manchester','London','Newcastle','Birmingham','Brighton','London','Liverpool','London','London','London','Bournemouth','Wolverhampton','Nottingham','Leeds','Burnley','Sunderland'][t]:['Madrid','Barcelona','Madrid','Bilbao','Villarreal','Sevilla','San Sebastián','Valencia','Sevilla','Girona','Vigo','Pamplona','Palma','Madrid','Getafe','Barcelona','Vitoria','Valencia','Elche','Oviedo'][t]
function startLife(){
 g.life??={month:monthNo(g.day),assets:[],wear:[-1,-1,-1,-1,-1],car:-1,home:-1,saving:0,debt:0,prices:[90,150,48],stocks:[0,0,0],real:[100,100,100,100,100],ledger:[],reports:[],spent:0,earned:0,tax:0,used:[],gift:0}
}
const hasUp=j=>owned(life()?.home)?.up.includes(j),boots=()=>[18,19].includes(life()?.wear[4])?life().wear[4]-17:0
function cost(i){return Math.round(goods[i][1]*(i<5?life().real[i]/100:1))}
const sale=a=>Math.round((a.i<5?cost(a.i)+a.up.reduce((v,j)=>v+upgrades[j][1]*.5,0):a.price)*[.95,.85,.5,.75][section(a.i)])
function wealth(){let l=life();return g.wallet+Math.round(g.cash/32000)+l.saving-l.debt+l.assets.reduce((v,a)=>v+sale(a),0)+l.stocks.reduce((v,n,i)=>v+n*l.prices[i],0)}
function ledger(t,x,transfer=false){
 let l=life();g.wallet+=x
 if(!transfer){l.earned+=Math.max(0,x);l.spent+=Math.max(0,-x)}
 l.ledger.unshift([monthLabel(l.month),t,x]);l.ledger.length=Math.min(100,l.ledger.length)
}
const rate=()=>taxes[pro()]
function monthly(to=g.day){
 if(!life())return
 let l=life()
 while(l.month<monthNo(to)){
 let m=l.month
 familyBill();if(pro())ledger('Sinh hoạt',-living[pro()])
 if(l.home>=0&&!owned(l.home)&&l.prepaid!==m)ledger('Tiền thuê nhà',-goods[l.home][2])
 if(l.saving){let interest=Math.round(l.saving*.003);l.saving+=interest;l.earned+=interest}
 if(l.debt){let fee=Math.ceil(l.debt*.007),due=Math.min(l.debt,Math.ceil(l.loan/24));ledger('Lãi vay',-fee);ledger('Trả gốc',-due,true);l.debt-=due}
 for(let a of l.assets){
 let [name,base,x]=goods[a.i]
 if(a.i<5){ledger('Bảo trì • '+name,-Math.round(x*.16));if(a.rent)ledger('Cho thuê • '+name,x)}
 else if(a.i<10){ledger('Bảo hiểm và bảo dưỡng • '+name,-x);a.price=Math.max(base*.2,Math.round(a.price*.988))}
 else if(a.i>=20){let gain=Math.round(base*((Math.random()-.45)*.095+(a.manager?.017:0)));ledger(name,gain);a.result+=gain;if(a.manager){ledger('Quản lý • '+name,-300);a.result-=300}}
 }
 l.prices=l.prices.map(v=>Math.max(5,Math.round(v*(.87+Math.random()*.28))))
 l.real=l.real.map(v=>Math.max(65,Math.min(230,v*(.975+Math.random()*.052))))
 if(g.wallet<0&&l.saving){let x=Math.min(-g.wallet,l.saving);l.saving-=x;ledger('Bù thiếu từ tiết kiệm',x,true)}
 if(g.wallet<0&&wealth()<0){
 l.assets=[];l.home=l.car=-1;l.wear.fill(-1);l.debt=0;l.stocks.fill(0);g.wallet=0;g.m=15;l.failed=monthLabel(m);note('Phá sản • Đã thanh lý tài sản và xóa nợ')
 }
 l.reports.unshift([monthLabel(m),l.earned,l.spent,l.tax,wealth()]);l.reports.length=Math.min(36,l.reports.length);l.spent=l.earned=l.tax=0;l.month++
 }
}
function salary(amount,label){
 let fee=Math.round(amount*agents[g.agent][1]/100),tax=Math.round((amount-fee)*rate()),net=amount-fee-tax
 ledger(label,amount);if(fee)ledger('Hoa hồng',-fee);if(tax)ledger('Thuế thu nhập',-tax);life().tax+=tax
 g.pay.unshift([date(g.day),label,net,fee]);g.pay.length=Math.min(50,g.pay.length);return net
}
function doneLife(msg,fn){note(msg);render();fn?.()}
function finance(){
 let l=life()
 modal('Ngân hàng',`<div class=brand><small>Tài sản ròng • Theo giá thanh lý</small><h1>${pounds(wealth())}</h1>Số dư ${pounds(g.wallet)} • Ví ${money(g.cash)}</div>
 ${l.failed?'<p class=warm>Phá sản tháng '+l.failed+'. Đã thanh lý tài sản để xóa nợ.</p>':''}
 <p>Thuế giả lập ${Math.round(rate()*100)}% sau hoa hồng. Sinh hoạt ${pounds(living[pro()])}/tháng. Khi thiếu tiền, tự rút tiết kiệm. Cuối tháng nếu cả số dư và tài sản ròng đều âm, bạn phá sản.</p>`+
 choice('Báo cáo tháng '+monthLabel(l.month),'Thu '+pounds(l.earned)+' • Chi '+pounds(l.spent)+' • Thuế '+pounds(l.tax),'reports()')+
 choice('Tiết kiệm và vay vốn','Tiết kiệm '+pounds(l.saving)+' • Nợ '+pounds(l.debt),'loans()',g.retired)+
 choice('Kho tài sản',l.assets.length+' tài sản • Xem và quản lý','shop(4)')+
 choice('Chuyển £100 vào ví','+3.200.000 ₫','exchange(1)',g.wallet<100||g.retired)+choice('Đổi 32.000 ₫ sang £1','Nạp vào ngân hàng','exchange(-1)',g.cash<32000||g.retired)+choice('Sao kê lương và tài trợ','Chi tiết phí đại diện','oldFinance()'))
}
function exchange(k){let v=k>0?100:-1;ledger('Đổi tiền',-v,true);g.cash+=v*32000;render();finance()}
function reports(){
 let l=life()
 modal('Dòng tiền',`<p>Đơn vị GBP • Thu chi bao gồm giao dịch mua bán, không tính luân chuyển vốn vay và tiết kiệm.</p>`+[[monthLabel(l.month),l.earned,l.spent,l.tax,wealth()],...l.reports].map(([m,a,b,c,d])=>`<details><summary>${m} • ${pounds(a-b)}</summary><p>Thu ${pounds(a)} • Chi ${pounds(b)}<br>Trong đó thuế ${pounds(c)} • Tài sản ròng ${pounds(d)}</p></details>`).join('')+'<p class=tag>100 GIAO DỊCH GẦN NHẤT</p>'+l.ledger.map(([m,t,x])=>`<div class=log><small>${m} • ${esc(t)}</small><div class="${x<0?'warm':'mint'}">${pounds(x)}</div></div>`).join(''))
}
function loans(){
 let l=life(),max=pro()?g.deal.wage*12:0
 modal('Tiết kiệm & tín dụng',`<p>Số dư ${pounds(g.wallet)} • Tiết kiệm ${pounds(l.saving)} • Nợ ${pounds(l.debt)}</p><label>Số tiền (£)<input id=amount type=number min=1 step=1 value=1000></label><p id=warn class=warm></p>`+
 ['Gửi tiết kiệm','Rút tiết kiệm','Vay ngân hàng','Trả bớt nợ'].map((t,i)=>choice(t,['Lãi 0,3% mỗi tháng','Không mất phí','Tối đa '+pounds(max)+' • 24 tháng • Lãi 0,7%/tháng trên dư nợ','Không phạt trả trước'][i],'fund('+i+')',i===2&&(!max||!!l.debt))).join(''))
}
function fund(i){
 let l=life(),n=+$('amount').value
 if(!Number.isSafeInteger(n)||n<=0||n>[g.wallet,l.saving,(g.deal?.wage||0)*12,Math.min(l.debt,g.wallet)][i]){$('warn').textContent='Số tiền vượt hạn mức hoặc không hợp lệ.';return}
 if(i<2)l.saving+=i?-n:n;else if(i===2)l.debt=l.loan=n;else l.debt-=n
 ledger(['Gửi tiết kiệm','Rút tiết kiệm','Giải ngân','Trả nợ'][i],[-n,n,n,-n][i],true);render();loans()
}
const categories=['Nhà đất','Garage','Mua sắm','Đầu tư','Kho tài sản']
function artItem(i,p=0){
 let c=pal[p],k=section(i),type=goods[i][2],shape=''
 if(k===0){
 let w=114+i*26,h=55+i*8
 shape=`<path fill="#1b4e50" d="M0 102L320 81V150H0Z"/><rect x="${160-w/2}" y="${114-h}" width="${w}" height="${h}" fill="#e0cdb9"/><rect x="${153-w/2}" y="${107-h}" width="${w+14}" height="8" fill="#273456"/><path fill="#2e4868" d="M145 114V71H174V114Z"/>${Array.from({length:i+1},(_,j)=>`<rect x="${109-i*13+j*12}" y="${120-h}" width="9" height="${h-16}" fill="#305571"/><rect x="${202+i*13-j*12}" y="${120-h}" width="9" height="${h-16}" fill="#f9a955"/>`).join('')}${i>1?'<rect x="130" y="19" width="60" height="40" fill="#426282" stroke="#fff" stroke-width="4"/>':''}<path d="M115 121H220L254 138H83Z" fill="${i>2?'#53dcd5':'#9aaabd'}"/>`
 }else if(k===1){
 let h=[56,61,42,66,63][i-5]
 shape=`<ellipse cx="160" cy="117" rx="128" ry="11" fill="#071932"/><path d="M41 103L42 78L87 72L120 ${h}H190L228 74L267 83L281 103L273 112H46Z" fill="${c}"/><path d="M101 74L125 ${h+4}H184L214 75Z" fill="#132941"/><path d="M160 ${h}V77" stroke="${c}" stroke-width="5"/><path d="M52 80L224 79L149 86Z" fill="#ffffff91"/><path d="M247 87H267L273 94Z" fill="white"/><path d="M100 106L204 93L196 107Z" fill="#11213888"/>${[85,232].map(x=>`<circle cx="${x}" cy="105" r="21" fill="#11172c"/><circle cx="${x}" cy="105" r="13" fill="#93aec6"/><circle cx="${x}" cy="105" r="7" fill="#203555"/>`).join('')}`
 }else if(k===2)shape='<g transform="translate(160 75)" fill="'+pal[i%6]+'" stroke="white" stroke-width="3">'+[
 '<path d="M-24 -50L-60 -28L-44 1L-34 -5V50H34V-5L44 1L60 -28L24 -50Q0 -21 -24 -50Z"/>',
 '<rect x="-15" y="-57" width="30" height="114"/><circle r="34" fill="#142544" stroke="#edbd67" stroke-width="6"/><path d="M0 -21V0L17 8" fill="none"/>',
 '<rect x="-28" y="-53" width="56" height="106" rx="9"/><path d="M-10 -45H10M-8 45H8"/>',
 '<circle r="36" fill="none" stroke="#ffda80" stroke-width="7"/><path d="M-18 -33L0 -53L18 -33L0 -15Z"/>',
 '<path d="M-68 27L-62 -22Q-38 -4 -24 -26L16 2Q34 11 61 12L70 27Z"/><path d="M-30 0L-7 -12M-17 7L6 -5M-4 13L19 1" fill="none"/>'][type]+'</g>'
 else shape='<rect x="61" y="42" width="198" height="81" fill="#ecceaa"/><path d="M50 60L66 26H254L270 60Z" fill="'+pal[i-20]+'"/><rect x="75" y="72" width="170" height="51" fill="#153452"/><text x="160" y="102" fill="white" font-size="14" text-anchor="middle">'+goods[i][0]+'</text>'
 return `<svg viewBox="0 0 320 150" width="100%" style="border-radius:14px;background:linear-gradient(#4065a3,#f4a586 67%,#18314b 68%)"><circle cx="250" cy="43" r="22" fill="#ffe6a6"/>${shape}</svg>`
}
function shop(k){
 let l=life(),items=goods.map((t,i)=>i).filter(i=>k===4?owned(i):section(i)===k)
 modal(categories[k],`<div class="row log"><small>${here()}</small><b class=mint>${pounds(g.wallet)}</b></div>`+
 (k===4?'<div class=box>Nhà • '+(l.home<0?'Ký túc xá':goods[l.home][0])+'<br>Xe • '+(l.car<0?'Xe đội bóng':goods[l.car][0])+'<p>Trang bị • '+(l.wear.filter(n=>n>=0).map(n=>goods[n][0]).join(' · ')||'Mặc định')+'</p>Cổ phiếu • '+pounds(l.stocks.reduce((v,n,i)=>v+n*l.prices[i],0))+'</div>':'')+
 (k===0?choice(l.home<0?'Ký túc xá miễn phí':goods[l.home][0],l.home<0?'Chọn chỗ ở bên dưới':'Chuyển về ký túc xá','move(-1)',l.home<0||g.retired):'')+
 (k===3?choice('Sàn cổ phiếu','3 mã giả lập • Cập nhật hàng tháng','stockMarket()'):'')+
 (k!==4?choice('Kho tài sản','Xem bộ sưu tập và tủ đồ','shop(4)'):'')+
 '<div class=gallery>'+items.map(i=>`<button onclick="item(${i})">${artItem(i,owned(i)?.paint??i%6)}${goods[i][0]}<small>${owned(i)?(k===4?pounds(sale(owned(i))):'Đã sở hữu'):pounds(cost(i))}</small></button>`).join('')+'</div>'+(items.length?'':'<p>Chưa có vật phẩm. Ghé Garage hoặc Mua sắm để bắt đầu.</p>')+choice('Ngân hàng','Quản lý dòng tiền','finance()'))
}
function item(i,p=owned(i)?.paint??i%6){
 let l=life(),a=owned(i),k=section(i),[name,base,x]=goods[i],price=cost(i),w=l.wear[x]===i
 let html=artItem(i,p)+'<p>Số dư '+pounds(g.wallet)+' • '+(a?'Giá bán '+pounds(sale(a)):'Giá mua '+pounds(price))+'</p>'
 if(k===0)html+='<p>'+(a?a.city:here())+' • Thuê '+pounds(x)+'/tháng • Bảo trì nếu mua '+pounds(Math.round(x*.16))+'/tháng.</p>'
 if(k===1)html+='<p>Phí bảo hiểm và bảo dưỡng '+pounds(x)+'/tháng • Khấu hao 1,2%/tháng. Dùng xe khi đi tập hoặc đi chơi để tiết kiệm 1 giờ (tối thiểu 1 giờ).</p>'
 if(k===3)html+='<p>Lãi hoặc lỗ mỗi tháng từ −4,3% đến +5,3%. Quản lý cải thiện kết quả thêm 1,7% vốn, phí £300/tháng.</p>'
 if(k===2)html+='<p>'+(x===4?'Trang bị để tăng xác suất xử lý bóng.':'Mỗi loại dùng một món. Mua mới tăng 3 tinh thần.')+'</p>'
 if(g.retired)return modal(name,html)
 if(!a){
 if(k===1)html+='<div class=row>'+pal.map((v,j)=>`<button aria-label="Sơn số ${j+1}" class=sw style="background:${v};outline:${j===p?'2px solid white':'none'}" onclick="item(${i},${j})"></button>`).join('')+'</div>'
 html+=choice('Mua • '+pounds(price),g.wallet<price?'Chưa đủ tiền':'Thanh toán ngay','buy('+i+','+p+')',g.wallet<price)
 if(k===0&&l.home!==i)html+=choice('Thuê căn này','Trả tháng đầu ngay • Tự gia hạn','move('+i+')',g.wallet<x)
 }else{
 if(k===0){
 if(l.home!==i)html+=choice(a.rent?'Dừng cho thuê':'Cho thuê',pounds(x)+'/tháng','toggleAsset('+i+')')+(a.city===here()?choice('Dọn vào ở','Tự động dừng cho thuê','move('+i+')'):'')
 html+=upgrades.map(([t,v,d],j)=>choice((a.up.includes(j)?'✓ ':'')+t+' • '+pounds(v),d+' khi ở tại đây','upgrade('+i+','+j+')',a.up.includes(j)||g.wallet<v)).join('')
 }
 if(k===1)html+=choice(l.car===i?'Cất vào garage':'Chọn xe di chuyển','Áp dụng cho buổi tập và đi chơi','equip('+i+')')
 if(k===2)html+=choice(w?'Cất vào tủ đồ':'Trang bị','Thay món cùng loại','equip('+i+')')
 if(k===3)html+=choice(a.manager?'Thôi thuê quản lý':'Thuê quản lý','Lãi lũy kế '+pounds(a.result),'toggleAsset('+i+')')
 if(k<3)html+=choice('Khoe lên mạng xã hội',postLimit()||'Khán giả sẽ phản ứng theo trận gần nhất','showOff('+i+')',!!postLimit())
 html+=choice('Bán lại • '+pounds(sale(a)),'Xác nhận ở bước sau','sellAsk('+i+')')
 }
 modal(name,html+backShop(k))
}
function backShop(k){return '<button class=goBack onclick="shop('+k+')">← '+categories[k]+'</button>'}
function buy(i,p){
 let v=cost(i),l=life()
 if(owned(i)||g.wallet<v)return
 ledger('Mua '+goods[i][0],-v)
 lifeEvent('Mua '+goods[i][0]+' • '+here());l.assets.push({i,paint:p,price:v,city:here(),up:[],rent:false,manager:false,result:0})
 g.m=clamp(g.m+3);doneLife('Đã mua '+goods[i][0],()=>item(i))
}
function move(i){if(i>=0&&!owned(i)){if(g.wallet<goods[i][2])return;ledger('Thuê '+goods[i][0],-goods[i][2]);life().prepaid=life().month}life().home=i;if(owned(i))owned(i).rent=false;doneLife('Chỗ ở • '+(i<0?'Ký túc xá':goods[i][0]),()=>shop(0))}
function toggleAsset(i){let key=i<5?'rent':'manager';owned(i)[key]=!owned(i)[key];render();item(i)}
function upgrade(i,j){let [n,v]=upgrades[j];if(g.wallet<v||owned(i).up.includes(j))return;owned(i).up.push(j);ledger(n,-v);render();item(i)}
function equip(i){let l=life(),o=i<10?l:l.wear,k=i<10?'car':goods[i][2];o[k]=o[k]===i?-1:i;render();item(i)}
function sellAsk(i){modal('Bán '+goods[i][0]+'?',choice('Xác nhận bán','Nhận '+pounds(sale(owned(i)))+'. Dừng sử dụng và các nâng cấp đi kèm.','sellAsset('+i+')')+backShop(section(i)))}
function sellAsset(i){
 let l=life();ledger('Bán '+goods[i][0],sale(owned(i)));l.assets=l.assets.filter(a=>a.i!==i)
 if(l.home===i)l.home=-1;if(l.car===i)l.car=-1;l.wear=l.wear.map(n=>n===i?-1:n)
 doneLife('Đã bán '+goods[i][0],()=>shop(4))
}
function showOff(i){
 if(postLimit()||!owned(i))return
 let m=M(),f=matchFacts(),recent=f&&g.day-(f.day??(L().opening+round()*7))<=2,bad=recent&&f.loss,good=recent&&f.star&&!bad
 let name=goods[i][0],t=bad?'Vừa thua trận đã khoe '+name:good?'Phần thưởng sau màn trình diễn xuất sắc':'Một ngày ngoài sân cỏ'
 social(g.name,'Thành viên mới trong bộ sưu tập của tôi • '+name, bad?-1:1)
 let post=m.feed[0];post.asset=i;post.paint=owned(i).paint
 post.comments[0]={name:'Hà Vy',neg:!!bad,msg:bad?'Thua trận mà vẫn khoe đồ sao?':good?'Trận vừa rồi chơi quá hay. Xứng đáng!':'Gu của bạn đẹp đấy!'}
 impact(good?380:100,bad?-4:good?4:1,bad?12:good?-3:1)
 article('Đời sống',t,g.name+' vừa chia sẻ ảnh '+name+'. '+(recent?f.stampLine:''))
 // V0.20.0: bình luận bàn đúng món đồ và thời điểm đăng.
 voice200.showOff(i,[post,m.news[0]],bad?'bad':good?'good':'',post.comments[0])
 if(bad)controversy('Bài khoe '+name+' ngay sau trận thua gây tranh cãi.')
 // V0.20.0: trước đây dòng này dùng biến của hàm đăng bài nên báo lỗi, bỏ qua giới hạn một bài mỗi ngày.
 offPitch.shift(bad?10:good?-3:-1,bad?-2:1)
 m.lastPost=g.day;m.posts++;note(t);render();hub(0)
}
const tickers=['SKY • Công nghệ','GOAL • Thể thao','BAY • Du lịch']
function stockMarket(){
 let l=life()
 modal('Cổ phiếu giả lập','<p>Số dư '+pounds(g.wallet)+' • Giá thay đổi từ −13% đến +15% mỗi tháng.</p>'+tickers.map((s,i)=>`<p>${s} • ${pounds(l.prices[i])}/CP<br>Đang giữ ${l.stocks[i]} CP</p><div class=row>${choice('Mua 10',pounds(l.prices[i]*10),'trade('+i+',10)',g.wallet<l.prices[i]*10)}${choice('Bán 10',pounds(l.prices[i]*10),'trade('+i+',-10)',l.stocks[i]<10)}</div>`).join('')+backShop(3))
}
function trade(i,n){let l=life(),v=n*l.prices[i];if(n>0&&g.wallet<v||l.stocks[i]+n<0)return;l.stocks[i]+=n;ledger(tickers[i],-v);render();stockMarket()}
const outings=[['Rạp chiếu phim',12,2,9,0],['Nhà hàng',85,2,10,18],['Mời đồng đội đi chơi',450,4,18,-10],['Tiệc sinh nhật',1500,5,25,-18],['Gửi tiền cho bố mẹ',500,1,14,0],['Quỹ bóng đá trẻ',2500,2,12,0],['Maldives',7000,48,45,40],['Dubai',4200,48,35,30],['Paris',2700,48,30,25],['Ibiza',3200,48,40,20]]
function leisure(){
 let l=life()
 modal('Đời sống','<p>'+watch()+' • '+pounds(g.wallet)+(pro()?'':' • '+money(g.cash))+'</p>'+choice('Sinh hoạt hằng ngày',pro()?'Ăn uống, hồi phục, ngoại ngữ, đồng đội, CĐV':'Ăn uống, nghỉ ngơi, gặp bạn, làm thêm','actions(1)')+
 (l.car>=0?'<p>Di chuyển bằng '+goods[l.car][0]+'</p>':'')+outings.map(([n,v,h,m,e],i)=>{
 let travel=i>=6;if(!travel&&i<4&&l.car>=0)h--
 let block=(l.used[i]===g.day||i===3&&l.party===g.age)?'Đã thực hiện':travel&&(!L()||matchDay()-g.day<=2)?'Cần 2 ngày trống trước trận':g.wallet<v?'Chưa đủ tiền':!travel&&g.h+h>22?'Quá 22 giờ':g.e+e<0?'Cần hồi sức':''
 return (i===6?'<p class=tag>DU LỊCH • 2 NGÀY</p>':'')+choice(n+' • '+pounds(v),block||[(travel?'2 ngày':h+' giờ'),'+'+m+' tinh thần',e?change(e)+' năng lượng':'',i===5?'+5 uy tín':i===2?'+3 HLV':''].filter(Boolean).join(' • '),'outing('+i+')',!!block)
 }).join('')+'<p>Đã gửi về nhà '+pounds(l.gift)+'</p>')
}
function outing(i){
 let l=life(),[n,v,h,m,e]=outings[i];if(g.wallet<v)return
 offPitch.shift(i>=6?-15:i===4?-8:i===3?5:-3)
 ledger(n,-v);l.used[i]=g.day
 if(i===2){g.c=clamp(g.c+3);mates().forEach(p=>bond(p,4,2));happy(4)}
 if(i===3)l.party=g.age
 if(i===4){l.gift+=v;bond(person(1),6,4,4);bond(person(0),6,4);say(person(1),'Bố mẹ nhận được tiền rồi. Cảm ơn con!');lifeEvent('Gửi tiền về nhà '+pounds(v))}
 if(i===5){impact(350,5,-4);article('Cộng đồng',g.name+' tài trợ bóng đá trẻ','Khoản đóng góp '+pounds(v)+' sẽ hỗ trợ các em mua dụng cụ tập luyện.')}
 if(i>=6){g.day+=2;morning();l.used[i]=g.day}else g.h+=h-(i<4&&l.car>=0?1:0)
 g.m=clamp(g.m+m);g.e=clamp(g.e+e)
 doneLife((i>=6?'Đã trở về từ ':'')+n+' • '+pounds(v))
}
const extraIcons=['M2 11L12 3L22 11M5 9V21H19V9M10 21V14H14V21','M4 11L6 5H18L20 11M3 18V11H21V18ZM5 18V20M19 18V20M6 14H8M16 14H18','M4 7H20L21 21H3ZM9 10V6A3 3 0 0 1 15 6V10','M3 3V21H21M6 16L12 10L15 13L21 6M16 6H21V11']

