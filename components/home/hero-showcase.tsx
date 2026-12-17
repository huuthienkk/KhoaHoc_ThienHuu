"use client";

import Link from "next/link";
import { useEffect, useState, type MouseEvent } from "react";
import { ArrowRight, ArrowUpRight, CheckCircle2, Globe, Layers, Sparkles, Terminal, Zap } from "lucide-react";

type HeroShowcaseProps = {
  courseCount: number;
  previewCount: number;
  isLoggedIn: boolean;
};

const DEMO_STEPS = [
  {
    code: "01",
    label: "Thiết kế bằng AI",
    title: "Dán prompt vào Stitch → nhận ngay bộ giao diện chuẩn",
    snippet: "Tạo web profile tối giản, tone ấm, responsive mobile & desktop...",
    tag: "Prompt AI"
  },
  {
    code: "02",
    label: "Thực hành từng bước",
    title: "Làm xong từng hộp nhiệm vụ kèm ảnh zoom chi tiết",
    snippet: "git init && git add . && git commit -m \"first deploy\"",
    tag: "Lệnh CMD"
  },
  {
    code: "03",
    label: "Đưa lên Internet 0đ",
    title: "Kết nối GitHub + Vercel → có link thật chia sẻ ngay",
    snippet: "✓ Deployed to https://my-profile.vercel.app (0đ/tháng)",
    tag: "Production"
  }
];

const STUDENT_PROJECTS = [
  {
    student: "Minh Quân · Sinh viên năm 3",
    course: "Sau Khóa 1 & Khóa 2",
    title: "Portfolio Cá Nhân & CV Trực Tuyến",
    result: "Tự dựng trong 1 buổi tối, gắn domain riêng & nhận 2 lời mời thực tập.",
    urlLabel: "minhquan-portfolio.vercel.app",
    courseSlug: "course-antigravity-setup",
    accent: "from-[#d97757]/25 via-[#e8a87c]/15 to-transparent"
  },
  {
    student: "Thảo Vy · Chủ shop Mỹ Phẩm",
    course: "Sau Khóa 3",
    title: "Landing Page Serum Thảo Mộc + Tự Lưu Đơn",
    result: "Chạy quảng cáo Facebook mobile tải < 1.5s, đơn hàng tự đổ về Google Sheets 0đ.",
    urlLabel: "thaovy-skincare.vercel.app",
    courseSlug: "course-landing-page-sales",
    accent: "from-emerald-500/20 via-[#e8a87c]/10 to-transparent"
  },
  {
    student: "Hoàng Nam · Freelancer Thiết Kế",
    course: "Sau Khóa 2",
    title: "Web Nhận Booking & Báo Giá Tự Động",
    result: "Có form nhận yêu cầu khách hàng bắn thẳng về Gmail, chia sẻ Zalo hiện ảnh bìa đẹp.",
    urlLabel: "hoangnam-studio.vn",
    courseSlug: "course-upgrade-profile-pro",
    accent: "from-amber-500/20 via-[#d97757]/12 to-transparent"
  },
  {
    student: "Khánh Linh · Quản lý Nhóm Nội Bộ",
    course: "Sau Khóa 4",
    title: "Web App Tài Liệu & Tiến Độ Nội Bộ (0đ)",
    result: "Đăng nhập phân quyền Firebase + Firestore Spark miễn phí hoàn toàn cho 40 nhân sự.",
    urlLabel: "internal-hub.vercel.app",
    courseSlug: "course-web-app-firebase-free",
    accent: "from-[#c96442]/22 via-amber-400/12 to-transparent"
  }
];
function handleSpotlight(event: MouseEvent<HTMLElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
}

