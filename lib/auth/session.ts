import { cookies } from "next/headers";

import { signSessionToken, verifySessionToken, type SessionPayload } from "@/lib/auth/session-token";

export type { SessionPayload };

const SESSION_COOKIE = "session";

export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

export function createSessionId() {
  return globalThis.crypto.randomUUID();
}

export async function setSessionCookie(payload: SessionPayload) {
  const token = await signSessionToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE,
    path: "/"
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getSessionCookie(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;

  return verifySessionToken(raw);
}
