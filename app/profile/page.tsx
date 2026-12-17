import Link from "next/link";
import { ArrowRight, Award, BookOpen, ExternalLink, ShieldCheck, Sparkles } from "lucide-react";

import { SessionWatcher } from "@/components/auth/session-watcher";
import { RedeemCodeBox } from "@/components/course/redeem-code-box";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ProfileEditForm } from "@/components/profile/profile-edit-form";
import { canAccessCourse } from "@/lib/auth/access";
import { requireUser } from "@/lib/auth/guards";
import { isAdminEmail } from "@/lib/auth/roles";
import { getCourses, type Course } from "@/lib/data/courses";
import { getLessons, type Lesson } from "@/lib/data/lessons";
import { getAllUserProgress, type CourseProgressMap } from "@/lib/data/progress";

function computeCoursePercent(lessons: Lesson[], progressMap: CourseProgressMap) {
  if (lessons.length === 0) {
    return 0;
  }
  if (lessons.length === 1) {
    const entry = progressMap[lessons[0].id];
    if (entry && entry.totalSteps > 0) {
      return Math.round((entry.completedSteps.length / entry.totalSteps) * 100);
    }
  }
  const doneCount = lessons.filter((l) => progressMap[l.id]?.completed).length;
  return Math.round((doneCount / lessons.length) * 100);
}

