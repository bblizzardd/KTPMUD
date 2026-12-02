# Giải Thích Hệ Thống Sơ Đồ Thiết Kế — An Tâm v1.0 (Tài Liệu Thuyết Trình & Bảo Vệ Đồ Án)

Tài liệu này giải thích ý nghĩa, ký hiệu, luồng hoạt động và mối liên hệ của toàn bộ **10 sơ đồ kiến trúc & phân tích thiết kế** trong thư mục [`docs/architecture/`](architecture/) của hệ thống **An Tâm v1.0** (*Hỗ trợ người chăm sóc theo dõi điều trị ngoại trú cho bệnh nhân cao tuổi mắc đái tháo đường type 2*).

---

## 0. Tổng quan bộ 10 sơ đồ & Khi nào dùng sơ đồ nào khi thuyết trình?

| # | Tên sơ đồ | File ảnh | File nguồn | Chuẩn ký hiệu | Câu hỏi mà sơ đồ trả lời |
|:---:|---|---|---|---|---|
| 1 | **Phân cấp chức năng (BPC)** | [`BPC.png`](architecture/BPC.png) | [`bpc.puml`](architecture/bpc.puml) | WBS (PlantUML) | Hệ thống có những nhóm chức năng nào? |
| 2 | **Use Case tổng quát** | [`Use_Case.png`](architecture/Use_Case.png) | [`usecase.puml`](architecture/usecase.puml) / [`usecase.dot`](architecture/usecase.dot) | UML Use Case | Ai dùng hệ thống và mỗi vai trò được làm gì? |
| 3 | **C4 mức 1 — System Context** | [`C1_System_Context.png`](architecture/C1_System_Context.png) | [`c1_context.puml`](architecture/c1_context.puml) | C4 Model (Level 1) | Hệ thống đặt trong bối cảnh thực tế giao tiếp với ai và hệ thống ngoài nào? |
| 4 | **C4 mức 2 — Container** | [`C2_Container.png`](architecture/C2_Container.png) | [`c2_container.puml`](architecture/c2_container.puml) | C4 Model (Level 2) | Bên trong hệ thống gồm những khối phần mềm/CSDL nào và kết nối ra sao? |
| 5 | **DFD mức 0 (Ngữ cảnh)** | [`DFD_Muc0.png`](architecture/DFD_Muc0.png) | [`dfd0.dot`](architecture/dfd0.dot) | Gane-Sarson / DeMarco | Dữ liệu nào đi từ bên ngoài vào hệ thống và từ hệ thống trả ra ngoài? |
| 6 | **DFD mức 1 (Mức đỉnh)** | [`DFD_Muc1.png`](architecture/DFD_Muc1.png) | [`dfd1.dot`](architecture/dfd1.dot) | Gane-Sarson / DeMarco | Dữ liệu luân chuyển qua các tiến trình nội bộ và kho lưu trữ như thế nào? |
| 7 | **Activity: Nhập & sinh cữ thuốc** | [`Activity_Nhap_Don_Sinh_Cu.png`](architecture/Activity_Nhap_Don_Sinh_Cu.png) | [`activity_nhap_don.puml`](architecture/activity_nhap_don.puml) | UML 2.5 Activity | Quy trình từ lúc nhập đơn thuốc đến khi sinh ra lịch uống diễn ra từng bước ra sao? |
| 8 | **Activity: Nhắc & xác nhận cữ** | [`Activity_Nhac_Cu_Thuoc.png`](architecture/Activity_Nhac_Cu_Thuoc.png) | [`activity_nhac_cu.puml`](architecture/activity_nhac_cu.puml) | UML 2.5 Activity | Khi đến giờ uống thuốc, hệ thống nhắc, ghi nhận và xử lý bỏ lỡ thế nào? |
| 9 | **State Machine: Đơn thuốc** | [`State_Don_Thuoc.png`](architecture/State_Don_Thuoc.png) | [`state_don_thuoc.puml`](architecture/state_don_thuoc.puml) | UML 2.5 State | Một đơn thuốc đi qua những trạng thái nào trong suốt vòng đời? |
| 10 | **State Machine: Cữ thuốc** | [`State_Cu_Thuoc.png`](architecture/State_Cu_Thuoc.png) | [`state_cu_thuoc.puml`](architecture/state_cu_thuoc.puml) | UML 2.5 State | Một cữ uống thuốc đổi trạng thái theo thao tác và thời gian ra sao? |

