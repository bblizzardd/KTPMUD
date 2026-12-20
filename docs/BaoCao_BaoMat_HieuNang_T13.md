# Báo cáo Bảo mật, Hiệu năng & Đánh giá AI (Tuần 13) — An Tâm v1.0

- **Case study:** `CS-5` (`dai_thao_duong`) — Hệ thống hỗ trợ người chăm sóc theo dõi điều trị ngoại trú đái tháo đường type 2
- **Nhóm:** `173820_n01` (`173820_n01_tv1`, `173820_n01_tv2`, `173820_n01_tv3`)
- **Ngày thực hiện:** `2026-12-02`
- **Môi trường kiểm tra:** Node.js `v22.22.1`, SQLite (`node:sqlite` WAL), Express `^5.1.0`, React `^19.0.0`

---

## 1. Rà soát bảo mật & khắc phục lỗ hổng (Chương 11)

Nhóm tiến hành rà soát toàn bộ mã nguồn Backend/Frontend theo 4 nhóm kiểm soát: phân quyền, xác thực & phiên, kiểm tra đầu vào & bảo vệ dữ liệu, và quản lý khóa/thư viện phụ thuộc.

### 1.1. Bảng kiểm tra bảo mật mã nguồn & cấu hình

| Hạng mục | Cơ chế cài đặt thực tế | Vị trí mã nguồn / Kiểm chứng | Trạng thái |
|---|---|---|---|
| **Phân quyền 3 vai trò (RBAC)** | Tách middleware `ctx.caregiver`, `ctx.device`, `ctx.confirmationActor`; mọi thao tác theo hồ sơ gọi `ctx.patientAccess(req, patientId)` kiểm tra `patient.caregiverId === req.actor.id`. | `backend/src/security.js`, test cô lập tài khoản trong `api.test.js` & `integration-v1.test.js` | ✅ Đạt |
| **Thu hồi quyền tức thì** | Thu hồi thiết bị (`active: false`) hoặc xóa ủy quyền người nhà (`delegate.active = false`) chặn ngay truy cập và refresh token ở lần gọi tiếp theo. | `backend/src/security.js` (`accountEnabled`, `authenticateDeviceOrAccount`), `integration-v1.test.js` | ✅ Đạt |
| **Mật khẩu & mã hóa** | Băm mật khẩu bằng `scrypt` (salt 16 byte ngẫu nhiên + so sánh bằng `timingSafeEqual`); token thiết bị & refresh token lưu dạng băm `SHA-256`; push token mã hóa `AES-256-GCM`. | `backend/src/security.js` | ✅ Đạt |
| **JWT & Rotating Refresh Token** | Access token JWT `HS256` ngắn hạn (900 giây), gắn `iss`/`aud`; refresh token dùng một lần (`used: true` trong transaction) phát hiện tái sử dụng và chống tranh chấp đồng thời. | `backend/src/security.js`, `backend/src/accounts.js`, `api.test.js` | ✅ Đạt |
| **Chống dò mật khẩu (Rate Limit)** | Giới hạn `20` lần thử/phút trên các route công khai; chuẩn hóa khóa theo `req.route?.path` để tránh lách bằng chữ hoa/thường hoặc dấu `/` cuối URL. | `backend/src/accounts.js` (`publicRateLimit`), `medication.test.js` | ✅ Đạt |
| **Bảo mật WebSocket (`/ws/alerts`)** | Kiểm tra `Origin` khi nâng cấp kết nối; xác thực bằng frame đầu tiên (không truyền token lên URL); tự đóng phiên `4401` khi hết hạn token; giới hạn payload `8192` bytes. | `backend/src/realtime.js`, `api.test.js` | ✅ Đạt |
| **Kiểm tra đầu vào (Input Validation)** | Mọi body, params UUID và query đều parse qua schema `Zod` với `.strict()` (từ chối trường lạ); giới hạn payload JSON `128kb`; truy vấn SQLite tham số hóa hoàn toàn (chống SQL Injection). | `backend/src/common.js`, `accounts.js`, `medication.js`, `clinical.js`, `db.js` | ✅ Đạt |
| **Bảo vệ HTTP Header & CORS** | Bật `X-Content-Type-Options: nosniff`, `Cache-Control: no-store`, `Referrer-Policy: no-referrer`, kiểm tra `CORS_ORIGINS` chặt chẽ. **Mới bổ sung:** `X-Frame-Options: SAMEORIGIN` chống clickjacking nhưng vẫn giữ xem trước PDF cùng origin. | `backend/src/app.js` | ✅ Đã siết chặt |
| **Tính bất biến Audit Log & Xác nhận** | Trigger SQLite `BEFORE UPDATE` / `BEFORE DELETE` chặn sửa/xóa trên `auditLogs` và `confirmations`; yêu cầu thất bại vẫn giữ ngữ cảnh `patientId` để truy vết. | `backend/src/db.js`, `api.test.js`, `medication.test.js` | ✅ Đạt |
| **Quản lý Secret & Tài khoản demo** | Bắt buộc có `JWT_SECRET` (≥ 32 ký tự) và `TOKEN_ENCRYPTION_KEY` (64 ký tự hex) khi `NODE_ENV=production`; tài khoản `testAccount: true` tự khóa khi tắt `ENABLE_TEST_ACCOUNTS`; không commit `.env`. | `backend/src/config.js`, `security.js`, `.gitignore` | ✅ Đạt |

