## Chào mừng đến Bài 3 — Nhận Đơn Tự Động Vào Google Sheets (0đ)
Đây là bài giá trị nhất của Khóa 3: mỗi khi khách bấm **"Xác nhận đặt hàng"** trên Landing Page, hệ thống sẽ **tự động ghi ngay 1 dòng mới vào file Google Sheets** của bạn (Thời gian, Họ tên, SĐT, Gói mua, Ghi chú) — **miễn phí 100% trọn đời, không tốn tiền mua phần mềm CRM**.

:::info Bài này có 1 bước rất quan trọng ở Google (màn hình cảnh báo *"Ứng dụng chưa được xác minh"*). Hãy đọc kỹ Bước 4 — mình chỉ rõ từng nút cần bấm để không bị kẹt!

## Bước 1: Tạo file Google Sheets chứa danh sách đơn hàng
Mục tiêu: chuẩn bị bảng tính nơi mọi đơn hàng sẽ tự động đổ về.
- Mở trình duyệt vào https://sheets.new (đăng nhập tài khoản Google của bạn).
- Đổi tên file ở góc trên bên trái thành `Don Hang Landing Page`.
- Gõ chính xác 5 tiêu đề cột vào dòng 1:
  - Ô `A1`: `ThoiGian`
  - Ô `B1`: `HoTen`
  - Ô `C1`: `SoDienThoai`
  - Ô `D1`: `GoiSanPham`
  - Ô `E1`: `GhiChu`

:::info Bạn có thể bôi đậm dòng 1 và tô màu nền nhạt cho dễ nhìn danh sách đơn sau này.
:::success Làm đúng thì dòng 1 của bảng tính có đủ 5 cột từ A1 đến E1.
Bài tập nhỏ: giữ nguyên tab Google Sheets này mở để dùng ở Bước 2.

## Bước 2: Mở trình soạn thảo Apps Script & dán mã nhận đơn
Mục tiêu: biến file Google Sheets bình thường thành một trạm nhận đơn tự động.
- Trên thanh menu phía trên của Google Sheets, bấm **Tiện ích mở rộng (Extensions)** → chọn **Apps Script**.
- Một tab mới mở ra với khung code chứa sẵn `function myFunction() {}`.
- Bôi đen xóa hết đoạn code mặc định đó, rồi copy & dán nguyên khối mã dưới đây vào:

```js
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);
  sheet.appendRow([
    new Date().toLocaleString("vi-VN"),
    data.name || "",
    "'" + (data.phone || ""),
    data.plan || "",
    data.note || ""
  ]);
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

- Bấm biểu tượng **Lưu (Save / Ctrl + S)** ở thanh công cụ phía trên.

:::info Dấu `"'" +` trước số điện thoại là mẹo cực hay giúp Google Sheets **không tự xóa mất số `0` ở đầu** số điện thoại khách hàng!
:::success Làm đúng thì bạn đã lưu xong đoạn mã `doPost` mà không báo lỗi cú pháp.
Bài tập nhỏ: kiểm tra tên hàm dòng đầu tiên đúng là `function doPost(e)`.

## Bước 3: Triển khai (Deploy) Apps Script thành Web App công khai
Mục tiêu: lấy đường link Webhook kết thúc bằng `/exec`.
- Ở góc trên bên phải màn hình Apps Script, bấm nút màu xanh **Triển khai (Deploy)** → chọn **Tùy chọn triển khai mới (New deployment)**.
- Bấm biểu tượng **bánh răng** cạnh dòng *Chọn loại (Select type)* → chọn **Ứng dụng web (Web app)**.
- Cấu hình đúng 2 ô quan trọng nhất:
  - **Thực thi với tư cách (Execute as)**: chọn **Tôi (Me)**.
  - **Ai có quyền truy cập (Who has access)**: chọn **Bất kỳ ai (Anyone)**.
- Bấm nút **Triển khai (Deploy)**.

:::warning Nếu bạn để nhầm mục *Who has access* là *Only myself*, khách trên website sẽ không thể gửi đơn vào bảng tính được! Phải chọn đúng **Bất kỳ ai (Anyone)**.
:::success Làm đúng thì Google sẽ hiện cửa sổ yêu cầu **Cấp quyền truy cập (Authorize access)**.
Bài tập nhỏ: bấm nút **Cấp quyền truy cập** và chọn tài khoản Gmail của bạn để sang Bước 4.

## Bước 4: Vượt qua màn hình "Ứng dụng chưa được xác minh" của Google
Mục tiêu: cấp quyền cho chính script do bạn viết được phép ghi dòng mới vào Google Sheets của bạn.
- Khi chọn tài khoản Google xong, Google sẽ hiện màn hình cảnh báo *"Google chưa xác minh ứng dụng này (Google hasn't verified this app)"* — **đây là điều hoàn toàn bình thường** vì script do chính bạn tự tạo cho riêng mình!
- Bấm vào dòng chữ nhỏ **Nâng cao (Advanced)** ở góc dưới bên trái.
- Kéo xuống một chút, bấm vào dòng **Đi tới Dự án không có tiêu đề (không an toàn) / Go to Untitled project (unsafe)**.
- Bấm nút **Cho phép (Allow)** ở màn hình tiếp theo.
- Ngay lập tức, Google sẽ hiện hộp thoại thành công chứa **URL Ứng dụng web** dạng `https://script.google.com/macros/s/AKfycb.../exec` → bấm nút **Sao chép (Copy)**.

