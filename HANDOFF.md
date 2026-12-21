# Bàn giao FootLife · V0.21.6

## V0.21.6

### Âm thanh sân vận động

- Nạp `js/17f-crowd.js` sau `17e-stadium.js`. Khi người chơi bật loa, `crowd216` dùng chung AudioContext với tiếng bấm nút. Bộ sinh số riêng tạo sáu đoạn âm thanh stereo 16 kHz, chuẩn bị dần và dùng lại trong phiên chơi. Không cần tệp âm thanh hay mạng.
- `mix()` điều chỉnh tiếng nền theo derby, thế trận, cú sút và tỷ số sát nút từ phút 75. Địa điểm và bên dứt điểm quyết định cường độ phản ứng. Khi cứu thua, khán giả cổ vũ bên phòng ngự.
- `cue()` so thời gian trước và sau mỗi bước với `motion.kick` và `motion.contact`. Với bàn thắng trực tiếp, cả hai mốc nằm trong 42% đầu của cảnh. Phát chậm tự động, đổi camera và tua bằng thanh trượt không phát lặp. Người chơi chủ động xem lại thì được nghe lại.
- Mỗi lần chuyển giữa trận trực tiếp và xem lại chỉ có một phiên phát. Dừng khi tạm dừng, ẩn trang hoặc rời trận. Lúc kết thúc clip, tiếng nền nhỏ dần để người xem nghe hết phản ứng khán đài.
- Lưu riêng `fl-sound216` và `fl-volume216` trong localStorage, mặc định tắt và 55%. Giữ định dạng bản lưu 210. Trình duyệt thiếu Web Audio vẫn chơi được.
- Chạy `python3 -m unittest discover -s tests -v -k crowd216` để kiểm tra tín hiệu, mức cổ vũ, thời điểm phát, chuyển màn hình, lưu tùy chọn và trường hợp thiếu Web Audio.

## V0.21.5

### Khán đài, thời tiết và địa điểm thi đấu

- Nạp `js/17e-stadium.js` sau `17d-camera.js` và trước `18-boot.js`. `stadium215.upcoming()` dùng `venue(round())`, ngày đấu và đội chủ nhà. Khi đá cúp trên sân khách, lấy quốc gia của đối thủ. U17 dùng khí hậu Việt Nam. Sân trung lập dùng khí hậu giả lập chung vì lịch chưa lưu nước đăng cai.
- `forecast()` dùng bộ sinh số riêng cho nhiệt độ và thời tiết. Nắng, nhiều mây, mưa và tuyết chỉ ảnh hưởng hình ảnh. `js/16-match-engine.js` chốt `track.park215` lúc bắt đầu, sao chép sang báo cáo và kiểm tra khi nhập. `site` nhận −1 (khách), 0 (trung lập), 1 (nhà). `sky` nhận 0–3 và `temp` là số nguyên theo °C. Giữ định dạng 210. Khi thiếu trường này, trận và báo cáo cũ vẫn mở được, không tự suy diễn thời tiết.
- `track.home` lấy giá trị `site` cho trận mới. Trước đây chung kết cúp được ghi −1 vì chỉ trận tuyển mới nhận 0. Trận đang chơi giữ nguyên dữ liệu cũ.
- `stands()` tạo SVG khán đài trước `.field79`. Chọn sân bằng lớp này khi tạo `broadcast.director()`. Màu xanh luôn là đội người chơi. `attach()` cập nhật khu cổ động và lớp thời tiết theo thời điểm phát, độc lập với hướng camera. Khi giảm chuyển động, giữ hiệu ứng tĩnh.
- Chạy `python3 tools/build.py` và `python3 -m unittest discover -s tests -k stadium215 -k camera214 -k motion213 -k replay21 -k highlights212 -k live79`. Lặp lại với `FOOTLIFE_HTML=dist/footlife.html`. Kiểm tra chung kết cúp ở cả hai thứ tự đội, dự báo trước trận, tua ngược khi mưa hoặc tuyết và tải lại giữa trận.

## V0.21.4

### Camera điện ảnh

- Nạp `js/17d-camera.js` sau `17c-motion.js` và trước `18-boot.js`. `camera214.frame()` tính khung hình từ quỹ đạo bóng, thời điểm sút và vị trí người ghi bàn. Lấy mẫu hai bên thời điểm hiện tại để tua ngược về cùng một khung. Không chạy lại trận.
- Trong `js/17-broadcast.js`, chế độ Điện ảnh thu gần khi sút, đổi góc vào đoạn phát chậm bàn thắng và bám người ghi bàn khi ăn mừng. Trong Xem lại và Highlight, bàn thắng dùng góc sau gôn ngay từ đầu. Đây là góc nhìn từ trên cao của sân 2D. Xoay sân ±90° quanh tâm (360, 228), giữ cầu môn bị tấn công ở dưới, xoay ngược số áo và chiếu riêng tên, bóng, bóng đổ và vệt bóng.
- `camera214.bind()` dùng chung cho trận trực tiếp và `js/17b-replay.js`. Trong localStorage, `fl-cam` nhận `film` (mặc định), `0` (toàn sân), `1` (theo bóng) và `goal` (sau gôn). Giữ hai lựa chọn cũ. `fl-zoom214` nhận 1, 1.25 hoặc 1.5. Giảm chuyển động dùng toàn sân và giữ nguyên lựa chọn đã lưu. Không đổi bản lưu sự nghiệp.
- Chạy `python3 tools/build.py` rồi `python3 -m unittest discover -s tests -k camera214 -k motion213 -k broadcast120 -k replay21 -k highlights212 -k live79`. Lặp lại với `FOOTLIFE_HTML=dist/footlife.html`. Kiểm tra hai đầu sân, chữ và bóng khi xoay, tua ngược, đổi zoom trong lúc tạm dừng, trở lại trận và tải lại trang.

## V0.21.3

### Chuyển động cầu thủ và thủ môn

- `js/17-broadcast.js` dựng đội hình và đường bóng theo `pitch191`, sau đó tạo một kế hoạch chuyển động cho mỗi cảnh. Dùng chung cho trận trực tiếp, phát chậm bàn thắng, replay và highlight. Giữ nguyên số áo và nhãn khi thủ môn đổ người.
- `js/17c-motion.js` nạp sau `17b-replay.js`, trước `18-boot.js`. Hàm `motion213.plan()` chọn người chạy chỗ, mở biên, áp sát, theo người và bọc lót. `sample(t)` trả về 22 vị trí và độ vươn người của thủ môn, chỉ dựa trên dữ liệu đầu cảnh và thời điểm chuẩn hóa. Giữ nguyên vị trí kết thúc làm điểm xuất phát cho cảnh sau.
- Khi cứu thua, điểm chạm găng nằm ở đoạn bóng cuối. Nếu bóng bật ra phạt góc sau pha cứu thua, điểm chạm nằm ở cuối đoạn áp chót. Khi phạt đền, hai hàng cầu thủ chờ ngoài vòng cấm. Các kiểu đổ người là minh họa, không tính lại kết quả. Không thay đổi định dạng bản lưu.
- Chạy `python3 tools/build.py` và `python3 -m unittest discover -s tests -k motion213 -k pitch191 -k replay21 -k highlights212 -k broadcast120 -k live79`. Lặp lại với `FOOTLIFE_HTML=dist/footlife.html`. Kiểm tra hai hướng tấn công, tua ngược về cùng thời điểm, phạt đền, cú sút chệch, cứu thua và phạt góc.

## V0.21.2

### Highlight sau trận

- `js/16-match-engine.js` thêm lối vào ở kết quả và báo cáo. Năm báo cáo gần nhất dùng chung `replay210.highlights(i)`. Không đưa loạt luân lưu vào tỷ số highlight.
- Với pha mới, `before212` là tổng số cú sút trước quyết định và `shot212` cho biết quyết định có tạo cú sút hay không. `timeline()` trong `js/17b-replay.js` trừ số cú sút đã bị cắt khỏi danh sách 60 pha, giữ nguyên khóa WeakMap và chèn các pha không sút vào đúng thứ tự. Ký hiệu −1 chỉ dùng trong giao diện, không ghi vào `sh`. Bản cũ có thể thiếu pha cá nhân khi không đủ dữ liệu ghép.
- `start212`, `styles212` và `ids212` lưu trạng thái đá chính, sơ đồ và lối chơi. Dùng `pr` để lấy tên cầu thủ khi tái dựng. Không chạy mô phỏng lần nữa. Cú trúng đích không thành bàn được tính là cứu thua. Cơ hội bỏ lỡ cần xG từ 0,30.
- `vote212` là chỉ số bắt đầu từ 0 trong danh sách toàn trận, độc lập với bộ lọc. Chỉ lưu một lựa chọn mỗi báo cáo và khôi phục lựa chọn trước nếu ghi thất bại. Các trường mới là tùy chọn. Tệp sự nghiệp vẫn dùng định dạng 210.
- Chạy `python3 tools/build.py`, rồi `python3 -m unittest discover -s tests -k highlights212 -k replay21`. Lặp lại với `FOOTLIFE_HTML=dist/footlife.html`. Kiểm tra nút quay lại, giảm chuyển động, pha trùng phút và bình chọn sau khi tải lại.
- Bài kiểm thử hộp thư chuyên nghiệp kiểm tra hai mẫu tin của Tuấn ở U17 để tránh báo lỗi khi tên đồng đội có chữ Tuấn.

## V0.21.1

### Lọc và phát chuỗi cú sút

- `js/17b-replay.js` giữ chỉ số gốc trong `ids` và dùng `position` cho thứ tự sau lọc. Tra cảnh, người ghi bàn và tỷ số theo danh sách gốc. Trúng đích bao gồm bàn thắng. Nhóm trống bị vô hiệu hóa.
- Đổi bộ lọc giữ pha hiện tại nếu còn trong nhóm, nếu không thì chọn pha đầu. Phát chuỗi cần ít nhất hai pha, luôn bắt đầu từ đầu nhóm và dừng ở cuối. Tua hoặc tạm dừng vẫn giữ chế độ chuỗi. Đổi bộ lọc sẽ thoát chế độ này. Khi bật giảm chuyển động, chỉ phát chuỗi khi người chơi chủ động bấm nút.
- Khi tái dựng, dùng phút của thẻ 🟥 trong `track.plays` để hiện cầu thủ ở các pha trước khi bị đuổi. Nếu thiếu mốc này, giữ cách xử lý cũ. Định dạng xuất sự nghiệp vẫn là 210.
- Chạy hai lệnh kiểm thử bên dưới với `-k replay21` để bao gồm cả V0.21.0 và V0.21.1. Kiểm tra thêm trên màn hình 320 px với hai bàn trùng phút, đổi bộ lọc và trở lại trận.

## V0.21.0

### Xem lại cú sút trong Trực tiếp 2D

Sau cú sút đầu tiên, chọn **Xem lại** để mở pha mới nhất. Chạm vào chấm trên bản đồ hoặc chọn một ô trên dải phút. Nếu hai cú sút cùng phút hoặc cùng vị trí, dùng nút trước và sau để duyệt theo thứ tự. Tỷ số hiển thị là tỷ số ngay sau cú sút được chọn. Kéo thanh tua để dừng ở một khung hình, bấm **Phát** để tiếp tục. Tốc độ mặc định là 0,5×, có thể đổi sang 1× hoặc 0,25×.

### Luồng xử lý và vị trí mã

| Tệp | Trách nhiệm |
| --- | --- |
| `js/16-match-engine.js` | Hàm `shot()` ghi kết quả vào `track.sh`. Mỗi phần tử gồm phút, đội (0 là đội bạn), x, y, xG theo phần trăm và kết quả (0 chệch, 1 trúng đích, 2 bàn thắng). |
| `js/17-broadcast.js` | `capture()` lấy diễn biến đã tính. `show()` chuyển cảnh và vị trí ban đầu cho `replay210.remember()`. `director()` vẽ cầu thủ, bóng và vệt bóng. Cờ `scene.review` bỏ đoạn tự phát lại và ăn mừng khi xem thủ công. |
| `js/17b-replay.js` | `open()` giữ các phần tử giao diện trận trong `DocumentFragment`. `select()` chọn pha, tính tỷ số bằng cách trừ các bàn về sau và cập nhật bản đồ. `tick()` chỉ điều khiển đồng hồ phát lại. |
| `css/match90.css`, `index.html` | Giao diện bản đồ, dải phút và nút điều khiển. Nạp `17b-replay.js` sau `17a-pitch.js` và trước `18-boot.js`. |

Khi sửa chuyển động, giữ cho cùng một thời điểm trên thanh tua luôn vẽ ra cùng một khung hình. Tránh gọi `Math.random()` hoặc chạy lại mô phỏng trong lúc xem. Cờ `reviewing` chặn đồng hồ trận. **Trở lại trận** khôi phục giao diện cũ, vị trí cuộn và đặt lại mốc thời gian để trận không nhảy phút.

### Dữ liệu và giới hạn

- Trong phiên, `WeakMap` dùng chính phần tử của `track.sh` làm khóa để tìm lại cảnh và vị trí xuất phát. Sao chép mảng con này sẽ làm mất liên kết với cảnh gốc.
- Sau khi tải lại, những pha cũ có nhãn **Tái dựng**. Vị trí sút, xG và kết quả lấy từ bản lưu. Đường chuyền và vị trí cầu thủ có thể khác lúc diễn ra pha bóng. Trận giữ tối đa 60 cú sút và 30 bản ghi bàn thắng gần nhất. Tên người ghi bàn và kiến tạo chỉ hiện khi còn dữ liệu.
- Định dạng tệp sự nghiệp giữ nguyên. Bản lưu thiếu lịch sử sút sẽ không có pha cũ để xem.

### Kiểm tra trước khi merge

Chạy ở thư mục gốc với Python 3, Playwright và Chromium. Nếu dùng Chromium hệ thống, đặt biến môi trường `CHROMIUM_PATH` trỏ tới tệp thực thi.

```sh
python3 tools/build.py
python3 -m unittest discover -s tests -k replay210
FOOTLIFE_HTML=dist/footlife.html python3 -m unittest discover -s tests -k replay210
```

Hai bài kiểm thử trong `tests/test_game.py` đối chiếu trận trực tiếp có và không xem lại, kiểm tra tải lại, giảm chuyển động và lựa chọn đang chờ. Để chạy nhóm 25 bài đã dùng cho PR #73, thêm `-k live79 -k broadcast120 -k pitch191 -k celeb210 -k match90 -k match91 -k match92` vào cuối mỗi lệnh kiểm thử.

| Thao tác kiểm tra thủ công | Kết quả mong đợi |
| --- | --- |
| Mở trận ở kích thước 390 × 844, đợi cú sút đầu tiên | Nút Xem lại chỉ bấm được sau cú sút đầu tiên. Hộp thoại không tràn ngang. |
| Chọn một bàn thắng rồi tua lùi, đổi tốc độ và xem pha trước | Vệt bóng đi theo quỹ đạo. Tỷ số, phút, xG và chấm đang chọn khớp với pha đang xem. |
| Mở xem lại lúc trận tạm dừng, lúc chờ xử lý hoặc chờ ăn mừng | Khi trở lại, phút và lựa chọn vẫn giữ nguyên. Trận đang tạm dừng chỉ chạy khi bấm Tiếp tục. |
| Tải lại trang giữa trận, bật giảm chuyển động rồi xem một pha cũ | Có nhãn Tái dựng. Pha mở ở khung cuối, vẫn có thể tự phát và tua. |

## V0.20.15

- `loyalty215` dùng `career198.data()` để tính riêng từng CLB. Mỗi mùa có ra sân +6, mỗi 4 lần ra sân +1, mỗi danh hiệu +4. Điểm cộng trung thành tối đa 40. Tiếp tục gắn bó +4 hoặc giữ lời +10. Bản lưu cũ chỉ dùng thành tích xác định được, không phạt hồi tố.
- Cam kết ở Thẻ cầu thủ, khi từ chối lời mời để ở lại hoặc qua bài cam kết trong cuộc đua chuyển nhượng. Thất hứa −35, sang kình địch −30, hai mức có thể cộng dồn. Kình địch gồm đội cùng thành phố trong một giải và các cặp được khai báo trong `pairs`. Cho mượn, hết hạn mượn và gọi về không bị phạt.
- Khi tái ngộ, khán đài vỗ tay hoặc la ó. Không ăn mừng giảm rạn nứt 5, khiêu khích tăng 15. Đủ 5 trận sau khi về đội cũ có thể xin lỗi. Huyền thoại cần 5 mùa có thi đấu, 120 trận, 80 điểm và không còn rạn nứt. Huy hiệu đã đạt hiện ở trang cá nhân kể cả sau khi chuyển đi.
- `g.loyalty215` lưu điểm cộng, rạn nứt, lời hứa, mốc quay lại và huy hiệu theo mã CLB. Nhật ký giữ 36 sự kiện mới nhất. 14 tình huống × 8 mẫu × 2 ngôn ngữ. Chỉ số luân phiên được lưu theo tình huống và ngôn ngữ.
- Kiểm tra bằng `python3 -m unittest discover -s tests -k loyalty215`.

## V0.20.14

- `personal214` thêm 10 chủ đề theo bối cảnh vào trình soạn bài. Các chủ đề dùng lại hiệu ứng tập luyện, tri ân hoặc thách đấu. Bài tài trợ đi theo luồng cũ.
- `g.media.rotation214` lưu chỉ số mẫu theo chủ đề, ngôn ngữ và sắc thái. Xem trước không tiêu hao mẫu. Mỗi chủ đề có 8 chú thích, 8 bình luận ủng hộ, 8 ý kiến trái chiều và 4 phản hồi đồng đội cho mỗi ngôn ngữ bình luận. Nhóm fan và mức thiện cảm do hệ thống dư luận chọn.
- `p.personal214` giữ chủ đề, tên người được gắn thẻ và dữ liệu ảnh. Ảnh ra mắt dựng lại theo HLV, màu áo và số tại lúc đăng. Ảnh máy được chuyển thành JPEG trong trình duyệt, giới hạn 18.000 ký tự mỗi ảnh. Tệp xuất chứa cả ảnh. Album đọc từ bảng tin hiện tại.
- Kiểm tra bằng `python3 -m unittest discover -s tests -k personal214`.

## V0.20.13

- `room213.sync()` chạy sau khi cập nhật danh bạ và lễ ra mắt. Tìm đối thủ bằng `selection().rival.id` và `playerId`. Khi người chơi chưa là đội trưởng, đồng đội đầu tiên khác vị trí đại diện đội. Quy tắc này cũng dùng trong sinh hoạt hằng ngày.
- `g.room213` lưu lời nhắn chờ 7 ngày, thử thách, mốc hoạt động và 8 dòng nhật ký gần nhất. Đổi CLB hoặc sang mùa mới đặt lại trạng thái, giữ chỉ số mẫu tin. Quan hệ vẫn nằm trong `g.people`.
- `friendMatch()` chấm thử thách theo lần ra sân kế tiếp ở giải hoặc cúp CLB. Đạt 7 điểm khi OVR thấp hơn đối thủ hoặc 7,5 nếu ngang hay cao hơn. Niềm tin HLV tăng 3 nếu đạt, giảm 1 nếu trượt. Mỗi 2 lần ra sân có thể có tin mới, mỗi 6 lần ưu tiên thử thách.
- Kiểm tra bằng `python3 -m unittest discover -s tests -k room213`.

## V0.20.12

- `debut.begin()` chạy khi bắt đầu sự nghiệp chuyên nghiệp trực tiếp hoặc sau cặp bài chuyển đội. Gia hạn không mở lễ mới. Số áo hiện tại được giữ theo quy tắc nhường số ở `08-world.js`.
- `g.media.debut` lưu CLB, HLV, ngày bắt đầu, khóa câu hỏi, ảnh và lựa chọn. Ảnh SVG dựng lại từ dữ liệu cầu thủ. `debutCursor` luân phiên 48 câu hỏi với 144 câu trả lời. Giữ thứ tự câu cũ khi bổ sung mẫu để đọc đúng bản lưu.
- Trong 7 ngày, mở từ Thẻ cầu thủ hoặc phỏng vấn. Mỗi câu cập nhật dư luận, tình cảm của fan, uy tín, niềm tin HLV và báo chí. Xem lại không cộng điểm. Chạy thử bằng `python3 -m unittest discover -s tests -k debut`.

## V0.20.11

Khi đổi đội, mở mạng xã hội để đọc lời chia tay của CLB cũ và bài chào mừng của CLB mới. Fan bình luận theo từng thương vụ. Khi mua đứt sau cho mượn, CLB chủ quản đăng lời chia tay. Gia hạn tại chỗ không tạo bài chia tay.

> Kế hoạch [tài chính CLB](docs/V0.19.9-club-finance-plan.md) đã triển khai ở V0.20.4 và V0.20.7 (trả góp, nợ, đổi chủ). Khoản giữ chỗ H không cần: game chưa có hợp đồng ký trước, lời mời được thực hiện ngay khi chấp nhận.

## V0.20.10

Sửa lỗi Trực tiếp 2D không hỏi kiểu ăn mừng.

- **Nguyên nhân.** `broadcast.open → act(k)` gọi `touchBall(k, true)`, nên `matchEngine.choose` chạy nhánh `auto` và `celeb181.after(a, true)` tự áp kiểu mặc định.
- **Sửa.**
  - `act` gọi `touchBall(k, mode.auto || 'live')`. Với `auto === 'live'`, `choose` gọi `celeb181.after(a, false)`, để `pend` chờ.
  - Sau khi vẽ pha bóng, nếu `!mode.auto && celeb181.state().pend >= 0` thì `cheer()` đặt `waiting` và vẽ `celeb181.prompt(a, 'live')`. Các nút có `data-cel`, gắn `onclick` vào `celebrate(i)`.
  - `celebrate(i)` gọi `celeb181.apply(a, i)`, đọc `celeb181.say(i, a)` lên bình luận rồi chạy tiếp.
  - Bật tự động khi đang chờ thì `celebrate(celeb181.auto(a))`. Rời sân khi đang chờ ăn mừng không gọi `act(0)`.
  - `open` hiện lại lựa chọn nếu còn `pend` (tải lại trận).
- `celeb181` xuất thêm `say` và `auto`. `prompt(a, mode)` nhận `'live'`.
- `test_live79_controls_mobile_and_reload` chọn kiểu ăn mừng nếu pha đầu thành bàn.
- Kiểm thử riêng bằng `python3 -m pytest -q -n 0 -k celeb210`.

## V0.20.9

Tiềm năng của cầu thủ người chơi cố định ở 99.

- `create` đặt `g.pot = 99`, thay cho `max(kỹ năng, 79 + ngẫu nhiên 0–20)`.
- `load(i)` và `restoreCareer` đặt lại `g.pot = 99` cho bản cũ.
- `newInjury` (`js/13-medical.js`) không còn trừ `g.pot` khi chấn thương nặng.
- `grow`, `growth100` và `dev102.estimate` vẫn đọc `g.pot`, nên giới hạn thực tế là 99 (cũng là trần của `limit`). Khoảng tiềm năng HLV ước lượng vẫn hẹp dần như cũ.
- Tiềm năng cầu thủ AI (`identity().pot`) không đổi.
- Kiểm thử riêng bằng `python3 -m pytest -q -n 0 -k pot209`.

## V0.20.8

`js/07e-family-text.js` (`family208text`, chỉ có dữ liệu) và `js/07f-family.js` (`family208`) nạp sau `07d-npc.js`. Các mạch hội thoại dùng khung của `npc206`: `family208text.threads` được gộp vào `npc206text.threads` khi nạp.

- **Điểm nối.**
  - `morning()` gọi `family208.tick()` trước `npc206.tick()`.
  - `npc206.candidates()` gộp `family208.candidates()`. `npc206.open()` gọi `family208.opened(k, p, x)`. `npc206.apply()` gọi `family208.effect(e, p, t, price)`.
  - `familyBill()` trừ `family208.bill()` với nhãn "Gửi tiền cho gia đình".
  - `visit(id)` hiển thị `family208.line(p)` (tiền gửi và nút ngừng).
  - `marry()` lưu `R().wedDay`. Bản cũ đã cưới được gán ngày hôm nay ở lần `tick` đầu.
  - `restoreCareer` gọi `family208.validate(p)`.
- **npc206 mở rộng.**
  - `who: 'child'` xưng con/bố, luôn tiếng Việt.
  - Biến `{kid}`, `{age}` (tuổi sắp tròn của con x), `{spouse}`. `{who}` cũng dùng cho `sick`.
  - Chữ `again` dùng khi `mem[k]` là `no` hoặc `forgot`, và cho `uniYes` sau khi `mem.uniNo = 'retry'`.
  - Hint thêm `allow`, `heal`, `kid`. Mạch `exam` lưu `mem.exam` (`cheer`, `paid`).
