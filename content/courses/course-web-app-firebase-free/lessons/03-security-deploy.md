## Chào mừng đến Bài 3 — Khóa Bảo Mật Rules & Deploy Web App Lên Production
Rất nhiều người mới làm xong Web App chạy được trên máy là deploy ngay mà quên **2 bước bảo mật sống còn**: khóa **Firestore Rules** và nạp đủ **10 biến môi trường trên Vercel**. Bài cuối này giúp bạn đưa ứng dụng lên Internet an toàn chuẩn kỹ sư.

## Bước 1: Hiểu vì sao PHẢI khóa Firestore Rules trước khi mở cho người dùng
Mục tiêu: hiểu rõ cơ chế bảo vệ để không bao giờ bị lộ dữ liệu.
- Khi website chạy trên trình duyệt, 6 biến `NEXT_PUBLIC_FIREBASE_*` là thông tin công khai (ai bấm `F12` cũng xem được).
- Nếu bạn để hở **Firestore Rules** (`allow read, write: if true`), người lạ có thể dùng 6 biến đó để đọc sạch hoặc xóa sạch toàn bộ dữ liệu của mọi người dùng!
- Vì toàn bộ việc đọc/ghi dữ liệu của chúng ta đã đi qua **Server Next.js (Firebase Admin SDK)** — mà Admin SDK tự động vượt qua Client Rules — nên ta **khóa chặt 100% quyền từ trình duyệt** là an toàn tuyệt đối.

:::info Nhớ nguyên tắc vàng: **Trình duyệt chỉ được đăng nhập; mọi thao tác đụng vào Database đều đi qua Server!**
:::success Hiểu xong nguyên tắc này, bạn đã vượt qua lỗi bảo mật phổ biến nhất của 90% người mới dùng Firebase.
Bài tập nhỏ: chuyển sang Bước 2 để khóa Rules ngay trên Firebase Console.

## Bước 2: Publish bộ Firestore Rules khóa chặt trên Firebase Console
Mục tiêu: đóng toàn bộ cánh cửa đọc/ghi trái phép từ trình duyệt.
- Mở **Firebase Console** → ở menu cột trái bấm **Firestore** → chuyển sang tab **Rules** ở thanh trên cùng.
- Xóa nội dung cũ trong ô soạn thảo và dán nguyên đoạn sau:

