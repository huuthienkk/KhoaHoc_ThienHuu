## Chào mừng đến Bài 1 — Gắn Tên Miền Riêng
Sau Khóa 1, website của bạn đang có link dạng `my-profile.vercel.app`. Link này hoàn toàn chạy được, nhưng khi gửi cho khách hàng hoặc nhà tuyển dụng, một địa chỉ riêng như `tenban.com` hoặc `tenban.vn` sẽ tạo cảm giác **uy tín và chuyên nghiệp hơn rất nhiều**.

:::info Đừng lo nếu bạn chưa từng nghe từ "DNS", "bản ghi A" hay "CNAME". Bạn chỉ cần hiểu đơn giản: **Tên miền là số nhà**, còn **Vercel là ngôi nhà**. Bài này sẽ hướng dẫn bạn từng cú click để nối số nhà vào đúng ngôi nhà.

## Bước 1: Hiểu nhanh 2 thứ cần có trước khi làm
Mục tiêu: biết rõ mình cần chuẩn bị gì để không bị bỡ ngỡ.
- **Thứ 1**: Project `My-Profile` đã deploy thành công trên https://vercel.com từ Khóa 1.
- **Thứ 2**: Một tên miền riêng đã mua (tại Tenten, Mắt Bão, PA Việt Nam, Namecheap hoặc Cloudflare Registrar).
- Nếu chưa mua tên miền, bạn nên chọn tên ngắn, không dấu, dễ đọc (ví dụ: `nguyenvanan.vn`, `anstudio.com` hoặc đuôi `.id.vn` / `.io.vn` giá rất rẻ cho cá nhân).

:::info Bạn có thể đọc trước toàn bộ 7 thẻ của bài này để hiểu quy trình trước khi bấm mua tên miền.
:::success Làm đúng thì bạn đã có sẵn tài khoản Vercel và tên miền muốn gắn.
Bài tập nhỏ: ghi tên miền của bạn ra giấy/Notepad (viết thường, không có `https://` ở đầu, ví dụ `tenban.com`).

## Bước 2: Mở đúng trang quản trị DNS của tên miền
Mục tiêu: tìm thấy bảng **Quản lý DNS (DNS Management)** nơi bạn sẽ dán thông số từ Vercel.
- Đăng nhập vào trang web nơi bạn đã mua tên miền.
- Bấm vào mục **Quản lý tên miền (My Domains / Danh sách tên miền)**.
- Chọn đúng tên miền của bạn → bấm nút **Cài đặt DNS / Quản lý DNS / DNS Records**.

:::warning Đừng nhầm giữa **Nameserver** và **Bản ghi DNS (DNS Records)**. Bạn cần vào nơi có bảng các dòng ghi `Type` (A, CNAME, TXT...), `Host / Name` và `Value / IP`.
:::success Làm đúng thì bạn đang nhìn thấy bảng danh sách bản ghi DNS của tên miền.
Bài tập nhỏ: giữ nguyên tab trình duyệt này mở, mở thêm 1 tab mới cho Bước 3.

## Bước 3: Mở mục Domains trên Vercel
Mục tiêu: khai báo tên miền vào đúng project `My-Profile` trên Vercel.
- Ở tab trình duyệt mới, vào https://vercel.com và đăng nhập.
- Bấm vào project `My-Profile` của bạn (từ Khóa 1).
- Ở thanh menu ngang phía trên, bấm **Settings**.
- Ở cột menu bên trái, bấm **Domains**.

:::info Nếu bạn có nhiều project trên Vercel, hãy kiểm tra kỹ tên project ở góc trên bên trái đúng là `My-Profile`.
:::success Làm đúng thì bạn thấy ô nhập **Add Domain** trên màn hình.
Bài tập nhỏ: xác nhận bạn đã đứng đúng trang `Settings → Domains`.

## Bước 4: Thêm tên miền vào Vercel & chọn chế độ khuyên dùng
Mục tiêu: để Vercel sinh ra đúng 2 dòng thông số DNS bạn cần điền.
- Gõ tên miền của bạn vào ô trống (ví dụ `tenban.com` — **không gõ** `https://` hay `www.`).
- Bấm nút **Add**.
- Nếu Vercel hỏi kiểu cấu hình, chọn mục **(Recommended)** — tự động chuyển hướng `www.tenban.com` về `tenban.com`.
- Bấm **Add** một lần nữa để xác nhận.