---

## 1. Nhóm Phạm vi & Chức năng (BPC & Use Case)

### 1.1. Biểu đồ phân cấp chức năng — [`BPC.png`](architecture/BPC.png)
- **Mục đích:** Chia nhỏ hệ thống theo cấu trúc cây công việc (WBS) từ tổng quát xuống chi tiết, không phụ thuộc thứ tự thời gian.
- **Cấu trúc 5 nhánh chức năng cấp 1 (gồm 15 chức năng lá):**
  1. **Quản lý hồ sơ và ủy quyền (1.1 – 1.4):** Quản lý tài khoản, tạo hồ sơ bệnh nhân, ghép nối thiết bị bệnh nhân bằng mã 6 số, ủy quyền người nhà sống cùng.
  2. **Quản lý đơn thuốc (2.1 – 2.3):** Nhập thông tin đơn, gợi ý & chuẩn hóa tên thuốc từ danh mục, kiểm tra trùng hoạt chất và xác nhận đơn.
  3. **Theo dõi tuân thủ (3.1 – 3.4):** Sinh lịch cữ thuốc tự động, phát nhắc nhở đến giờ, ghi nhận xác nhận uống/xác nhận hộ, phát hiện cữ bỏ lỡ và gửi cảnh báo.
  4. **Theo dõi chỉ số và tái khám (4.1 – 4.2):** Ghi nhận chỉ số xét nghiệm (đường huyết, HbA1c...), nhắc lịch tái khám định kỳ.
  5. **Lập báo cáo và ghi vết (5.1 – 5.3):** Xem tổng quan tỷ lệ tuân thủ, xuất báo cáo PDF (30/60/90 ngày) mang đi khám, tra cứu nhật ký thao tác (Audit Trail).
- **Điểm nhất quán:** 5 nhánh cấp 1 này khớp **1–1** với 5 tiến trình `1.0 → 5.0` trong sơ đồ **DFD mức 1**.

### 1.2. Biểu đồ Use Case tổng quát — [`Use_Case.png`](architecture/Use_Case.png)
- **Mục đích:** Chỉ rõ ranh giới quyền hạn của **3 tác nhân người dùng (Actor)** trên **13 Use Case (`UC-01` → `UC-13`)**:
  - **Người chăm sóc (con cái):** Tác nhân quản trị chính — thực hiện `UC-01` (Đăng ký/đăng nhập), `UC-02` (Tạo hồ sơ), `UC-03` (Ghép nối thiết bị), `UC-04` (Ủy quyền người nhà), `UC-05` (Nhập đơn), `UC-06` (Xác nhận đơn), `UC-09` (Theo dõi tổng quan), `UC-10` (Nhận cảnh báo bỏ lỡ), `UC-11` (Ghi chỉ số xét nghiệm), `UC-12` (Nhận nhắc tái khám), `UC-13` (Xuất PDF).
  - **Bệnh nhân cao tuổi:** Tối giản thao tác phù hợp người lớn tuổi — chỉ tham gia `UC-03` (Ghép thiết bị), `UC-10` (Nhận nhắc uống thuốc) và `UC-07` (Xác nhận đã uống bằng 1 chạm).
  - **Người nhà sống cùng (được ủy quyền):** Hỗ trợ tại chỗ — nhận cảnh báo (`UC-10`) và bấm xác nhận hộ (`UC-08`).
- **Quan hệ `<<include>>`:** `UC-05 Nhập đơn thuốc` luôn bao gồm (`<<include>>`) hành vi **Gợi ý tên thuốc từ danh mục** để hỗ trợ chọn đúng biệt dược và kiểm tra hoạt chất.

---

