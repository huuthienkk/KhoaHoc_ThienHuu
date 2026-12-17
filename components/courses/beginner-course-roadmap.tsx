"use client";

import Link from "next/link";
import { useMemo, useState, type MouseEvent } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  HelpCircle,
  Lock,
  Sparkles,
  Unlock
} from "lucide-react";

export type RoadmapCourseItem = {
  id: string;
  slug: string;
  title: string;
  description: string;
  level: string;
  lessonCount: number;
  previewCount: number;
  firstPreviewLessonId?: string;
  order: number;
  unlocked: boolean;
};

type BeginnerCourseRoadmapProps = {
  courses: RoadmapCourseItem[];
};

const GOAL_FILTERS = [
  { id: "all", label: "Xem cả lộ trình (4 chặng)" },
  { id: "beginner", label: "Chưa biết gì — Làm web đầu tiên" },
  { id: "sales", label: "Làm trang bán hàng ra đơn" },
  { id: "webapp", label: "Xây Web App có đăng nhập" }
] as const;

const COURSE_EXTRAS: Record<
  string,
  {
    badge: string;
    duration: string;
    outcomes: string[];
  }
> = {
  "course-antigravity-setup": {
    badge: "★ Nên bắt đầu ở đây",
    duration: "~2 – 3 giờ thực hành",
    outcomes: [
      "Tự cài đủ Node.js, Git, Antigravity không cần biết code",
      "Thiết kế giao diện bằng Stitch & xuất sang AI Studio",
      "Đẩy code lên GitHub và đưa website lên Internet 0đ bằng Vercel"
    ]
  },
  "course-upgrade-profile-pro": {
    badge: "Bước tiếp theo sau Khóa 1",
    duration: "~1.5 – 2 giờ thực hành",
    outcomes: [
      "Gắn tên miền riêng (tenban.com) kèm ổ khóa HTTPS miễn phí",
      "Thêm Form liên hệ nhận tin nhắn khách hàng thẳng về Gmail",
      "Tối ưu ảnh chia sẻ Zalo/Facebook đẹp mắt & đo lượt truy cập 0đ"
    ]
  },
  "course-landing-page-sales": {
    badge: "Phổ biến cho kinh doanh",
    duration: "~2 giờ thực hành",
    outcomes: [
      "Dựng Landing Page 7 phần chuẩn chuyển đổi cao trên điện thoại",
      "Gắn nút Zalo / Messenger nổi & tự chọn gói mua trong form",
      "Đơn hàng khách đặt tự động lưu vào Google Sheets 0đ"
    ]
  },
  "course-web-app-firebase-free": {
    badge: "Nâng cấp lên Web App",
    duration: "~3 giờ thực hành",
    outcomes: [
      "Tạo hệ thống Đăng nhập & Database Firestore 0đ (không tự ngủ)",
      "Lưu trữ dữ liệu riêng cho từng tài khoản qua Server Actions",
      "Khóa bảo mật Firestore Rules chuẩn trước khi mở cho người dùng thật"
    ]
  }
};

const BEGINNER_FAQS = [
  {
    q: "Mình chưa từng học lập trình có làm theo được không?",
    a: "Hoàn toàn được. Toàn bộ bài học được viết cho người mới bắt đầu, chia thành từng bước nhỏ kèm ảnh chụp màn hình và phân biệt rõ lệnh nào gõ vào CMD, đoạn nào dán cho AI."
  },
  {
    q: "Làm xong website có tốn tiền duy trì hàng tháng không?",
    a: "Không. Toàn bộ lộ trình từ Khóa 1 đến Khóa 4 đều dùng hạ tầng miễn phí trọn đời (Vercel Hobby + Firebase Spark + Google Sheets), chỉ tốn tiền nếu bạn tự mua thêm tên miền riêng."
  },
  {
    q: "Đang làm mà bị lỗi cài đặt thì hỏi ai?",
    a: "Bạn bấm nút Trợ lý AI màu cam ở góc dưới bên phải màn hình để hỏi ngay 24/7 — trợ lý sẽ chỉ đích danh cách sửa lỗi Node, Git, Vercel hoặc Firebase cho bạn."
  }
];

function handleSpotlight(event: MouseEvent<HTMLElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
}

