"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, BookOpen, Search, Sparkles } from "lucide-react";

type CatalogCourseItem = {
  id: string;
  slug: string;
  title: string;
  description: string;
  level: string;
  lessonCount: number;
  previewCount: number;
  order: number;
  unlocked?: boolean;
};

type BentoCourseCatalogProps = {
  courses: CatalogCourseItem[];
};

const FILTERS = ["Tất cả", "Người mới", "Kinh doanh", "Web App"] as const;

export function BentoCourseCatalog({ courses }: BentoCourseCatalogProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("Tất cả");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesQuery =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.description.toLowerCase().includes(q) ||
        course.level.toLowerCase().includes(q);

      if (!matchesQuery) {
        return false;
      }

      if (filter === "Tất cả") {
        return true;
      }
      if (filter === "Người mới") {
        return course.level.toLowerCase().includes("mới") || course.level.toLowerCase().includes("cơ bản");
      }
      if (filter === "Kinh doanh") {
        return course.level.toLowerCase().includes("kinh doanh") || course.title.toLowerCase().includes("bán hàng");
      }
      return course.level.toLowerCase().includes("web app") || course.title.toLowerCase().includes("firebase");
    });
  }, [courses, query, filter]);

  return (
    <section id="courses" className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#d97757]">Thư viện khóa học</p>
          <h2 className="font-editorial mt-2 text-3xl font-medium tracking-tight text-[#fff9f2] sm:text-4xl">
            Lộ trình thực hành từng bước
          </h2>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9c8e80]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm khóa học..."
              className="w-full rounded-xl border border-[#f5efe6]/10 bg-[#211d1a] py-2 pl-10 pr-4 text-sm text-[#fff9f2] outline-none placeholder:text-[#86796c] focus:border-[#d97757]/50 sm:w-56"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((item) => {
              const active = item === filter;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? "border-[#d97757]/50 bg-[#d97757]/18 text-[#ffd9ca]"
                      : "border-[#f5efe6]/10 bg-[#211d1a] text-[#b5a89a] hover:border-[#f5efe6]/20 hover:text-[#fff9f2]"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bento-card rounded-[28px] px-6 py-12 text-center text-sm text-[#b5a89a]">
          Không tìm thấy khóa học phù hợp với từ khóa hiện tại.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-12">
          {filtered.map((course, index) => {
            const isFeatured = index === 0 && filtered.length >= 3;
            return (
              <article
                key={course.id}
                className={`bento-card flex flex-col justify-between rounded-[28px] p-6 ${
                  isFeatured ? "lg:col-span-7" : filtered.length >= 3 && index === 1 ? "lg:col-span-5" : "lg:col-span-6"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-[#d97757]/30 bg-[#d97757]/12 px-3 py-1 text-xs font-medium text-[#f5beaa]">
                        {course.level}
                      </span>
                      {course.unlocked ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-400/12 px-2.5 py-1 text-xs text-emerald-200">
                          Đã mở khóa
                        </span>
                      ) : course.previewCount > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-xs text-emerald-200">
                          <Sparkles className="h-3 w-3" />
                          {course.previewCount} bài đọc thử
                        </span>
                      ) : null}
                    </div>
                    <span className="font-mono text-xs text-[#8a7d70]">0{course.order}</span>
                  </div>

                  <h3 className="font-editorial text-2xl font-medium leading-snug text-[#fff9f2]">{course.title}</h3>
                  <p className="text-sm leading-7 text-[#b5a89a]">{course.description}</p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#f5efe6]/10 pt-4">
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#9c8e80]">
                    <BookOpen className="h-3.5 w-3.5 text-[#d97757]" />
                    {course.lessonCount} bài học từng bước
                  </span>
                  <Link
                    href={`/courses/${course.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#d97757]/30 bg-[#d97757]/12 px-3.5 py-2 text-xs font-semibold text-[#ffd9ca] transition hover:bg-[#d97757] hover:text-[#fff9f2]"
                  >
                    {course.previewCount > 0 ? "Xem & đọc thử" : "Mở khóa học"}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