### 1.2. Kết quả quét lỗ hổng thư viện phụ thuộc (`npm audit`) & khắc phục

- **Phát hiện trước khi sửa (`2026-12-02`):**
  - Frontend (`npm --prefix frontend audit`): `0` lỗ hổng.
  - Backend (`npm --prefix backend audit --omit=dev`): phát hiện **1 lỗ hổng mức Cao (High)** trong thư viện `ws` (`8.0.0 - 8.22.2`) — **CVE/Advisory `GHSA-37g9-w4hg-h9qr`** (*Memory exhaustion DoS via unbounded automatic pong responses*).
- **Hành động khắc phục:**
  - Chạy `npm --prefix backend audit fix` để nâng cấp gói `ws` trong `backend/package-lock.json`.
  - Chạy kiểm tra lại `npm --prefix backend audit --omit=dev` và `npm --prefix frontend audit`: **0 lỗ hổng** trên cả hai phân hệ.
  - Chạy lại toàn bộ `npm test && npm run build`: **91/91** kiểm thử tự động (33 frontend + 58 backend) đạt 100% tại mốc Tuần 13 *(đến bản đóng băng Tuần 14–15 mở rộng thành **96/96** ca: 60 backend + 36 frontend, 0 fail)*.

---

## 2. Đo đạc & tối ưu hiệu năng điểm nghẽn

### 2.1. Phương pháp & kịch bản đo
- **Quy mô dữ liệu thử nghiệm:** Danh mục thuốc đầy đủ **19.828 biệt dược** (`backend/src/drugs.json`, ~6,0 MB); tạo giả lập **10 hồ sơ bệnh nhân × 90 ngày** (tổng **2.523 cữ thuốc**, phần lớn là cữ lịch sử đã hoàn tất `TAKEN` và 10 cữ `SCHEDULED` hiện hành).
- **Các tác vụ đo:**
  1. Tìm kiếm danh mục thuốc (`searchCatalogDrugs`, trung bình và P95 trên 100 truy vấn).
  2. Chu kỳ quét bộ lập lịch nền (`tickMedication`, chạy định kỳ mỗi 15 giây).
  3. Dựng tệp báo cáo PDF (`tickClinical` với `PDFKit`) cho cả 3 kỳ **7 ngày, 30 ngày, 90 ngày**.
  4. Bộ nhớ tiến trình (`RSS`, `Heap Used`).

### 2.2. Điểm nghẽn phát hiện được & giải pháp tối ưu
1. **Điểm nghẽn ở `tickMedication()` và `applyMedicationTimingPolicy()` (`backend/src/medication.js`):**
   - Trước tối ưu, mỗi 15 giây bộ lập lịch gọi `ctx.db.list('doses')` để tải và `JSON.parse` **toàn bộ** bảng `doses` (bao gồm cả hàng nghìn cữ lịch sử `TAKEN`/`MISSED`/`CANCELLED`), rồi mới lọc trong JavaScript.
   - Đồng thời, trong `backend/src/db.js`, phương thức `list()` dùng toán tử `IS ?` (khiến SQLite bỏ qua expression index) và gọi `sql.prepare(...)` lặp lại ở mỗi truy vấn mà chưa cache statement.
2. **Tối ưu đã cài đặt:**
   - Thêm migration v4 trong `backend/src/db.js` tạo 3 expression index cho các cột lọc tần suất cao: `doses_status_idx`, `alerts_dedup_idx`, `prescriptions_status_idx`.
   - Thêm cache `prepared statement` (`stmts = new Map()`) và chuyển toán tử lọc không-null sang `=` để trình tối ưu SQLite sử dụng trực tiếp index.
   - Bổ sung hàm `openDoses(ctx)` trong `backend/src/medication.js` chỉ truy vấn các cữ còn mở (`SCHEDULED`, `PENDING`) thay vì quét toàn bảng lịch sử.
   - Xác minh kế hoạch thực thi bằng `EXPLAIN QUERY PLAN`: `SEARCH doses USING INDEX doses_status_idx (<expr>=?)`.

### 2.3. Bảng so sánh hiệu năng Trước vs Sau tối ưu