:::success Làm đúng thì ngay bên dưới sẽ hiện cảnh báo màu cam **Invalid Configuration** kèm bảng thông số gồm 2 dòng: bản ghi `A` (`76.76.21.21`) và bản ghi `CNAME` (`cname.vercel-dns.com`).
:::info Cảnh báo **Invalid Configuration** ở bước này là hoàn toàn bình thường vì ta chưa dán thông số sang bên nhà cung cấp tên miền!
Bài tập nhỏ: để nguyên tab Vercel này để copy chính xác từng ký tự ở Bước 5.

## Bước 5: Dọn bản ghi cũ & dán bản ghi A, CNAME vào DNS
Mục tiêu: nối tên miền về đúng máy chủ Vercel.
- Quay lại tab **Quản lý DNS** ở Bước 2.
- Tìm và **xóa** các bản ghi `A` hoặc `CNAME` mặc định cũ đang có Host là `@` hoặc `www` (nếu có) để tránh xung đột.
- Bấm **Thêm bản ghi (Add Record)** tạo dòng thứ 1:
  - Type / Loại: `A`
  - Name / Host: `@` (một số nhà cung cấp VN để trống hoặc gõ chính tên miền)
  - Value / Giá trị: `76.76.21.21`
- Bấm **Thêm bản ghi** tạo dòng thứ 2:
  - Type / Loại: `CNAME`
  - Name / Host: `www`
  - Value / Giá trị: `cname.vercel-dns.com`
- Bấm **Lưu (Save)**.

:::warning Nếu bạn quản lý DNS trên **Cloudflare**, hãy bấm tắt biểu tượng đám mây cam thành **đám mây xám (DNS only)** cho cả 2 dòng trên để Vercel cấp chứng chỉ ổ khóa HTTPS ngay lập tức không bị lỗi.
:::success Làm đúng thì bảng DNS đã lưu đủ 2 dòng `A` và `CNAME` không thừa dấu cách.
Bài tập nhỏ: kiểm tra lại từng con số `76.76.21.21` và chữ `cname.vercel-dns.com`.

## Bước 6: Xác thực trên Vercel & chờ cấp HTTPS miễn phí
Mục tiêu: tên miền chuyển sang dấu tích xanh **Valid Configuration**.
- Quay lại tab **Vercel → Settings → Domains**.
- Chờ khoảng **2 đến 5 phút** rồi bấm nút **Refresh**.
- Khi DNS đã thông, cả 2 dòng `tenban.com` và `www.tenban.com` sẽ hiện dấu tích xanh **Valid Configuration** và Vercel tự động cấp chứng chỉ bảo mật **SSL/HTTPS miễn phí**.

:::warning Nếu sau 10 phút vẫn chưa xanh, đừng hoảng — một số nhà cung cấp tên miền ở Việt Nam mất 15–60 phút để cập nhật DNS toàn cầu. Bạn chỉ cần kiểm tra không gõ sai giá trị ở Bước 5 rồi chờ thêm.
:::success Làm đúng thì Vercel hiện dấu tích xanh **Valid Configuration**.
Bài tập nhỏ: mở trình duyệt ở tab ẩn danh, gõ `https://tenban.com`.

## Bước 7: Kiểm tra thực tế trên điện thoại & xử lý lỗi thường gặp
Mục tiêu: chắc chắn bất kỳ ai bấm link cũng vào được mượt mà, có ổ khóa bảo mật.
- Mở điện thoại (tắt Wi-Fi, bật 4G để kiểm tra mạng ngoài), gõ `tenban.com` vào trình duyệt.
- Thử gõ thêm `www.tenban.com` — nếu nó tự chuyển gọn về `https://tenban.com` là chuẩn 100%.
- Kiểm tra trên thanh địa chỉ có biểu tượng ổ khóa an toàn (không hiện cảnh báo *"Không bảo mật"*).

:::success Chúc mừng! Website của bạn nay đã có địa chỉ thương hiệu riêng chuyên nghiệp với chi phí duy trì 0đ/tháng trên Vercel.
Bài tập nhỏ: lưu lại link tên miền mới vào phần tiểu sử (Bio) Facebook, Zalo hoặc CV của bạn.