## 2. Nhóm Kiến trúc C4 Model (C1 Context & C2 Container)

### 2.1. C4 mức 1 — System Context — [`C1_System_Context.png`](architecture/C1_System_Context.png)
- **Mục đích:** Nhìn hệ thống như một "hộp đen" ở trung tâm để thấy bức tranh tổng thể về người dùng và các hệ thống bên ngoài.
- **4 con người liên quan:**
  - 3 người dùng trực tiếp qua HTTPS: **Người chăm sóc**, **Bệnh nhân cao tuổi**, **Người nhà sống cùng**.
  - 1 tác nhân ngoài hệ thống (`Person_Ext`): **Bác sĩ điều trị** — không cần đăng nhập vào phần mềm mà đọc trực tiếp **báo cáo PDF** do người chăm sóc in/mang tới buổi tái khám (giúp giải pháp khả thi ngay trong thực tế bệnh viện mà không ép bác sĩ cài thêm app).
- **5 hệ thống bên ngoài (`System_Ext`):**
  - **Hệ thống số hóa BV Hữu Nghị:** Ghi rõ **KHÔNG tích hợp trực tiếp** — người chăm sóc tự xem đơn điện tử của bệnh viện rồi nhập sang An Tâm (tránh rào cản pháp lý, bảo mật HIS và đảm bảo nguyên tắc Zero PII/PHI).
  - **Danh mục thuốc công khai (Cục Quản lý Dược / BHYT):** Nạp định kỳ dạng tệp vào hệ thống.
  - **Dịch vụ thông báo đẩy (FCM/APNs), Email, Cloud Storage:** Các dịch vụ hạ tầng thông báo và lưu trữ tệp báo cáo trong kiến trúc tổng thể.

### 2.2. C4 mức 2 — Container — [`C2_Container.png`](architecture/C2_Container.png) & Đối chiếu với bản MVP v1.0
- **Mục đích:** Mở "hộp đen" ở C1 ra thành các khối triển khai (Container): `Web App`, `Mobile App`, `API Gateway`, `Backend API (Modular Monolith)`, `Background Worker`, `AI Normalization Service (dự kiến)`, `PostgreSQL`, `Redis`, `RabbitMQ`.
- **Bảng đối chiếu Kiến trúc mục tiêu (C2) ↔ Bản cài đặt thực tế (MVP v1.0):** *(rất quan trọng khi trả lời phản biện)*

| Khối trên sơ đồ C2 (Thiết kế mục tiêu) | Cách hiện thực trong MVP An Tâm v1.0 | Lý do kỹ thuật (Trade-off cho MVP) |
|---|---|---|
| **Web App** + **Mobile App** | Chung 1 SPA **React 19 + Vite 6** có 2 chế độ giao diện (`surface=web` / `surface=app`) + **Điện thoại mô phỏng** có hàng đợi Offline | Chạy được ngay trên mọi điện thoại/máy tính qua trình duyệt, kiểm thử được kịch bản mất mạng mà không phụ thuộc cài đặt APK/iOS. |
| **API Gateway** + **Backend API** | **Express 5** phục vụ chung `/api/v1`, WebSocket `/ws/alerts`, rate-limit, CORS, JWT và static UI trên **1 cổng duy nhất** | Giảm độ trễ và chi phí triển khai (chạy 1 lệnh cục bộ hoặc 1 Web Service trên Render). |
| **Background Worker** + **RabbitMQ** | **In-process Worker** (`setInterval` 15 giây + `EventEmitter` kích hoạt dựng PDF tức thì) | Giữ đúng kiến trúc tách luồng xử lý nền (quét cữ quá hạn, nhắc tái khám, xuất PDF) mà không cần vận hành broker rời ở quy mô MVP. |
| **Relational DB (PostgreSQL)** + **Redis** | **SQLite tích hợp (`node:sqlite`)** bật `WAL` + `FOREIGN KEY`; bộ chỉ mục tìm kiếm thuốc giữ trên RAM (`SEARCH_INDEX`) | Không cần cài đặt DB server rời khi chấm bài trên máy sạch, vẫn đảm bảo giao dịch ACID và tìm kiếm ~6MB danh mục thuốc dưới vài mili-giây. |
| **AI Normalization Service** | Tra cứu & chuẩn hóa hoạt chất từ `drugs.json` + lộ trình mở rộng **module OCR đọc ảnh đơn thuốc** | Đảm bảo kiểm tra trùng hoạt chất chính xác 100% theo danh mục chuẩn trước khi mở rộng nhận diện ảnh bằng AI/OCR. |

