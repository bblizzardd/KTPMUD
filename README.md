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
- **Demo trực tuyến:** https://antam-test.onrender.com/ *(triển khai trên Render gói Free — lần mở đầu sau khi server ngủ có thể chờ khoảng 30–60 giây để khởi động lại; video demo 3–5 phút sẽ bổ sung ở Tuần 14).*

## 2. Phạm vi MVP

| Trạng thái | Nội dung |
|---|---|
| ✅ Đã làm | Đăng ký/đăng nhập & phân quyền 3 vai trò (Người chăm sóc, Bệnh nhân, Người được ủy quyền); quản lý hồ sơ bệnh nhân; ghép/thu hồi thiết bị bằng mã 6 số; nhập/lưu nháp/xác nhận/thay thế/xóa/gia hạn đơn thuốc; tìm kiếm danh mục thuốc & cảnh báo trùng hoạt chất; sinh lịch cữ thuốc ±60 phút; xác nhận uống thuốc (trực tuyến & lưu hàng đợi ngoại tuyến), xác nhận hộ, sửa giờ có lịch sử đính chính; cảnh báo thời gian thực qua WebSocket; chỉ số xét nghiệm & lịch tái khám; dựng báo cáo PDF tiếng Việt (7/30/90 ngày); nhật ký thao tác bất biến; bộ mô phỏng thời gian kiểm thử cục bộ; 91 kiểm thử tự động (58 backend + 33 frontend) đạt 95,07% line coverage backend và 86,94% line coverage nghiệp vụ frontend; GitHub Actions CI; báo cáo kiểm thử `docs/Test_Report_v1.md` & kiểm thử chạy sạch theo README; rà soát bảo mật (vá CVE `ws` còn 0 lỗ hổng, thêm `X-Frame-Options: SAMEORIGIN`), tối ưu truy vấn SQLite giảm ~91% thời gian quét bộ lập lịch và xuất báo cáo `docs/BaoCao_BaoMat_HieuNang_T13.md`. |
| 🚧 Đang làm | Bổ sung ảnh chụp màn hình giao diện minh họa vào README nộp bài và chuẩn bị review chéo (Tuần 14). |
| ⬜ Chưa làm | Review chéo mã nguồn của 1 nhóm khác và xử lý góp ý, quay video demo 3–5 phút (Tuần 14), đóng gói bản cuối `v1.0` cùng slide bảo vệ (Tuần 15). |
| 🚫 Ngoài phạm vi | Tích hợp trực tiếp hệ thống HIS/EMR bệnh viện thật; thông báo đẩy native Android/iOS (FCM/APNs); kê đơn hoặc tư vấn y khoa tự động bằng AI; lưu trữ dữ liệu bệnh nhân thật. |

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
  - **Frontend (`frontend/`):** React `^19.0.0`, Vite `^6.0.0`, `lucide-react ^0.468.0`
- **Cấu trúc thư mục chính:**
  - `backend/` — REST API `/api/v1`, WebSocket `/ws/alerts`, bộ lập lịch, dựng PDF, SQLite, kịch bản seed/reset dữ liệu và 58 kiểm thử backend (`backend/test/`).
  - `frontend/` — Giao diện Web App & App/điện thoại mô phỏng (`frontend/src/`), cùng 33 kiểm thử frontend (`frontend/tests/`).
  - `shared/` — Quy tắc khung giờ uống thuốc dùng chung giữa frontend và backend (`shared/doseTimes.js`).
  - `scripts/` — Script điều phối chạy đồng bộ (`scripts/run.mjs`).
  - `docs/` — Tài liệu SRS, đặc tả OpenAPI (`docs/api/openapi.yaml`), sơ đồ C4/UML và hướng dẫn sử dụng chi tiết (`docs/HUONG_DAN_SU_DUNG.md`).
  - `.github/workflows/ci.yml` — Pipeline GitHub Actions chạy kiểm thử và build tự động.

## 4. Cài đặt & cách sử dụng

**Yêu cầu môi trường:** Node.js `22.0.0` trở lên.

