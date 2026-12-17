import { BookOpen, CheckCircle2, Sparkles } from "lucide-react";

import { SessionWatcher } from "@/components/auth/session-watcher";
import { BeginnerCourseRoadmap } from "@/components/courses/beginner-course-roadmap";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { canAccessCourse } from "@/lib/auth/access";
import { getOptionalUser } from "@/lib/auth/guards";
import { isAdminEmail } from "@/lib/auth/roles";
import { getCourses, type Course } from "@/lib/data/courses";
import { getLessons, type Lesson } from "@/lib/data/lessons";

async function loadCoursesData(): Promise<{ courses: Course[]; lessons: Lesson[] }> {
  try {
    const [courses, lessons] = await Promise.all([getCourses(), getLessons()]);
    return { courses, lessons };
  } catch {
    return { courses: [], lessons: [] };
  }
}

export default async function CoursesIndexPage() {
  const [auth, { courses, lessons }] = await Promise.all([getOptionalUser(), loadCoursesData()]);
  const isAdmin = auth ? isAdminEmail(auth.user.email) : false;

  const visibleCourses = courses.filter((course) => course.status === "published" || isAdmin);
  const roadmapItems = visibleCourses.map((course) => {
    const courseLessons = lessons
      .filter((l) => l.courseId === course.id)
      .sort((a, b) => a.order - b.order);
    const firstPreview = courseLessons.find((l) => l.isPreview);

    return {
      id: course.id,
      slug: course.slug,
      title: course.title,
      description: course.description,
      level: course.level || "Người mới bắt đầu",
      lessonCount: courseLessons.length,
      previewCount: courseLessons.filter((l) => l.isPreview).length,
      firstPreviewLessonId: firstPreview?.id,
      order: course.order || 1,
      unlocked: auth ? canAccessCourse(auth.user, course.id, { isAdmin }) : false
    };
  });

  return (
    <div className="page-shell min-h-screen">
      {auth && <SessionWatcher uid={auth.session.uid} sessionId={auth.session.sessionId} />}
      <SiteHeader user={auth?.user ?? null} isAdmin={isAdmin} />

      <main className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-8 pb-20">
        <section className="bento-card relative overflow-hidden rounded-[32px] p-7 sm:p-9">
          <div className="grid-sheen" />
          <div className="relative space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d97757]/30 bg-[#d97757]/12 px-3.5 py-1 text-xs font-medium text-[#f5beaa]">
              <BookOpen className="h-3.5 w-3.5" />
              Lộ trình dành riêng cho người mới
            </span>

            <div className="space-y-3">
              <h1 className="font-editorial text-3xl font-medium tracking-tight text-[#fff9f2] sm:text-5xl">
                Học từ con số 0 theo 4 chặng rõ ràng
              </h1>
              <p className="max-w-2xl text-sm leading-7 text-[#b5a89a] sm:text-base">
                Bạn không cần biết lập trình trước. Chỉ cần đi lần lượt từ Chặng 1 đến Chặng 4 — mỗi chặng đều cho ra một sản phẩm chạy thật trên Internet.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1 text-xs">
              {[
                "Không cần biết code trước",
                "Hướng dẫn từng thẻ siêu chi tiết",
                "Chi phí vận hành 0đ/tháng",
                "Mở khóa bằng mã 1 lần từ Admin"
              ].map((pill) => (
                <span
                  key={pill}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#f5efe6]/12 bg-[#f5efe6]/[0.05] px-3.5 py-1.5 text-[#e8dfd3]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  {pill}
                </span>
              ))}
              {auth && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d97757]/30 bg-[#d97757]/12 px-3.5 py-1.5 font-medium text-[#f5beaa]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Đã mở {roadmapItems.filter((c) => c.unlocked).length}/{roadmapItems.length} khóa
                </span>
              )}
            </div>
          </div>
        </section>

        <BeginnerCourseRoadmap courses={roadmapItems} />
      </main>

      <SiteFooter compact />
    </div>
  );
}
