# Bảng Phân công & Đóng góp Thành viên (`CONTRIBUTIONS`) — An Tâm v1.0

- **Nhóm:** `173820_n01` (`CS-5: dai_thao_duong`)
- **Lưu ý bảo mật thông tin công khai:** Tuân thủ quy định không công khai MSSV, họ tên đầy đủ hay email cá nhân lên repository GitHub công khai, bảng dưới đây dùng đúng mã thành viên trong `submission.json` (**`173820_n01_tv1` / `173820_n01_tv2` / `173820_n01_tv3`**). Bảng đối chiếu đầy đủ Mã thành viên ↔ Họ tên – MSSV được nộp kèm trực tiếp trong Phiếu trả lời PDF trên Microsoft Teams.

---

## 1. Bảng phân công vai trò và tỉ lệ đóng góp

| Mã thành viên (khớp `submission.json`) | Vai trò chính | Các hạng mục đã hoàn thành & Bằng chứng Commit/Artifact | Tỉ lệ đóng góp |
|---|---|---|:---:|
| **`173820_n01_tv1`** *(Trưởng nhóm · Backend & Triển khai)* | Điều phối tiến độ, tham vấn nghiệp vụ & thử nghiệm người dùng thực tế, phụ trách Backend, triển khai & Git/CI | - Tham vấn bác sĩ chuẩn hóa các thông số nghiệp vụ (`±60 phút`, tham chiếu `HbA1c 4,0 – 6,2 %`, đơn vị thuốc `viên`, `UI`, `gói`, `ống`, `ml`) và tổ chức cho người thân/người dùng thực tế trải nghiệm trực tiếp sản phẩm để thu thập phản hồi cải thiện.<br>- Phụ trách Backend (`REST API`, `WebSocket`, phân quyền 3 vai trò, `SQLite`, xuất `PDF`) cùng **60 kiểm thử tự động** *(có AI hỗ trợ và trực tiếp kiểm chứng)*.<br>- Triển khai web dùng thử trên Render, đóng gói app Android thử nghiệm, rà soát bảo mật/hiệu năng Tuần 13, xử lý lỗi kiểm thử (`027e38d`, `d3727b1`, `85a2037`), quản lý Git/CI và rà soát PR nộp bài. | **33,4%** *(1/3)* |
| **`173820_n01_tv2`** *(Frontend · UX/UI · Mobile)* | Thiết kế & cài đặt giao diện React 19, tách trải nghiệm Web/App, hàng đợi ngoại tuyến, kiểm thử giao diện | - Toàn bộ giao diện React (`frontend/src/pages/*.jsx`, `components/`, `device/DeviceApp.jsx`, `styles/`).<br>- Luồng xác nhận ngoại tuyến & đồng bộ hàng đợi 72h (`611ec1b`), âm báo Web Audio (`df25022`), chuẩn hóa kiểm thử frontend (**36 ca**).<br>- Phối hợp kiểm thử hiển thị trên giao diện Bệnh nhân/Ủy quyền và thiết bị Android. | **33,3%** *(1/3)* |
| **`173820_n01_tv3`** *(BA · Kiểm thử & Tài liệu)* | Khảo sát nhu cầu, đặc tả SRS/RTM/Sơ đồ, kịch bản kiểm thử E2E, Hướng dẫn sử dụng & tổng hợp đánh giá | - Tổng hợp khảo sát đầu kỳ (5 người dùng mục tiêu, kiểm chứng 7 giả định), `docs/SRS_v1.0.md`, `docs/RTM.md`, bộ sơ đồ C4/UML (`2f62203`, `d146d39`).<br>- Biên soạn `docs/Test_Report_v1.md`, `docs/BaoCao_BaoMat_HieuNang_T13.md`, `docs/HDSD An Tâm V1.0.pdf` kèm 12 ảnh chụp giao diện & kịch bản E2E `TC1`–`TC9`.<br>- Tổ chức khảo sát thử nghiệm MVP (`n = 6`), tổng hợp phản hồi (`Survey_MVP_Results.md`), review chéo N05 (`ReviewCheo_N05.md`) và slide bảo vệ cuối kỳ. | **33,3%** *(1/3)* |
| **Tổng cộng** *(chia đều 3 thành viên)* | | | **100%** |

