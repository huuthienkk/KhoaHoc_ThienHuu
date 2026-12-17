import { cert, getApp, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

import { validateEnv } from "@/lib/env";

let adminApp: App | null = null;
let adminAuthSingleton: Auth | null = null;
let adminDbSingleton: Firestore | null = null;

function getOrCreateApp(): App {
  if (adminApp) {
    return adminApp;
  }

  validateEnv();

  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  adminApp = getApps().length
    ? getApp()
    : initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey
        })
      });

  return adminApp;
}

/** Gọi khi thực sự cần Admin Auth (tránh validateEnv khi Next chỉ import module lúc build). */
export function getAdminAuth(): Auth {
  if (!adminAuthSingleton) {
    adminAuthSingleton = getAuth(getOrCreateApp());
  }
  return adminAuthSingleton;
}

/** Gọi khi thực sự cần Firestore Admin. */
export function getAdminDb(): Firestore {
  if (!adminDbSingleton) {
    adminDbSingleton = getFirestore(getOrCreateApp());
  }
  return adminDbSingleton;
}
