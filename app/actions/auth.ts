"use server";

import { redirect } from "next/navigation";

import { clearSessionCookie, getSessionCookie } from "@/lib/auth/session";
import { clearUserSession } from "@/lib/data/users";

export async function logoutAction() {
  const session = await getSessionCookie();

  if (session) {
    await clearUserSession(session.uid, session.sessionId);
  }

  await clearSessionCookie();
  redirect("/login");
}