- **Trạng thái.** `g.family208 = {done, allow, trial}`, tạo khi cần.
  - `done`: mã → 1 hoặc năm. `r<id>` nghỉ hưu, `s<id>` ốm (năm), `u<id>`/`u2<id>` đại học, `g<id>` tốt nghiệp, `m<id>` cưới, `v<CLB>` thăm, `fw<id>` gọi bố, `sc<id>` vào lớp 1, `kb<id>` sinh nhật (năm), `tr<id>` thử việc, `pro<id>` hợp đồng, `km` ngày xin xem trận, `an` kỷ niệm (năm).
  - `allow`: tối đa 12 mục `[pid, £/tháng, đến tuổi | null]`, mỗi người một mục. Tự xóa khi người đó qua tuổi.
  - `trial = {pid, day}`: kết quả thử việc. Đỗ khi năng khiếu ≥ 58, đặt `kid.youth`.
- **Thay đổi trên NPC.**
  - Nghỉ hưu: `job = 'Đã nghỉ hưu'`, `income × 0,6`.
  - Đỗ đại học: `job = 'Sinh viên'`.
  - Cưới: `spouse`, `wed`. Sau 728 ngày đặt `baby`.
  - Con: `youth`, `job = 'Cầu thủ chuyên nghiệp'`.
- **Điều kiện.**
  - Tuổi cưới của anh chị em là `26 + (id·7) % 6`, mở trong 5 năm từ đó.
  - Đại học: tháng 7–8, em gái 18–19 tuổi. Đỗ khi `(id·37 + năm·11) % 100 < 60 (+10 cheer, +25 paid)`.
  - `kidMatch` là mạch ngẫu nhiên (trọng số 2), chờ 60 ngày, con 5–15 tuổi sống cùng thành phố.
  - Mạch về con do mẹ của bé nhắn (`kid.mother`, trừ khi đã chia tay).
- Kiểm thử riêng bằng `python3 -m pytest -q -n 0 -k family208`.

## V0.20.7

Đợt 2 của tài chính CLB, nằm trong `finance204` (`js/11i-finance.js`). Tham số ở `finance204data.plan207` (`js/11h-finance-data.js`).

- **Trạng thái thêm** trong `W().finance204`, tạo khi cần:
  - `d[id] = [[chu kỳ, thu, trả], ...]`: khoản trả góp đến hạn ở các chu kỳ sau, tối đa 3 mục, chu kỳ trong (y, y+3]. Tổng thu luôn bằng tổng trả.
  - `o[id] = [O, q%, từ chu kỳ, loại]`: chủ sở hữu đã đổi. Loại 0 bơm tiền, 1 rút vốn, 2 giải cứu. `close` dùng O và q này thay cho `profile`.
  - `t[id][7]` (C) có thể âm: nợ chuyển từ kỳ trước, tối đa bằng doanh thu.
- **Trả góp.**
  - `split(fee, buyer)` trả `[ngay, kỳ sau, kỳ sau nữa]`. Phí từ `min` triệu và từ `share` × doanh thu bên mua thì trả `now` ngay, còn lại chia đều.
  - `fits(id, fee, S, P, extra)`: phần trả ngay ≤ `avail`, và `owed + extra + phần sau` ≤ `owe` × doanh thu.
  - `reach(...)`: phí lớn nhất có thể trả, kể cả trả góp.
  - `book` (kỳ đông) và `pay` trong `planTransfers` chỉ ghi phần trả ngay vào S/P. Phần còn lại vào `schedule`, hoặc vào `plan.later = [[bán, mua, a, b]]` để `close(year, cash, home, later)` lên lịch.
  - Mở chu kỳ mới: khoản đến hạn được cộng vào S/P của kỳ đó rồi xóa khỏi `d`.
- **AI.** `planTransfers` dùng `fits` thay cho `cost > budget`. Bản hợp đồng của người chơi giới hạn bằng `reach`. Bên bán đang nợ (`debt(id) > 0`) bỏ quy tắc giữ trụ cột và bán tối đa 4 người.
- **Nợ.** `sheet().carry` = `max(left, −R)` khi `left < 0`, nếu không thì như cũ. `label(id)` hiện "Đang nợ".
- **Đổi chủ.** `ownerRoll` chạy trong `close` khi mùa thật kết thúc, hạt giống `W().seed + year·7919 + id·131`.
  - Xác suất `owner` (bình thường) hoặc `broke` (khi C < 0).
  - Đang nợ: giải cứu, C = 0, hỗ trợ mới.
  - Không nợ: `takeover` xác suất bơm tiền (O = max(O cũ, 5–12% R), q + 3). Còn lại là rút vốn: O = 0, q − `cut`, C giảm thêm min(O cũ, R/2).
  - Tin: một bài tổng hợp tối đa 3 CLB lớn khác, và bài riêng cho CLB của bạn (đổi chủ, rút vốn hoặc mang nợ).
- **Tin nhắn.** `npc206` có thêm mạch nhóm chat `takeover`, `austerity`, `debt`. Mạch mở theo lịch (trọng số 0) khi `o[cupId()]` đổi ở chu kỳ hiện tại hoặc CLB đang nợ. `mem.fin` giữ chu kỳ đã báo.
- **Kiểm tra** trong `validate`: cấu trúc `d`, cân bằng thu/trả, chu kỳ hợp lệ, cấu trúc `o`, C trong ±2e9.
- Kiểm thử riêng bằng `python3 -m pytest -q -n 0 -k finance207`. `test_finance204_cash_flows_star_bid_and_save` và `test_global_market_follow_budget_and_academy` đối chiếu thêm phần trả góp.

## V0.20.6

`js/07c-npc-text.js` (`npc206text`, chỉ có dữ liệu) và `js/07d-npc.js` (`npc206`) nạp sau `07b-messages.js`. Đây là Đợt 2 của nâng cấp đời sống hằng ngày. `inbox83` vẫn lo tin phản ứng sau sự kiện. `npc206` lo mạch hội thoại đời thường.

- **Điểm nối.**
  - `morning()` gọi `npc206.tick()` sau `storm202.tick()`.
  - `chatWith` hiển thị `npc206.quick(p) || inbox83.quick(p)`.
  - Danh bạ hiện dấu ↩ khi `inbox83.pending` hoặc `npc206.pending`. Số người chờ là tổng `waiting()` của hai module.
  - `restoreCareer` gọi `npc206.validate(p)`.
  - `inbox83` xuất thêm `pron`, `agentContact`, `groupContact`, `nick`. `daily205` xuất thêm `since()`.
- **Trạng thái.** `g.npc206 = {th, cd, mem, day}`, tạo khi cần.
  - `th`: tối đa 4 mạch `{pid, k, st, v, day, lang, x}`. Mỗi người chỉ một mạch. `st` là lượt, `v` là biến thể, `x` là người được nhắc hoặc CLB mua (thị trường), −1 nếu không có.
  - `cd[k]`: ngày mở gần nhất. Với `tet`, `xmas`, `exam` và `bday<id>` lưu năm.
  - `mem`: điều NPC nhớ (`tet`, `bday`: lựa chọn cuối; `welcome`, `homesick`: CLB đã chào; `v<k>`: biến thể lần trước để không lặp).
  - `day`: chặn `tick()` chạy hai lần một ngày.
- **Mở mạch.** `candidates()` trả `[k, người nhắn, x, trọng số]`. Trọng số 0 là theo lịch, mở ngay. Còn lại 40% mỗi sáng chọn theo trọng số.
  - Tết: `tetIn()` từ 1 đến 10, ngày Tết 2028–2050 trong `npc206text.tet`.
  - Sinh nhật bố mẹ: `bdayOf(p) = (id·137 + 59) % 365 + 1`, nhắc khi ngày mai trùng. Người nhắc là anh chị em, nếu không có thì bố/mẹ còn lại.
  - Sinh nhật đồng đội: chờ 10 ngày. Giáng sinh: 18–23/12 khi ở nước ngoài. Lời chào: 1–4 ngày sau `daily205.since()`, một lần mỗi CLB. Thi đại học: em gái 17–18 tuổi, tháng 6.
  - Theo hoàn cảnh (thời gian chờ, trọng số): nhớ nhà (15–90 ngày ở nước ngoài, 3), chuyện quê (25, 2), đám cưới đồng đội cũ thân ≥ 45 (150, 1), thị trường (30 ngày, từ vòng 6, 3), chuyện phiếm nhóm (10, 2), người yêu (6, 2).
  - `buyer()`: CLB có `finance204.avail` ≥ 60% giá trị, danh tiếng ≥ đội mình − 12. Ưu tiên đội mà `teamNeeds` 2 mục đầu có vị trí của bạn (biến thể 0), nếu không thì đội danh tiếng cao nhất (biến thể 1).
- **Hết hạn.** Sau 3 ngày mạch bị xóa. Tết chưa trả lời ghi `mem.tet = 'no'`, sinh nhật ghi `mem.bday = 'forgot'`. Lần sau lượt đầu dùng chữ `again`.
- **Trả lời.** Lựa chọn `[vi, en, đáp vi, đáp en, hiệu ứng, lượt tiếp?]`. Hiệu ứng `b t j` (bond), `tb` (người được nhắc), `g` (cả nhóm), `m`, `p` (`offPitch.shift`), `coach`, `a` (niềm tin đại diện), `rep`/`fans` (`impact`), `cost` (£, nhân `living[pro()] / 1600`, qua `ledger`), `mem`. Nhóm chat trả lời kèm tên một đồng đội.
- **Ngôn ngữ.** Bố mẹ, anh chị em, người yêu nhắn tiếng Việt. Đồng đội dùng `lang83` hoặc `opinion.clubLang()`. Chữ `en` chỉ dùng khi lượt có bản tiếng Anh.
- Kiểm thử riêng bằng `python3 -m pytest -q -n 0 -k npc206`.

## V0.20.5

`js/06a-daily-text.js` (`daily205text`, chỉ có dữ liệu) và `js/06b-daily.js` (`daily205`) nạp sau `06-life.js`. Đây là Đợt 1 của nâng cấp đời sống hằng ngày. Đợt 2 (tin nhắn NPC đời thường) có ở V0.20.6.

- **Điểm nối.**
  - `actions(1)` gọi `daily205.open()` khi `pro()`. U17 vẫn dùng `baseList` và `seasonList`, gồm `act(i)` và `g.cash`.
  - `inbox()` gọi `daily205.mail()` khi `pro()` và không phải ngày thi đấu. U17 vẫn dùng mảng `mail` cũ và `respond`.
  - `leisure()` bỏ dòng tiền tiêu vặt ₫ khi `pro()`.
  - `restoreCareer` gọi `daily205.validate(p)`.
- **Trạng thái.** `g.daily205 = {lang, meet, club, since, last, mail}`, tạo khi cần.
  - `lang` lưu trình độ theo mã ngôn ngữ, mặc định `{en: 20}`.
  - `since` là ngày đến CLB hiện tại. `sync()` đặt lại khi `cupId()` đổi. Bản mới hoặc bản cũ khởi tạo bằng `L().opening`.
  - `mail = {day, k, p}` chốt tin của ngày, nên render lại không đổi tin. `last` chặn lặp tin hôm trước.
- **Sinh hoạt.** Mã trong `g.done` là `40 + id`. Tập luyện dùng 0–7.
  - Các hoạt động: 0 món ăn (`meals[pro()]`), 1 ngủ trưa, 2 trị liệu (`medical().load` −20, giữ `last` để `fitLoad()` không nhảy), 3 cà phê với `mates()`, 4 học ngoại ngữ (`langs[pro()]`), 5 gặp CĐV (`meet` giới hạn 7 ngày), 6 livestream, 7 gọi về nhà (khi ở nước ngoài hoặc khác thành phố).
  - Giá nhân `living[pro()] / 1600`, trả qua `ledger`.
- **Ngoại ngữ.** `gain(n)` cộng điểm. Mỗi khi qua mốc 25, HLV +2 niềm tin, ghi `lifeEvent`. Ở nước ngoài, cả đội +2 thân thiết. Mỗi buổi học +`max(2, 6 − ⌊level/25⌋)`.
- **Hộp thư.** `context()` trả các cờ: `hurt`, `pre` (còn ≤ 2 ngày tới trận), `big` (đối thủ có danh tiếng ≥ min(78, đội mình − 3), hoặc trận đội tuyển), `bench`, `tired` (năng lượng < 50 hoặc tải > 45), `lost`/`won` (trận giải trong 2 ngày qua), `new` (đến CLB chưa đủ 14 ngày), `abroad`, `any`.
  - Chọn tin: `today()` chọn theo trọng số `w` bằng hạt giống `W().seed + g.day·7919`. Khi chấn thương, chỉ còn tin `hurt` (`rehab`), trừ khi hôm trước đã là `rehab`; khi đó bỏ các tin có tập luyện.
  - Hiệu ứng `eff` gồm `c`, `m`, `e`, `k` (gọi `train(secondary())`), `load` (dương gọi `exertion`), `bond` (với người gửi), `fans`, `rep`, `lang`, `cost`.
  - `reply(y)` chỉ chạy một lần mỗi ngày nhờ `g.read`.
- **Ngôn ngữ.** Ở nước ngoài, tin hiển thị `en`, kèm bản dịch `vi` khi ngoại ngữ < 50. Ở V.League chỉ hiển thị `vi`. Tên người gửi lấy từ `staff[who]`.
- Kiểm thử riêng bằng `python3 -m pytest -q -n 0 -k daily205`.

## V0.20.4

`js/11h-finance-data.js` (`finance204data`, chỉ có tham số) và `js/11i-finance.js` (`finance204`) nạp sau `11g-worth.js`. Code làm theo [kế hoạch tài chính CLB](docs/V0.19.9-club-finance-plan.md). Tên module dùng số 204 vì 199 đã được dùng.

- **Dữ liệu.** `markets[c]` chứa tham số từng giải (triệu £): `tv [cố định, theo hạng]`, `gate` (£ mỗi khán giả), `cap [nhỏ, lớn]`, `spon`, `merch`, `k`, `L`, `F` (dạng `[nhỏ, lớn]`), `own`, `cup`, `prize`, `euro`. `profile(id)` nội suy theo vị trí `clubBase` trong giải, `s` từ 0 đến 1. Công thức nội suy là `a + (b − a)·s^e`, với e = 1,3 cho sức chứa, 2 cho k, 1,5 cho L và F, 3 cho chủ sở hữu. Sau đó `clubs[tên]` ghi đè. `euro` là bảng thưởng lũy kế Champions League.
- **Trạng thái.** `W().finance204 = {y, t, b, k, h}`, tạo lần đầu khi đọc.
  - `y` là chu kỳ hiện tại, bằng `yearNo()+1`, trùng cách đánh số kỳ đông.
  - `t[id] = [bản quyền, ngày thi đấu, tài trợ, hàng lưu niệm, thưởng, O, q%, C, S, P]`, đơn vị £ nguyên.
  - `b[id] = [L, F, B, nhu cầu mỗi trận]`.
  - `k[id] = [C1, VĐQG, cúp]` chỉ lưu với đội có danh hiệu trong game.
  - `h[id]` giữ tối đa 5 mục `[chu kỳ, P, S]`. N là tổng P − S của hai mục cuối.
- **Hạn mức.** `sheet(id, ds, dp)` tính theo mục 4 của kế hoạch (`base`, `left`, `year`, `three`, `avail`, `by`, `carry`). `fundsFor(team)` trả `finance204.avail(team)`. Trước khi có thế giới, hàm này dùng `annualFunds`. `annualFunds` chỉ còn dùng cho bản lưu chưa có thế giới và cho test cũ.
- **Dòng tiền.**
  - `planTransfers` giữ `cash[team] = [S, P]` của kỳ hè. `room(team)` = `finance204.avail(team, S, P)` và được tính lại sau mỗi thương vụ.
  - AI có tối đa 3 lượt. Lượt sau chỉ gồm các đội vừa mua thành công ở lượt trước. Cầu thủ đã đổi được cập nhật `c`, `t`, `k` để lượt sau xếp đúng ô.
  - Giới hạn `maxMoves = 300`. `validateTransfers` nhận tối đa `maxMoves + 1` (thêm thương vụ của bạn).
  - Quy tắc giữ trụ cột dùng 4% doanh thu bên bán thay cho 40% `annualFunds`.
  - Trả về thêm `cash`. `closeWindow` gọi `finance204.close(year, cash, home)` và không ghi `transfers.funds` nữa.
  - `winter112.shift` gọi `finance204.book(from, to, fee)`: cộng S bên bán, P bên mua và xóa `universe.forecast`.
- **Chốt chu kỳ.** `close` chỉ chạy khi `year === s.y`, nên không chốt trùng.
  - Lịch sử: ghi `h`. Tiền dư = min(25% `left`, 10% R cũ).
  - Doanh thu mới: tính từ bảng xếp hạng `leagueRows(seasonData(c, true))`, `stage(id)` ở Champions League (0 dự, 1 vòng 1/8, 2 tứ kết, 3 bán kết, 4 chung kết, 5 vô địch) và nhà vô địch cúp quốc nội.
  - Thương hiệu: L, F và nhu cầu cập nhật theo chênh lệch giữa hạng thật và hạng theo danh tiếng. B = 0,95·B + 0,05·(0,4L + 0,4F + 0,2P).
  - Bước U17 tua nhiều năm (`step > 1`) dùng `prestige196.order(c)` để ước lượng, không cập nhật thương hiệu.
  - Đăng tin `Tài chính CLB` cho đội của bạn mùa tới.
- **Chuyển từ bản cũ.** `init()` chạy một lần.
  - Số dư `transfers.funds` cũ trừ phần phí kỳ đông bên bán đã được cộng, rồi giới hạn ở 10% R. Kết quả thành C.
  - Giao dịch `transfers.winter` của chu kỳ hiện tại được ghi lại thành S và P.
  - Sau đó `transfers.funds = {}`.
- **Giao diện.** Nút ngân sách ở `clubView` mở `finance204.show(id)`. Màn hình có hạn mức, giới hạn đang chi phối (màu vàng), vốn và nguồn thu, sân và cộng đồng, cùng lịch sử chu kỳ. Hero `CÓ THỂ CHI THÊM` của `marketHub(…, team)` có nút sang ngân sách chi tiết. CSS nằm cuối `interface80.css` (`.fin204r`, `.fin204t`).
- **Đã đo.** Mô phỏng 12 mùa trên một hạt giống: mỗi kỳ chạm trần 300 thương vụ, tổng phí £3,9–5 tỷ, phí lớn nhất £74–118 triệu. Ngân sách lớn nhất Premier League ổn định ở £294–351 triệu. Bản lưu tăng khoảng 37 KB mỗi mùa.
- **Kiểm thử.** Chạy riêng bằng `python3 -m pytest -q -n 0 -k finance204`. Test gồm ba ví dụ của kế hoạch, kịch bản £300 triệu, quy mô sân, khoảng mục tiêu, giá £170 triệu, kỳ đông, chốt mùa, lưu và nhập, dữ liệu hỏng và chuyển từ bản cũ.

## V0.20.3

`js/13a-hurt-text.js` (`hurt203text`) và `js/13b-hurt.js` (`hurt203`) nạp sau `13-medical.js`. Code làm theo [kế hoạch phản ứng chấn thương](docs/V0.20.0-injury-fan-reactions-plan.md).

- `newInjury(type, source)` gọi `hurt203.post(p)` sau tin Y tế, bọc trong `try`, nên lỗi truyền thông không chặn xử lý y tế. Bài đăng một lần cho mỗi hồ sơ. Hồ sơ lưu thêm `fan` (ID bài), và `validateMedical` kiểm tra trường này. Hồ sơ có `fan` thì không đăng lại.
- `regretOf()` cộng điểm vai trò (`g.deal.role`: 0 → 2, 1 → 1, còn lại 0) với điểm phong độ, giới hạn 0–3. Điểm phong độ lấy từ `matches71()`, tối đa 5 trận có điểm và cần ít nhất 3 trận: trung bình ≥ 7,5 được +1, < 6,5 bị −1.
- `plan()` dựng 4 chỗ bình luận: 1 câu động viên (chọn biến thể nặng, tái phát, sa sút được yêu mến, xoay tua hoặc thường), tiếp theo là đúng `regret` câu khoảng trống (câu đầu theo vị trí `gapPos[g.pos]`). Các chỗ còn lại lấy theo thứ tự: tái phát, fan tuyển (khi `camp`), châm chọc (khi đá dở, fan nhà dưới 0, ca nhẹ hoặc trung bình, không tái phát), fan đối thủ, fan đội cũ, fan tuyển, trung lập.
- Quy tắc giọng điệu:
  - “Đáng đời” (`gloat`) có xác suất 10%, chỉ khi fan nhà ≤ −40 và loại chấn thương ≤ 1. Câu này luôn kèm `defend` của fan nhà.
  - Ca nặng (loại ≥ 2 hoặc ≥ 28 ngày) và tái phát dùng `rivalHeavy`, không có câu châm chọc.
  - Tối đa 2 câu `neg`.
- Hạt giống chọn câu tính từ ID bài, loại chấn thương và số ngày. Mỗi bình luận giữ `{name, msg, neg, seg, lang, k203}`. Ngôn ngữ lấy theo `opinion.segLang(seg)`. Bài gắn `t184` để `talk184` không viết lại, và gắn `hurt203 = {type, source, days, regret}`.
- `storm202.kindOf` nhận bài chấn thương là loại `hurt` (`#MauKhỏe{s}` hoặc `#GetWell{s}`).
- Kiểm thử riêng bằng `python3 -m pytest -q -n 0 -k hurt203`.

## V0.20.2

`js/04s-storm-text.js` (`storm202text`, chỉ có dữ liệu) và `js/04t-storm.js` (`storm202`) nạp sau `04r-heat.js`. Lưu ở `g.storm202 = {cr, cl, past, jd, wk, b, pv}`, tạo khi cần. `storm202.validate` chạy trong `restoreCareer`. `morning()` gọi `storm202.tick()` ngay sau `heat201.tick()`.

- **Khủng hoảng.** `controversy()` gọi `storm202.crisis(reason)` sau khi đặt câu hỏi `crisis`. Khủng hoảng chỉ mở khi `M().heat >= 50`, chưa có khủng hoảng nào và đã qua ít nhất 7 ngày từ khủng hoảng trước (`cl`). Ngoài ra, `tick` tự mở khủng hoảng khi tranh cãi từ 80 trở lên.
  - Cấu trúc: `cr = {d0, lvl 1–3, plan (-1 chưa xử lý, 1 im lặng), reason, tag, l}`.
  - Diễn tiến: khi chưa xử lý, `lvl` tăng khi `g.day - d0 >= lvl`. Mỗi cấp có bài báo của tờ 6/9, một bài lan truyền mang hashtag `storm202text.crisis.tags[l][lvl-1]` (`c202`), cộng thêm hiệu ứng `impact` và dư luận. Khi `g.day - d0 >= 4`, khủng hoảng kết thúc bằng `quiet` hoặc `flare`. Tranh cãi tụt dưới 30 thì kết thúc bằng `calm`.
  - Xử lý: `respond(k)` gồm 0 xin lỗi (`apology`, hoặc `late` ở cấp 3), 1 im lặng, 2 phản bác (thành công với xác suất `.3 + rep/200`, ra `rebut` hoặc `backfire`), 3 CLB lên tiếng (`club`, −3 niềm tin HLV).
  - Phòng họp báo: `answer()` gọi `storm202.press(i)` cho câu hỏi `crisis`. Lựa chọn 0 và 1 khép khủng hoảng mà không cộng thêm hiệu ứng. Lựa chọn 2 chuyển sang im lặng.
  - `end()` xóa câu hỏi `crisis` còn lại và lưu tối đa 6 mục vào `past`.
- **Kình địch khịa.** `mediaMatch` gọi `storm202.match(a, rating, n)` trước `heat201.match`.
  - Điều kiện: cần `g.rival160` và giải chuyên nghiệp. Bài khịa có khi gặp nhau trong trận (`rival160.done === roundKey()`, 60%), khi điểm dưới 6 hoặc từ 8,5 trở lên (50%). Cách nhau ít nhất 5 ngày (`jd`).
  - Bài đăng dưới tên kình địch, gắn `j202 = {k, l, j, t}`. `comments(id)` chèn `storm202.html(p)`.
  - Trả lời: `answer(id, k)` chỉ chạy một lần mỗi bài. Đáp trả cộng 8 tranh cãi và 15 vào `rival160.heat`. Khen lại trừ 10 ở `rival160.heat`.
