# Tính năng và quy tắc của An Tâm

Cập nhật ngày 27/11/2026.

An Tâm giúp người bệnh xem lịch và xác nhận đã uống thuốc. Khi đến giờ mà gia đình chưa thấy xác nhận, người chăm sóc có thể dựa vào các mốc dưới đây để biết lúc nào cần gọi nhắc.

## Diễn biến của một cữ hẹn lúc 7 giờ sáng

Các mốc áp dụng cho từng thuốc, tính theo giờ hẹn của thuốc đó và theo giờ Việt Nam.

| **Thời điểm** | **Hệ thống làm gì** | **Người dùng làm gì** |
| --- | --- | --- |
| **06:00** · Trước 60 phút | Bắt đầu cho phép xác nhận. Giờ uống từ 06:00 đến đúng 08:00 được xếp là đúng hạn. | Người bệnh xem tên thuốc, liều và chỉ xác nhận sau khi đã uống. |
| **07:00** · Đến giờ hẹn | Nếu cữ còn chờ, ứng dụng đang mở sẽ hiển thị danh sách thuốc và phát chuông trên máy người bệnh. | Thông báo chỉ có một nút **Xác nhận đã uống**. Bấm một lần cho các thuốc còn chờ trong cữ. |
| **07:30** · Sau 30 phút | Nếu máy chủ chưa nhận xác nhận, ứng dụng báo chuông cho người chăm sóc và hiện lời nhắc trên máy người nhà được ủy quyền. | Người chăm sóc hoặc người nhà chủ động gọi hỏi. Khi biết người bệnh đã uống, có thể **Xác nhận hộ**. |
| **08:00** · Đúng 60 phút | Vẫn tính đúng hạn nếu giờ uống được ghi nhận đúng 08:00. | Người bệnh tự xác nhận hoặc người nhà xác nhận hộ sau khi biết đã uống. |
| **Sau 08:00** · Quá 60 phút | Nếu còn thiếu xác nhận, cữ chuyển sang **Bỏ lỡ** và có cảnh báo quá hạn. | Nếu người bệnh uống lúc 08:15 và xác nhận, cữ chuyển sang **Xác nhận muộn**. |

### Đọc cảnh báo trước khi xác nhận hộ

Người chăm sóc mở **biểu tượng chuông** để xem cảnh báo chưa đọc. Với cữ **Bỏ lỡ**, có thể chọn **Đã gọi nhắc** trên màn hình Tổng quan sau khi gọi. Trên máy người nhà được ủy quyền, nút **Đã nhắc** ghi nhận họ đã nhắc người bệnh. Chỉ chọn **Xác nhận hộ** khi đã biết người bệnh uống thuốc.

**Nếu cữ sát nửa đêm,** khoảng đúng hạn vẫn kéo dài đủ 60 phút ở mỗi phía của giờ hẹn. Ví dụ, với cữ 23:30, giờ uống 00:15 hôm sau vẫn đúng hạn. Ngoài khoảng này, hệ thống chỉ chấp nhận giờ uống muộn thuộc ngày của cữ.

## Vai trò và cách sử dụng trong gia đình

| **Ai sử dụng** | **Có thể làm gì** |
| --- | --- |
| **Người bệnh** | Xem thuốc, liều, giờ uống, lần uống gần nhất và lịch tái khám. Có thể tăng cỡ chữ và tự xác nhận cữ đã uống trên giao diện web hoặc điện thoại. |
| **Người chăm sóc chính** | Quản lý nhiều hồ sơ người thân, nhập đơn, theo dõi cảnh báo, xác nhận hộ hoặc đính chính giờ uống. Ghi kết quả xét nghiệm, đặt lịch tái khám và tạo báo cáo. |
| **Người nhà được ủy quyền** | Theo dõi lịch thuốc và lịch hẹn của người bệnh được giao, nhận cảnh báo thiếu xác nhận, ghi đã nhắc hoặc xác nhận hộ. Người chăm sóc chính quản lý quyền này. |

### Liên kết đúng người và đúng thiết bị

**Người chăm sóc** đăng ký bằng tên hiển thị, email và mật khẩu. Sau đó tạo hồ sơ cho từng người bệnh, nhập tên gọi, năm sinh và giờ nhắc theo buổi. Chọn tên hồ sơ cần theo dõi trước khi nhập đơn hoặc ghi chỉ số.

