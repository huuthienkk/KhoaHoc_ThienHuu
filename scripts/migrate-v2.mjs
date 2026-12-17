import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEFAULT_COURSE_ID = "course-antigravity-setup";
const isDryRun = process.argv.includes("--dry-run");

if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL || !process.env.FIREBASE_PRIVATE_KEY) {
  console.error(
    "Thiếu biến môi trường Firebase Admin. Chạy:\n  npm run migrate:v2\n(yêu cầu file .env.local có FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY)"
  );
  process.exit(1);
}

const app = initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n")
  })
});

const db = getFirestore(app);

async function commitInChunks(operations) {
  const CHUNK_SIZE = 400;
  for (let i = 0; i < operations.length; i += CHUNK_SIZE) {
    const batch = db.batch();
    for (const op of operations.slice(i, i + CHUNK_SIZE)) {
      batch.set(op.ref, op.data, { merge: true });
    }
    await batch.commit();
  }
}

async function main() {
  const portfolioCourse = JSON.parse(readFileSync(join(__dirname, "portfolio-course.json"), "utf8"));
  const ops = [];

  // 1. Ensure default Course #1 exists
  const courseRef = db.collection("courses").doc(DEFAULT_COURSE_ID);
  const courseSnap = await courseRef.get();
  if (!courseSnap.exists) {
    ops.push({
      ref: courseRef,
      data: {
        slug: DEFAULT_COURSE_ID,
        title: portfolioCourse.title,
        description: portfolioCourse.description,
        level: "Người mới bắt đầu",
        order: 1,
        status: "published",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp()
      }
    });
  }

  // 2. Backfill courseId / order / isPreview on existing lessons
  const lessonsSnap = await db.collection("lessons").get();
  let lessonsToUpdate = 0;
  lessonsSnap.docs.forEach((doc, index) => {
    const data = doc.data();
    const patch = {};
    if (!data.courseId) {
      patch.courseId = DEFAULT_COURSE_ID;
    }
    if (typeof data.order !== "number") {
      patch.order = index + 1;
    }
    if (typeof data.isPreview !== "boolean") {
      patch.isPreview = false;
    }
    if (!data.createdAt) {
      patch.createdAt = FieldValue.serverTimestamp();
    }
    if (Object.keys(patch).length > 0) {
      lessonsToUpdate += 1;
      ops.push({ ref: doc.ref, data: patch });
    }
  });

  // 3. Backfill enrolledCourseIds / status and clean up passwordHash on existing users
  const usersSnap = await db.collection("users").get();
  let usersToUpdate = 0;
  usersSnap.docs.forEach((doc) => {
    const data = doc.data();
    const patch = {};
    if (!Array.isArray(data.enrolledCourseIds)) {
      patch.enrolledCourseIds = [DEFAULT_COURSE_ID];
    }
    if (!data.status) {
      patch.status = "active";
    }
    if (!data.createdAt) {
      patch.createdAt = FieldValue.serverTimestamp();
    }
    if ("passwordHash" in data) {
      patch.passwordHash = FieldValue.delete();
    }
    if (Object.keys(patch).length > 0) {
      usersToUpdate += 1;
      ops.push({ ref: doc.ref, data: patch });
    }
  });

  console.log(`[migrate:v2] mode=${isDryRun ? "DRY_RUN" : "APPLY"}`);
  console.log(`  - course #1: ${courseSnap.exists ? "đã tồn tại" : "sẽ tạo mới"} (${DEFAULT_COURSE_ID})`);
  console.log(`  - lessons: ${lessonsToUpdate}/${lessonsSnap.size} cần cập nhật`);
  console.log(`  - users: ${usersToUpdate}/${usersSnap.size} cần cập nhật`);

  if (isDryRun) {
    console.log("[migrate:v2] Dry run hoàn tất, chưa ghi dữ liệu.");
    return;
  }

  if (ops.length === 0) {
    console.log("[migrate:v2] Dữ liệu đã chuẩn v2, không cần thay đổi gì.");
    return;
  }

  await commitInChunks(ops);
  console.log(`[migrate:v2] Đã cập nhật thành công ${ops.length} document.`);
}

main().catch((err) => {
  console.error("[migrate:v2] Lỗi:", err);
  process.exit(1);
});