- **Xu hướng tuần.** `tick` chốt bảng khi `Math.floor(g.day / 7)` đổi.
  - Nguồn dữ liệu: `board(from, to)` gom các bài trong tuần theo loại (`kindOf`). Điểm mỗi bài là `likes + bình luận × 40 + chia sẻ × 3`, nhân 0,15 thành số bài. Tin đồn trong tuần lấy từ `g.heat201.rum`.
  - Chủ đề thế giới: hai chủ đề thế giới (bài `world152` và `buzz152.tags` cùng ngôn ngữ) cùng 4 chủ đề chung (`week.filler`) có quy mô từ 0,35 đến 1,8 lần chủ đề lớn nhất của bạn.
  - Kết quả: `b` giữ 6 mục `{t, n, k, me, mv}`. `mv` = hạng tuần trước − hạng tuần này, 99 là mới lên bảng. `pv` lưu hạng tuần trước.
  - Báo và phần thưởng: khi có chủ đề của bạn, tờ 0/3 viết bài tổng kết (`w202`). Đứng đầu bảng được cộng người theo dõi.
- Dải cảnh báo khủng hoảng và bảng xu hướng nằm trên `feed82.strip()` ở Bảng tin (`storm202.strip()`).
- Kiểm thử riêng bằng `python3 -m pytest -q -n 0 -k storm202`. Test bảng xu hướng chặn `buzz152.world`, vì chủ đề thế giới thay đổi theo ngày.

## V0.20.1

`js/04q-heat-text.js` (`heat201text`, chỉ có dữ liệu) và `js/04r-heat.js` (`heat201`) nạp sau `04p-voices.js`. Lưu ở `g.heat201 = {n, q, rum, cred, block, w, u}`, tạo khi cần. `heat201.validate` chạy trong `restoreCareer`.

- **Sóng tin.** `opinion.publish` gọi `heat201.wave(event, v)` trước khi viết bài chính. Nhóm lấy từ `heat201text.groups` (good, bad, drama), mỗi nhóm cách nhau ít nhất 7 ngày (`w`). Tin nhanh (`h201:'flash'`) do tờ 0/6 (vi) hoặc 3/9 (en) viết ngay. Hàng đợi `q` giữ bài phân tích (tờ 1/8 hoặc 4/11) và bài CĐV cho ngày hôm sau, meme cho hai ngày sau. `morning()` gọi `heat201.tick()` để phát các mục đến hạn, rồi đẩy tin đồn sang giai đoạn tiếp. Bài mạng xã hội của `heat201` gắn `t184` để `talk184` không viết lại.
- **Tin đồn.** `rumor()` trong `04-media.js` gọi `heat201.rumor(rival)` trước. Nếu được tạo, bài “Tin đồn” cũ không được viết nữa. Tờ đưa tin là 0, 6, 7 (vi) hoặc 3, 9, 10 (en), trừ các tờ trong `block`. Đúng hay sai (`t`) được quyết định ngay, với xác suất bằng `cred[tờ]`/100. `cred` khởi tạo theo giọng: lá cải 40, hậu trường 35, chuyển nhượng 70, chuyên môn 60, quê nhà 55, bình luận 55. Giai đoạn `s`: 0 → 1 sau 2 ngày → 3 sau 2 ngày nữa. Tin đúng thì tờ đó viết bài ✅, `cred` +8 (tối đa 95). Tin sai thì tờ 1 hoặc 4 viết bài bác bỏ (`h201:'debunk'`), `cred` −15 (tối thiểu 5). Lựa chọn tin/không tin (`b`) được tính khi tin đồn kết thúc. Bài tin đồn mang `r201`, và `readStory` hiện khối của `heat201.story(p)`. Tối đa 2 tin đồn đang chạy, lưu 6 tin gần nhất.
- **Khẩu chiến.** `mediaMatch` gọi `heat201.match()` sau `opinion.match`, gắn `arg201 = {k, l, t:[[phe, tên, câu]...], j, v}` vào bài kết quả của ngày. Trận derby và trận có điểm từ 8,5 trở lên hoặc từ 5,5 trở xuống luôn có, các trận khác có 35%. `comments(id)` chèn `heat201.html(p)`. `heat201.join(id, k)` chỉ chạy một lần mỗi bài (`j`). Cà khịa (k=1) xếp bài `argPress` của tờ 6 vào sáng hôm sau.
- **Phỏng vấn.** `postLines` có thêm câu thứ 6 (`heat201.jabLine(f)`), `reaction` có nhánh `i===5`. Đồng đội chỉ giảm thân thiết với lựa chọn 3 và 4. `heat201.quote(i, s, f)` xếp bài báo sáng: `toneOf` cho 0–1 khiêm tốn (tờ 2/5), 2–3 tự tin (tờ 1/4), 5 đá xoáy (tờ 6/9, kèm bài đáp trả của CĐV đối thủ). Riêng lựa chọn 4 (trách đồng đội) không có bài, vì đã có tranh cãi riêng. Đá xoáy sau trận thua có mã `backfire`.
- Mẫu câu được nhớ theo 24 ký tự đầu (`u`, tối đa 30), nên mẫu vừa dùng không bị chọn lại ngay. Câu còn `{biến}` bị bỏ, và đóng góp “0 …” không được điền vào `{feat}`.
- Kiểm thử riêng bằng `python3 -m pytest -q -n 0 -k heat201`. Các test đếm bài báo của `opinion.publish` cần lọc `!n.h201`, vì tin nhanh cũng có `outlet`.

## V0.20.0

`js/04o-voices-text.js` (`voice200text`, chỉ có dữ liệu) và `js/04p-voices.js` (`voice200`) nạp sau `04n-war.js`. Không thêm trường lưu mới, trừ cờ `v200` trên bài đăng và các phần tử mới của `g.opinion.press`.

- Khi nạp, `voice200` nối thêm câu vào `feed82text.memes`, `press81.comments`, `feed82text.comments` và `press81.names`, bỏ các câu trùng. Nó cũng nối 6 tòa soạn vào cuối `press81.outlets` (chỉ số 6–11) và 9 tài khoản vào cuối `feed82text.accounts` (chỉ số 6–14). Mỗi tòa soạn mới dùng một trong ba giọng gốc ở vị trí `[2]`, nên quan hệ báo chí, lễ trao giải và `profile180` vẫn tính như cũ. Chuyên mục (`gossip`, `insider`, `column`) nằm ở `voice200text.outlets[k][3]`. `press151` vẫn chỉ chấm điểm bằng tờ 0–5.
- `opinion.publish` gọi `voice200.outlet()`, có 35% khả năng nhường bài cho tờ chuyên mục cùng ngôn ngữ (với tiếng Anh, chỉ khi `abroad()`). Sau đó gọi `voice200.article()`: chọn mẫu chưa có tiêu đề trong 40 bài gần nhất, hết mẫu thì lấy mẫu lâu chưa dùng nhất. Có 40% thêm câu mở bài và 50% thêm câu số liệu từ `voice200.ctx()`. Câu chốt theo quan hệ (`tails`) vẫn đứng cuối.
- Mẫu câu của `voice200` dùng hàm điền riêng. Biến rỗng được coi là chưa có, và câu còn `{biến}` sẽ bị bỏ. Vì vậy có thể viết câu cần `{coach}` hay `{pos}` mà không lo hỏng bài ở U17. Câu số liệu tiếng Anh chỉ xuất hiện khi chơi ở nước ngoài.
- `opinion.comments` bỏ câu đã có trong bình luận của 30 bài báo và 30 bài mạng xã hội gần nhất (`voice200.recent()`), khi kho vẫn còn câu khác.
- `voice200.post(event, v)` chạy sau `feed82.event` trong `publish`, với xác suất 60%. Mỗi ngày tối đa một bài, và không lặp mẫu câu trong 30 bài gần nhất (so sánh sau khi bỏ chữ số). `feed82.notable` có thể chèn một bình luận của tài khoản mới vào hai bình luận đầu. `feed82.kindName` đọc thêm `voice200text.kinds`.
- `voice200.offPitch(key, [bài, báo], tỉ lệ chê, người, bình luận đầu)` viết 4 bình luận từ `voice200text.offPitch`, với khóa `'câu chuyện-lựa chọn'` theo thứ tự trong `offPitch` (`15-off-pitch.js`), cộng thêm `pledgeKeep` và `pledgeMiss`. Bài đăng được gắn `t184` để `talk184` không thay bằng kho chung. Nếu đổi thứ tự `stories` trong `offPitch`, phải đổi khóa theo.
- `voice200.talk(kho, bài, tỉ lệ chê, biến, bình luận đầu)` là hàm chung. `showOff(i, …, 'bad'|'good'|'')` chọn kho theo nhóm chỉ số trong `goods` (0–4 nhà, 5–9 xe, 10–19 đồ dùng, 20+ kinh doanh). `couple` được gọi khi công khai tình cảm (`07-people.js`), còn `gala(i)` được gọi sau bài phát biểu (`12b-gala.js`). `showOff` trước đây gọi `offPitch.shift` bằng biến `angry`/`ad` không tồn tại, nên báo lỗi trước khi ghi `lastPost`. Lỗi này đã được sửa.
- `opinion.sync` nối `50` vào `press` cho tới khi đủ số tòa soạn. `opinion.validate` nhận độ dài từ 6 đến `press81.outlets.length`. Kiểm thử riêng bằng `python3 -m pytest -q -n 0 -k voice200`.
- Đã biết: `test_rival160_rivalry_meetings_season_race` thỉnh thoảng thất bại từ trước bản này (3/60 lần trên V0.19.8). Khi kình địch ở cùng giải, test tự xóa cầu thủ khỏi đội hình bằng tay, làm lệch mã ô trong số liệu cúp. Vì code mới làm dãy số ngẫu nhiên khác đi, tần suất lỗi có thay đổi.

## V0.19.8

`js/12c-career-history.js` cung cấp `career198`, nạp sau `12b-gala.js`. Mở `historyView(tab)` từ Hồ sơ, Di sản hoặc sau khi giải nghệ. CSS ở cuối `css/interface80.css`.

- `g.career198.seasons` lưu mỗi mùa chuyên nghiệp đã chốt dưới dạng `{y, rows}`. Mỗi dòng có `id, apps, goals, assists, titles`. `archive()` ghi trước khi thay đổi hợp đồng hoặc giải nghệ. Mùa hiện tại tính trực tiếp từ kết quả thi đấu. Dữ liệu mới được ưu tiên hơn `g.honours` cùng năm.
- `winter112.shift()` giữ các vòng cũ trong `L().wi.rounds` và ghi thêm `cupCount198` để tách nhật ký cúp. Với bản cũ đang giữa mùa, dùng ngày đổi đội và danh sách cúp đã thi đấu. Bỏ các vòng vắng mặt, kể cả vòng tạo sẵn ở giải mới. Danh hiệu cúp thuộc đội vô địch nếu cầu thủ được ghi nhận trong nhật ký hoặc `absentTitles`. Danh hiệu giải thuộc đội kết mùa đứng đầu. Không cộng thành tích đội tuyển.
- `g.career198.prices` lưu giá trị theo bảng Anh. Khóa bằng năm mùa giải × 2, cộng 1 nếu là kỳ đông. Hè lấy `value()` trước `archive()`, chỉ ghi khi `closeWindow` thực sự tạo giao dịch của cầu thủ. Đông lấy ngay trước khi đổi đội. Phí lấy từ `world.transfers.windows` và `winter`. Kỳ đông ghi năm của kỳ hè kế tiếp nên phải trừ 1 khi tra mùa.
- Bản cũ dùng `g.honours` và `world.past`. Nếu chỉ còn số liệu gộp của hai CLB, hiển thị một tổng cho cả mùa, không chia ước lượng. Không suy ra giá thị trường từ phí.
- `validateTransfers` nhận phí mượn. `validateHonours` kiểm tra số vòng và điểm Chiếc giày vàng theo cả hai giải khi có chuyển nhượng mùa đông. Kiểm thử riêng bằng `python3 -m pytest -q -n 0 -k career198`.


## V0.19.7

`js/04n-war.js` dùng chung bảng tin, hashtag của `buzz152`, bình luận của `talk184` và lời mời của `star111`. Xem [thiết kế](docs/V0.19.7-transfer-war-plan.md).

- `war197.sync()` chạy trước `talk184.sync()` trong render. Điều kiện là giá trị từ £60 triệu, hat-trick hoặc 4 đóng góp trong 3 trận gần nhất theo `matches71()`. Tối đa 3 đợt, cách nhau 4 vòng. `skip` ghi vòng kết thúc tua nhanh để tải lại không tạo đợt từ các trận đã tua.
- `g.war197` lưu mùa `y`, số đợt `n`, vòng gần nhất `last`, vòng cuối được miễn tin đồn `quiet`, giá sàn `floor`, danh sách CLB `clubs`, mã bài đã tính lượt thích `liked` và mức quan tâm `heat`. Bài mang `war197 = {k,c,y,n}` với `k` là want, fan, reply, loyal hoặc report. Hiệu ứng tương tác chỉ áp dụng trong đợt hiện tại.
- CLB từ 78 điểm danh tiếng, cao hơn đội nhà và đủ nửa giá trị cầu thủ được ưu tiên theo độ hợp lối chơi. Nếu không đội nào đủ tiền, chỉ một hội CĐV lên tiếng. Không phát sinh thêm ngân sách. `social()` nhận hàm sinh số theo hạt giống cho các bài này.
- Giá sàn tính bằng £. Mức thường bằng 1,5 lần giá trị, quy đổi theo £1 = €1,17 rồi làm tròn theo triệu euro. Khi xin đi, làm căng hoặc niềm tin dưới 45, sàn bằng giá trị thực. Nếu niềm tin từ 70 và còn ít nhất 2 mùa, sàn là −1 (không bán). `null` là chưa có tuyên bố. `star111.after()` và `leave()` kiểm tra sàn, giữ ngoại lệ giải phóng và lựa chọn làm căng khi bị từ chối.
- Kiểm thử bằng `python3 -m pytest -q -n 0 -k war197`. Ba bài kiểm tra bảng tin và chuyển FL196, tình huống Newcastle mô phỏng, giới hạn mỗi mùa, giá sàn và điều khoản giải phóng.

## V0.19.6

`js/08b-prestige.js` lưu `W().prestige196 = {y, p, prev, log, news}`. Khóa đội là `c * 100 + t`. Dùng `prestige196.score(id)` và `prestige196.order(c)` (bỏ c để lấy toàn cầu). Điểm bằng nhau được xếp theo mã đội.

- `ensureWorld()` tạo điểm ban đầu bằng (clubBase − 38) × 1,9. `annualFunds` dùng phép đảo. Không thay đổi cách sinh cầu thủ. `sync()` chạy trong render sau khi xử lý cúp. `news` đánh dấu mùa đã đăng top 5, `y` đánh dấu mùa đã chốt điểm, `log` giữ 30 lần đổi hạng gần nhất.
- Trần giải bằng 100 + 2 × (clubBase trung bình − 76), làm tròn và giới hạn 60–100. Mục tiêu bằng (100 − 4 × chỉ số thứ hạng từ 0) × trần / 100, cộng 2/4/8/15 cho dự Champions League/tứ kết/chung kết/vô địch (lấy mức cao nhất) và 4 nếu vô địch cúp quốc nội. Điểm mới giữ 85% cũ và 15% mục tiêu, giới hạn từ 5 đến trần, làm tròn một chữ số thập phân.
- AI cộng 0,05 × chênh lệch điểm bên mua so với bên bán vào merit. Từ 82 OVR, giảm hơn 15 điểm thì bên mua cần có ít nhất 3 lần phí chuyển nhượng. `getOffers()` dùng thứ tự danh tiếng trong giải. `contract()` nhân lương với 1 + (60 − P) / 400. `joined()` thưởng khi đổi đội hè hoặc đông.
- Bài `test_prestige196_club_prestige_table` và mô phỏng `CHROMIUM_PATH=/usr/bin/chromium python3 tools/prestige_balance.py` (đổi đường dẫn theo máy). Script dùng hạt giống 196, in top 10 và khoảng ngân sách gồm tiền dư trước mỗi kỳ hè.

## V0.19.5

**V0.19.5** thêm `js/11g-worth.js` (`worth195`), nạp sau `11f-fit.js`. Dữ liệu mới `g.worth195 = {n, gl, as, rt}` (thành tích mùa trước, chốt trong `nextYear` sau `archive()`).

- `value()` nhân thêm `worth195.factor()` = `youth(tuổi) × form().mul × fame()`.
- `youth(age)` = `1 + 0,12 × clamp(24 − age, 0, 7)`. Cũng nhân vào `worth` của cầu thủ AI trong `originalPlayer` (`08-world.js`), nên chi phí trong `planTransfers` của các kỳ sau thay đổi.
- `form()`: lấy `matches71()` (giải + cúp mùa này) cộng nửa `g.worth195`. Bàn: tiền đạo `hits`, vị trí khác `gl`. Kiến tạo: tiền đạo `ast`, tiền vệ `hits`. `kg = (c / NORM[pos] − 1) × 0,35`, `kr = (điểm TB − 6,8) × 0,25`. Tiền đạo và tiền vệ lấy max; hậu vệ và thủ môn lấy `kr`, bàn thắng cộng tối đa +0,3. Nếu dương thì nhân `strong(giải)` = `(độ mạnh TB − 55) / 25` trong [0,25; 1]. `k` trong [−0,2; 2,5], `mul = 1 + min(1, n / 10) × k`.
- `fame()` = `1 + clamp((M().rep − 40) / 60, 0, 1) × 0,2`. `note()` hiện trong `market()`.
- Không dùng `stats161` (sẽ gọi đệ quy vì `seasonData` đọc `value()`).
- Khóa lưu `FL195-*`, tệp xuất version 195. Bài `test_worth195_value_by_talent_and_output`.

## V0.19.4

**V0.19.4** thêm `js/16e-fire.js` (`fire194`), nạp sau `16d-facets.js`. Dữ liệu mới `g.fire194 = {cd, n}` và `L().live.track.fire = 1`.

- Lựa chọn `k = 4` trong `matchEngine.play`: nếu `fire194.ready(a, options)` thì ghi bàn chắc chắn (`shot` trúng đích, `hits` với tiền đạo, `a.gl` với vị trí khác, `s.goals`, bình luận `mineGoal`, `plays.k = 4`, điểm +1,3, HLV +2). Nếu bị khóa thì thành lựa chọn 0.
- Khóa khi: không phải trận V9, đã rời sân, đã dùng trong trận, `cd > 0`, hoặc pha `save`. `finish()` gọi `fire194.after(a)`: dùng trong trận thì `cd = 2`, không thì `cd − 1`.
- `buttons()` gắn `data-k` cho nút đặc biệt (3) và nút sút cháy lưới (4). Trực tiếp 2D gọi `act(data-k)` thay vì thứ tự nút. CSS trong `match90.css`.
- `validate`: `plays.k` nhận 0–4, `track.fire` chỉ là 1, `g.fire194.cd` 0–2. Khóa lưu `FL194-*`, tệp xuất version 194. Bài `test_fire194_guaranteed_goal_cooldown`.

## V0.19.3

**V0.19.3** thêm `js/14c-coach.js` (`coach193`), nạp sau `14b-identity.js`. Dữ liệu mới `W().coach193 = {y, m, h, log}`.

- `h[id] = [[t, bản sắc], ...]`, với `t = năm × 1000 + vòng` bắt đầu hiệu lực (hè: `(năm + 1) × 1000`). `gen(id, t)` là số lần đổi tới thời điểm `t`, `style(id, t)` là bản sắc mới nhất. `now()` = `yearNo() × 1000 + round()`. `ahead()` = mùa sau khi giải đã xong (dùng cho lời mời).
- `manager(id, t)`: seed `W().seed + id × 37 + gen × 7919`, đổi seed (+3) nếu trùng tên HLV trước. `style190.club(id, t)` dùng `coach193.style` nếu có. Khi `gen = 0`, kết quả giống hệt bản cũ.
- `sync()` (trong `render`): giữa mùa gọi `midseason()`. Tại `floor(total/3)` và `floor(2·total/3)`, nếu CLB của bạn ở nhóm 3 đội cuối hoặc kém kỳ vọng (theo `strength`) từ 6 bậc, xác suất 0,55. Khi giải xong gọi `summer()` một lần mỗi năm (`y`): xác suất [0,04; 0,10; 0,35] theo top 3 / giữa / nhóm 3 đội cuối của `leagueRows(seasonData(c, true))`. Bỏ qua CLB đã đổi HLV trong năm.
- `roll(id, k)` là hàm băm số nguyên, không dùng `Math.random`. Bản sắc mới: 20% giữ, còn lại `(cũ + 1 + ⌊…×4⌋) mod 5`.
- CLB của bạn: `g.c += (mức hợp mới − cũ) × 4 − 2` (thủ môn chỉ −2), xóa `g.coaching.request`, `article` "Ghế nóng"/"Thay tướng". Bản tin hè tổng hợp các CLB cùng giải. `note()` hiện trong `coachRoom()`.
- `log` (tối đa 20) chỉ giữ CLB cùng giải với bạn: `{t, id, a, b, s0, s1, why (0 hè, 1 sa thải), d}`.
- Tải lại không đổi kết quả cũ: mô phỏng giải của bạn đọc kết quả đã lưu, các giải khác chỉ đổi HLV từ mùa sau.
- `fit192.styleOf` dùng `coach193.ahead()`. Khóa lưu `FL193-*`, tệp xuất version 193. Bài `test_coach193_new_coach_new_identity`.

## V0.19.2

**V0.19.2** thêm `js/11f-fit.js` (`fit192`), nạp sau `11e-youth.js`. Lời mời trong `L().offers` có thể có `f192` (1..4 = Chưa hợp, Bình thường, Hợp, Rất hợp).

- `styleOf(d)` = `style190.club(d.country × 100 + d.id)`. `level(d)` lấy nhãn từ `style190.fit(style)`, −1 với thủ môn.
- `adjust(out)` chạy trong `getOffers()` sau `youth141.allowed`, trước khi ghép với lời mời đã lưu. Bỏ qua lời mời ở lại/gia hạn (`fixed`, CLB hiện tại), mượn (`ln`), trở về (`parent`), học viện (`yt`) và lời mời đã có `f192`. Lương × [0,95; 1; 1,04; 1,08] (làm tròn 100), thưởng tính lại (12%, ×3), Rất hợp giảm `role` một bậc.
- `nextYear()`: `g.c` ban đầu ở CLB mới = `[85, 70, 40][role] + trust(d)`, `trust` = [−6, 0, 3, 6].
- Hiển thị: `tag(d)` trong danh sách `windowMarket()`, `box(d)` trong `discuss()`. `style190` xuất thêm `blurb`.
- `fit192.validate(p)` chặn `f192` ngoài 1..4. Khóa lưu `FL192-*`, tệp xuất version 192. Bài `test_fit192_style_fit_in_transfers`.

## V0.19.1

**V0.19.1** thêm `js/17a-pitch.js` (`pitch191`), nạp sau `17-broadcast.js`: sân 2D chạy theo bản sắc tấn công. Bản lưu có thêm `L().live.track.ids = [đội nhà, đối thủ]` (bản sắc 0–4 hoặc −1), ghi khi `matchEngine.start()`.

- `pitch191.ids(s)` đọc `s.ids` (giá trị lạ thành −1); trận đang đá từ bản cũ suy lại bằng `style190.pair()`.
- `shape(points, ids, side)`: mỗi đội dịch khối theo bản sắc của mình. Ban bật dồn hẹp (×0,84 quanh trục dọc), tạt cánh dàn rộng (×1,16) và đẩy người biên lên, phản công lùi 38 khi không có bóng và đẩy tuyến trên khi tấn công, bóng dài kéo giãn chiều dọc (×1,2), sút xa dâng 24 khi tấn công.
- `shot(id, c)`: cú sút của đồng đội hoặc đối thủ (không phải pha của bạn, không phải phạt đền) đi theo bản sắc đội cầm bóng: `onetwo` (ba đường chuyền ngắn), `cross` (tạt từ biên ngang, chỉ khi cú sút trong 1/3 cuối), `run` (từ phần sân nhà, người chạy dài), `long` (hậu vệ phất bổng, người làm tường chỉnh), `drive` (người hỗ trợ đứng xa, cú sút căng). `build(id, c)` cho pha triển khai: `onetwo`, `cross`, `long`.
- `lift` là độ bổng từng đoạn đường bóng; `null` giữ cách vẽ cũ. `director` gắn `draw.kind`, `draw.route`, `draw.lift` và được xuất trong `broadcast` để kiểm thử. Không gọi `Math.random`.
- Khóa lưu `FL191-*`, tệp xuất version 191. Bài `test_pitch191_broadcast_follows_identity`.

## V0.19.0

**V0.19.0** thêm `js/14b-identity.js` (`style190`), nạp sau `14a-setpiece.js`. Không có dữ liệu lưu mới, chỉ một lớp CSS `st190` (dùng `.box` có sẵn).

