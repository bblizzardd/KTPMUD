# Thiết kế tính năng Quét ảnh đơn thuốc (2-Tier Hybrid OCR) — An Tâm v1.0

**Ngày:** 08/12/2026  
**Trạng thái:** Chờ người dùng phê duyệt  
**Phạm vi:** Nhánh `main` — Backend (`backend/`) và Frontend (`frontend/`, gồm Web App + Capacitor Android)

---

## 1. Mục tiêu và Lý do (Intent & Why)

Hiện tại người chăm sóc phải nhập tay toàn bộ đơn thuốc ngoại trú trên `PrescriptionEditorPage.jsx`, dễ tốn thời gian và dễ sai sót khi nhập nhiều thuốc dài ngày.  
Mục tiêu của tính năng là cho phép người chăm sóc chọn hoặc chụp ảnh **đơn thuốc in của bệnh viện** để hệ thống trích xuất tự động tên thuốc, hàm lượng, liều lượng, buổi uống, hướng dẫn và số ngày uống, **chỉ điền sẵn vào form Đơn nháp (`DRAFT`)** phục vụ kiểm duyệt (**Human-in-the-loop**).

---

## 2. Phạm vi: Goals, Non-Goals và Anti-Goals

### Goals
- Hỗ trợ chụp ảnh bằng camera hoặc chọn ảnh có sẵn (`JPEG`, `PNG`, `WEBP`) ngay trong màn hình `Thêm đơn thuốc` / `Sửa đơn nháp` trên cả Web lẫn Capacitor Android.
- Tự động nhận diện **2 tầng ngầm (Silent Auto-Fallback)**:
  - **Tầng 1 (Local):** Chạy hoàn toàn trên thiết bị bằng `Tesseract.js (vie+eng)` + bộ tách đơn in bệnh viện + đối chiếu danh mục `drugs.json` qua API.
  - **Tầng 2 (Cloud Fallback):** Khi kết quả Tầng 1 bị mờ, thiếu trường hoặc bất thường, tự động chuyển ảnh sang Backend gọi **Gemini API Free Tier (Vision)** trích xuất JSON có cấu trúc.
- Chuẩn hóa thuốc về danh mục `drugs.json` (19.828 thuốc) để gắn đúng `drugId`, tự kích hoạt cảnh báo **trùng hoạt chất** sẵn có và giữ nguyên tên tự do kèm nhãn nhắc kiểm tra cho thuốc chưa có trong danh mục.
- Người dùng cuối chỉ nhìn thấy **1 luồng đơn giản, thống nhất**, không phải tự chọn engine OCR hay thấy thông báo kỹ thuật phân tầng.

### Non-Goals
- Không tự động gọi `Xác nhận đơn` hay sinh lịch nhắc mà chưa có thao tác kiểm tra của người chăm sóc.
- Không cam kết đọc chính xác chữ viết tay bác sĩ hoặc đơn quá rách/mất chữ.
- Không lưu ảnh đơn thuốc gốc xuống ổ đĩa, SQLite hoặc log.
- Không xây dựng giao diện cắt ảnh (crop) riêng trong phiên bản v1 *(nếu người dùng tự cắt vùng danh sách thuốc trước khi chọn ảnh thì độ chính xác càng cao)*.
- Không áp dụng OCR cho phiếu xét nghiệm hay chỉ số sức khỏe ở phạm vi này.

### Anti-Goals
- Không để lọt liều vô lý từ lỗi OCR (ví dụ `1.00 Viên` bị đọc nhầm thành `100 Viên`) mà không bị phát hiện hoặc gắn cảnh báo.
- Không để lộ `GEMINI_API_KEY` ra frontend/client hay log/response lỗi.
- Không nâng giới hạn `express.json({ limit: '128kb' })` toàn cục của Express; chỉ mở riêng limit nhị phân cho endpoint OCR.

---

## 3. Ràng buộc hệ thống & Dữ liệu thực nghiệm

