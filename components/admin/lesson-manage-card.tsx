import { deleteLessonAction, updateLessonAction } from "@/app/actions/admin-lessons";
import type { Course } from "@/lib/data/courses";
import type { Lesson } from "@/lib/data/lessons";

type LessonManageCardProps = {
  lesson: Lesson;
  courses: Course[];
};

export function LessonManageCard({ lesson, courses }: LessonManageCardProps) {
  return (
    <div className="grid gap-4 rounded-[28px] border border-white/10 bg-white/[0.04] p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.22em] text-cyan-100/70">Lesson ID</p>
          <p className="mt-2 break-all font-mono text-xs text-slate-400">{lesson.id}</p>
        </div>
      </div>

      <form action={updateLessonAction} className="grid gap-4">
        <input type="hidden" name="lessonId" value={lesson.id} />

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-200">Khóa học</label>
            <select
              name="courseId"
              defaultValue={lesson.courseId}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/90 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50"
            >
              {courses.length === 0 ? (
                <option value={lesson.courseId}>{lesson.courseId}</option>
              ) : (
                courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-200">Chương (tùy chọn)</label>
            <input
              name="moduleTitle"
              defaultValue={lesson.moduleTitle ?? ""}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-200">Thứ tự</label>
            <input
              name="order"
              type="number"
              defaultValue={lesson.order}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50"
            />
          </div>
        </div>

        <label className="inline-flex w-fit cursor-pointer items-center gap-2 text-sm text-slate-200">
          <input type="checkbox" name="isPreview" defaultChecked={lesson.isPreview} className="h-4 w-4 accent-cyan-300" />
          Bài học thử miễn phí (isPreview)
        </label>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-200">Tiêu đề</label>
          <input
            name="title"
            defaultValue={lesson.title}
            required
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-200">Mô tả</label>
          <textarea
            name="description"
            defaultValue={lesson.description}
            required
            rows={3}
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-200">Nội dung</label>
          <textarea
            name="content"
            defaultValue={lesson.content}
            required
            rows={12}
            className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-4 font-mono text-sm leading-7 text-cyan-50 outline-none transition focus:border-cyan-300/50"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950"
          >
            Lưu thay đổi
          </button>
        </div>
      </form>

      <form action={deleteLessonAction}>
        <input type="hidden" name="lessonId" value={lesson.id} />
        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-full border border-rose-300/20 bg-rose-300/10 px-5 py-3 text-sm font-semibold text-rose-100"
        >
          Xóa lesson
        </button>
      </form>
    </div>
  );
}
