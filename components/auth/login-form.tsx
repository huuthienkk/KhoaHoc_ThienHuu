"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";

import { firebaseAuth, isFirebaseClientConfigured } from "@/lib/firebase/client";

export function LoginForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const expired = searchParams.get("expired");
  const suspended = searchParams.get("suspended");
  const rawNext = searchParams.get("next");
  const safeNext =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//") && !rawNext.startsWith("/\\") ? rawNext : null;

  useEffect(() => {
    document.title = "Đăng nhập | Web Khóa Học";
  }, []);

  async function handleSubmit(formData: FormData) {
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const password = String(formData.get("password") ?? "");

    if (!email || !password) {
      setError("Vui lòng nhập email và mật khẩu.");
      return;
    }

    if (!isFirebaseClientConfigured || !firebaseAuth) {
      setError("Firebase client chưa được cấu hình. Hãy thêm các biến NEXT_PUBLIC_FIREBASE_* vào .env.local.");
      return;
    }

    const auth = firebaseAuth;

    setError("");

    startTransition(async () => {
      try {
        const credential = await signInWithEmailAndPassword(auth, email, password);
        const idToken = await credential.user.getIdToken(true);

        const response = await fetch("/api/session", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ idToken })
        });

        const payload = (await response.json()) as { error?: string; redirectTo?: string };

        if (!response.ok) {
          setError(payload.error ?? "Không thể tạo phiên đăng nhập.");
          await auth.signOut();
          return;
        }

        router.push(safeNext ?? payload.redirectTo ?? "/dashboard");
        router.refresh();
      } catch {
        setError("Thông tin đăng nhập không hợp lệ hoặc tài khoản chưa được cấp.");
      }
    });
  }

  return (
    <form action={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="email" className="text-sm text-slate-300">
          Email được cấp
        </label>
        <input
          id="email"
          name="email"
          type="email"
          placeholder="student@company.com"
          className="w-full rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/60"
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="password" className="text-sm text-slate-300">
          Mật khẩu
        </label>
        <input
          id="password"
          name="password"
          type="password"
          placeholder="Nhập mật khẩu"
          className="w-full rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/60"
        />
      </div>

      {(error || expired || suspended) && (
        <div className="rounded-2xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
          {error ||
            (suspended
              ? "Tài khoản của bạn đã bị tạm khóa. Vui lòng liên hệ admin để được hỗ trợ."
              : "Phiên đăng nhập đã hết hiệu lực vì tài khoản đã đăng nhập ở nơi khác.")}
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="btn-terracotta inline-flex w-full items-center justify-center rounded-2xl px-4 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending ? "Đang xác thực..." : "Đăng nhập"}
      </button>

      <p className="text-sm leading-7 text-slate-400">
        Tài khoản chỉ do admin cấp. Hệ thống không có chức năng tự đăng ký.
      </p>
    </form>
  );
}