export function HeroShowcase({ courseCount, previewCount, isLoggedIn }: HeroShowcaseProps) {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % DEMO_STEPS.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, []);

  function openAi(prompt?: string) {
    window.dispatchEvent(new CustomEvent("open-ai-assistant", { detail: { prompt } }));
  }

  const current = DEMO_STEPS[activeStep];

  return (
    <div className="space-y-12">
      {/* Editorial Hero + Live Interactive Preview */}
      <section className="relative grid items-center gap-8 pt-4 lg:grid-cols-12 lg:pt-8">
        {/* Floating Warm Ambient Orbs */}
        <div className="animate-orb pointer-events-none absolute -left-20 -top-16 h-72 w-72 rounded-full bg-[#d97757]/20 blur-[110px]" />
        <div className="animate-orb-slow pointer-events-none absolute -right-12 top-10 h-80 w-80 rounded-full bg-[#e8a87c]/14 blur-[120px]" />

        <div className="animate-fade-up relative space-y-7 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#d97757]/35 bg-[#d97757]/12 px-4 py-1.5 text-xs font-medium text-[#f5beaa]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#e58868]" />
            <span>thienhuu Academy · {courseCount} khóa học thực chiến</span>
          </div>

          <h1 className="font-editorial text-4xl font-medium leading-[1.12] tracking-tight text-[#fff9f2] sm:text-6xl">
            Tự xây sản phẩm web bằng AI{" "}
            <span className="text-warm-shimmer">rõ ràng từng bước một.</span>
          </h1>

          <p className="max-w-xl text-base leading-8 text-[#b5a89a] sm:text-lg">
            Không lan man lý thuyết. Học qua bài đọc chi tiết kèm ảnh minh họa, lệnh copy 1 chạm và Trợ lý AI đồng hành ngay khi bạn cần.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <Link
              href="/courses"
              className="btn-terracotta inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold"
            >
              Khám phá khóa học
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => openAi("Tôi chưa biết code, bắt đầu từ đâu?")}
              className="inline-flex items-center gap-2 rounded-2xl border border-[#f5efe6]/14 bg-[#f5efe6]/[0.04] px-5 py-3.5 text-sm font-medium text-[#e8dfd3] transition hover:border-[#d97757]/45 hover:bg-[#d97757]/10"
            >
              <Sparkles className="h-4 w-4 text-[#e58868]" />
              Hỏi Trợ lý AI
            </button>
          </div>
        </div>

        {/* Interactive Animated Step Preview Bento */}
        <div
          onMouseMove={handleSpotlight}
          className="spotlight-card bento-card animate-fade-up-delay-1 relative rounded-[30px] p-6 lg:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-[#f5efe6]/10 pb-4">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#d97757]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#e8a87c]/60" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#f5efe6]/20" />
              <span className="ml-2 font-mono text-xs text-[#9c8e80]">quy-trinh-hoc.flow</span>
            </div>
            <span className="rounded-full border border-[#d97757]/30 bg-[#d97757]/12 px-2.5 py-0.5 text-[11px] font-medium text-[#f5beaa]">
              {current.tag}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2">
            {DEMO_STEPS.map((step, idx) => {
              const isActive = idx === activeStep;
              return (
                <button
                  key={step.code}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`rounded-2xl border px-3 py-2.5 text-left transition ${
                    isActive
                      ? "border-[#d97757]/50 bg-[#d97757]/16 text-[#fff9f2]"
                      : "border-[#f5efe6]/8 bg-[#181512]/70 text-[#9c8e80] hover:border-[#f5efe6]/20"
                  }`}
                >
                  <p className="font-mono text-[11px] text-[#e58868]">{step.code}</p>
                  <p className="mt-0.5 truncate text-xs font-medium">{step.label}</p>
                </button>
              );
            })}
          </div>

          <div className="mt-5 space-y-3 rounded-2xl border border-[#f5efe6]/10 bg-[#151210]/90 p-5">
            <div className="flex items-center gap-2 text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              <span>Bước {current.code} / 03</span>
            </div>
            <h3 className="font-editorial text-xl font-medium text-[#fff9f2]">{current.title}</h3>
            <div className="rounded-xl border border-[#f5efe6]/10 bg-[#1e1a17] px-3.5 py-3 font-mono text-xs leading-6 text-[#f5beaa]">
              {current.snippet}
            </div>
          </div>

          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#d97757] to-[#e8a87c] transition-all duration-500"
              style={{ width: `${((activeStep + 1) / DEMO_STEPS.length) * 100}%` }}
            />
          </div>
        </div>
      </section>

      {/* Clean 3-Card Interactive Spotlight Bento Strip */}
      <section className="animate-fade-up-delay-2 grid gap-5 md:grid-cols-3">
        <div
          onMouseMove={handleSpotlight}
          className="spotlight-card bento-card rounded-[28px] p-6"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#d97757]/16 text-[#e58868] ring-1 ring-[#d97757]/30">
            <Layers className="h-5 w-5" />
          </span>
          <h2 className="font-editorial mt-5 text-2xl font-medium text-[#fff9f2]">
            {courseCount} khóa từ 0 đến Web App
          </h2>
          <p className="mt-2.5 text-sm leading-7 text-[#b5a89a]">
            Đi trọn mạch từ Web Profile đầu tiên, gắn tên miền & SEO, trang bán hàng tự nhận đơn đến Web App Firebase 0đ.
          </p>
        </div>

        <div
          onMouseMove={handleSpotlight}
          className="spotlight-card bento-card rounded-[28px] p-6"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-400/12 text-emerald-300 ring-1 ring-emerald-400/25">
            <Terminal className="h-5 w-5" />
          </span>
          <h2 className="font-editorial mt-5 text-2xl font-medium text-[#fff9f2]">
            Cầm tay chỉ việc dễ làm theo
          </h2>
          <p className="mt-2.5 text-sm leading-7 text-[#b5a89a]">
            Tách rõ từng bước nhỏ, phóng to ảnh hướng dẫn trực tiếp, nút Copy lệnh 1 chạm và tự động lưu tiến độ theo tài khoản.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openAi()}
          onMouseMove={handleSpotlight}
          className="spotlight-card bento-card rounded-[28px] p-6 text-left"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400/12 text-amber-300 ring-1 ring-amber-400/25">
            <Zap className="h-5 w-5" />
          </span>
          <h2 className="font-editorial mt-5 text-2xl font-medium text-[#fff9f2]">
            Trợ lý AI hỗ trợ 24/7
          </h2>
          <p className="mt-2.5 text-sm leading-7 text-[#b5a89a]">
            Gặp lỗi cài đặt hay phân vân chọn lộ trình? Bấm ngay vào thẻ này để hỏi Trợ lý AI tích hợp sẵn trên mọi trang.
          </p>
        </button>
      </section>

      {/* Student Projects Bento Showcase */}
      <section className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#d97757]">Thành quả thực tế</p>
            <h2 className="font-editorial mt-2 text-3xl font-medium text-[#fff9f2] sm:text-4xl">
              Sản phẩm nổi bật từ học viên
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#b5a89a]">
            Đều được tạo bởi người mới chưa từng học lập trình, hoàn thiện từng bước và vận hành với chi phí 0đ.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {STUDENT_PROJECTS.map((project) => (
            <article
              key={project.title}
              onMouseMove={handleSpotlight}
              className="spotlight-card bento-card flex flex-col justify-between rounded-[28px] p-6"
            >
              <div>
                {/* Mini Browser Frame Preview */}
                <div
                  className={`relative overflow-hidden rounded-2xl border border-[#f5efe6]/12 bg-gradient-to-br ${project.accent} p-4`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-[#d97757]" />
                      <span className="h-2 w-2 rounded-full bg-[#e8a87c]/70" />
                      <span className="h-2 w-2 rounded-full bg-[#9c8e80]/40" />
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#f5efe6]/12 bg-[#181512]/70 px-2.5 py-0.5 font-mono text-[11px] text-[#b5a89a]">
                      <Globe className="h-3 w-3 text-[#d97757]" />
                      {project.urlLabel}
                    </span>
                  </div>

                  <div className="mt-4 flex items-end justify-between gap-3">
                    <div>
                      <span className="inline-flex rounded-full border border-[#d97757]/30 bg-[#d97757]/12 px-2.5 py-0.5 text-[11px] font-medium text-[#f5beaa]">
                        {project.course}
                      </span>
                      <h3 className="font-editorial mt-2 text-xl font-medium text-[#fff9f2]">{project.title}</h3>
                    </div>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-7 text-[#b5a89a]">{project.result}</p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#f5efe6]/10 pt-4 text-xs">
                <span className="font-medium text-[#9c8e80]">{project.student}</span>
                <Link
                  href={`/courses/${project.courseSlug}`}
                  className="inline-flex items-center gap-1 font-semibold text-[#e89578] hover:underline"
                >
                  Học làm tương tự
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Clean Focused CTA Card */}
      <section
        onMouseMove={handleSpotlight}
        className="spotlight-card bento-card relative overflow-hidden rounded-[32px] p-8 sm:p-10"
      >
        <div className="grid-sheen" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#e58868]">
              {previewCount > 0 ? `${previewCount} bài đọc thử miễn phí` : "Sẵn sàng bắt đầu"}
            </p>
            <h2 className="font-editorial text-3xl font-medium text-[#fff9f2] sm:text-4xl">
              {previewCount > 0
                ? "Xem lộ trình đầy đủ & trải nghiệm bài học thử ngay."
                : "Xem lộ trình 4 chặng & kích hoạt khóa học của bạn ngay."}
            </h2>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/courses"
              className="btn-terracotta inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold"
            >
              Mở trang Khóa học
              <ArrowRight className="h-4 w-4" />
            </Link>
            {isLoggedIn && (
              <Link
                href="/profile"
                className="inline-flex items-center gap-2 rounded-2xl border border-[#f5efe6]/14 bg-[#f5efe6]/[0.05] px-5 py-3.5 text-sm font-medium text-[#e8dfd3] transition hover:border-[#d97757]/40"
              >
                Vào Hồ sơ của tôi
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