| Chỉ số đo (Node.js v22.22.1) | Trước tối ưu | Sau tối ưu | Mức cải thiện / Đánh giá |
|---|---:|---:|---|
| **Thời gian chạy `tickMedication()` — Trung bình** *(2.523 cữ)* | `3,53 ms` | **`0,31 ms`** | **Nhanh hơn ~11,4 lần** (giảm 91,2% thời gian quét) |
| **Thời gian chạy `tickMedication()` — P95** *(2.523 cữ)* | `6,29 ms` | **`0,21 ms`** | **Nhanh hơn ~30 lần**, không tăng tuyến tính theo lịch sử cũ |
| **Tìm kiếm danh mục 19.828 thuốc** *(TB / P95 trên 100 truy vấn)* | `0,66 ms / 1,24 ms` | `0,66 ms / 1,23 ms` | Đã tối ưu sẵn bằng chỉ mục RAM (`SEARCH_INDEX`), đáp ứng < 2 ms |
| **Dựng báo cáo PDF (7 / 30 / 90 ngày)** | `72,99 / 49,88 / 56,03 ms` | `64,93 / 50,79 / 62,70 ms` | Hoàn thành dưới 70 ms/báo cáo |
| **Bộ nhớ tiến trình (RSS / Heap Used)** | `237,1 MB / 60,0 MB` | **`223,8 MB / 57,9 MB`** | Nằm gọn trong giới hạn 512 MB RAM của gói Free Render |

---

## 3. Đánh giá sử dụng AI, giới hạn & rủi ro (Chương 9–10)

### 3.1. Trong sản phẩm An Tâm v1.0 (MVP)
- **Quyết định kiến trúc không dùng LLM trong luồng lâm sàng MVP:** Theo đặc tả CS-5 (`dai_thao_duong`), toàn bộ nghiệp vụ nhắc uống thuốc, tính ngưỡng đúng hạn `±60 phút`, chuyển trạng thái bỏ lỡ, và cảnh báo trùng hoạt chất đều chạy bằng **luật tất định (deterministic rules)** và đối chiếu chính xác trên **19.828 thuốc** trong `drugs.json` — loại bỏ hoàn toàn rủi ro *ảo giác (hallucination)* khi xử lý liều thuốc cho người cao tuổi.

### 3.2. Đánh giá công cụ AI hỗ trợ phát triển phần mềm
- **Công cụ sử dụng:** **Gemini 4 Neon** và **GPT 6 - Astra** (hỗ trợ viết mã nguồn, sinh kiểm thử tự động, rà soát lỗi tích hợp và chuẩn hóa tài liệu).
- **Quy trình kiểm chứng đầu ra AI:** Mọi đoạn mã hoặc cấu hình do AI đề xuất đều được kiểm soát bằng: (1) rà soát thủ công theo đặc tả OpenAPI/SRS, (2) chạy toàn bộ kiểm thử tự động (`npm test` — 91/91 tại Tuần 13, 96/96 ở bản đóng băng `v1.0`), và (3) kiểm thử E2E trên trình duyệt tại `https://antam-test.onrender.com/` (chi tiết xem [AI_USAGE.md](AI_USAGE.md)).
- **Giới hạn & lỗi thực tế do AI/mẫu sinh dữ liệu từng gặp và cách khắc phục:**
  - *Trường hợp 1:* Trong `demo-accounts.js`, cấu hình đơn mẫu ban đầu sử dụng tên hoạt chất chung (`Metformin`, `Sitagliptin`) không gắn `drugId` khiến kiểm tra trùng hoạt chất không phát huy tác dụng; nhóm đã rà lại và chuẩn hóa sang biệt dược thực có trong `drugs.json` (`Glucophage 500mg`, `Januvia 100mg`).
  - *Trường hợp 2:* Khi triển khai lên môi trường Cloud (Render), đồng hồ thiết bị lệch nhẹ so với máy chủ gây lỗi `422 INVALID_TAKEN_AT`; nhóm đã sửa để máy chủ tự ghi mốc giờ khi trực tuyến và bổ sung dung sai `<= 5 giây` cho hàng đợi ngoại tuyến.

### 3.3. Đánh giá rủi ro cho hướng mở rộng module OCR đơn thuốc (định hướng sau bản đóng băng `v1.0`)
- **Mục tiêu dự kiến:** Bổ sung tính năng đọc ảnh đơn thuốc (đơn in và viết tay) ở phần mở rộng để giảm thao tác nhập tay cho người chăm sóc.
- **Các rủi ro nhận diện & biện pháp giảm thiểu bắt buộc:**
  1. *Nhận diện sai tên thuốc, hàm lượng hoặc buổi uống (đặc biệt chữ viết tay bác sĩ):* bắt buộc áp dụng mô hình **Human-in-the-loop** — kết quả OCR chỉ điền sẵn vào form **Đơn nháp (`DRAFT`)**, kết hợp khớp mờ (fuzzy matching) với `drugs.json` và đánh dấu các dòng độ tin cậy thấp để người chăm sóc đối chiếu trước khi xác nhận.
  2. *Rò rỉ PII/PHI từ ảnh đơn thuốc:* xử lý ảnh trên bộ nhớ tạm (in-memory), không lưu trữ ảnh gốc xuống ổ đĩa hoặc cơ sở dữ liệu; chỉ dùng ảnh đơn thuốc giả lập (synthetic) để đánh giá thực nghiệm.
  3. *Chi phí & độ trễ API ngoài:* giới hạn kích thước ảnh, áp dụng rate-limit cho endpoint OCR, giữ khóa API trong biến môi trường phía backend và tách lớp gọi mô hình để kiểm thử độc lập bằng mock.
