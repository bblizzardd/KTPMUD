# Bảng Phân công & Đóng góp Thành viên (`CONTRIBUTIONS`) — An Tâm v1.0

- **Nhóm:** `173820_n01` (`CS-5: dai_thao_duong`)
- **Lưu ý bảo mật thông tin công khai:** Tuân thủ quy định không công khai MSSV, họ tên đầy đủ hay email cá nhân lên repository GitHub công khai, bảng dưới đây dùng đúng mã thành viên trong `submission.json` (**`173820_n01_tv1` / `173820_n01_tv2` / `173820_n01_tv3`**). Bảng đối chiếu đầy đủ Mã thành viên ↔ Họ tên – MSSV được nộp kèm trực tiếp trong Phiếu trả lời PDF trên Microsoft Teams.

---

## 1. Bảng phân công vai trò và tỉ lệ đóng góp

| Mã thành viên (khớp `submission.json`) | Vai trò chính | Các hạng mục đã hoàn thành & Bằng chứng Commit/Artifact | Tỉ lệ đóng góp |
|---|---|---|:---:|
| **`173820_n01_tv1`** *(Trưởng nhóm · Backend & Hạ tầng)* | Thiết kế kiến trúc, xây dựng Backend API/WebSocket/SQLite, bảo mật, tối ưu hiệu năng T13, triển khai Render & CI | - Xây dựng core Backend (`backend/src/app.js`, `db.js`, `security.js`, `medication.js`, `clinical.js`, `report-pdf.js`), hệ thống kiểm thử backend (**60 ca**).<br>- Tối ưu SQLite migration v4 (`c2aa3d6`), vá lỗ hổng `ws` (`0` CVE), fix lệch đồng hồ online (`85a2037`), fix `/api/v1/runtime` (`88ed45a`), cập nhật tham chiếu HbA1c PDF (`027e38d`).<br>- Đóng gói Android Capacitor (`d7dda75`, `92725b5`, `43904a8`), chọn đơn vị thuốc & cập nhật tài liệu Tuần 14 (`d3727b1`, `f904d45`). | **33,4%** *(1/3)* |
| **`173820_n01_tv2`** *(Frontend · UX/UI · Mobile)* | Thiết kế & cài đặt giao diện React 19, tách trải nghiệm Web/App, hàng đợi ngoại tuyến, kiểm thử giao diện | - Toàn bộ giao diện React (`frontend/src/pages/*.jsx`, `components/`, `device/DeviceApp.jsx`, `styles/`).<br>- Luồng xác nhận ngoại tuyến & đồng bộ hàng đợi 72h (`611ec1b`), âm báo Web Audio (`df25022`), chuẩn hóa kiểm thử frontend (**36 ca**).<br>- Phối hợp kiểm thử hiển thị trên giao diện Bệnh nhân/Ủy quyền và thiết bị Android. | **33,3%** *(1/3)* |
| **`173820_n01_tv3`** *(BA · Kiểm thử & Tài liệu)* | Khảo sát nhu cầu, đặc tả SRS/RTM/Sơ đồ, kịch bản kiểm thử E2E, Hướng dẫn sử dụng & tổng hợp đánh giá | - Tổng hợp khảo sát đầu kỳ (5 người dùng mục tiêu, kiểm chứng 7 giả định), `docs/SRS_v1.0.md`, `docs/RTM.md`, bộ sơ đồ C4/UML (`2f62203`, `d146d39`).<br>- Biên soạn `docs/Test_Report_v1.md`, `docs/BaoCao_BaoMat_HieuNang_T13.md`, `docs/HDSD An Tâm V1.0.pdf` kèm 12 ảnh chụp giao diện & kịch bản E2E `TC1`–`TC9`.<br>- Tổ chức khảo sát thử nghiệm MVP (`n = 6`), tổng hợp phản hồi (`Survey_MVP_Results.md`), review chéo N05 (`ReviewCheo_N05.md`) và slide bảo vệ cuối kỳ. | **33,3%** *(1/3)* |
| **Tổng cộng** *(chia đều 3 thành viên)* | | | **100%** |

