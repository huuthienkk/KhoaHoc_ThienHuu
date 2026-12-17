import type { SessionPayload } from "@/lib/auth/session-token";

export const DEFAULT_LEGACY_COURSE_ID = "course-antigravity-setup";

export type UserStatus = "active" | "suspended";

export type AccessUser = {
  id: string;
  email: string;
  lastSessionId?: string;
  status?: UserStatus;
  enrolledCourseIds?: string[];
};

export function isActiveSession(
  user: AccessUser | null | undefined,
  session: SessionPayload | null | undefined
): boolean {
  if (!user || !session) {
    return false;
  }

  if (user.status === "suspended") {
    return false;
  }

  const userSessionId = typeof user.lastSessionId === "string" ? user.lastSessionId.trim() : "";
  const tokenSessionId = typeof session.sessionId === "string" ? session.sessionId.trim() : "";

  if (!userSessionId || !tokenSessionId) {
    return false;
  }

  return user.id === session.uid && userSessionId === tokenSessionId;
}

export function getEffectiveEnrolledCourseIds(user: Pick<AccessUser, "enrolledCourseIds">): string[] {
  if (user.enrolledCourseIds === undefined) {
    return [DEFAULT_LEGACY_COURSE_ID];
  }

  return user.enrolledCourseIds;
}

export function canAccessCourse(
  user: AccessUser | null | undefined,
  courseId: string,
  options?: { isAdmin?: boolean; isPreview?: boolean }
): boolean {
  if (options?.isPreview) {
    return true;
  }

  if (!user || user.status === "suspended") {
    return false;
  }

  if (options?.isAdmin) {
    return true;
  }

  return getEffectiveEnrolledCourseIds(user).includes(courseId);
}

const VALID_CODE_REGEX = /^[A-Z0-9-]{6,32}$/;

export function normalizeActivationCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, "");
}

export function isValidActivationCodeFormat(code: string): boolean {
  return VALID_CODE_REGEX.test(code);
}
