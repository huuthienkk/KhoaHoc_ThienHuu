import { randomBytes } from "crypto";
import { FieldValue, Timestamp } from "firebase-admin/firestore";

import {
  getEffectiveEnrolledCourseIds,
  isValidActivationCodeFormat,
  normalizeActivationCode
} from "@/lib/auth/access";
import { getAdminDb } from "@/lib/firebase/admin";

export { isValidActivationCodeFormat, normalizeActivationCode };

export type ActivationCodeStatus = "available" | "used" | "revoked";

export type ActivationCode = {
  code: string;
  courseId: string;
  status: ActivationCodeStatus;
  note?: string;
  createdBy?: string;
  usedByUid?: string;
  usedByEmail?: string;
  createdAtMs?: number;
  usedAtMs?: number;
};

// Exclude ambiguous characters (0, O, 1, I, L) for easy typing
const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

function codesCollection() {
  return getAdminDb().collection("activationCodes");
}

export function generateRandomCode(prefix = "TH"): string {
  const bytes = randomBytes(8);
  let part1 = "";
  let part2 = "";
  for (let i = 0; i < 4; i += 1) {
    part1 += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
    part2 += CODE_ALPHABET[bytes[i + 4] % CODE_ALPHABET.length];
  }
  return `${prefix}-${part1}-${part2}`;
}

export async function createActivationCodes(params: {
  courseId: string;
  count: number;
  createdBy: string;
  note?: string;
}): Promise<string[]> {
  const safeCount = Math.max(1, Math.min(50, Math.floor(params.count)));
  const db = getAdminDb();
  const createdCodes: string[] = [];

  const batch = db.batch();
  const seen = new Set<string>();
  while (createdCodes.length < safeCount) {
    const code = generateRandomCode("TH");
    if (seen.has(code)) {
      continue;
    }
    seen.add(code);
    createdCodes.push(code);
    batch.create(codesCollection().doc(code), {
      code,
      courseId: params.courseId,
      status: "available",
      note: params.note?.trim() || "",
      createdBy: params.createdBy,
      createdAt: FieldValue.serverTimestamp(),
      usedByUid: "",
      usedByEmail: ""
    });
  }

  await batch.commit();
  return createdCodes;
}

export async function listActivationCodes(limitCount = 120): Promise<ActivationCode[]> {
  const snapshot = await codesCollection().orderBy("createdAt", "desc").limit(limitCount).get();
  return snapshot.docs.map((doc) => {
    const data = doc.data();
    const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : undefined;
    const usedAt = data.usedAt instanceof Timestamp ? data.usedAt.toMillis() : undefined;
    const status: ActivationCodeStatus =
      data.status === "used" ? "used" : data.status === "revoked" ? "revoked" : "available";

    return {
      code: doc.id,
      courseId: String(data.courseId ?? ""),
      status,
      note: typeof data.note === "string" && data.note ? data.note : undefined,
      createdBy: typeof data.createdBy === "string" ? data.createdBy : undefined,
      usedByUid: typeof data.usedByUid === "string" && data.usedByUid ? data.usedByUid : undefined,
      usedByEmail: typeof data.usedByEmail === "string" && data.usedByEmail ? data.usedByEmail : undefined,
      createdAtMs: createdAt,
      usedAtMs: usedAt
    };
  });
}

export async function revokeActivationCode(code: string): Promise<boolean> {
  const normalized = normalizeActivationCode(code);
  if (!isValidActivationCodeFormat(normalized)) {
    return false;
  }

  const db = getAdminDb();
  const ref = codesCollection().doc(normalized);

  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists || snap.data()?.status !== "available") {
      return false;
    }

    tx.update(ref, {
      status: "revoked",
      revokedAt: FieldValue.serverTimestamp()
    });
    return true;
  });
}

export type RedeemResult =
  | { ok: true; courseId: string }
  | { ok: false; error: string };

export async function redeemActivationCode(params: {
  uid: string;
  email: string;
  rawCode: string;
  expectedCourseId?: string;
}): Promise<RedeemResult> {
  const code = normalizeActivationCode(params.rawCode);
  if (!isValidActivationCodeFormat(code)) {
    return { ok: false, error: "Định dạng mã kích hoạt không hợp lệ (chỉ gồm chữ cái, số và dấu gạch ngang)." };
  }

  const db = getAdminDb();
  const codeRef = codesCollection().doc(code);
  const userRef = db.collection("users").doc(params.uid);

  return db.runTransaction(async (tx) => {
    const [codeSnap, userSnap] = await Promise.all([tx.get(codeRef), tx.get(userRef)]);

    if (!codeSnap.exists) {
      return { ok: false, error: "Mã kích hoạt không tồn tại. Vui lòng kiểm tra lại." };
    }

    const codeData = codeSnap.data() ?? {};
    const status = String(codeData.status ?? "");
    const courseId = String(codeData.courseId ?? "");

    if (!courseId) {
      return { ok: false, error: "Mã kích hoạt không hợp lệ (thiếu thông tin khóa học)." };
    }

    if (status === "used") {
      return { ok: false, error: "Mã kích hoạt này đã được sử dụng cho một tài khoản khác." };
    }

    if (status === "revoked" || status !== "available") {
      return { ok: false, error: "Mã kích hoạt này đã bị thu hồi hoặc không còn hiệu lực." };
    }

    if (params.expectedCourseId && courseId !== params.expectedCourseId) {
      return { ok: false, error: "Mã này dành cho một khóa học khác, không áp dụng cho khóa hiện tại." };
    }

    if (!userSnap.exists) {
      return { ok: false, error: "Không tìm thấy hồ sơ tài khoản học viên." };
    }

    const userData = userSnap.data() as { enrolledCourseIds?: string[]; status?: string };
    if (userData.status === "suspended") {
      return { ok: false, error: "Tài khoản đang bị tạm khóa, không thể kích hoạt mã." };
    }

    const currentEnrolled = getEffectiveEnrolledCourseIds(userData);
    if (currentEnrolled.includes(courseId)) {
      return { ok: false, error: "Tài khoản của bạn đã sở hữu khóa học này rồi (mã chưa bị sử dụng)." };
    }

    const nextEnrolled = Array.from(new Set([...currentEnrolled, courseId]));

    // Atomically lock the code to this single account + single course
    tx.set(
      codeRef,
      {
        status: "used",
        usedByUid: params.uid,
        usedByEmail: params.email,
        usedAt: FieldValue.serverTimestamp()
      },
      { merge: true }
    );

    tx.set(
      userRef,
      {
        enrolledCourseIds: nextEnrolled
      },
      { merge: true }
    );

    return { ok: true, courseId };
  });
}
