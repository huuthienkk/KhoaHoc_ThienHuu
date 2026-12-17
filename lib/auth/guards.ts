import { cache } from "react";
import { redirect } from "next/navigation";

import { canAccessCourse, isActiveSession } from "@/lib/auth/access";
import { isAdminEmail } from "@/lib/auth/roles";
import { getSessionCookie } from "@/lib/auth/session";
import { getUserById } from "@/lib/data/users";

export const getOptionalUser = cache(async () => {
  const session = await getSessionCookie();

  if (!session) {
    return null;
  }

  const user = await getUserById(session.uid);
  if (!user || !isActiveSession(user, session)) {
    return null;
  }

  return {
    session,
    user
  };
});

export const requireUser = cache(async () => {
  const session = await getSessionCookie();

  if (!session) {
    redirect("/login");
  }

  const user = await getUserById(session.uid);

  if (user?.status === "suspended") {
    redirect("/login?suspended=1");
  }

  if (!user || !isActiveSession(user, session)) {
    redirect("/login?expired=1");
  }

  return {
    session,
    user
  };
});

export const requireAdmin = cache(async () => {
  const context = await requireUser();

  if (!isAdminEmail(context.user.email)) {
    redirect("/dashboard");
  }

  return context;
});

export async function requireCourseAccess(courseId: string, options?: { isPreview?: boolean }) {
  const context = await requireUser();
  const isAdmin = isAdminEmail(context.user.email);

  if (!canAccessCourse(context.user, courseId, { isAdmin, isPreview: options?.isPreview })) {
    redirect("/dashboard?locked=1");
  }

  return context;
}
