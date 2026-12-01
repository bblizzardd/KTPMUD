# Báo cáo Kiểm thử & Tích hợp v1 (`Test_Report_v1`) — An Tâm v1.0

- **Case study:** `CS-5` (`dai_thao_duong`) — Hệ thống hỗ trợ người chăm sóc theo dõi điều trị ngoại trú đái tháo đường type 2
- **Nhóm:** `173820_n01` (`202413994`, `202414357`, `202414408`)
- **Ngày kiểm thử:** `2026-12-01`
- **Môi trường kiểm thử:** Node.js `v22.22.1` (Ubuntu Linux), SQLite tích hợp (`node:sqlite`), Google Chrome (kiểm thử E2E trên bản triển khai thực tế)
- **Lệnh chạy kiểm thử 1 chạm:** `npm test` (đã tích hợp vào GitHub Actions CI tại `.github/workflows/ci.yml`)

---

## 1. Tổng hợp kết quả kiểm thử tự động

Chạy toàn bộ bộ kiểm thử tự động bằng `npm test` (tương ứng `npm --prefix frontend test && npm --prefix backend test`):

| Phân hệ | Bộ kiểm thử (`node --test`) | Số test | Pass | Fail | Skipped | Thời gian | Trạng thái |
|---|---|---:|---:|---:|---:|---:|:---:|
| **Frontend** (`frontend/tests/`) | `rules.test.js`, `api.test.js`, `notificationSound.test.js` | 33 | 33 | 0 | 0 | ~0,19s | ✅ Đạt |
| **Backend** (`backend/test/`) | `api.test.js`, `clinical.test.js`, `dev-clock.test.js`, `integration-v1.test.js`, `medication.test.js` | 58 | 58 | 0 | 0 | ~8,81s | ✅ Đạt |
| **Tổng cộng** | **8 tệp kiểm thử (tích hợp + nghiệp vụ)** | **91** | **91** | **0** | **0** | **~9,00s** | **✅ 100% Pass** |

### Phạm vi các nhóm ca kiểm thử đã bao phủ
- **Xác thực, phân quyền & phiên làm việc (`api.test.js`, `integration-v1.test.js`, `frontend/tests/api.test.js`):** đăng ký/đăng nhập 3 vai trò (`CAREGIVER`, `PATIENT`, `DELEGATE`), cô lập dữ liệu giữa các người chăm sóc, rotating refresh token dùng 1 lần (kèm kiểm tra tranh chấp đồng thời), giới hạn tần suất đăng nhập, CORS & kiểm soát origin, ghép/thu hồi thiết bị bằng mã 6 số dùng 1 lần.
- **Đơn thuốc, danh mục & lịch cữ thuốc (`medication.test.js`, `frontend/tests/rules.test.js`):** tạo/sửa/xóa/xác nhận/thay thế/gia hạn đơn thuốc, rollback giao dịch khi lỗi audit, cảnh báo trùng hoạt chất từ danh mục `drugs.json`, sinh cữ theo cặp thuốc–buổi với giờ tự chọn và khoảng đúng giờ ±60 phút (kể cả qua nửa đêm 00:30 / 23:30), xác nhận trực tuyến/ngoại tuyến/hộ/đính chính giờ theo chuỗi append-only, chuyển trạng thái `MISSED` và phát cảnh báo 1 lần.
- **Chỉ số lâm sàng, tái khám, PDF & thời gian thực (`clinical.test.js`, `api.test.js`):** nhắc lịch tái khám, chuyển trạng thái quá hẹn, khôi phục job dựng báo cáo PDF (`PROCESSING` -> sẵn sàng), tạo PDF tiếng Việt qua PDFKit, cô lập kênh WebSocket `/ws/alerts` và đóng phiên khi token hết hạn.
- **Công cụ kiểm thử & âm báo (`dev-clock.test.js`, `notificationSound.test.js`):** đồng hồ mô phỏng bắt đầu lúc 06:00 (UTC+07), chỉ tua tiến, tự chạy bộ lập lịch, phát âm thanh nhắc đúng 1 lần khi trình duyệt mở khóa audio và xử lý an toàn khi thiếu Web Audio.

---

## 2. Độ phủ mã nguồn (Code Coverage)

Đo trực tiếp bằng công cụ tích hợp của Node.js (`node --test --experimental-test-coverage`) ngày `2026-12-01` — mục tiêu Tuần 12 đặt ra **≥ 60% module cốt lõi**.

### 2.1. Backend (`backend/src/` và `shared/`) — Trung bình toàn bộ: **95,07% lines / 87,11% branches / 95,07% funcs**

