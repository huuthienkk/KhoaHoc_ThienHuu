## Chào mừng đến Bài 3 — SEO, Ảnh Chia Sẻ Zalo/Facebook & Đo Lượt Xem 0đ
Khi bạn gửi link web lên **Zalo, Facebook Messenger hay LinkedIn**, hệ thống sẽ tự đọc các thẻ ẩn gọi là **Open Graph (OG)** để hiển thị một chiếc thẻ đẹp gồm: **Ảnh bìa ngang + Tiêu đề lớn + Mô tả ngắn**. Bài này hướng dẫn bạn làm đẹp chiếc thẻ chia sẻ đó và gắn bộ đếm lượt xem miễn phí **Vercel Analytics**.

## Bước 1: Tự tạo ảnh bìa chia sẻ chuẩn 1200 × 630 px bằng Canva
Mục tiêu: tạo 1 tấm ảnh giới thiệu bản thân thật sắc nét để hiện lên mỗi khi gửi link.
- Mở https://www.canva.com (đăng nhập bằng tài khoản Google miễn phí).
- Bấm nút **Tạo thiết kế (Create a design)** → chọn **Cỡ tùy chỉnh (Custom size)**.
- Nhập Chiều rộng `1200`, Chiều cao `630`, đơn vị `px` → bấm **Tạo thiết kế mới**.
- Thiết kế đơn giản gồm 3 thứ: **Ảnh chân dung / Logo** + **Tên của bạn thật to** + **1 dòng ngắn bạn làm nghề gì**.
- Bấm **Chia sẻ → Tải xuống (Download)** → chọn định dạng **PNG** hoặc **JPG** → lưu về máy và đổi tên thành `og-image.png` (viết thường, không dấu, không khoảng trắng).

:::info Chữ trên ảnh bìa nên to và nằm gọn vào vùng giữa để khi Zalo hoặc Facebook cắt nhẹ viền vẫn đọc rõ 100%.
:::success Làm đúng thì bạn đã có file ảnh `og-image.png` trong thư mục Downloads.
Bài tập nhỏ: kiểm tra tên file chính xác là `og-image.png`.

## Bước 2: Chép ảnh vào thư mục `public/` của project
Mục tiêu: đặt ảnh vào đúng vị trí để web công khai đọc được qua đường dẫn `/og-image.png`.
- Mở thư mục `my profile` trên máy tính của bạn.
- Tìm thư mục tên `public` (nếu chưa có thì nhấn chuột phải → New → Folder → đặt tên là `public`).
- Copy file `og-image.png` vừa tải ở Bước 1 dán vào bên trong thư mục `public`.
- Mở lại Antigravity kiểm tra thấy đường dẫn `public/og-image.png` ở cột bên trái.

