import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

const [email, password] = process.argv.slice(2);

if (!email || !password) {
  console.error("Usage: node scripts/create-user.mjs <email> <password>");
  process.exit(1);
}

const app = initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n")
  })
});

const auth = getAuth(app);
const db = getFirestore(app);

async function main() {
  const user = await auth.createUser({
    email,
    password
  });

  await db.collection("users").doc(user.uid).set({
    email,
    passwordHash: "managed-by-firebase-auth",
    createdAt: FieldValue.serverTimestamp(),
    lastSessionId: ""
  });

  console.log(`Created user ${email} with uid ${user.uid}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
