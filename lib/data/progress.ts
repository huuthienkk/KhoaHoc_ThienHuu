import { FieldValue } from "firebase-admin/firestore";

import { getAdminDb } from "@/lib/firebase/admin";

export type LessonProgressEntry = {
  completedSteps: number[];
  totalSteps: number;
  completed: boolean;
};

export type CourseProgressMap = Record<string, LessonProgressEntry>;

function progressCollection(uid: string) {
  return getAdminDb().collection("users").doc(uid).collection("progress");
}

function normalizeEntry(raw: unknown): LessonProgressEntry | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }

  const candidate = raw as Record<string, unknown>;
  const completedSteps = Array.isArray(candidate.completedSteps)
    ? candidate.completedSteps.filter((n): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0)
    : [];
  const totalSteps = typeof candidate.totalSteps === "number" && candidate.totalSteps >= 0 ? candidate.totalSteps : 0;
  const completed = Boolean(candidate.completed) || (totalSteps > 0 && completedSteps.length >= totalSteps);

  return {
    completedSteps: Array.from(new Set(completedSteps)).sort((a, b) => a - b),
    totalSteps,
    completed
  };
}

export async function getCourseProgress(uid: string, courseId: string): Promise<CourseProgressMap> {
  if (!uid || !courseId) {
    return {};
  }

  const snapshot = await progressCollection(uid).doc(courseId).get();
  if (!snapshot.exists) {
    return {};
  }

  const rawLessons = (snapshot.data()?.lessons ?? {}) as Record<string, unknown>;
  const result: CourseProgressMap = {};
  for (const [lessonId, value] of Object.entries(rawLessons)) {
    const normalized = normalizeEntry(value);
    if (normalized) {
      result[lessonId] = normalized;
    }
  }
  return result;
}

export async function getAllUserProgress(uid: string): Promise<Record<string, CourseProgressMap>> {
  if (!uid) {
    return {};
  }

  const snapshot = await progressCollection(uid).get();
  const result: Record<string, CourseProgressMap> = {};

  for (const doc of snapshot.docs) {
    const rawLessons = (doc.data()?.lessons ?? {}) as Record<string, unknown>;
    const courseMap: CourseProgressMap = {};
    for (const [lessonId, value] of Object.entries(rawLessons)) {
      const normalized = normalizeEntry(value);
      if (normalized) {
        courseMap[lessonId] = normalized;
      }
    }
    result[doc.id] = courseMap;
  }

  return result;
}

export async function saveLessonProgress(params: {
  uid: string;
  courseId: string;
  lessonId: string;
  completedSteps: number[];
  totalSteps: number;
}) {
  const uniqueSteps = Array.from(
    new Set(params.completedSteps.filter((n) => typeof n === "number" && Number.isInteger(n) && n >= 0))
  ).sort((a, b) => a - b);
  const totalSteps = Math.max(0, Math.floor(params.totalSteps));
  const completed = totalSteps > 0 ? uniqueSteps.length >= totalSteps : uniqueSteps.length > 0;

  await progressCollection(params.uid)
    .doc(params.courseId)
    .set(
      {
        courseId: params.courseId,
        lastLessonId: params.lessonId,
        updatedAt: FieldValue.serverTimestamp(),
        lessons: {
          [params.lessonId]: {
            completedSteps: uniqueSteps,
            totalSteps,
            completed
          }
        }
      },
      { merge: true }
    );
}
