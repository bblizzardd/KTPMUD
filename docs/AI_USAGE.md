# Khai báo sử dụng AI (`AI_USAGE`) — An Tâm v1.0

> Tài liệu khai báo minh bạch việc sử dụng công cụ AI tạo sinh trong quá trình phát triển dự án **An Tâm v1.0** (Case study `CS-5: dai_thao_duong`, Nhóm `173820_n01`), tuân thủ Mục VII – Đánh giá cuối kỳ đồ án KTPMUD. Không chứa thông tin nhạy cảm, khóa API, mật khẩu hay dữ liệu cá nhân/bệnh nhân thật.

---

## 1. Tổng hợp công cụ và mô hình AI đã sử dụng

| Công cụ / Nhà cung cấp | Mô hình / Phiên bản | Thành viên sử dụng | Thời điểm sử dụng |
|---|---|---|---|
| Trợ lý lập trình tích hợp IDE (Google / OpenAI) | **Gemini 4 Neon** và **GPT 6 - Astra** | `173820_n01_tv1` (Backend), `173820_n01_tv2` (Frontend), `173820_n01_tv3` (BA / QA) | Tuần 10–15 (`2026-11-10` – `2026-12-20`) |

> **Phạm vi trong sản phẩm (Runtime):** An Tâm v1.0 **không** gọi LLM/AI tạo sinh trong các luồng nghiệp vụ lâm sàng MVP (tính giờ nhắc, ngưỡng `±60 phút`, trạng thái bỏ lỡ, cảnh báo trùng hoạt chất đều dùng luật tất định và tra cứu trực tiếp trên danh mục `backend/src/drugs.json` để loại bỏ rủi ro ảo giác). Phần thiết kế sơ khảo mở rộng OCR ([docs/superpowers/specs/2026-12-08-prescription-ocr-design.md](docs/superpowers/specs/2026-12-08-prescription-ocr-design.md)) được giữ ở mức tài liệu thiết kế tương lai, **chưa tích hợp vào bản nộp `v1.0`**.

---

## 2. Nhiệm vụ được AI hỗ trợ

| Nhóm nhiệm vụ | Thành phần / Tệp liên quan | Cách AI hỗ trợ |
|---|---|---|
| **Phân tích & đối chiếu đặc tả** | `docs/SRS_v1.0.md`, `docs/RTM.md`, `docs/api/openapi.yaml`, `docs/ERD_and_Data_Dictionary.md` | Đối chiếu ma trận truy vết FR/NFR với code thực tế; chuẩn hóa mô tả Data Dictionary từ `backend/src/db.js`. |
| **Sinh khung mã nguồn & vá lỗi** | `backend/src/*.js`, `frontend/src/**/*.jsx`, `shared/doseTimes.js` | Viết boilerplate Express 5 router, Zod schema, query tối ưu SQLite (migration v4 + `openDoses`), vá lỗi lệch đồng hồ online, xử lý endpoint `/api/v1/runtime`, bổ sung chọn đơn vị thuốc (`DOSE_UNITS`). |
| **Sinh kiểm thử tự động & rà soát bảo mật** | `backend/test/*.test.js`, `frontend/tests/*.test.js`, `.github/workflows/ci.yml` | Sinh các ca kiểm thử biên (`±60 phút`, qua nửa đêm `00:30`/`23:30`, tranh chấp đồng thời refresh token/xác nhận, CORS, `drawClinicalReport` HbA1c); chạy và diễn giải `npm audit`. |
| **Tài liệu & kiểm thử E2E** | `README.md`, `docs/Test_Report_v1.md`, `docs/BaoCao_BaoMat_HieuNang_T13.md`, `docs/HDSD An Tâm V1.0.pdf` | Cấu trúc báo cáo Tuần 13, biên soạn hướng dẫn sử dụng người dùng cuối kèm kịch bản chụp ảnh thực tế trên web test. |

---