- **Hạ tầng triển khai:** Render Free Tier (~512 MB RAM), Node.js `>=22`, Express 5, SQLite nội bộ (`antam.sqlite`). Do RAM máy chủ hạn chế, Tầng 1 đặt ở **phía client (trình duyệt / WebView Android)** nhằm giữ tải RAM backend gần bằng 0.
- **Chi phí vận hành:** **\$0** (dùng `Tesseract.js` miễn phí hoàn toàn cho Tầng 1 + Gemini API Free Tier cho Tầng 2 khi cần).
- **Bảo mật & PHI:** Tuân thủ khuyến nghị Mục 3.3 trong `docs/BaoCao_BaoMat_HieuNang_T13.md`: xử lý ảnh trên RAM (in-memory), không ghi đĩa, không lưu DB; hiển thị nhắc nhở gọn cho người dùng tránh chụp phần họ tên/CCCD/số điện thoại, và chỉ dùng dữ liệu giả lập khi demo với gói Gemini Free.
- **Kích thước dữ liệu danh mục:** `drugs.json` nặng ~6,3 MB nên giữ nguyên trên backend, không tải toàn bộ file xuống client.
- **Cấu trúc Đơn nháp & đơn vị thuốc:** Mỗi item trong form có `unitsPerDose` chung cho các `slots` được chọn (`[MORNING, NOON, AFTERNOON, EVENING]`) và trường `unit` (đang được `medication.js` hỗ trợ tối đa 50 ký tự, nhưng `PrescriptionEditorPage.jsx` hiện đang cố định `viên`). Nếu một thuốc có liều khác nhau theo buổi (ví dụ: Sáng 1 viên, Tối 0.5 viên), OCR tách thành các item riêng theo từng mức liều để giữ nguyên schema DB/OpenAPI; đồng thời bổ sung chọn đơn vị đơn giản (`viên`, `UI`, `gói`, `ống`, `ml`) trên giao diện và cập nhật kiểm tra trùng hoạt chất sao cho cùng một `drugId` chia nhiều cữ không lệch buổi sẽ không bị báo trùng nhầm.

### Kết quả thực nghiệm nền (Spike Benchmark 08/12/2026)
Chạy thử `tesseract.js@7.0.0 (vie+eng)` trên 2 mẫu đơn in BV Hữu Nghị do người dùng cung cấp:
- **Ảnh 2 rõ (PNG `1024×320`):** `374 ms`, độ tin cậy trung bình **89%**. Tách đúng **5/5 thuốc**, đúng 100% buổi uống, số viên (`1`), số ngày (`30`), ghi chú (`Uống sau bữa ăn`), và khớp **4/4 thuốc** có trong `drugs.json` (`Coversyl 5mg`, `DH-Metglu XR 1000`, `Lipvar 10`, `Sitagibes 100`; riêng `Diosce` chưa có trong `drugs.json`).
- **Ảnh 1 hơi mờ (JPG `1024×330`):** `371 ms`, độ tin cậy trung bình **80%**. Tách được 3 dòng nhưng dính lỗi OCR kinh điển: `5mg` → `Smg` (làm trượt tìm kiếm `Coversyl 5mg`), `1000mg` → `1000mp`, và `Sáng 1.00 Viên` mất dấu chấm → **`Sáng 100 Viên`**.
- **Bài học tiền xử lý:** Phóng to + tăng tương phản mạnh cố định trên ảnh đã rõ làm `5mg` biến thành `Smg` (giảm độ khớp danh mục), vì vậy **không áp dụng sharpen/contrast gắt đại trà**, chỉ co ảnh khi kích thước quá lớn.

---

## 4. Các phương án đã cân nhắc & Phương án chọn