:::warning Bắt buộc đặt trong thư mục `public/` thì Facebook và Zalo mới tải được ảnh. Nếu để ở thư mục khác ảnh sẽ không hiện.
:::success Làm đúng thì `public/og-image.png` đã nằm gọn trong dự án.
Bài tập nhỏ: xác nhận kích thước file ảnh dưới 1 MB (nếu nặng hơn có thể nén nhanh ở https://squoosh.app).

## Bước 3: Dán Prompt nhờ Antigravity gắn chuẩn SEO & Open Graph
Mục tiêu: khai báo đầy đủ tiêu đề, mô tả, ảnh chia sẻ và icon tab trình duyệt.
- Copy prompt bên dưới, điền thông tin thật của bạn vào chỗ `[...]` rồi gửi cho AI trong Antigravity:

```prompt
Hãy cấu hình SEO và thẻ chia sẻ mạng xã hội (Open Graph + Twitter Card) chuẩn nhất cho website của tôi:
- Tiêu đề trang (title): "[TÊN CỦA BẠN] — [NGHỀ NGHIỆP / DỊCH VỤ CHÍNH]"
- Mô tả (description): "[1-2 câu ngắn giới thiệu bạn giúp khách hàng làm được gì]"
- URL trang web chính thức (metadataBase): "https://[TEN_MIEN_CUA_BAN]"
- Ảnh chia sẻ Open Graph trỏ tới "/og-image.png" kích thước 1200x630
- Đảm bảo thẻ <html lang="vi"> và mọi ảnh trên trang đều có thuộc tính alt rõ ràng
```

:::info Điền đúng `metadataBase` là tên miền thật (hoặc link `.vercel.app` nếu chưa mua domain) là bí quyết giúp Zalo và Facebook **luôn tải được ảnh bìa** mà không bị lỗi đường dẫn tương đối.
:::success Làm đúng thì AI đã cập nhật đầy đủ `metadata` trong file layout hoặc `index.html`.
Bài tập nhỏ: kiểm tra trong code AI vừa sửa đã có chữ `/og-image.png` và đúng tên miền của bạn.

## Bước 4: Bật bộ đếm lượt truy cập Vercel Analytics (0đ)
Mục tiêu: biết mỗi ngày có bao nhiêu người xem web, họ đến từ Facebook/Zalo hay Google, xem bằng điện thoại hay máy tính.
- Vào https://vercel.com → mở project `My-Profile`.
- Bấm tab **Analytics** trên thanh menu ngang → bấm nút **Enable** (chọn gói **Hobby / Free 0đ**).
- Quay lại khung chat AI của Antigravity và dán prompt sau:

```prompt
Hãy cài gói @vercel/analytics và gắn component <Analytics /> vào file layout gốc của dự án, sau đó chạy npm run build để kiểm tra không lỗi
```

- Bấm **Run** khi AI hỏi chạy lệnh cài đặt và build.

:::info Vercel Analytics miễn phí hoàn toàn, không hiện banner hỏi cookie phiền phức và không làm chậm tốc độ tải web.
:::success Làm đúng thì dự án build sạch 0 lỗi và đã tích hợp `<Analytics />`.
Bài tập nhỏ: xác nhận trong `package.json` đã xuất hiện dòng `"@vercel/analytics"`.

## Bước 5: Push code lên GitHub để Vercel deploy bản mới
Mục tiêu: cập nhật thẻ SEO, ảnh bìa và Analytics lên website thật.
- Nhắn vào khung chat AI của Antigravity:

```prompt
Hãy commit và push toàn bộ thay đổi SEO, ảnh og-image và Analytics lên GitHub giúp tôi
```

- Bấm **Run** cho tới khi push xong, chờ 1–2 phút để Vercel báo **Ready**.

:::success Làm đúng thì website bản mới nhất đã chạy trên Internet.
Bài tập nhỏ: mở trình duyệt vào `https://[ten-mien-cua-ban]/og-image.png` — nếu thấy tấm ảnh bìa hiện ra là đường dẫn chuẩn 100%!

## Bước 6: Kiểm tra thực tế thẻ chia sẻ trên Zalo & Facebook Debugger
Mục tiêu: nhìn tận mắt chiếc thẻ chia sẻ đẹp mắt trước khi gửi đi khắp nơi.
- **Test trên Zalo**: Mở mục **Cloud của tôi** trên Zalo → dán link `https://[ten-mien-cua-ban]` và gửi thử → chờ 2 giây xem thẻ ảnh bìa + tiêu đề + mô tả hiện ra.
- **Test trên Facebook**: Vào công cụ miễn phí https://developers.facebook.com/tools/debug/ → dán link web của bạn → bấm **Debug**.
- Nếu Facebook vẫn hiện ảnh cũ hoặc trống trơn, bấm nút **Scrape Again** (Thu thập lại) 1–2 lần để Facebook xóa bộ nhớ đệm cũ.

:::success Chúc mừng! Bạn đã hoàn thành trọn vẹn Khóa 2. Từ hôm nay website của bạn có tên miền riêng, tự nhận tin nhắn khách hàng về Gmail, chia sẻ đâu cũng đẹp và đo được chính xác lượng người xem!
Bài tập nhỏ: chờ 15 phút rồi mở lại tab **Analytics** trên Vercel để thấy lượt truy cập đầu tiên của chính bạn xuất hiện.
