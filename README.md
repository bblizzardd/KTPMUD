# An Tâm v1.0 — dai_thao_duong_173820_n01

> Hệ thống hỗ trợ người chăm sóc theo dõi điều trị ngoại trú cho bệnh nhân cao tuổi mắc đái tháo đường type 2 (Case Study 5 — Nhóm `173820_n01`, môn Kỹ thuật phần mềm ứng dụng, ĐHBK Hà Nội).

## 1. Giới thiệu sản phẩm

- **Tên sản phẩm:** An Tâm v1.0
- **Case study:** `CS-5` (`dai_thao_duong`)
- **Bài toán & người dùng đích:** Bệnh nhân cao tuổi điều trị ngoại trú đái tháo đường type 2 (tham chiếu quy trình Khoa Nội tiết – ĐTĐ, BV Hữu Nghị) thường phải uống nhiều loại thuốc theo các khung giờ khác nhau, dễ quên cữ hoặc nhầm thuốc giữa các lần tái khám. Hệ thống phục vụ 3 vai trò: **Người chăm sóc chính**, **Bệnh nhân** và **Người nhà được ủy quyền**.
- **5 tính năng chính của MVP:**
  1. Quản lý đa hồ sơ người bệnh, phân quyền 3 vai trò (JWT + refresh token luân phiên) và ghép/thu hồi thiết bị bằng mã 6 số dùng một lần (hiệu lực 5 phút).
  2. Nhập đơn thuốc từ danh mục biệt dược (`drugs.json`), tự động phát hiện cảnh báo trùng hoạt chất, sinh lịch cữ thuốc theo giờ tự chọn trong từng buổi và hỗ trợ tiếp tục đơn sau tái khám.
  3. Nhắc uống thuốc và xác nhận đúng giờ (±60 phút quanh giờ hẹn), hỗ trợ xác nhận hộ, sửa giờ có lưu chuỗi lịch sử đính chính bất biến (append-only), lưu tạm ngoại tuyến và đồng bộ lại khi có mạng.
  4. Cảnh báo bỏ lỡ thời gian thực qua WebSocket (`/ws/alerts`), ghi nhận chỉ số xét nghiệm, quản lý lịch tái khám và xuất báo cáo PDF tổng hợp kỳ 7, 30 hoặc 90 ngày.
  5. Nhật ký thao tác bất biến (Audit Trail) ghi nhận mọi hành động và hỗ trợ lọc, tra cứu chi tiết.
- **Demo trực tuyến:** https://antam-test.onrender.com/ *(triển khai trên Render gói Free — lần mở đầu sau khi server ngủ có thể chờ khoảng 30–60 giây để khởi động lại).*
- **Video demo (3–5 phút):** https://drive.google.com/file/d/1Y4semb01UsVnJ-gFVZvJf52Q9cEjS8LV/view?usp=sharing

### Ảnh chụp giao diện minh họa

| Màn hình Đăng nhập (3 vai trò) | Tổng quan Người chăm sóc |
| :---: | :---: |
| ![Đăng nhập](docs/screenshots/01_dang_nhap.png) | ![Tổng quan](docs/screenshots/02_tong_quan.png) |

| Quản lý Đơn thuốc | Lịch cữ thuốc theo ngày |
| :---: | :---: |
| ![Đơn thuốc](docs/screenshots/04_don_thuoc.png) | ![Lịch cữ thuốc](docs/screenshots/07_lich_cu_thuoc.png) |

| Xuất Báo cáo PDF (7/30/90 ngày) | Giao diện Bệnh nhân tối giản |
| :---: | :---: |
| ![Báo cáo PDF](docs/screenshots/09_bao_cao_pdf.png) | ![Giao diện Bệnh nhân](docs/screenshots/12_giao_dien_benh_nhan.png) |

## 2. Phạm vi MVP