| Phương án | Mô tả ngắn | Đánh đổi | Quyết định |
| :--- | :--- | :--- | :--- |
| **PA1. Chỉ Gemini Vision Free Tier** | Mọi ảnh đều gửi thẳng backend → Gemini Vision API. | Chính xác cao nhất, nhưng ảnh nào cũng tốn quota ngày gói Free (~20–500 RPD tùy model) và luôn gửi ảnh ra ngoài. | Không chọn |
| **PA2. Chỉ Tesseract.js cục bộ** | 100% chạy client, không dùng AI ngoài. | Miễn phí tuyệt đối và giữ ảnh 100% nội bộ, nhưng ảnh hơi mờ/chữ nghiêng (như Ảnh 1) sai số liệu và tên thuốc đáng kể. | Không chọn |
| **PA3. Hybrid 2 tầng tự động ngầm (Local → Gemini)** | Client chạy `Tesseract.js` + fuzzy match trước; chỉ khi **Quality Gate** báo mờ/bất thường mới âm thầm gọi Gemini backend. | Tiết kiệm tối đa quota Free (~70–80% ảnh rõ không chạm AI), vẫn cứu được ảnh mờ/mẫu viện khác, và cung cấp số liệu so sánh 2 mô hình cho đồ án. | **ĐƯỢC CHỌN** |

---

## 5. Thiết kế chi tiết

*(Chú thích nguồn quyết định: các mục gắn **[User]** là yêu cầu người dùng đã chốt; các mục gắn **[Call]** là đề xuất kỹ thuật của nhóm thiết kế để tránh mơ hồ khi lập kế hoạch.)*

### 5.1. Trải nghiệm người dùng cuối trên `PrescriptionEditorPage.jsx`
- **[User]** Chỉ mở luồng quét mượt 1 bước cho **đơn in bệnh viện**; tự động chuyển Tầng 2 trong im lặng nếu ảnh mờ (end-user không cần biết về Tầng 1/Tầng 2; chỉ developer xem log/console nội bộ mới thấy).
- **[User]** Cho phép chọn **đơn vị đơn giản** ngay trên từng dòng thuốc của form (`PrescriptionEditorPage.jsx`): dropdown gọn gồm **`viên`** (mặc định), **`UI`** (dành cho bút/lọ Insulin), **`gói`**, **`ống`**, **`ml`** — truyền thẳng vào trường `unit` đã có sẵn ở Backend mà không cần đổi schema DB.
- **[Call]** Đặt nút **`Quét ảnh đơn thuốc`** trên thanh đầu form của `PrescriptionEditorPage.jsx` (chế độ tạo mới hoặc đang sửa đơn `DRAFT`), nhận tệp ảnh bằng **`<input type="file" accept="image/jpeg,image/png,image/webp" />`** (cố ý **không** đặt `capture="environment"` để trên trình duyệt di động và Capacitor Android người dùng được chọn **máy ảnh HOẶC thư viện ảnh có sẵn** mà không cần cài thêm plugin native nặng; đồng thời thêm quyền `<uses-permission android:name="android.permission.CAMERA" />` vào `AndroidManifest.xml`).
- **[Call]** Hiển thị 1 dòng chú thích ngắn dưới nút quét: *"Chỉ nên chụp phần danh sách thuốc, tránh chụp họ tên hay giấy tờ tùy thân. Vui lòng kiểm tra lại toàn bộ đơn nháp trước khi xác nhận."*
- **[Call]** Trạng thái tải duy nhất trung tính: `"Đang đọc đơn thuốc..."` (không hiển thị tên engine hay thông báo chuyển tầng cho người dùng cuối).
- **[Call]** Quy tắc gộp dữ liệu vào form đang mở:
  - Nếu form hiện tại còn trống (1 dòng trống chưa nhập tên thuốc), **điền đè** trực tiếp danh sách thuốc vừa đọc; nếu người dùng đã nhập dở thuốc, **hỏi xác nhận nhẹ** (`Thay thế danh sách hiện tại` hoặc `Thêm vào cuối danh sách`) để không mất công nhập tay.
  - Nếu đơn có `"Uống trong N ngày"` (lấy `max(N)` hợp lý trong khoảng `1..365`) và ô `Ngày tái khám` đang trống, tự gợi ý `nextVisitDate = startDate + N ngày` (kèm dòng ghi chú nhỏ cho người dùng kiểm tra lại).
