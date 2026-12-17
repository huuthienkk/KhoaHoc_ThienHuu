"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, BookOpen, Home, Shield, User } from "lucide-react";

type SiteNavProps = {
  isLoggedIn: boolean;
  isAdmin: boolean;
};

export function SiteNav({ isLoggedIn, isAdmin }: SiteNavProps) {
  const pathname = usePathname();

  const publicItems = [
    { href: "/", label: "Trang chủ", icon: Home, match: (p: string) => p === "/" },
    {
      href: "/courses",
      label: "Khóa học",
      icon: BookOpen,
      match: (p: string) => p.startsWith("/courses") || p.startsWith("/lessons")
    }
  ];

  const isProfileActive = pathname.startsWith("/profile") || pathname.startsWith("/dashboard");

  return (
    <nav className="flex flex-wrap items-center gap-1.5">
      {publicItems.map((item) => {
        const active = item.match(pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
              active
                ? "bg-[#d97757]/18 text-[#ffd9ca] ring-1 ring-[#d97757]/40"
                : "text-[#c7bbb0] hover:bg-[#f5efe6]/[0.06] hover:text-[#fff9f2]"
            }`}
          >
            <item.icon className={`h-4 w-4 ${active ? "text-[#e58868]" : "text-[#9c8e80]"}`} />
            <span>{item.label}</span>
          </Link>
        );
      })}

      {isLoggedIn ? (
        <>
          <Link
            href="/profile"
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
              isProfileActive
                ? "bg-[#d97757]/18 text-[#ffd9ca] ring-1 ring-[#d97757]/40"
                : "text-[#c7bbb0] hover:bg-[#f5efe6]/[0.06] hover:text-[#fff9f2]"
            }`}
          >
            <User className={`h-4 w-4 ${isProfileActive ? "text-[#e58868]" : "text-[#9c8e80]"}`} />
            <span>Hồ sơ</span>
          </Link>

          {isAdmin && (
            <Link
              href="/admin"
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                pathname.startsWith("/admin")
                  ? "bg-[#d97757]/20 text-[#ffd9ca] ring-1 ring-[#d97757]/45"
                  : "text-[#e89578] hover:bg-[#d97757]/12"
              }`}
            >
              <Shield className="h-4 w-4" />
              <span>Quản trị</span>
            </Link>
          )}
        </>
      ) : (
        <Link
          href="/login"
          className="btn-terracotta ml-1 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold"
        >
          <span>Đăng nhập</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </nav>
  );
}
