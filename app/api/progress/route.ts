import { NextResponse } from "next/server";

import { canAccessCourse, isActiveSession } from "@/lib/auth/access";
import { isAdminEmail } from "@/lib/auth/roles";
import { getSessionCookie } from "@/lib/auth/session";
import { getLessonById } from "@/lib/data/lessons";
import { saveLessonProgress } from "@/lib/data/progress";
import { getUserById } from "@/lib/data/users";

const MAX_STEPS = 200;

export async function POST(request: Request) {
  const session = await getSessionCookie();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await getUserById(session.uid);
  if (!user || !isActiveSession(user, session)) {
    return NextResponse.json({ error: "Session expired" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      courseId?: string;
      lessonId?: string;
      completedSteps?: number[];
      totalSteps?: number;
    };

    const courseId = typeof body.courseId === "string" ? body.courseId.trim() : "";
    const lessonId = typeof body.lessonId === "string" ? body.lessonId.trim() : "";
    const rawSteps = Array.isArray(body.completedSteps) ? body.completedSteps : [];
    const rawTotal = typeof body.totalSteps === "number" && Number.isFinite(body.totalSteps) ? body.totalSteps : 0;

    if (!courseId || !lessonId) {
      return NextResponse.json({ error: "Missing courseId or lessonId" }, { status: 400 });
    }

    const isAdmin = isAdminEmail(user.email);
    if (!canAccessCourse(user, courseId, { isAdmin })) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const lesson = await getLessonById(lessonId);
    if (!lesson || lesson.courseId !== courseId) {
      return NextResponse.json({ error: "Lesson not found in course" }, { status: 404 });
    }

    const totalSteps = Math.max(0, Math.min(MAX_STEPS, Math.floor(rawTotal)));
    const completedSteps = rawSteps
      .filter((n): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0 && (totalSteps === 0 || n < totalSteps))
      .slice(0, MAX_STEPS);

    await saveLessonProgress({
      uid: user.id,
      courseId,
      lessonId,
      completedSteps,
      totalSteps
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Cannot save progress" }, { status: 500 });
  }
}