- **[Call]** Đánh dấu kiểm duyệt (**Human-in-the-loop**):
  - Dòng khớp được `drugId` từ `drugs.json`: điền biệt dược chuẩn; để người dùng rà lại tự nhiên.
  - Dòng không khớp `drugId` (ví dụ `Visdazul`, `Diosce`) hoặc bị `needsReview: true`: gắn viền/nhãn cảnh báo màu hổ phách ngay tại dòng đó (ví dụ: `"Chưa có trong danh mục — kiểm tra tên & hoạt chất"` hoặc `"Cần kiểm tra lại số lượng / buổi uống"`).
- **[Call]** **Quy tắc tách liều không báo trùng hoạt chất nhầm:** Cập nhật cả `detectDuplicateIngredients` (`frontend/src/domain/rules.js`) và `medicationWarnings` (`backend/src/medication.js`) để khi cùng một `drugId` được tách thành nhiều dòng ở các `slots` **không giao nhau** (ví dụ: Sáng 1 viên và Tối 0.5 viên), hệ thống **không** báo cảnh báo trùng hoạt chất nhầm; vẫn giữ cảnh báo nếu cùng `drugId` lặp lại cùng `slot`, hoặc hai `drugId` khác nhau chứa cùng hoạt chất.
- **[Call]** **Telemetry chỉ dành cho Developer (ẩn hoàn toàn với End-User):** Không ghi thông tin kỹ thuật Tầng 1/Tầng 2 vào `auditLogs` hiển thị trên `AuditPage.jsx`. Thông số chẩn đoán (`tier`: `local`/`cloud`, `reason`, `confidence`, `elapsedMs`, `itemCount`, `matchedCount`) chỉ được ghi ra `console.debug` ở client, `console.info` có cấu trúc ở server, và trường `meta` trong JSON trả về của endpoint OCR.

### 5.2. Tầng 1 — Xử lý cục bộ trên Client (`Tesseract.js` + Parser + Quality Gate)
- **[Call]** Lazy-load `tesseract.js` chỉ khi người dùng nhấn `Quét ảnh đơn thuốc` (không làm phình kích thước bundle ban đầu khi mở trang Auth/Tổng quan). Reuse `worker` trong phiên để lần quét thứ 2 chạy dưới ~0,5 giây.
- **[Call]** **Tiền xử lý ảnh nhẹ trước khi OCR (Canvas):**
  - Chỉ resize theo tỷ lệ nếu chiều dài/rộng vượt quá `1800px` (giúp ổn định RAM trên điện thoại và kích thước upload nếu phải fallback).
  - Tạo bản **grayscale nhẹ (không boost contrast mạnh)** phục vụ Tầng 1; đồng thời chuẩn bị sẵn Blob JPEG nén (`max width 1600px`, quality `0.85`, bảo đảm `< 1.8 MB`) từ ảnh gốc để gửi sang Tầng 2 nếu rớt Quality Gate.
- **[Call]** **Bộ tách đơn in (`prescriptionParser.js` thuần JS để chạy test trên Node):**
  - Tách theo định dạng phổ biến của bệnh viện (`STT + Tên hoạt chất (Biệt dược, Hàm lượng) + Tổng số lượng` và dòng phụ chỉ định `Sáng/Trưa/Chiều/Tối X.XX Viên, ... Uống trong N ngày`).
  - Hỗ trợ fallback theo dòng đơn có tên thuốc kèm số lượng/buổi uống cho các mẫu không ngoặc đơn.
  - Bóc thêm chỉ số `"Tổng khoản: N"` nếu có để đối chiếu số lượng dòng thuốc đã tách.
  - Tự chia 1 thuốc thành nhiều dòng `Draft` nếu các buổi trong cùng dòng có liều khác nhau (ví dụ `Sáng 1 Viên, Tối 0.5 Viên`), làm tròn/khớp bước `0.5` theo `DOSE_QUANTITY_STEP`, và chuẩn hóa đơn vị (`Viên`/`v` → `viên`, `UI`/`IU`/`đơn vị` → `UI`, `gói`, `ống`, `ml`, mặc định `viên`).
  - Bắt ghi chú cách dùng thường gặp (`Uống sau bữa ăn`, `Uống trước bữa ăn`, `Uống lúc đói`, v.v.) vào `instruction`.