- `style190.club(id)` = `(floor((W().seed + id × 37) / 13) + id × 3) mod 5`, cố định theo seed thế giới. `nation(n)`: Việt Nam (0) là 2, nước khác `(n × 7 + 3) mod 5`. `pair()` trả về `[đội nhà, đối thủ]` của trận sắp đá hoặc đang đá (đối thủ lấy từ `L().live.plan.other`, `nextCup()`, `opponent(round())` hoặc `nextNT().b`). Học viện trả về `[-1, -1]`.
- `tags(card)` gắn bản sắc cho tình huống theo từ khóa trong lời dẫn và hai nhãn. `weight(card, own, opp)`: pha tấn công (`finish`/`pass`/`dribble`, và `duel` của tiền đạo) có trọng số 1,8 nếu hợp đội nhà; pha phòng ngự 1,8 nếu hợp đối thủ; còn lại 1.
- `matchEngine.start()`: bộ bài bốc có trọng số (không lặp tới khi hết, như trước). Giới hạn dứt điểm của V0.18.9 giữ trước thẻ trọng số cao, thẻ thay thế cũng bốc theo trọng số. Bình luận đầu trận `style190.kickoff()` thêm vào `s.cm`.
- `fit()`: trung bình 4 chỉ số tiêu biểu (`keys`) trừ trung bình toàn bộ `g.attr`. Từ 8: Rất hợp, từ 3: Hợp, từ −3: Bình thường, dưới: Chưa hợp. Thủ môn trả về `null`.
- Hiển thị: `style190.preview()` trong modal trước trận (`fixture()`), `style190.card()` trong `coachRoom()`. `matchEngine.cards` được xuất để kiểm thử.
- Khóa lưu `FL190-*`, tệp xuất version 190. Bài `test_style190_team_identity`.

## V0.18.9

**V0.18.9** đổi công thức dứt điểm trong `js/16-match-engine.js`. Không có tệp mới, không có dữ liệu lưu mới.

- Cột chất lượng (cột cuối) của mọi thẻ `finish` không phải phạt đền giờ là xG (%) của tiền đạo tầm trung, không nhân hệ số vị trí. Pha nối tiếp nhân 1,15. Đá phạt `setp187` có xG 10.
- `options()`: `n = xG × (1 + (m − 1) × min(1, xG/40)) × FIN[3][pos]`, trong đó `m = cap(1 + (kỹ năng − 82) × 0,026, 0,5, 1,35)` và `FIN[3] = [1, .8, .6, .7]`. Lựa chọn khó là `n + max(1, 12% n)`. Chỉ số con (`facet188`) nhân `1 + bonus/50`. Bối cảnh trận và đặc điểm được giảm theo `min(1, r0/35)`, với `r0` là tỉ lệ trước bối cảnh. Chân không thuận nhân `0,68 + 0,07 × sao`. Phạt đền tối đa 90%.
- `start()`: giới hạn thẻ `finish` (trừ mã 7) trong bộ bài: tiền đạo `round(len × FINSHARE + 0,5)` với `FINSHARE = 0,2`, tiền vệ 2, hậu vệ 1. Thẻ thừa thay bằng thẻ khác chưa có trong bộ bài. `card9`: pha nối tiếp của tiền đạo, tiền vệ có 70% là `pass`/`dribble`, của hậu vệ luôn là `pass`/`dribble`.
- Đồng đội dứt điểm sau pha chuyền hoặc rê của tiền đạo: xG = chất lượng × `TEAMXG` (0,45, trước là 0,8), để số kiến tạo không vọt lên khi tiền đạo có nhiều pha kiến thiết hơn.
- Khóa lưu `FL189-*`, tệp xuất version 189. Bài `test_goals189_conversion_by_chance`.

## V0.18.8

**V0.18.8** thêm `js/16d-facets.js` (`facet188`), nạp sau `16c-development.js`. Không có CSS mới, không có dữ liệu lưu mới.

- `facet188.pick(label, kind, text, pk, k)` suy ra danh sách `[nhóm, chỉ số]` trong `g.attr` từ nhãn lựa chọn, lời dẫn của tình huống và kiểu pha. Lựa chọn an toàn có quy tắc riêng. Có quy tắc riêng cho thủ môn. Khi thêm tình huống mới, kiểm tra nhãn rơi vào quy tắc nào: in bảng bằng `matchEngine.options(a).facets` cho từng mã.
- `options()`: sau khi tính `rates` (kể cả phạt đền, cứu thua, chuyền cho đồng đội), cộng `facet188.bonus(list)` = (trung bình − 65) × 0,25, giới hạn −12 … +10, rồi mới áp bối cảnh trận và đặc điểm. Lựa chọn đặc biệt (k = 3) tính từ `rates[1]` nên hưởng theo. `o.facets` dùng cho dòng mô tả (`facet188.note`).
- `start()`: `s.dr` nhân `facet188.drain()` = 1,25 − Thể lực/200, giới hạn 0,75 … 1,15.
- Khóa lưu `FL188-*`, tệp xuất version 188. Bài `test_facet188_attributes_drive_situations`.

## V0.18.7

**V0.18.7** thêm `js/14a-setpiece.js` (`setp187`), nạp sau `14-coaching.js`. Không có CSS mới.

- Trạng thái `g.setp187 = {club, r, ask, y, t, s, ct, cs, miss}`: `r` là ba vai trò (phạt đền, đá phạt, phạt góc) dạng 0/1, `ask` là ngày xin gần nhất, `t`/`s` là lần thực hiện và thành công trong mùa, `ct`/`cs` của cả sự nghiệp, `miss` là số quả phạt đền hỏng liên tiếp.
- `sync()` chạy trong `render()`: đổi CLB (`cupId()`) thì xóa vai trò, sang mùa thì xóa thống kê mùa, niềm tin < 35 thì mất mọi vai trò, niềm tin ≥ 85 và chỉ số ≥ 78 thì HLV tự trao (mỗi vai trò 14 ngày một lần).
- Chỉ số: Phạt đền `g.attr[0][5]`, Đá phạt `g.attr[1][6]`, Tạt bóng `g.attr[1][2]`.
- Engine: `start()` gọi `setp187.inject(deck)`. Mỗi vai trò có xác suất 18% / 35% / 50% thay một pha trong bộ bài bằng mã 19 / 20 / 21 (không áp dụng trận đội tuyển). `options()` lấy tình huống từ `setp187.card(id)` khi `setp187.isSet(id)`. Mã 19 là phạt đền (`pk`) với mọi vị trí. `play()` gọi `setp187.record(k, ok)`, trong đó `ok` là đội nhà có bàn từ pha đó.
- `validate`: `deck` nhận thêm 19–21, `s.used` tới 2^22 − 1. `setp187.validate(p)` chạy khi nhập JSON (thủ môn không có vai trò, hậu vệ không có phạt góc, thành công ≤ số lần).
- Giao diện: `setp187.link()` trong `coachRoom()`, `setp187.open()` trong tìm nhanh.
- Khóa lưu `FL187-*`, tệp xuất version 187. Bài `test_setp187_set_piece_roles`.

## V0.18.6

**V0.18.6** cho tiền vệ, hậu vệ và thủ môn ghi bàn. Bàn của các vị trí này lưu ở trường mới `gl`, tách khỏi `hits`, giống `ast` của tiền đạo.

- `cards`: tiền vệ thêm mã 16–18, hậu vệ 16–17, thủ môn 16, đều kiểu `finish`. `start()` đưa 16–18 (tiền vệ), 16–17 (hậu vệ) vào bộ bài. Mã 16 của thủ môn không vào bộ bài và không vào pha nối tiếp. `card9` trả về 16 khi phút ≥ 88, đội nhà bị dẫn, chưa dùng và seed cho 25%. `advance()` chạy trước khi hiện lựa chọn nên tỷ số lúc hiện và lúc đá khớp nhau.
- Nhánh `finish` trong `play()`: `hit` chỉ tính cho tiền đạo. Vị trí khác ghi bàn thì `a.gl += 1`. Lựa chọn an toàn của thẻ `finish` ở vị trí ≥ 1 là "Chuyền về giữ nhịp", kiểu `pass`, hỏng thì đối thủ chỉ có xG 12.
- `gl` đi theo trận: `l.rounds`, `m.player` và `g.cups.log` của cúp, `matches71`, `winter112.weeks`, trận đội tuyển (`nt`). `lineupStats` ghi bạn là người sút cho `gl` bàn, sau các bàn kiến tạo của tiền vệ, nên Thống kê mùa, giải và Kình địch thấy bàn.
- Thưởng: `settle()`, thưởng cúp, `brand182.match`, `charity183.match` tính `hits + gl`. Hiển thị: hồ sơ, `press151` phong độ, `rival160`, đội tuyển, `nt131.goals()` (tiền vệ trước đây bị đếm kiến tạo thành bàn, giờ dùng `gl`).
- `rareGoal186(a, team, comp)` trong `04-media.js`: bàn của thủ môn tạo bài báo "Lan truyền" và bài đăng lượt thích ×6. Hậu vệ và tiền vệ có bài đăng nhỏ.
- `validate`: `gl` như `ast` (0–9) ở trận đang đá, vòng giải và nhật ký cúp. Trận tuyển kiểm tra `gl` 1–9. `deck` nhận mã tới độ dài lớn nhất của `cards` trừ 1, `s.used` tới 2^19 − 1.
- Khóa lưu `FL186-*`, tệp xuất version 186. Bài `test_goals186_non_forward_goals_corners`.

## V0.18.5

**V0.18.5** thêm 8 tình huống cho mỗi vị trí trong `cards` (`js/16-match-engine.js`), mã 8–15. Mã 7 vẫn là phạt đền (`id === 7`), nên tình huống mới nằm sau nó.

- `start()`: `pool = [0..6, 8..15]`, thêm 7 như trước (tiền vệ, hậu vệ luôn có; tiền đạo, thủ môn 12%). Hết bài thì xáo lại như V0.16.2. `card9` (pha nối tiếp) tự dùng cả mã mới vì lọc theo `finish`/`pass`.
- Tiền vệ, hậu vệ, thủ môn không có tình huống kiểu `finish`: với các vị trí này `hit` của pha dứt điểm sẽ bị đếm thành kiến tạo hoặc cản phá. Tiền đạo có `duel` và `pass` mới, đi qua nhánh đồng đội dứt điểm như thẻ 2 và 6.
- `validate`: `deck` nhận mã tới `cards[0].length - 1` (15), `s.used` tới 65535. Trận đang đá dở trong bản lưu cũ (mã ≤ 7) vẫn hợp lệ.
- `goal171` thêm nhãn mới vào `shots`, `passes`, `defence`, dùng lại các kiểu pha có sẵn (place, volley, curl, through, cross, tackle, save…). Nhãn rê bóng và tranh chấp không phân loại, giống tình huống cũ.
- Khóa lưu `FL185-*`, tệp xuất version 185. Bài `test_chances185_more_situation_types`.

## V0.18.4


**V0.18.4** thêm `js/04m-comments.js` (`talk184`), nạp sau `04l-charity.js`. Không có CSS mới.

- `sync()` chạy trong `render()` sau `charity183.sync()`: duyệt `M().feed` từ cũ đến mới, mỗi bài có `id > from` và chưa có `t184` thì đặt `t184 = 1` và gọi `fix(p)` một lần. `from` khởi tạo bằng id lớn nhất của các bài có `day < g.day`, nên bài cũ trong bản lưu giữ nguyên còn bài trong ngày (kể cả bài chào mừng lúc ký) được viết lại.
- `fix(p)` chọn theo cờ của bài: `thread152` (giữ dòng diễn biến trận, thay câu chấm điểm bằng `B.rate`), `world152` (CLB theo `clubKind`: rout, upset, lead, title, move; cầu thủ: `B.star`; 1/3 bài có một câu của fan đối thủ), `art === 'result'` (đọc tỉ số, điểm, số pha, dự bị từ chính nội dung bài; câu cá nhân theo `mineHigh/Mid/Low/Sub`, câu đội theo thắng/hòa/thua), `art === 'kit'` kết thúc bằng `/10` (cúp: `cup.title/out/win/draw/loss`, `out` khi bình luận gốc có "Dừng bước"; tác giả "Khán đài Việt Nam" dùng `B.nt`), `meme152`, `vote171`, `charity183` (🌊 dùng `relief`), `ms180`, `brand182`, `rival160` (`{rv}` lấy từ nội dung), bài chào mừng (`kit` + "chào đón"). `clip171` và `celeb181` dùng `refresh`: giữ câu riêng của module gốc, chỉ thay câu đã có ở bài gần đây. Bài khác của người khác còn dùng `supporter`/`critic`/câu `crowd` cũ thì thay bằng `B.general`.
- `rewrite` giữ số bình luận và cờ `neg` (tỉ lệ khen/chê do dư luận tính), chọn câu từ `[khen, chê]`. `pick` bắt đầu ở `seed(id-chỉ số-n)`, bỏ câu đã có trong 40 bài gần nhất (`recent`) và trong bài; câu còn `{...}` chưa điền thì bỏ (vì vậy câu có `{n}` không dùng khi số pha bằng 0). `who` chọn tên không trùng trong bài từ `names.vi/en`.
- `late(p)` thay câu bình luận đến muộn cố định trong `maturePosts`.
- Trạng thái `g.talk184 = {from, n}`. `validate(p)` chạy khi nhập JSON. Khóa lưu `FL184-*`, tệp xuất version 184. Bài `test_talk184_comments_on_topic_and_varied`.

## V0.18.3


**V0.18.3** thêm `js/04l-charity.js` (`charity183`), nạp sau `04k-brands.js`. CSS `.card183`, `.appeal183`, `.pl183` ở cuối `css/interface80.css`.

- `found()` cần `pro()` và `g.wallet ≥ 25000`; trừ tiền bằng `ledger` (không qua `bank`, vì đây là chi, không có thuế hay phí), đăng bài quỹ (`charity183: 1`), bài báo tag `Cộng đồng`. `donate(x)`, `start(k, sz)` trừ từ `fund`; mỗi loại (`k` 0 trường học, 1 sân bóng, 2 bệnh viện, 3 cứu trợ) tối đa một dự án đang chạy. Cứu trợ chỉ mở khi `appealOn()`.
- `sync()` chạy trong `render()` sau `brand182.sync()`: sang năm thì đăng bài tổng kết cam kết `ps` và đặt lại; hoàn thành dự án có `end ≤ g.day` (`complete`); tạo lời kêu gọi khi `round() ≥ appealRound()` (`4 + (yearNo()*7 + chỉ số quê nhà) % 12`, cố định để tải lại không đổi), hạn 21 ngày; hết hạn mà chưa ủng hộ, đã có quỹ và từ 100K người theo dõi thì `opinion.mood(3, -3)` và bài báo.
- `complete(p)`: `effect[k] = [người theo dõi, uy tín, tranh cãi, nhóm khán giả, thiện cảm]`, ×2,5 với dự án lớn. Người theo dõi nhân `scale() = (pro() ? 1 : .1) × (1 + min(10, fans/1e6))`. Tranh cãi ≥ 60 thì `pr = 1`: uy tín chia đôi, không giảm tranh cãi, bài "Từ thiện hay đánh bóng tên tuổi?".
- `match(a)` gọi trong `mediaMatch` và `cupMedia` (ngay sau `brand182.match`): góp `pledges[pledge] × a.hits` từ tài khoản vào quỹ; thiếu tiền thì hủy cam kết, `impact(0, -3, 5)` và bài báo thất hứa. Bài đăng của quỹ khi `hits ≥ 2`, cách nhau ít nhất 7 ngày.
- `gala()` mỗi mùa một lần (`gala === yearNo()`): `galaAmount() = 5000 + fans × 0,02 + tổng phí đại sứ × 0,02`, làm tròn trăm, cộng vào `raised`.
- Lối vào: nút **Quỹ** ở hàng nút cuối `offPitch.open()`, mục tìm kiếm `Quỹ từ thiện`. `profile180.badges()` thêm huy hiệu khi đã lập quỹ.
- Trạng thái `g.charity183 = {y, on, fund, given, raised, pledge, ps, proj: [{k, sz, cost, start, end}], done: [{k, sz, y, d, pr}], gala, ap: {y, day, until, done, miss} | null, cnt: [4], n, last}`. `validate(p)` chạy khi nhập JSON. Khóa lưu `FL183-*`, tệp xuất version 183. Bài `test_charity183_foundation_projects_pledge`.
- Sửa thống kê cúp: `stats161.totals()` trả `Map id → bản sao cầu thủ` với `apps, goals, assists, clean, points` của giải VĐQG cộng `cupStats(c)` của mọi cúp mùa này (khi `g.cups.season === L().opening`), suất nửa đầu mùa (id -1) gộp vào id 0 như `seasonHonours`. Lưu đệm theo ngày, số trận cúp đã đá và số vòng các giải. `stats161.open(scope, k, mode)`: `mode` 1 mọi giải đấu (mặc định), 0 chỉ VĐQG. `rival160.find` và dòng của bạn trong `rival160` dùng `stats161.find(id)`. Tab Ghi bàn/Kiến tạo của `leagueView` vẫn chỉ tính VĐQG. Bài `test_season_stats_include_cup_assists`.

## V0.18.2


**V0.18.2** thêm `js/04k-brands.js` (`brand182`), nạp sau `04j-celebrate.js`. CSS `.card182` ở cuối `css/interface80.css`. Chiến dịch quảng cáo cũ (`networks`, `m.ad`) giữ nguyên.

- `tierFor()` trả cấp cao nhất theo `need = [[20000,40,70],[200000,55,65],[1000000,65,60]]` (người theo dõi, uy tín, tranh cãi tối đa), -1 khi chưa đủ hoặc chưa chuyên nghiệp. `feeOf(c, t) = base[c][t] × (1 + min(20, fans/1e6)) × fx84.sponsor() × (1 + agentBonus/100) × hạng (top 10 ×2, top 50 ×1.4)`, làm tròn nghìn.
- `offer()` tạo lời mời cho ngành chưa có hợp đồng hoặc có hợp đồng cấp thấp hơn, bỏ qua ngành đang `cool` (30 ngày sau khi từ chối, đàm phán hỏng hoặc hết hạn lời mời 14 ngày). Thưởng mỗi đóng góp `= fee × 0.004`.
- `sync()` chạy trong `render()` sau `profile180.sync()`: sang năm thì trả `acc`, bản quyền signature (30% phí), trừ `left`, hết hạn hoặc trả đợt 1; tranh cãi ≥ 80 chấm dứt mọi hợp đồng; giữa mùa (`round() ≥ total()/2`) trả đợt 2 một lần (bỏ qua hợp đồng vừa ký cùng ngày); tạo lời mời; mở giày signature khi có giày toàn cầu và 5 triệu người theo dõi hoặc top 10.
- `match(a, title)` gọi trong `mediaMatch` và `cupMedia`: cộng `bonus × a.hits` và 10% phí khi vô địch vào `acc`; nhãn giày đăng bài khi `hits ≥ 2`, cách nhau ít nhất 7 ngày.
- `accept(i)` thay hợp đồng cùng ngành nếu có, trả đợt 1, đăng bài chào mừng (`brand182: 1`), bài báo và cộng người theo dõi theo cấp. `haggle(i)` dùng `api.dice(chance)` (để kiểm thử cố định được), `chance = 45 + agentBonus×2 + (uy tín−50)/2`. Tiền đi qua `bank()` và cộng vào `M().paid`.
- Lối vào: lựa chọn đầu `ads()` (tab Quảng cáo). `profile180` hiện dòng `.amb180` và huy hiệu đại sứ, giày signature.
- Trạng thái `g.brand182 = {y, mid, offers, deals: [{c, t, b, fee, yrs, left, bonus, acc, since, sig, y0, got}], past, got, n, last, cool: [4]}`. `validate(p)` chạy khi nhập JSON (mỗi ngành tối đa một hợp đồng). Khóa lưu `FL182-*`, tệp xuất version 182. Bài `test_brand182_ambassador_deals`.

## V0.18.1

**V0.18.1** thêm `js/04j-celebrate.js` (`celeb181`), nạp sau `04i-profile.js`.

- `after(a, auto)` gọi trong `matchEngine.choose` (cả nhánh `auto`) và trong `quick()` sau mỗi `play`. Nếu còn bàn đang chờ (`pend`), áp kiểu mặc định trước. Bàn của bạn: `msg` của pha cuối chứa `'⚽ ' + g.name`. Nhánh tương tác trả về `true` để `choose` vẽ `prompt(a)` thay nút Pha tiếp theo; nút gọi `choose(i)` → `apply` rồi vẽ kết quả. Trực tiếp 2D đi qua `touchBall(k, true)` nên dùng kiểu mặc định.
- `context(a)`: 1 khi `a.track.tn[1] === opinion.state().former`, 2 khi `a.track.derby` hoặc đội của kình địch (`rival160.find`), còn lại 0. `auto_()` chọn `QUIET` (6) khi gặp CLB cũ và `resp` bật; không tự chọn `TAUNT` (5).
- `apply(a, i, quiet)` cộng `cnt[i]` (và `man[i]` nếu người chơi tự chọn), ghi `cur.l` `[phút, kiểu, bối cảnh]`, gọi `impact` và `opinion.mood` theo kiểu (đá xoáy ×2 ở bối cảnh 2). `sig` là kiểu `< 5` có `man` lớn nhất khi đạt `sigMin = 5`; kiểu thương hiệu nhân 1.5 người theo dõi.
- `media(a, ctx)` gọi trong `mediaMatch` (sau `profile180.record`) và `cupMedia` (trước `goal171.after`). Khóa trận là `'d' + g.day` vì `roundKey()` đổi sau khi lưu vòng. Đăng bài `celeb181` cho màn đáng chú ý nhất; kiểu thường chỉ đăng khi seed chia 3 dư 0. Đá xoáy và không ăn mừng trước đội cũ có `article`.
- `view()` là tab 5 của `profile180.open`; `setDef(i)` (chỉ 0–4), `toggle()`. `profile180.badges()` thêm huy hiệu thương hiệu.
- Trạng thái `g.celeb181 = {def, resp, cnt: [7], man: [7], sig, cur: {k, l}, pend, n}`. `validate(p)` chạy khi nhập JSON. Khóa lưu `FL181-*`, tệp xuất version 181. Bài `test_celeb181_choose_effects_signature_media`.

## V0.18.0

**V0.18.0** thêm `js/04i-profile.js` (`profile180`), nạp sau `04h-goals.js`. CSS ở cuối `css/interface80.css`.

- `press(rates)` gọi trong `press151.report` (sau khi gắn `rates`). Mỗi tòa soạn `i`: `d = điểm - 6.5`, `b = 1 + (quan hệ - 50)/100`, người theo dõi `= scale() * reach[i] * (d ≥ 0 ? d*b*1.3 : d/b)` với `scale()` 80 (chuyên nghiệp) hoặc 8, `reach = [1.2, .7, 1, 1.5, 1, 1.1]` theo thứ tự `press81.outlets`. `d ≥ 1` cộng `opinion.mood` khán giả quốc tế (báo EN) hoặc Việt Nam; `d ≤ -1.5` cộng tranh cãi (lá cải 3, còn lại 1). Gọi `impact(total, 0, heat)`.
- `feature(size, lang)` cho bài đặc biệt: `goal171.after` (pha từ 80 điểm, `size = (s-70)/4`) và `gala170.pick` khi thắng (Quả bóng vàng 25, Đội hình thế giới/POTY 8, còn lại 4).
- `record(n)` gọi trong `mediaMatch` trước `goal171.after`, ghi `[năm, vòng, người theo dõi]` (tối đa 80). `sync()` chạy trong `render()` sau `gala170.sync()`: vượt mốc `marks` thì đăng bài CLB (`ms180`), `note` và cộng uy tín. `ms` khởi tạo theo số người theo dõi hiện có nên bản lưu cũ không bị dồn bài.
- `open(tab)`: 0 Bài viết (bài `mine`, ghim `pin`), 1 Khoảnh khắc (`clip171` và `goal171.top`), 2 Được gắn thẻ (bài người khác nhắc tên bạn, clip, cột mốc), 3 Thống kê (biểu đồ SVG từ `hist` của mùa này và mùa trước, tỉ lệ `opinion.state().seg`, `press` từng tòa soạn), 4 Huy hiệu (`badges()`). `edit/saveBio`, `pinIt(id)` (chỉ ghim bài của bạn), `frame()`.
- Lối vào: nút `.prof180btn` đầu tab Bảng tin của `hub(0)` và một lựa chọn trong `audience()`.
- Trạng thái `g.prof180 = {y, bio, pin, av, hist, ms, press: [6], pt, key}`; `press` đặt lại khi sang năm. `validate(p)` chạy khi nhập JSON. Khóa lưu `FL180-*`, tệp xuất version 180. Bài `test_profile180_page_press_followers`.

## V0.17.1

**V0.17.1** thêm `js/04h-goals.js` (`goal171`), nạp sau `04g-buzz.js`. CSS `.clip171` ở cuối `css/interface80.css`.