---

## 3. Nhóm Luồng Dữ Liệu — DFD (Mức 0 & Mức 1)

### 3.1. DFD mức 0 (Mức ngữ cảnh) — [`DFD_Muc0.png`](architecture/DFD_Muc0.png)
- **Ký hiệu Gane-Sarson / DeMarco:** Hình chữ nhật = Tác nhân ngoài; Hình tròn `0.0` = Hệ thống; Mũi tên có nhãn danh từ = Luồng dữ liệu.
- **Ý nghĩa:** Tóm tắt toàn bộ dữ liệu đi vào và đi ra khỏi hệ thống:
  - **Người chăm sóc ↔ 0.0:** đưa vào *hồ sơ, ủy quyền, đơn thuốc, chỉ số, lịch hẹn*; nhận về *gợi ý thuốc, trạng thái tuân thủ, cảnh báo, nhắc tái khám, báo cáo PDF, mã ghép nối*.
  - **Bệnh nhân ↔ 0.0:** nhận *nhắc uống thuốc*; gửi *mã ghép nối, xác nhận đã uống*.
  - **Người nhà ↔ 0.0:** nhận *cảnh báo cữ bỏ lỡ*; gửi *xác nhận hộ*.
  - **Danh mục thuốc công khai → 0.0:** nạp *danh mục thuốc chuẩn*.

### 3.2. DFD mức 1 (Mức đỉnh) — [`DFD_Muc1.png`](architecture/DFD_Muc1.png)
- **Phân rã tiến trình `0.0` thành 5 tiến trình xử lý dữ liệu (`1.0 → 5.0`) + 1 bộ điều khiển nội bộ:**
  - `1.0 Quản lý hồ sơ và ủy quyền` ↔ Kho **`D1 Hồ sơ, ủy quyền`**
  - `2.0 Quản lý đơn thuốc` ↔ Kho **`D2 Đơn thuốc`** và **`D3 Danh mục thuốc`**
  - `3.0 Theo dõi tuân thủ` ↔ Kho **`D4 Cữ thuốc, xác nhận`** (đọc thêm `D1`, `D2`)
  - `4.0 Theo dõi chỉ số và tái khám` ↔ Kho **`D5 Chỉ số, lịch hẹn`**
  - `5.0 Lập báo cáo và ghi vết` ← đọc từ **`D4`**, **`D5`**, **`D6`** để tổng hợp báo cáo cho Người chăm sóc.
  - **`Bộ lập lịch (điều khiển)`** (hình tròn nét đứt): nằm **bên trong hệ thống**, phát tín hiệu thời gian kích hoạt `3.0` (cữ đến giờ / quá hạn) và `4.0` (lịch hẹn sắp tới).
- **3 điểm kỹ thuật nổi bật trên DFD mức 1:**
  1. **Phân biệt nét liền & nét đứt:** Mũi tên **nét liền** là *luồng dữ liệu* (có nội dung bản ghi); mũi tên **nét đứt** là *luồng điều khiển / sự kiện kích hoạt* (`sự kiện đơn đã xác nhận` từ `2.0 → 3.0`, tín hiệu từ `Bộ lập lịch`).
  2. **Kho `D6 Nhật ký thao tác` (Audit Trail):** Cả 4 tiến trình ghi dữ liệu (`1.0`, `2.0`, `3.0`, `4.0`) đều đẩy luồng `nhật ký` vào `D6`, và chỉ tiến trình `5.0` mới đọc `D6` ra tra cứu — phản ánh đúng tính chất **append-only (chỉ ghi thêm, không sửa/xóa)** của Audit Log.
  3. **Ký hiệu `(*)`:** Các nút như `Người chăm sóc (*)`, `Bệnh nhân cao tuổi (*)`, `D6 (*)` là cùng một thực thể/kho dữ liệu được vẽ lặp lại ở rìa sơ đồ để các đường mũi tên không cắt chéo nhau. Toàn bộ luồng vào/ra biên ngoài của DFD mức 1 **bảo toàn cân bằng 100%** với DFD mức 0.