- **[Call]** **Cổng chất lượng (Quality Gate — quyết định tự gọi Tầng 2):** Tầng 1 chỉ được xem là **ĐẠT** khi thỏa mãn TẤT CẢ các điều kiện sau; vi phạm **bất kỳ** điều kiện nào → âm thầm gọi Tầng 2:
  1. `meanConfidence >= 85` (dựa trên ngưỡng đo thực tế giữa Ảnh 1 đạt 80% và Ảnh 2 đạt 89%).
  2. `items.length >= 1`, và nếu ảnh đọc được `"Tổng khoản: N"` (với `1 <= N <= 20`) thì `items.length === N`.
  3. Mọi item đều có ít nhất 1 `slot` hợp lệ (`MORNING`, `NOON`, `AFTERNOON`, `EVENING`).
  4. Mọi item đều có `unitsPerDose` chia hết cho `0.5` và nằm trong ngưỡng hợp lý **theo từng đơn vị**: `viên`/`gói`/`ống` từ `0.5` đến `10`; `UI` từ `1` đến `100` (cho Insulin); `ml` từ `0.5` đến `50` *(chặn triệt để lỗi `Sáng 100 Viên` mà không chặn nhầm đơn Insulin `UI`)*.
  5. Mọi dòng có tên thuốc chứa ngoặc đơn hoặc có ký tự hàm lượng nhưng **chưa khớp được `drugId`** sau bước gọi `POST /api/v1/drugs/match` **nếu tên đó bị lỗi ký tự OCR rõ** (ví dụ `Smg`, `0mp`, ký tự lạ) — hoặc tổng tỷ lệ khớp danh mục quá thấp (`0%` khi đơn có từ 2 thuốc trở lên).

### 5.3. Chuẩn hóa danh mục thuốc (`backend/src/catalog.js`) & Batch Match API
- **[Call]** Bổ sung hàm `matchCatalogDrug(ctx, { rawName, brandHint, genericHint, strengthHint })` vào `backend/src/catalog.js` và endpoint xác thực **stateless** `POST /api/v1/drugs/match` (yêu cầu token `CAREGIVER`, không yêu cầu `patientId`, không ghi `auditLogs` kỹ thuật, nhận mảng tối đa 25 thuốc, tổng payload `< 16 KB` nằm gọn trong giới hạn 128 KB):
  - **Bước 1 (Exact/Prefix chuẩn hóa):** Chuẩn hóa chuỗi (bỏ dấu tiếng Việt, thường hóa), tách `brandHint` nếu có dạng `Hoạt chất (Biệt dược, Hàm lượng)`.
  - **Bước 2 (Sửa lỗi ký tự OCR phổ biến trên hàm lượng/tên):** Tạo ứng viên sửa có kiểm soát cho các cụm cuối kiểu `Smg -> 5mg`, `S0mg -> 50mg`, `mp -> mg`, `lmg -> 1mg`, `O -> 0` cạnh số. (Kiểm nghiệm ngay trên Ảnh 1: `Coversyl Smg` → `Coversyl 5mg` khớp ngay!)
  - **Bước 3 (Bounded Fuzzy Match an toàn):** Chỉ khớp mờ (Levenshtein `<= 1` với tên 5–8 ký tự, `<= 2` với tên >= 9 ký tự) theo **tên biệt dược gốc**, **BẮT BUỘC đồng thời thỏa**: cùng số hàm lượng (nếu có số trong tên/hint, ví dụ `5mg` không được khớp nhầm `10mg`, `100` không được khớp nhầm `50`), **và nếu có `genericHint` thì hoạt chất đầu mục khớp phải chứa hoặc khớp tương đồng với `genericHint`** (chặn cứng việc ép khớp nhầm thuốc ngoài danh mục như `Visdazul` hay `Diosce` vào một biệt dược khác tên tương tự).
