import { NextResponse } from "next/server";

import { clearSessionCookie, getSessionCookie } from "@/lib/auth/session";
import { clearUserSession } from "@/lib/data/users";

export async function POST() {
  const session = await getSessionCookie();

  if (session) {
    await clearUserSession(session.uid, session.sessionId);
  }

  await clearSessionCookie();

  return NextResponse.json({ ok: true });
}
