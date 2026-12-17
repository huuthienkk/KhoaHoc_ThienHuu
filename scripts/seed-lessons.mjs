import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

const app = initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n")
  })
});

const db = getFirestore(app);

const lessons = [
  {
    title: "Next.js App Router co ban",
    description: "Tong quan App Router, nested layouts va server components.",
    content: `## Tong quan
App Router cho phep chia giao dien thanh layout va page theo folder.

## Muc tieu bai hoc
- Hieu server component va client component
- Hieu cach to chuc route
- Biet khi nao dung loading va not-found

## Vi du route
\`\`\`tsx
export default function Page() {
  return <div>Hello App Router</div>;
}
\`\`\`

## Ghi chu
Ban nen tach UI dung chung thanh components/ va helper thanh lib/.`
  },
  {
    title: "Firebase Auth cho he thong private",
    description: "Xac thuc nguoi dung bang email/password va khong cho self-signup.",
    content: `## Muc tieu
He thong private chi cho phep admin tao user.

## Luong xu ly
- Admin tao user trong Firebase Authentication
- Admin tao document trong collection users
- Client dang nhap bang Firebase Auth
- Server verify ID token va cap session cookie

## Vi du verify token
\`\`\`ts
const decoded = await adminAuth.verifyIdToken(idToken);
const email = decoded.email?.toLowerCase();
\`\`\``
  }
];

async function main() {
  const batch = db.batch();

  lessons.forEach((lesson) => {
    const ref = db.collection("lessons").doc();
    batch.set(ref, {
      ...lesson,
      createdAt: FieldValue.serverTimestamp()
    });
  });

  await batch.commit();
  console.log(`Seeded ${lessons.length} lessons`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
