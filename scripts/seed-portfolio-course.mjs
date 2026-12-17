import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

const __dirname = dirname(fileURLToPath(import.meta.url));

if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL || !process.env.FIREBASE_PRIVATE_KEY) {
  console.error(
    "Thiếu biến môi trường Firebase Admin. Chạy:\n  npm run seed:course\n(trong đó đã dùng --env-file=.env.local)\nHoặc:\n  node --env-file=.env.local scripts/seed-portfolio-course.mjs"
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

const course = JSON.parse(readFileSync(join(__dirname, "portfolio-course.json"), "utf8"));

async function main() {
  const ref = db.collection("lessons").doc(course.id);
  const snap = await ref.get();

  const payload = {
    title: course.title,
    description: course.description,
    content: course.content,
    contentRevision: "2026-04-01-v4-vercel",
    contentUpdatedAt: FieldValue.serverTimestamp()
  };

  if (!snap.exists) {
    payload.createdAt = FieldValue.serverTimestamp();
  }

  await ref.set(payload, { merge: true });
  console.log(`[seed] Đã đồng bộ lesson Firestore id="${course.id}": ${course.title}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