export default async function ProfilePage() {
  const { session, user } = await requireUser();
  const isAdmin = isAdminEmail(user.email);

  const [allCourses, allLessons, userProgress] = await Promise.all([
    getCourses(),
    getLessons(),
    getAllUserProgress(user.id)
  ]);

  const visibleCourses = allCourses.filter((course) => course.status === "published" || isAdmin);
  const enrolledCourses: Course[] = visibleCourses.filter((course) => canAccessCourse(user, course.id, { isAdmin }));
  const lockedCount = visibleCourses.length - enrolledCourses.length;

  const lessonsByCourse = new Map<string, Lesson[]>();
  for (const lesson of allLessons) {
    const list = lessonsByCourse.get(lesson.courseId) ?? [];
    list.push(lesson);
    lessonsByCourse.set(lesson.courseId, list);
  }

  let completedLessonsTotal = 0;
  let percentSum = 0;

  const enrolledItems = enrolledCourses.map((course) => {
    const courseLessons = lessonsByCourse.get(course.id) ?? [];
    const progressMap = userProgress[course.id] ?? {};
    const percent = computeCoursePercent(courseLessons, progressMap);
    const doneCount = courseLessons.filter((l) => progressMap[l.id]?.completed).length;
    completedLessonsTotal += doneCount;
    percentSum += percent;

    return {
      course,
      lessonCount: courseLessons.length,
      doneCount,
      percent
    };
  });

  const avgPercent = enrolledItems.length === 0 ? 0 : Math.round(percentSum / enrolledItems.length);
  const initials = (user.displayName || user.email).trim().charAt(0).toUpperCase();

  return (
    <div className="page-shell min-h-screen">
      <SessionWatcher uid={session.uid} sessionId={session.sessionId} />
      <SiteHeader user={user} isAdmin={isAdmin} />

      <main className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-8 pb-20">
        {/* Top Profile Identity & Metrics Bento */}
        <section className="grid gap-5 lg:grid-cols-12">
          <div className="bento-card flex flex-col justify-between rounded-[30px] p-7 lg:col-span-7">
            <div className="flex flex-wrap items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#d97757] to-[#b55535] text-2xl font-bold text-[#fff9f2] shadow-[0_12px_28px_rgba(217,119,87,0.3)]">
                {initials}
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-editorial text-3xl font-medium text-[#fff9f2]">
                    {user.displayName || "Học viên thienhuu Academy"}
                  </h1>
                  <span className="rounded-full border border-[#d97757]/35 bg-[#d97757]/15 px-3 py-0.5 text-xs font-medium text-[#f5beaa]">
                    {isAdmin ? "Quản trị viên" : "Học viên"}
                  </span>
                </div>
                <p className="text-sm text-[#9c8e80]">{user.email}</p>
                {user.headline && <p className="text-sm text-[#e8dfd3]">{user.headline}</p>}
              </div>
            </div>

            {(user.bio || user.portfolioUrl) && (
              <div className="mt-5 space-y-2 border-t border-[#f5efe6]/10 pt-4 text-sm text-[#b5a89a]">
                {user.bio && <p className="leading-7">{user.bio}</p>}
                {user.portfolioUrl && (
                  <a
                    href={user.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#e89578] hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    {user.portfolioUrl}
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
            <div className="bento-card flex items-center justify-between rounded-[24px] p-5">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#9c8e80]">Khóa học đang học</p>
                <p className="mt-1 text-2xl font-semibold text-[#fff9f2]">{enrolledItems.length}</p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#d97757]/15 text-[#e58868]">
                <BookOpen className="h-5 w-5" />
              </span>
            </div>

            <div className="bento-card flex items-center justify-between rounded-[24px] p-5">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#9c8e80]">Tiến độ trung bình</p>
                <p className="mt-1 text-2xl font-semibold text-[#fff9f2]">
                  {avgPercent}% <span className="text-xs font-normal text-[#9c8e80]">({completedLessonsTotal} bài xong)</span>
                </p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-400/12 text-emerald-300">
                <Award className="h-5 w-5" />
              </span>
            </div>

            <div className="bento-card flex items-center justify-between rounded-[24px] p-5">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#9c8e80]">Bảo mật tài khoản</p>
                <p className="mt-1 text-sm font-medium text-emerald-200">1 phiên hoạt động độc lập</p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-400/12 text-amber-300">
                <ShieldCheck className="h-5 w-5" />
              </span>
            </div>
          </div>
        </section>

        {/* Bottom 12-col Grid: Enrolled Courses + Edit Profile Form */}
        <section className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <RedeemCodeBox compact />

            <div className="flex items-end justify-between gap-4 pt-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#d97757]">Khu học tập</p>
                <h2 className="font-editorial mt-1 text-2xl font-medium text-[#fff9f2] sm:text-3xl">
                  Các khóa học bạn đang học
                </h2>
              </div>
              <Link
                href="/courses"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#e89578] hover:underline"
              >
                Khám phá thêm {lockedCount > 0 ? `(${lockedCount} khóa)` : ""}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {enrolledItems.length === 0 ? (
              <div className="bento-card rounded-[28px] p-8 text-center">
                <Sparkles className="mx-auto h-7 w-7 text-[#d97757]" />
                <p className="mt-3 text-sm text-[#b5a89a]">
                  Tài khoản của bạn chưa mở khóa khóa học nào. Hãy nhập mã kích hoạt từ admin ở khung phía trên để bắt đầu học ngay.
                </p>
                <Link
                  href="/courses"
                  className="btn-terracotta mt-5 inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold"
                >
                  Xem thư viện khóa học
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
              <div className="grid gap-4">
                {enrolledItems.map(({ course, lessonCount, doneCount, percent }) => (
                  <article key={course.id} className="bento-card rounded-[26px] p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-2">
                        <span className="inline-flex rounded-full border border-[#d97757]/30 bg-[#d97757]/12 px-3 py-0.5 text-xs text-[#f5beaa]">
                          {course.level || "Khóa học thực hành"}
                        </span>
                        <h3 className="font-editorial text-xl font-medium text-[#fff9f2]">{course.title}</h3>
                        <p className="line-clamp-2 text-sm text-[#b5a89a]">{course.description}</p>
                      </div>

                      <Link
                        href={`/courses/${course.slug}`}
                        className="btn-terracotta inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold"
                      >
                        {percent > 0 ? "Tiếp tục học" : "Bắt đầu học"}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>

                    <div className="mt-5 space-y-1.5 border-t border-[#f5efe6]/10 pt-4">
                      <div className="flex items-center justify-between text-xs text-[#9c8e80]">
                        <span>
                          {doneCount}/{lessonCount} bài hoàn thành
                        </span>
                        <span className="font-semibold text-[#f5beaa]">{percent}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/10">
                        <div
                          className="h-1.5 rounded-full bg-gradient-to-r from-[#d97757] to-[#e8a87c]"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="bento-card rounded-[28px] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#d97757]">Thông tin cá nhân</p>
              <h2 className="font-editorial mt-1 text-2xl font-medium text-[#fff9f2]">Cập nhật hồ sơ</h2>
              <p className="mt-1.5 text-xs leading-6 text-[#9c8e80]">
                Thông tin này được lưu trực tiếp theo tài khoản học viên của bạn trên hệ thống.
              </p>

              <div className="mt-5">
                <ProfileEditForm
                  initialDisplayName={user.displayName ?? ""}
                  initialHeadline={user.headline ?? ""}
                  initialBio={user.bio ?? ""}
                  initialPortfolioUrl={user.portfolioUrl ?? ""}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter compact />
    </div>
  );
}
