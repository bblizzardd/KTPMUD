# Nhật ký Quyết định Kiến trúc & Quản lý Thay đổi (`DECISIONS & ADR`) — An Tâm v1.0

Tài liệu ghi nhận các quyết định kiến trúc cốt lõi (`ADR`) và các thay đổi lớn so với kế hoạch ban đầu ở Tuần 6, kèm phân tích tác động và bằng chứng commit trên kho mã nguồn.

---

## 1. Các Quyết định Kiến trúc quan trọng (ADR)

### ADR-01: Triển khai đơn tiến trình Node.js + SQLite WAL thay vì tách cụm đa dịch vụ
- **Bối cảnh:** Đề tài CS-5 có khối lượng giao dịch vừa phải (gia đình chăm sóc người bệnh) và triển khai demo miễn phí trên Render (`512 MB RAM`), yêu cầu người chấm có thể chạy tái lập bằng `1` lệnh duy nhất.
- **Quyết định:** Gộp phục vụ giao diện build sẵn (`frontend/dist`), REST API (`/api/v1`), WebSocket (`/ws/alerts`), bộ lập lịch 15s và dựng PDF (`PDFKit`) trong 1 tiến trình Express 5 (`backend/src/app.js`), lưu trữ bằng `node:sqlite` bật chế độ WAL (`backend/src/db.js`).
- **Hệ quả:** RSS lúc tải thực tế giữ ở `~223,8 MB` (nằm gọn dưới mức `512 MB` của Render), không phụ thuộc CSDL ngoài, khởi chạy tái lập chỉ với `npm run setup && npm start`. Đánh đổi là giới hạn ở 1 instance (không chạy đa node ngang trừ khi tách Postgres/Redis về sau).

### ADR-02: Mô hình Append-Only cho `confirmations` & `auditLogs` và ngưỡng cố định ±60 phút
- **Bối cảnh:** Trong điều trị ngoại trú đái tháo đường type 2, dữ liệu giờ uống thuốc và thao tác thay đổi đơn là căn cứ lâm sàng quan trọng, không được phép sửa lén hoặc xóa mất dấu vết.
- **Quyết định:**
  1. Khóa `UPDATE` và `DELETE` trực tiếp ở tầng SQLite bằng trigger trên 2 bảng `confirmations` và `auditLogs` (`backend/src/db.js#L35-L39`).
  2. Mọi chỉnh sửa giờ uống tạo bản ghi mới qua `correctsConfirmationId`; mọi thao tác nghiệp vụ (kể cả request thất bại) đều lưu `auditLogs` giữ nguyên `patientId`.
  3. Cố định ngưỡng đúng giờ `±60 phút` (`DEFAULT_MISSED_THRESHOLD = 60` trong `shared/doseTimes.js`) không cho người chăm sóc tùy chỉnh xuống quá thấp để giữ nhất quán quy tắc lâm sàng và hàng đợi ngoại tuyến (nhận trong vòng `72 giờ`).

### ADR-03: Chuẩn hóa giờ nhắc theo buổi tự chọn & xử lý môi trường Cloud/Browser thực tế
- **Bối cảnh:** Trong quá trình kiểm thử thực tế, nhóm phát hiện 3 vấn đề không lường trước ở bản đặc tả Tuần 6:
  1. Người bệnh có thể uống cùng thuốc với giờ khác nhau ở mỗi buổi (hoặc đặt giờ uống riêng khác giờ mặc định của hồ sơ).
  2. Trên Render, lệch đồng hồ client–server vài trăm mili-giây gây lỗi `422 INVALID_TAKEN_AT` khi bệnh nhân bấm xác nhận trực tuyến.
  3. Trình duyệt bật trình chặn quảng cáo (uBlock Origin) chặn nhầm URL `/health` khiến frontend không nhận được trạng thái demo (`testAccounts`, `devTools`).
- **Quyết định:**
  - Dùng chung module `shared/doseTimes.js` cho phép chọn giờ riêng theo từng buổi (`times`) nằm trong khung giờ hợp lệ của buổi.
  - Bỏ gửi `takenAt` từ client khi trực tuyến để backend tự ghi giờ server; thêm dung sai `<= 5 giây` cho hàng đợi ngoại tuyến (`85a2037`, `f5fa2e3`).
  - Bổ sung endpoint `/api/v1/runtime` song song `/health` (`88ed45a`).

