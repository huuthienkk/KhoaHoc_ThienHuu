"use client";

import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { useRouter } from "next/navigation";

import { firebaseAuth, firebaseDb, isFirebaseClientConfigured } from "@/lib/firebase/client";

type SessionWatcherProps = {
  uid: string;
  sessionId: string;
};

export function SessionWatcher({ uid, sessionId }: SessionWatcherProps) {
  const router = useRouter();

  useEffect(() => {
    if (!isFirebaseClientConfigured || !firebaseDb || !firebaseAuth) {
      return;
    }

    const db = firebaseDb;
    const auth = firebaseAuth;

    let unsubscribeSnapshot: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      unsubscribeSnapshot?.();
      unsubscribeSnapshot = null;

      if (!currentUser || currentUser.uid !== uid) {
        return;
      }

      unsubscribeSnapshot = onSnapshot(
        doc(db, "users", uid),
        async (snapshot) => {
          const data = snapshot.data();

          if (!data) {
            return;
          }

          const isSuspended = data.status === "suspended";
          const isRevoked = !data.lastSessionId || data.lastSessionId !== sessionId;

          if (isSuspended || isRevoked) {
            await fetch("/api/session/invalidate", {
              method: "POST"
            });
            await auth.signOut();
            router.replace(isSuspended ? "/login?suspended=1" : "/login?expired=1");
            router.refresh();
          }
        },
        () => {
          // Ignore the first unauthorized listener attempt while the auth client is still settling.
        }
      );
    });

    return () => {
      unsubscribeSnapshot?.();
      unsubscribeAuth();
    };
  }, [router, sessionId, uid]);

  return null;
}