| Module | Line % | Branch % | Funcs % | Ghi chú |
|---|---:|---:|---:|---|
| `src/accounts.js` | 100,00% | 91,47% | 100,00% | Đăng ký, đăng nhập, hồ sơ, người nhà ủy quyền, thiết bị |
| `src/app.js` | 100,00% | 86,79% | 83,33% | Khởi tạo Express, CORS, `/health`, `/api/v1/runtime`, static UI |
| `src/catalog.js` | 100,00% | 66,67% | 100,00% | Nạp & tìm kiếm danh mục thuốc `drugs.json` |
| `src/common.js` | 100,00% | 100,00% | 100,00% | Schema Zod, ngày giờ chuẩn UTC+07, hằng số |
| `src/db.js` | 100,00% | 83,67% | 100,00% | SQLite (`node:sqlite`), transaction, ràng buộc bất biến |
| `src/devtools.js` | 100,00% | 93,75% | 90,00% | Đồng hồ mô phỏng cục bộ (`/dev/clock`) |
| `shared/doseTimes.js` | 100,00% | 100,00% | 100,00% | Khung giờ chuẩn 4 buổi dùng chung FE/BE |
| `src/report-pdf.js` | 97,74% | 71,62% | 100,00% | Dựng báo cáo PDF tiếng Việt bằng PDFKit |
| `src/demo-accounts.js` | 96,23% | 69,23% | 100,00% | Khởi tạo gia đình kiểm thử 3 vai trò |
| `src/medication.js` | 95,92% | 89,19% | 91,00% | Đơn thuốc, sinh cữ, xác nhận, sửa giờ, bộ lập lịch |
| `src/security.js` | 95,69% | 98,67% | 95,00% | JWT, refresh token, mã hóa push token, rate limit |
| `src/clinical.js` | 92,21% | 77,05% | 88,00% | Chỉ số xét nghiệm, lịch tái khám, job báo cáo, audit log |
| `src/realtime.js` | 90,00% | 74,07% | 66,67% | Kênh WebSocket `/ws/alerts` |
| `src/config.js` | 86,00% | 42,86% | 100,00% | Đọc biến môi trường & khóa cục bộ |

### 2.2. Frontend (`frontend/src/` các module nghiệp vụ & API) — Trung bình tập được test: **86,94% lines / 84,27% branches / 70,12% funcs**

| Module | Line % | Branch % | Funcs % | Ghi chú |
|---|---:|---:|---:|---|
| `domain/constants.js` | 100,00% | 100,00% | 100,00% | Hằng số trạng thái, buổi uống, nhãn audit |
| `domain/rules.js` | 95,66% | 88,20% | 92,50% | Luật ±60 phút, trùng hoạt chất, sinh lịch xem trước, tỷ lệ tuân thủ |
| `api/http.js` | 93,10% | 78,38% | 89,47% | HTTP client, tự động làm mới access token, chuẩn hóa lỗi |
| `api/caregiver.js` | 87,83% | 81,82% | 10,20% | Endpoint phía Người chăm sóc |
| `api/errors.js` | 86,05% | 62,50% | 85,71% | Chuẩn hóa thông báo lỗi tiếng Việt |
| `api/device.js` | 80,00% | 75,00% | 28,57% | Endpoint thiết bị bệnh nhân / người được ủy quyền |
| `device/phones.js` | 73,91% | 72,00% | 66,67% | Lưu trữ thiết bị mô phỏng & hàng đợi ngoại tuyến |
| `app/router.js` | 68,97% | 60,00% | 50,00% | Hash router & giữ chế độ `surface=app/web` |
| `lib/text.js`, `lib/time.js` | 63,33% / 59,54% | 66,67% / 85,71% | 20,00% / 44,00% | Định dạng văn bản và thời gian UTC+07 |
| `api/drugs.js`, `app/notificationSound.js` | 37,50% / 36,67% | 100,00% / 70,00% | 0,00% / 57,14% | Tra cứu danh mục thuốc & âm báo Web Audio |

> **Ghi chú trung thực về phạm vi phủ:** Toàn bộ logic nghiệp vụ dùng chung (`shared/`), API client, và lớp xử lý quy tắc nghiệp vụ cốt lõi đều đạt từ 80%–100%. Các component giao diện React (`.jsx` trong `frontend/src/pages/`, `components/`, `device/`) hiện chưa có unit/DOM test (React Testing Library), mà được kiểm thử tích hợp E2E trực tiếp trên trình duyệt.

---

## 3. Kiểm thử tích hợp End-to-End (E2E) & chạy thử README trên thư mục sạch

### 3.1. Kiểm thử cài đặt và chạy sạch theo README (`2026-12-01`)
Trích xuất mã nguồn sạch trực tiếp từ nhánh `main` sang thư mục tạm `/tmp/antam-clean-verify` (không có `node_modules`, `.env` hay file SQLite cũ) và thực thi đúng các bước trong `README.md`:

| Bước kiểm tra | Lệnh thực thi | Kết quả quan sát |
|---|---|---|
| 1. Cài đặt thư viện sạch | `npm run setup` | Cài 89 gói backend (~10s) + 67 gói frontend (~0,8s) thành công |
| 2. Chạy toàn bộ test | `npm test` | **33/33** frontend + **58/58** backend pass, 0 fail |
| 3. Build giao diện production | `npm run build` | Vite build xong trong `1,37s` (`dist/index.html`, CSS, JS) |
| 4. Khởi động server & kiểm tra HTTP | `node backend/src/server.js` (cổng test `18080`) | `GET /health` -> `200 OK`; `GET /api/v1/runtime` -> `200 OK`; `GET /` -> `200 OK` |