---

## 4. Nhóm Luồng Nghiệp Vụ Động — UML 2.5 Activity Diagrams

### 4.1. Nhập, xác nhận đơn thuốc và sinh lịch cữ thuốc — [`Activity_Nhap_Don_Sinh_Cu.png`](architecture/Activity_Nhap_Don_Sinh_Cu.png)
- **3 làn bơi (Swimlanes):** `Người chăm sóc (Web App)` | `Backend API` | `Background Worker`.
- **Luồng chính từng bước:**
  1. **Khởi tạo đơn Nháp:** Người chăm sóc tra đơn gốc bệnh viện, nhập ngày kê – ngày bắt đầu – ngày tái khám → Backend tạo đơn ở trạng thái **Nháp (`DRAFT`)**.
  2. **Vòng lặp thêm từng dòng thuốc:** Gõ tên thuốc (đủ ≥ 2 ký tự Backend trả danh sách gợi ý từ danh mục). Nếu có thuốc khớp thì chọn từ gợi ý (gắn `drugId`); nếu thuốc ngoài danh mục thì giữ nguyên tên tự do như đơn gốc. Nhập liều lượng, buổi uống, ghi chú.
  3. **Kiểm tra & Rà soát đơn Nháp:** Backend kiểm tra trường bắt buộc và phát hiện **cảnh báo trùng hoạt chất (`FR-08`)** giữa các thuốc có `drugId`. Người chăm sóc xem lại, có thể quay vòng sửa/xóa dòng thuốc cho tới khi hợp lệ, hoặc chọn **Hủy đơn** (`CANCELLED`).
  4. **Áp dụng đơn mới & Thay thế đơn cũ:** Khi bấm **Xác nhận đơn**, nếu bệnh nhân đang có đơn **Hiệu lực (`ACTIVE`)** cũ thì Backend tự động chuyển đơn cũ sang **Bị thay thế (`SUPERSEDED`)** và hủy toàn bộ các cữ **Đã lên lịch (`SCHEDULED`)** ở tương lai của đơn cũ (giữ nguyên lịch sử các cữ quá khứ).
  5. **Tách luồng song song (`fork` / `join`):** Một nhánh trả phản hồi ngay cho Người chăm sóc; nhánh kia tạo các cữ thuốc ở trạng thái **Đã lên lịch** cho từng cặp `(dòng thuốc, buổi uống)` từ ngày bắt đầu đến hết ngày tái khám và ghi nhật ký số cữ đã sinh.

### 4.2. Nhắc, xác nhận và cảnh báo một cữ thuốc — [`Activity_Nhac_Cu_Thuoc.png`](architecture/Activity_Nhac_Cu_Thuoc.png)
- **5 làn bơi:** `Background Worker` | `Bệnh nhân` | `Backend API` | `Người chăm sóc` | `Người nhà`.
- **Luồng xử lý theo thời gian:**
  1. **Đến giờ hẹn:** Worker chuyển cữ từ `Đã lên lịch` sang **Đang chờ (`PENDING`)** và phát nhắc nhở (chuông báo, chữ lớn cho bệnh nhân cao tuổi).
  2. **Rẽ nhánh `switch` kết quả trong thời hạn đúng giờ:**
     - *Nhánh 1 — Bệnh nhân bấm "Đã uống":* Backend ghi xác nhận với vai trò `PATIENT`, chuyển cữ sang **Đã uống (`TAKEN`)**.
     - *Nhánh 2 — Người nhà/Người chăm sóc bấm "Xác nhận hộ":* Backend ghi vai trò tương ứng, chuyển cữ sang **Đã uống (hộ) (`TAKEN_BY_DELEGATE`)**.
     - *Nhánh 3 — Quá thời hạn chưa ai bấm:* Worker chuyển cữ sang **Bỏ lỡ (`MISSED`)** và tách luồng song song (`fork`) đẩy cảnh báo đồng thời tới **Người chăm sóc** và **Người nhà được ủy quyền** để gọi/nhắc bệnh nhân kiểm tra.
  3. **Xử lý sau khi bỏ lỡ:** Nếu bệnh nhân hoặc người nhà xác nhận bù trước khi hết ngày của cữ thuốc → chuyển sang **Xác nhận muộn (`LATE_CONFIRMED`)**; nếu hết ngày vẫn không có xác nhận → giữ nguyên **Bỏ lỡ (`MISSED`)** và kết thúc luồng nhánh (`flow final ⊗`). Mọi nhánh đều ghi nhật ký thao tác và cập nhật tỷ lệ tuân thủ.

