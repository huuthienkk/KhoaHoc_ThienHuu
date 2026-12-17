"use server";

import { randomBytes } from "crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";

import { DEFAULT_LEGACY_COURSE_ID } from "@/lib/auth/access";
import { requireAdmin } from "@/lib/auth/guards";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";

function normalizeField(value: FormDataEntryValue | null) {
  return String(value ?? "").trim();
}

function createTemporaryPassword() {
  return `HocVien_${randomBytes(6).toString("base64url")}`;
}

export type CreateStudentState = {
  error?: string;
  success?: boolean;
  email?: string;
  password?: string;
};

export async function createStudentAccountAction(
  _: CreateStudentState,
  formData: FormData
): Promise<CreateStudentState> {
  await requireAdmin();

  const email = normalizeField(formData.get("email")).toLowerCase();

  if (!email) {
    return { error: "Vui lòng nhập email học sinh." };
  }

  const temporaryPassword = createTemporaryPassword();

  try {
    const userRecord = await getAdminAuth().createUser({
      email,
      password: temporaryPassword
    });

    await getAdminDb().collection("users").doc(userRecord.uid).set({
      email,
      status: "active",
      enrolledCourseIds: [],
      createdAt: FieldValue.serverTimestamp(),
      lastSessionId: ""
    });

    revalidatePath("/admin");

    return {
      success: true,
      email,
      password: temporaryPassword
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message.toLowerCase().includes("email already exists")) {
      return { error: "Email này đã tồn tại trong Firebase Authentication." };
    }

    return { error: "Không thể tạo tài khoản học sinh. Kiểm tra lại cấu hình Firebase." };
  }
}

export async function createLessonAction(formData: FormData) {
  await requireAdmin();

  const title = normalizeField(formData.get("title"));
  const description = normalizeField(formData.get("description"));
  const content = normalizeField(formData.get("content"));

  if (!title || !description || !content) {
    return;
  }

  const courseId = normalizeField(formData.get("courseId")) || DEFAULT_LEGACY_COURSE_ID;
  const moduleTitle = normalizeField(formData.get("moduleTitle"));
  const orderValue = Number(formData.get("order") ?? 0);
  const order = Number.isFinite(orderValue) ? orderValue : 0;
  const isPreview = formData.get("isPreview") === "true" || formData.get("isPreview") === "on";

  await getAdminDb().collection("lessons").add({
    courseId,
    ...(moduleTitle ? { moduleTitle } : {}),
    order,
    isPreview,
    title,
    description,
    content,
    createdAt: new Date()
  });

  revalidateTag("lessons");
  revalidatePath("/admin");
  revalidatePath("/courses");
  revalidatePath("/profile");
}

export async function updateLessonAction(formData: FormData) {
  await requireAdmin();

  const lessonId = normalizeField(formData.get("lessonId"));
  const courseId = normalizeField(formData.get("courseId")) || DEFAULT_LEGACY_COURSE_ID;
  const moduleTitle = normalizeField(formData.get("moduleTitle"));
  const orderValue = Number(formData.get("order") ?? 0);
  const order = Number.isFinite(orderValue) ? orderValue : 0;
  const isPreview = formData.get("isPreview") === "true" || formData.get("isPreview") === "on";
  const title = normalizeField(formData.get("title"));
  const description = normalizeField(formData.get("description"));
  const content = normalizeField(formData.get("content"));

  if (!lessonId || !title || !description || !content) {
    return;
  }

  await getAdminDb().collection("lessons").doc(lessonId).set(
    {
      courseId,
      moduleTitle: moduleTitle || FieldValue.delete(),
      order,
      isPreview,
      title,
      description,
      content
    },
    { merge: true }
  );

  revalidateTag("lessons");
  revalidateTag(`lesson-${lessonId}`);
  revalidatePath("/admin");
  revalidatePath("/dashboard");
  revalidatePath(`/lessons/${lessonId}`);
}

export async function createCourseAction(formData: FormData) {
  await requireAdmin();

  const title = normalizeField(formData.get("title"));
  const rawSlug = normalizeField(formData.get("slug"));
  const description = normalizeField(formData.get("description"));
  const level = normalizeField(formData.get("level"));
  const status = normalizeField(formData.get("status")) === "published" ? "published" : "draft";
  const orderValue = Number(formData.get("order") ?? 1);
  const order = Number.isFinite(orderValue) ? orderValue : 1;

  if (!title || !description) {
    return;
  }

  const slug = (rawSlug || title)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (!slug) {
    return;
  }

  const courseRef = getAdminDb().collection("courses").doc(slug);
  const existing = await courseRef.get();
  if (existing.exists) {
    return;
  }

  await courseRef.set({
    slug,
    title,
    description,
    level: level || "Người mới bắt đầu",
    order,
    status,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp()
  });

  revalidateTag("courses");
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/courses");
  revalidatePath("/profile");
}

export async function toggleCourseStatusAction(formData: FormData) {
  await requireAdmin();

  const courseId = normalizeField(formData.get("courseId"));
  const nextStatus = normalizeField(formData.get("nextStatus")) === "published" ? "published" : "draft";

  if (!courseId) {
    return;
  }

  await getAdminDb().collection("courses").doc(courseId).set(
    {
      status: nextStatus,
      updatedAt: FieldValue.serverTimestamp()
    },
    { merge: true }
  );

  revalidateTag("courses");
  revalidateTag(`course-${courseId}`);
  revalidatePath("/admin");
  revalidatePath("/dashboard");
}

export async function updateStudentAccessAction(formData: FormData) {
  const adminContext = await requireAdmin();

  const uid = normalizeField(formData.get("uid"));
  if (!uid) {
    return;
  }

  const requestedStatus = normalizeField(formData.get("status")) === "suspended" ? "suspended" : "active";
  // Prevent admin from accidentally suspending their own active account
  const status = uid === adminContext.user.id ? "active" : requestedStatus;

  const userRef = getAdminDb().collection("users").doc(uid);
  const userSnap = await userRef.get();
  if (!userSnap.exists) {
    return;
  }

  const enrolledCourseIds = formData
    .getAll("courseIds")
    .map((value) => String(value).trim())
    .filter(Boolean);

  const patch: Record<string, unknown> = {
    status,
    enrolledCourseIds
  };

  if (status === "suspended") {
    patch.lastSessionId = "";
  }

  await userRef.set(patch, { merge: true });
  revalidatePath("/admin");
}

export async function deleteLessonAction(formData: FormData) {
  await requireAdmin();

  const lessonId = normalizeField(formData.get("lessonId"));

  if (!lessonId) {
    return;
  }

  await getAdminDb().collection("lessons").doc(lessonId).delete();

  revalidateTag("lessons");
  revalidateTag(`lesson-${lessonId}`);
  revalidatePath("/admin");
  revalidatePath("/dashboard");
  revalidatePath(`/lessons/${lessonId}`);
}
