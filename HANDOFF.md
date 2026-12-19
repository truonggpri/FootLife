# Bàn giao FootLife · V0.7.1

**Mốc hiện tại** — Champions League và 9 cúp quốc gia đã chơi được. Mã chuẩn nằm trong [index.html](index.html) trên nhánh `main`. Mốc kế tiếp đã đề xuất là **V0.7.2 — Đội tuyển quốc gia và World Cup**. Phần này chưa được triển khai.

## Bắt đầu phiên làm việc mới

1. Đọc [README](README.md), kiểm tra `git status` và `git log -1 --oneline` để biết mình đang sửa phiên bản nào.
2. Chạy game và bộ kiểm thử theo README. Kiểm tra giao diện điện thoại ở chiều rộng 390 px, đặc biệt là các nút trong hộp thoại và lịch đấu.
3. Mở `index.html` và tìm các tên hàm ở bảng dưới. Đây là tệp nguồn có thể sửa trực tiếp. Các script từng ghép phiên bản trong quá trình thử nghiệm không cần cho việc chạy hay phát triển tiếp.
4. Trước khi đổi định dạng dữ liệu, xuất một sự nghiệp thử từ bản cũ. Dùng dữ liệu giả lập khi viết kiểm thử. Không đưa bản lưu cá nhân vào Git.

## Bản đồ mã nguồn

| Phần | Tìm trong `index.html` | Điều cần biết |
|---|---|---|
| Khởi động | `art`, `load`, `create`, `sign`, `join` | Lệnh khởi động ở cuối script. Có hai lối vào, thử việc U17 và ký chuyên nghiệp. |
| Giao diện | `render`, `setPage7`, `launch`, `modal`, `wModal` | HTML tạo bằng chuỗi và các thuộc tính `onclick`. Nếu tách module, cần giữ các hàm được gọi từ giao diện trong phạm vi truy cập được hoặc đổi cách gắn sự kiện. |
| Thời gian | `morning`, `matchDay`, `leagueDay`, `rest`, `fast` | Ngày tính từ `g.day`. Mốc mùa là `L().opening`. Một mùa dùng 364 ngày. |
| Trận đấu | `fixture`, `kick`, `touchBall`, `quickPro`, `closeGame` | Trận đang chơi nằm trong `L().live`. Khi kết thúc, `closeGame` chọn nhánh cúp hoặc quốc gia. |
| Sự nghiệp | `profile`, `grow`, `market`, `getOffers`, `decide`, `nextYear`, `retire` | Chuyển CLB vào cuối mùa. Chuyển nơi ở có thể ảnh hưởng gia đình. Giải nghệ ở tuổi 40. |
| Truyền thông | `initMedia`, `mediaMatch`, `cupMedia`, `matchFacts`, `reaction` | Câu trả lời sau trận dùng thành tích thật. Kiểm tra riêng trường hợp lập hat-trick và trường hợp cá nhân chơi hay khi đội thua. |
| Đời sống | `startLife`, `monthly`, `salary`, `setupPeople`, `tickPeople` | `g.life` lưu tài sản và sổ thu chi. `g.people` lưu quan hệ, tin nhắn, gia đình và nhật ký. |
| Thế giới | `ensureWorld`, `playerInfo`, `seasonData`, `runWeek`, `archiveWorld` | `g.world` lưu hạt giống, danh sách theo dõi, lịch sử và thứ tự xét suất. `universe` là bộ nhớ tạm dựng lại khi đổi sự nghiệp hoặc mùa. |
| Cúp | `cupNew`, `euroDraw`, `cupAdvance`, `syncCups`, `closeCupGame`, `cupArchive` | `g.cups.all[0]` là Champions League. Các chỉ số 1–9 ứng với cúp của từng giải quốc gia. `g.cups.log` lưu các trận của người chơi. |
| Lưu và chuyển dữ liệu | `saved`, `save`, `load`, `exportCareer`, `importCareer`, `restoreCareer`, `validateCups` | Có hai đường tải dữ liệu, từ trình duyệt hoặc từ JSON. Cần kiểm tra cả hai khi nâng phiên bản. |