- `classify(a, big)` đọc `a.track.plays`. Bàn của bạn: `msg` chứa `'⚽ ' + g.name`; kiến tạo: chứa `'(kiến tạo: ' + g.name + ')'`; phòng ngự (hậu vệ, thủ môn): pha thành công có nhãn trong `defence` và chọn liều, cứu thua hoặc cản phạt đền. Kiểu pha lấy từ nhãn lựa chọn (`shots`, `passes`, `defence`); rê/tranh chấp thành công ngay trước pha dứt điểm cùng phút thì thành `solo`. Điểm `s` = `base[st]` + 8 (liều) + 14 (động tác đặc biệt) + 12 (solo) + 10 (bàn quyết định từ phút 80) + 5 (trận lớn) ± 6 theo seed.
- `after(a, ctx)` gọi từ `mediaMatch` (sau `buzz152.match`) và `cupMedia`. Mỗi trận một lần (khóa `roundKey() + '-' + g.day`). Ghi bàn đẹp nhất vào `top` (5 pha của mùa). Pha hay nhất (bàn thắng ưu tiên +8) từ mức 1 (≥ 45 điểm, phòng ngự cần ≥ 65) đăng bài `clip171` với `comments()`, `tags`, `views`, `shares`; mức 3 (≥ 85) có `viral`. Cộng `impact`, `opinion.mood(4/5)`; từ 80 điểm có `article`. Vòng giải gọi `vote()` với bàn thắng đẹp nhất (≥ 50 điểm).
- `award(all, y)` trả về giải `goal` cho `gala170.build` (bàn của bạn từ 60 điểm đấu với 2 cầu thủ AI 72–96 điểm). Gala giờ tối đa 6 giải, thứ tự `young, gk, goal, poty, boot, lxi, xi, ball`.
- `art(p)` vẽ thẻ clip trong `graphic()`. `view()` mở top 5 từ `awardsHub`. `validate(p)` chạy khi nhập JSON.
- Trạng thái `g.goal171 = {y, top: [{s, st, m, line, comp, d}], wk, all, key, vote, n}`; `top` và `wk` đặt lại khi sang năm. Khóa lưu `FL171-*`, tệp xuất version 171. Bài `test_goal171_highlights_glaze_vote`.

## V0.17.0

**V0.17.0** thêm `js/12b-gala.js` (`gala170`), nạp sau `12a-rivalry.js`. CSS ở cuối `css/interface80.css`.

- `sync()` chạy trong `render()` sau `rival160.tick()`. Khi `finished()` và `g.honours.at(-1).year === yearNo()`, tạo gala: `build(h)` lấy `pool(c)` (cầu thủ `apps*2 >= rounds`, điểm `star111.score`, từ `seasonData(k, true)`), giải `young` (≤ 21 tuổi), `gk`, `poty` (giải `pro()`), `boot` và `ball` (top 3 của `honours`), `xi`/`lxi` bằng `eleven()` (4-3-3).
- Trạng thái `g.gala170 = {y, open, picks, awards: [{k, w, n}], xi, lxi, past}`. Mỗi dòng cầu thủ là `[id, tên, mã đội c*100+t, vị trí, giá trị]` (đội hình bỏ giá trị). `past` giữ 25 mùa `{y, awards, xi, lxi, me}`.
- `mine(gl)` trả về `{won, nom}`. `pick(k, i)` áp tác động một lần cho mỗi giải: phát biểu 0 khiêm tốn, 1 xúc động, 2 tự tin; phản ứng 0 vỗ tay, 1 thất vọng. Dùng `impact`, `lifeEvent`, `opinion.mood`, `opinion.state().press`, `article`, `social`.
- `open(step)` vẽ từng bước theo `order`; bước cuối gọi `finish()` rồi `history(0)`. Gala còn mở khi sang mùa thì `sync()` tự `finish(true)` với lựa chọn 0.
- `link()` là thanh `.ticker.gala170` trên màn hình chính; `awardsHub` có lối vào `gala170.history()`. `validate(p)` chạy khi nhập JSON. Khóa lưu `FL170-*`, tệp xuất version 170. Bài `test_gala170_awards_speeches_history`.

## V0.16.2

**V0.16.2** đổi số pha trong `js/16-match-engine.js`.

- `chanceEdge()` tính `d` từ `me = ovr() - rivalStrength()`, `gap = matchAdvantage()` và `form = formLevel() - 6.5`. Tiền đạo/tiền vệ: `me/7 + gap/10 + form*.8`. Hậu vệ: `-gap/9 + me/14 + form*.6`. Thủ môn: `-gap/7 + form*.5`.
- `chanceTimes(start)`: đá chính `BASE[0] + d`, dự bị `BASE[1] + d*.4` với `BASE = [6.5, 3.5]` (ưu ái cầu thủ của bạn một chút), cộng nhiễu ±0.5, giới hạn 3–10 / 2–5. Phút rải đều thành n đoạn từ phút 2 (dự bị từ phút 60) đến 89. `kick()` dùng hàm này thay cho `schedule()`.
- `start()` lưu `track.base` (lịch gốc) và xáo lại bộ thẻ khi trận có nhiều pha hơn số thẻ. `validate` dùng `track.base` nếu có (tăng dần, 1–89, số pha trong giới hạn), không có thì dùng `schedule()` như cũ. `deck` tối đa 10, `plays` tối đa 13.
- `chanceRange(start)` và `chanceNote(start)` cho dòng dự kiến ở màn hình trước trận (`fixture()` trong `01-core.js`).
- Dứt điểm (không phải phạt đền): `quality*FIN[0] + (skill-FIN[1])*FIN[2]` (tiền vệ dùng 70% độ dốc), `FIN = [.46, 74, .65]`.
- Các bài cũ dựa vào lịch 6 pha gọi `self.fixed_chances()` để giữ lịch cố định. Khóa lưu `FL162-*`, tệp xuất version 162. Bài `test_chances162_count_follows_ovr_form_and_teams`.

## V0.16.1

**V0.16.1** thêm `js/08a-stats.js` (`stats161`), nạp sau `08-world.js`. CSS ở cuối `css/interface80.css`. Bản lưu không đổi.

- `ranking(scope, key)`: `scope` 0 là gộp 9 giải, còn lại là mã giải. `key` là `goals`, `assists`, `ga`, `clean` (lọc `pos === 3`), `avg` (`points / apps`, cần `apps ≥ max(3, ceil(40% số vòng))`) hoặc `apps`. Bỏ cầu thủ `id === -1` (bản sao đóng băng của kỳ đông) và giá trị 0. Hòa thì xét OVR rồi `id`.
- `open(scope, key)` vẽ bằng `wModal` và `playerRow` (dòng `id === 0` có class `mine`). Ngoài top 30 thì thêm dòng của bạn với hạng thật. `rankOf(scope, key)` trả về hạng (0 nếu không có).
- `link()` là nút trên màn hình chính (chỉ khi `pro()`); `standings()` và `search80()` cũng có lối vào. Bài `test_stats161_season_leaderboards`.

## V0.16.0

**V0.16.0** thêm `js/12a-rivalry.js` (`rival160`), nạp sau `12-honours.js`. CSS ở cuối `css/interface80.css`.

- Trạng thái `g.rival160`: `id`, `name`, `c`, `t`, `since`, `h2h` [thắng, hòa, thua], `duel` [bạn hơn, ngang, họ hơn], `wins` [mùa bạn thắng, mùa họ thắng], `meets` (12 trận gần nhất), `seasons` (20 mùa), `cur` (số liệu mùa đang chạy và hạng thế giới), `heat`, `pre`, `done`, `dm`, `n`, và `end` khi mạch đối đầu cần khép lại.
- `sync()` chạy trong `render()`: khi năm (`yearNo()`) đổi thì `close()` chốt mùa từ `cur`; tìm kình địch bằng `find(id)` trên `seasonData(c).players` của 9 giải; không thấy hoặc `end` thì `choose()` người mới; đổi `c`/`t` thì đăng tin chuyển CLB; cuối cùng cập nhật `cur`.
- `choose()` duyệt `star111.rows()`: cùng `pos`, chênh tuổi ≤ 3, không cùng đội, `apps ≥ 60%` số vòng giải của họ, điểm gần `điểm của bạn + 1.5`, cộng ưu tiên cùng giải và 5 giải lớn.
- `preview()` và `tick()` chạy trong `render()` (chỉ vòng giải, không cúp/tuyển). `match(a, rating, n)` được `mediaMatch` gọi sau `buzz152.match`, dùng `meetingAt(n-1)` và đọc bàn/kiến tạo của kình địch từ `seasonData(pro()).rounds[n-1]` (`notes` của phía họ).
- Tin nhắn dùng vai `Sao` của V0.15.2 (`ask152` để trả lời nhanh), tối đa một tin mỗi ngày (`dm`).
- `link()` là thanh trên màn hình chính, `view()` là bảng so kè. `validate(p)` kiểm tra `g.rival160`. Khóa lưu `FL160-*`, tệp xuất version 160. Bài `test_rival160_rivalry_meetings_season_race`.

## V0.15.2

**V0.15.2** thêm `js/04g-buzz.js` (`buzz152`), nạp sau `04f-press.js`. CSS ở cuối `css/interface80.css`.

- Trạng thái: `g.buzz152 = {day, tags, th, dm, ap, n}`. `tags` là hashtag thế giới `{tag, lang, k, c, heat, day, count}`. `th` là `roundKey()` của thread gần nhất. `dm` là ngày nhắn gần nhất. `ap` là năm đã nhắn mời từ CLB hỏi mua. `n` đếm số bài thế giới.
- `wire150.text()` gắn thêm `v` (p, t, o, s) vào ứng viên. `wire150.sync()` gọi `buzz152.world(picked)` rồi xóa `v` trước khi lưu tin, nên `g.wire` không đổi cấu trúc.
- `world(items)` tạo hashtag cho mọi tin và đăng 1 bài cho tin nóng nhất (`world152: 'star' | 'club'`). Ngôn ngữ theo giải: `c === 9` là tiếng Việt, còn lại tiếng Anh.
- `mediaMatch` gọi `buzz152.match(...)` sau `press151.report`: thread (`thread152`), meme (`meme152` là hat/big/nil) và `dmAfter`. `feed82.meme()` bỏ qua nếu hôm đó đã có `meme152`.
- Tin nhắn dùng `npc(name, 'Sao', ...)` với `lang83` và `club152`; `ask152` đánh dấu chờ trả lời. `chatWith` hiện `buzz152.quick(p)` thay cho các nút bạn bè; `directory(0)` không liệt kê vai `Sao`.
- `graphic(p)` vẽ `buzz152.memeArt(p)` khi có `meme152`. `social()` giữ `buzz152.feedCap` (40) bài.
- `validate(p)` kiểm tra `g.buzz152`. Khóa lưu `FL152-*`, tệp xuất version 152. Bài `test_buzz152_world_accounts_threads_memes_dms`.

## V0.15.1

**V0.15.1** thêm `js/04f-press.js` (`press151`), nạp sau `04e-wire.js`. CSS ở cuối `css/interface80.css`.

- Trạng thái nằm trong `M().p151 = {pre, col, h}`: `roundKey()` đã viết nhận định, số chuyên mục đã đăng, tít sau trận gần nhất.
- `preview()` chạy cuối `render()`. Chỉ viết khi là ngày thi đấu vòng giải (`gameDay()`, không phải cúp hay tuyển) và `pre !== roundKey()`, nên tải lại không viết trùng. Bài có `pre:1`.
- `mediaMatch` gọi `press151.column(n)`, rồi đăng bài với `press151.headline(...)`, rồi `press151.report(...)` gắn `rates: [[outlet, điểm, nhận xét]]` vào bài. Outlet là chỉ số `press81.outlets`: `[0,1,2]` ở trong nước, `[3,4,2]` khi chơi ở nước ngoài.
- `column(n)` chạy khi `n % 4 === 0`, thử lần lượt `compare`, `week`, `milestone`, `gossip` bắt đầu từ `col % 4`, bỏ qua loại không đủ dữ liệu. `gossip` chỉ dùng `g.ap` của mùa hiện tại. Bài có `col`.
- `article()` giữ `press151.keep` (80) bài. `hub(1)` dùng `press151.list()` để chia trang 10 bài; đổi bộ lọc gọi `press151.reset()`.
- `validate(p)` kiểm tra `p151`, số bài tối đa và `rates`. Khóa lưu `FL151-*`, tệp xuất version 151. Bài `test_press151_previews_ratings_columns_pages`.

## V0.15.0

**V0.15.0** thêm `js/04e-wire.js` (`wire150`), nạp sau `04d-social.js`. CSS ở cuối `css/interface80.css`.

- `sync()` chạy trong `render()` ngay sau `advanceWorld()`. Hàm đọc các vòng mới của `universe.data[c].rounds` (đánh dấu `g.wire.done[c]`), sinh ứng viên `hat`, `rout`, `upset` từ `notes` (sự kiện ghi bàn của `lineupStats`), và `lead`, `title`, `goals` từ bảng xếp hạng.
- Bom tấn đọc từ `transferData().windows` (`g.wire.win`). Số 1 thế giới đọc `star111.rows()[0]` mỗi 5 vòng (`g.wire.top`).
- Ứng viên được gom theo tuần (vòng của bạn ứng với vòng giải đó). `pick()` chọn 3 tin, trừ 25 điểm cho mỗi tin trùng loại và 12 cho mỗi tin trùng giải.
- Sang mùa (`g.wire.y`): đặt lại `done`, `lead`, `marks`, giữ `items`, `read`, `win`, `top`.
- Dữ liệu thế giới được tạo lại từ seed khi tải, nên `done` giúp không sinh tin trùng sau khi tải lại.
- `ticker()` nằm dưới thanh "Tin mới". `view(league)` mở danh sách và đặt `read`. `validate(p)` kiểm tra cấu trúc `g.wire`.
- Khóa lưu `FL150-*`, tệp xuất version 150. Bài `test_wire150_world_breaking_news`.

## V0.14.1

**V0.14.1** thêm `js/11e-youth.js` (`youth141`), nạp sau `11d-loan.js`.

- `offers(out)` chạy trong `getOffers` khi còn ở U17 (`!pro() && !g.deal`).
  - Đổi đề nghị V.League thành `Ký chuyên nghiệp sớm` khi OVR từ 55.
  - Thêm tối đa 2 đề nghị `Học viện` (giải 1–7, mỗi giải một CLB, sức mạnh hơn bạn 4–16) khi OVR từ 64 và tuổi ≤ 16. Đề nghị học viện mang `yt` và `fixed` (không đàm phán).
- `nextYear`: số năm bỏ qua là `youth141.target(d) - g.age`, với target 16 cho ký sớm và học viện, 18 cho đề nghị còn lại. `g.deal.yt = {day, r}`. HLV khởi đầu 40.
- `allowed(d)` lọc cuối `getOffers`. Chưa 18 ở mùa tới thì chỉ giữ đề nghị trong nước (`pro() || 9`) và các loại Ở lại, Gia hạn, Trở về, Học viện. Cầu thủ học viện không có đề nghị cho mượn. `abroadNow(c)` chặn `star111.buyer` và lời mượn kỳ đông.
- `blocked()` được thêm vào `absence()`: vắng mặt với lý do "Thi đấu cho đội trẻ". `tick()` chạy đầu `morning()`, mỗi 4 vòng xét `ovr() >= worldStrength - 9` rồi gọi `promote()`. `signed()` cuối `nextYear` đôn lên khi đủ 18.
- `validateMedical` nhận thêm lý do vắng "Tập trung AFF Cup", "Điều khoản CLB chủ quản" và "Thi đấu cho đội trẻ". Trước đây tệp nhập có các lý do này bị từ chối.
- Khóa lưu `FL141-*`, tệp xuất version 141. Hai bài `test_youth141_*`.

## V0.14.0

**V0.14.0** thêm phụ phí ngôi sao vào `contract()` (`js/02-career.js`).

- `starPay(country)` đọc `star111.me().tier` (0 là top 10, 1 là top 50, 2 là ngôi sao giải đấu) và tra `starPayTable[country][tier]`. Không phải chuyên nghiệp hoặc đã giải nghệ thì hệ số là 1.
- `legend140()`: `winCount74('ball') >= 1` hoặc 2 mùa vào top 3 Quả bóng vàng. Với Saudi (country 8), huyền thoại luôn tính tier 0.
- `yearly(w)` hiển thị lương mỗi năm trong `detail(d)`.
- `aiSalary` nhân thêm `1 + (o - 87) * 0.25` khi o từ 88.
- Bản lưu không đổi: vẫn `FL133-*`, version 133. Bài `test_wage140_star_premium_and_saudi_legend`.

## V0.13.3

**V0.13.3** thêm `js/10b-nt-impact.js` (`nt133`), nạp sau `10a-nt-squad.js`.

- `rankBonus()` đọc `g.nt.seasons.slice(-2)`. `star111.score` cộng giá trị này cho `id === 0`, còn `value()` nhân thêm `nt133.worth()`. Không có trường lưu mới.
- `stage(s)` trả `champ` / `final` / `ko` / `out` dựa trên `s.champ` và `s.bracket`. `verdict(s)` chạy một lần mỗi mùa (đánh dấu `s.imp = 1`), chỉ khi bạn đã ra sân. Hàm này chỉnh trực tiếp `g.opinion.seg[3]` (CĐV tuyển) và `seg[0]`.
- `syncNT()` giờ là vỏ bọc: chạy `syncNT130()`, sau đó `nt133.sync()` (hết hạn quyết định nhả người, chốt dư luận).
- `release(s)` được gọi trong `affSync` khi bạn được triệu tập. Hàm này đi qua `medicalRoll` để test tắt được. `s.rel`: 0 chờ quyết định, 1 ở lại (các trận stage ≥ 3 chuyển `called = false`), 2 lên tuyển. Hạn chót là `ntAffDay(s) - 1`.
- `camp(m)` chạy trong `closeNT` sau `nt131.after()`. Khi trúng, đặt `m.ci = 1` và gọi `newInjury(type, 'camp')`. Nguồn chấn thương mới `camp` đã thêm vào kiểm tra và bệnh án.
- `validate(p)` kiểm tra `imp`, `rel` (chỉ mùa AFF) và `ci`.
- Khóa lưu `FL133-*`, tệp xuất version 133. Bài `test_nt133_release_injury_verdict_and_ranking`.

## V0.13.2

**V0.13.2** chỉnh cơ hội và kiến tạo của tiền đạo trong `js/16-match-engine.js`.

- `options()` trả `square` (tiền đạo, pha `finish`, không phải phạt đền) và `mate = mateChance(quality)`. Khi `square`, nút an toàn (k = 2) là "Chuyền cho đồng đội" với tỉ lệ `cap(skill - 4, 30, 90)`.
- `play()`: nhánh `pass` sút thay bằng đồng đội với xG `mate`. Bàn của đội trong pha của bạn mà người kiến tạo là bạn thì cộng `a.ast`. `autoChoice` đôi khi chọn chuyền khi `mate` cao hơn tỉ lệ tự sút.
- `closeGame` lưu `ast` vào vòng đấu, `closeCupGame` lưu vào `m.player` và `g.cups.log`. `matches71` và `winter112.weeks` mang theo `ast`.
- `lineupStats` (`08-world.js`): với tiền đạo, các bàn thứ `hits` đến `hits + ast - 1` có bạn là người kiến tạo. Bản ghi cũ không có `ast` nên giữ nguyên kết quả cũ.
- Pha nối tiếp mới: `role(s) === 1`, `s.mo >= 25`, 35%, chung `s.cx` (tối đa 3).
- `matchEngine.validate` kiểm tra `ast` (0–9) ở trận đang đá, các vòng và nhật ký cúp.
- Khóa lưu `FL132-*`, tệp xuất version 132. Bài `test_chances132_striker_square_pass_assists`.

## V0.13.1

**V0.13.1** thêm `js/10a-nt-squad.js` (`nt131`), nạp ngay sau `10-national-team.js`.

- `coach(year)` chọn HLV theo `floor(year/4) + W().seed`. `style()` là chỉ số chiến thuật trong `tactics`/`formation`.
- `pool()` quét mọi CLB, lấy cầu thủ `nation === 9` (bỏ người chơi), sắp theo OVR. Kết quả được cache theo mùa và số kỳ chuyển nhượng, mất khoảng 7ms.
- `score()` / `depth()` xếp bạn với 4 người giỏi nhất cùng vị trí. `slots()` đếm vị trí đó trong 11 người của sơ đồ HLV. `starter()` thay `first()` khi `nextNT()`.
- Trong `16-match-engine.js`, đội hình tuyển ở `squads` dùng `nt131.eleven(xi, mine)`.
- `after()` chạy trong `closeNT` sau mỗi trận tuyển. Hàm ghi cột mốc vào `g.nt.ms` (`c1…c100`, `g1…g50`, `rc`, `rg`), rồi gọi `captainCheck()`, hàm này đặt `g.nt.cap = g.day`.
- `card()` là phần thêm vào `ntHub`. `validate(p)` kiểm tra `nt.cap` và `nt.ms`.
- Khóa lưu `FL131-*`, tệp xuất version 131. Bài `test_nt131_depth_captain_milestones`.

## V0.13.0

**V0.13.0** viết lại lịch đội tuyển trong `js/10-national-team.js`.

- `s.kind = ntKindOf(year)`: `world` (năm chia 4 dư 0), `asia` (dư 2), `aff` (dư 1 hoặc 3). Mùa cũ không có `kind`, nên `ntKind(s)` trả `world` hoặc `null`. Mỗi trận mới cũng mang `kind`. `ntStage`, `ntKO`, `ntFinal` đọc `m.kind ?? (m.world ? 'world' : null)`.
- `ntCups` giữ đối thủ đợt FIFA, điểm cần, nhánh tứ kết và tiền thưởng. `nations` và `ntPower` thêm mã 12–20. Tên cầu thủ ở `extraNames` và `nationSet` (`16-match-engine.js`).
- `s.games` sắp theo ngày, không theo chỉ số stage, nên phải tìm trận bằng `ntGame(s, stage)`.
  - AFF Cup: stage 3–5 là vòng bảng từ `ntAffDay(s)` (sau vòng `ntAff` = 14), stage 6 là chung kết. `s.group` giữ 3 trận còn lại, `affTable(s)` tính bảng. `s.bracket = [[tie]]`.
- `ntPending` chỉ trả trận tuyển khi `m.day <= leagueDay()` (hoặc giải đã xong), nhờ vậy trận AFF xen giữa các vòng giải. `absence()` thêm `ntBusy()` ("Tập trung AFF Cup").
- `ntTitles` / `ntTitleText` đếm danh hiệu theo giải. `cupMedia` nhận `competition`.
- `validateNT` kiểm tra:
  - stage không trùng, ngày theo `ntDay`, trận sắp theo ngày, các trận chưa đá nằm cuối danh sách;
  - đối thủ theo `ntCups`, `group` và `bracket` theo từng loại giải.
- Khóa lưu `FL130-*`, tệp xuất version 130. Hai bài `test_nt130_*`.

## V0.12.0


**V0.12.0** viết lại phần vẽ sân trong `js/17-broadcast.js` (`director`). Bản lưu không đổi.

- `capture` trả thêm `sh` (cú sút mới trong `s.sh` của đúng đội), `scorer` và `assist` (từ `s.goals`), `pen` và `counter` (đọc từ chữ sự kiện).
- `director` không gọi `Math.random`, vì các test tất định thay `Math.random`.
  - Đội hình lệch theo `s.mo`. `lineup(style, away, change)` dùng `s.change` sau phút 70.
  - Tên hiện ở lớp `.names120`, tách khỏi `.player79`, nên mỗi `.player79` chỉ có một `<text>` là số áo.
  - Bàn thắng chia mốc thời gian 0–0,42 (pha bóng), 0,42–0,8 (`PHÁT LẠI`), 0,8–1 (`VÀO!`, ăn mừng). Thời lượng 5200 ms ở phút thường, 4600 ms ở pha của bạn.
- Camera: `fl-cam` trong localStorage (mặc định bật). Chỉ phóng to khi SVG hẹp hơn 560px, bằng cách đổi `viewBox`. Khi bật giảm chuyển động, camera nhảy thẳng đến vị trí.
- `.pr92` dùng `minmax(0,1fr)` để báo cáo không tràn ngang.

## V0.11.3


**V0.11.3** thêm `loan113` (`js/11d-loan.js`, nạp sau `11c-winter.js`).