Trong **Hồ sơ & thiết bị**, chọn người nhận và tạo mã 6 số. Người bệnh dùng mã khi đăng ký tài khoản, rồi đăng nhập những lần sau bằng email và mật khẩu. Cũng có thể nhập mã ở màn hình **Ghép thiết bị**. Mỗi mã dùng một lần trong 5 phút. Tạo lại mã cho cùng người sẽ thay mã cũ chưa dùng.

Để thêm người hỗ trợ, nhập tên và quan hệ ở **Người nhà được ủy quyền**, rồi tạo mã ghép cho máy của họ. **Thu hồi thiết bị** ngắt riêng máy đã chọn. **Thu hồi quyền** ngắt tất cả thiết bị của người nhà đó.

### Khi mất mạng hoặc dùng nhiều máy

Khi có mạng, thiết bị tải lịch hôm nay và 6 ngày tiếp theo. Trong lúc mất mạng, giữ ứng dụng mở để được nhắc theo lịch đã tải. Khi bấm xác nhận, máy lưu giờ bấm và hiển thị **chờ gửi**. Kết nối lại để gửi trong vòng 72 giờ theo cấu hình mặc định. Đồng bộ trước khi đăng xuất để giữ các xác nhận đang chờ.

Giả sử người bệnh xác nhận lúc **07:10** khi mất mạng. Đến 07:30, người chăm sóc vẫn có thể nhận cảnh báo. Nếu máy gửi thành công lúc 08:20, hệ thống dùng mốc 07:10 để tính đúng hạn. Nếu một máy khác đã xác nhận trước, hệ thống giữ bản ghi hợp lệ đầu tiên.

Để nghe chuông, mở trang ứng dụng và chạm hoặc nhấn phím một lần nếu trình duyệt yêu cầu. Khi chưa tải lịch lên máy, cần kết nối mạng để nhận lịch đầu tiên.

## Từ đơn thuốc đến lịch uống hằng ngày

### Nhập và xác nhận đơn

Trong **Đơn thuốc**, người chăm sóc nhập ngày kê, ngày bắt đầu và ngày tái khám. Với từng thuốc, chọn từ danh mục hoặc nhập tên theo đơn, điền liều, buổi uống, giờ uống và hướng dẫn. Ô số lượng nhận từ 0,5 đến 50 đơn vị mỗi lần, theo bước 0,5.

Chọn **Lưu nháp và xem lại** để kiểm tra đơn. Đơn nháp còn sửa hoặc hủy được. Nếu danh mục cho thấy hai thuốc trùng hoạt chất, ứng dụng hiện cảnh báo và yêu cầu đánh dấu đã hỏi bác sĩ hoặc dược sĩ trước khi xác nhận.

Trước khi bấm **Xác nhận đơn**, người chăm sóc xem số cữ sẽ tạo, số cữ đơn cũ sẽ hủy và có thể thêm lịch tái khám. Hệ thống tạo lịch cho từng thuốc từ ngày bắt đầu đến hết ngày tái khám. Qua ngày đó, đơn chuyển sang **Hết hạn**.

### Giờ mặc định và cách gom thuốc

| **Khung giờ** | **Sáng** | **Trưa** | **Chiều** | **Tối** |
| --- | --- | --- | --- | --- |
| Giờ mặc định | 07:00 | 11:30 | 15:00 | 19:00 |
| Giờ có thể chọn | 00:00–09:59 | 10:00–14:59 | 15:00–17:59 | 18:00–23:59 |

Có thể đặt giờ riêng cho từng thuốc trong khung của buổi. Đổi giờ mặc định trong hồ sơ chỉ áp dụng cho đơn xác nhận sau đó. Máy bệnh nhân gom các thuốc có cùng ngày, buổi và giờ hẹn vào một cữ. Ví dụ, hai thuốc lúc 07:00 có chung nút xác nhận. Thuốc lúc 07:30 có lời nhắc riêng.

### Khi đổi đơn hoặc tiếp tục điều trị

**Thay đơn.** Mỗi hồ sơ có tối đa một đơn hiệu lực. Khi xác nhận đơn mới, hệ thống đánh dấu đơn đang dùng là **Bị thay thế**, hủy các cữ chưa tới giờ của đơn cũ và giữ lịch sử đã ghi.