### Trình tự cập nhật

`g` là trạng thái của sự nghiệp đang mở. `L()`, `W()`, `M()` và `R()` lần lượt truy cập `g.league`, `g.world`, `g.media` và `g.people`.

`render()` có tác dụng phụ. Hàm cấu hình giải, khởi tạo dữ liệu còn thiếu, đồng bộ các giải và cúp, cập nhật tài chính và quan hệ, rồi gọi `save()` trước khi vẽ màn hình. Một lần đóng mở hộp thoại, tải lại trang hoặc gọi lại `render()` phải giữ nguyên kết quả đã chốt. Đặt trả thưởng, tăng cúp và tạo tin sau trận ở bước chốt sự kiện.

## Quy tắc cần giữ khi sửa lịch và thống kê

- `pro()` trả về mã giải. Giá trị 0 dành cho U17. Mã 1–9 theo thứ tự Anh, Tây Ban Nha, Ý, Đức, Pháp, Bồ Đào Nha, Hà Lan, Ả Rập Xê Út và Việt Nam. CLB được đánh số từ 0 trong từng giải. Giữ nguyên thứ tự các mảng danh mục để bản lưu cũ vẫn trỏ tới đúng đội.
- Khóa CLB trong cúp bằng `mã giải × 100 + chỉ số CLB`. ID cầu thủ mô phỏng bằng `mã giải × 10000 + chỉ số CLB × 100 + vị trí trong danh sách`. Người chơi có ID 0. Hãy kiểm tra các ràng buộc này trước khi thêm đội tuyển hoặc chuyển cầu thủ mô phỏng giữa CLB.
- `round()` chỉ đếm `L().rounds`. Giải chuyên nghiệp có 26, 34 hoặc 38 vòng. `fast(n)` đếm vòng quốc gia và tự xử lý cúp xen giữa. `cupSkip()` dừng trước trận cúp để người chơi tự quyết định. `matches71()` ghép lịch sử CLB và cúp theo ngày để tính phong độ.
- Trong `L().live`, `us` luôn là đội người chơi. Trong dữ liệu cúp, `x` thuộc đội `a`, `y` thuộc đội `b`. Lượt về có `first` theo thứ tự đội của lượt về. Luân lưu ở `pk` không cộng vào bàn cá nhân. `duel` giữ tình huống sút hoặc bắt đầu tiên để tải lại giữa chừng.
- Hợp đồng trả lương sau từng vòng quốc gia và thanh toán phần còn lại của 52 tuần khi kết mùa. Trận cúp có thưởng riêng. Khi thêm giải mới, kiểm tra tránh trả lương tuần lần nữa.
- `archive()` gọi `archiveWorld()` trước `cupArchive()`. Lịch sử giải được tạo trước khi ghi thêm các nhà vô địch cúp và danh hiệu cá nhân. `W().qualified` giữ thứ tự CLB để lấy suất mùa sau.
- Champions League dùng 36 suất từ 7 giải châu Âu, theo `quotas` là 6/6/6/5/5/4/4. Mùa đầu dùng thứ tự hạt giống có sẵn. Mỗi đội đá 8 đối thủ khác nhau, 4 sân nhà và 4 sân khách. Top 8 vào vòng 1/8, hạng 9–24 đá play-off. Tổng cộng 189 trận. Cúp quốc gia có số trận bằng số CLB trừ 1.

## Bản lưu và tương thích

| Thành phần | V0.7.1 |
|---|---|
| Khóa trình duyệt | `FL71-0` đến `FL71-4`, ô đang chọn là `FL71-current`. Hình nền dùng `fl-wall`. |
| Đọc bản cũ | `saved(i)` ưu tiên FL71, sau đó FL70, FL60, FL50, FL40, FL30 và khóa đời đầu. |
| Tệp xuất | `{"game":"Football Life","version":71,"data":{...}}`. Trình nhập nhận các phiên bản số 5, 6, 7, 71, tối đa 2.000.000 byte. |
| Nâng cấp giữa mùa | `syncCups()` tạo dữ liệu cúp khi thiếu và mô phỏng các lượt đã qua. Các trận đó không tính vào thành tích cá nhân. |
| Dữ liệu ngoài Git | Các ô lưu thuộc trình duyệt và địa chỉ chơi. Đổi địa chỉ cần xuất rồi nhập JSON. Không có đồng bộ đám mây. |

