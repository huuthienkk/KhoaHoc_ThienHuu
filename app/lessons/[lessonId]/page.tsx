import { notFound, redirect } from "next/navigation";

import { SessionWatcher } from "@/components/auth/session-watcher";
import { AppHeader } from "@/components/layout/app-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Watermark } from "@/components/layout/watermark";
import { LessonContent } from "@/components/lesson/lesson-content";
import { canAccessCourse } from "@/lib/auth/access";
import { requireUser } from "@/lib/auth/guards";
import { isAdminEmail } from "@/lib/auth/roles";
import { getCourseById } from "@/lib/data/courses";
import { getLessonById } from "@/lib/data/lessons";
import { getCourseProgress } from "@/lib/data/progress";

type LessonPageProps = {
  params: Promise<{
    lessonId: string;
  }>;
};

export default async function LessonPage({ params }: LessonPageProps) {
  const { session, user } = await requireUser();
  const { lessonId } = await params;
  const lesson = await getLessonById(lessonId);

  if (!lesson) {
    notFound();
  }

  const isAdmin = isAdminEmail(user.email);
  const course = await getCourseById(lesson.courseId);

  // Block draft or orphaned courses before checking enrollment so draft existence is never leaked
  if ((!course || course.status !== "published") && !isAdmin) {
    notFound();
  }

  if (!canAccessCourse(user, lesson.courseId, { isAdmin, isPreview: lesson.isPreview })) {
    redirect("/profile?locked=1");
  }

  // Redirect legacy /lessons/[id] URL to /courses/[slug]/[id]
  if (course) {
    redirect(`/courses/${course.slug}/${lesson.id}`);
  }

  const progressMap = await getCourseProgress(user.id, lesson.courseId);

  return (
    <div className="min-h-screen page-shell">
      <SessionWatcher uid={session.uid} sessionId={session.sessionId} />
      <AppHeader email={user.email} isAdmin={isAdminEmail(user.email)} />
      <Watermark email={user.email} />

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid gap-8 lg:grid-cols-[0.78fr_0.22fr]">
          <article className="glass-card relative overflow-hidden rounded-[36px] px-6 py-8 sm:px-10">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/80 to-transparent" />
            <div className="space-y-4 border-b border-white/10 pb-8">
              <p className="text-sm uppercase tracking-[0.24em] text-cyan-200/80">Chi tiết bài học</p>
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{lesson.title}</h1>
              <p className="max-w-3xl text-base leading-8 text-slate-300">{lesson.description}</p>
            </div>

            <div className="pt-8">
              <LessonContent
                courseId={lesson.courseId}
                lessonId={lesson.id}
                contentRevision={lesson.contentRevision}
                initialCompletedSteps={progressMap[lesson.id]?.completedSteps ?? []}
                content={lesson.content}
              />
            </div>
          </article>

          <aside className="space-y-5">
            <div className="glass-card rounded-[28px] p-5">
              <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Hướng dẫn đọc bài</p>
              <div className="mt-4 space-y-3">
                {[
                  "Đọc mô tả trước để nắm mục tiêu của bài.",
                  "Theo dõi từng heading để không bỏ sót bước.",
                  "Quan sát code block và thử lại trong môi trường của bạn."
                ].map((item) => (
                  <div key={item} className="rounded-[20px] border border-white/10 bg-white/[0.04] p-4 text-sm leading-7 text-slate-300">
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card rounded-[28px] p-5">
              <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Bảo vệ nội dung</p>
              <p className="mt-4 text-sm leading-7 text-slate-300">
                Watermark email luôn hiển thị trên màn hình để hạn chế chia sẻ bài học ra ngoài hệ thống.
              </p>
            </div>
          </aside>
        </div>
      </main>

      <SiteFooter compact />
    </div>
  );
}
