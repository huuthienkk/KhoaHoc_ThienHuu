"use client";

import { useActionState, useEffect, useState } from "react";

import {
  createStudentAccountAction,
  type CreateStudentState
} from "@/app/actions/admin-lessons";

const initialState: CreateStudentState = {};

export function StudentCreateForm() {
  const [state, formAction, pending] = useActionState(createStudentAccountAction, initialState);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }

    const timeout = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  async function copyCredentials() {
    if (!state.email || !state.password) {
      return;
    }

    await navigator.clipboard.writeText(`Email: ${state.email}\nMật khẩu: ${state.password}`);
    setCopied(true);
  }

  return (
    <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6">
      <div className="mb-5 space-y-2">
        <h3 className="text-xl font-semibold text-white">Tạo tài khoản học sinh</h3>
        <p className="text-sm leading-7 text-slate-300">
          Chỉ cần nhập email. Hệ thống sẽ tự tạo tài khoản đăng nhập và ghi user vào Firestore.
        </p>
      </div>

      <form action={formAction} className="grid gap-4">
        <div className="space-y-2">
          <label htmlFor="student-email" className="text-sm font-medium text-slate-200">
            Email học sinh
          </label>
          <input
            id="student-email"
            name="email"
            type="email"
            required
            placeholder="hocvien@example.com"
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50"
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="inline-flex w-fit items-center justify-center rounded-full bg-gradient-to-r from-cyan-300 to-emerald-300 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_12px_30px_rgba(34,211,238,0.22)] transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {pending ? "Đang tạo tài khoản..." : "Tạo tài khoản học sinh"}
        </button>
      </form>

      {state.error && (
        <div className="mt-4 rounded-2xl border border-rose-300/20 bg-rose-300/10 px-4 py-3 text-sm text-rose-100">
          {state.error}
        </div>
      )}

      {state.success && state.email && state.password && (
        <div className="mt-4 space-y-4 rounded-[24px] border border-emerald-300/20 bg-emerald-300/10 p-4">
          <div>
            <p className="text-sm font-semibold text-emerald-50">Tạo tài khoản thành công</p>
            <p className="mt-1 text-sm leading-7 text-emerald-100/90">
              Gửi thông tin này cho học sinh. Mật khẩu tạm chỉ hiển thị lại sau mỗi lần tạo.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 font-mono text-sm text-cyan-50">
            <p>Email: {state.email}</p>
            <p className="mt-2">Mật khẩu: {state.password}</p>
          </div>

          <button
            type="button"
            onClick={copyCredentials}
            className="inline-flex rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/15"
          >
            {copied ? "Đã copy" : "Copy thông tin đăng nhập"}
          </button>
        </div>
      )}
    </div>
  );
}
