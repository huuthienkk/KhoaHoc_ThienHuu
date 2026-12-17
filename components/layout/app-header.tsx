import Link from "next/link";
import { BookOpen, Home, LayoutDashboard, Shield, Sparkles } from "lucide-react";

import { LogoutButton } from "@/components/auth/logout-button";

type AppHeaderProps = {
  email: string;
  isAdmin?: boolean;
};

export function AppHeader({ email, isAdmin = false }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#f5efe6]/10 bg-[#161311]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3.5">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d97757]/18 text-[#e58868] ring-1 ring-[#d97757]/35">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tracking-tight text-[#fff9f2]">Thiên Hữu Academy</span>
                {isAdmin && (
                  <span className="rounded-full border border-[#d97757]/35 bg-[#d97757]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#f3b096]">
                    Admin
                  </span>
                )}
              </div>
              <p className="text-xs text-[#9c8e80]">{email}</p>
            </div>
          </Link>
        </div>

        <nav className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-[#f5efe6]/10 bg-[#f5efe6]/[0.04] px-3.5 py-2 text-sm text-[#e8dfd3] transition hover:border-[#d97757]/35 hover:bg-[#f5efe6]/[0.08]"
          >
            <Home className="h-4 w-4 text-[#d97757]" />
            Khám phá
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl border border-[#f5efe6]/10 bg-[#f5efe6]/[0.04] px-3.5 py-2 text-sm text-[#e8dfd3] transition hover:border-[#d97757]/35 hover:bg-[#f5efe6]/[0.08]"
            title="Khu học tập của tôi"
          >
            <LayoutDashboard className="h-4 w-4 text-[#d97757]" />
            Khu học tập
          </Link>
          <Link
            href="/#courses"
            className="inline-flex items-center gap-2 rounded-xl border border-[#f5efe6]/10 bg-[#f5efe6]/[0.04] px-3.5 py-2 text-sm text-[#e8dfd3] transition hover:border-[#d97757]/35 hover:bg-[#f5efe6]/[0.08]"
          >
            <BookOpen className="h-4 w-4 text-[#d97757]" />
            Khóa học
          </Link>
          {isAdmin && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-xl border border-[#d97757]/30 bg-[#d97757]/12 px-3.5 py-2 text-sm font-medium text-[#f7c5b2] transition hover:bg-[#d97757]/20"
            >
              <Shield className="h-4 w-4" />
              Quản trị
            </Link>
          )}
          <LogoutButton />
        </nav>
      </div>
    </header>
  );
}
