import Link from "next/link";
import { Sparkles } from "lucide-react";

import { LogoutButton } from "@/components/auth/logout-button";
import { SiteNav } from "@/components/layout/site-nav";
import { ThemeToggle } from "@/components/layout/theme-toggle";

type SiteHeaderProps = {
  user?: {
    email: string;
    displayName?: string;
  } | null;
  isAdmin?: boolean;
};

export function SiteHeader({ user = null, isAdmin = false }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#f5efe6]/10 bg-[#161311]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-3.5">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d97757]/18 text-[#e58868] ring-1 ring-[#d97757]/35">
            <Sparkles className="h-4 w-4" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight text-[#fff9f2]">thienhuu Academy</p>
            <p className="hidden text-[11px] text-[#9c8e80] sm:block">Học thực hành AI từng bước</p>
          </div>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <SiteNav isLoggedIn={Boolean(user)} isAdmin={isAdmin} />
          <ThemeToggle />
          {user && <LogoutButton />}
        </div>
      </div>
    </header>
  );
}
