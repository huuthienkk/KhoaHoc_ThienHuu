import { notFound, redirect } from "next/navigation";

import { SessionWatcher } from "@/components/auth/session-watcher";
import { CourseSidebar } from "@/components/course/course-sidebar";
import { SiteHeader } from "@/components/layout/site-header";
import { Watermark } from "@/components/layout/watermark";
import { LessonContent } from "@/components/lesson/lesson-content";
import { canAccessCourse } from "@/lib/auth/access";
import { getOptionalUser } from "@/lib/auth/guards";
import { isAdminEmail } from "@/lib/auth/roles";
import { getCourseBySlug } from "@/lib/data/courses";
import { getLessonById, getLessonsByCourseId } from "@/lib/data/lessons";
import { getCourseProgress, type CourseProgressMap } from "@/lib/data/progress";

type CourseLessonPageProps = {
  params: Promise<{
    slug: string;
    lessonId: string;
  }>;
};

export default async function CourseLessonPage({ params }: CourseLessonPageProps) {
  const [{ slug, lessonId }, auth] = await Promise.all([params, getOptionalUser()]);
  const [course, lesson] = await Promise.all([getCourseBySlug(slug), getLessonById(lessonId)]);

  if (!course || !lesson || lesson.courseId !== course.id) {
    notFound();
  }

  const isAdmin = auth ? isAdminEmail(auth.user.email) : false;
  if (course.status !== "published" && !isAdmin) {
    notFound();
  }

  const hasCourseAccess = auth ? canAccessCourse(auth.user, course.id, { isAdmin }) : false;
  if (!hasCourseAccess && !lesson.isPreview) {
    if (!auth) {
      redirect(`/login?next=/courses/${course.slug}/${lesson.id}`);
    }
    redirect(`/courses/${course.slug}?locked=1`);
  }

  const [courseLessons, progressMap] = await Promise.all([
    getLessonsByCourseId(course.id),
    auth && hasCourseAccess ? getCourseProgress(auth.user.id, course.id) : Promise.resolve<CourseProgressMap>({})
  ]);

  const currentIndex = courseLessons.findIndex((item) => item.id === lesson.id);
  const nextLesson = currentIndex >= 0 ? courseLessons[currentIndex + 1] : undefined;
  const canOpenNext = nextLesson ? hasCourseAccess || nextLesson.isPreview : false;

  const hasMultipleLessons = courseLessons.length > 1;

  return (
    <div className="min-h-screen page-shell">
      {auth && (
        <>
          <SessionWatcher uid={auth.session.uid} sessionId={auth.session.sessionId} />
          <Watermark email={auth.user.email} />
        </>
      )}
      <SiteHeader user={auth?.user ?? null} isAdmin={isAdmin} />

      <main className={`mx-auto px-6 py-4 ${hasMultipleLessons ? "max-w-7xl" : "max-w-5xl"}`}>
        <div className={hasMultipleLessons ? "grid gap-5 lg:grid-cols-[0.25fr_0.75fr]" : ""}>
          {hasMultipleLessons && (
            <CourseSidebar
              course={course}
              lessons={courseLessons}
              currentLessonId={lesson.id}
              progressMap={progressMap}
              hasCourseAccess={hasCourseAccess}
              isAuthenticated={Boolean(auth)}
            />
          )}

          <article className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#d97757]">
                  {lesson.moduleTitle || course.title}
                </span>
                {lesson.isPreview && !hasCourseAccess && (
                  <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-0.5 text-[11px] text-emerald-500">
                    Đọc thử miễn phí
                  </span>
                )}
              </div>
              <h1 className="font-editorial text-lg font-medium text-[#fff9f2] sm:text-xl">
                {lesson.title}
              </h1>
            </div>

            <LessonContent
              courseId={course.id}
              lessonId={lesson.id}
              contentRevision={lesson.contentRevision}
              isAuthenticated={Boolean(auth)}
              initialCompletedSteps={progressMap[lesson.id]?.completedSteps ?? []}
              nextLessonHref={canOpenNext && nextLesson ? `/courses/${course.slug}/${nextLesson.id}` : undefined}
              nextLessonTitle={canOpenNext && nextLesson ? nextLesson.title : undefined}
              content={lesson.content}
            />
          </article>
        </div>
      </main>
    </div>
  );
}
