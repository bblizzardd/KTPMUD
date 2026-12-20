# Báo cáo Khảo sát & Phản hồi Người dùng MVP (`Survey_MVP_Results`) — An Tâm v1.0

- **Trạng thái (cập nhật `20/12/2026`):** **Đã thu thập, làm sạch và tổng hợp xong Đợt 2 — Khảo sát dùng thử sản phẩm MVP (`n = 6` phản hồi độc lập hợp lệ, ẩn danh hoàn toàn tại [`survey_mvp_responses_anonymized.csv`](survey_mvp_responses_anonymized.csv)).**
- **Làm sạch dữ liệu minh bạch:** Tổng cộng biểu mẫu ghi nhận `7` lượt gửi vào tối `17/12/2026`; nhóm đã chủ động **loại bỏ `1` bản ghi tự kiểm tra biểu mẫu** của thành viên nhóm (`N01`, gửi lúc `21:51:23`) để chỉ thống kê trên **`n = 6` phản hồi độc lập** từ các nhóm khác trong lớp (`R01–R06`).
- **Khảo sát đầu kỳ (Đợt 1, Tuần 1–6):** Trong Báo cáo phân tích của nhóm (Mục 1.3), nhóm đã phỏng vấn trực tiếp **5 người thuộc nhóm đối tượng thật** (3 bệnh nhân đái tháo đường type 2 ngoại trú `BN1–BN3` + 2 người con chăm sóc `C1–C2`) để kiểm chứng **7 giả định (`G1–G7`)** trước khi thiết kế SRS. Tài liệu này báo cáo riêng **Đợt 2 — dùng thử thực tế sản phẩm MVP** trên môi trường triển khai công khai `https://antam-test.onrender.com/`.

---

## 1. Phương pháp, đối tượng & bảo vệ dữ liệu (Đợt 2 — MVP)

- **Biểu mẫu khảo sát:** Google Form ẩn danh (không thu thập email, họ tên thật, số điện thoại hay hồ sơ bệnh án cá nhân):
  https://docs.google.com/forms/d/e/1FAIpQLSfAeqbssxyhNp30eo0Q4VAq3glVK38ThGMkLLDDlpyIz9vszA/viewform
- **Thời gian thu thập các phiếu hợp lệ:** Tối `17/12/2026` (`22:16` – `22:49`, UTC+07).
- **Đối tượng & cách tuyển chọn:** **6 người tham gia độc lập** (`R01–R06`) được tuyển theo mẫu thuận tiện từ các nhóm sinh viên khác trong cùng học phần KTPMUD (đánh giá dùng thử chéo — *peer usability testing* trên sản phẩm chạy thật).
- **Đặc điểm mẫu (câu hỏi sàng lọc):** **6/6 (100%)** người trả lời cho biết *"Không, gia đình mình không có ai mắc bệnh này"* nên 2 câu hỏi phân nhánh về cách gia đình đang theo dõi thuốc và tình huống quên/uống lặp liều để trống theo đúng logic biểu mẫu.
- **Bảo vệ dữ liệu & ẩn danh hóa:** Form không ghi nhận định danh cá nhân; khi xuất tệp CSV công khai lên GitHub ([`survey_mvp_responses_anonymized.csv`](survey_mvp_responses_anonymized.csv)), cột mã nhóm trong lớp đã được thay bằng mã ẩn danh `R01–R06`.
- **Giới hạn mẫu (trình bày trung thực, không suy diễn quá dữ liệu):** Đợt 2 phản ánh mức độ mượt mà, trực quan và tính khả dụng kỹ thuật của luồng MVP dưới góc nhìn người dùng trẻ am hiểu công nghệ (**peer testing, `n = 6`**), **không thay thế** cho thử nghiệm thực địa dài ngày (30–90 ngày) với bệnh nhân cao tuổi 60–75 tuổi hoặc phản hồi lâm sàng trực tiếp từ bác sĩ điều trị (`G7`).
- **Môi trường & nhiệm vụ dùng thử:** Người tham gia trải nghiệm trực tiếp trên `https://antam-test.onrender.com/` bằng 3 tài khoản giả lập (`nguoithan@antam.test`, `benhnhan@antam.test`, `uyquyen@antam.test`, mật khẩu `123456`) với các luồng: (1) ghép nối thiết bị bằng mã PIN 6 số, (2) nhập đơn thuốc có cảnh báo trùng hoạt chất, (3) bấm `ĐÃ UỐNG` một chạm (kể cả tắt mạng Offline) và kiểm tra đồng bộ WebSocket thời gian thực, (4) kiểm tra chuông nhắc, xác nhận hộ, chỉ số đường huyết/HbA1c và báo cáo PDF 30 ngày.