- **[Call]** Giữ `matchScore` / `matchedBy` (`exact`, `ocr_normalized`, `fuzzy`, `unmatched`) để UI quyết định có gắn nhãn `needsReview` trên dòng thuốc hay không.

### 5.4. Tầng 2 — API Backend & Gemini Vision Free Tier
- **[Call]** **Endpoint:** `POST /api/v1/patients/:patientId/prescriptions/ocr`
  - **Phân quyền:** `ctx.caregiver` + `ctx.patientAccess(req, req.params.patientId)` (giống toàn bộ API đơn thuốc khác; chỉ người chăm sóc sở hữu hồ sơ bệnh nhân đó mới được gọi).
  - **Rate limit riêng:** Dùng mẫu rate-limiter bộ nhớ theo `caregiverId` (`15 lượt / 10 phút` và giới hạn an toàn để không cháy quota Gemini Free Tier khi bị spam), trả `429 RATE_LIMITED`.
  - **Đọc thân request:** Gắn middleware **riêng trên route** `express.raw({ type: ['image/jpeg', 'image/png', 'image/webp'], limit: '2mb' })` trước route handler (giữ nguyên `express.json({ limit: '128kb' })` toàn cục của `app.js`). Kiểm tra **magic bytes** thật của `JPEG` (`FF D8 FF`), `PNG` (`89 50 4E 47`), `WEBP` (`RIFF....WEBP`) để từ chối file giả mạo (`400 INVALID_IMAGE`).
  - **Không lưu đĩa / DB:** Ảnh nhị phân chỉ nằm trong `req.body` (`Buffer`), chuyển base64 ngay trong RAM gửi sang provider, xong garbage-collect ngay lập tức.
- **[Call]** **Lớp trừu tượng `OcrProvider` (`backend/src/ocr.js`):**
  - Cho phép inject `options.ocrProvider` vào `createApp(options)` để toàn bộ test tự động chạy offline bằng mock provider, không gọi Internet.
  - **`GeminiOcrProvider`:** Gọi trực tiếp REST API Gemini (`generateContent`) bằng `fetch` chuẩn của Node 22 (không cần cài thêm SDK nặng vào backend), sử dụng `AbortSignal.timeout(20000)`.
  - **Cấu hình env (`config.js`):**
    - `GEMINI_API_KEY`: Bắt buộc để bật Tầng 2; **không** crash app nếu thiếu — khi thiếu key, endpoint trả `503 OCR_CLOUD_UNAVAILABLE` (hoặc client nhận lỗi graceful).
    - `GEMINI_OCR_MODEL`: Mặc định `gemini-2.5-flash-lite` (tối ưu quota RPD cao nhất trên Free Tier); có thể đổi bằng biến môi trường trên Render (ví dụ `gemini-2.5-flash`) mà không cần sửa code.
  - **Prompt & Structured Output:** Dùng `responseMimeType: "application/json"` kèm `responseSchema` ép Gemini trả về mảng `items[]` (`brandName`, `genericName`, `strength`, `unit` thuộc `["viên", "UI", "gói", "ống", "ml"]`, `slotDoses: [{ slot, unitsPerDose }]`, `durationDays`, `instruction`) + `notes`, yêu cầu **không bịa thuốc không đọc được** và tách theo buổi nếu số lượng mỗi lần khác nhau.
  - **Hậu xử lý Backend:** Kiểm định đầu ra của Gemini bằng `zod`, tách thành các item chuẩn form An Tâm (gồm `unit`), tự chạy qua `matchCatalogDrug` của `drugs.json`, loại bỏ item vô nghĩa và tính cờ `needsReview` cho từng dòng.
- **[Call]** **Degradation an toàn (Graceful Fallback):**
  - Nếu Tầng 2 trả `503` (chưa cấu hình `GEMINI_API_KEY`), `429` (hết quota ngày/phút của Free Tier), hoặc `502`/timeout: Frontend **vẫn âm thầm sử dụng kết quả Tầng 1 đã có** để điền vào **Đơn nháp**, tự động gắn cờ `needsReview` cho các dòng chưa khớp/nghi ngờ và hiển thị nhắc nhẹ một dòng: *"Một số dòng có thể đọc chưa rõ, vui lòng đối chiếu lại với đơn gốc."* (Chỉ khi Tầng 1 cũng hoàn toàn rỗng `0` thuốc mới báo người dùng chụp rõ hơn và thử lại.)
