import type { DocumentSnapshot, QueryDocumentSnapshot } from "firebase-admin/firestore";
import { Timestamp } from "firebase-admin/firestore";
import { unstable_cache } from "next/cache";

import { DEFAULT_LEGACY_COURSE_ID } from "@/lib/auth/access";
import { getAdminDb } from "@/lib/firebase/admin";

export type Lesson = {
  id: string;
  courseId: string;
  moduleTitle?: string;
  order: number;
  isPreview: boolean;
  contentRevision?: string;
  title: string;
  description: string;
  content: string;
  createdAt?: Timestamp;
};

function lessonsCollection() {
  return getAdminDb().collection("lessons");
}

/** Chỉ giữ field JSON-safe để unstable_cache serialize được (Timestamp không serialize qua Data Cache). */
function documentToLesson(
  document: QueryDocumentSnapshot | DocumentSnapshot
): Lesson {
  const data = document.data();
  if (!data) {
    return {
      id: document.id,
      courseId: DEFAULT_LEGACY_COURSE_ID,
      order: 0,
      isPreview: false,
      title: "",
      description: "",
      content: ""
    };
  }

  return {
    id: document.id,
    courseId: typeof data.courseId === "string" && data.courseId ? data.courseId : DEFAULT_LEGACY_COURSE_ID,
    moduleTitle: typeof data.moduleTitle === "string" && data.moduleTitle ? data.moduleTitle : undefined,
    order: typeof data.order === "number" ? data.order : 0,
    isPreview: Boolean(data.isPreview),
    contentRevision: typeof data.contentRevision === "string" && data.contentRevision ? data.contentRevision : undefined,
    title: String(data.title ?? ""),
    description: String(data.description ?? ""),
    content: String(data.content ?? "")
  };
}

async function fetchLessonsFromFirestore(): Promise<Lesson[]> {
  const snapshot = await lessonsCollection().orderBy("createdAt", "desc").get();
  return snapshot.docs.map((document) => documentToLesson(document));
}

/**
 * Cache 2 phút: giảm mạnh đọc Firestore khi nhiều học viên cùng mở dashboard.
 * Admin mutation gọi revalidateTag("lessons") để làm mới ngay.
 */
export const getLessons = unstable_cache(fetchLessonsFromFirestore, ["lessons-list"], {
  revalidate: 120,
  tags: ["lessons"]
});

export async function getLessonsByCourseId(courseId: string): Promise<Lesson[]> {
  if (!courseId) {
    return [];
  }

  const lessons = await getLessons();
  return lessons
    .filter((lesson) => lesson.courseId === courseId)
    .sort((a, b) => a.order - b.order);
}

export async function getLessonById(id: string) {
  if (!id) {
    return null;
  }

  const read = unstable_cache(
    async () => {
      const snapshot = await lessonsCollection().doc(id).get();
      if (!snapshot.exists) {
        return null;
      }
      return documentToLesson(snapshot);
    },
    ["lesson-detail", id],
    {
      revalidate: 120,
      tags: ["lessons", `lesson-${id}`]
    }
  );

  return read();
}
