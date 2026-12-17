# Web Khóa Học

Nền tảng học nội bộ private xây bằng Next.js App Router, Tailwind CSS, Firebase Authentication và Firestore.

## Tính năng

- Đăng nhập bằng tài khoản email/password do admin tạo sẵn
- Không có self-signup
- Protected route cho `dashboard`, `lessons`, `admin`
- Một user chỉ có một session hoạt động nhờ `lastSessionId`
- Tab cũ tự logout khi user đăng nhập ở nơi khác
- Dashboard card layout, lesson detail đẹp, code block rõ ràng
- Watermark email trên màn hình bài học
- Skeleton loading cho trang lesson
- Trang admin tạo, sửa, xóa lesson trực tiếp trong app

## Công nghệ

- Next.js 15 App Router
- Tailwind CSS v4
- Firebase Auth
- Firestore

## Cấu trúc thư mục

```text
app/
  admin/page.tsx
  api/session/route.ts
  api/session/invalidate/route.ts
  dashboard/page.tsx
  lessons/[lessonId]/page.tsx
  login/page.tsx
components/
  admin/
  auth/
  dashboard/
  layout/
  lesson/
lib/
  auth/
  data/
  firebase/
scripts/
  create-user.mjs
  seed-lessons.mjs
  portfolio-course.json
  ensure-course-assets.mjs
  seed-portfolio-course.mjs
```

## Kết nối Firebase

1. Tạo project trong Firebase.
2. Bật `Authentication > Sign-in method > Email/Password`.
3. Tạo Firestore database.
4. Vào `Project settings > Service accounts` và tạo private key.
5. Copy file `.env.example` thành `.env.local` rồi điền đầy đủ biến môi trường.

Ví dụ:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
FIREBASE_PROJECT_ID=...
FIREBASE_CLIENT_EMAIL=...
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
ADMIN_EMAILS=admin@company.com
```

## Cấu trúc Firestore

### `users/{uid}`

```json
{
  "email": "student@company.com",
  "passwordHash": "managed-by-firebase-auth",
  "createdAt": "server timestamp",
  "lastSessionId": ""
}
```

Lưu ý: document id phải đúng bằng Firebase Auth `uid`.

### `lessons/{lessonId}`

```json
{
  "title": "Next.js App Router cơ bản",
  "description": "Tổng quan App Router",
  "content": "## Heading\nNội dung bài học\n```tsx\nconst x = 1;\n```",
  "createdAt": "server timestamp"
}
```

## Admin tạo user trong Firebase

### Cách 1: Firebase Console

1. Mở `Authentication > Users`.
2. Chọn `Add user`.
3. Nhập email và password.
4. Lấy `uid` vừa tạo.
5. Tạo document `users/{uid}` trong Firestore với các field bắt buộc.

### Cách 2: Dùng script

```bash
node scripts/create-user.mjs student@company.com StrongPassword123
```

Script này tạo cả Firebase Auth account lẫn Firestore document `users/{uid}`.

## Seed lesson mẫu (Next.js / Firebase — tùy chọn)

```bash
node scripts/seed-lessons.mjs
```

## Đồng bộ khóa học Antigravity + ảnh minh họa (một lệnh)

Nội dung đầy đủ nằm trong `scripts/portfolio-course.json`. Lệnh sau:

1. Tạo file ảnh placeholder trong `public/course/real/` nếu chưa có (bạn có thể thay bằng screenshot thật, giữ nguyên tên file).
2. Ghi đè / tạo document Firestore `lessons/course-antigravity-setup` với `title`, `description`, `content` từ file JSON.

Cần file `.env.local` đủ `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` (giống script `create-user`).

```bash
npm run seed:course
```

Chỉ tạo ảnh placeholder, không ghi Firestore:

```bash
npm run seed:course:assets
```

**Giao diện dashboard:** lesson được lưu với id cố định `course-antigravity-setup`. Nếu bạn đã chạy `npm run dev` trước đó, có thể cần chờ tối đa ~2 phút (cache) hoặc **F5** lại trang; sau khi sửa lesson trong Admin, cache sẽ được làm mới theo tag.

**File nguồn nội dung:** chỉnh `scripts/portfolio-course.json` rồi chạy lại `npm run seed:course` để cập nhật Firestore.

**Nếu vẫn thấy số bước / nội dung cũ trên trang lesson:** trong `lib/data/lessons.ts` tăng chuỗi `LESSONS_REMOTE_CACHE_REVISION` (ví dụ thêm `-v3`) rồi khởi động lại `npm run dev` — để xóa Data Cache cũ của Next. Trong `CourseTaskFlow`, suffix `lesson-progress:...:v2026-04` cũng nên đổi khi bạn thay đổi số bước để học viên không kẹt tiến độ cũ trong `localStorage`.

## Chạy local

```bash
npm install
npm run dev
```

## Deploy lên Vercel

1. Đẩy source lên GitHub.
2. Import repo vào Vercel.
3. Thêm toàn bộ biến môi trường từ `.env.local` vào Vercel.
4. Giữ nguyên format `FIREBASE_PRIVATE_KEY` với ký tự `\n`.
5. Deploy project.
6. Sau deploy, thêm domain production vào Firebase Authentication Authorized Domains.
7. Deploy Firestore rules từ file `firestore.rules`.

## Ghi chú bảo mật

- Không lưu raw password trong Firestore.
- `passwordHash` chỉ giữ để tương thích với schema yêu cầu; Firebase Authentication mới là nơi quản lý hash thực tế.
- Login chỉ thành công nếu account tồn tại trong Firebase Auth và có document `users/{uid}` tương ứng trong Firestore.
- Session cookie luôn được so khớp với `users.lastSessionId` trên server.