- `g.deal.parent` là hợp đồng gốc (fixed). `g.deal.ln = {fee, share, min, buy, recall, day, r?}`. Lương lấy theo hợp đồng gốc. Bản lưu cũ có `parent` nhưng không có `ln` vẫn chạy (không cam kết, không mua đứt).
- `getOffers`: kỳ hè gọi `loan113.summer(d)` (3 lời mượn). Khi đang mượn gọi `loan113.back(d)`, trong đó `[0]` luôn là "Trở về CLB chủ quản". Không có lời giới thiệu của đại diện khi đang mượn. `nextYear` chép `ln`, gọi `loan113.signed` và xóa `L().lo`.
- `first()` thêm `loan113.must()` (cam kết đá chính). `absence()` thêm `loan113.blocked()`, dùng `missedFixture` để ghi trận vắng mặt khi gặp CLB chủ quản.
- `winter112.move` tách thành `shift(t)` để dùng chung. `loan113.out(i)` (cho mượn nửa mùa, kind `wloan`) và `loan113.home()` (gọi về, kind `recall`) đều đi qua `shift`. `transferData().winter` có thêm phần tử thứ 5 là loại.
- `planTransfers`: khi đang mượn, bên bán là CLB chủ quản (`loan113.owner()`), trừ trường hợp trở về.
- `L().lo = {day, offers:[{c, id, role, ln}]}` giữ 2 lời mượn nửa mùa. `loan113.validate` kiểm tra `ln`, `parent` và `lo`. Khóa lưu `FL113-*`, tệp xuất version 113.
- Hai bài `test_loan113_*`.

## V0.11.2


**V0.11.2** thêm `winter112` (`js/11c-winter.js`, nạp sau `11b-stars.js`). Đây là bản sửa lõi mùa giải, các điểm dưới đây cần giữ khi sửa.

- `L().wi = {c, t, n, day, rounds, cups, fee}` giữ nửa đầu mùa. `rounds` là mảng vòng cũ nguyên vẹn (có `rating`, `hits`...). Kỳ hè xóa `wi`.
- `move()`: lấy kết quả giải mới từ `universe` trước khi đổi `pro()`, chạy `runWeek` đến `k = min(lengthOf−1, n)` vòng. Sau đó tạo `L().rounds` gồm `k` vòng `missed:'Chưa gia nhập'`, đổi `country`/`team`/`g.deal`, đặt `g.ap.s = 6`, rồi `configure(); universe=null; ensureWorld(); advanceWorld(); syncCups()`.
- Thế giới giả lập: `makeLeague` thêm suất đóng băng `id:-1` ở CLB cũ. `runWeek` lấy kết quả cố định từ `winter112.games(c, r)` (giải hiện tại hoặc nửa đầu giải cũ). Bản ghi cầu thủ lấy từ `winter112.record(c, đội, r)` riêng cho từng đội. `lineupStats` dùng `p.id>0` cho cầu thủ AI và `p.id<=0` cho điểm của người chơi.
- `seasonHonours` gộp `id -1` vào `id 0`. `star111.rows` bỏ `id -1` (xếp hạng chỉ tính CLB hiện tại). `dossier(-1)` mở hồ sơ của bạn.
- `matches71` nối `winter112.weeks()` trước các vòng hiện tại. `nextCup` bỏ qua cúp có trong `wi.cups` (cup-tied: Champions League hoặc cúp quốc gia của nước cũ đã ra sân).
- `transferData().winter = [[năm hè kế tiếp, từ, đến, phí]]`, không nằm trong `windows`. `moveHistory(0)` hiện thêm các dòng này (`dealKinds.winter`).
- `winter112.validate` kiểm tra `wi` và `winter`. Khóa lưu `FL112-*`, tệp xuất version 112.
- Hai bài `test_winter112_*`.

## V0.11.1


**V0.11.1** thêm `star111` (`js/11b-stars.js`, nạp sau `11a-negotiation.js`).

- `rows()` chấm điểm mọi cầu thủ trong `seasonData(c).players` của 9 giải: OVR, độ sâu giải (`depth`), điểm trung bình so với 6,5 và đóng góp mỗi trận, hai phần sau nhân `min(1, apps/5)`. Có bộ nhớ tạm theo ngày, vòng, giải và CLB. `me()` trả hạng, hạng trong giải và bậc.
- `after()` chạy sau `mediaMatch` trong `closeGame`. Khi mô phỏng nhanh (`batch`), chỉ chạy ở vòng giữa mùa và cuối mùa. Hàm cập nhật `g.st` và đăng bài `rank` khi lên bậc. Lời mời được tạo khi đủ điều kiện (xem README) và chưa có lời mời trong năm.
- `g.ap` (xem đầu tệp) có `s` từ 0 đến 5. `getOffers` trả về đúng một đề nghị "Thỏa thuận giữa mùa" (cố định) khi `leaving()`. Phí đi qua `closeWindow` như mọi thương vụ.
- `press()` tạo `g.ap.r` (kind `Gia hạn`) và dùng bàn đàm phán với `i = -1`. `deal110` có `get(i)` và `back(i)`. Chốt thì gọi `star111.raised()` (áp vào `g.deal` ngay). Hết kiên nhẫn khi `far` thì gọi `star111.sold()`.
- Bài báo mới trong `press81.articles`: `rank`, `approach`, `loyal`. Làm căng dùng bài `scandal`.
- `star111.validate` kiểm tra `g.st` và `g.ap`. `deal110.validate` kiểm tra thêm `g.ap.r`. Khóa lưu `FL111-*`, tệp xuất version 111.
- Hai bài `test_star111_*`.

## V0.11.0


**V0.11.0** thêm bàn đàm phán `deal110` (`js/11a-negotiation.js`, nạp sau `11-transfers.js`).

- Đề nghị trong `L().offers` có thể có `t = {o, a, c, p, n, s, l, log}`. `o` = [lương, mùa, vai trò] gốc. `a` và `c` = [lương %, mùa, vai trò, phí lót tay theo tuần, điều khoản 0/1]. `p` = kiên nhẫn. `n` = số vòng. `s`: 0 đang bàn, 1 đã chốt, 2 đề nghị cuối, 3 rút lời mời. `l` = `chanceDeal()` lúc mở bàn, cố định trong cả cuộc đàm phán.
- `limits(d, lv)`: lương tối đa `100+round(10+40lv)`%, phí lót tay `floor(4lv)×2` tuần, thời hạn ±1 (tối đa 2 mùa nếu ≥31 tuổi), vai trò cải thiện 1 bậc khi lv ≥ 0,6 và 2 bậc khi ≥ 0,85, điều khoản giải phóng khi lv ≥ 0,4.
- `send()`: đúng giới hạn thì chốt. Nếu không, đề nghị ngược nhượng `min(1, .55+.15n)` phần khoảng lương, mất 1 kiên nhẫn (2 nếu `far`). Hết kiên nhẫn: rút lời mời nếu `far` và không phải `Gia hạn`/`Ở lại`, còn lại về `s=2`. `take()` nhận `c`.
- `seal()` ghi `wage`, `bonus`, `cup`, `years`, `role`, `sb` (£) và `rc` (£, theo giá trị và vị thế, tối thiểu 1,5× giá trị). `d.neg` khóa nút đàm phán cũ (`negotiate` vẫn giữ để tương thích, bị chặn khi đã có `t`).
- `nextYear` từ chối đề nghị đã rút, chép `rc` vào `g.deal` và gọi `deal110.paid(d)` để trả phí lót tay sau khi đổi CLB. `windowMarket` hiện đề nghị đã rút ở trạng thái khóa.
- `deal110.validate` kiểm tra `sb`, `rc` và `t` trong `g.deal` và `L().offers`. Khóa lưu `FL110-*`, tệp xuất version 110.
- Hai bài `test_deal110_*`.

## V0.10.2


**V0.10.2** thêm `dev102` (`js/16c-development.js`, nạp sau `16b-growth.js`).

- `g.wk = {f, i, w}`: trọng tâm (-1 cân bằng, 0–5), cường độ (0–2), tuần đặt (`floor(day/7)`). `set()` từ chối nếu đã đặt trong tuần này. `boost(j,k)` được `train()` gọi khi đã có CLB: thêm `grow(f, k×0,07×power)` rồi trả `k×power` cho phần tập chính. `adjust(list)` sửa năng lượng (tối đa −4) và tinh thần của 3 buổi tập đầu. `drillGain` xem trước nên đã tính giáo án.
- `decline(i, age)` thay công thức trong `ageUp`. Trả `null` để dùng `grow` như cũ, hoặc mức thay đổi mỗi năm.
- `g.sc` (0–100): `act()` buổi tập +1, `focusDrill` +1, `growth100.learn` +2 mỗi trận. `estimate()` cho `[lo, hi]` rộng `round(16×(1−sc/100))`, lệch theo tên và số áo, luôn chứa `round(g.pot)` và không quá 99. `potential()` và `curve()` hiện trong thẻ cầu thủ.
- `dev102.validate` kiểm tra `g.wk` và `g.sc`. Khóa lưu `FL102-*`, tệp xuất version 102.
- Hai bài `test_dev102_*`. `test_match78_extra_time_does_not_repeat` nay thử lại tối đa 12 lần, vì hiệp phụ đôi khi có bàn (lỗi ngẫu nhiên khoảng 1/30 có từ trước).

## V0.10.1


**V0.10.1** thêm đặc điểm riêng, cũng trong `growth100` (`js/16b-growth.js`).

- `traits` = `[tên, tên tiếng Anh, bộ đếm, mốc, mô tả, tác dụng]`. `g.tr = {c:[6 bộ đếm], h:[[id, ngày mở]]}`. Bộ đếm: 0 bàn, 1 kiến tạo, 2 tranh chấp thắng, 3 cứu thua, 4 bàn hoặc kiến tạo từ phút 80, 5 pha đặc biệt thành công.
- `learn()` gọi `unlock(a, r)`: `count(a)` đọc `track.goals` và `track.plays`, cộng vào `g.tr.c`, mở đặc điểm khi đạt mốc, ghi `r.tu`, `note()` và `opinion.publish('trait', ...)` (bài `trait` trong `press81.articles`, ngữ cảnh bình luận `good`).
- `options()` của engine gọi `growth100.bend(o, phút)` cho trận V0.9 khi còn trên sân. Trả `o.trait` (id hoặc -1). Một pha chỉ nhận một đặc điểm, ưu tiên Ảo thuật gia (pha đặc biệt), rồi Người hùng phút cuối (từ phút 80), rồi đặc điểm đúng loại pha.
- `play()` gọi `say(a, 'trait', {n})` khi pha có đặc điểm thành công (dòng `trait` trong `commentary92`). `controls()` hiện `growth100.hint(o)`.
- `growth100.validate` kiểm tra `g.tr` (đúng 6 bộ đếm, id hợp lệ, không trùng, ngày ≤ `day`) và `r.tu`. Khóa lưu `FL101-*`, tệp xuất version 101.
- Hai bài `test_traits101_*` kiểm tra bộ đếm, mở khóa, bài báo, báo cáo, thẻ cầu thủ, tác dụng lên tỉ lệ, BLV, phút 80 và JSON hỏng.

## V0.10.0


**V0.10.0** thêm kinh nghiệm từ trận đấu trong `growth100` (`js/16b-growth.js`, nạp sau engine).

- Pha trong `track.plays` có thêm `k` (0 dễ, 1 liều, 2 an toàn, 3 đặc biệt). `check()` nhận `k` không bắt buộc. Pha "Đã rời sân" không có `k` nên không cho XP.
- `growth100.learn(a, kind)` chạy ngay sau `assess` ở `closeGame` (kind 0), `closeCupGame` (1 cúp quốc gia, 2 Champions League) và `closeNT` (3). Hàm chỉ chạy một lần cho báo cáo của ngày hôm nay.
- XP mỗi pha: thành công `[4,8,2,10][k]`, hỏng `[1,3,0,4][k]`, nhân `scale(kind, derby)`. Mỗi loại nuôi 3 chỉ số con trong `feeds`, tăng `XP × 0,015 × hệ số tuổi`, giảm nửa từ 85 và giới hạn bởi `g.pot`.
- `g.xp = {t:[5 tổng XP], w, k}`. `w` (chân không thuận) nhận XP từ pha dứt điểm đặc biệt, `k` (kỹ thuật) nhận XP từ pha đặc biệt khác và rê bóng liều thành công (+3). Cần `30 × cấp` để lên sao. Đã bỏ việc tự tăng ở vòng 12 và 24 trong `settle`.
- Báo cáo có `xp` (5 số), `xm` (hệ số ×100) và `xl` (bit 1 chân không thuận, bit 2 kỹ thuật). `growth100.validate` kiểm tra `g.xp` và các trường này khi nhập JSON.
- Hai bài `test_growth100_*` kiểm tra XP khớp các pha, chỉ số được nuôi tăng, hệ số trận lớn, lên sao từ pha đặc biệt, giao diện và JSON hỏng.

## V0.9.2


**V0.9.2** thêm tường thuật và phân tích. Chữ bình luận nằm trong `commentary92` (`js/16a-commentary.js`, nạp trước engine).

- Track mới có `cl` (`'vi'` hoặc `'en'`: tiếng Anh khi `pro()` từ 1 đến 8 và không phải trận tuyển), `blv` (0–2), `cm` = các dòng `[phút, chữ]` (tối đa 80) và `sh` = các cú sút `[phút, đội, x, y, xG, 0 chệch | 1 trúng đích | 2 bàn]` (tối đa 60, sân 0–100, đội bạn tấn công sang phải). Đều không bắt buộc: track V0.9.1 thiếu chúng thì `say()` và bản đồ cú sút bỏ qua.
- `say(a, key, vars, team)` ghi một dòng, chọn câu bằng `seeded`. Các điểm gọi: khai cuộc trong `start`, cú sút, bàn thắng, VAR, phạt đền, thế trận vượt ±30, giờ nghỉ, hiệp hai, hết 90/120 phút trong `advance9` (khối `try/finally` để dòng cuối hiệp vẫn chạy khi phút đó `continue`), pha của bạn, thẻ, HLV rút người và xin rời sân.
- `shot()` trả về kết quả và ghi `sh`. Pha của bạn dùng tọa độ của tình huống, cú sút nền lấy vị trí ngẫu nhiên theo xG.
- `finish()` thêm vào báo cáo `pr` (điểm 22 cầu thủ từ `ratings()`), `sh`, `cm`, `cl`, `blv`. `star` lấy từ `pr` và điểm của bạn. `closeGame` không thay `star` bằng dữ liệu mô phỏng mùa giải khi báo cáo có `pr`.
- `matchEngine.moment()` trả `{vi, en}` cho trận của ngày hôm nay. `opinion.match` gắn nó vào `v.moment` và `publish` nối câu đúng ngôn ngữ vào cuối bài. `opinion.publish` được xuất ra để kiểm thử.
- Trực tiếp 2D: `capture()` trả thêm các dòng `cm` mới, `comment()` đọc chúng trước khi dùng câu mô tả thường (cũng theo ngôn ngữ của trận). `check92` kiểm tra các trường mới. Khóa lưu `FL92-*`, tệp xuất có `version: 92`.
- Ba bài `test_match92_*` kiểm tra ngôn ngữ và BLV, mỗi bàn thắng có lời bình nhắc đúng người ghi, điểm 22 cầu thủ, người xuất sắc nhất, bản đồ cú sút khớp số cú sút và số bàn, nhập JSON hỏng, câu khoảnh khắc trong bài báo tiếng Việt và tiếng Anh, BLV trong Trực tiếp 2D.

**V0.9.1** thêm chỉ đạo trong trận vào `js/16-match-engine.js`. Trận vẫn là `track.v = 9`. Các trường mới đều không bắt buộc, nên trận V0.9.0 đang đá dở vẫn chạy với giá trị mặc định.

- `s.role` (0 giữ vị trí, 1 dâng cao, 2 pressing), `s.rl` = các lần đổi `[phút, vai trò]` (tối đa 8), `s.rx` = sức tiêu hao thêm theo phần mười điểm (+1 hoặc +2 mỗi phút trên sân). `order(a,r)` đổi vai trò. `options()` cộng tỷ lệ theo vai trò. `advance9` cộng `rx`, đẩy thế trận +1 mỗi phút khi pressing, cộng 2 vào cơ hội của cả hai đội khi dâng cao. `play()` gọi `matchCardRoll(45)` khi pressing.
- `s.ht`: 1 động viên, 2 đòi hỏi thành công, 3 đòi hỏi thất bại, 4 im lặng hồi sức. Báo cáo ghi 0 nếu không ai nói. `talkDue(a)` đúng ở phút 45 khi chưa có `ht`. `controls()` tự dừng ở phút 45 nếu pha tiếp theo thuộc hiệp hai. Trực tiếp 2D dừng trong `next()` (trừ khi tự động). Kết quả "đòi hỏi" lấy từ `seeded(seed + 356455)` so với `voice()`, nên tải lại không đổi.
- `s.out = [phút, 0 tự xin | 1 HLV rút]` và `a.off = true`. `leave(a)` cần `canLeave` (đang trên sân, thể lực dưới 50, trước phút 90). HLV rút ở phút 70 trong `advance9` nếu đá chính, điểm dưới 5,4 hoặc thể lực dưới 20. `stamina()` dừng ở phút rời sân và trừ thêm `rx/10`, cộng 8 khi `ht = 4`.
- `matchIncidents` (`13-medical.js`) bỏ thẻ phút 90 khi `a.off`. `exertion(cost, early, scale)` nhân nguy cơ chấn thương với 0,6 khi tự xin ra, với 1,5 khi đá hết trận mà thể lực dưới 30.
- Giao diện: `orders(a, mode)` vẽ nút vai trò và nút xin rời sân. Màn hình Thi đấu gọi `matchEngine.setRole/askLeave/leaveNow/speak`. Trực tiếp 2D dùng `data-ord`/`data-leave` và gắn sự kiện trong `panel()`. Khi đã rời sân, `decision()` tự bỏ qua pha.
- `check91` kiểm tra các trường trên, vai trò khớp lần đổi cuối, `out` phải đi kèm `a.off`. Khóa lưu `FL91-*`, tệp xuất có `version: 91`.
- Sáu bài `test_match91_*` kiểm tra tỷ lệ và thể lực theo vai trò, giới hạn 8 lần đổi, rủi ro thẻ khi pressing, ba cách nói giờ nghỉ, xin rời sân và nguy cơ chấn thương, HLV rút người (không rút cầu thủ dự bị), nút chỉ đạo trong Trực tiếp 2D, nhập JSON hỏng và trận dở từ V0.9.0.

**V0.9.0** nâng lõi mô phỏng trận đấu trong `js/16-match-engine.js`. Trận mới có `track.v = 9`. Track không có `v` (trận dở từ bản cũ) vẫn đi đường V0.7.8, báo cáo cũ không có `v`.

- `start()` thêm `{v,seed,mo,mh,goals,ob,obn,yc,ex,used,cx,home,st0,dr,tn,sq}`. `sq` = [10 đồng đội, 11 đối thủ], mỗi người là `[tên, vị trí]`, lấy từ `playerInfo`, `rosterName` hoặc tên tạo bằng `invent()` theo quốc tịch.
- `advance()` chuyển sang `advance9` cho v9. Mỗi phút: `nudge` thế trận (nguội 10%, derby 6%, sân nhà ±0,8, đội bị dẫn từ phút 75 ±3), lưu `mh` mỗi 5 phút, kiểm soát bóng cộng `mo·0,22`, đóng góp không bóng ±5 vào `ob` (giới hạn ±80). Bàn thắng gọi `goalLine` với tên từ `scorer()`.
- `situation(a)` trả các thẻ ngữ cảnh: `chain`, `chasing`, `protecting`, `tired`, `ontop`, `pressed`, `early`, `derby`. `options()` dùng chúng để đổi câu dẫn và tỷ lệ, thêm `rates[3]` và `special` cho động tác ★ (`touchBall(3)`).
- Pha theo lịch dùng `s.deck[a.i - số pha chuỗi trước đó]`, nên ép `track.deck` trong kiểm thử vẫn đúng. Pha chuỗi chèn vào `a.times` ngay sau pha hiện tại, cùng phút, chỉ số lưu trong `s.cx` (tối đa 3). Lá bài của pha chuỗi chọn theo `seeded` nên tải lại vẫn ra cùng tình huống.
- `stamina(a)` tính lại từ `st0`, `dr`, phút đã đá và `ex`, không cộng dồn. `fatigue(a)` dùng nó cho v9.
- Thẻ trong trận được rút qua `matchCardRoll(35)` (`13-medical.js`), hàm này gọi `medicalRoll` nên `no_incidents()` tắt được. Kiểm thử cần điều khiển riêng thẻ phút 90 thì đặt `matchCardRoll=()=>false`. Khi có thẻ, gọi `recordCard(contest(), 0|1|2)`. Thẻ đỏ đặt `a.off` và `a.sentOff`. `controls()` tự bỏ qua các pha còn lại. `matchIncidents` (`13-medical.js`) bỏ thẻ phút 90 nếu trận v9 đã có thẻ, nếu không thì giảm một nửa xác suất.
- `grade()` cộng `ob/100`. `finish()` lưu `v, goals, mh, ob, obn, st, off` vào báo cáo. `pulse(a)` vẽ thanh thế trận và thể lực, dùng ở bảng điều khiển và `#mo90` trong Trực tiếp 2D.
- `validate` gọi `check9` cho trận đang đá và báo cáo v9: phạm vi `mo`, `seed`, `sq`, `cx` tăng dần, `goals` khớp đội, lịch `times` khớp pha chuỗi. Khóa lưu `FL90-*`, tệp xuất có `version: 90`.
- Năm bài `test_match90_*` kiểm tra tên đội hình và người ghi bàn, thế trận nguội dần và ảnh hưởng tỷ lệ, thể lực, ngữ cảnh đang thua/đang dẫn, đóng góp không bóng, động tác ★ và chuỗi pha khi tải lại, thẻ vàng thứ hai và bỏ qua pha khi bị đuổi, nhập JSON hỏng và trận dở từ V0.8.4.

**V0.8.4** nối dư luận, mạng xã hội và quan hệ vào lối chơi trong module `fx84` (`js/15a-consequences.js`).

- `fx84.image()` tính lại mỗi lần gọi từ `opinion.pulse()`, nhiệt các mạch chuyện, `M().rep` và `M().heat`, nên không lưu riêng. Các hệ số dùng `Math.trunc` để có vùng trung tính: hình ảnh trong khoảng ±19 không đổi lương, giá quảng cáo hay đàm phán.
- Điểm nối:
  - `contract()` nhân lương với `fx84.wage()`.
  - `getOffers()` trừ `fx84.pull()` vào chỉ số đội và gọi `fx84.agentOffer(out)` trước `addRequestedOffer`.
  - `chanceDeal()` cộng `fx84.deal()` (giới hạn 5–95).
  - `adFee` nhân `fx84.sponsor()`. `ads()` hiển thị `fx84.card()`.
  - `newInjury` rút ngắn `until` theo `fx84.recovery()`.
- `fx84.event(ev)` được gọi ở mọi chỗ gọi `inbox83.event`. Hàm này rút hợp đồng quảng cáo khi có scandal hoặc đá xoáy (xác suất `risk`), tạo lời mời chụp ảnh nhanh (`offer`) và đếm số lần đá xoáy (`clap`).
- `fx84.sync()` trong `render()` bỏ lời mời quá 5 ngày. Khi `g.day >= next`, hàm chạy `weekly()` một lần (HLV, gia đình, người đại diện rời đi), rồi đặt `next = g.day + 7`. Tua nhiều tuần một lúc cũng chỉ áp dụng một lần.
- `g.fx84` = `{day,next,log,offer,clap,coach}`. Khóa lưu `FL84-*`, tệp xuất có `version: 84`. `fx84.validate` kiểm tra từ V0.8.4 trở đi.
- Năm bài `test_fx84_*` kiểm tra đề nghị chuyển nhượng, lương, đàm phán, giá quảng cáo theo hình ảnh, scandal làm CLB lớn chùn tay, CLB do người đại diện giới thiệu, nhãn hàng rút hợp đồng, lời mời chụp ảnh và hạn 5 ngày, kiểm tra hằng tuần không lặp lại, người đại diện rời đi, hồi phục nhanh nhờ gia đình, nhập JSON hỏng và nhập bản V0.8.3.

**V0.8.3** thêm tin nhắn phản ứng theo sự kiện trong module `inbox83` (`js/07b-messages.js`). Chữ nằm trong `inbox83text` (`js/07a-messages-text.js`).