| Trạng thái | Nội dung |
|---|---|
| ✅ Đã làm | Đăng ký/đăng nhập & phân quyền 3 vai trò (Người chăm sóc, Bệnh nhân, Người được ủy quyền); quản lý hồ sơ bệnh nhân; ghép/thu hồi thiết bị bằng mã 6 số; nhập/lưu nháp/xác nhận/thay thế/xóa/gia hạn đơn thuốc với hỗ trợ chọn đơn vị (`viên`, `UI`, `gói`, `ống`, `ml`) và tìm kiếm danh mục `drugs.json` (19.828 biệt dược) kèm cảnh báo trùng hoạt chất tất định; sinh lịch cữ thuốc ±60 phút; xác nhận uống thuốc (trực tuyến & lưu hàng đợi ngoại tuyến 72 giờ), xác nhận hộ, sửa giờ có lịch sử đính chính bất biến (append-only); cảnh báo thời gian thực qua WebSocket (`/ws/alerts`); chỉ số xét nghiệm & lịch tái khám; dựng báo cáo PDF tiếng Việt (7/30/90 ngày, khoảng tham chiếu HbA1c `4,0 – 6,2 %`); nhật ký thao tác bất biến; bộ mô phỏng thời gian kiểm thử; đóng gói ứng dụng Android (`Capacitor 7`) kết nối bản triển khai trực tuyến; **96/96 kiểm thử tự động** (`60 backend + 36 frontend`, độ phủ `95,07%` BE / `86,94%` FE) & GitHub Actions CI; rà soát bảo mật (`0` CVE) & tối ưu SQLite (`tickMedication` `3,53 ms → 0,31 ms`, [BaoCao_BaoMat_HieuNang_T13.md](docs/BaoCao_BaoMat_HieuNang_T13.md)); kiểm thử E2E 9 kịch bản (`TC1`–`TC9`, `399/400` 2xx) trên `https://antam-test.onrender.com/`; Hướng dẫn sử dụng người dùng cuối ([HDSD An Tâm V1.0.pdf](docs/HDSD%20An%20T%C3%A2m%20V1.0.pdf), [Huong_Dan_Su_Dung_An_Tam_v1.0.docx](docs/Huong_Dan_Su_Dung_An_Tam_v1.0.docx)) & 12 ảnh chụp giao diện; khảo sát dùng thử MVP (`n = 6`, điểm `9,33/10`, [Survey_MVP_Results.md](docs/Survey_MVP_Results.md)); review chéo Nhóm N05 ([ReviewCheo_N05.md](docs/ReviewCheo_N05.md)); video demo 3–5 phút; khai báo AI ([AI_USAGE.md](docs/AI_USAGE.md)) và bảng đóng góp ([CONTRIBUTIONS.md](docs/CONTRIBUTIONS.md)). |
| ⬜ Chưa làm *(lộ trình sau `v1.0`)* | Thông báo đẩy nền Native Android Local Notifications / FCM qua kênh Alarm ưu tiên cao (P1 — hiện v1.0 dùng Web Audio API khi mở app/tab); tối ưu thêm cỡ chữ mặc định ≥ 24px & tương phản WCAG AAA trên màn hình điện thoại nhỏ (P1); triển khai module quét ảnh đơn thuốc 2-Tier Hybrid OCR đổ vào Đơn nháp có kiểm duyệt (P2 — mới hoàn thiện thiết kế sơ khảo tại `docs/superpowers/specs/2026-12-08-prescription-ocr-design.md`, chủ động hoãn ngoài bản đóng băng `v1.0`); hỗ trợ đa người chăm sóc chính `co-caregiver` (P3). |
| 🚫 Ngoài phạm vi | Tích hợp trực tiếp hệ thống HIS/EMR bệnh viện thật; kê đơn hoặc tư vấn y khoa tự động bằng AI/LLM trong luồng lâm sàng; kết nối cảm biến đường huyết liên tục (CGM); lưu trữ dữ liệu bệnh nhân thật (PII/PHI). |

## 3. Kiến trúc & công nghệ

```mermaid
flowchart LR
  User["Người chăm sóc / Bệnh nhân / Người được ủy quyền"] --> UI["React 19 + Vite 6 Web & App UI"]
  UI --> API["Express 5 REST API (/api/v1) & WebSocket (/ws/alerts)"]
  API --> Worker["Bộ lập lịch cữ thuốc & Dựng PDF (PDFKit)"]
  API --> DB[("SQLite (node:sqlite)")]
  Worker --> DB
  API --> Catalog["Danh mục thuốc (drugs.json)"]
```

- Sơ đồ kiến trúc C4 chi tiết đã được lưu trong kho tài liệu: [C1 System Context](docs/architecture/C1_System_Context.png) và [C2 Container](docs/architecture/C2_Container.png).
- **Công nghệ & phiên bản:**
  - **Runtime:** Node.js `>= 22.0.0` (sử dụng `node:sqlite`, `node:test`)
  - **Backend (`backend/`):** Express `^5.1.0`, Zod `^4.1.0`, Jose `^6.1.0` (JWT), `ws ^8.18.0`, PDFKit `^0.17.2`
  - **Frontend (`frontend/`):** React `^19.0.0`, Vite `^6.0.0`, `lucide-react ^0.468.0`, Capacitor `^7.6.11` (hỗ trợ đóng gói Android)
