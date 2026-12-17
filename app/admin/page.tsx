import Link from "next/link";
import { BookOpen, Eye, EyeOff, FilePlus2, KeyRound, LayoutDashboard, Users } from "lucide-react";

import { toggleCourseStatusAction } from "@/app/actions/admin-lessons";
import { CodeManager } from "@/components/admin/code-manager";
import { CourseCreateForm } from "@/components/admin/course-create-form";
import { LessonCreateForm } from "@/components/admin/lesson-create-form";
import { LessonManageCard } from "@/components/admin/lesson-manage-card";
import { StudentAccessList } from "@/components/admin/student-access-list";
import { StudentCreateForm } from "@/components/admin/student-create-form";
import { SessionWatcher } from "@/components/auth/session-watcher";
import { SiteHeader } from "@/components/layout/site-header";
import { requireAdmin } from "@/lib/auth/guards";
import { listActivationCodes } from "@/lib/data/activation-codes";
import { getCourses } from "@/lib/data/courses";
import { getLessons } from "@/lib/data/lessons";
import { getAllUsers } from "@/lib/data/users";

type AdminPageProps = {
  searchParams: Promise<{ tab?: string }>;
};

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const { session, user } = await requireAdmin();
  const { tab } = await searchParams;
  const activeTab =
    tab === "lessons" || tab === "students" || tab === "codes" ? tab : "courses";

  const [courses, lessons, users, codes] = await Promise.all([
    getCourses(),
    getLessons(),
    getAllUsers(),
    listActivationCodes()
  ]);

  const availableCodesCount = codes.filter((c) => c.status === "available").length;

  const tabs = [
    { id: "courses", label: `Khóa học (${courses.length})`, icon: BookOpen },
    { id: "codes", label: `Mã kích hoạt (${availableCodesCount}/${codes.length})`, icon: KeyRound },
    { id: "lessons", label: `Bài học (${lessons.length})`, icon: FilePlus2 },
    { id: "students", label: `Học viên (${users.length})`, icon: Users }
  ] as const;

  return (
    <div className="min-h-screen page-shell">
      <SessionWatcher uid={session.uid} sessionId={session.sessionId} />
      <SiteHeader user={user} isAdmin />

      <main className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-10">
        <section className="glass-card relative overflow-hidden rounded-[36px] px-8 py-8">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/80 to-transparent" />
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-4">
              <span className="inline-flex rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-1 text-sm text-cyan-50">
                Admin Control
              </span>
              <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Quản lý nhiều khóa học, bài học và phân quyền học viên.
              </h1>
              <p className="max-w-2xl text-sm leading-7 text-slate-300">
                Tạo khóa học mới, gán bài học vào khóa, và cấp/thu hồi quyền truy cập từng khóa cho mỗi học viên ngay trong ứng dụng.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {tabs.map((item) => {
                const isCurrent = item.id === activeTab;
                return (
                  <Link
                    key={item.id}
                    href={`/admin?tab=${item.id}`}
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition ${
                      isCurrent
                        ? "border-cyan-300/40 bg-cyan-300/15 text-white"
                        : "border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]"
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {activeTab === "courses" && (
          <section className="grid gap-8 xl:grid-cols-[0.9fr_1.1fr]">
            <CourseCreateForm />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Danh sách khóa học</p>
                  <h2 className="mt-1 text-2xl font-semibold text-white">Các khóa học hiện có</h2>
                </div>
              </div>

              {courses.length === 0 ? (
                <div className="rounded-[28px] border border-dashed border-white/15 bg-white/[0.04] px-6 py-10 text-center text-sm text-slate-300">
                  Chưa có khóa học nào trong collection <code className="text-cyan-200">courses</code>. Bạn có thể tạo ở form bên trái hoặc chạy <code className="text-cyan-200">npm run migrate:v2</code>.
                </div>
              ) : (
                <div className="grid gap-4">
                  {courses.map((course) => {
                    const count = lessons.filter((l) => l.courseId === course.id).length;
                    const isPublished = course.status === "published";

                    return (
                      <div
                        key={course.id}
                        className="flex flex-col justify-between gap-4 rounded-[26px] border border-white/10 bg-white/[0.04] p-5 sm:flex-row sm:items-center"
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-xs ${
                                isPublished
                                  ? "border-emerald-300/25 bg-emerald-300/10 text-emerald-100"
                                  : "border-amber-300/25 bg-amber-300/10 text-amber-100"
                              }`}
                            >
                              {isPublished ? "Published" : "Draft"}
                            </span>
                            <span className="font-mono text-xs text-slate-400">/{course.slug}</span>
                            <span className="text-xs text-slate-400">• {count} bài học</span>
                          </div>
                          <h3 className="text-lg font-semibold text-white">{course.title}</h3>
                          <p className="line-clamp-2 text-sm text-slate-300">{course.description}</p>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2">
                          <Link
                            href={`/courses/${course.slug}`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-slate-200 transition hover:bg-white/10"
                          >
                            <LayoutDashboard className="h-3.5 w-3.5" />
                            Xem
                          </Link>
                          <form action={toggleCourseStatusAction}>
                            <input type="hidden" name="courseId" value={course.id} />
                            <input type="hidden" name="nextStatus" value={isPublished ? "draft" : "published"} />
                            <button
                              type="submit"
                              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-slate-200 transition hover:bg-white/10"
                            >
                              {isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                              {isPublished ? "Chuyển Draft" : "Publish"}
                            </button>
                          </form>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {activeTab === "codes" && <CodeManager courses={courses} codes={codes} />}

        {activeTab === "lessons" && (
          <section className="grid gap-8 xl:grid-cols-[0.85fr_1.15fr]">
            <div className="space-y-4">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Tạo mới</p>
                <h2 className="mt-1 text-2xl font-semibold text-white">Thêm bài học vào khóa</h2>
              </div>
              <LessonCreateForm courses={courses} />
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Danh sách bài học</p>
                <h2 className="mt-1 text-2xl font-semibold text-white">Chỉnh sửa nội dung</h2>
              </div>
              <div className="grid gap-5">
                {lessons.map((lesson) => (
                  <LessonManageCard key={lesson.id} lesson={lesson} courses={courses} />
                ))}
              </div>
            </div>
          </section>
        )}

        {activeTab === "students" && (
          <section className="grid gap-8 xl:grid-cols-[0.75fr_1.25fr]">
            <div className="space-y-4">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Cấp tài khoản</p>
                <h2 className="mt-1 text-2xl font-semibold text-white">Tạo học viên mới</h2>
              </div>
              <StudentCreateForm />
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Phân quyền</p>
                <h2 className="mt-1 text-2xl font-semibold text-white">Danh sách học viên & khóa học</h2>
              </div>
              <StudentAccessList users={users} courses={courses} />
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