export function BeginnerCourseRoadmap({ courses }: BeginnerCourseRoadmapProps) {
  const [goal, setGoal] = useState<(typeof GOAL_FILTERS)[number]["id"]>("all");

  const filtered = useMemo(() => {
    if (goal === "all") {
      return courses;
    }
    if (goal === "beginner") {
      return courses.filter(
        (c) => c.id === "course-antigravity-setup" || c.id === "course-upgrade-profile-pro"
      );
    }
    if (goal === "sales") {
      return courses.filter(
        (c) => c.id === "course-landing-page-sales" || c.title.toLowerCase().includes("bán hàng")
      );
    }
    return courses.filter(
      (c) => c.id === "course-web-app-firebase-free" || c.title.toLowerCase().includes("firebase")
    );
  }, [courses, goal]);

  function openAi(prompt: string) {
    window.dispatchEvent(new CustomEvent("open-ai-assistant", { detail: { prompt } }));
  }

  return (
    <div className="space-y-10">
      {/* Beginner Goal Selector Bar */}
      <section className="bento-card rounded-[28px] p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#d97757]/15 text-[#d97757]">
              <Compass className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#fff9f2]">Bạn muốn bắt đầu với mục tiêu nào?</p>
              <p className="text-xs text-[#9c8e80]">Chọn nhanh bên cạnh để lọc đúng khóa học phù hợp nhất</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {GOAL_FILTERS.map((item) => {
              const active = item.id === goal;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setGoal(item.id)}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                    active
                      ? "border-[#d97757]/55 bg-[#d97757]/18 text-[#ffd9ca]"
                      : "border-[#f5efe6]/12 bg-[#181512]/60 text-[#b5a89a] hover:border-[#d97757]/35 hover:text-[#fff9f2]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Step-by-Step Guided Roadmap */}
      <section className="relative space-y-6">
        {filtered.map((course, idx) => {
          const extra = COURSE_EXTRAS[course.id];
          const stepNumber = course.order || idx + 1;
          const isFirstRecommended = stepNumber === 1;
          const primaryHref = course.unlocked
            ? `/courses/${course.slug}`
            : course.firstPreviewLessonId
              ? `/courses/${course.slug}/${course.firstPreviewLessonId}`
              : `/courses/${course.slug}`;

          return (
            <article
              key={course.id}
              onMouseMove={handleSpotlight}
              className={`spotlight-card bento-card rounded-[30px] p-6 sm:p-8 ${
                isFirstRecommended ? "ring-1 ring-[#d97757]/35" : ""
              }`}
            >
              <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-center">
                {/* Left: Clear Beginner Explanation & Outcomes */}
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-[#d97757] px-3 py-1 text-xs font-semibold text-[#fff9f2]">
                      Chặng {stepNumber}
                    </span>
                    {extra?.badge && (
                      <span className="inline-flex items-center rounded-full border border-[#d97757]/30 bg-[#d97757]/12 px-3 py-1 text-xs font-medium text-[#f5beaa]">
                        {extra.badge}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#f5efe6]/12 bg-[#f5efe6]/[0.04] px-3 py-1 text-xs text-[#9c8e80]">
                      <Clock className="h-3 w-3 text-[#d97757]" />
                      {extra?.duration || "~2 giờ thực hành"}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-editorial text-2xl font-medium leading-snug text-[#fff9f2] sm:text-3xl">
                      {course.title}
                    </h2>
                    <p className="mt-2.5 text-sm leading-7 text-[#b5a89a]">{course.description}</p>
                  </div>

                  {extra?.outcomes && (
                    <div className="space-y-2 pt-1">
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9c8e80]">
                        Học xong chặng này bạn làm được:
                      </p>
                      <ul className="grid gap-2">
                        {extra.outcomes.map((outcome) => (
                          <li key={outcome} className="flex items-start gap-2.5 text-sm text-[#e8dfd3]">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                            <span>{outcome}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Right: Clear Action Box */}
                <div className="flex flex-col justify-between gap-4 rounded-[24px] border border-[#f5efe6]/12 bg-[#181512]/70 p-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 text-[#9c8e80]">
                        <BookOpen className="h-3.5 w-3.5 text-[#d97757]" />
                        {course.lessonCount} bài học chi tiết
                      </span>
                      {course.unlocked ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-500">
                          <Unlock className="h-3.5 w-3.5" />
                          Đã mở khóa
                        </span>
                      ) : course.previewCount > 0 ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-500">
                          <Sparkles className="h-3.5 w-3.5" />
                          {course.previewCount} bài đọc thử
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[#9c8e80]">
                          <Lock className="h-3.5 w-3.5" />
                          Khóa học viên
                        </span>
                      )}
                    </div>

                    <div className="rounded-xl border border-[#f5efe6]/10 bg-[#f5efe6]/[0.04] px-3.5 py-2.5 text-xs leading-5 text-[#b5a89a]">
                      {course.unlocked
                        ? "Tài khoản của bạn đã mở khóa học này và tự động lưu tiến độ từng thẻ."
                        : "Khóa học đã khóa. Nhập mã kích hoạt 1 lần do admin cung cấp để mở toàn bộ bài học."}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <Link
                      href={primaryHref}
                      className="btn-terracotta inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold"
                    >
                      {course.unlocked ? "Vào học ngay" : "Nhập mã để mở khóa"}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Beginner Mini FAQ + Ask AI */}
      <section className="bento-card rounded-[30px] p-6 sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#d97757]">
              <HelpCircle className="h-3.5 w-3.5" />
              Giải đáp cho người mới
            </p>
            <h2 className="font-editorial text-2xl font-medium text-[#fff9f2] sm:text-3xl">
              Câu hỏi thường gặp trước khi bắt đầu
            </h2>
          </div>
          <button
            type="button"
            onClick={() => openAi("Tôi chưa biết gì về lập trình, hãy tư vấn cho tôi nên học từ khóa nào?")}
            className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-[#d97757]/35 bg-[#d97757]/12 px-4 py-2 text-xs font-semibold text-[#f5beaa] transition hover:bg-[#d97757]/20"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Nhờ Trợ lý AI tư vấn riêng
          </button>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {BEGINNER_FAQS.map((item) => (
            <div key={item.q} className="rounded-[22px] border border-[#f5efe6]/10 bg-[#181512]/60 p-5">
              <h3 className="text-sm font-semibold leading-snug text-[#fff9f2]">{item.q}</h3>
              <p className="mt-2.5 text-xs leading-6 text-[#b5a89a]">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