- **Cấu trúc thư mục chính:**
  - `backend/` — REST API `/api/v1`, WebSocket `/ws/alerts`, bộ lập lịch, dựng PDF, SQLite, kịch bản seed/reset dữ liệu và 60 kiểm thử backend (`backend/test/`).
  - `frontend/` — Giao diện Web App, ứng dụng Android (Capacitor) & điện thoại mô phỏng (`frontend/src/`), cùng 36 kiểm thử frontend (`frontend/tests/`).
  - `shared/` — Quy tắc khung giờ uống thuốc dùng chung giữa frontend và backend (`shared/doseTimes.js`).
  - `scripts/` — Script điều phối chạy đồng bộ (`scripts/run.mjs`).
  - `docs/` — Tài liệu SRS, đặc tả OpenAPI (`docs/api/openapi.yaml`), ERD & Data Dictionary (`docs/ERD_and_Data_Dictionary.md`), quyết định kiến trúc (`docs/DECISIONS.md`), sơ đồ C4/UML, báo cáo kiểm thử (`docs/Test_Report_v1.md`), báo cáo bảo mật T13 (`docs/BaoCao_BaoMat_HieuNang_T13.md`), khai báo AI (`docs/AI_USAGE.md`), phân công đóng góp (`docs/CONTRIBUTIONS.md`), khảo sát MVP (`docs/Survey_MVP_Results.md`) và hướng dẫn sử dụng (`docs/HDSD An Tâm V1.0.pdf`, `docs/HUONG_DAN_SU_DUNG.md`).
  - `.github/workflows/ci.yml` — Pipeline GitHub Actions chạy kiểm thử và build tự động.

## 4. Cài đặt & cách sử dụng

**Yêu cầu môi trường:** Node.js `22.0.0` trở lên.

```bash
# 1. Cài đặt thư viện cho cả backend và frontend
npm run setup

# 2. Build giao diện và chạy ứng dụng trên cùng 1 cổng (http://127.0.0.1:8080)
npm start

# 3. Chạy toàn bộ 96 kiểm thử tự động (36 frontend + 60 backend)
npm test
```

**Các chế độ chạy bổ sung:**
- **Phát triển có tải lại nóng (hot reload):** chạy `npm run dev` để mở Vite ở `http://127.0.0.1:5173` (tự chạy kèm backend ở cổng `8080`).
- **Kiểm thử nhiều máy qua LAN:** chạy `npm run start:lan` (hoặc `.\AnTam.cmd lan` trên Windows) để mở cổng `8081` với cơ sở dữ liệu riêng `backend/data/lan-test`.
- **Chạy nhanh trên Windows:** nhấp đúp `AnTam.cmd`.
- **Dữ liệu demo đầy đủ 45 ngày (`demo@antam.vn` / `AnTam@2026`):** tắt máy chủ rồi chạy `npm --prefix backend run reset-demo`.

**Tài khoản mẫu (synthetic) tích hợp sẵn:**

Có thể dùng thử trực tiếp bản demo trực tuyến tại https://antam-test.onrender.com/ bằng 3 nút đăng nhập nhanh (Người chăm sóc / Bệnh nhân / Người được ủy quyền), hoặc chạy cục bộ trên máy:

Khi chạy cục bộ (`NODE_ENV` khác `production`), hệ thống tự tạo sẵn 3 tài khoản kiểm thử (mật khẩu chung `123456`) dùng chung hồ sơ **Bố (mẫu)** và đơn thuốc mẫu (**Glucophage 500mg** uống 07:00 Sáng & 19:00 Tối; **Januvia 100mg** uống 07:00 Sáng):

| Vai trò | Email | Mật khẩu | Chức năng chính |
|---|---|---|---|
| Người chăm sóc (người thân) | `nguoithan@antam.test` | `123456` | Quản lý hồ sơ, đơn thuốc, xem lịch cữ, xác nhận hộ, xuất PDF |
| Bệnh nhân | `benhnhan@antam.test` | `123456` | Xem lịch uống thuốc hôm nay và bấm xác nhận đã uống |
| Người được ủy quyền | `uyquyen@antam.test` | `123456` | Xem cùng lịch và xác nhận hộ khi bệnh nhân đã uống |

