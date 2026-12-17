"use client";

import { useTransition } from "react";

import { logoutAction } from "@/app/actions/auth";

export function LogoutButton() {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      onClick={() => startTransition(() => logoutAction())}
      disabled={pending}
      className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-100 transition hover:bg-white/10 disabled:opacity-60"
    >
      {pending ? "Đang đăng xuất..." : "Đăng xuất"}
    </button>
  );
}
