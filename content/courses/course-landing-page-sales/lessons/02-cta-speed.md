## Chào mừng đến Bài 2 — Tối Ưu Tốc Độ & Tỷ Lệ Chốt Đơn Trên Mobile
Khi bạn chạy quảng cáo Facebook/TikTok hoặc gắn link vào bio, **hơn 80% khách hàng sẽ mở bằng điện thoại**. Bài này hướng dẫn bạn 3 kỹ thuật giúp giữ chân khách và tăng đơn ngay lập tức: **nén ảnh siêu nhẹ**, **bấm gói giá tự nhảy xuống form**, và **gắn nút Zalo/Messenger nổi**.

## Bước 1: Nén ảnh sản phẩm thật sang `.webp` siêu nhẹ bằng Squoosh (0đ)
Mục tiêu: biến ảnh chụp điện thoại nặng 3–5 MB thành ảnh `.webp` chỉ còn 80–150 KB mà vẫn nét căng.
- Mở trình duyệt vào công cụ miễn phí của Google: https://squoosh.app.
- Kéo thả lần lượt từng ảnh sản phẩm thật của bạn vào màn hình.
- Ở bảng tùy chọn góc dưới bên phải, mục **Compress**: đổi từ `MozJPEG` sang **WebP**, giữ Quality khoảng `75–80`.
- Bấm nút **Download** (hình mũi tên xanh góc dưới phải) để tải ảnh đã nén về.
- Đặt tên ảnh ngắn gọn không dấu (ví dụ: `san-pham-1.webp`, `san-pham-2.webp`, `feedback-1.webp`).

:::warning Nếu bạn nhúng thẳng ảnh chụp gốc 4 MB lên web, khách dùng 4G sẽ thấy màn hình trắng 5–10 giây và thoát ngay trước khi kịp xem giá!
:::success Làm đúng thì mỗi ảnh sản phẩm của bạn chỉ còn dưới `150 KB` nhưng nhìn vẫn sắc nét.
Bài tập nhỏ: kiểm tra dung lượng các file `.webp` mới tải về.

## Bước 2: Chép ảnh vào `public/images/` và nhờ AI thay toàn bộ ảnh mẫu
Mục tiêu: thay hết ảnh giả của AI bằng hình sản phẩm thật của bạn.
- Trong thư mục `landing-ban-hang`, tạo thư mục `public/images` (nếu chưa có).
- Chép toàn bộ các file `.webp` vừa nén ở Bước 1 vào `public/images/`.
- Mở khung chat AI trong **Antigravity** và dán prompt sau (liệt kê đúng tên các file ảnh bạn vừa chép):

```prompt
Tôi đã chép các ảnh sản phẩm thật vào thư mục `public/images/` gồm:
- /images/san-pham-1.webp (ảnh chính ở đầu trang Hero)
- /images/san-pham-2.webp (ảnh chi tiết công dụng)
- /images/feedback-1.webp (ảnh khách hàng sử dụng)

Hãy thay thế toàn bộ ảnh mẫu (placeholder) trên trang bằng các ảnh thật này, thêm thuộc tính loading="lazy" cho các ảnh bên dưới trang và bo góc đẹp mắt.
```

:::success Làm đúng thì khi mở lại `http://localhost:3000`, toàn bộ ảnh sản phẩm thật của bạn đã hiển thị đúng vị trí!
Bài tập nhỏ: kiểm tra không còn ảnh nào bị lỗi ô vuông xám hoặc ảnh mẫu nước ngoài.

## Bước 3: Nối nút "Chọn gói" ở Bảng giá tự cuộn mượt xuống Form đặt hàng
Mục tiêu: khách bấm chọn Gói Combo là trang tự lướt xuống Form và điền sẵn tên gói đó — giảm tối đa thao tác cho khách.
- Dán prompt sau vào khung chat AI của Antigravity:

```prompt
Hãy nâng cấp phần Bảng giá và Form đặt hàng ở cuối trang:
- Gắn id="dat-hang" cho khu vực Form đặt hàng
- Khi khách bấm nút "Đặt mua ngay" ở đầu trang: cuộn mượt xuống #dat-hang
- Khi khách bấm nút "Chọn gói này" ở bất kỳ gói giá nào: vừa cuộn mượt xuống #dat-hang, vừa tự động chọn sẵn tên gói tương ứng trong ô "Chọn gói mua" của form
- Làm nổi bật nhẹ viền ô chọn gói trong 1 giây để khách biết gói đã được chọn sẵn
```

:::info Đây là chi tiết UX cực nhỏ nhưng giúp tăng tỷ lệ điền form trên điện thoại rõ rệt vì khách không phải tự nhớ và chọn lại tên gói.
:::success Làm đúng thì bấm vào bất kỳ gói giá nào cũng nhảy thẳng xuống form và chọn đúng tên gói đó.
Bài tập nhỏ: test bấm thử cả 2–3 nút chọn gói trên trình duyệt.

## Bước 4: Gắn cụm nút nhắn Zalo & Messenger nổi ở góc màn hình
Mục tiêu: khách còn băn khoăn chưa muốn điền form có thể bấm nhắn hỏi trực tiếp bạn chỉ với 1 chạm.
- Copy prompt sau, **thay số điện thoại Zalo và tên trang Facebook của bạn** vào rồi gửi cho Antigravity:

```prompt
Hãy thêm 1 cụm nút liên hệ nổi cố định ở góc dưới bên phải màn hình gồm:
- Nút Zalo mở tab mới: https://zalo.me/0901234567 (thay bằng số thật của tôi)
- Nút Messenger mở tab mới: https://m.me/TEN_FANPAGE_CUA_TOI
- Thiết kế gọn đẹp, có hiệu ứng nhấp nhẹ thu hút nhưng không che mất nút Đặt hàng trên màn hình điện thoại
```

:::warning Thay `0901234567` bằng số điện thoại đăng ký Zalo thật của bạn (viết liền không dấu cách).
:::success Làm đúng thì ở góc dưới màn hình luôn có 2 nút Zalo & Messenger bấm là mở đúng khung chat của bạn.
Bài tập nhỏ: bấm thử nút Zalo xem có mở đúng link `zalo.me/...` của bạn không.

## Bước 5: Kiểm tra giao diện trên màn hình điện thoại bằng Chrome F12
Mục tiêu: đảm bảo chữ không bị dính sát mép, nút không bị tràn ngang màn hình điện thoại.
- Mở web trên trình duyệt Chrome (`http://localhost:3000`).
- Nhấn phím **`F12`** trên bàn phím để mở bảng công cụ DevTools.
- Bấm biểu tượng **điện thoại + máy tính bảng** (góc trên bên trái bảng DevTools, phím tắt `Ctrl + Shift + M`).
- Chọn kích thước **iPhone 14 Pro Max** hoặc **390 px** rồi cuộn thử từ đầu trang xuống cuối trang.
- Nếu thấy đoạn nào bị lệch hoặc tràn ngang, chỉ cần chụp màn hình hoặc mô tả ngắn gửi vào Antigravity để AI sửa trong 10 giây.

:::success Làm đúng thì trang bán hàng nhìn gọn gàng, chữ to rõ và không có thanh cuộn ngang trên màn hình điện thoại.
Bài tập nhỏ: kiểm tra nút Zalo/Messenger không đè lên chữ trong Form đặt hàng ở chế độ mobile.

## Bước 6: Kiểm tra build sạch lỗi trước khi gắn Google Sheets ở Bài 3
Mục tiêu: chắc chắn toàn bộ code giao diện ổn định 100%.
- Chạy lệnh sau trong terminal:

```cmd
npm run build
```

:::success Nếu terminal hiện thông báo build thành công (không có lỗi đỏ), bạn đã sẵn sàng sang Bài 3 để nối Form đặt hàng lưu tự động vào Google Sheets & báo đơn về Telegram!
Bài tập nhỏ: xác nhận `npm run build` hoàn tất với mã thoát 0.