**Tiếp tục đơn sau tái khám.** Khi bác sĩ giữ nguyên thuốc, liều và giờ uống, người chăm sóc mở đơn đang dùng hoặc đơn hết hạn gần nhất nếu chưa có đơn hiệu lực. Chọn ngày hẹn mới sau hôm nay và sau hẹn cũ. Hệ thống nối lịch sau ngày hẹn cũ. Nếu đơn đã hết hạn, lịch bắt đầu lại từ cữ sắp tới.

**Xóa đơn.** Hệ thống hủy cữ chưa đến giờ và cữ đang chờ của đơn đã xóa. Lịch sử uống thuốc, cữ đã bỏ lỡ và lịch tái khám đã tạo vẫn tra cứu được.

## Theo dõi kết quả và chuẩn bị tái khám

### Tra cứu cữ thuốc và sửa giờ uống

Ở **Lịch cữ thuốc**, người chăm sóc lọc theo khoảng ngày hoặc trạng thái, mở cữ để xem từng thuốc, người xác nhận và giờ uống. Khi biết người bệnh đã uống một thuốc cụ thể, có thể **Xác nhận hộ** riêng thuốc đó.

Nếu giờ đã ghi bị sai, người chăm sóc chọn **Sửa giờ** trong chi tiết thuốc, nhập giờ thực tế rồi lưu. **Lịch sử sửa giờ** giữ cả bản ghi gốc và các lần đính chính để gia đình tra lại ai đã ghi và ai đã sửa.

### Đọc tỷ lệ tuân thủ trên Tổng quan

Chọn kỳ **7, 30 hoặc 90 ngày** để xem xu hướng cùng lịch hôm nay, lần uống gần đây, đơn đang dùng và lịch hẹn. Hệ thống thống kê từng thuốc, kể cả khi nhiều thuốc hiện chung một nút xác nhận trên điện thoại.

**Tỷ lệ đúng hạn** bằng số lần uống đúng hạn (tự xác nhận và xác nhận hộ) chia cho số lần đã có kết quả (đúng hạn, xác nhận muộn hoặc bỏ lỡ). **Tỷ lệ có ghi nhận** tính thêm các lần xác nhận muộn vào tử số. Ví dụ, 8 lần đúng hạn, 1 lần muộn và 1 lần bỏ lỡ cho hai tỷ lệ lần lượt là 80% và 90%.

### Xét nghiệm và lịch hẹn

Trong **Chỉ số & tái khám**, người chăm sóc nhập ngày xét nghiệm, giá trị, đơn vị và ghi chú. Có biểu đồ riêng cho HbA1c, đường huyết lúc đói và đường huyết sau ăn 2 giờ. Với **Chỉ số khác**, ghi tên vào phần ghi chú và tra lại trong bảng kết quả.

Chọn **Thêm lịch tái khám**, nhập ngày hẹn và số ngày nhắc trước từ 0 đến 14, mặc định là 2. Chọn 0 để nhận cảnh báo vào ngày hẹn. Người bệnh và người được ủy quyền xem ngày hẹn trên lịch của mình. Qua ngày hẹn mà chưa có xác nhận, hệ thống chuyển lịch sang **Không đi khám**. Nếu đã đi khám, người chăm sóc có thể cập nhật trong **Lịch đã qua**.

### Báo cáo cho bác sĩ và nhật ký

Trong **Báo cáo PDF**, chọn kỳ **30, 60 hoặc 90 ngày** rồi tạo báo cáo. Khi trạng thái là **Sẵn sàng**, mở xem hoặc tải PDF gồm thông tin đơn thuốc, mức tuân thủ, kết quả xét nghiệm, các cữ bỏ lỡ hoặc muộn và nhật ký từng thuốc kèm người xác nhận.

Ở **Nhật ký thao tác**, chọn hồ sơ rồi tìm theo nội dung hoặc người thực hiện, lọc theo vai trò hay loại thao tác. Mở từng dòng để xem thời điểm, kết quả và chi tiết sự kiện.

### Thử các mốc nhắc trên bản mô phỏng

Mở **Mô phỏng thời gian**, chọn **Tới cữ tiếp theo** và để cữ chờ. Bấm **+15 phút** hai lần để xem cảnh báo 30 phút. Chọn **Skip quá giờ** để xem cữ chuyển sang Bỏ lỡ.