### 3.2. Kiểm thử E2E trên trình duyệt (bản triển khai `https://antam-test.onrender.com/`)
Thực hiện kiểm thử trực tiếp trên Google Chrome ngày `2026-12-01`:
- **Tải trang chào mừng & kiểm tra cấu hình runtime:** `GET /api/v1/runtime` trả `200 OK` (`devTools: true`, `testAccounts: true`); hiển thị đủ chuyển đổi Giao diện web/app, 3 vai trò và khối **Đăng nhập nhanh bằng tài khoản demo**.
- **Luồng đăng nhập & Bảng điều khiển Người chăm sóc:** bấm đăng nhập nhanh **Người chăm sóc** (`nguoithan@antam.test`) -> `POST /api/v1/auth/login` (`200 OK`), chuyển hướng `#/tong-quan?surface=web`, hiển thị đúng hồ sơ **Bố (mẫu)** và bảng **Mô phỏng thời gian**.
- **Đơn thuốc mẫu & lịch cữ hôm nay:** hiển thị chuẩn xác **Glucophage 500mg** (`metformin 500 mg`, Sáng 07:00 & Tối 19:00) và **Januvia 100mg** (`sitagliptin 100 mg`, Sáng 07:00) với 2 cữ trong ngày hôm nay và 93 cữ trong kỳ 01/12/2026 – 31/12/2026.
- **Mạng & Console:** 27/27 HTTP request đều trả `200 OK`; 0 console error; WebSocket `wss://antam-test.onrender.com/ws/alerts` bắt tay thành công.

### 3.3. Lỗi tích hợp thực tế đã phát hiện và khắc phục trong Tuần 12
1. **Lỗi 422 `INVALID_TAKEN_AT` khi bệnh nhân xác nhận uống thuốc trên môi trường triển khai từ xa:** do thiết bị gửi `takenAt` theo đồng hồ client (lệch nhẹ so với đồng hồ server khiến `takenAt > now`). **Cách sửa:** khi đang trực tuyến, frontend không tự gửi `takenAt` để backend lấy giờ máy chủ làm chuẩn; đồng thời bổ sung dung sai `<= 5 giây` ở `backend/src/medication.js` cho các xác nhận đồng bộ từ hàng đợi ngoại tuyến.
2. **Trình chặn quảng cáo (uBlock Origin) chặn endpoint `/health` trên trình duyệt thường:** khiến frontend không đọc được cờ `testAccounts` và `devTools`. **Cách sửa:** giữ `/health` cho hạ tầng deploy, đồng thời bổ sung `/api/v1/runtime` ở `backend/src/app.js` và chuyển `fetchHealth()` sang gọi `/api/v1/runtime`.
3. **Đơn thuốc mẫu của tài khoản demo dùng tên hoạt chất chung:** đã chuẩn hóa trong `backend/src/demo-accounts.js` sang biệt dược có `drugId` hợp lệ trong `drugs.json` (**Glucophage 500mg** và **Januvia 100mg**) để tương thích đầy đủ với tính năng cảnh báo trùng hoạt chất.

---

## 4. Kiểm chứng Audit Trail & Logging (Chương 11)

- **Mô hình ghi nhật ký bất biến:** Mọi thao tác quan trọng (đăng ký, đăng nhập, tạo hồ sơ, ghép/thu hồi thiết bị, tạo/sửa/xóa/xác nhận/gia hạn đơn thuốc, xác nhận uống/đính chính giờ, nhắc/bỏ lỡ cữ thuốc, dựng/tải PDF, yêu cầu ghi bị từ chối) đều ghi vào bảng `auditLogs` kèm `id`, `patientId`, `userId`, `actionType`, `targetType`, `targetId`, `status`, `detail`, `timestamp`.
- **Bảo toàn tính bất biến & phạm vi lỗi:** `backend/src/db.js` chặn cập nhật/xóa bản ghi trong `auditLogs` (được kiểm chứng bởi test trong `api.test.js`); các yêu cầu ghi bị từ chối vẫn lưu đúng `patientId`/`targetType` sau rollback để phục vụ truy vết.
- **Tra cứu trên giao diện:** Người chăm sóc lọc được theo người thực hiện, loại thao tác và vai trò tại mục **Nhật ký thao tác**.

---

## 5. Hạn chế đã biết & kế hoạch Tuần 13–14

- **Quan sát nhẹ trên WebSocket:** Ngay sau khi đăng nhập và chuyển route trên React, console có thể ghi nhận 1 cảnh báo đóng sớm kết nối WebSocket trước khi mount hoàn tất ở trang đích; kết nối chính sau đó hoạt động bình thường.
- **Kế hoạch tiếp theo:** Tuần 13 thực hiện rà soát bảo mật chuyên sâu, đo hiệu năng tìm thuốc/tải lịch/dựng PDF và xuất báo cáo bảo mật & hiệu năng; Tuần 14 bổ sung ảnh chụp màn hình vào `report/` và quay video demo 3–5 phút.