---

## 2. Kết quả định lượng (`n = 6` phản hồi độc lập)

### 2.1. Bảng tổng hợp 10 tiêu chí chức năng & UX (Thang Likert 1–5) và điểm chung MVP (1–10)

| STT | Tiêu chí đánh giá trên Google Form | Phân bố điểm (`R01–R06`) | Trung bình | Trung vị | Min–Max | Tỉ lệ ≥ 4 sao |
|:---:|---|---|:---:|:---:|:---:|:---:|
| 1 | **[Theo dõi cữ thuốc & Đồng bộ Realtime]** Bấm `ĐÃ UỐNG` cập nhật Web tức thì qua WebSocket | `4, 5, 5, 5, 5, 5` | **4,83** | 5,0 | 4–5 | **6/6 (100,0%)** |
| 2 | **[Ghép nối thiết bị]** Tạo mã PIN 6 số trên Web ghép với điện thoại bệnh nhân | `4, 5, 5, 4, 5, 5` | **4,67** | 5,0 | 4–5 | **6/6 (100,0%)** |
| 3 | **[Theo dõi chỉ số & Tái khám]** Ghi nhận đường huyết, HbA1c và nhắc hẹn tái khám | `5, 5, 5, 4, 5, 4` | **4,67** | 5,0 | 4–5 | **6/6 (100,0%)** |
| 4 | **[Xác nhận hộ & Bỏ lỡ]** Cảnh báo quá hạn và cho phép người nhà xác nhận hộ | `5, 5, 4, 5, 4, 4` | **4,50** | 4,5 | 4–5 | **6/6 (100,0%)** |
| 5 | **[Báo cáo PDF 30 ngày]** File PDF đủ rõ ràng, chuyên nghiệp để gửi bác sĩ | `4, 5, 5, 5, 4, 4` | **4,50** | 4,5 | 4–5 | **6/6 (100,0%)** |
| 6 | **[Cảnh báo trùng hoạt chất]** Tự động phát hiện và cảnh báo trùng hoạt chất (VD: Metformin) | `4, 4, 5, 5, 5, 3` | **4,33** | 4,5 | 3–5 | **5/6 (83,3%)** |
| 7 | **[Nút bấm "ĐÃ UỐNG"]** Nút to, 1 chạm xác nhận và tắt chuông dễ dàng | `4, 5, 4, 5, 3, 5` | **4,33** | 4,5 | 3–5 | **5/6 (83,3%)** |
| 8 | **[Chuông nhắc & Cảnh báo]** Âm thanh chuông nhắc và cảnh báo quá hạn gây chú ý tốt | `4, 5, 5, 4, 5, 2` | **4,17** | 4,5 | **2–5** | **5/6 (83,3%)** |
| 9 | **[Hỗ trợ mất mạng (Offline)]** Lưu tạm khi mất mạng và tự đồng bộ khi có mạng lại | `4, 5, 4, 5, 3, 4` | **4,17** | 4,0 | 3–5 | **5/6 (83,3%)** |
| 10 | **[Cỡ chữ & Độ tương phản]** Cỡ chữ, biểu tượng, tương phản cho mắt người cao tuổi (60–75) | `3, 4, 4, 4, 4, 4` | **3,83** | 4,0 | 3–4 | **5/6 (83,3%)** |
| — | **Đánh giá chung độ mượt mà & tính khả dụng luồng MVP (thang 1–10)** | `9, 10, 10, 9, 9, 9` | **9,33 / 10** | **9,0** | **9–10** | **6/6 ≥ 9 điểm (100%)** |