:::success Làm đúng thì bạn đã có trong tay đường link Webhook kết thúc bằng `/exec`!
Bài tập nhỏ: dán lưu đường link đó ra Notepad để dùng ở Bước 5.

## Bước 5: Tạo API `/api/order` trong Antigravity để nối Form vào Google Sheets
Mục tiêu: gửi đơn qua server của web để không bị lỗi CORS và giấu kín link Google Script.
- Mở thư mục `landing-ban-hang` trong **Antigravity**.
- Tạo file `.env.local` ở thư mục gốc của project (nếu chưa có) và thêm đúng 1 dòng (thay link của bạn vào):

```env
GOOGLE_SHEET_WEBHOOK_URL=https://script.google.com/macros/s/THAY_LINK_CUA_BAN/exec
```

- Sau đó dán prompt sau vào khung chat AI của Antigravity:

```prompt
Hãy kết nối Form đặt hàng trên Landing Page với Google Sheets theo kiến trúc an toàn:
- Tạo API Route `/api/order` (POST) đọc `process.env.GOOGLE_SHEET_WEBHOOK_URL`
- Kiểm tra đầu vào hợp lệ: Họ tên không rỗng, Số điện thoại có ít nhất 9 chữ số
- Gửi JSON { name, phone, plan, note } sang GOOGLE_SHEET_WEBHOOK_URL bằng fetch POST
- Trên giao diện Form: hiển thị trạng thái "Đang gửi đơn...", khi thành công hiện hộp thông báo đặt hàng thành công màu xanh kèm nút "Nhắn Zalo xác nhận nhanh"
- Nếu thiếu thông tin hoặc lỗi mạng thì báo lỗi rõ ràng bằng tiếng Việt
```

:::info Đảm bảo file `.gitignore` đã có dòng `.env.local` để không lộ link Webhook lên GitHub.
:::success Làm đúng thì AI đã tạo xong `/api/order` và nối trực tiếp với Form đặt hàng.
Bài tập nhỏ: bấm **Run** nếu AI hỏi chạy kiểm tra build.

