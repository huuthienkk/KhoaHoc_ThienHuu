## Chào mừng đến Bài 2 — Xây Đăng Nhập Bảo Mật & Lưu Dữ Liệu Thật
Ở bài này, bạn sẽ dùng **Antigravity** để nối dự án Next.js vào Firebase theo kiến trúc chuẩn an toàn: **Trình duyệt chỉ làm nhiệm vụ đăng nhập lấy vé thông hành (`idToken`), còn toàn bộ việc kiểm tra quyền và ghi dữ liệu đều do Server Next.js thực hiện bằng Firebase Admin SDK**.

## Bước 1: Tạo khung dự án Next.js mới & cài 2 thư viện Firebase
Mục tiêu: có một project Next.js sạch sẵn sàng để Antigravity phát triển.
- Mở CMD trong thư mục `Downloads` và chạy lệnh tạo project mới:

```cmd
npx create-next-app@latest my-webapp --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*"
```

- Mở thư mục `my-webapp` vừa tạo bằng ứng dụng **Antigravity**.
- Mở terminal trong Antigravity và cài 2 gói thư viện chính chủ của Google:

```cmd
npm install firebase firebase-admin
```

:::info Cài xong 2 gói này, dự án của bạn đã có cả `firebase` (cho trình duyệt) và `firebase-admin` (cho máy chủ).
:::success Làm đúng thì terminal báo cài xong không có lỗi đỏ.
Bài tập nhỏ: kiểm tra trong file `package.json` đã có đủ `"firebase"` và `"firebase-admin"`.

## Bước 2: Tạo file `.env.local` & điền đúng 10 biến môi trường
Mục tiêu: khai báo bộ khóa Firebase an toàn trên máy tính (tự động bị Git bỏ qua).
- Trong thư mục gốc `my-webapp`, tạo 1 file mới tên là `.env.local`.
- Copy khung dưới đây dán vào `.env.local`, rồi thay đúng giá trị từ `firebaseConfig` (Bước 5 Bài 1) và file Service Account JSON (Bước 6 Bài 1):

```env
NEXT_PUBLIC_FIREBASE_API_KEY=dan_apiKey_vao_day
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=dan_authDomain_vao_day
NEXT_PUBLIC_FIREBASE_PROJECT_ID=dan_projectId_vao_day
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=dan_storageBucket_vao_day
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=dan_messagingSenderId_vao_day
NEXT_PUBLIC_FIREBASE_APP_ID=dan_appId_vao_day

FIREBASE_PROJECT_ID=dan_project_id_tu_file_json
FIREBASE_CLIENT_EMAIL=dan_client_email_tu_file_json
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nDAN_NGUYEN_CHUOI_PRIVATE_KEY\n-----END PRIVATE KEY-----\n"

SESSION_SECRET=tu-dat-1-chuoi-ngau-nhien-dai-hon-32-ky-tu-bi-mat
```

:::warning 2 lỗi người mới hay gặp nhất:
1. `FIREBASE_PRIVATE_KEY` **phải nằm trong dấu ngoặc kép `"..."`** và giữ nguyên các ký tự `\n`.
2. **Không bao giờ** đặt chữ `NEXT_PUBLIC_` trước `FIREBASE_PRIVATE_KEY` hoặc `SESSION_SECRET`!
:::success Làm đúng thì `.env.local` đã lưu đủ 10 biến và file `.gitignore` đã có sẵn dòng `.env*.local`.
Bài tập nhỏ: chạy `git status` trong terminal — nếu KHÔNG thấy `.env.local` hiện ra là bạn đã giấu key thành công.

## Bước 3: Dán Prompt xây hệ thống Đăng nhập bảo mật bằng Cookie HMAC
Mục tiêu: tạo trang `/login` thật, API xác thực `/api/session` và cổng chặn `middleware.ts`.
- Dán nguyên khối prompt sau vào khung chat AI của **Antigravity**:

```prompt
Hãy xây dựng hệ thống đăng nhập bảo mật bằng Firebase Auth + Next.js App Router cho dự án này:
1. Tạo `lib/firebase/client.ts` và `lib/firebase/admin.ts` đọc biến từ `.env.local` (xử lý `.replace(/\\n/g, "\n")` cho FIREBASE_PRIVATE_KEY)
2. Tạo `lib/auth/session.ts` dùng Web Crypto API (HMAC-SHA256 với SESSION_SECRET) để ký và xác thực cookie `session` httpOnly (có trường `exp` hết hạn sau 7 ngày)
3. Tạo API `POST /api/session` nhận `idToken`, gọi `verifyIdToken(idToken, true)` rồi set cookie `session`
4. Tạo API `POST /api/logout` xóa cookie `session`
5. Tạo trang `/login` đăng nhập bằng `signInWithEmailAndPassword` rồi gọi `/api/session` và chuyển sang `/dashboard`
6. Tạo `middleware.ts` bảo vệ `/dashboard` (chưa đăng nhập tự đá về `/login`)
```

