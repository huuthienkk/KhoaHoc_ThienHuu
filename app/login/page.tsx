import { Suspense } from "react";
import { ShieldCheck, Sparkles, Waypoints } from "lucide-react";

import { LoginForm } from "@/components/auth/login-form";
import { SiteHeader } from "@/components/layout/site-header";

export default function LoginPage() {
  return (
    <div className="page-shell min-h-screen">
      <SiteHeader />

      <main className="mx-auto flex max-w-6xl items-center justify-center px-6 py-12">
        <div className="bento-card relative z-10 grid w-full overflow-hidden rounded-[32px] lg:grid-cols-[1.05fr_0.95fr]">
          <div className="grid-sheen" />

          <section className="relative flex flex-col justify-between gap-8 border-b border-[#f5efe6]/10 px-8 py-10 sm:px-10 lg:border-b-0 lg:border-r">
            <div className="space-y-5">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#d97757]/18 text-[#e58868] ring-1 ring-[#d97757]/35">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div className="space-y-3">
                <h1 className="font-editorial text-3xl font-medium tracking-tight text-[#fff9f2] sm:text-4xl">
                  Đăng nhập vào không gian học tập của bạn.
                </h1>
                <p className="max-w-xl text-sm leading-7 text-[#b5a89a] sm:text-base">
                  Mở toàn bộ khóa học đã cấp quyền, lưu hồ sơ cá nhân và đồng bộ tiến độ từng bước xuyên suốt mọi thiết bị.
                </p>
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-3 lg:grid-cols-1">
              {[
                {
                  icon: Sparkles,
                  title: "Tài khoản do Admin cấp",
                  text: "Học viên đăng nhập bằng email & mật khẩu đã được cấp sẵn."
                },
                {
                  icon: Waypoints,
                  title: "Hồ sơ & tiến độ đồng bộ",
                  text: "Lưu thông tin cá nhân và các khóa học đang học tại trang Hồ sơ."
                },
                {
                  icon: ShieldCheck,
                  title: "Phiên đăng nhập độc lập",
                  text: "Đăng nhập ở máy mới sẽ tự thu hồi phiên cũ để bảo vệ tài khoản."
                }
              ].map((item) => (
                <div key={item.title} className="rounded-[22px] border border-[#f5efe6]/10 bg-[#181512]/70 p-4">
                  <div className="flex items-center gap-2.5">
                    <item.icon className="h-4 w-4 text-[#e58868]" />
                    <h2 className="text-sm font-semibold text-[#fff9f2]">{item.title}</h2>
                  </div>
                  <p className="mt-1.5 text-xs leading-6 text-[#9c8e80]">{item.text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="relative px-8 py-10 sm:px-10">
            <div className="mx-auto flex max-w-md flex-col justify-center gap-6">
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#d97757]">Secure Access</span>
                <h2 className="font-editorial text-3xl font-medium text-[#fff9f2]">Đăng nhập</h2>
                <p className="text-sm leading-7 text-[#9c8e80]">
                  Nhập email và mật khẩu học viên để truy cập hồ sơ và các khóa học đã mở quyền.
                </p>
              </div>
              <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-white/5" aria-hidden />}>
                <LoginForm />
              </Suspense>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