- **[Call]** **Ghi log phía máy chủ (Server-only Telemetry):** Endpoint `/prescriptions/ocr` ghi log có cấu trúc ở server (`console.info`, gồm `tier`, `itemCount`, `matchedCount`, `elapsedMs`, hoàn toàn không chứa ảnh, `GEMINI_API_KEY`, tên bệnh nhân hay text đơn thô) để developer kiểm tra; **không** ghi chi tiết kỹ thuật Tầng 1/Tầng 2 vào `auditLogs` của người dùng.

### 5.5. Kiểm thử & Đánh giá (Testing Plan)
- **Backend Unit & Integration Tests (`node:test`):**
  - Test phân quyền (`CAREGIVER` hợp lệ vs `403` người chăm sóc khác / `401` bệnh nhân), kiểm tra rate limit, từ chối tệp quá 2 MB (`413`) và tệp sai magic bytes (`400`).
  - Test `matchCatalogDrug` trên đúng các trường hợp thực nghiệm từ 2 ảnh mẫu: `"Coversyl Smg"` → khớp `Coversyl 5mg [perindopril]`; `"DH-Metglu XR 1000"` → khớp `DH-Metglu XR 1000 [Metformin]`; `"Visdazul"` và `"Diosce"` → trả `unmatched` (không khớp bừa!).
  - Test `GeminiOcrProvider` với stub/mock HTTP response: parse JSON chuẩn (gồm `unit`), tách buổi khác liều, timeout/429/503 xử lý đúng mã lỗi mà không lộ `GEMINI_API_KEY`.
  - Test `medicationWarnings` & `detectDuplicateIngredients`: cùng `drugId` khác buổi (tách liều) không báo trùng nhầm; cùng `drugId` trùng buổi hoặc khác `drugId` cùng hoạt chất vẫn cảnh báo đầy đủ.
- **Frontend Tests (`node:test`):**
  - Test `parsePrescriptionText` và `evaluateOcrQuality` bằng chính raw OCR text trích từ **Ảnh 1** (`80%`, `Coversyl Smg`, `Sáng 100 Viên` → phải rớt Quality Gate kích hoạt Tầng 2!), **Ảnh 2** (`89%`, 5/5 thuốc đầy đủ → phải đạt Quality Gate ở Tầng 1!), và mẫu `UI` (ví dụ `16 UI` không bị Quality Gate chặn nhầm như `viên`).

### 5.6. Phần để lại cho bước lập kế hoạch / cài đặt (Left to the Builder)
- Cấu trúc chi tiết các component nhỏ hiển thị banner/nhãn nhắc trên `PrescriptionEditorPage.jsx` theo đúng design system CSS hiện có của An Tâm.
- Cấu hình cụ thể Vite / `vite.config.js` nếu cần cho worker `tesseract.js` hoạt động offline/đóng gói mượt trong cả Web dist lẫn Capacitor Android WebView (cân nhắc đường dẫn wasm/traineddata hoặc CDN/bundle).

---

## 6. Kiểm tra chéo với yêu cầu đồ án (Mục 3.3 Báo cáo T13)
- **Human-in-the-loop:** Khẳng định 100% — mọi kết quả OCR đều chỉ dừng ở form **Đơn nháp** và tô cảnh báo dòng nghi ngờ.
- **Không lưu PHI từ ảnh:** Ảnh nằm hoàn toàn trong RAM của client/request, không ghi SQLite hay ổ đĩa.
- **Chi phí & quota:** Chi phí \$0; Tầng 1 lọc bỏ phần lớn ảnh rõ khỏi API ngoài, Tầng 2 dùng model Lite + rate limit + fallback ngược về Tầng 1 nếu hết quota.