- Tin nhắn chỉ được gửi ở bước chốt sự kiện: `opinion.publish` gọi `inbox83.event(event,v)` ngay sau `feed82.event`. `feed82.afterPost` gọi `inbox83.event('viral')` khi bài lan truyền, `feed82.replied` gọi `inbox83.event('clapback')` khi đá xoáy, còn `newInjury` gọi `inbox83.event('injury')`.
- `inbox83text.senders[event]` liệt kê vai và xác suất: `parent`, `sib`, `partner`, `buddy`, `mentor`, `rival`, `former`, `agent`, `group`. Mỗi sự kiện có tối đa 4 người nhắn (`EVENT_CAP`), mỗi ngày tối đa 6 (`DAY_CAP`). Ai đã nhắn trong ngày (`p.in83`) thì không nhắn lại, trừ `trophy`. Câu có biến rỗng, ví dụ `{n}`, bị loại khi chọn.
- Xưng hô do `pron(p,who)` quyết định qua các biến `{ta}`, `{mi}`, `{toi}`, `{ban}`, `{a}`. Viết hoa chữ đầu biến, ví dụ `{Ta}`, để viết hoa giá trị. Ngôn ngữ của mỗi liên hệ được ghi một lần vào `p.lang83`: đồng đội lấy theo CLB lúc nhắn, đồng đội cũ lấy theo `opinion.state().formerLang`. Gia đình và người yêu luôn nhắn tiếng Việt.
- Người đại diện (vai `'Đại diện'`, trường `agent`) và nhóm chat đội (vai `'Nhóm'`, trường `club`) được tạo bằng `npc()` khi cần lần đầu. Hai vai này không nằm trong danh bạ `directory`. Nhóm chat không có hồ sơ và các nút nhắn thường. Mỗi dòng trong nhóm có dạng `Tên: nội dung`.
- `g.inbox83` = `{day,today,asks,got,answered}`. Mỗi `ask` là `{pid,who,cls,ctx,ev,lang,day}`, mỗi người tối đa 1, tổng tối đa 8. `sync()` trong `render()` chỉ đặt lại `today` khi sang ngày và bỏ `ask` quá 3 ngày.
- `chatWith` hiển thị `inbox83.quick(p)`. `inbox83.answer(id,k)` gửi câu trả lời, nhận câu đáp lại, rồi áp tác động `{b,t,j,p,c,a,h}`: gắn bó, tin tưởng, hạnh phúc, áp lực (`offPitch.shift`), tự tin, tin cậy đại diện (`g.offPitch.trust`) và thiện cảm CĐV nhà (`opinion.mood(0,…)`). Với nhóm chat, gắn bó và tin tưởng chia đôi rồi áp cho mọi đồng đội.
- Khóa lưu `FL83-*`, tệp xuất có `version: 83`. `inbox83.validate` kiểm tra tệp JSON từ V0.8.3 trở đi. Bản cũ tự tạo `g.inbox83` rỗng khi tải.
- Năm bài `test_msg83_*` kiểm tra người nhắn và ngôn ngữ khi chơi ở Anh, giới hạn theo sự kiện, theo ngày và theo người, V.League nhắn tiếng Việt với xưng hô đúng, trả lời nhanh và hạn 3 ngày, tin từ đồng đội cũ sau khi chuyển CLB, tin khi chấn thương, nhập JSON hỏng và nhập bản V0.8.2.

**V0.8.2** làm lại mạng xã hội trong module `feed82` (`js/04d-social.js`). Chữ nằm trong `feed82text` (`js/04c-social-text.js`).

- `g.social82` lưu tối đa 6 hashtag xu hướng, số bài lan truyền (`viral`) và lượt xem cao nhất (`best`). Mỗi xu hướng có `tag`, `lang`, `pos`, `event`, `heat`, `count` và 3 bài mẫu, tạo một lần lúc sự kiện được chốt. `sync()` trừ 8 điểm `heat` mỗi ngày.
- `opinion.publish` gọi `feed82.event` sau khi đăng báo. Hàm này tạo hashtag tiếng Việt, thêm hashtag tiếng Anh khi CLB ở giải 1–8, và có 60% khả năng trang chế ảnh đăng meme.
- `publish()` trong `04-media.js` gọi `feed82.afterPost` ngay sau `social()`. Hàm này rút số lượt lan truyền, tính lượt xem và chia sẻ, thay bình luận cũ bằng bình luận theo nhóm khán giả (`opinion.comments(…,'all',…,{bank,ctx,bias})`), thêm tối đa 2 tài khoản nổi bật, rồi chỉnh thái độ các nhóm theo chủ đề bài.
- `opinion.comments` nhận `lang` `'all'`: mỗi nhóm viết bằng `opinion.segLang(seg)`. Mỗi bình luận lưu `seg` và `lang`. Bình luận của tài khoản nổi bật có `verified`, `kind` và `acct` hoặc `mate`.
- `sendReply(id,i,k)` có thêm `k=2` (đá xoáy), chỉ dùng được với bình luận chê có `seg`. `feed82.replied` xử lý thái độ, độ thân với đồng đội, áp lực và khả năng lan truyền. Câu trả lời dùng ngôn ngữ của người bình luận.
- Bài cũ không có `views`, `shares`, `tags` vẫn hiển thị như trước.
- Khóa lưu `FL82-*`, tệp xuất có `version: 82`. `feed82.validate` kiểm tra tệp JSON từ V0.8.2 trở đi.
- Sáu bài `test_social82_*` kiểm tra lượt xem, lan truyền, ngôn ngữ bình luận theo nhóm, hashtag từ sự kiện và cách nguội dần, V.League chỉ có hashtag tiếng Việt, ẩn hashtag tiêu cực khi đăng bài, trả lời và đá xoáy, nhập JSON hỏng và nhập bản V0.8.1.

**V0.8.1** thêm mô hình dư luận trong module `opinion` (`js/04b-opinion.js`). Chữ nằm riêng trong `press81` (`js/04a-press-text.js`).

- `g.opinion` lưu 6 nhóm khán giả dạng `[quy mô, thái độ]` theo thứ tự cố định: CLB hiện tại, CLB cũ, đối thủ, tuyển Việt Nam, trung lập, quốc tế. Ngoài ra còn tối đa 6 mạch chuyện đang chạy, 8 mạch đã lắng, quan hệ với 6 tòa soạn và bài gần nhất của mỗi ngôn ngữ (`last`). Giữ nguyên thứ tự `press81.outlets` vì quan hệ được lưu theo chỉ số.
- Sự kiện chỉ thay đổi dư luận ở bước chốt: `mediaMatch` và `cupMedia` gọi `opinion.match`, `seasonMedia` gọi `opinion.season`, `controversy` gọi `opinion.scandal`, `rumor` gọi `opinion.rumor`, `answer` gọi `opinion.answered`. `opinion.sync()` trong `render()` chỉ làm nguội theo số ngày đã qua: thái độ giảm 3%/ngày (CLB cũ 5%/ngày), mạch chuyện giảm 4 điểm/ngày. `season` dùng `sync(false)` để còn đọc được ngôn ngữ và giải của CLB cũ.
- Mỗi sự kiện có tối đa một bài tiếng Việt và một bài tiếng Anh. Có bài tiếng Anh khi CLB ở giải 1–8, khi đá Champions League, khi đá cho tuyển, hoặc khi rời một CLB nước ngoài. Trận hay hoặc tệ đơn lẻ không lên báo nếu 14 ngày trước đã có bài cùng loại. Bài và bình luận được tạo một lần rồi lưu vào `M().news`, cùng các trường `outlet`, `lang`, `comments`.
- Bình luận chọn nhóm theo quy mô, khen hay chê theo thái độ và bối cảnh. Nhóm tuyển Việt Nam luôn viết tiếng Việt. Không lặp tên và câu trong cùng một bài.
- Khóa lưu đổi sang `FL81-*`, tệp xuất có `version: 81`. Bản FL80 và cũ hơn tự tạo `g.opinion` khi tải. `opinion.validate` kiểm tra tệp JSON từ V0.8.1 trở đi.
- Sáu bài `test_media81_*` kiểm tra ngôn ngữ báo và bình luận, V.League chỉ có báo tiếng Việt, mạch chuyện sau khi tải lại và khi nguội, CĐV cũ sau chuyển nhượng, quan hệ với tòa soạn, giao diện, nhập JSON hỏng và nhập bản V0.8.0.