## Bước 6: Tạo Bot Telegram báo đơn mới về điện thoại ngay lập tức (0đ, tùy chọn)
Mục tiêu: mỗi khi có đơn mới, ngoài việc lưu vào Google Sheets, điện thoại của bạn còn rung chuông báo Telegram ngay.
- Mở ứng dụng **Telegram**, tìm tài khoản chính chủ **`@BotFather`** (có dấu tích xanh) → bấm **Start**.
- Gõ lệnh `/newbot` → đặt tên hiển thị cho bot (ví dụ `Bao Don Hang`) → đặt username kết thúc bằng `bot` (ví dụ `baodon_tenban_bot`).
- BotFather sẽ trả về 1 chuỗi **HTTP API Token** (dạng `123456:ABC-DEF...`) → copy lưu lại.
- Mở cuộc trò chuyện với con bot bạn vừa tạo và bấm **Start**, sau đó tìm bot **`@userinfobot`** bấm **Start** để lấy dãy số **Id** của bạn (`CHAT_ID`).
- Thêm 2 dòng `TELEGRAM_BOT_TOKEN=...` và `TELEGRAM_CHAT_ID=...` vào `.env.local` (và Vercel Environment Variables), rồi nhắn Antigravity gửi kèm tin nhắn Telegram ngay bên trong `/api/order` mỗi khi lưu Google Sheets thành công!

:::info Nếu dự án bạn tải từ AI Studio dùng **Vite + React** (không có thư mục `app/`), chỉ cần nhắn Antigravity *"Chuyển `/api/order` sang Vercel Serverless Function tại `api/order.ts`"* là chạy mượt 100% trên Vercel!
:::success Làm đúng thì bạn có cả Google Sheets lưu sổ sách lẫn Telegram báo đơn tức thì trên điện thoại.
Bài tập nhỏ: lưu sẵn `TELEGRAM_BOT_TOKEN` và `TELEGRAM_CHAT_ID` nếu bạn muốn bật báo đơn Telegram.

## Bước 7: Test đặt 1 đơn hàng thật & xem dòng mới nhảy vào Google Sheets
Mục tiêu: chứng kiến đơn hàng chạy thông suốt từ trình duyệt vào bảng tính.
- Khởi động lại server local để nạp biến `.env.local` mới:

```cmd
npm run dev
```

- Mở `http://localhost:3000`, kéo xuống Form đặt hàng, điền thử:
  - Họ tên: `Nguyen Van Test`
  - SĐT: `0987654321`
  - Chọn 1 gói sản phẩm bất kỳ → bấm **Xác nhận đặt hàng**.
- Mở lại tab **Google Sheets `Don Hang Landing Page`**.

:::success Làm đúng thì sau 2–3 giây, **dòng số 2** sẽ tự động hiện lên đầy đủ ngày giờ, tên, số điện thoại (còn nguyên số `0` đầu!) và gói hàng!
Bài tập nhỏ: nếu muốn nhận thêm thông báo rung điện thoại ngay khi có đơn, bạn có thể nhắn Antigravity gửi kèm tin nhắn Telegram Bot ngay trong `/api/order`.

## Bước 8: Push lên GitHub & Deploy Production lên Vercel (nhớ nạp biến môi trường!)
Mục tiêu: đưa Landing Page nhận đơn tự động lên Internet phục vụ khách thật.
- Nhờ Antigravity tạo repo GitHub (giống Khóa 1) và push toàn bộ code lên.
- Vào https://vercel.com → **Add New → Project** → **Import** repo `landing-ban-hang`.
- **Bước cực kỳ quan trọng trước khi bấm Deploy**: Bấm mở mục **Environment Variables** ngay trên màn hình cấu hình Vercel:
  - Ô **Key**: gõ `GOOGLE_SHEET_WEBHOOK_URL`
  - Ô **Value**: dán đúng link `https://script.google.com/macros/s/.../exec` của bạn
  - Bấm **Add**.
- Bấm **Deploy** và chờ 1–2 phút tới khi hiện **Ready**.

:::warning Nếu quên thêm `GOOGLE_SHEET_WEBHOOK_URL` trên Vercel, Form đặt hàng trên web thật sẽ báo lỗi khi khách bấm gửi!
:::success Chúc mừng! Bạn đã hoàn thành trọn vẹn Khóa 3 — sở hữu một trang bán hàng chuyên nghiệp tự động thu đơn về Google Sheets với chi phí 0đ/tháng!
Bài tập nhỏ: mở link Vercel bằng điện thoại 4G, đặt thử 1 đơn thật và kiểm tra nó nhảy vào Google Sheets.
