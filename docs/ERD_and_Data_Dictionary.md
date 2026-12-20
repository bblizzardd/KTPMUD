# ERD & Từ điển Dữ liệu (`ERD & Data Dictionary`) — An Tâm v1.0

- **Phiên bản tài liệu:** `1.0` (khớp với `schemaMigrations` v1–v4 trong [backend/src/db.js](../backend/src/db.js))
- **Hệ quản trị CSDL:** SQLite tích hợp qua `node:sqlite` (`DatabaseSync`), bật `PRAGMA foreign_keys = ON`, `PRAGMA journal_mode = WAL`, `PRAGMA busy_timeout = 5000`.
- **Mô hình lưu trữ:** Hybrid JSON-Document + Virtual Generated Columns (`id TEXT PRIMARY KEY`, `data TEXT NOT NULL CHECK(json_valid(data))`, kèm cột sinh ảo `patientId` / `caregiverId` có ràng buộc `REFERENCES` và `CHECK(json_extract(data, '$.id') = id)`).

---

## 1. Sơ đồ ERD (`v1.0`)

```mermaid
erDiagram
  caregivers {
    TEXT id PK
    TEXT email UK "$.email"
    TEXT displayName "$.displayName"
    TEXT passwordHash "$.passwordHash (scrypt)"
    TEXT createdAt "$.createdAt"
  }

  patients {
    TEXT id PK
    TEXT caregiverId FK "VIRTUAL -> caregivers.id"
    TEXT alias "$.alias"
    INT birthYear "$.birthYear (1920..2010)"
    JSON reminderTimes "$.reminderTimes[4]"
    INT missedThresholdMinutes "$.missedThresholdMinutes (60)"
  }

  patientAccounts {
    TEXT id PK
    TEXT patientId FK "VIRTUAL -> patients.id"
    TEXT delegateId FK "$.delegateId (NULL = patient)"
    TEXT email UK "$.email"
    TEXT displayName "$.displayName"
    BOOL active "$.active"
  }

  delegates {
    TEXT id PK
    TEXT patientId FK "VIRTUAL -> patients.id"
    TEXT alias "$.alias"
    TEXT relation "$.relation"
    BOOL active "$.active"
  }

  pairingCodes {
    TEXT id PK
    TEXT patientId FK "VIRTUAL -> patients.id"
    TEXT role "$.role (PATIENT|DELEGATE)"
    TEXT delegateId FK "$.delegateId (nullable)"
    TEXT codeHash UK "$.codeHash (SHA-256)"
    TEXT expiresAt "$.expiresAt (+5m)"
    BOOL used "$.used"
  }

  devices {
    TEXT id PK
    TEXT patientId FK "VIRTUAL -> patients.id"
    TEXT delegateId FK "$.delegateId (nullable)"
    TEXT pairingCodeId FK "$.pairingCodeId"
    TEXT role "$.role (PATIENT|DELEGATE)"
    TEXT platform "$.platform (ANDROID|IOS|WEB)"
    TEXT tokenHash UK "$.tokenHash (SHA-256)"
    TEXT pushTokenEncrypted "$.pushTokenEncrypted (AES-256-GCM)"
    BOOL active "$.active"
    TEXT expiresAt "$.expiresAt (+90d)"
  }

  refreshTokens {
    TEXT id PK
    TEXT caregiverId FK "$.caregiverId (nullable)"
    TEXT patientAccountId FK "$.patientAccountId (nullable)"
    TEXT role "$.role"
    TEXT tokenHash UK "$.tokenHash"
    BOOL used "$.used (single-use)"
    TEXT expiresAt "$.expiresAt (+30d)"
  }

  drugs {
    TEXT id PK
    TEXT brandName "$.brandName"
    JSON activeIngredients "$.activeIngredients[]"
    TEXT dosageForm "$.dosageForm"
    TEXT registrationNo "$.registrationNo"
  }

  prescriptions {
    TEXT id PK
    TEXT patientId FK "VIRTUAL -> patients.id"
    TEXT issuedDate "$.issuedDate (YYYY-MM-DD)"
    TEXT startDate "$.startDate"
    TEXT nextVisitDate "$.nextVisitDate"
    TEXT status "$.status (DRAFT|ACTIVE|SUPERSEDED|EXPIRED|CANCELLED)"
    JSON items "$.items[] (drugId, unitsPerDose, unit, slots, times)"
    TEXT supersededBy "$.supersededBy (nullable)"
  }

  doses {
    TEXT id PK
    TEXT patientId FK "VIRTUAL -> patients.id"
    TEXT prescriptionId FK "$.prescriptionId"
    TEXT prescriptionItemId "$.prescriptionItemId"
    TEXT date "$.date (YYYY-MM-DD)"
    TEXT slot "$.slot (MORNING|NOON|AFTERNOON|EVENING)"
    TEXT scheduledAt "$.scheduledAt (ISO UTC)"
    TEXT deadlineAt "$.deadlineAt (+60m)"
    TEXT status "$.status (SCHEDULED|PENDING|TAKEN|...)"
    TEXT lastConfirmationId FK "$.lastConfirmationId (nullable)"
  }

  confirmations {
    TEXT id PK
    TEXT doseId FK "$.doseId"
    TEXT patientId FK "VIRTUAL -> patients.id"
    TEXT actorRole "$.actorRole"
    TEXT actorId "$.actorId"
    TEXT takenAt "$.takenAt"
    TEXT recordedAt "$.recordedAt"
    TEXT resultingStatus "$.resultingStatus"
    TEXT correctsConfirmationId FK "$.correctsConfirmationId (append-only chain)"
  }

  alerts {
    TEXT id PK
    TEXT patientId FK "VIRTUAL -> patients.id"
    TEXT type "$.type (DOSE_UNCONFIRMED|DOSE_MISSED|VISIT_UPCOMING|DUPLICATE_INGREDIENT)"
    TEXT relatedDoseId FK "$.relatedDoseId (nullable)"
    TEXT dedupKey "$.dedupKey"
    BOOL read "$.read"
    TEXT createdAt "$.createdAt"
  }

  labResults {
    TEXT id PK
    TEXT patientId FK "VIRTUAL -> patients.id"
    TEXT testType "$.testType (HBA1C|FASTING_GLUCOSE|POSTPRANDIAL_GLUCOSE|OTHER)"
    REAL value "$.value"
    TEXT unit "$.unit"
    TEXT testedDate "$.testedDate"
  }

  appointments {
    TEXT id PK
    TEXT patientId FK "VIRTUAL -> patients.id"
    TEXT prescriptionId FK "$.prescriptionId (nullable)"
    TEXT visitDate "$.visitDate"
    INT remindDaysBefore "$.remindDaysBefore (0..14)"
    TEXT status "$.status (UPCOMING|DONE|MISSED)"
  }

  reports {
    TEXT id PK
    TEXT patientId FK "VIRTUAL -> patients.id"
    INT periodDays "$.periodDays (7|30|90)"
    TEXT fromDate "$.fromDate"
    TEXT toDate "$.toDate"
    TEXT status "$.status (QUEUED|PROCESSING|READY|FAILED)"
    TEXT downloadUrl "$.downloadUrl (nullable)"
  }

  auditLogs {
    TEXT id PK
    TEXT patientId FK "VIRTUAL -> patients.id (nullable)"
    TEXT userId "$.userId"
    TEXT actionType "$.actionType"
    TEXT targetType "$.targetType"
    TEXT targetId "$.targetId (nullable)"
    TEXT status "$.status (SUCCESS|FAILURE)"
    TEXT timestamp "$.timestamp"
  }

  caregivers ||--o{ patients : "manages (caregiverId)"
  caregivers ||--o{ refreshTokens : "holds (caregiverId)"
  patients ||--o| patientAccounts : "patient login (delegateId IS NULL)"
  patients ||--o{ delegates : "authorizes (patientId)"
  delegates ||--o| patientAccounts : "delegate demo login (delegateId)"
  patientAccounts ||--o{ refreshTokens : "holds (patientAccountId)"
  patients ||--o{ pairingCodes : "generates (patientId)"
  pairingCodes ||--o| devices : "redeemed by (pairingCodeId)"
  patients ||--o{ devices : "paired with (patientId)"
  delegates ||--o{ devices : "owns (delegateId)"
  patients ||--o{ prescriptions : "prescribed (patientId)"
  drugs ||--o{ prescriptions : "referenced in items[].drugId"
  prescriptions ||--o{ doses : "generates (prescriptionId)"
  doses ||--o{ confirmations : "recorded by (doseId)"
  confirmations ||--o| confirmations : "corrected by (correctsConfirmationId)"
  patients ||--o{ alerts : "receives (patientId)"
  doses ||--o{ alerts : "triggers (relatedDoseId)"
  patients ||--o{ labResults : "logs (patientId)"
  patients ||--o{ appointments : "schedules (patientId)"
  prescriptions ||--o{ appointments : "suggests (prescriptionId)"
  patients ||--o{ reports : "exports (patientId)"
  patients ||--o{ auditLogs : "traces (patientId)"
```