> Ở chế độ cục bộ, mỗi lần khởi động backend đồng hồ mô phỏng bắt đầu lúc **06:00 (UTC+07)** và có bảng **Mô phỏng thời gian** ở góc dưới bên trái màn hình Người chăm sóc (tự tắt khi `NODE_ENV=production`).

**Kịch bản sử dụng:**
1. *Kịch bản 1 — Ghép thiết bị & tự xác nhận uống thuốc (có thử mất mạng):* Đăng nhập vai trò Người chăm sóc (`nguoithan@antam.test`) → vào **Hồ sơ & thiết bị → Tạo mã 6 số** → nhập mã trên điện thoại mô phỏng (hoặc đăng nhập `benhnhan@antam.test`) → mở **Mô phỏng thời gian → Tới cữ tiếp theo** → điện thoại báo nhắc, bật thử chế độ mất mạng rồi bấm **TÔI ĐÃ UỐNG RỒI** → bật mạng lại để xác nhận tự đồng bộ và đổi trạng thái cữ thành **Đã uống**.
2. *Kịch bản 2 — Bỏ lỡ cữ thuốc, cảnh báo thời gian thực & xác nhận hộ / sửa giờ:* Tại màn hình Người chăm sóc, bấm **Skip quá giờ** trên bảng mô phỏng để tua qua hạn +60 phút của cữ chưa uống → chuông cảnh báo WebSocket phát trên giao diện Người chăm sóc và thiết bị người được ủy quyền → mở **Lịch cữ thuốc**, bấm **Xác nhận hộ** hoặc **Sửa giờ → Lưu** → kiểm tra bản ghi được lưu trong **Lịch sử sửa giờ** và **Nhật ký thao tác**.
3. *Kịch bản 3 — Thêm đơn thuốc & phát hiện trùng hoạt chất:* Vào **Đơn thuốc → Thêm đơn thuốc**, chọn 2 biệt dược chứa cùng hoạt chất (ví dụ `Panfor SR 500mg` và `DH-Metglu 850` từ danh sách gợi ý), nhập ngày kê, ngày bắt đầu, ngày tái khám và giờ uống → bấm **Lưu nháp và xem lại** → hệ thống hiển thị cảnh báo trùng hoạt chất metformin → **Xác nhận đơn** để thay thế đơn cũ và hủy các cữ tương lai chưa diễn ra của đơn cũ.
4. *Kịch bản 4 — Tiếp tục đơn sau tái khám & ghi chỉ số xét nghiệm:* Mở chi tiết đơn hiện hành, chọn **Tiếp tục đơn sau tái khám** và nhập ngày hẹn mới để nối tiếp lịch cữ thuốc; vào **Chỉ số & tái khám** để ghi nhận kết quả xét nghiệm và theo dõi nhắc lịch tái khám.
5. *Kịch bản 5 — Tạo báo cáo PDF & tra cứu Nhật ký thao tác:* Vào **Báo cáo**, chọn kỳ 7/30/90 ngày → bấm **Tạo báo cáo** → chọn **Xem** hoặc **Tải PDF**; vào **Nhật ký thao tác** lọc theo người thực hiện hoặc loại thao tác để kiểm tra toàn bộ lịch sử bất biến.

## 5. Hướng phát triển Tuần 11–15

