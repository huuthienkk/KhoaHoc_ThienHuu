"use client";

import { useActionState } from "react";
import { CheckCircle2, Save } from "lucide-react";

import { updateProfileAction, type ProfileFormState } from "@/app/actions/profile";

type ProfileEditFormProps = {
  initialDisplayName: string;
  initialHeadline: string;
  initialBio: string;
  initialPortfolioUrl: string;
};

const initialState: ProfileFormState = {};

export function ProfileEditForm({
  initialDisplayName,
  initialHeadline,
  initialBio,
  initialPortfolioUrl
}: ProfileEditFormProps) {
  const [state, formAction, isPending] = useActionState(updateProfileAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="displayName" className="text-xs font-medium uppercase tracking-[0.16em] text-[#9c8e80]">
          Tên hiển thị
        </label>
        <input
          id="displayName"
          name="displayName"
          type="text"
          defaultValue={initialDisplayName}
          placeholder="Ví dụ: Nguyễn Văn An"
          className="w-full rounded-2xl border border-[#f5efe6]/10 bg-[#171411] px-4 py-2.5 text-sm text-[#fff9f2] outline-none placeholder:text-[#7c7064] focus:border-[#d97757]/55"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="headline" className="text-xs font-medium uppercase tracking-[0.16em] text-[#9c8e80]">
          Nghề nghiệp / Mục tiêu
        </label>
        <input
          id="headline"
          name="headline"
          type="text"
          defaultValue={initialHeadline}
          placeholder="Ví dụ: Kinh doanh online — tự làm web bằng AI"
          className="w-full rounded-2xl border border-[#f5efe6]/10 bg-[#171411] px-4 py-2.5 text-sm text-[#fff9f2] outline-none placeholder:text-[#7c7064] focus:border-[#d97757]/55"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="bio" className="text-xs font-medium uppercase tracking-[0.16em] text-[#9c8e80]">
          Giới thiệu ngắn
        </label>
        <textarea
          id="bio"
          name="bio"
          rows={3}
          defaultValue={initialBio}
          placeholder="Ghi chú nhanh về dự án bạn đang muốn hoàn thiện..."
          className="w-full rounded-2xl border border-[#f5efe6]/10 bg-[#171411] px-4 py-2.5 text-sm leading-6 text-[#fff9f2] outline-none placeholder:text-[#7c7064] focus:border-[#d97757]/55"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="portfolioUrl" className="text-xs font-medium uppercase tracking-[0.16em] text-[#9c8e80]">
          Link Website / GitHub của bạn
        </label>
        <input
          id="portfolioUrl"
          name="portfolioUrl"
          type="url"
          defaultValue={initialPortfolioUrl}
          placeholder="https://my-profile.vercel.app"
          className="w-full rounded-2xl border border-[#f5efe6]/10 bg-[#171411] px-4 py-2.5 text-sm text-[#fff9f2] outline-none placeholder:text-[#7c7064] focus:border-[#d97757]/55"
        />
      </div>

      {state.error && (
        <div className="rounded-2xl border border-rose-400/25 bg-rose-400/10 px-4 py-2.5 text-xs text-rose-200">
          {state.error}
        </div>
      )}

      {state.ok && (
        <div className="inline-flex items-center gap-2 rounded-2xl border border-emerald-400/25 bg-emerald-400/10 px-4 py-2.5 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4" />
          Đã lưu thông tin hồ sơ của bạn!
        </div>
      )}

      <div>
        <button
          type="submit"
          disabled={isPending}
          className="btn-terracotta inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {isPending ? "Đang lưu..." : "Lưu hồ sơ"}
        </button>
      </div>
    </form>
  );
}