**Tách mã nguồn (sau V0.8.0).** `index.html` cũ được chia thành `css/`, `fonts/` và `js/` mà không đổi logic. Ghép lại bằng `tools/build.py` cho ra đúng từng byte tệp V0.8.0 cũ, trừ một thay đổi: `new ResizeObserver(resize)` chuyển từ `01-core.js` sang `18-boot.js`, ngay sau `art()`. Khi tách tệp, trình duyệt có thể dàn trang giữa hai script, nên observer gọi `resize` lúc `#scene` còn trống. Xem [Cấu trúc tệp](#cấu-trúc-tệp).

**V0.8.0** thay giao diện tạo cầu thủ và màn hình sự nghiệp.

- `preview` cập nhật áo và thẻ từ `draft()` hoặc cầu thủ đang chơi. `ResizeObserver` gọi `resize` để căn khung SVG theo vùng hiển thị. CSS đổi từ hai cột sang một cột ở 800 px.
- `render` cập nhật thể trạng, lịch, tin và hai trang chức năng. Thứ tự trong `menu80()` khớp với biểu tượng và chỉ số của `launch(i)`. Tìm nhanh dùng trạng thái vô hiệu hóa của từng nút trên màn hình chính.
- `modal` và `wModal` dùng chung hộp thoại có thanh tiêu đề cố định khi cuộn. Giữ `#title80` để trình đọc màn hình nhận diện tiêu đề hộp thoại.
- Năm bài `test_ui80_*` kiểm tra tạo cầu thủ, tìm kiếm, đổi chủ đề, các kích thước màn hình, 24 mục và mở lại trận đang chơi từ ô lưu hoặc JSON V0.7.9.

**V0.7.9** thêm chế độ Trực tiếp 2D trong module `broadcast` ở cuối `index.html`.

- `kick(false,false,true)` tạo `L().live.live79` chứa tốc độ và tùy chọn tự động. `fixture()` mở lại trận theo `track.minute` và chỉ số pha `i`. Khi chờ luân lưu, ưu tiên màn hình sút cũ. Trận không có `live79` vẫn theo luồng trước.
- `broadcast.open` chạy đồng hồ qua `requestAnimationFrame`. Mỗi bước gọi `matchEngine.advance` cho một phút hoặc `touchBall` cho một quyết định. `capture` so sánh thống kê trước và sau để vẽ bóng, bàn thắng và bình luận. `director` chỉ vẽ SVG, không rút số ngẫu nhiên. Kiểm tra màn hình và trận còn hoạt động trước mỗi khung hình.
- Lưu sau mỗi phút, lựa chọn và lần đổi tốc độ hoặc chế độ. Khi hòa ở vòng loại trực tiếp, `closeCupGame` hoặc `closeNT` chuyển sang hiệp phụ. Tránh ghi kết quả cúp khi hiệp phụ còn chạy. `closeGame` chốt trận sau phút 120, giữ luật luân lưu hiện có.
- Sáu bài `test_live79_*` dùng đồng hồ khung hình điều khiển được để kiểm tra tạm dừng, tự động, cầu thủ dự bị, tải lại, hiệp phụ, luân lưu, giảm chuyển động và chuyển bản lưu FL78.

**V0.7.8** dùng module `matchEngine` trong tệp HTML độc lập. Xem hướng dẫn chơi ở [README](README.md).

- `kick` tạo `L().live.track` với bộ thẻ đã chọn, đồng hồ, thống kê hai đội và các pha cá nhân. Giữ thứ tự thẻ trong `cards` vì trận đang lưu dùng chỉ số. Trận cũ thiếu `track` dùng nhánh tương thích của `fixture`, `touchBall` và `finish`.
- `advance` chỉ chạy các phút chưa mô phỏng. `controls` lưu trước khi người chơi chọn. `choose` và `quick` dùng chung `play`. `shot` cộng cú sút, xG theo đơn vị 0,01 và tỷ số. Luân lưu lưu riêng trong `pk`, theo thứ tự đội người chơi trước trong báo cáo.
- `finish` chốt điểm và lưu tối đa 5 báo cáo trong `g.reports78`. Giải quốc gia chuyên nghiệp lấy cầu thủ xuất sắc từ `lineupStats` sau khi thêm vòng đấu. Các giải khác ước tính ứng viên theo vai trò. `validate` kiểm tra dữ liệu khi nhập tệp.
- Các bài `test_match78_*` kiểm tra giao diện, 4 vị trí, dự bị, mô phỏng, tải lại giữa trận, hiệp phụ, nhập tệp và chuyển tiếp từ FL77.

**V0.7.7** thêm mục Ngoài sân cỏ. Module `offPitch` nằm cuối script trong `index.html` để game vẫn có thể chạy bằng một tệp. `sync()` khởi tạo `g.offPitch` khi tải bản cũ, phục hồi tâm lý theo ngày và chọn chuyện mỗi 7 ngày. Giữ nguyên thứ tự `stories` khi thêm tình huống vì save ghi chỉ số. `decide()` ghi nhận lựa chọn, `bonus()` đi vào `odds()`, `result()` xử lý lần ra sân trong `friendMatch` và `closeNT`. Không gọi khi vắng mặt. Nhật ký riêng giữ 12 dòng. Độ tin cậy lưu theo chỉ số đại diện.

V0.7.6 bổ sung HLV, bảng chiến thuật, đề xuất trước trận và đánh giá sau trận CLB trong [index.html](index.html). Xem [README](README.md) để biết cách chơi.

## Cấu trúc tệp

Các tệp JS là script thường, không phải ES module. Chúng dùng chung một phạm vi toàn cục, nên giao diện vẫn gọi được hàm qua `onclick` và mọi tệp thấy hàm, `const`, `let` của nhau khi game đã chạy.

| Tệp | Nội dung chính |
|---|---|
| `01-core.js` | `$`, `g`, âm thanh, `art`, `resize`, tạo cầu thủ, `modal`, lịch tuần U17, `fixture`, `kick`, `touchBall`, `closeGame` |
| `02-career.js` | Dữ liệu giải và đội, `sign`, lưu và tải (`save`, `load`, `slots`), phát triển, hợp đồng, ngân hàng, thị trường, `nextYear`, `retire`, tập luyện |
| `03-home.js` | `render`, `menu80`, `search80`, `launch`, khóa màn hình, hướng dẫn |
| `04-media.js` | Mạng xã hội, báo chí, phỏng vấn, quảng cáo (`M()`) |
| `04a-press-text.js` | `press81`: tòa soạn, mẫu bài báo, bình luận tiếng Việt và tiếng Anh |
| `04b-opinion.js` | Module `opinion`: nhóm khán giả, mạch chuyện, quan hệ báo chí, màn hình Dư luận |
| `04c-social-text.js` | `feed82text`: tài khoản nổi bật, hashtag, meme, bình luận theo chủ đề bài, câu trả lời |
| `04e-wire.js` | Bản tin nóng toàn cầu (V0.15.0) |
| `04f-press.js` | Nhận định, chấm điểm đa tờ báo, chuyên mục, phân trang tin (V0.15.1) |
| `04g-buzz.js` | Tài khoản thế giới, hashtag thế giới, thread trận, meme, tin nhắn từ cầu thủ khác (V0.15.2) |
| `04h-goals.js` | Mạng xã hội bàn tán từng pha: kiểu bàn, điểm đẹp, clip highlight, bình chọn vòng (V0.17.1) |
| `04i-profile.js` | Trang cá nhân mạng xã hội và báo chí kéo người theo dõi (V0.18.0) |
| `04j-celebrate.js` | Ăn mừng bàn thắng: lựa chọn, bối cảnh, thương hiệu, ảnh sau trận (V0.18.1) |
| `04k-brands.js` | Nhãn hàng đại sứ dài hạn, đàm phán, điều khoản đạo đức, giày signature (V0.18.2) |
| `04l-charity.js` | Quỹ từ thiện: dự án, cam kết theo pha đóng góp, gala, lời kêu gọi cứu trợ (V0.18.3) |
| `04m-comments.js` | Bình luận mạng xã hội theo chủ đề, tránh lặp lại (V0.18.4) |
| `04n-war.js` | Cuộc chiến chuyển nhượng trên mạng xã hội (V0.19.7) |
| `04o-voices-text.js` | `voice200text`: tòa soạn chuyên mục, tài khoản mới, mẫu bài, câu mở bài, câu số liệu, câu bổ sung cho các kho (V0.20.0) |
| `04p-voices.js` | Module `voice200`: nối kho câu, chọn mẫu không lặp, số liệu ngữ cảnh, bài và bình luận của tài khoản mới (V0.20.0) |
| `04q-heat-text.js` | Chữ cho `heat201`: tin nhanh, phân tích, bài CĐV, meme, tin đồn ba giai đoạn, khẩu chiến, bài báo sáng sau phỏng vấn (V0.20.1) |
| `04r-heat.js` | Module `heat201`: sóng tin theo ngày, tin đồn và độ tin cậy tòa soạn, khẩu chiến dưới bài kết quả, câu đá xoáy (V0.20.1) |
| `04s-storm-text.js` | Chữ cho `storm202`: tin và hashtag khủng hoảng theo cấp, kết cục, bài khịa của kình địch, bảng xu hướng tuần (V0.20.2) |
| `04t-storm.js` | Module `storm202`: khủng hoảng truyền thông, kình địch khịa công khai, bảng xu hướng tuần (V0.20.2) |
| `04v-debut-text.js`, `04w-debut.js` | Kho phỏng vấn và lễ ra mắt V0.20.12 |
| `04x-post-text.js`, `04y-personal.js` | Mẫu nội dung, gắn thẻ, ảnh và bình luận V0.20.14 |
| `04u-signings.js` | 180 mẫu bài và bình luận chuyển nhượng. `g.media.signingLines` lưu vị trí gần nhất của từng nhóm để luân phiên qua các mùa. |
| `04d-social.js` | Module `feed82`: lượt xem, lan truyền, xu hướng, tài khoản nổi bật, trả lời bình luận |
| `05-career-file.js` | `exportCareer`, `importCareer`, `restoreCareer` |
| `06-life.js` | Tài chính, mua sắm, tài sản, chứng khoán, giải trí (`life()`) |
| `06a-daily-text.js` | Chữ cho `daily205`: món ăn theo giải, ngôn ngữ, người gửi và 17 mẫu tin hộp thư đội bóng (V0.20.5) |
| `06b-daily.js` | Module `daily205`: sinh hoạt chuyên nghiệp, ngoại ngữ, hộp thư theo ngữ cảnh (V0.20.5) |
| `07-people.js` | Quan hệ, gia đình, tin nhắn, `decide`, `relocate` (`R()`) |
| `07a-messages-text.js` | `inbox83text`: người nhắn theo sự kiện, câu nhắn tiếng Việt và tiếng Anh, câu trả lời nhanh |
| `07b-messages.js` | Module `inbox83`: tin nhắn theo sự kiện, nhóm chat đội, người đại diện, trả lời nhanh |
| `07c-npc-text.js` | Chữ cho `npc206`: 12 mạch hội thoại đời thường, ngày Tết 2028–2050 (V0.20.6), 3 mạch tài chính CLB (V0.20.7) |
| `07d-npc.js` | Module `npc206`: tin nhắn NPC theo lịch và hoàn cảnh, nhiều lượt, NPC nhớ câu trả lời (V0.20.6) |
| `07e-family-text.js` | Chữ cho `family208`: 15 mạch cột mốc gia đình, tên vợ/chồng của anh chị em (V0.20.8) |
| `07g-room-text.js`, `07h-room.js` | Phòng thay đồ và tin nhắn đồng đội bằng tiếng Việt, tiếng Anh |
| `07f-family.js` | Module `family208`: cột mốc bố mẹ, anh chị em, con, kỷ niệm cưới, tiền gửi hằng tháng (V0.20.8) |
| `08-world.js` | `registerLeague`, `ensureWorld`, mô phỏng giải, tra cứu cầu thủ (`W()`) |
| `08a-stats.js` | Bảng thống kê mùa: giải và toàn cầu (V0.16.1) |
| `08b-prestige.js` | Danh tiếng CLB, bảng xếp hạng và tin tức (V0.19.6) |
| `09-cups.js` | Cúp quốc gia và Champions League |
| `10-national-team.js` | Đội tuyển Việt Nam và World Cup |
| `10a-nt-squad.js` | HLV tuyển, cạnh tranh vị trí, băng đội trưởng, cột mốc (V0.13.1) |
| `10b-nt-impact.js` | Hệ quả đội tuyển: xếp hạng, giá trị, dư luận, chấn thương sau tập trung, CLB không nhả người (V0.13.3) |
| `11-transfers.js` | Chuyển nhượng toàn cầu và học viện |
| `11a-negotiation.js` | Bàn đàm phán hợp đồng `deal110` (đề nghị ngược, kiên nhẫn, phí lót tay, điều khoản giải phóng) |
| `11b-stars.js` | Xếp hạng cầu thủ thế giới và lời mời giữa mùa `star111` |
| `11c-winter.js` | Kỳ chuyển nhượng mùa đông `winter112` (chuyển giữa mùa, suất đóng băng, cup-tied) |
| `11e-youth.js` | Ký chuyên nghiệp từ 16 tuổi, học viện nước ngoài, luật dưới 18 tuổi (V0.14.1) |
| `11f-fit.js` | Độ hợp lối chơi trong lời mời chuyển nhượng (V0.19.2) |
| `11g-worth.js` | Giá trị theo tài năng trẻ, thành tích và danh tiếng (V0.19.5) |
| `11h-finance-data.js` | Tham số tài chính CLB: thị trường 9 giải, ghi đè CLB lớn, thưởng Champions League (V0.20.4), trả góp và đổi chủ `plan207` (V0.20.7) |
| `11i-finance.js` | Module `finance204`: doanh thu, vốn, ba giới hạn chi, dòng tiền hai phía, màn hình ngân sách (V0.20.4), trả góp, nợ, đổi chủ (V0.20.7) |
| `11d-loan.js` | Cho mượn `loan113` (điều khoản, cam kết đá chính, gọi về, mua đứt) |
| `12-honours.js` | Quả bóng vàng, Chiếc giày vàng, di sản |
| `12a-rivalry.js` | Kình địch xuyên mùa: so kè, đại chiến, cuộc đua mùa (V0.16.0) |
| `12b-gala.js` | Lễ trao giải cuối mùa: đề cử, phát biểu, đội hình tiêu biểu (V0.17.0) |
| `12d-loyalty-text.js`, `12e-loyalty.js` | Fan, lòng trung thành và danh hiệu huyền thoại CLB (V0.20.15) |
| `12c-career-history.js` | Lịch sử theo mùa, CLB và thương vụ (V0.19.8) |
| `13-medical.js` | Chấn thương, thẻ phạt, vắng mặt |
| `13a-hurt-text.js` | Chữ cho `hurt203`: bài cập nhật chấn thương và kho bình luận fan theo nhóm, Việt và Anh (V0.20.3) |
| `13b-hurt.js` | Module `hurt203`: mức tiếc nuối theo vai trò và phong độ, chọn giọng fan, đăng một bài cho mỗi chấn thương (V0.20.3) |
| `14-coaching.js` | HLV, sơ đồ và chiến thuật |
| `14a-setpiece.js` | Vai trò đá phạt đền, đá phạt trực tiếp, phạt góc (V0.18.7) |
| `14b-identity.js` | Bản sắc tấn công của từng đội, độ hợp lối chơi (V0.19.0) |
| `14c-coach.js` | Thay HLV (hè, giữa mùa), HLV mới đổi bản sắc (V0.19.3) |
| `15-off-pitch.js` | Module `offPitch` |
| `15a-consequences.js` | Module `fx84`: hình ảnh công chúng và tác động lên chuyển nhượng, lương, tài trợ, HLV, người đại diện, gia đình |
| `16a-commentary.js` | Chữ bình luận `commentary92` (BLV tiếng Việt và tiếng Anh) |
| `16-match-engine.js` | Module `matchEngine` |
| `16b-growth.js` | Kinh nghiệm và đặc điểm riêng `growth100` (XP theo loại pha, nuôi chỉ số, lên sao, mở đặc điểm theo cột mốc) |
| `16c-development.js` | Giáo án tuần, đường cong tuổi và tiềm năng qua lời HLV `dev102` |
| `16d-facets.js` | Chỉ số con quyết định từng lựa chọn trong trận, Thể lực và tốc độ tụt thể lực (V0.18.8) |
| `16e-fire.js` | Sút cháy lưới: chắc chắn ghi bàn, 1 lần mỗi 3 trận (V0.19.4) |
| `17-broadcast.js` | Module `broadcast` (Trực tiếp 2D) |
| `17b-replay.js` | Phát lại cú sút, bản đồ, dải phút, thanh tua và highlight (V0.21.2) |
| `17c-motion.js` | Chạy chỗ, áp sát, theo người, bọc lót và thủ môn đổ người (V0.21.3) |
| `17d-camera.js` | Góc nhìn, khung hình và mức thu phóng sân 2D (V0.21.4) |
| `17e-stadium.js` | Khán đài, sân nhà và sân khách, thời tiết thi đấu (V0.21.5) |
| `17f-crowd.js` | Âm thanh sân vận động, phản ứng khán giả và âm lượng (V0.21.6) |
| `17a-pitch.js` | Đội hình và đường bóng trên sân 2D theo bản sắc tấn công (V0.19.1) |
| `18-boot.js` | Lệnh khởi động. Luôn nạp sau cùng |

Quy tắc khi sửa:

- Thứ tự `<script>` trong `index.html` là thứ tự chạy. Mã chạy ngay khi nạp tệp (khai báo `const` có gọi hàm, `registerLeague(...)`, IIFE như `matchEngine`) chỉ được dùng thứ đã có trong cùng tệp hoặc tệp trước. Hàm chỉ gọi khi người chơi thao tác thì dùng được mọi tệp.
- Tên ở cấp cao nhất phải duy nhất trên mọi tệp. Khai báo `const` hoặc `let` trùng tên ở hai tệp sẽ gây lỗi khi nạp tệp sau.
- Khi thêm tệp, đặt số theo vị trí, thêm `<script src>` vào `index.html` trước `18-boot.js`. `tools/build.py` đọc danh sách từ `index.html` nên không cần sửa.
- CSS nạp theo thứ tự `<link>`. Quy tắc ở tệp sau ghi đè tệp trước khi cùng độ ưu tiên.
- `test_split_sources_load_in_order` kiểm tra bản tách. `test_bundle_is_standalone` build vào thư mục tạm và xác nhận bản một tệp không tải thêm tài nguyên nào.

## Bắt đầu phiên làm việc mới

1. Đọc [README](README.md), kiểm tra `git status` và `git log -1 --oneline` để biết mình đang sửa phiên bản nào.
2. Chạy game và bộ kiểm thử theo README. Kiểm tra giao diện điện thoại ở chiều rộng 390 px, đặc biệt là các nút trong hộp thoại và lịch đấu.
3. Tìm tệp theo bảng [Cấu trúc tệp](#cấu-trúc-tệp), hoặc tìm tên hàm ở bảng dưới bằng `grep -n "function render" js/*.js`. Các tệp trong `js/` và `css/` là nguồn để sửa. Không sửa `dist/footlife.html`. Các script từng ghép phiên bản trong quá trình thử nghiệm không cần cho việc chạy hay phát triển tiếp.
4. Trước khi đổi định dạng dữ liệu, xuất một sự nghiệp thử từ bản cũ. Dùng dữ liệu giả lập khi viết kiểm thử. Không đưa bản lưu cá nhân vào Git.

## Bản đồ mã nguồn

| Phần | Tìm trong `js/` | Điều cần biết |
|---|---|---|
| Khởi động | `art`, `load`, `create`, `sign`, `join` | Lệnh khởi động ở cuối script. Có hai lối vào, thử việc U17 và ký chuyên nghiệp. |
| Giao diện | `render`, `menu80`, `search80`, `setPage7`, `launch`, `modal`, `wModal` | HTML tạo bằng chuỗi và các thuộc tính `onclick`. Nếu tách module, cần giữ các hàm được gọi từ giao diện trong phạm vi truy cập được hoặc đổi cách gắn sự kiện. |
| Thời gian | `morning`, `matchDay`, `leagueDay`, `rest`, `fast` | Ngày tính từ `g.day`. Mốc mùa là `L().opening`. Một mùa dùng 364 ngày. |
| Trận đấu | `fixture`, `kick`, `touchBall`, `matchEngine.quick`, `closeGame` | Trận đang chơi nằm trong `L().live`. Khi kết thúc, `closeGame` chọn trận tuyển, cúp hoặc giải VĐQG. |
| Sự nghiệp | `profile`, `grow`, `market`, `getOffers`, `decide`, `nextYear`, `retire` | Chuyển CLB vào cuối mùa. Chuyển nơi ở có thể ảnh hưởng gia đình. Giải nghệ ở tuổi 40. |
| Truyền thông | `initMedia`, `mediaMatch`, `cupMedia`, `matchFacts`, `reaction`, `opinion.match`, `opinion.open` | Câu trả lời sau trận dùng thành tích thật. Kiểm tra riêng trường hợp lập hat-trick và trường hợp cá nhân chơi hay khi đội thua. |
| Đời sống | `startLife`, `monthly`, `salary`, `setupPeople`, `tickPeople` | `g.life` lưu tài sản và sổ thu chi. `g.people` lưu quan hệ, tin nhắn, gia đình và nhật ký. |
| Thế giới | `ensureWorld`, `playerInfo`, `seasonData`, `runWeek`, `archiveWorld` | `g.world` lưu hạt giống, danh sách theo dõi, lịch sử và thứ tự xét suất. `universe` là bộ nhớ tạm dựng lại khi đổi sự nghiệp hoặc mùa. |
| HLV | `manager`, `instruction`, `selection`, `eleven`, `coachRoom`, `adjustPlan`, `assess`, `validateCoaching` | `g.coaching` lưu mốc áp dụng, đề xuất và 8 đánh giá gần nhất. `L().live.plan` giữ quyết định trong trận. |
| Y tế | `ensureMedical`, `medicalHub`, `exertion`, `recover75`, `recordCard`, `matchIncidents`, `missedFixture`, `validateMedical` | `g.medical` lưu bệnh án, tải vận động, án phạt và lịch sử vắng mặt. |
| Giải cá nhân | `seasonHonours`, `rankHonours`, `syncHonours`, `awardsHub`, `legacyPanel`, `validateHonours` | `g.honours` lưu top 10 mỗi giải và thành tích cá nhân khi kết mùa chuyên nghiệp. |
| Chuyển nhượng | `ensureTransfers`, `planTransfers`, `closeWindow`, `marketHub`, `transferRequest`, `validateTransfers` | `W().transfers` lưu đội hình, số dư và các kỳ hè. Chỉ chốt khi sang mùa. |
| Cúp | `cupNew`, `euroDraw`, `cupAdvance`, `syncCups`, `closeCupGame`, `cupArchive` | `g.cups.all[0]` là Champions League. Các chỉ số 1–9 ứng với cúp của từng giải quốc gia. `g.cups.log` lưu các trận của người chơi. |
| Tuyển | `syncNT`, `ntPending`, `nextNT`, `closeNT`, `ntHub`, `validateNT` | `g.nt.seasons` lưu các mùa theo `opening`. Chỉ đếm lần ra sân khi trận có `rating`. |
| Lưu và chuyển dữ liệu | `saved`, `save`, `load`, `exportCareer`, `importCareer`, `restoreCareer`, `validateCups` | Có hai đường tải dữ liệu, từ trình duyệt hoặc từ JSON. Cần kiểm tra cả hai khi nâng phiên bản. |

### Trình tự cập nhật

`g` là trạng thái của sự nghiệp đang mở. `L()`, `W()`, `M()` và `R()` lần lượt truy cập `g.league`, `g.world`, `g.media` và `g.people`.

`render()` có tác dụng phụ. Hàm cấu hình giải, khởi tạo dữ liệu còn thiếu, đồng bộ các giải và cúp, cập nhật tài chính và quan hệ, rồi gọi `save()` trước khi vẽ màn hình. Một lần đóng mở hộp thoại, tải lại trang hoặc gọi lại `render()` phải giữ nguyên kết quả đã chốt. Đặt trả thưởng, tăng cúp và tạo tin sau trận ở bước chốt sự kiện.

## Quy tắc cần giữ khi sửa lịch và thống kê

- `pro()` trả về mã giải. Giá trị 0 dành cho U17. Mã 1–9 theo thứ tự Anh, Tây Ban Nha, Ý, Đức, Pháp, Bồ Đào Nha, Hà Lan, Ả Rập Xê Út và Việt Nam. CLB được đánh số từ 0 trong từng giải. Giữ nguyên thứ tự các mảng danh mục để bản lưu cũ vẫn trỏ tới đúng đội.
- Khóa CLB trong cúp bằng `mã giải × 100 + chỉ số CLB`. Mã ô đội hình bằng `khóa CLB × 100 + vị trí trong danh sách`. ID cầu thủ gốc là mã ô ban đầu. ID tân binh là `yearNo() khi ra mắt × 100000 + mã ô tại học viện`. Người chơi có ID 0. Tra đội hiện tại bằng `findPlayer(id)`.
- `round()` chỉ đếm `L().rounds`. Giải chuyên nghiệp có 26, 34 hoặc 38 vòng. `fast(n)` đếm vòng quốc gia và tự xử lý cúp và trận tuyển xen giữa. `cupSkip()` dừng trước trận cúp để người chơi tự quyết định. `matches71()` ghép lịch sử CLB và cúp theo ngày để tính phong độ.
- Trong `L().live`, `us` luôn là đội người chơi. Trong dữ liệu cúp, `x` thuộc đội `a`, `y` thuộc đội `b`. Lượt về có `first` theo thứ tự đội của lượt về. Luân lưu ở `pk` không cộng vào bàn cá nhân. `duel` giữ tình huống sút hoặc bắt đầu tiên để tải lại giữa chừng.
- Hợp đồng trả lương sau từng vòng quốc gia và thanh toán phần còn lại của 52 tuần khi kết mùa. Trận cúp có thưởng riêng. Khi thêm giải mới, kiểm tra tránh trả lương tuần lần nữa.
- `archive()` gọi `archiveWorld()` trước `cupArchive()`. Lịch sử giải được tạo trước khi ghi thêm các nhà vô địch cúp và danh hiệu cá nhân. `W().qualified` giữ thứ tự CLB để lấy suất mùa sau.
- Champions League dùng 36 suất từ 7 giải châu Âu, theo `quotas` là 6/6/6/5/5/4/4. Mùa đầu dùng thứ tự hạt giống có sẵn. Mỗi đội đá 8 đối thủ khác nhau, 4 sân nhà và 4 sân khách. Top 8 vào vòng 1/8, hạng 9–24 đá play-off. Tổng cộng 189 trận. Cúp quốc gia có số trận bằng số CLB trừ 1.

## Bản lưu và tương thích

| Thành phần | V0.20.3 |
|---|---|
| Khóa trình duyệt | `FL210-0` đến `FL210-4`, ô đang chọn là `FL210-current`. Chủ đề dùng `fl-wall`. |
| Đọc bản cũ | `saved(i)` ưu tiên FL210, sau đó FL209, FL208, FL207, FL206, FL205, FL204, FL203, FL202, FL201, FL200, FL198, FL197, FL196, FL195, FL194, FL193, FL192, FL191, FL190, FL189, FL188, FL187, FL186, FL185, FL184, FL183, FL182, FL181, FL180, FL171, FL170, FL162, FL160, FL152, FL151, FL150, FL141, FL133, FL132, FL131, FL130, FL113, FL112, FL111, FL110, FL102, FL101, FL100, FL92, FL91, FL90, FL84, FL83, FL82, FL81, FL80, FL79, FL78, FL77, FL76, FL75, FL74, FL73, FL72, FL71, FL70, FL60, FL50, FL40, FL30 và khóa đời đầu. |
| Tệp xuất | `{"game":"Football Life","version":210,"data":{...}}`. Trình nhập nhận các phiên bản số 5, 6, 7, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 90, 91, 92, 100, 101, 102, 110, 111, 112, 113, 130, 131, 132, 133, 141, 150, 151, 152, 160, 162, 170, 171, 180, 181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 192, 193, 194, 195, 196, 197, 198, 200, 201, 202, 203, 204, 205, 206, 207, 208, 209, 210, tối đa 2.000.000 byte. |
| Nâng cấp giữa mùa | `syncCups()` tạo dữ liệu cúp khi thiếu và mô phỏng các lượt đã qua. Các trận đó không tính vào thành tích cá nhân. |
| Dữ liệu ngoài Git | Các ô lưu thuộc trình duyệt và địa chỉ chơi. Đổi địa chỉ cần xuất rồi nhập JSON. Không có đồng bộ đám mây. |

Khi đổi phiên bản, kiểm tra đồng thời tiêu đề, hướng dẫn, `storeKey`, `saved`, khóa ô hiện tại ở cuối script, nhánh khôi phục nếu nhập lỗi, mã phiên bản JSON, bộ kiểm tra dữ liệu và thông báo lỗi. Nên khởi tạo trường mới có điều kiện để bản cũ vẫn giữ trận đang đá, gia đình, tài sản và lịch sử. Tránh thay hàng loạt chuỗi phiên bản làm mất đường đọc dữ liệu cũ.

## Xác minh trước khi phát hành

Chạy `python -m pytest -q`. `pytest.ini` bật `-n auto` (pytest-xdist): mỗi worker mở một Chromium riêng, mỗi bài kiểm thử dùng một ngữ cảnh trình duyệt mới, nên các bài độc lập và chạy song song được. Cả bộ mất khoảng 35 giây trên 4 nhân. Mỗi bài tốn khoảng 0,2 giây để khởi động game, chủ yếu là thời gian trình duyệt dựng trang, không phải đọc tệp. Bài mới không được dựa vào thứ tự chạy hay trạng thái để lại từ bài khác. Thêm `-n 0` khi chỉ chạy vài bài với `-k`.

[tests/test_game.py](tests/test_game.py) dùng Chromium trong ngữ cảnh riêng. 85 kiểm thử bao gồm thao tác trên giao diện điện thoại, tải lại giữa trận cúp, mô phỏng cấu trúc ô FL70 thiếu cúp, tải lại giữa loạt luân lưu, vòng xuất/nhập JSON và kết mùa ở 9 giải. Phần tuyển kiểm tra FL71, vắng mặt, tải giữa trận, lịch CLB, nhập JSON sai đối thủ, luân lưu và chuyển mùa sau World Cup. Các kiểm thử chuyển nhượng bao gồm lên chuyên nghiệp từ U17 qua 4 kỳ hè, ngân sách, đội hình, liên hệ, danh sách theo dõi, giải nghệ, yêu cầu hợp đồng, FL72 và JSON chứa ID trùng. Phần giải thưởng kiểm tra nâng cấp FL73, bảng tạm, điều kiện số trận, hòa điểm, cú đúp, chuyển CLB, giải nghệ, thời điểm chốt sau World Cup và từ chối tệp sai điểm. Phần y tế kiểm tra FL74, hồi phục, tái phát, tiền lương, thẻ và án phạt từng giải, thống kê khi vắng, nghỉ chung kết World Cup và JSON sai ngày. Phần HLV kiểm tra FL75, sơ đồ và thống kê, đổi chiến thuật khi tải lại, tổng tỷ số, đề xuất, án phạt và từ chối sơ đồ sai. Một số kịch bản cần ra sân đúng vòng dùng `no_incidents()` để loại yếu tố ngẫu nhiên. Kịch bản FL70 dùng dữ liệu tổng hợp, kịch bản luân lưu chủ động tạo tỷ số hòa. Chúng không dùng dữ liệu người chơi.

Các bước kiểm tra tay nên bổ sung khi thay đổi luồng liên quan:

- [ ] Đi từ thử việc U17 lên chuyên nghiệp, chuyển giải, kiểm tra lương, gia đình và hợp đồng.
- [ ] So sánh kết quả thi đấu thủ công với tua nhanh ở cả tiền đạo và thủ môn. Kiểm tra lượt về, luân lưu, suất miễn vòng đầu và bảng điểm sau khi tải lại.
- [ ] Mở **Cúp → Danh hiệu**, chuyển mùa và xác nhận mỗi chức vô địch chỉ được ghi một lần.
- [ ] Kiểm tra JSON hỏng hoặc quá lớn, chọn ô đích đã có sự nghiệp và hủy thao tác. Giữ nguyên dữ liệu cũ.
- [ ] Kiểm tra các hộp thoại trên màn hình hẹp và thử lại trên trình duyệt máy tính. Bộ tự động hiện tập trung vào Chromium.

## HLV và chiến thuật V0.7.6

- AI theo luật, chạy ngoại tuyến. `manager` dùng hạt giống thế giới và mã CLB. `duel` chọn lối chơi hai bên và tra bảng `matchup`. `cupDuel` đọc `m.first` theo đúng thứ tự chủ, khách của lượt về. Trận trung lập không cộng lợi thế sân nhà.
- Không đổi thứ tự 24 ô đăng ký. `eleven` chọn theo OVR từng vị trí. `starterSlot` thay người cuối cùng cùng vị trí nếu người chơi đá chính. `shape` trong vòng quốc nội và `m.player` ở cúp lưu sơ đồ xuất phát để `lineupStats` tái hiện đúng người ra sân. Bộ nhớ đệm trong `universe` đổi theo sự nghiệp và mùa.
- `kick` chốt kế hoạch sau khi kiểm tra y tế. `adjustPlan` xét tỷ số một lần từ phút 60. `tacticalCost` cộng 5 điểm cho người đá chính pressing đầu trận và 3 điểm nếu pressing cuối trận. `assess` cộng vào `a.trust` khi có kết quả cuối cùng, sau cả luân lưu. Trận vắng và trận cũ đang đá dở không sinh đánh giá.
- Với ô cũ giữa mùa, `since` trì hoãn đổi cách mô phỏng các CLB khác đến mùa sau để giữ chuỗi số ngẫu nhiên của các vòng cũ. Không thêm kế hoạch vào trận đang dở. Kiểm tra cả ô FL75 và tệp JSON cũ khi đổi cách dựng lại thống kê.

## Chấn thương và án phạt V0.7.5

- `ensureMedical()` khởi tạo khi có hợp đồng chuyên nghiệp. `injuries` lưu ngày bắt đầu và ngày hồi phục `until` theo `g.day`. Đến đúng ngày đó cầu thủ được tập và thi đấu. Tải vận động tính từ `load` và `last`, tự giảm khi tua ngày hoặc qua mùa. `drillGain()` gọi `train()` để xem trước nên chỉ áp dụng rủi ro tại hành động tập thật.
- `rules` dùng L1–L9 cho giải quốc gia, C0 cho Champions League, C1–C9 cho cúp nội địa và N cho tuyển. Đổi mùa đặt lại `yellow`, giữ `ban`. Mỗi trận vắng chỉ trừ một lần án đúng giải kể cả khi chấn thương cùng lúc. Không được gọi lên tuyển không tính là trận vắng và không xóa án.
- `fixture()` hiển thị lựa chọn khi vắng. `kick()` kiểm tra lại trước khi đá, kể cả tua tự động. `matchIncidents()` xét thẻ và chấn thương ở phút 90, đánh dấu `L().live.checked` để không lặp khi tải lại luân lưu. Khi `off` là true, máy xử lý loạt sút thay cầu thủ rời sân.
- `missedFixture()` ghi vòng quốc gia với `missed`, `rating:null`, trả lương và thưởng vô địch theo hợp đồng. `lineupStats()` và `matches71()` loại trận vắng khỏi số lần ra sân, điểm và phong độ. Với cúp, gọi `cupComplete()` và không gắn `m.player` hay thêm vào `g.cups.log`. Với tuyển, `ntSim()` ghi kết quả và `syncNT()` cập nhật nhánh đấu. Nếu từng thi đấu ở giải rồi nghỉ chung kết, vẫn ghi nhận danh hiệu tập thể khi thắng qua `absentTitles` hoặc `m.title`.
- Ô 11 mở Y tế khi thi đấu chuyên nghiệp và Chủ đề ở U17. Có thể đổi chủ đề từ màn hình khóa. Hệ thống áp dụng cho người chơi, chưa mô phỏng bệnh án từng cầu thủ AI.

## Giải thưởng và di sản V0.7.4

- `seasonHonours()` sao chép chỉ số từ `seasonData` của 9 giải, sau đó cộng `cupStats` của 10 cúp theo ID. Thống kê VĐQG nằm riêng trong `leagueApps`, `leagueGoals` và `leagueAssists`. Hai giải cá nhân chỉ xét CLB vì chưa có thống kê quốc tế cho toàn bộ AI. Hồ sơ di sản lấy số trận tuyển trực tiếp từ `g.nt.seasons`.
- `rankHonours` xếp người đủ điều kiện Quả bóng vàng trong từng nhóm vị trí. Tiền đạo tính 2 × bàn + kiến tạo, tiền vệ tính 2 × kiến tạo + bàn, hai nhóm còn lại tính sạch lưới. Điểm vị trí bằng 25 × số người có thành tích thấp hơn chia cho số đối thủ cùng nhóm. Điểm vô địch khi đã ra sân là 2 cho VĐQG, 1 cho cúp quốc gia và 3 cho Champions League. `ballScore` làm tròn tổng đến hai chữ số thập phân. Hòa điểm xét điểm trận trung bình rồi số trận CLB cao hơn.
- `bootWeights` lưu hệ số theo mã giải. Chiếc giày vàng chỉ xếp người đã ghi bàn ở VĐQG. Hòa điểm xét số kiến tạo cao hơn rồi số trận ít hơn tại VĐQG. Cả hai giải dùng ID tăng dần khi vẫn bằng nhau.
- `render()` gọi `syncHonours()` sau khi đồng bộ thế giới, cúp, tuyển và trước khi lưu. `archive()` gọi lại trước chuyển mùa. Hàm chỉ chốt nếu `finished()` và chưa ghi năm hiện tại. Người thắng nhận tin báo, nhật ký, danh tiếng và người theo dõi. `g.trophies` chỉ tính danh hiệu tập thể.
- `g.honours` lưu tên, CLB, điểm và thứ hạng tại thời điểm trao giải. Tra hồ sơ hiện tại bằng ID, giữ nguyên tên và CLB cũ trên bảng vàng. Không dựng lại bảng các mùa đã lưu trữ ở bản cũ. Khi sửa công thức điểm, cần tương thích dữ liệu đã chốt vì `validateHonours` kiểm tra lại điểm và thứ tự khi nhập.

## Chuyển nhượng và học viện V0.7.3

- `start` ghi mùa đầu tiên mở bản 73 để giữ nguyên thế hệ cầu thủ của bản cũ. `slots` chỉ lưu ô khác ID gốc. `playerInfo` đọc ô đang đăng ký rồi dựng hồ sơ từ ID cố định. `universe.byId` là bộ nhớ tạm theo mùa. `playerId` trong danh bạ giữ liên hệ khi đồng đội đổi số áo hoặc vị trí trong đội hình.
- `planTransfers` dùng bộ sinh số theo hạt giống và năm. Xem tin đồn không đổi dữ liệu. Khi người chơi chọn hợp đồng, tính phí của người chơi trước. CLB có thể mua một lần và bán tối đa ba lần mỗi kỳ trong phần mô phỏng AI. Giữ lại 25% số dư cho kỳ sau. Xếp lại đội hình chính theo OVR từng vị trí.
- `nextYear` gọi `archive` trước khi chốt từng năm bằng `closeWindow`, kể cả các năm tua từ U17 tới tuổi 18. Mỗi phần tử trong `windows` lưu năm, danh sách `moves` gồm [ID đến, ID đổi lại, CLB bán, CLB mua, phí] và `retired` gồm [ID giải nghệ, ID học viên]. Giao dịch người chơi dùng [0, null, CLB đi, CLB đến, phí, loại]. Trường loại gồm `transfer`, `free`, `loan` và `return`.
- Cầu thủ học viện tăng 3 OVR/năm tới tiềm năng ở tuổi 23. Mức suy giảm là 2 OVR/năm sau tuổi 31, thủ môn sau tuổi 34. Mỗi suất giải nghệ được thay bằng một học viên cùng vị trí. `validateTransfers` kiểm tra theo thứ tự từng năm, quyền sở hữu, ID, vị trí và ngân sách khi nhập JSON.
- `L().request` lưu giải do người chơi yêu cầu. `addRequestedOffer` thêm đề nghị riêng. `negotiate` ghi kết quả vào từng đề nghị để tránh thương lượng lại sau khi tải trang.

## Lịch tuyển và các giới hạn của V0.7.2

- Sau vòng 5, 12, 19, chốt phong độ CLB bằng `formLevel()`. Cúp vào ngày +3, tuyển +5, vòng tiếp theo +7. Nếu đổi các mốc này, cần xét lại thứ tự ưu tiên của `nextCup()`, `nextNT()` và `cupSkip()`. Trận tuyển đã qua khi nâng cấp được mô phỏng và không tính lần ra sân.
- Khi `yearNo() % 4 === 0`, 3 trận là vòng loại. Việt Nam cần 5 điểm. Vòng chung kết 8 đội chơi ngày 300, 307 và 314 tính từ `opening`. Đối thủ và nhánh đầu cố định. Các nhánh không có người chơi được mô phỏng tự động. Các mùa khác chỉ có giao hữu.
- `leagueDone()` chốt giải CLB. `finished()` còn kiểm tra trận tuyển đang chờ. Chạy `syncNT()` sau khi trao cúp và lương vòng cuối. Không gọi `settle()` cho tuyển. Thưởng trước khấu trừ là £500 mỗi trận giao hữu hoặc vòng loại, £2.500 mỗi trận vòng chung kết và £25.000 khi nâng cúp.
- `games` lưu trận tuyển, `bracket` lưu nhánh World Cup, `champ` bằng 0 khi Việt Nam vô địch. Dùng kiểm tra null khi xét nhà vô địch. Luân lưu dùng chung giao diện với cúp CLB. Không cộng cú sút luân lưu vào thống kê cá nhân.

## Hướng tiếp theo

Có thể mở rộng vòng loại thành bảng đấu đầy đủ, thay đổi đối thủ theo từng kỳ và kiểm thử nhiều chu kỳ qua lộ trình U17.