```bash
# 1. Cài đặt thư viện cho cả backend và frontend
npm run setup

# 2. Build giao diện và chạy ứng dụng trên cùng 1 cổng (http://127.0.0.1:8080)
npm start

# 3. Chạy toàn bộ 91 kiểm thử tự động (33 frontend + 58 backend)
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

| Tuần | Mục tiêu | Đầu việc chính | Phụ trách (MSSV) | Tiêu chí hoàn thành | Trạng thái |
|:---:|---|---|---|---|:---:|
| 11 | Chốt MVP & nền tảng chất lượng | Đóng băng phạm vi MVP; sửa lỗi chặn luồng chính; hoàn thiện `README.md` 6 mục; thiết lập GitHub Actions CI/test cơ bản (Ch.7); lập backlog Tuần 12–15 trên Issue/Project board | `202413994`, `202414357`, `202414408` | MVP chạy theo README; CI xanh; backlog T12–15 có người phụ trách | ✅ |
| 12 | Kiểm thử & tích hợp | Hoàn thiện unit/integration test cho luồng chính (58 backend + 33 frontend); kiểm thử E2E; chạy thử README trên máy sạch; hoàn thiện Audit Trail/logging (Ch.11); xuất [Test_Report_v1.md](docs/Test_Report_v1.md) | `202413994`, `202414357`, `202414408` | `npm test` chạy 1 lệnh pass 100% (95,07% BE / 86,94% FE coverage); có `docs/Test_Report_v1.md`; luồng chính không lỗi nghiêm trọng | ✅ |
| 13 | Bảo mật, hiệu năng & đánh giá AI | Rà soát bảo mật (RBAC, input validation, rate limit, vá CVE `ws`, không lộ secret); tối ưu điểm nghẽn SQLite (`tickMedication` 3,53ms → 0,31ms); đánh giá AI & rủi ro (Ch.9–10); xuất [BaoCao_BaoMat_HieuNang_T13.md](docs/BaoCao_BaoMat_HieuNang_T13.md) | `202413994`, `202414408` | 0 lỗ hổng `npm audit`; có số liệu hiệu năng & đánh giá AI trong `docs/BaoCao_BaoMat_HieuNang_T13.md` | ✅ |
| 14 | Review chéo & hoàn thiện | Peer review mã nguồn 1 nhóm khác (comment trên PR/Issue); sửa theo góp ý; đóng băng code (code freeze); quay video demo 3–5 phút và bổ sung ảnh chụp giao diện | `202414357`, `202414408`, `202413994` | Đã review chéo & xử lý góp ý; có video demo 3–5 phút; code freeze | ⬜ |
| 15 | Nghiệm thu & bảo vệ | Nộp bản cuối (tag `v1.0`); hoàn thiện báo cáo kỹ thuật, slide bảo vệ và bảng Đã làm/Chưa làm; tổng duyệt demo | `202413994`, `202414357`, `202414408` | Bản `v1.0` + README cuối + video + slide; sẵn sàng bảo vệ | ⬜ |


## 6. Nhóm & tuân thủ

- **Mã nhóm:** `173820_n01` (`CS-5` — `dai_thao_duong`)
- **Thành viên:**
  - `202413994` — Trưởng nhóm, Backend
  - `202414357` — Frontend, UX/UI
  - `202414408` — Business Analysis (BA)
- ✅ **Zero PII/PHI:** Toàn bộ dữ liệu tài khoản, hồ sơ bệnh nhân, đơn thuốc và lịch sử uống thuốc trong dự án đều là dữ liệu synthetic/mô phỏng, không sử dụng thông tin bệnh nhân thật.
- **Công cụ AI đã dùng & phạm vi:** Sử dụng **Gemini 4 Neon** và **GPT 6 - Astra** với phạm vi hỗ trợ viết mã nguồn, sinh bộ kiểm thử tự động và rà soát lỗi; toàn bộ kết quả được nhóm kiểm tra, chạy kiểm thử xác minh và chịu trách nhiệm.
- **Dữ liệu lớn (>10MB):** Không có (tệp dữ liệu danh mục thuốc `backend/src/drugs.json` dung lượng ~6,0 MB, nằm trong giới hạn cho phép).

---

*Tham chiếu thêm: [Hướng dẫn sử dụng chi tiết](docs/HUONG_DAN_SU_DUNG.md) · [Kiểm thử tự động](VERIFICATION.md)*
