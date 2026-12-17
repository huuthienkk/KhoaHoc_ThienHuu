import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Lock, Sparkles } from "lucide-react";

import { SessionWatcher } from "@/components/auth/session-watcher";
import { RedeemCodeBox } from "@/components/course/redeem-code-box";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { canAccessCourse } from "@/lib/auth/access";
import { getOptionalUser } from "@/lib/auth/guards";
import { isAdminEmail } from "@/lib/auth/roles";
import { getCourseBySlug } from "@/lib/data/courses";
import { getLessonsByCourseId } from "@/lib/data/lessons";
import { getCourseProgress } from "@/lib/data/progress";

type CoursePageProps = {
  params: Promise<{ slug: string }>;
};

export default async function CourseOverviewPage({ params }: CoursePageProps) {
  const [{ slug }, auth] = await Promise.all([params, getOptionalUser()]);
  const course = await getCourseBySlug(slug);

  if (!course) {
    notFound();
  }

  const isAdmin = auth ? isAdminEmail(auth.user.email) : false;
  if (course.status !== "published" && !isAdmin) {
    notFound();
  }

  const hasAccess = auth ? canAccessCourse(auth.user, course.id, { isAdmin }) : false;
  const lessons = await getLessonsByCourseId(course.id);

  // Single-lesson courses jump straight into the lesson when accessible
  if (lessons.length === 1 && (hasAccess || lessons[0].isPreview)) {
    redirect(`/courses/${course.slug}/${lessons[0].id}`);
  }

  const progressMap = auth && hasAccess ? await getCourseProgress(auth.user.id, course.id) : {};
  const completedCount = lessons.filter((lesson) => progressMap[lesson.id]?.completed).length;
  const percent = lessons.length === 0 ? 0 : Math.round((completedCount / lessons.length) * 100);
  const firstOpenLesson = lessons.find((lesson) => hasAccess || lesson.isPreview);

  const grouped = new Map<string, typeof lessons>();
  for (const lesson of lessons) {
    const groupName = lesson.moduleTitle || "Danh sách bài học";
    const list = grouped.get(groupName) ?? [];
    list.push(lesson);
    grouped.set(groupName, list);
  }

  return (
    <div className="min-h-screen page-shell">
      {auth && <SessionWatcher uid={auth.session.uid} sessionId={auth.session.sessionId} />}
      <SiteHeader user={auth?.user ?? null} isAdmin={isAdmin} />

      <main className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10">
        <Link
          href="/courses"
          className="inline-flex w-fit items-center gap-2 text-sm text-[#e89578] transition hover:text-[#f5beaa]"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại danh mục khóa học
        </Link>

        <section className="bento-card relative overflow-hidden rounded-[32px] px-8 py-8">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#d97757]/80 to-transparent" />
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {course.level && (
                  <span className="rounded-full border border-[#d97757]/30 bg-[#d97757]/12 px-3 py-1 text-xs text-[#f5beaa]">
                    {course.level}
                  </span>
                )}
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                  {lessons.length} bài học
                </span>
                {!hasAccess && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/25 bg-amber-300/10 px-3 py-1 text-xs text-amber-100">
                    <Lock className="h-3 w-3" />
                    {auth ? "Chưa mở khóa" : "Khóa học nội bộ"}
                  </span>
                )}
              </div>
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{course.title}</h1>
              <p className="max-w-3xl text-base leading-8 text-slate-300">{course.description}</p>
            </div>

            {firstOpenLesson ? (
              <Link
                href={`/courses/${course.slug}/${firstOpenLesson.id}`}
                className="btn-terracotta inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold"
              >
                {completedCount > 0 ? "Tiếp tục học" : hasAccess ? "Bắt đầu học" : "Đọc thử miễn phí"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : !auth ? (
              <Link
                href={`/login?next=/courses/${course.slug}`}
                className="btn-terracotta inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold"
              >
                Đăng nhập để học
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : null}
          </div>

          {hasAccess && lessons.length > 0 && (
            <div className="mt-6 space-y-2 border-t border-white/10 pt-5">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Tiến độ hoàn thành</span>
                <span>
                  {completedCount}/{lessons.length} bài ({percent}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-white/10">
                <div
                  className="h-2 rounded-full bg-gradient-to-r from-[#d97757] to-[#e8a87c]"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          )}
        </section>

        {!hasAccess && (
          auth ? (
            <RedeemCodeBox expectedCourseId={course.id} courseTitle={course.title} />
          ) : (
            <div className="bento-card flex flex-col gap-4 rounded-[26px] border-[#d97757]/30 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <h2 className="font-editorial text-xl font-medium text-[#fff9f2]">
                  Khóa học yêu cầu mã kích hoạt từ Admin
                </h2>
                <p className="text-xs leading-6 text-[#9c8e80]">
                  Vui lòng đăng nhập vào tài khoản học viên để nhập mã mở khóa (mỗi mã dùng duy nhất 1 lần cho 1 tài khoản).
                </p>
              </div>
              <Link
                href={`/login?next=/courses/${course.slug}`}
                className="btn-terracotta inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold"
              >
                Đăng nhập để nhập mã
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )
        )}

        <section className="space-y-6">
          {Array.from(grouped.entries()).map(([moduleName, moduleLessons]) => (
            <div key={moduleName} className="glass-card rounded-[30px] p-6">
              <h2 className="text-lg font-semibold text-white">{moduleName}</h2>
              <div className="mt-4 grid gap-3">
                {moduleLessons.map((lesson, idx) => {
                  const canOpen = hasAccess || lesson.isPreview;
                  const isDone = Boolean(progressMap[lesson.id]?.completed);

                  if (!canOpen) {
                    return (
                      <div
                        key={lesson.id}
                        className="flex items-center justify-between gap-4 rounded-2xl border border-white/5 bg-white/[0.02] px-5 py-4 opacity-70"
                      >
                        <div className="flex items-center gap-3">
                          <Lock className="h-4 w-4 shrink-0 text-slate-500" />
                          <div>
                            <p className="text-sm font-medium text-slate-300">{lesson.title}</p>
                            <p className="mt-1 line-clamp-1 text-xs text-slate-500">{lesson.description}</p>
                          </div>
                        </div>
                        <span className="shrink-0 text-xs text-slate-500">Đã khóa</span>
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={lesson.id}
                      href={`/courses/${course.slug}/${lesson.id}`}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 transition hover:border-cyan-300/30 hover:bg-white/[0.07]"
                    >
                      <div className="flex items-start gap-3">
                        {isDone ? (
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                        ) : (
                          <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-cyan-200" />
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs uppercase tracking-[0.18em] text-slate-400">Bài {idx + 1}</span>
                            {lesson.isPreview && !hasAccess && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-2 py-0.5 text-[11px] text-emerald-100">
                                <Sparkles className="h-3 w-3" />
                                Học thử miễn phí
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-base font-semibold text-white">{lesson.title}</p>
                          <p className="mt-1 line-clamp-2 text-sm text-slate-300">{lesson.description}</p>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-cyan-200" />
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      </main>

      <SiteFooter compact />
    </div>
  );
}