Khi đổi phiên bản, kiểm tra đồng thời tiêu đề, hướng dẫn, `storeKey`, `saved`, khóa ô hiện tại ở cuối script, nhánh khôi phục nếu nhập lỗi, mã phiên bản JSON, bộ kiểm tra dữ liệu và thông báo lỗi. Nên khởi tạo trường mới có điều kiện để bản cũ vẫn giữ trận đang đá, gia đình, tài sản và lịch sử. Tránh thay hàng loạt chuỗi phiên bản làm mất đường đọc dữ liệu cũ.

## Xác minh trước khi phát hành

[tests/test_game.py](tests/test_game.py) dùng Chromium trong ngữ cảnh riêng. Bốn kiểm thử bao gồm thao tác trên giao diện điện thoại, tải lại giữa trận cúp, mô phỏng cấu trúc ô FL70 thiếu cúp, tải lại giữa loạt luân lưu, vòng xuất/nhập JSON và kết mùa ở 9 giải. Kịch bản FL70 dùng dữ liệu tổng hợp, kịch bản luân lưu chủ động tạo tỷ số hòa. Chúng không dùng dữ liệu người chơi.

Các bước kiểm tra tay nên bổ sung khi thay đổi luồng liên quan:

- [ ] Đi từ thử việc U17 lên chuyên nghiệp, chuyển giải, kiểm tra lương, gia đình và hợp đồng.
- [ ] So sánh kết quả thi đấu thủ công với tua nhanh ở cả tiền đạo và thủ môn. Kiểm tra lượt về, luân lưu, suất miễn vòng đầu và bảng điểm sau khi tải lại.
- [ ] Mở **Cúp → Danh hiệu**, chuyển mùa và xác nhận mỗi chức vô địch chỉ được ghi một lần.
- [ ] Kiểm tra JSON hỏng hoặc quá lớn, chọn ô đích đã có sự nghiệp và hủy thao tác. Giữ nguyên dữ liệu cũ.
- [ ] Kiểm tra các hộp thoại trên màn hình hẹp và thử lại trên trình duyệt máy tính. Bộ tự động hiện tập trung vào Chromium.

## Hướng tiếp theo đã đề xuất

**V0.7.2 — Đội tuyển quốc gia và World Cup.** Nên bắt đầu bằng một luồng nhỏ có thể chơi từ đầu tới cuối. Một cầu thủ Việt Nam được triệu tập dựa trên phong độ, đá một trận quốc tế, xem thống kê riêng rồi trở lại CLB đúng ngày. Sau khi luồng này ổn định mới ghép vòng loại và vòng chung kết.

Điểm khó nhất là lịch. Hiện `matchDay()` chỉ so trận cúp với vòng quốc gia, `finished()` chỉ xét số vòng quốc gia và `nextYear()` có thể nhảy thẳng sang mùa sau. Nếu tổ chức World Cup trong kỳ nghỉ, hãy xử lý các trận còn lại trước khi cho chuyển mùa. Xem lại `fast()`, `cupSkip()`, lịch trên điện thoại, tin tức, lương và thưởng khi thêm loại trận thứ ba.

Tiêu chí thử đầu tiên là chơi một trận tuyển rồi tải lại. Số lần khoác áo tuyển tăng đúng một, điểm CLB và số trận giải quốc gia giữ nguyên, trận tiếp theo vẫn đúng lịch. Cầu thủ không được triệu tập vẫn có thể tiếp tục mùa giải.

Các mốc sau đang ở mức ý tưởng gồm V0.7.3 về chuyển nhượng toàn cầu và cầu thủ trẻ, V0.7.4 về giải thưởng cá nhân và di sản, V0.7.5 về y tế và kỷ luật.
