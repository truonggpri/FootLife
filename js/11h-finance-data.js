// V0.20.4 • Tham số tài chính CLB. Đơn vị triệu £ trừ khi ghi khác.
// Đây là tham số cân bằng ước lượng (tham chiếu mùa 2024/25), không phải báo cáo tài chính chính thức.
// markets[c]: tv [cố định, phần theo hạng] • gate £ bình quân mỗi khán giả • cap [sân nhỏ, sân lớn] (chỗ)
//   spon, merch: chuẩn thị trường • k [nhỏ, lớn]: quy mô thương mại • L, F [nhỏ, lớn] • own: hỗ trợ chủ cho đội lớn nhất
//   cup: thưởng vô địch cúp quốc nội • prize: thưởng hạng nhất • euro: dự cúp châu Âu
// clubs[tên]: ghi đè cho CLB lớn (cap, d = nhu cầu mỗi trận, gate, k, L, F, o = hỗ trợ chủ, q = % doanh thu cho chuyển nhượng).
const finance204data={
 markets:{
  1:{tv:[110,60],gate:55,cap:[17000,40000],spon:300,merch:120,k:[.06,.3],L:[25,50],F:[8,30],own:10,cup:4,prize:30,euro:1},
  2:{tv:[45,95],gate:40,cap:[12000,45000],spon:280,merch:130,k:[.03,.25],L:[20,55],F:[5,30],own:5,cup:2,prize:15,euro:1},
  3:{tv:[35,55],gate:35,cap:[12000,40000],spon:220,merch:90,k:[.03,.25],L:[20,55],F:[5,30],own:8,cup:2,prize:15,euro:1},
  4:{tv:[40,50],gate:35,cap:[15000,50000],spon:240,merch:100,k:[.03,.25],L:[20,55],F:[5,30],own:5,cup:2,prize:15,euro:1},
  5:{tv:[18,35],gate:30,cap:[12000,40000],spon:200,merch:90,k:[.03,.2],L:[20,50],F:[5,25],own:10,cup:1,prize:10,euro:1},
  6:{tv:[4,12],gate:18,cap:[3000,30000],spon:60,merch:30,k:[.03,.2],L:[10,45],F:[3,20],own:2,cup:1,prize:4,euro:1},
  7:{tv:[5,10],gate:22,cap:[6000,28000],spon:60,merch:30,k:[.03,.2],L:[10,45],F:[3,20],own:2,cup:1,prize:4,euro:1},
  8:{tv:[6,10],gate:8,cap:[5000,25000],spon:400,merch:30,k:[.02,.12],L:[5,30],F:[3,20],own:10,cup:2,prize:5,euro:0},
  9:{tv:[.2,.3],gate:2.5,cap:[6000,20000],spon:4,merch:.6,k:[.1,.8],L:[10,50],F:[2,15],own:1.2,cup:.05,prize:.1,euro:0}
 },
 // V0.20.7 • Trả góp, nợ, đổi chủ.
 // min, share: phí từ £min triệu và từ share × doanh thu bên mua thì trả góp; now: phần trả ngay, còn lại chia đều hai kỳ sau.
 // owe: tổng khoản trả góp còn nợ tối đa (× doanh thu). owner, broke: xác suất đổi chủ mỗi mùa (bình thường, đang nợ).
 // boost: hỗ trợ của chủ mới (× doanh thu), takeover: tỷ lệ chủ mới bơm tiền (còn lại là rút vốn), cut: % doanh thu bị cắt khi rút vốn.
 plan207:{min:20,share:.12,now:.4,owe:.5,owner:.015,broke:.15,boost:[.05,.12],takeover:.6,cut:6},
 // Thưởng lũy kế Champions League: dự, vào 1/8, tứ kết, bán kết, chung kết, vô địch.
 euro:[25,10,12,15,18,20],
 clubs:{
  'Arsenal':{cap:60700,d:66000,gate:72,k:.9,L:78,F:82},
  'Liverpool':{cap:61300,d:72000,gate:65,k:.95,L:92,F:92},
  'Manchester City':{cap:53400,d:56000,gate:66,k:1,L:72,F:85,o:25},
  'Chelsea':{cap:40300,d:52000,gate:75,k:.88,L:78,F:84,o:40},
  'Manchester United':{cap:74000,d:80000,gate:62,k:1,L:95,F:95,o:30},
  'Tottenham':{cap:62850,d:62000,gate:75,k:.72,L:55,F:70,q:27},
  'Newcastle':{cap:52300,d:60000,gate:55,k:.5,L:50,F:58,o:70},
  'Aston Villa':{cap:42600,d:46000,k:.35,L:55,F:40,o:25},
  'West Ham':{cap:62500,d:60000,gate:45,k:.3,L:40,F:40},
  'Everton':{cap:52800,d:52000,k:.3,L:55,F:38},
  'Brighton':{cap:31800},'Brentford':{cap:17250},'Fulham':{cap:29600},'Bournemouth':{cap:11300},
  'Wolves':{cap:31750},'Nottingham Forest':{cap:30400},'Crystal Palace':{cap:25200},
  'Leeds United':{cap:37600,d:38000,L:50},'Burnley':{cap:21900},'Sunderland':{cap:49000,d:42000,L:40},
  'Real Madrid':{cap:83000,d:90000,gate:80,k:1.05,L:100,F:100},
  'Barcelona':{cap:60000,d:80000,gate:75,k:1,L:96,F:98,q:12},
  'Atlético Madrid':{cap:70000,d:64000,gate:55,k:.55,L:70,F:60},
  'Athletic Bilbao':{cap:53300,d:50000,k:.3,L:65},'Real Betis':{cap:60700,d:55000,k:.3},
  'Sevilla':{cap:43800,d:40000,k:.3,L:60},'Valencia':{cap:49400,d:42000,k:.3,L:60},
  'Real Sociedad':{cap:39500},'Villarreal':{cap:23000},
  'Inter Milan':{cap:75800,d:70000,gate:55,k:.65,L:85,F:72},
  'AC Milan':{cap:75800,d:72000,gate:55,k:.65,L:88,F:76},
  'Juventus':{cap:41500,d:44000,gate:80,k:.75,L:90,F:80},
  'Napoli':{cap:54700,d:52000,k:.45,L:55,F:60},'Roma':{cap:70600,d:62000,k:.45,L:55,F:55},
  'Lazio':{cap:70600,d:42000,k:.3},'Atalanta':{cap:25000},'Fiorentina':{cap:43000},
  'Bayern Munich':{cap:75000,d:90000,gate:60,k:1.05,L:95,F:88},
  'Dortmund':{cap:81365,d:85000,gate:40,k:.6,L:72,F:70},
  'Leverkusen':{cap:30200,k:.35,o:25},'RB Leipzig':{cap:47000,k:.35,o:40},
  'Frankfurt':{cap:58000,d:56000,k:.3},'Stuttgart':{cap:60000,d:58000,k:.3},
  'Paris Saint-Germain':{cap:48000,d:60000,gate:85,k:1.1,L:65,F:85,o:150},
  'Marseille':{cap:67400,d:62000,k:.4,L:70,F:55},'Lyon':{cap:59000,k:.35,L:60},
  'Monaco':{cap:18500,k:.25,o:40},'Lille':{cap:50000,k:.25},
  'Benfica':{cap:64600,d:58000,gate:30,k:.45,L:82,F:55,q:35},
  'Porto':{cap:50000,d:45000,gate:30,k:.38,L:80,F:45,q:35},
  'Sporting CP':{cap:50000,d:44000,gate:30,k:.35,L:70,F:40,q:35},
  'Ajax':{cap:55000,d:55000,gate:35,k:.38,L:82,F:50,q:35},
  'PSV':{cap:35000,d:35000,gate:35,k:.28,L:65,F:30,q:35},
  'Feyenoord':{cap:51000,d:48000,gate:30,k:.28,L:68,F:32,q:35},
  // Saudi: hợp đồng thương mại với doanh nghiệp nhà nước được tính vào tài trợ, chủ sở hữu bơm thêm.
  'Al Hilal':{cap:60000,d:30000,k:.65,L:55,F:40,o:60,q:35},
  'Al Nassr':{cap:25000,d:24000,k:.6,L:45,F:50,o:60,q:35},
  'Al Ittihad':{cap:62000,d:30000,k:.5,L:50,F:35,o:50,q:35},
  'Al Ahli':{cap:62000,d:28000,k:.45,L:45,F:30,o:45,q:35},
  'Al Qadsiah':{k:.3,o:30},'NEOM':{k:.25,o:25},
  'Thép Xanh Nam Định':{cap:20000,d:21000,o:3},'Công An Hà Nội':{cap:22000,o:4},
  'Hà Nội FC':{cap:22000,o:3,L:60},'Thể Công Viettel':{cap:22000,o:3,L:55},
  'Hoàng Anh Gia Lai':{cap:10000,d:12000,L:45}
 }
}
