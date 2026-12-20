# Báo cáo Review Chéo Sản phẩm — Nhóm N05 (`che_do_an_173820_n05`)

- **Nhóm thực hiện review:** Nhóm N01 (`173820_n01` — `CS-5: dai_thao_duong`, An Tâm v1.0)
- **Sản phẩm được review (phân công `N01 → N05`):** **DietCare** — Hệ thống kiểm soát chế độ ăn (`CS-22: che_do_an`, Nhóm `173820_n05`)
- **Phạm vi kiểm tra:** Dùng thử trực tiếp bản triển khai online `https://dietcare-n05.vercel.app` kết hợp rà soát mã nguồn sản phẩm tại PR [#94](https://github.com/fossbk-spec/ktpmud-project/pull/94) (commit `d1b696c`)
- **Ngày thực hiện:** `20/12/2026`

---

## 1. Tóm tắt đánh giá sản phẩm

| Hạng mục sản phẩm | Đánh giá | Nhận xét ngắn gọn |
|---|:---:|---|
| Giao diện & Trải nghiệm người dùng (UI/UX) | **Tốt** | Giao diện đẹp, dễ nhìn, trực quan sinh động; dùng mượt trên cả máy tính và điện thoại (hỗ trợ cài như ứng dụng PWA). |
| Tính thực tế & Mức độ đáp ứng nhu cầu | **Tốt** | Tính thực tế cao, đánh trúng nhu cầu theo dõi ăn uống hằng ngày; có sẵn bản chạy online ổn định và tài khoản dùng thử. |
| Kho dữ liệu thực phẩm, Lập kế hoạch & Gợi ý món | **Khá** | Kho dữ liệu phong phú (176 mục thực phẩm/món ăn), nhưng chưa có kho nguyên liệu nấu ăn tươi sống; phần lập kế hoạch mới đưa ra mức calo, còn tính năng gợi ý món đang trả về danh sách gần như giống hệt nhau giữa các bữa. |
| Báo cáo dinh dưỡng & Xuất PDF | **Khá** | Đã xuất được báo cáo PDF theo khoảng ngày nhưng định dạng trình bày file PDF cần được chuẩn hóa đẹp và rõ ràng hơn. |
| Nền tảng kỹ thuật, Bảo mật & Xử lý OCR | **Tốt** | Backend có 96/96 test tự động trên PostgreSQL, cơ chế bảo mật tốt (`token_version`, rate limit đăng nhập, `audit_logs`); xử lý thực tế khi chưa bật OCR vào luồng chính do ảnh thật còn sai số cao. |

---

## 2. Điểm mạnh nổi bật của DietCare

1. **Giao diện đẹp, dễ nhìn, trực quan sinh động:**
   - Bố cục các màn hình tổng quan, nhật ký ăn, gợi ý món và lịch theo dõi được trình bày gọn gàng, màu sắc dễ chịu, dễ thao tác ngay từ lần dùng đầu tiên.
   - Hỗ trợ giao diện điện thoại và cài đặt như ứng dụng (PWA), thuận tiện cho việc ghi nhận bữa ăn hằng ngày.
2. **Tính thực tế cao, đúng nhu cầu sử dụng:**
   - Giải quyết đúng bài toán ghi chép dinh dưỡng bằng món ăn Việt Nam (phở bò, cơm, khẩu phần quen thuộc như 1 bát, 1 đĩa, 1 ổ) thay vì chỉ có dữ liệu món Tây như nhiều ứng dụng nước ngoài.
   - Tính năng thiết lập kế hoạch 5 bước (tính BMI theo ngưỡng châu Á, BMR Mifflin–St Jeor, TDEE, chia calo theo nhịp sinh hoạt), tìm món không dấu và cảnh báo vượt ngưỡng calo/đường/natri đều rất thiết thực — người dùng trải nghiệm thực tế cũng có nhu cầu sử dụng sản phẩm này.
3. **Kho dữ liệu món ăn phong phú:**
   - Hệ thống có 176 mục thực phẩm/món ăn Việt Nam đa dạng, giúp người dùng nhanh chóng tìm thấy nhiều món phổ biến trong bữa ăn hằng ngày và dễ dàng chép bữa từ hôm qua hoặc tự thêm món riêng.
4. **Chất lượng kỹ thuật và định hướng an toàn dữ liệu tốt:**
   - Hệ thống có 96 ca kiểm thử tự động phía backend (phủ 81,64% dòng mã), thu hồi phiên đăng nhập mọi thiết bị tức thì bằng `token_version`, giới hạn đăng nhập chống dò mật khẩu (`10 lần sai/15 phút`) và lưu `audit_logs`.
   - Với tính năng OCR đọc nhãn dinh dưỡng, nhóm đánh giá thực nghiệm trung thực (ảnh thật chỉ đạt `4/20 = 20%`) và chủ động không đưa vào luồng nhập chính để tránh sai lệch số liệu cho người dùng.

---

## 3. Hạn chế & Đề xuất cải thiện cho sản phẩm DietCare

### 1. Bổ sung kho dữ liệu nguyên liệu nấu ăn tươi sống/cơ bản
- **Thực tế khi dùng thử & đối chiếu mã nguồn:** Danh sách thực phẩm hiện có tới **176 mục** (`150` món trong `seed.sql` + `25` mục nhóm `Thành phần` và `1` món ghép trong `src/api-gateway/src/db/ingredients.js`), nhưng trên giao diện gần như toàn bộ là món ăn chế biến sẵn; ngay cả 25 mục nhóm `Thành phần` cũng chủ yếu là đồ đã chế biến/topping cho món quán (*thịt bò chín, thịt gà luộc, thịt lợn nướng, sườn nướng, nước dùng phở, pate, chả lụa, xúc xích...*) chứ **chưa có kho nguyên liệu nấu ăn tươi sống** (thịt/cá sống theo phần cắt, gạo/ngũ cốc, rau củ cụ thể, gia vị cơ bản như nước mắm, muối...). Trong thực tế, mỗi gia đình và mỗi quán ăn có cách chế biến, nêm nếm và định lượng khác nhau nên thông số dinh dưỡng của món ăn gợi ý chỉ có tác dụng tham khảo.
- **Đề xuất:** Bổ sung bộ dữ liệu **nguyên liệu nấu ăn thô** phổ biến (tính theo 100 g / ml và đơn vị nấu ăn quen thuộc) kèm phân mục tách biệt giữa *Món ăn* và *Nguyên liệu* để người dùng tự nấu ăn tại nhà có thể chọn từng nguyên liệu và tính dinh dưỡng sát thực tế hơn.

### 2. Nâng cấp tính năng gợi ý món & bổ sung thực đơn kế hoạch theo mục tiêu
- **Thực tế khi dùng thử & đối chiếu mã nguồn (`src/api-gateway/src/routes/recommendations.js`):**
  - Ở bước lập kế hoạch, hệ thống hiện mới chỉ tính và đưa ra **con số mức calo nên nạp vào** (theo ngày/bữa) chứ chưa gợi ý sẵn một kế hoạch ăn uống cụ thể đi kèm.
  - Ở phần **"Hôm nay ăn gì?"**, tính năng gợi ý món đã có nhưng còn mang tính tượng trưng vì **danh sách gợi ý giữa các bữa (sáng/trưa/tối) gần như y hệt nhau**. Đối chiếu mã nguồn cho thấy thuật toán `calculateScore()` chỉ xếp hạng tất định toàn bộ 150 món theo khoảng cách tới `mealBudget` (`breakfast: 25%`, `lunch: 35%`, `dinner: 30%`) mà **chưa phân loại món theo từng buổi ăn**, **chưa lọc trùng món đã ăn/đã gợi ý ở bữa khác**, và **chưa ghép thành bữa hoàn chỉnh đủ nhóm chất** (tinh bột + đạm + rau/canh).
- **Đề xuất:** Phân nhóm món phù hợp theo từng bữa (sáng / bữa chính / bữa phụ), tránh lặp lại món giữa các bữa trong ngày, và phát triển **gợi ý thực đơn / kế hoạch ăn mẫu bám theo mục tiêu** (giảm cân, giữ cân, tăng cơ hoặc kiểm soát đường/natri) ghép đủ nhóm chất thay vì chỉ liệt kê các món đơn lẻ có calo gần ngân sách.

### 3. Chuẩn hóa định dạng tệp PDF xuất ra từ Báo cáo dinh dưỡng
- **Thực tế khi dùng thử:** Tính năng xuất báo cáo dinh dưỡng ra PDF đã hoạt động, tuy nhiên định dạng trình bày của tệp PDF xuất ra chưa thật gọn gàng và chuẩn hóa.
- **Đề xuất:** Chuẩn hóa lại mẫu PDF (`src/api-gateway/src/routes/reports.js`) về bố cục trang, căn lề, phân cấp tiêu đề, độ rộng cột bảng số liệu, tóm tắt chỉ số nổi bật và cảnh báo vượt ngưỡng để tệp báo cáo trông chuyên nghiệp, dễ đọc khi người dùng lưu trữ hoặc gửi bác sĩ/chuyên gia dinh dưỡng.

### 4. Một số cải thiện kỹ thuật để sản phẩm ổn định hơn
- **Xử lý chuẩn múi giờ Việt Nam (`UTC+7`) trong báo cáo:** Khắc phục triệt để lỗi lệch ngày khi tổng hợp báo cáo theo múi giờ địa phương (`BUG-10`, cân nhắc dùng `TIMESTAMPTZ` hoặc cố định múi giờ `Asia/Ho_Chi_Minh`).
- **Siết chặt cấu hình API ở môi trường chạy thật:** Giảm giới hạn `express.json({ limit: '4mb' })` xuống mức hợp lý (~`128kb–256kb`) cho các API JSON thông thường và chỉ bật CORS cho `localhost` / `*.app.github.dev` khi ở môi trường phát triển (`NODE_ENV !== 'production'`).
- **Mở rộng kiểm thử giao diện & đo hiệu năng API nghiệp vụ:** Bổ sung kiểm thử tự động phía Frontend (logic form/hiển thị) và đo thêm độ trễ các API nghiệp vụ có truy vấn CSDL (ghi bữa ăn, tổng hợp báo cáo, xuất PDF) bên cạnh `/health`.

---

## 4. Kết luận

**DietCare** là một sản phẩm có giao diện đẹp, trực quan sinh động, tính thực tế cao và nền tảng kỹ thuật tốt. Nếu nhóm N05 tiếp tục hoàn thiện 3 điểm trọng tâm về trải nghiệm sản phẩm — **mở rộng dữ liệu nguyên liệu nấu ăn**, **bổ sung thực đơn/kế hoạch gợi ý theo mục tiêu** và **chuẩn hóa định dạng tệp PDF báo cáo dinh dưỡng** — ứng dụng sẽ rất thực dụng và sẵn sàng phục vụ tốt nhu cầu sử dụng hằng ngày của người dùng.