| Tuần | Mục tiêu | Đầu việc chính | Phụ trách | Tiêu chí hoàn thành | Trạng thái |
|:---:|---|---|---|---|:---:|
| 11 | Chốt MVP & nền tảng chất lượng | Đóng băng phạm vi MVP; sửa lỗi chặn luồng chính; hoàn thiện `README.md` 6 mục; thiết lập GitHub Actions CI/test cơ bản (Ch.7); lập backlog Tuần 12–15 trên Issue/Project board | `173820_n01_tv1..3` | MVP chạy theo README; CI xanh; backlog T12–15 có người phụ trách | ✅ |
| 12 | Kiểm thử & tích hợp | Hoàn thiện unit/integration test cho luồng chính (58 backend + 33 frontend, mở rộng thành 96/96 ở T14); kiểm thử E2E; chạy thử README trên máy sạch; hoàn thiện Audit Trail/logging (Ch.11); xuất [Test_Report_v1.md](docs/Test_Report_v1.md) | `173820_n01_tv1..3` | `npm test` chạy 1 lệnh pass 100% (95,07% BE / 86,94% FE coverage); có `docs/Test_Report_v1.md`; luồng chính không lỗi nghiêm trọng | ✅ |
| 13 | Bảo mật, hiệu năng & đánh giá AI | Rà soát bảo mật (RBAC, input validation, rate limit, vá CVE `ws`, không lộ secret); tối ưu điểm nghẽn SQLite (`tickMedication` 3,53ms → 0,31ms); đánh giá AI & rủi ro (Ch.9–10); xuất [BaoCao_BaoMat_HieuNang_T13.md](docs/BaoCao_BaoMat_HieuNang_T13.md) | `173820_n01_tv1`, `173820_n01_tv3` | 0 lỗ hổng `npm audit`; có số liệu hiệu năng & đánh giá AI trong `docs/BaoCao_BaoMat_HieuNang_T13.md` | ✅ |
| 14 | Review chéo & hoàn thiện | Đóng băng code trên nhánh `main` (gồm Android Capacitor, chọn đơn vị thuốc, HbA1c `4,0–6,2%`); bổ sung 12 ảnh chụp giao diện & [HDSD An Tâm V1.0.pdf](docs/HDSD%20An%20T%C3%A2m%20V1.0.pdf); hoàn thiện E2E QA (`TC1`–`TC9`); review chéo Nhóm N05 ([ReviewCheo_N05.md](docs/ReviewCheo_N05.md)) | `173820_n01_tv1..3` | Code freeze (`96/96` test đạt, E2E pass); có ảnh chụp giao diện, HDSD v1.0 & `ReviewCheo_N05.md` | ✅ |
| 15 | Nghiệm thu & bảo vệ | Chốt bản cuối `v1.0`; hoàn thiện khảo sát MVP (`n = 6`, [Survey_MVP_Results.md](docs/Survey_MVP_Results.md)), [AI_USAGE.md](docs/AI_USAGE.md), [ERD_and_Data_Dictionary.md](docs/ERD_and_Data_Dictionary.md), [DECISIONS.md](docs/DECISIONS.md), [CONTRIBUTIONS.md](docs/CONTRIBUTIONS.md), video demo 3–5 phút, báo cáo cuối kỳ & slide bảo vệ | `173820_n01_tv1..3` | Bản `v1.0` + README cuối + video demo + hồ sơ nộp PR #92 & Bài KT3; sẵn sàng bảo vệ | ✅ |


## 6. Nhóm & tuân thủ

- **Mã nhóm:** `173820_n01` (`CS-5` — `dai_thao_duong`)
- **Thành viên (mã ẩn danh khớp `submission.json`; bảng đối chiếu Họ tên – MSSV nộp riêng trên MS Teams):**
  - **`173820_n01_tv1`** — Trưởng nhóm, Backend & Hạ tầng
  - **`173820_n01_tv2`** — Frontend, UX/UI & Mobile
  - **`173820_n01_tv3`** — Business Analysis (BA), QA & Tài liệu
- ✅ **Zero PII/PHI:** Toàn bộ dữ liệu tài khoản, hồ sơ bệnh nhân, đơn thuốc và lịch sử uống thuốc trong dự án đều là dữ liệu synthetic/mô phỏng, không sử dụng thông tin bệnh nhân thật.
- **Công cụ AI đã dùng & phạm vi:** Sử dụng **Gemini 4 Neon** và **GPT 6 - Astra** với phạm vi hỗ trợ viết mã nguồn, sinh bộ kiểm thử tự động và rà soát lỗi; toàn bộ kết quả được nhóm kiểm tra, chạy kiểm thử xác minh và chịu trách nhiệm (chi tiết xem [docs/AI_USAGE.md](docs/AI_USAGE.md)).
- **Dữ liệu lớn (>10MB):** Không có (tệp dữ liệu danh mục thuốc `backend/src/drugs.json` dung lượng ~6,0 MB, nằm trong giới hạn cho phép).

---

*Tham chiếu thêm: [Khai báo sử dụng AI](docs/AI_USAGE.md) · [ERD & Data Dictionary](docs/ERD_and_Data_Dictionary.md) · [Quyết định kiến trúc](docs/DECISIONS.md) · [Phân công & Đóng góp](docs/CONTRIBUTIONS.md) · [Khảo sát MVP](docs/Survey_MVP_Results.md) ([CSV](docs/survey_mvp_responses_anonymized.csv)) · [Review chéo N05](docs/ReviewCheo_N05.md) · [Hướng dẫn sử dụng](docs/HDSD%20An%20T%C3%A2m%20V1.0.pdf) · [Kiểm thử tự động](VERIFICATION.md)*