### 2.2. Dữ liệu từng phiếu đã ẩn danh (`R01–R06`)

| Mã | Thời gian (UTC+07) | Ghép nối | Trùng HC | Realtime | Xác nhận hộ | Cỡ chữ | Nút Đã uống | Chuông | Offline | PDF | Chỉ số | Chung (/10) | Phản hồi mở (nguyên văn) |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|---|
| `R01` | 17/12/2026 22:16 | 4 | 4 | 4 | 5 | **3** | 4 | 4 | 4 | 4 | 5 | 9 | *(Không ghi thêm)* |
| `R02` | 17/12/2026 22:17 | 5 | 4 | 5 | 5 | 4 | 5 | 5 | 5 | 5 | 5 | 10 | *(Không ghi thêm)* |
| `R03` | 17/12/2026 22:22 | 5 | 5 | 5 | 4 | 4 | 4 | 5 | 4 | 5 | 5 | 10 | **Ưu điểm:** *"Giao diện dễ nhìn"* |
| `R04` | 17/12/2026 22:24 | 4 | 5 | 5 | 5 | 4 | 5 | 4 | 5 | 5 | 4 | 9 | *(Không ghi thêm)* |
| `R05` | 17/12/2026 22:26 | 5 | 5 | 5 | 4 | 4 | **3** | 5 | **3** | 4 | 5 | 9 | *(Không ghi thêm)* |
| `R06` | 17/12/2026 22:49 | 5 | **3** | 5 | 4 | 4 | 5 | **2** | 4 | 4 | 4 | 9 | **Ưu điểm:** *"Tính năng ghép nối điện thoại và xác nhận đã uống thuốc hộ"*<br>**Cải tiến:** *"Chuông nhắc thông báo nên lấy theo chuông báo của điện thoại chứ không nên lấy theo âm lượng"* |

---

## 3. Phân tích định tính & Danh sách cải tiến ưu tiên

### 3.1. Phản hồi tích cực nổi bật
- **Luồng lõi hoạt động ổn định và trực quan:** 5/10 tiêu chí đạt **100% đánh giá ≥ 4/5**, dẫn đầu là **Đồng bộ Realtime qua WebSocket (`4,83/5`)**, **Ghép nối thiết bị PIN 6 số (`4,67/5`)**, và **Theo dõi chỉ số đường huyết/HbA1c & Tái khám (`4,67/5`)**; điểm trải nghiệm chung đạt **9,33/10** (không có phiếu nào dưới 9).
- **Ý kiến định tính ghi nhận:** Người dùng khen *"Giao diện dễ nhìn"* (`R03`) và đánh giá cao *"Tính năng ghép nối điện thoại và xác nhận đã uống thuốc hộ"* (`R06`).

