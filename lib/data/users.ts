import { FieldValue, Timestamp } from "firebase-admin/firestore";

import type { UserStatus } from "@/lib/auth/access";
import { getAdminDb } from "@/lib/firebase/admin";

export type AppUser = {
  id: string;
  email: string;
  displayName?: string;
  headline?: string;
  bio?: string;
  portfolioUrl?: string;
  createdAt?: Timestamp;
  lastSessionId?: string;
  status?: UserStatus;
  enrolledCourseIds?: string[];
};

function usersCollection() {
  return getAdminDb().collection("users");
}

export async function getUserByEmail(email: string) {
  const snapshot = await usersCollection().where("email", "==", email).limit(1).get();

  if (snapshot.empty) {
    return null;
  }

  const document = snapshot.docs[0];

  return {
    id: document.id,
    ...document.data()
  } as AppUser;
}

export async function getUserById(uid: string) {
  const snapshot = await usersCollection().doc(uid).get();

  if (!snapshot.exists) {
    return null;
  }

  return {
    id: snapshot.id,
    ...snapshot.data()
  } as AppUser;
}

export async function getAllUsers(limitCount = 200): Promise<AppUser[]> {
  // shortcut: caps admin student list at 200 docs, add cursor pagination when user base exceeds 200
  const snapshot = await usersCollection().orderBy("createdAt", "desc").limit(limitCount).get();
  return snapshot.docs.map((document) => {
    const data = document.data();
    return {
      id: document.id,
      email: String(data.email ?? ""),
      lastSessionId: typeof data.lastSessionId === "string" ? data.lastSessionId : "",
      status: data.status === "suspended" ? "suspended" : "active",
      enrolledCourseIds: Array.isArray(data.enrolledCourseIds)
        ? data.enrolledCourseIds.filter((id): id is string => typeof id === "string")
        : undefined
    };
  });
}

export async function upsertUserSession(params: {
  uid: string;
  email: string;
  sessionId: string;
}) {
  const ref = usersCollection().doc(params.uid);
  const snapshot = await ref.get();
  const currentData = snapshot.exists ? (snapshot.data() as AppUser) : null;

  await ref.set(
    {
      email: params.email,
      lastSessionId: params.sessionId,
      status: currentData?.status ?? "active",
      createdAt: currentData?.createdAt ?? FieldValue.serverTimestamp()
    },
    { merge: true }
  );
}

export async function updateUserProfile(
  uid: string,
  profile: {
    displayName?: string;
    headline?: string;
    bio?: string;
    portfolioUrl?: string;
  }
) {
  await usersCollection().doc(uid).set(
    {
      displayName: profile.displayName ?? "",
      headline: profile.headline ?? "",
      bio: profile.bio ?? "",
      portfolioUrl: profile.portfolioUrl ?? "",
      profileUpdatedAt: FieldValue.serverTimestamp()
    },
    { merge: true }
  );
}

export async function clearUserSession(uid: string, sessionId?: string) {
  const ref = usersCollection().doc(uid);
  const snapshot = await ref.get();

  if (!snapshot.exists) {
    return;
  }

  const data = snapshot.data() as AppUser;

  if (sessionId && data.lastSessionId && data.lastSessionId !== sessionId) {
    return;
  }

  await ref.set(
    {
      lastSessionId: ""
    },
    { merge: true }
  );
}