## 3. Mô tả các nhóm Prompt quan trọng đã sử dụng (đã làm sạch, không chứa PII/secret)

1. **Sinh & hoàn thiện kiểm thử ranh giới thời gian:**  
   *“Dựa trên quy tắc ±60 phút quanh giờ hẹn theo múi giờ UTC+07 và chuỗi xác nhận append-only trong `backend/src/medication.js`, hãy viết các ca kiểm thử ranh giới `-3600001ms`, `-3600000ms`, `+3600000ms`, `+3600001ms` và trường hợp cữ `00:30` / `23:30` vắt qua nửa đêm.”*
2. **Tối ưu hiệu năng bộ lập lịch SQLite:**  
   *“Đo thời gian `tickMedication()` với ~2.500 cữ thuốc trên `node:sqlite`, phân tích `EXPLAIN QUERY PLAN` cho `db.list()` và đề xuất migration bổ sung expression index + prepared statement cache mà không phá vỡ API hiện có.”*
3. **Rà soát bảo mật & chuẩn hóa hướng dẫn người dùng cuối:**  
   *“Rà soát RBAC 3 vai trò (`CAREGIVER`, `PATIENT`, `DELEGATE`), `npm audit`, CORS/headers trong `backend/src/app.js`; viết lại Hướng dẫn sử dụng chỉ hướng tới người dùng cuối trên `https://antam-test.onrender.com/`, kiểm chứng trực tiếp mọi nhãn nút qua trình duyệt.”*

---

## 4. Đầu ra đã sử dụng, chỉnh sửa hoặc loại bỏ

- **Sử dụng & giữ lại:** Khung migration SQLite + expression index (`v4`), 96 ca kiểm thử tự động (`60 backend + 36 frontend`), tối ưu `openDoses()`, phần rà soát header bảo mật `X-Frame-Options: SAMEORIGIN`, bộ tài liệu HDSD v1.0, `Test_Report_v1.md`, `BaoCao_BaoMat_HieuNang_T13.md`.
- **Chỉnh sửa trước khi hợp nhất:**
  - Chỉnh ngưỡng chọn đơn vị trên `PrescriptionEditorPage.jsx` cho phép tối đa `100` đối với đơn vị **`UI`** (Insulin) trong khi giữ `50` cho `viên`, `gói`, `ống`, `ml`.
  - Chỉnh lại bản HDSD v1.0 sau kiểm thử E2E để khớp chính xác tên nút thực tế trên web test (`Lưu nháp và xem lại`, `Đã đi khám`, `Cỡ chữ rất lớn` / `Cỡ chữ lớn`, `<TÊN BỆNH NHÂN> ĐÃ UỐNG RỒI`).
  - Rút ngắn các đoạn mô tả PR và bảng README theo văn phong gọn, bỏ thông tin thừa về cài đặt kỹ thuật trong tài liệu người dùng cuối.
- **Loại bỏ / Hoãn lại ngoài phạm vi `v1.0`:**
  - Loại bỏ toàn bộ nhánh đề xuất triển khai module **OCR đọc ảnh đơn thuốc** khỏi phạm vi code `v1.0` (giữ bản thiết kế sơ khảo `docs/superpowers/specs/2026-12-08-prescription-ocr-design.md` ở nhánh phát triển làm định hướng sau Tuần 15 để bảo đảm ổn định Code Freeze Tuần 14).
  - Loại bỏ các tham chiếu tài liệu về cảm biến đường huyết liên tục (CGM) không thuộc phạm vi nhập liệu thủ công của `v1.0`.

---

## 5. Quy trình kiểm chứng đầu ra AI của nhóm