---

## 5. Nhóm Vòng Đời Thực Thể — UML 2.5 State Machine Diagrams

### 5.1. Biểu đồ trạng thái Đơn thuốc — [`State_Don_Thuoc.png`](architecture/State_Don_Thuoc.png)
- **5 trạng thái chuẩn:**
  1. **`Nháp` (`DRAFT`):** Trạng thái khởi tạo. Cho phép chuyển trạng thái nội tại (`sửa dòng thuốc / cập nhật đơn` hoặc báo thiếu trường bắt buộc mà vẫn đứng ở `Nháp`).
  2. **`Hiệu lực` (`ACTIVE`):** Đạt được khi xác nhận đơn đủ trường bắt buộc → kích hoạt sinh lịch cữ thuốc. **Ràng buộc nghiệp vụ `BR-02`:** tại mọi thời điểm, mỗi bệnh nhân chỉ có **tối đa 1 đơn ở trạng thái `Hiệu lực`**; không sửa trực tiếp đơn đang dùng để bảo toàn tính toàn vẹn lịch sử uống thuốc.
  3. **`Đã hủy` (`CANCELLED`):** Khi người chăm sóc hủy một đơn đang ở trạng thái `Nháp`.
  4. **`Hết hạn` (`EXPIRED`):** Tự động chuyển khi `when(đã qua ngày tái khám)` theo lịch Việt Nam (`UTC+07`).
  5. **`Bị thay thế` (`SUPERSEDED`):** Khi có một đơn mới được xác nhận đè lên đơn `Hiệu lực` hiện tại (đồng thời hủy các cữ tương lai chưa diễn ra của đơn cũ).
- *Điểm hoàn thiện thêm trong mã nguồn v1.0:* Hỗ trợ thao tác **Tiếp tục đơn sau tái khám** (gia hạn `nextVisitDate` cho đơn `ACTIVE`/`EXPIRED` khi bác sĩ giữ nguyên phác đồ, nối tiếp lịch cữ mới mà không mất lịch sử cũ).

### 5.2. Biểu đồ trạng thái Cữ thuốc — [`State_Cu_Thuoc.png`](architecture/State_Cu_Thuoc.png)
- **7 trạng thái trong vòng đời một cữ thuốc:**
  1. **`Đã lên lịch` (`SCHEDULED`):** Cữ tương lai vừa được sinh ra từ đơn thuốc.
  2. **`Đã hủy` (`CANCELLED`):** Khi đơn thuốc bị thay thế (hoặc xóa) trước khi cữ diễn ra.
  3. **`Đang chờ` (`PENDING`):** Khi đến giờ nhắc `at(giờ nhắc)` — hệ thống gửi lời nhắc.
  4. **`Đã uống` (`TAKEN`):** Bệnh nhân tự xác nhận đúng hạn (`actorRole = PATIENT`).
  5. **`Đã uống (hộ)` (`TAKEN_BY_DELEGATE`):** Người nhà được ủy quyền hoặc người chăm sóc xác nhận hộ đúng hạn.
  6. **`Bỏ lỡ` (`MISSED`):** Khi quá ngưỡng cho phép `after(ngưỡng bỏ lỡ)` mà chưa có xác nhận → phát cảnh báo.
  7. **`Xác nhận muộn` (`LATE_CONFIRMED`):** Khi cữ đã quá hạn/`Bỏ lỡ` nhưng được xác nhận bù trong cùng ngày của cữ thuốc.
