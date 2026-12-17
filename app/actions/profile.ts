"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth/guards";
import { updateUserProfile } from "@/lib/data/users";

export type ProfileFormState = {
  ok?: boolean;
  error?: string;
};

function clean(value: FormDataEntryValue | null, maxLen: number) {
  return String(value ?? "").trim().slice(0, maxLen);
}

export async function updateProfileAction(
  _: ProfileFormState,
  formData: FormData
): Promise<ProfileFormState> {
  const { user } = await requireUser();

  const displayName = clean(formData.get("displayName"), 80);
  const headline = clean(formData.get("headline"), 120);
  const bio = clean(formData.get("bio"), 400);
  const portfolioUrl = clean(formData.get("portfolioUrl"), 200);

  if (portfolioUrl) {
    try {
      const parsed = new URL(portfolioUrl);
      if ((parsed.protocol !== "https:" && parsed.protocol !== "http:") || !parsed.hostname || parsed.username || parsed.password) {
        return { error: "Đường dẫn Portfolio/GitHub không hợp lệ (chỉ hỗ trợ https:// hoặc http://)." };
      }
    } catch {
      return { error: "Đường dẫn Portfolio/GitHub không hợp lệ (ví dụ: https://my-profile.vercel.app)." };
    }
  }

  try {
    await updateUserProfile(user.id, {
      displayName,
      headline,
      bio,
      portfolioUrl
    });

    revalidatePath("/profile");
    revalidatePath("/dashboard");
    return { ok: true };
  } catch {
    return { error: "Không thể lưu thông tin hồ sơ. Vui lòng thử lại." };
  }
}