Mọi thay đổi do AI hỗ trợ đều phải qua **4 bước kiểm chứng** trước khi giữ lại trên nhánh chính:
1. **Đối chiếu hợp đồng kỹ thuật:** So khớp với `docs/SRS_v1.0.md`, `docs/api/openapi.yaml` và `backend/src/db.js`.
2. **Chạy kiểm thử tự động toàn bộ (`npm test`):** Bắt buộc **100% pass** (**36/36** frontend + **60/60** backend = **96/96** ca), kết hợp GitHub Actions CI.
3. **Đo đạc thực chứng:** Chạy `EXPLAIN QUERY PLAN` + benchmark microsecond cho `tickMedication()`, chạy `npm audit` (0 lỗ hổng) và `validate_submission.py`.
4. **Kiểm thử trình duyệt thực tế (E2E):** Tự mở `https://antam-test.onrender.com/` chạy đủ 9 kịch bản (`TC1`–`TC9`), đối chiếu lại từng nhãn nút, payload mạng (`399/400` 2xx) và PDF xuất ra.

---

## 6. Lỗi / hạn chế của AI đã phát hiện trong quá trình làm việc

1. **Dữ liệu đơn mẫu ban đầu thiếu `drugId` (`demo-accounts.js`):** Bản sinh dữ liệu mẫu ban đầu điền tên hoạt chất chung (`Metformin`, `Sitagliptin`) không liên kết với `drugs.json`, khiến cảnh báo trùng hoạt chất không kích hoạt trên đơn mẫu. Nhóm đã phát hiện khi kiểm thử luồng nhập đơn và sửa sang biệt dược thật (`Glucophage 500mg`, `Januvia 100mg`) ở commit `4a2c9ff` / `f210339`.
2. **Lệch đồng hồ thiết bị trên môi trường Cloud Render (`422 INVALID_TAKEN_AT`):** Luồng xác nhận ban đầu mặc định tin hoàn toàn mốc `takenAt` gửi từ trình duyệt, gây từ chối `422` khi đồng hồ client nhanh hơn server vài trăm ms. Nhóm đã sửa bỏ gửi `takenAt` khi trực tuyến và thêm dung sai `<= 5 giây` cho hàng đợi ngoại tuyến (commit `85a2037` / `f5fa2e3`).
3. **Lệch tên nút và định dạng trong tài liệu do AI soạn trước E2E:** Bản nháp HDSD ban đầu trộn hướng dẫn cài đặt dev với hướng dẫn người dùng cuối và ghi sai một số nhãn nút (`Lưu nháp`, `Đánh dấu đã khám`, `nút chữ T`). Nhóm phát hiện trực tiếp khi chạy E2E `TC1`–`TC9` trên web test và yêu cầu chỉnh khớp từng nhãn thực tế.
4. **Cần kiểm soát rò rỉ thông tin trong đề mục công khai:** Một số tài liệu sinh tự động ghi mã số sinh viên vào các file Markdown công khai trên PR; nhóm đã rà soát theo nguyên tắc bảo mật thông tin và ẩn danh vai trò trước khi chốt bản nộp cuối.

---

## 7. Người chịu trách nhiệm cuối cùng cho từng phần

| Mã thành viên (khớp `submission.json`) | Phạm vi chịu trách nhiệm cuối cùng |
|---|---|
| **`173820_n01_tv1`** *(Trưởng nhóm · Backend)* | Kiến trúc backend (`backend/src/*`), schema & migration SQLite (`db.js`), bảo mật/RBAC, tối ưu hiệu năng T13, hợp đồng API và CI/CD. |
| **`173820_n01_tv2`** *(Frontend · UX/UI · Mobile)* | Giao diện React Web/App (`frontend/src/*`), hàng đợi ngoại tuyến, đóng gói Capacitor Android, âm báo và chọn đơn vị thuốc. |
| **`173820_n01_tv3`** *(BA · QA & Tài liệu)* | Khảo sát, SRS/RTM, bộ kiểm thử E2E (`TC1`–`TC9`), Hướng dẫn sử dụng v1.0, báo cáo kiểm thử và tổng hợp phản hồi người dùng. |
