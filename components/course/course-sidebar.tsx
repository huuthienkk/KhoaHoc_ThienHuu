import Link from "next/link";
import { ArrowLeft, CheckCircle2, Circle, Lock, PlayCircle } from "lucide-react";

import type { Course } from "@/lib/data/courses";
import type { Lesson } from "@/lib/data/lessons";
import type { CourseProgressMap } from "@/lib/data/progress";

type CourseSidebarProps = {
  course: Course;
  lessons: Lesson[];
  currentLessonId: string;
  progressMap: CourseProgressMap;
  hasCourseAccess: boolean;
  isAuthenticated?: boolean;
};

export function CourseSidebar({
  course,
  lessons,
  currentLessonId,
  progressMap,
  hasCourseAccess,
  isAuthenticated = true
}: CourseSidebarProps) {
  const grouped = new Map<string, Lesson[]>();
  for (const lesson of lessons) {
    const groupName = lesson.moduleTitle || "Nội dung khóa học";
    const list = grouped.get(groupName) ?? [];
    list.push(lesson);
    grouped.set(groupName, list);
  }

  const completedCount = lessons.filter((lesson) => progressMap[lesson.id]?.completed).length;
  const percent = lessons.length === 0 ? 0 : Math.round((completedCount / lessons.length) * 100);

  return (
    <aside className="space-y-5">
      <div className="glass-card rounded-[28px] p-5">
        <Link
          href={isAuthenticated ? "/profile" : `/courses/${course.slug}`}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#e89578] transition hover:text-[#f5beaa]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {isAuthenticated ? "Quay lại Hồ sơ" : "Quay lại đề cương khóa học"}
        </Link>

        <h2 className="mt-3 text-lg font-semibold leading-snug text-white">{course.title}</h2>

        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Tiến độ khóa học</span>
            <span>
              {completedCount}/{lessons.length} bài ({percent}%)
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-white/10">
            <div
              className="h-1.5 rounded-full bg-gradient-to-r from-[#d97757] to-[#e8a87c]"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        <nav className="mt-5 space-y-4">
          {Array.from(grouped.entries()).map(([moduleName, moduleLessons]) => (
            <div key={moduleName} className="space-y-2">
              {grouped.size > 1 && (
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">{moduleName}</p>
              )}
              <ul className="space-y-1.5">
                {moduleLessons.map((item) => {
                  const isCurrent = item.id === currentLessonId;
                  const isDone = Boolean(progressMap[item.id]?.completed);
                  const canOpen = hasCourseAccess || item.isPreview;

                  if (!canOpen) {
                    return (
                      <li
                        key={item.id}
                        className="flex items-center gap-2.5 rounded-2xl border border-white/5 bg-white/[0.02] px-3 py-2.5 text-sm text-slate-500"
                      >
                        <Lock className="h-4 w-4 shrink-0" />
                        <span className="line-clamp-2">{item.title}</span>
                      </li>
                    );
                  }

                  return (
                    <li key={item.id}>
                      <Link
                        href={`/courses/${course.slug}/${item.id}`}
                        className={`flex items-start gap-2.5 rounded-2xl border px-3 py-2.5 text-sm transition ${
                          isCurrent
                            ? "border-[#d97757]/45 bg-[#d97757]/14 text-[#fff9f2]"
                            : isDone
                              ? "border-emerald-300/15 bg-emerald-300/5 text-[#e8dfd3] hover:bg-[#f5efe6]/[0.06]"
                              : "border-[#f5efe6]/8 bg-[#f5efe6]/[0.03] text-[#c7bbb0] hover:bg-[#f5efe6]/[0.06]"
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                        ) : isCurrent ? (
                          <PlayCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#e58868]" />
                        ) : (
                          <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#7c7064]" />
                        )}
                        <span className="line-clamp-2 leading-snug">{item.title}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </aside>
  );
}