---

## 2. Từ điển dữ liệu (`Data Dictionary`)

Toàn bộ 16 bảng nghiệp vụ chia sẻ khung vật lý `(id TEXT PRIMARY KEY, data TEXT NOT NULL CHECK(json_valid(data))[, cột FK sinh ảo], CHECK(json_extract(data, '$.id') = id))`, cộng thêm bảng `schemaMigrations`.

| Bảng | Khóa chính & Khóa ngoại | Các trường chính trong JSON `data` | Ràng buộc & Chú thích | Module quản lý |
|---|---|---|---|---|
| `caregivers` | PK `id` | `email`, `displayName`, `passwordHash`, `testAccount?`, `createdAt` | `UNIQUE` trên `$.email`; mật khẩu băm `scrypt:<salt>:<hash>` | `accounts.js` |
| `patients` | PK `id`; FK ảo `caregiverId -> caregivers(id)` | `alias`, `birthYear`, `reminderTimes[{slot, time}]`, `missedThresholdMinutes`, `createdAt`, `updatedAt?` | `birthYear` trong `[1920..2010]`; ngưỡng bỏ lỡ cố định `60` phút | `accounts.js` |
| `patientAccounts` | PK `id`; FK ảo `patientId -> patients(id)` | `email`, `displayName`, `passwordHash`, `delegateId?`, `active`, `testAccount?`, `createdAt` | `UNIQUE` email; tối đa 1 tài khoản bệnh nhân (`delegateId IS NULL`) và 1 tài khoản ủy quyền/delegate | `accounts.js`, `security.js` |
| `delegates` | PK `id`; FK ảo `patientId -> patients(id)` | `alias`, `relation`, `active`, `createdAt`, `revokedAt?` | Thu hồi quyền set `active = false` + thu hồi thiết bị liên kết | `accounts.js` |
| `pairingCodes` | PK `id`; FK ảo `patientId -> patients(id)` | `role`, `delegateId?`, `codeHash`, `createdAt`, `expiresAt`, `used` | `UNIQUE` trên `$.codeHash` (SHA-256); hiệu lực 5 phút, dùng 1 lần | `accounts.js` |
| `devices` | PK `id`; FK ảo `patientId -> patients(id)` | `role`, `delegateId?`, `pairingCodeId`, `ownerAlias`, `deviceName`, `platform`, `tokenHash`, `pushTokenEncrypted`, `active`, `pairedAt`, `expiresAt` | `tokenHash` băm SHA-256 (90 ngày); `pushTokenEncrypted` mã hóa AES-256-GCM | `accounts.js`, `security.js` |
| `refreshTokens` | PK `id` | `caregiverId?`, `patientAccountId?`, `role`, `tokenHash`, `used`, `expiresAt`, `createdAt` | `UNIQUE` trên `$.tokenHash`; xoay vòng dùng 1 lần (`used = true`) | `accounts.js`, `security.js` |
| `drugs` | PK `id` | `brandName`, `activeIngredients[{name, strength}]`, `dosageForm`, `registrationNo` | Nạp 19.828 thuốc từ `drugs.json` qua `db.seedDrugs()` | `catalog.js` |
| `prescriptions` | PK `id`; FK ảo `patientId -> patients(id)` | `issuedDate`, `startDate`, `nextVisitDate`, `sourceNote`, `status`, `confirmedAt`, `warnings[]`, `supersededBy`, `deletedAt?`, `items[{id, drugId?, drugNameRaw, unitsPerDose, unit, slots[], times{}, instruction}]` | Partial `UNIQUE` index `one_active_prescription` bảo đảm tối đa 1 đơn `ACTIVE`/bệnh nhân; xóa dùng soft-delete `deletedAt` | `medication.js` |
| `doses` | PK `id`; FK ảo `patientId -> patients(id)` | `prescriptionId`, `prescriptionItemId`, `drugDisplayName`, `unitsPerDose`, `unit`, `instruction`, `date`, `slot`, `scheduledAt`, `deadlineAt`, `status`, `lastConfirmationId`, `unconfirmedReminderAt?`, `createdAt` | `UNIQUE` trên `(prescriptionItemId, date, slot)` chống sinh trùng cữ khi gia hạn/đồng bộ | `medication.js` |
| `confirmations` | PK `id`; FK ảo `patientId -> patients(id)` | `doseId`, `actorRole`, `actorId`, `takenAt`, `recordedAt`, `resultingStatus`, `correctsConfirmationId` | **Trigger chặn `UPDATE`/`DELETE` (append-only)**; `one_initial_confirmation` + `one_correction_successor` bảo đảm chuỗi đính chính tuyến tính | `medication.js`, `db.js` |
| `alerts` | PK `id`; FK ảo `patientId -> patients(id)` | `type`, `title?`, `message`, `relatedDoseId`, `relatedAppointmentId?`, `dedupKey`, `read`, `readAt?`, `createdAt` | Index `alerts_dedup_idx` tránh gửi trùng cảnh báo `30m` / `missed` / `visit` | `medication.js`, `clinical.js` |
| `labResults` | PK `id`; FK ảo `patientId -> patients(id)` | `testType`, `value`, `unit`, `testedDate`, `note?`, `createdAt` | `testedDate <= hôm nay` (UTC+07); hỗ trợ `HBA1C`, `FASTING_GLUCOSE`, `POSTPRANDIAL_GLUCOSE`, `OTHER` | `clinical.js` |
| `appointments` | PK `id`; FK ảo `patientId -> patients(id)` | `visitDate`, `prescriptionId?`, `remindDaysBefore`, `note?`, `status`, `createdAt`, `updatedAt?` | Tự chuyển `MISSED` khi qua `visitDate`; nhắc trước `remindDaysBefore` ngày | `clinical.js`, `medication.js` |
| `reports` | PK `id`; FK ảo `patientId -> patients(id)` | `periodDays`, `fromDate`, `toDate`, `status`, `downloadUrl`, `errorCode?`, `requestedBy`, `createdAt`, `completedAt?` | Dựng file PDF ngoài DB tại `data/reports/<uuid>.pdf` theo UUID sinh ngẫu nhiên | `clinical.js`, `report-pdf.js` |
| `auditLogs` | PK `id`; FK ảo `patientId -> patients(id)` (nullable) | `userId`, `actionType`, `targetType`, `targetId`, `status`, `detail`, `timestamp` | **Trigger chặn `UPDATE`/`DELETE` (append-only)** | `app.js`, `clinical.js` |
| `schemaMigrations` | PK `version` (`INTEGER`) | Cột quan hệ chuẩn: `version INTEGER PRIMARY KEY`, `appliedAt TEXT NOT NULL` | Đã áp dụng lần lượt v1 → v4 | `db.js` |

