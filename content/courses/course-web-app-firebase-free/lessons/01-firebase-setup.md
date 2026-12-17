## Chào mừng đến Khóa 4 — Xây Web App Có Đăng Nhập & Database 0đ
Ở Khóa 1–3, website của bạn chỉ hiển thị thông tin cố định hoặc gửi form. Sang **Khóa 4**, bạn sẽ làm được thứ trước đây phải thuê lập trình viên: **một Web App thật có tài khoản đăng nhập và lưu dữ liệu riêng cho từng người dùng** — với chi phí **0đ/tháng** nhờ **Firebase Spark + Vercel Hobby**.

:::info Đừng sợ 2 từ tiếng Anh này — hiểu cực kỳ đơn giản:
- **Firebase Authentication (Auth)** = Người bảo vệ gác cổng kiểm tra Email & Mật khẩu.
- **Cloud Firestore (Database)** = Tủ hồ sơ điện tử lưu dữ liệu của từng người dùng.

## Bước 1: Tạo dự án mới trên Firebase Console (Gói Spark 0đ)
Mục tiêu: có 1 dự án Firebase miễn phí, không cần thẻ tín dụng và không bao giờ tự ngủ/tắt.
- Mở trình duyệt vào https://console.firebase.google.com và đăng nhập bằng tài khoản Google.
- Bấm nút **Create a project (Tạo dự án)**.
- Đặt tên dự án (ví dụ `my-webapp`), tick đồng ý điều khoản → bấm **Continue**.
- Ở màn hình Google Analytics: bạn có thể gạt **Tắt (Off)** cho gọn nhanh → bấm **Create project** và chờ khoảng 20 giây → bấm **Continue**.

:::success Làm đúng thì bạn sẽ vào trang **Project Overview** và nhìn thấy nhãn **Spark — No-cost ($0/month)** ở góc dưới bên trái.
Bài tập nhỏ: xác nhận bạn đã vào được màn hình chính của dự án vừa tạo.

## Bước 2: Bật tính năng Đăng nhập bằng Email & Mật khẩu
Mục tiêu: kích hoạt cổng đăng nhập cho người dùng.
- Ở menu cột bên trái (mục *Project shortcuts* hoặc *Build*), bấm **Authentication**.
- Bấm nút **Get started (Bắt đầu)**.
- Ở tab **Sign-in method**, bấm vào dòng **Email/Password**.
- Gạt bật công tắc đầu tiên (**Enable**) — giữ nguyên công tắc thứ 2 tắt → bấm **Save (Lưu)**.

:::success Làm đúng thì dòng **Email/Password** hiện chữ **Enabled** màu xanh lá.
Bài tập nhỏ: xác nhận đã bật thành công Email/Password.

## Bước 3: Tạo sẵn 1 tài khoản dùng thử để lát test đăng nhập
Mục tiêu: có ngay 1 email & mật khẩu hợp lệ để thử đăng nhập ở Bài 2.
- Ngay trong trang **Authentication**, chuyển sang tab **Users** ở phía trên.
- Bấm nút **Add user (Thêm người dùng)**.
- Nhập Email của bạn và một mật khẩu dễ nhớ (tối thiểu 6 ký tự, ví dụ `Test123456!`) → bấm **Add user**.

:::info Tạo user sẵn giúp bạn kiểm tra luồng đăng nhập ngay lập tức mà không cần tự xây trang đăng ký rườm rà.
:::success Làm đúng thì tài khoản vừa tạo xuất hiện trong danh sách kèm mã **User UID**.
Bài tập nhỏ: nhớ lại email và mật khẩu vừa đặt.

## Bước 4: Khởi tạo Cơ sở dữ liệu Firestore (chọn máy chủ Singapore)
Mục tiêu: tạo tủ dữ liệu chạy nhanh nhất cho người dùng ở Việt Nam.
- Ở menu cột trái, bấm **Firestore** (hoặc **Firestore Database**) → bấm **Create database**.
- Mục **Location (Vị trí máy chủ)**: chọn **`asia-southeast1 (Singapore)`** → bấm **Next**.
- Mục **Security rules**: chọn **Start in production mode** (khóa mặc định an toàn ngay từ đầu) → bấm **Create**.
- Chờ khoảng 30 giây để Google khởi tạo xong cơ sở dữ liệu.

:::warning Nhớ chọn đúng **`asia-southeast1 (Singapore)`** ở lần tạo đầu tiên vì sau khi tạo xong không đổi khu vực được. Máy chủ Singapore giúp web tải nhanh gấp 3 lần so với máy chủ Mỹ!
:::success Làm đúng thì màn hình Firestore mở ra trang **Data** trống sẵn sàng lưu dữ liệu.
Bài tập nhỏ: xác nhận bạn thấy 2 tab **Data** và **Rules** ở thanh trên cùng.

## Bước 5: Lấy bộ cấu hình Client (`firebaseConfig` — 6 biến trình duyệt)
Mục tiêu: lấy 6 thông số để giao diện trình duyệt biết kết nối tới dự án Firebase nào.
- Bấm biểu tượng **Bánh răng (Settings)** góc trên bên trái → chọn **Project settings**.
- Kéo xuống dưới cùng mục **Your apps** → bấm biểu tượng Web **`</>`**.
- Đặt tên app (ví dụ `My WebApp`) → bấm **Register app**.
- Màn hình hiện ra đoạn code `const firebaseConfig = { apiKey: "...", authDomain: "...", ... }` → copy toàn bộ đoạn này lưu tạm vào Notepad.
- Bấm **Continue to console**.

:::info 6 thông số trong `firebaseConfig` là thông tin công khai dành cho trình duyệt, chỉ dùng để gọi cổng đăng nhập Firebase.
:::success Làm đúng thì bạn đã lưu đủ 6 dòng: `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`.
Bài tập nhỏ: kiểm tra không bị copy thiếu dấu ngoặc kép nào.

## Bước 6: Tải chìa khóa Admin (`Service Account JSON` — 3 biến máy chủ)
Mục tiêu: lấy chìa khóa bí mật để server Next.js đọc/ghi dữ liệu an toàn.
- Vẫn ở trang **Project settings**, bấm sang tab **Service accounts** ở thanh ngang phía trên.
- Kéo xuống bấm nút xanh **Generate new private key** → bấm **Generate key** để xác nhận.
- Trình duyệt sẽ tự tải về 1 file `.json` (bên trong có 3 trường quan trọng nhất: `project_id`, `client_email`, và `private_key`).

:::warning **QUAN TRỌNG NHẤT KHÓA HỌC**: File JSON này là **chìa khóa vạn năng** vào toàn bộ dữ liệu dự án của bạn. **TUYỆT ĐỐI KHÔNG** gửi cho người lạ và **KHÔNG BAO GIỜ** đẩy lên GitHub công khai!
:::success Làm đúng thì bạn đã có đủ cả 2 bộ khóa (Client Config + Service Account JSON) để bắt đầu dựng Web App ở Bài 2.
Bài tập nhỏ: cất file JSON vừa tải vào một thư mục riêng an toàn trên máy.