- Nếu AI đưa ra kế hoạch (Implementation Plan), trả lời `Đồng ý, triển khai giúp tôi`.

:::info Dùng **Web Crypto API** thay vì Node `crypto` giúp code kiểm tra cookie chạy mượt trên cả **Edge Middleware** của Vercel mà không lỗi build!
:::success Làm đúng thì AI sẽ tạo đủ trang `/login`, API `/api/session` và `middleware.ts`.
Bài tập nhỏ: chờ AI báo hoàn thành và kiểm tra không có lỗi đỏ.

## Bước 4: Test đăng nhập thật bằng tài khoản đã tạo ở Bài 1
Mục tiêu: xác nhận luồng bảo mật hoạt động thật 100%.
- Chạy lệnh sau trong terminal:

```cmd
npm run dev
```

- Mở trình duyệt vào `http://localhost:3000/dashboard` (lúc chưa đăng nhập) → nếu nó tự đá về `/login` là cổng bảo vệ đã chạy!
- Nhập Email & Mật khẩu tài khoản bạn tạo ở Bước 3 Bài 1 → bấm **Đăng nhập**.

:::warning Nếu đăng nhập báo lỗi 500, hãy kiểm tra lại dòng `FIREBASE_PRIVATE_KEY` trong `.env.local` đã bọc trong dấu ngoặc kép `"..."` chưa, rồi tắt terminal (`Ctrl + C`) và chạy lại `npm run dev`.
:::success Làm đúng thì bạn đã vào được trang `/dashboard` và thấy email của chính mình hiển thị!
Bài tập nhỏ: thử bấm nút Đăng xuất, rồi gõ lại `/dashboard` — nếu bị đá về `/login` là chuẩn bảo mật.

## Bước 5: Nhờ Antigravity thêm tính năng Lưu & Xóa dữ liệu thật trên Firestore
Mục tiêu: biến `/dashboard` thành một ứng dụng quản lý công việc / ghi chú lưu thật vào cơ sở dữ liệu.
- Dán prompt sau vào khung chat AI của Antigravity:

```prompt
Trong trang `/dashboard`, hãy xây dựng tính năng "Sổ Công Việc Cá Nhân" lưu trữ thật trên Firestore tại đường dẫn `users/{uid}/tasks`:
- Kiểm tra xác thực người dùng trên server trước mọi thao tác đọc/ghi
- Có form thêm công việc mới (Tiêu đề + Mức ưu tiên) chạy qua Next.js Server Action
- Có nút đánh dấu "Hoàn thành" và nút "Xóa" cho từng công việc
- Gọi `revalidatePath("/dashboard")` sau mỗi thao tác để danh sách cập nhật tức thì
- Thiết kế gọn đẹp, hiện đại, dễ dùng trên cả điện thoại và máy tính
```

:::success Làm đúng thì bạn đã có một Web App CRUD (Thêm / Xem / Sửa / Xóa) hoàn chỉnh kết nối Firestore!
Bài tập nhỏ: mở lại `http://localhost:3000/dashboard` và thêm thử 2 công việc mới.

## Bước 6: Kiểm tra dữ liệu sống trong Firebase Console
Mục tiêu: tận mắt nhìn thấy dữ liệu từ web của bạn được Google lưu trữ an toàn trên mây.
- Tải lại trang `/dashboard` bằng phím `F5` — kiểm tra 2 công việc bạn vừa thêm vẫn còn nguyên (chứng tỏ đã lưu trên database, không phải lưu tạm trên trình duyệt).
- Mở tab **Firebase Console → Firestore → Data**.
- Bấm vào collection `users` → bấm vào mã UID của bạn → bấm vào `tasks` → bạn sẽ thấy đúng 2 công việc vừa tạo nằm gọn ở đó!

:::success Chúc mừng! Bạn vừa chính thức tạo ra một ứng dụng Web App có đăng nhập và lưu database thật 100% — giờ hãy sang Bài 3 để khóa bảo mật và đưa lên Internet!
Bài tập nhỏ: thử bấm Xóa 1 công việc trên web và thấy nó biến mất ngay lập tức trên Firestore Console.