> *Ghi chú lịch sử Git:* Trong quá trình làm việc, cả 3 thành viên cùng phối hợp hoàn thành các phần việc được phân công (chia đều khối lượng), sau đó trưởng nhóm (`173820_n01_tv1`) chịu trách nhiệm kiểm duyệt, tích hợp và đẩy commit tập trung lên nhánh chính của repository nhóm và nhánh Pull Request nộp bài.

---

## 2. Bài học cá nhân sau dự án (phục vụ Câu 10 & Phản biện)

- **`173820_n01_tv1`:** Thiết kế ràng buộc bất biến (`UNIQUE INDEX` + `TRIGGER`) và giao dịch `BEGIN IMMEDIATE` ngay ở tầng CSDL giúp loại bỏ race condition triệt để hơn nhiều so với kiểm tra bằng `if/else` ở tầng ứng dụng; đồng thời việc đo benchmark thực tế (`EXPLAIN QUERY PLAN`) và kiểm thử trên môi trường Cloud thật (phát hiện lệch đồng hồ online) luôn bộc lộ những điểm nghẽn mà mắt thường dễ bỏ qua.
- **`173820_n01_tv2`:** Khi làm sản phẩm cho người cao tuổi, việc lược bớt tính năng thừa và giữ 1 nút bấm rõ ràng, chữ lớn có giá trị hơn việc nhồi nhét giao diện; chuẩn hóa một nguồn luật dùng chung (`shared/doseTimes.js`) và đồng bộ giờ từ server (`dev-clock`) giúp tránh sai lệch hiển thị giữa Web, App Mode và Backend.
- **`173820_n01_tv3`:** Khảo sát thực tế giúp kiểm chứng sớm giả định ban đầu (chuyển ưu tiên từ OCR sang cảnh báo trùng hoạt chất và ủy quyền người nhà); giữ ma trận truy vết RTM song song với mã nguồn và kiểm thử E2E trực tiếp trên trình duyệt quan trọng không kém việc viết đặc tả ban đầu.

---

## 3. Kế hoạch cải tiến ưu tiên sau Tuần 15 (Roadmap)

| Thứ tự | Hạng mục cải tiến | Cơ sở / Vấn đề hiện tại | Định hướng xử lý |
|:---:|---|---|---|
| **P1** | Thông báo đẩy nền (Native Push / FCM) trên Android | Giao diện trình duyệt hiện chỉ phát âm báo khi tab/app đang mở; chưa cảnh báo khi khóa màn hình lâu. | Đã có nền Capacitor 7 + trường `pushTokenEncrypted` (AES-256-GCM) ở bảng `devices`; gắn `@capacitor/push-notifications` + Firebase Cloud Messaging. |
| **P2** | Triển khai module Quét ảnh đơn thuốc (2-Tier Hybrid OCR) | Nhập đơn dài nhiều loại thuốc dễ mất thời gian với người chăm sóc lớn tuổi. | Đã hoàn thiện bản thiết kế kỹ thuật sơ khảo tại `docs/superpowers/specs/2026-12-08-prescription-ocr-design.md` (Tesseract.js cục bộ + Gemini Vision fallback khi mờ, đổ vào Đơn nháp có kiểm duyệt). |
| **P3** | Xác nhận đồng bộ mượt hơn sau khi xóa đơn nháp & quản lý nhiều người chăm sóc | Khi xóa đơn nháp ở trang chi tiết có 1 lượt refetch `404` thoáng qua trên mạng; mỗi hồ sơ hiện chỉ hỗ trợ 1 người chăm sóc chính toàn quyền. | Điều hướng trước khi hủy query khi xóa đơn nháp; mở rộng quyền co-caregiver ở phiên bản `v1.1`. |
