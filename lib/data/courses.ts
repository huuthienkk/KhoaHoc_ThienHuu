import type { DocumentSnapshot, QueryDocumentSnapshot } from "firebase-admin/firestore";
import { unstable_cache } from "next/cache";

import { getAdminDb } from "@/lib/firebase/admin";

export type CourseStatus = "draft" | "published";

export type Course = {
  id: string;
  slug: string;
  title: string;
  description: string;
  thumbnail?: string;
  level?: string;
  order: number;
  status: CourseStatus;
};

function coursesCollection() {
  return getAdminDb().collection("courses");
}

function documentToCourse(document: QueryDocumentSnapshot | DocumentSnapshot): Course {
  const data = document.data();
  if (!data) {
    return {
      id: document.id,
      slug: document.id,
      title: "",
      description: "",
      order: 0,
      status: "draft"
    };
  }

  return {
    id: document.id,
    slug: String(data.slug ?? document.id),
    title: String(data.title ?? ""),
    description: String(data.description ?? ""),
    thumbnail: typeof data.thumbnail === "string" && data.thumbnail ? data.thumbnail : undefined,
    level: typeof data.level === "string" && data.level ? data.level : undefined,
    order: typeof data.order === "number" ? data.order : 0,
    status: data.status === "published" ? "published" : "draft"
  };
}

async function fetchCoursesFromFirestore(): Promise<Course[]> {
  const snapshot = await coursesCollection().orderBy("order", "asc").get();
  return snapshot.docs.map((document) => documentToCourse(document));
}

export const getCourses = unstable_cache(fetchCoursesFromFirestore, ["courses-list"], {
  revalidate: 120,
  tags: ["courses"]
});

export async function getPublishedCourses(): Promise<Course[]> {
  const courses = await getCourses();
  return courses.filter((course) => course.status === "published");
}

export async function getCourseBySlug(slug: string): Promise<Course | null> {
  if (!slug) {
    return null;
  }

  const courses = await getCourses();
  return courses.find((course) => course.slug === slug || course.id === slug) ?? null;
}

export async function getCourseById(id: string): Promise<Course | null> {
  if (!id) {
    return null;
  }

  const read = unstable_cache(
    async () => {
      const snapshot = await coursesCollection().doc(id).get();
      if (!snapshot.exists) {
        return null;
      }
      return documentToCourse(snapshot);
    },
    ["course-detail", id],
    {
      revalidate: 120,
      tags: ["courses", `course-${id}`]
    }
  );

  return read();
}