- **Các quy tắc đã chốt chính thức trong mã nguồn An Tâm v1.0** *(giải đáp phần ghi chú "Chưa chốt" trên bản vẽ gốc Tuần 6)*:
  - **Cửa sổ đúng giờ cố định `±60 phút`** quanh mốc `scheduledAt` (tính cả hai đầu mút): bệnh nhân có thể xác nhận sớm tối đa 60 phút trước giờ hẹn (từ `SCHEDULED` chuyển thẳng sang `TAKEN`/`TAKEN_BY_DELEGATE`) và tối đa 60 phút sau giờ hẹn; quá +60 phút chưa xác nhận sẽ chuyển sang `MISSED` (kèm 1 lời nhắc phụ ở mốc +30 phút nếu chưa uống).
  - **Giữ riêng trạng thái `Xác nhận muộn` (`LATE_CONFIRMED`):** giúp phân biệt rõ trong báo cáo PDF cho bác sĩ giữa *"uống đúng khung giờ chỉ định"* và *"có uống nhưng trễ giờ"*.
  - **Đính chính giờ uống bất biến:** khi người chăm sóc sửa lại giờ uống thực tế, hệ thống không ghi đè bản ghi xác nhận cũ mà chèn bản ghi mới nối chuỗi (`correctsConfirmationId`) và tính lại trạng thái đúng hạn/muộn tương ứng.

---

## 6. Ba câu hỏi phản biện thường gặp về bộ sơ đồ & Cách trả lời gọn

1. **"Vì sao C4 mức 2 vẽ PostgreSQL, Redis, RabbitMQ nhưng code nộp lại chạy SQLite và Node in-process?"**
   - *Trả lời:* C4 mức 2 thể hiện **kiến trúc mục tiêu ở quy mô triển khai mở rộng (production scale)** theo hướng Modular Monolith + Worker bất đồng bộ. Trong phạm vi **MVP học phần**, nhóm giữ nguyên ranh giới module (`accounts`, `medication`, `clinical`, `realtime`, `report-pdf`, worker định kỳ) nhưng ánh xạ hạ tầng về **Node.js 22 (`node:sqlite` WAL + in-process worker + single-port Express)** để hệ thống chạy độc lập bằng 1 lệnh trên máy sạch, đạt 95% test coverage và triển khai gọn trên Cloud miễn phí.
2. **"Vì sao không tích hợp thẳng với phần mềm bệnh viện (HIS) để lấy đơn thuốc tự động?"**
   - *Trả lời:* Trên sơ đồ C1 đã chỉ rõ HIS BV Hữu Nghị là hệ thống ngoài không mở API cho ứng dụng bên thứ ba vì rào cản bảo mật và pháp lý dữ liệu y tế (PHI). Do đó ở MVP người chăm sóc nhập theo đơn nhận được kèm gợi ý danh mục thuốc, và hướng mở rộng Tuần 15 của nhóm là thêm **module OCR đọc ảnh đơn thuốc** đổ vào đơn nháp để giảm thao tác nhập tay mà vẫn có con người kiểm duyệt.
3. **"Sự khác nhau giữa DFD và Activity Diagram trong bộ tài liệu của nhóm là gì?"**
   - *Trả lời:* **DFD (mức 0, mức 1)** tập trung vào *dữ liệu đi đâu và lưu ở kho nào (`D1`–`D6`)*, không thể hiện thứ tự rẽ nhánh từng bước; còn **Activity Diagram** theo chuẩn UML 2.5 thể hiện *luồng điều khiển từng bước, điều kiện rẽ nhánh (`if`/`switch`), vòng lặp và xử lý song song (`fork`/`join`)* giữa các làn bơi vai trò/container.
