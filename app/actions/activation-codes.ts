"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin, requireUser } from "@/lib/auth/guards";
import {
  createActivationCodes,
  redeemActivationCode,
  revokeActivationCode
} from "@/lib/data/activation-codes";
import { getCourseById } from "@/lib/data/courses";

export type GenerateCodesState = {
  error?: string;
  codes?: string[];
  courseTitle?: string;
};

export async function generateActivationCodesAction(
  _: GenerateCodesState,
  formData: FormData
): Promise<GenerateCodesState> {
  const { user } = await requireAdmin();

  const courseId = String(formData.get("courseId") ?? "").trim();
  const count = Number(formData.get("count") ?? 1);
  const note = String(formData.get("note") ?? "").trim().slice(0, 120);

  if (!courseId) {
    return { error: "Vui lòng chọn khóa học cần tạo mã." };
  }

  const course = await getCourseById(courseId);
  if (!course) {
    return { error: "Khóa học không tồn tại." };
  }

  try {
    const codes = await createActivationCodes({
      courseId: course.id,
      count: Number.isFinite(count) ? count : 1,
      createdBy: user.email,
      note
    });

    revalidatePath("/admin");
    return { codes, courseTitle: course.title };
  } catch {
    return { error: "Không thể tạo mã kích hoạt. Vui lòng thử lại." };
  }
}

export async function revokeActivationCodeAction(formData: FormData) {
  await requireAdmin();
  const code = String(formData.get("code") ?? "").trim();
  if (!code) {
    return;
  }

  await revokeActivationCode(code);
  revalidatePath("/admin");
}

export type RedeemCodeState = {
  ok?: boolean;
  error?: string;
  unlockedCourseSlug?: string;
  unlockedCourseTitle?: string;
};

const REDEEM_WINDOW_MS = 15 * 60 * 1000;
const REDEEM_MAX_FAILURES = 6;
const redeemFailuresByUid = new Map<string, { count: number; resetAt: number }>();

function isRedeemRateLimited(uid: string): boolean {
  const now = Date.now();
  const entry = redeemFailuresByUid.get(uid);
  if (!entry || now > entry.resetAt) {
    return false;
  }
  return entry.count >= REDEEM_MAX_FAILURES;
}

function recordRedeemFailure(uid: string) {
  const now = Date.now();
  if (redeemFailuresByUid.size > 500) {
    redeemFailuresByUid.clear();
  }
  const entry = redeemFailuresByUid.get(uid);
  if (!entry || now > entry.resetAt) {
    redeemFailuresByUid.set(uid, { count: 1, resetAt: now + REDEEM_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export async function redeemCourseCodeAction(
  _: RedeemCodeState,
  formData: FormData
): Promise<RedeemCodeState> {
  const { user } = await requireUser();

  if (isRedeemRateLimited(user.id)) {
    return { error: "Bạn đã nhập sai mã quá nhiều lần. Vui lòng thử lại sau 15 phút." };
  }

  const rawCode = String(formData.get("code") ?? "");
  const expectedCourseId = String(formData.get("expectedCourseId") ?? "").trim() || undefined;

  try {
    const result = await redeemActivationCode({
      uid: user.id,
      email: user.email,
      rawCode,
      expectedCourseId
    });

    if (!result.ok) {
      recordRedeemFailure(user.id);
      return { error: result.error };
    }

    redeemFailuresByUid.delete(user.id);
    const course = await getCourseById(result.courseId);

    revalidatePath("/courses");
    revalidatePath("/profile");
    if (course) {
      revalidatePath(`/courses/${course.slug}`);
    }

    return {
      ok: true,
      unlockedCourseSlug: course?.slug ?? result.courseId,
      unlockedCourseTitle: course?.title ?? "Khóa học"
    };
  } catch {
    return { error: "Không thể xác thực mã kích hoạt lúc này. Vui lòng thử lại." };
  }
}
