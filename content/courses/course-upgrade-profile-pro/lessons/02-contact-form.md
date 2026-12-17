## Chào mừng đến Bài 2 — Thêm Form Liên Hệ Nhận Tin Nhắn Thật
Ở Khóa 1, nút "Liên hệ" trên web mới chỉ là giao diện mẫu, khách bấm vào chưa gửi đi đâu cả. Bài này giúp bạn biến nó thành **Form Liên Hệ hoạt động thật 100%**: khách điền tên, email/SĐT và lời nhắn trên web → **sau 5 giây tin nhắn bay thẳng vào Gmail của bạn** — hoàn toàn 0đ bằng **Formspree**.

:::info Tại sao chọn Formspree cho người mới? Vì bạn không cần tự cài máy chủ gửi mail phức tạp, chỉ cần copy đúng 1 đường link Endpoint dán vào Antigravity là chạy ngay.

## Bước 1: Đăng ký tài khoản Formspree miễn phí (0đ)
Mục tiêu: tạo tài khoản nhận tin nhắn từ website.
- Mở trình duyệt vào https://formspree.io.
- Bấm nút **Get Started** (góc trên bên phải).
- Nhập **Email bạn thường xuyên kiểm tra** (ví dụ Gmail cá nhân) và đặt mật khẩu, bấm **Register**.
- Mở hộp thư Gmail vừa đăng ký, tìm email xác nhận từ Formspree và bấm nút **Confirm Email**.

:::warning Nhớ dùng đúng Email bạn muốn nhận tin nhắn khách hàng và bắt buộc bấm link xác nhận trong Gmail thì Formspree mới cho gửi thư.
:::success Làm đúng thì bạn đăng nhập được vào bảng điều khiển (Dashboard) của Formspree.
Bài tập nhỏ: xác nhận đã thấy màn hình trống có nút **+ New Form**.

## Bước 2: Tạo Form nhận tin & copy đường link Endpoint
Mục tiêu: lấy đường link nhận dữ liệu riêng cho website của bạn.
- Trong Formspree Dashboard, bấm nút **+ New Form** (hoặc dấu `+` bên cạnh mục Forms).
- Ô **Form Name**: gõ `Lien He Web Profile`.
- Ô **Send emails to**: chọn đúng email của bạn.
- Bấm **Create Form**.
- Ngay trên màn hình vừa mở, nhìn mục **Form Endpoint** có đường link dạng `https://formspree.io/f/xabcdefg` → bấm nút **Copy**.

:::info Đường link `https://formspree.io/f/...` chính là "hòm thư" riêng của web bạn. Ai gửi form trên web, Formspree sẽ nhận vào link này rồi chuyển tiếp về Gmail cho bạn.
:::success Làm đúng thì bạn đã copy được đường link dạng `https://formspree.io/f/...`.
Bài tập nhỏ: dán tạm link đó ra Notepad để chuẩn bị đưa vào Antigravity ở Bước 4.

## Bước 3: Mở lại project My-Profile trong Antigravity
Mục tiêu: mở đúng thư mục code từ Khóa 1 để AI chỉnh sửa.
- Mở ứng dụng **Antigravity** trên máy tính.
- Bấm **Open Folder** → vào `Downloads` → chọn thư mục `my profile` → bấm **Select Folder**.
- Kiểm tra cột bên trái (Explorer) có đủ file `package.json`, thư mục `src` hoặc `app`.

:::warning Nếu mở nhầm thư mục trống bên ngoài, AI sẽ không thấy code web cũ của bạn. Hãy đảm bảo nhìn thấy file `package.json` ở cột trái.
:::success Làm đúng thì project web profile đã sẵn sàng trong Antigravity.
Bài tập nhỏ: mở khung chat AI ở cột bên phải.

## Bước 4: Dán Prompt nhờ Antigravity gắn Form Liên Hệ thật
Mục tiêu: để AI tự viết toàn bộ code gửi form, kiểm tra dữ liệu và hiển thị thông báo đẹp.
- Copy nguyên khối prompt bên dưới, **thay đoạn `https://formspree.io/f/THAY_LINK_CUA_BAN`** bằng link bạn vừa copy ở Bước 2, rồi dán vào khung chat AI của Antigravity:

```prompt
Hãy nâng cấp phần Liên hệ (Contact) trên website của tôi thành một form gửi tin nhắn thật bằng fetch POST (header Accept: application/json) tới endpoint: https://formspree.io/f/THAY_LINK_CUA_BAN

Yêu cầu chi tiết:
- Gồm 3 ô nhập rõ ràng: Họ tên, Email hoặc Số điện thoại, Nội dung cần trao đổi
- Kiểm tra bắt buộc nhập đủ 3 ô trước khi cho gửi
- Khi đang gửi: đổi chữ trên nút thành "Đang gửi..." và khóa nút để tránh bấm đúp
- Khi gửi thành công: xóa trắng 3 ô nhập và hiện hộp thông báo màu xanh "Cảm ơn bạn! Tin nhắn đã được gửi thành công, tôi sẽ phản hồi sớm."
- Khi gửi lỗi mạng: hiện thông báo màu đỏ dễ hiểu bằng tiếng Việt
- Giữ nguyên phong cách thiết kế đẹp sẵn có của website
```

- Nếu AI hiện kế hoạch triển khai (Implementation Plan), cứ trả lời `Đồng ý, triển khai giúp tôi`.

:::info Đây là **Prompt AI** — dán vào khung chat bên phải của Antigravity, KHÔNG gõ vào cửa sổ CMD.
:::success Làm đúng thì AI sẽ chỉnh sửa file giao diện Contact và báo đã hoàn tất.
Bài tập nhỏ: kiểm tra trong code AI vừa sửa xem link `https://formspree.io/f/...` đã khớp 100% link của bạn chưa.

## Bước 5: Chạy thử trên máy tính & kiểm tra Gmail nhận thư thật
Mục tiêu: test gửi 1 tin nhắn mẫu và thấy nó bay thật vào hộp thư đến.
- Mở terminal trong Antigravity (hoặc CMD trong thư mục `my profile`) và chạy lệnh:

```cmd
npm run dev
```

- Mở trình duyệt vào địa chỉ terminal báo (thường là `http://localhost:3000` hoặc `http://localhost:5173`).
- Kéo xuống phần **Liên hệ**, nhập thử: Tên `Test Khach Hang`, SĐT `0901234567`, Nội dung `Mình muốn hỏi về dịch vụ của bạn` → bấm **Gửi**.
- Chờ web hiện thông báo màu xanh thành công, rồi mở **Gmail** của bạn lên (kiểm tra cả mục **Quảng cáo / Spam** ở lần đầu tiên).

:::warning Nếu ở lần gửi đầu Formspree hiện trang xác nhận không phải robot (reCAPTCHA), bạn chỉ cần bấm xác nhận 1 lần là xong — các lần sau gửi mượt trực tiếp.
:::success Làm đúng thì bạn nhận được email từ Formspree chứa đầy đủ tên, SĐT và lời nhắn vừa gõ!
Bài tập nhỏ: chụp lại ảnh email vừa nhận để ăn mừng tính năng backend đầu tiên chạy thật.

## Bước 6: Đẩy bản nâng cấp lên GitHub để Vercel tự cập nhật
Mục tiêu: đưa Form Liên Hệ lên website chính thức cho mọi người dùng.
- Quay lại khung chat AI của Antigravity và dán prompt sau:

```prompt
Hãy chạy npm run build để kiểm tra không có lỗi, sau đó git add, git commit với nội dung "them form lien he" và git push lên GitHub giúp tôi
```

- Mỗi khi hiện hộp thoại **Run command?**, bấm nút **Run** màu xanh cho tới khi AI báo đã push thành công.
- Chờ khoảng 1–2 phút, mở tên miền chính thức của bạn trên điện thoại và gửi thử 1 tin nhắn thật.

:::success Từ giờ bạn không còn sợ bỏ lỡ khách hàng ghé web nữa — ai nhắn tin là Gmail trên điện thoại bạn báo ngay!
Bài tập nhỏ: xác nhận đã nhận được tin nhắn test gửi từ tên miền chính thức (không phải `localhost`).