### 3.2. Các vấn đề chính phát hiện từ khảo sát
1. **Cỡ chữ & độ tương phản trên điện thoại (`3,83/5` — thấp nhất trong 10 tiêu chí; không có điểm 5, `R01` chấm `3/5`):** Dù đã có chế độ chữ lớn (`≥ 20px`), trên màn hình điện thoại nhỏ vẫn cần tăng thêm kích thước chữ/độ tương phản và tối ưu khoảng trắng cho mắt người cao tuổi 60–75 tuổi.
2. **Kênh âm thanh chuông báo bị phụ thuộc âm lượng Media (`4,17/5`, thấp nhất `2/5` từ `R06`):** Góp ý nguyên văn từ `R06` (*"Chuông nhắc thông báo nên lấy theo chuông báo của điện thoại chứ không nên lấy theo âm lượng"*) chỉ ra đúng hạn chế kiến trúc của Web Audio API trên trình duyệt/WebView — âm thanh phát qua luồng âm lượng Media (nhạc/video) thay vì kênh chuông báo thức/thông báo (Alarm/Notification channel) của hệ điều hành, đồng thời không đổ chuông được nếu đóng hẳn trình duyệt.
3. **Trạng thái Offline (`4,17/5`, `R05` chấm `3/5`), nút `ĐÃ UỐNG` (`4,33/5`, `R05` chấm `3/5`) và cảnh báo trùng hoạt chất (`4,33/5`, `R06` chấm `3/5`):** Cần làm rõ phản hồi trực quan khi mất mạng/chờ đồng bộ và nhấn mạnh màu sắc/biểu tượng cảnh báo trùng hoạt chất rõ hơn nữa.

### 3.3. Danh sách cải tiến được ưu tiên (chuyển hóa từ khảo sát Đợt 1 + Đợt 2)

| Ưu tiên | Vấn đề / Nguồn phát hiện | Hành động cải tiến cụ thể | Mốc thực hiện |
|:---:|---|---|---|
| **P0 (Cao nhất)** | **Chuông nhắc đi qua âm lượng Media & tắt khi đóng tab** (`R06`: `2/5`, kết hợp `G4` Đợt 1) | Tích hợp **Android Local Notifications / FCM Push** trên nền Capacitor 7 (`frontend/android/`, đã có sẵn cột `pushTokenEncrypted` AES-256-GCM trong DB) sử dụng Notification Channel mức ưu tiên cao/báo thức thay vì Web Audio API. | Bản `v1.1` (sau Tuần 15) |
| **P1 (Cao)** | **Cỡ chữ & độ tương phản màn hình điện thoại** (`3,83/5` — thấp nhất trong 10 tiêu chí; `R01`: `3/5`) | Tăng cỡ chữ mặc định màn hình Bệnh nhân lên mức cao hơn (`≥ 24px` cho tên thuốc & giờ uống), nâng chuẩn tương phản WCAG AAA (`≥ 7:1`) và thử nghiệm trực tiếp trên tay 3–5 người 60–75 tuổi. | Bản `v1.1` |
| **P1 (Cao)** | **Hiển thị rõ hơn trạng thái Offline & Cảnh báo trùng hoạt chất** (`R05`, `R06`: `3/5`) | Bổ sung banner trạng thái hàng đợi ngoại tuyến nổi bật hơn (đếm số cữ chờ gửi + nút thử đồng bộ thủ công) và hộp cảnh báo trùng hoạt chất có nhãn mức độ rõ ràng ngay cạnh dòng thuốc. | Bản `v1.1` |
| **P2 (Trung bình)** | **Rút ngắn thời gian nhập đơn thuốc dài ngày & kiểm chứng bác sĩ** (Đợt 1 `G7` + thiết kế mở rộng) | Phỏng vấn kiểm chứng mẫu Báo cáo PDF thực tế với 2–3 bác sĩ Nội tiết; triển khai module **2-Tier Hybrid OCR** đổ vào Đơn nháp (`DRAFT`) có kiểm duyệt người dùng. | Bản `v1.2` |
| **Đã xong ở `v1.0`** | **Hỗ trợ thêm đơn vị liều ngoài thuốc viên & khoảng tham chiếu HbA1c PDF** (phản hồi hoàn thiện Tuần 14) | Bổ sung chọn đơn vị `DOSE_UNITS = ['viên', 'UI', 'gói', 'ống', 'ml']` (`d3727b1`) và chuẩn hóa khoảng tham chiếu HbA1c `4,0 – 6,2 %` trên PDF (`027e38d`). | ✅ Hoàn thành (`v1.0`) |