> *Ghi chú lịch sử Git:* Trong quá trình làm việc, cả 3 thành viên cùng phối hợp hoàn thành các phần việc được phân công (chia đều khối lượng), sau đó trưởng nhóm (`173820_n01_tv1`) chịu trách nhiệm kiểm duyệt, tích hợp và đẩy commit tập trung lên nhánh chính của repository nhóm và nhánh Pull Request nộp bài.

---

## 2. Bài học cá nhân sau dự án (phục vụ Câu 10 & Phản biện)

- **`173820_n01_tv1`:** Tham vấn bác sĩ và đưa sản phẩm cho người thân, người dùng thực tế trực tiếp trải nghiệm giúp phát hiện sớm nhiều chi tiết sát thực tế mà trên giấy dễ bỏ sót. Bên cạnh đó, công cụ AI giúp tăng tốc xây dựng Backend và sinh kiểm thử rất nhanh, nhưng vẫn bắt buộc phải tự chạy thử trên môi trường triển khai thật và kiểm chứng bằng test tự động để kịp thời phát hiện lỗi cũng như tránh rò rỉ thông tin cá nhân trong tài liệu công khai, đồng thời kiểm soát chặt phạm vi để giữ bản phát hành `v1.0` ổn định.
- **`173820_n01_tv2`:** Khi làm sản phẩm cho người cao tuổi, việc lược bớt tính năng thừa và giữ 1 nút bấm rõ ràng, chữ lớn có giá trị hơn việc nhồi nhét giao diện; dùng chung khung giờ uống thuốc giữa Frontend và Backend (`shared/doseTimes.js`) giúp tránh sai lệch hiển thị giữa Web, App Mode và máy chủ.
- **`173820_n01_tv3`:** Khảo sát thực tế giúp kiểm chứng sớm giả định ban đầu (chuyển ưu tiên từ OCR sang cảnh báo trùng hoạt chất và ủy quyền người nhà); giữ ma trận truy vết RTM song song với mã nguồn và kiểm thử E2E trực tiếp trên trình duyệt quan trọng không kém việc viết đặc tả ban đầu.

---

## 3. Kế hoạch cải tiến ưu tiên sau Tuần 15 (Roadmap)

| Thứ tự | Hạng mục cải tiến | Cơ sở / Vấn đề hiện tại | Định hướng xử lý |
|:---:|---|---|---|
| **P1** | Thông báo đẩy nền (Native Push / FCM) trên Android | Giao diện trình duyệt hiện chỉ phát âm báo khi tab/app đang mở; chưa cảnh báo khi khóa màn hình lâu. | Đã có nền Capacitor 7 + trường `pushTokenEncrypted` (AES-256-GCM) ở bảng `devices`; gắn `@capacitor/push-notifications` + Firebase Cloud Messaging. |
| **P2** | Triển khai module Quét ảnh đơn thuốc (2-Tier Hybrid OCR) | Nhập đơn dài nhiều loại thuốc dễ mất thời gian với người chăm sóc lớn tuổi. | Đã hoàn thiện bản thiết kế kỹ thuật sơ khảo tại `docs/superpowers/specs/2026-12-08-prescription-ocr-design.md` (Tesseract.js cục bộ + Gemini Vision fallback khi mờ, đổ vào Đơn nháp có kiểm duyệt). |
| **P3** | Xác nhận đồng bộ mượt hơn sau khi xóa đơn nháp & quản lý nhiều người chăm sóc | Khi xóa đơn nháp ở trang chi tiết có 1 lượt refetch `404` thoáng qua trên mạng; mỗi hồ sơ hiện chỉ hỗ trợ 1 người chăm sóc chính toàn quyền. | Điều hướng trước khi hủy query khi xóa đơn nháp; mở rộng quyền co-caregiver ở phiên bản `v1.1`. |