---

## 3. Phân tích quan hệ trọng tâm & Đánh đổi thiết kế (Câu 7)

### Quan hệ trọng tâm: `prescriptions` → `doses` → `confirmations` (chuỗi đính chính append-only)
1. **Chống mất lịch sử điều trị khi đổi đơn hoặc sửa giờ:**
   - Khi xác nhận đơn thuốc mới để thay thế đơn đang dùng, đơn cũ chuyển sang `SUPERSEDED` (liên kết `supersededBy`), chỉ các cữ tương lai chưa diễn ra của đơn cũ chuyển `CANCELLED`; mọi cữ đã uống/bỏ lỡ trong quá khứ giữ nguyên không bị xóa.
   - Bảng `doses` khóa duy nhất theo `(prescriptionItemId, date, slot)` để đảm bảo thao tác **Tiếp tục đơn sau tái khám** (`extend`) chỉ sinh tiếp những ngày mới, không bao giờ đè hoặc nhân đôi cữ cũ.
   - Bảng `confirmations` có 2 trigger SQLite (`immutable_confirmations_UPDATE` và `immutable_confirmations_DELETE` gọi `RAISE(ABORT, 'append-only record')`) cùng 2 partial unique index (`one_initial_confirmation` và `one_correction_successor`). Nhờ vậy, khi người chăm sóc đính chính giờ uống, bản ghi gốc vẫn tồn tại vĩnh viễn để làm bằng chứng đối chiếu lâm sàng, chỉ bổ sung bản ghi mới trỏ qua `correctsConfirmationId` và cập nhật `doses.lastConfirmationId`.
