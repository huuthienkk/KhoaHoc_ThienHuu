"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import { ArrowRight, CheckCircle2, KeyRound, Lock } from "lucide-react";

import { redeemCourseCodeAction, type RedeemCodeState } from "@/app/actions/activation-codes";

type RedeemCodeBoxProps = {
  expectedCourseId?: string;
  courseTitle?: string;
  compact?: boolean;
};

const initialState: RedeemCodeState = {};

export function RedeemCodeBox({ expectedCourseId, courseTitle, compact = false }: RedeemCodeBoxProps) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(redeemCourseCodeAction, initialState);

  useEffect(() => {
    if (state.ok) {
      router.refresh();
    }
  }, [state.ok, router]);

  return (
    <div className={`bento-card rounded-[26px] border-[#d97757]/30 ${compact ? "p-5" : "p-6"}`}>
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#d97757]/15 text-[#d97757]">
          {state.ok ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : <KeyRound className="h-5 w-5" />}
        </span>
        <div className="space-y-1">
          <h3 className="font-editorial text-xl font-medium text-[#fff9f2]">
            {courseTitle ? `Nhập mã kích hoạt để mở khóa` : "Kích hoạt khóa học bằng mã"}
          </h3>
          <p className="text-xs leading-6 text-[#9c8e80]">
            {courseTitle
              ? `Mỗi mã do admin cấp chỉ sử dụng được 1 lần cho 1 tài khoản duy nhất để mở "${courseTitle}".`
              : "Nhập mã kích hoạt do admin cung cấp (dạng TH-XXXX-XXXX) để mở khóa học tương ứng cho tài khoản của bạn."}
          </p>
        </div>
      </div>

      {state.ok ? (
        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-emerald-500">
            Kích hoạt thành công! Đã mở khóa <strong>{state.unlockedCourseTitle}</strong> cho tài khoản của bạn.
          </div>
          {state.unlockedCourseSlug && (
            <Link
              href={`/courses/${state.unlockedCourseSlug}`}
              className="btn-terracotta inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              Vào học ngay
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      ) : (
        <form action={formAction} className="mt-4 space-y-3">
          {expectedCourseId && <input type="hidden" name="expectedCourseId" value={expectedCourseId} />}

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9c8e80]" />
              <input
                name="code"
                type="text"
                required
                autoComplete="off"
                placeholder="Nhập mã kích hoạt (VD: TH-7K3M-9P2X)"
                className="w-full rounded-2xl border border-[#f5efe6]/14 bg-[#171411] py-3 pl-10 pr-4 font-mono text-sm uppercase tracking-wider text-[#fff9f2] outline-none placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-[#7c7064] focus:border-[#d97757]/60"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="btn-terracotta inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold disabled:opacity-60"
            >
              {isPending ? "Đang kiểm tra..." : "Kích hoạt khóa học"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {state.error && (
            <div className="rounded-2xl border border-rose-400/25 bg-rose-400/10 px-4 py-2.5 text-xs text-rose-400">
              {state.error}
            </div>
          )}
        </form>
      )}
    </div>
  );
}