```
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

- Bấm nút **Publish (Xuất bản)** ở góc trên bên phải.

:::success Làm đúng thì Firebase báo *Rules published* và web trên máy bạn (`npm run dev`) vẫn thêm/xóa công việc bình thường 100% (vì web đọc/ghi qua Admin SDK trên server)!
Bài tập nhỏ: test thêm 1 công việc mới trên `localhost:3000/dashboard` sau khi Publish Rules để xác nhận web vẫn chạy bình thường.

## Bước 3: Kiểm tra sạch key bí mật & chạy `npm run build`
Mục tiêu: đảm bảo tuyệt đối không lỡ đẩy `.env.local` hay file JSON lên GitHub và code không có lỗi TypeScript.
- Chạy 2 lệnh sau trong terminal của Antigravity:

```cmd
git status
npm run build
```

- Nhìn kỹ danh sách file trong `git status`: **TUYỆT ĐỐI KHÔNG ĐƯỢC CÓ** `.env.local` hay file `*-firebase-adminsdk-*.json`. Nếu lỡ thấy file JSON, hãy thêm tên file đó vào `.gitignore` ngay lập tức!
- Đảm bảo `npm run build` báo biên dịch thành công 0 lỗi.

:::warning Nếu lỡ push file Service Account JSON lên GitHub Public, bạn phải vào Firebase Console → Service Accounts để xóa key cũ và tạo key mới ngay. Vì vậy luôn kiểm tra `git status` trước khi push!
:::success Làm đúng thì `git status` sạch sẽ không chứa file bí mật và `npm run build` pass 100%.
Bài tập nhỏ: xác nhận có dòng `.env*.local` trong file `.gitignore`.

## Bước 4: Đẩy code lên GitHub & Import vào Vercel
Mục tiêu: kết nối mã nguồn Web App của bạn với máy chủ hosting 0đ của Vercel.
- Tạo 1 repository mới trên https://github.com/new (đặt tên ví dụ `my-webapp`).
- Copy khối lệnh **Quick setup** từ GitHub, dán vào khung chat AI của Antigravity kèm câu:

```prompt
Hãy đẩy toàn bộ code dự án này lên repository GitHub vừa tạo giúp tôi
```

- Bấm **Run** cho tới khi push xong.
- Mở https://vercel.com → bấm **Add New → Project** → bấm **Import** ở dòng repo `my-webapp`.

:::success Làm đúng thì bạn đang đứng ở màn hình cấu hình **New Project** trên Vercel (chưa bấm Deploy vội!).
Bài tập nhỏ: giữ nguyên màn hình cấu hình Vercel này để nạp 10 biến môi trường ở Bước 5.

## Bước 5: Nạp đầy đủ 10 Biến Môi Trường lên Vercel & Deploy
Mục tiêu: cung cấp khóa Firebase và `SESSION_SECRET` an toàn cho máy chủ Vercel.
- Ngay trên màn hình **New Project** của Vercel, bấm mở mục **Environment Variables**.
- Mở file `.env.local` trên máy bạn và copy dán lần lượt từng cặp **Key** và **Value** cho đủ 10 biến (6 biến `NEXT_PUBLIC_FIREBASE_*`, 3 biến `FIREBASE_*`, và `SESSION_SECRET`).
- Mẹo nhanh: Vercel cho phép bạn **copy nguyên cả 10 dòng từ `.env.local` dán thẳng vào ô Key đầu tiên**, Vercel sẽ tự tách ra thành 10 dòng gọn gàng!
- Bấm **Deploy** và chờ khoảng 1–2 phút đến khi hiện chữ **Ready**.

:::warning Nếu quên khai báo `SESSION_SECRET` hoặc `FIREBASE_PRIVATE_KEY` trên Vercel, trang web sẽ báo lỗi 500 khi bạn đăng nhập. Nếu quên, chỉ cần vào **Settings → Environment Variables** bổ sung rồi bấm **Redeploy**.
:::success Làm đúng thì Vercel cấp cho bạn link production `https://my-webapp-....vercel.app` chạy thật trên Internet!
Bài tập nhỏ: bấm nút **Visit** để mở Web App của bạn.

## Bước 6: Tự nghiệm thu Web App bằng trình duyệt Ẩn danh (Incognito)
Mục tiêu: kiểm tra thực tế với tư cách một người dùng hoàn toàn mới.
- Nhấn `Ctrl + Shift + N` trên Chrome để mở cửa sổ **Ẩn danh (Incognito)**.
- Thử truy cập thẳng `https://[link-vercel-cua-ban]/dashboard` → phải tự động bị chuyển về `/login`.
- Đăng nhập bằng email & mật khẩu đã tạo ở Bài 1 → vào thẳng `/dashboard` và thấy ngay danh sách công việc bạn đã lưu trước đó!
- Thử thêm 1 công việc mới bằng điện thoại rồi tải lại trên máy tính để thấy dữ liệu đồng bộ tức thì giữa 2 thiết bị.

:::success CHÚC MỪNG! Bạn đã hoàn thành xuất sắc toàn bộ lộ trình 4 khóa học — từ con số 0 đến tự xây dựng, bảo mật và vận hành một Web App thật trên Internet với chi phí 0đ/tháng!
Bài tập nhỏ: copy link Web App vừa hoàn thiện dán vào mục **Hồ sơ cá nhân** trên thienhuu Academy để lưu làm kỷ niệm thành quả của bạn!