### ADR-04: Chọn phạm vi phát hành `v1.0` (bọc Android Capacitor, đơn vị thuốc, HbA1c `4,0–6,2%`) và hoãn OCR sang sau Tuần 15
- **Bối cảnh:** Đến Tuần 14 (Code Freeze), nhóm đánh giá tính khả thi của mở rộng **OCR đọc ảnh đơn thuốc** (đã soạn xong bản thiết kế sơ khảo `docs/superpowers/specs/2026-12-08-prescription-ocr-design.md` ở commit `d3727b1`). Tuy nhiên, đơn thuốc thực tế có biến thể nhiều bệnh viện và phụ thuộc API ngoài hoặc gói ngôn ngữ OCR lớn.
- **Quyết định:**
  - Hoàn thiện trước phần nền tảng cần thiết thực tế trong `v1.0`: đóng gói **App Android bằng Capacitor 7** kết nối Render (`d7dda75`, `92725b5`, `43904a8`), bổ sung **chọn đơn vị thuốc** (`viên`, `UI`, `gói`, `ống`, `ml` ở `d3727b1`) và chuẩn hóa khoảng tham chiếu **HbA1c `4,0 – 6,2 %`** trên báo cáo PDF (`027e38d`).
  - **Không đưa code OCR vào nhánh phát hành `v1.0`** tại hạn 20/12 để tránh phát sinh lỗi biên và rủi ro lệ thuộc API ngoài lúc chấm/bảo vệ; giữ tài liệu thiết kế sơ khảo OCR làm hạng mục cải tiến ưu tiên trong lộ trình sau Tuần 15.

---

## 2. Tổng hợp các thay đổi lớn so với kế hoạch Tuần 6 (Câu 3)

| Thay đổi so với thiết kế Tuần 6 | Nguyên nhân phát sinh | Tác động đến Phạm vi / Kiến trúc / Tiến độ / Chất lượng | Cách kiểm soát & Bằng chứng Commit |
|---|---|---|---|
| **1. Tách luồng Tài khoản Bệnh nhân/Ủy quyền song song Ghép mã 6 số + Mất mạng 72h** | Phản hồi thực tế khi triển khai trải nghiệm web test: người dùng muốn đăng nhập nhanh bằng email trên trình duyệt mà không bắt buộc thao tác ghép mã thiết bị mỗi lần kiểm thử, nhưng vẫn phải giữ ràng buộc bảo mật. | - **Kiến trúc/DB:** Migration v2 & v3 bổ sung bảng `patientAccounts` (kèm partial unique index cho bệnh nhân & người được ủy quyền) trong `db.js`.<br>- **Chất lượng:** Mở rộng bộ test `api.test.js` và `integration-v1.test.js` phủ cả 2 luồng xác thực. | Kiểm soát qua schema Zod chặt (đăng ký bệnh nhân vẫn bắt buộc mã 6 số hợp lệ từ người chăm sóc) + bộ test tự động.<br>Commit: `4a2c9ff`, `611ec1b`, `52190b6`. |
| **2. Bổ sung đóng gói Android Capacitor 7 + Chọn đơn vị thuốc + Chỉnh HbA1c `4,0–6,2%`** | Nhu cầu thực tế dùng trên điện thoại Android cho người chăm sóc và thực tế đơn đái tháo đường có thuốc tiêm Insulin (`UI`), gói, ống, ml chứ không chỉ riêng `viên`. | - **Phạm vi:** Thêm lớp vỏ `frontend/android/` kết nối trực tiếp backend Render, thêm dropdown `DOSE_UNITS` và nâng giới hạn nhập `UI` lên `100`.<br>- **Kiến trúc:** Giữ nguyên backend API (đã có sẵn trường `unit`), bổ sung cho phép origin Capacitor trong `config.js`.<br>- **Chất lượng:** Tăng bộ kiểm thử lên **96/96 ca pass** (`60 BE + 36 FE`). | Kiểm tra CI và bổ sung unit test cho từng thay đổi (CORS Capacitor, `HbA1c 4,0 – 6,2 %`, validation `UI` vs `viên`) + E2E QA `TC1`–`TC9`.<br>Commits: `d7dda75`, `92725b5`, `43904a8`, `027e38d`, `d3727b1`, `f904d45`. |
| **3. Tối ưu truy vấn SQLite (Migration v4) & Hoãn module OCR sang backlog sau `v1.0`** | Rà soát Tuần 13 phát hiện `tickMedication()` quét toàn bảng `doses` tăng tuyến tính theo lịch sử; đồng thời Tuần 14 cần giữ code ổn định, không đưa tính năng AI OCR rủi ro cao sát hạn Code Freeze. | - **Hiệu năng/Chất lượng:** `tickMedication()` giảm **91,2%** thời gian (`3,53ms -> 0,31ms`); `npm audit` về `0` lỗ hổng.<br>- **Phạm vi/Tiến độ:** Giữ đúng tiến độ đóng băng code Tuần 14, không ảnh hưởng ổn định của 96 ca kiểm thử hiện có. | Ghi nhận nguyên nhân & đo đạc trước/sau trong `BaoCao_BaoMat_HieuNang_T13.md`; tài liệu thiết kế OCR tách riêng ở `docs/superpowers/specs/` chưa kích hoạt vào app.<br>Commits: `c2aa3d6`, `f904d45`. |
