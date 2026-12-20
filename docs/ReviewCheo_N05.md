# Báo cáo Review Chéo — Nhóm N05 (`che_do_an_173820_n05`)

- **Nhóm thực hiện review:** Nhóm N01 (`173820_n01` — `CS-5: dai_thao_duong`, An Tâm v1.0)
- **Nhóm được review (theo phân công lớp `N01 → N05`):** Nhóm N05 (`173820_n05` — `CS-22: che_do_an`, **DietCare**)
- **Nguồn đối chiếu:** Pull Request [#94](https://github.com/fossbk-spec/ktpmud-project/pull/94) trên `fossbk-spec/ktpmud-project` (nhánh `Zeref52:submit/che_do_an-173820_n05`, commit `d1b696c`, thư mục `submissions/che_do_an_173820_n05/`)
- **Ngày thực hiện review:** `20/12/2026`

---

## 1. Tóm tắt đánh giá tổng quan

| Tiêu chí kiểm tra | Mức độ đáp ứng | Nhận xét ngắn gọn |
|---|:---:|---|
| Phạm vi MVP & bản triển khai online | **Tốt** | Có Web/PWA chạy online trên Vercel + Neon, video demo YouTube, tài khoản demo dữ liệu giả lập, kho 176 món Việt / 497 khẩu phần. |
| Kiến trúc, đặc tả SRS/RTM/API | **Khá – Tốt** | Đủ SRS v1.0, RTM, User Stories, BDD, Use Case Specs, OpenAPI 3.0 (39 API); tuy nhiên ERD ảnh còn ở bản 7 bảng trong khi CSDL thực tế đã mở rộng lên 15 bảng. |
| Kiểm thử tự động & CI | **Tốt** | 96/96 test backend (Jest + Supertest trên PostgreSQL thật), phủ 81,64% dòng, CI GitHub Actions xanh; chưa có unit/component test tự động phía Frontend. |
| Bảo mật, hiệu năng & đánh giá AI/OCR | **Tốt** | Rà soát OWASP Top 10 bài bản (`helmet`, CORS whitelist, bcrypt, JWT + `token_version`, rate limit tách riêng login, `audit_logs`); đánh giá OCR trên ảnh tổng hợp và ảnh thật rất trung thực. |
| Tuân thủ quy định nộp bài cuối kỳ (20/12) | **Cần bổ sung gấp** | Còn MSSV thật trong `submission.json` và `BaoCao_BaoMat_DanhGiaAI.md`; thiếu `AI_USAGE.md` riêng, `CONTRIBUTIONS.md`, báo cáo khảo sát ẩn danh, bản báo cáo/slide cuối kỳ (hiện mới ở Tuần 12) và bài review chéo nhóm `N06`. |

---

## 2. Điểm mạnh nổi bật của Nhóm N05

1. **Sản phẩm hoàn thiện tốt cho bài toán dinh dưỡng Việt Nam:**
   - Hỗ trợ tìm kiếm không dấu (`unaccent` trên PostgreSQL), khẩu phần quen thuộc (bát, đĩa, ổ), chỉnh sửa từng thành phần món, lộ trình 5 bước tính BMI (ngưỡng châu Á) / BMR (Mifflin–St Jeor) / TDEE, gợi ý *"Hôm nay ăn gì?"*, cảnh báo vượt ngưỡng và xuất báo cáo PDF (`pdfkit`).
   - Có sẵn bản chạy online (`https://dietcare-n05.vercel.app`), tài khoản demo tách biệt dữ liệu thật và video demo gắn rõ ở đầu `README.md`.
2. **Quy trình kiểm thử backend & CI thực chất:**
   - Bộ **96 ca kiểm thử tự động** chia thành 6 suite (`account-and-pages`, `components`, `custom-foods`, `integration`, `nutrition.unit`, `personal-plan`) chạy trực tiếp trên PostgreSQL trong GitHub Actions CI, đạt **81,64% line coverage** và **88,07% function coverage** (`report/TestReport_final.md`).
3. **Đánh giá AI/OCR khoa học và trung thực:**
   - Nhóm tự xây tập kiểm chứng 20 ảnh nhãn dinh dưỡng tổng hợp (`95,8%` sau quy tắc kiểm tra chéo `4×đạm + 4×carb + 9×béo`) và kiểm chứng thêm trên 5 ảnh nhãn sản phẩm thật tại Việt Nam (đạt `4/20 = 20%`).
   - Dựa trên kết quả thực nghiệm thấp trên ảnh thật, nhóm **quyết định không đưa OCR vào luồng nhập liệu chính v1.0** và công khai rõ giới hạn trong `README.md` và `report/BaoCao_BaoMat_DanhGiaAI.md` — đây là cách xử lý kỹ thuật rất đáng khen.
4. **Cơ chế bảo mật nền tảng được triển khai nghiêm túc:**
   - Kiểm tra `token_version` trong `src/api-gateway/src/middleware/auth.middleware.js` cho phép thu hồi phiên đăng nhập mọi thiết bị tức thì (`SESSION_REVOKED`).
   - Tách riêng `loginLimiter` (`10 lần đăng nhập sai / 15 phút` theo cặp `IP|email`, bỏ qua request thành công) và `registerLimiter` trong `src/api-gateway/src/index.js`; toàn bộ truy vấn SQL dùng tham số `$1, $2...` chống SQL Injection; có ghi `audit_logs`.

---

## 3. Các vấn đề phát hiện & Đề xuất cải thiện (xếp theo mức ưu tiên)

### Mức ưu tiên Cao (cần xử lý ngay trước hạn nộp 20/12)

1. **Gỡ MSSV thật khỏi repository công khai:**
   - **Vị trí:** `submission.json` (mảng `members`) và `report/BaoCao_BaoMat_DanhGiaAI.md` (bảng đầu trang, cột *Phụ trách* ở Mục 7).
   - **Đề xuất:** Thay toàn bộ MSSV bằng mã thành viên ẩn danh dạng `173820_n05_tv1`, `173820_n05_tv2`, `173820_n05_tv3` theo thông báo ngày `20/12/2026` của giảng viên; chỉ đặt bảng đối chiếu Họ tên – MSSV trong phiếu PDF nộp trên MS Teams.
2. **Bổ sung các hồ sơ bắt buộc còn thiếu trong PR #94 (theo Mục III, VI, VII, VIII đề Bài kiểm tra 3):**
   - **Thiếu tệp `AI_USAGE.md` riêng:** Mục 6 trong `report/BaoCao_BaoMat_DanhGiaAI.md` mới có 1 đoạn ngắn (3 dòng), chưa đáp ứng đủ 8 yêu cầu tối thiểu của Mục VII (tên mô hình/phiên bản, thành viên & thời điểm, các prompt quan trọng đã làm sạch, đầu ra dùng/sửa/loại bỏ, hạn chế/lỗi AI đã phát hiện, người chịu trách nhiệm cuối từng phần).
   - **Thiếu bảng phân công/đóng góp (`CONTRIBUTIONS.md`)** và **tệp dữ liệu/báo cáo khảo sát người dùng đã ẩn danh:** `README.md` có nhắc khảo sát 31 phản hồi, nhưng thư mục `report/` hiện chưa có bảng tổng hợp định lượng/định tính hay dữ liệu ẩn danh để kiểm chứng.
   - **Thiếu bài review chéo đúng phân công:** Theo vòng phân công `N05 → N06`, nhóm cần bổ sung tệp `report/ReviewCheo_N06.md`.
   - **Báo cáo và Slide chưa có bản cuối kỳ:** Thư mục `report/` và `slides/` hiện mới có `BaoCao_Tuan12.docx` và `Slide_Tuan12.pptx`, cần cập nhật bản hoàn thiện Tuần 15.

### Mức ưu tiên Trung bình (cải thiện chất lượng kỹ thuật & tính nhất quán)

3. **Đồng bộ sơ đồ ERD với schema triển khai thực tế:**
   - **Vị trí:** `src/database/ERD_Diet_Control_7_Tables.drawio.png` vs `README.md` & `src/api-gateway/src/db/migrate.js`.
   - **Vấn đề:** `README.md` nêu hệ thống có **15 bảng** trên PostgreSQL, nhưng tệp ảnh ERD chỉ mới thể hiện **7 bảng** cơ bản (thiếu các bảng mở rộng như `portions`, `ingredients`, `audit_logs`, `delegations`, bảng lộ trình/cân nặng...).
   - **Đề xuất:** Cập nhật sơ đồ ERD bản đầy đủ khớp 15 bảng triển khai và đối chiếu lại với `report/dac-ta/Data_Dictionary.md`.
4. **Siết chặt cấu hình CORS, giới hạn payload và xử lý múi giờ UTC+7:**
   - **Vị trí:** `src/api-gateway/src/index.js` và `src/database/schema.sql`.
   - **Vấn đề:**
     - `express.json({ limit: '4mb' })` hơi lớn đối với API REST JSON thông thường (tăng nguy cơ tốn RAM khi gặp request xấu); nên hạ về `128kb`–`256kb` cho JSON thường.
     - Regex CORS cho phép mọi miền `https://*.app.github.dev` và `localhost` ngay cả khi chạy production (`index.js` dòng 38–39); nên giới hạn nhánh này chỉ áp dụng khi `NODE_ENV !== 'production'`.
     - `schema.sql` dùng kiểu `TIMESTAMP` (không kèm múi giờ) và trong mục 7 của `BaoCao_BaoMat_DanhGiaAI.md` vẫn còn tồn đọng `BUG-10` (lệch ngày báo cáo ở múi giờ Việt Nam `UTC+7` chưa đánh dấu hoàn thành). Nên chuyển sang `TIMESTAMPTZ` hoặc chuẩn hóa ngày theo `Asia/Ho_Chi_Minh` và bổ sung test chạy với `TZ=Asia/Ho_Chi_Minh` trên CI.
5. **Mở rộng benchmark hiệu năng cho API nghiệp vụ có CSDL & kiểm thử Frontend:**
   - **Vị trí:** `report/TestReport_final.md` và `src/frontend/`.
   - **Vấn đề:** Mục 1 trong `TestReport_final.md` mới benchmark `GET /health` (endpoint tĩnh không truy vấn DB và không qua `authMiddleware`), trong khi mỗi request có JWT thực tế đều chạy thêm 1 query `SELECT token_version FROM users` tới PostgreSQL Neon. Ngoài ra, bộ 96 test mới phủ phía backend, chưa thấy bộ test tự động cho UI/logic phía `src/frontend/`.
   - **Đề xuất:** Bổ sung số liệu đo p95/p99 của các endpoint nghiệp vụ chính (ghi bữa ăn, tổng hợp báo cáo, xuất PDF) trong `TestReport_final.md` (kèm kết quả tìm kiếm món đã đo ở báo cáo bảo mật) và bổ sung unit test Frontend (Vitest/Jest) cho các hàm tính toán/form.
6. **Ghi chú phiên bản rõ ràng giữa các tệp Test Report:**
   - Thư mục `report/` đang giữ 4 tệp (`TestReport_v1.md`, `v2`, `v3`, `TestReport_final.md`) và số liệu giữa `BaoCao_BaoMat_DanhGiaAI.md` (`78 test`, `86%` statements) khác với `TestReport_final.md` (`96 test`, `81,64%` lines). Nên ghi rõ mốc thời gian/commit ở tiêu đề từng tệp để người chấm đối chiếu thuận tiện.

---

## 4. Kết luận review

Dự án **DietCare** của **Nhóm N05** có chất lượng kỹ thuật backend, kiểm thử tự động và cách tiếp cận đánh giá AI/OCR rất tốt và trung thực. Nếu nhóm hoàn tất nhanh 2 hạng mục bắt buộc trước `23:59` ngày `20/12/2026` — **gỡ MSSV khỏi repo công khai** và **bổ sung đủ `AI_USAGE.md`, `CONTRIBUTIONS.md`, báo cáo khảo sát ẩn danh, `report/ReviewCheo_N06.md` cùng bản báo cáo/slide cuối kỳ** — hồ sơ nộp bài sẽ rất chặt chẽ cho buổi bảo vệ.