2. **Đánh đổi thiết kế (Trade-offs) của mô hình JSON + Cột sinh ảo:**
   - *Ưu điểm:* Phù hợp ứng dụng SQLite đơn tiến trình quy mô MVP, không phải viết migration phức tạp mỗi khi thêm thuộc tính phụ trên form (ví dụ `instruction`, `times` tùy biến theo từng buổi), vẫn giữ toàn vẹn tham chiếu khóa ngoại thực (`FOREIGN KEY`) và truy vấn theo chỉ mục với `patientId`, `status`, `dedupKey`.
   - *Hạn chế & cách kiểm soát:* Có rủi ro lưu dư thông tin (`drugDisplayName` chụp nhanh tại thời điểm sinh cữ trên `doses`), tuy nhiên đây là **chủ đích nghiệp vụ y khoa** để lịch sử uống thuốc quá khứ không bị biến dạng nếu danh mục thuốc hoặc tên đơn sau này thay đổi.

---

## 4. Toàn vẹn, Hiệu năng, Phân quyền & Phương án Sao lưu/Khôi phục (Câu 8)

- **Giao dịch đồng bộ (`BEGIN IMMEDIATE`) & chống xung đột đồng thời:** Toàn bộ thao tác ghi đa bảng (xác nhận đơn sinh hàng trăm `doses`, xác nhận uống lồng audit log, xoay vòng `refreshTokens`, đổi mã ghép `pairingCodes` dùng 1 lần) chạy trong `db.transaction()` với `BEGIN IMMEDIATE` khóa ghi tức thời tại SQLite, kèm các partial unique index (`one_active_prescription`, `one_initial_confirmation`) để request đồng thời thứ hai nhận lỗi xung đột `409 CONFLICT` sạch sẽ thay vì ghi đè.
- **Tối ưu điểm nghẽn bộ lập lịch (Migration v4):** Bổ sung 3 expression index (`doses_status_idx`, `alerts_dedup_idx`, `prescriptions_status_idx`), cache `prepared statement` trong `stmts = new Map()` và chuyển điều kiện lọc sang `=` để `EXPLAIN QUERY PLAN` sử dụng trực tiếp index (`SEARCH doses USING INDEX doses_status_idx (<expr>=?)`), giảm thời gian chạy `tickMedication()` từ `3,53 ms` xuống `0,31 ms` trên 2.523 cữ.
- **Phân quyền & cô lập dữ liệu:** Mọi endpoint hồ sơ đều qua `ctx.caregiver` (JWT `HS256`) và `ctx.patientAccess(req, patientId)` kiểm tra `patient.caregiverId === req.actor.id`; thiết bị bệnh nhân/ủy quyền tách bằng `ctx.device`; lỗi hệ thống giữ nguyên scope `patientId` vào `auditLogs`.
- **Sao lưu & khôi phục (Backup & Restore):**
  - Dữ liệu nằm gọn trong một tệp `DATABASE_PATH` (`antam.sqlite` chế độ WAL) và thư mục báo cáo PDF (`data/reports/`).
  - Trên máy chủ triển khai có ổ đĩa bền vững (`DATA_DIR`), thực hiện sao lưu nhất quán nóng (hot backup) không cần dừng ứng dụng bằng lệnh `sqlite3 <DATA_DIR>/antam.sqlite ".backup '<BACKUP_DIR>/antam-YYYYMMDD.sqlite'"` (sao chép an toàn cả WAL journal) kết hợp đồng bộ thư mục `reports/`, và khôi phục bằng cách dừng tiến trình Node.js rồi thay thế tệp `.sqlite` dự phòng vào `DATABASE_PATH`.
