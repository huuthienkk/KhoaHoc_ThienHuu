import { createLessonAction } from "@/app/actions/admin-lessons";
import { DEFAULT_LEGACY_COURSE_ID } from "@/lib/auth/access";
import type { Course } from "@/lib/data/courses";

type LessonCreateFormProps = {
  courses: Course[];
};

export function LessonCreateForm({ courses }: LessonCreateFormProps) {
  return (
    <form action={createLessonAction} className="grid gap-4 rounded-[28px] border border-white/10 bg-white/[0.04] p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="courseId" className="text-sm font-medium text-slate-200">
            Thuộc khóa học
          </label>
          <select
            id="courseId"
            name="courseId"
            defaultValue={courses[0]?.id ?? DEFAULT_LEGACY_COURSE_ID}
            className="w-full rounded-2xl border border-white/10 bg-slate-950/90 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50"
          >
            {courses.length === 0 ? (
              <option value={DEFAULT_LEGACY_COURSE_ID}>{DEFAULT_LEGACY_COURSE_ID}</option>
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
          <label htmlFor="moduleTitle" className="text-sm font-medium text-slate-200">
            Tên chương (tùy chọn)
          </label>
          <input
            id="moduleTitle"
            name="moduleTitle"
            type="text"
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50"
            placeholder="Ví dụ: Chương 1: Cài đặt"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
        <div className="space-y-2">
          <label htmlFor="title" className="text-sm font-medium text-slate-200">
            Tiêu đề bài học
          </label>
          <input
            id="title"
            name="title"
            type="text"
            required
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50"
            placeholder="Ví dụ: Tư duy API design cho startup"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="order" className="text-sm font-medium text-slate-200">
            Thứ tự bài
          </label>
          <input
            id="order"
            name="order"
            type="number"
            defaultValue={1}
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50"
          />
        </div>
      </div>

      <label className="inline-flex w-fit cursor-pointer items-center gap-2 text-sm text-slate-200">
        <input type="checkbox" name="isPreview" className="h-4 w-4 accent-cyan-300" />
        Cho phép học thử miễn phí (isPreview)
      </label>

      <div className="space-y-2">
        <label htmlFor="description" className="text-sm font-medium text-slate-200">
          Mô tả ngắn
        </label>
        <textarea
          id="description"
          name="description"
          required
          rows={3}
          className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50"
          placeholder="Tóm tắt nội dung và giá trị của bài học"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="content" className="text-sm font-medium text-slate-200">
          Nội dung
        </label>
        <textarea
          id="content"
          name="content"
          required
          rows={14}
          className="w-full rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-4 font-mono text-sm leading-7 text-cyan-50 outline-none transition focus:border-cyan-300/50"
          placeholder={"## Mục tiêu\nMô tả bài học...\n\n```ts\nconsole.log('hello');\n```"}
        />
      </div>

      <button
        type="submit"
        className="inline-flex w-fit items-center justify-center rounded-full bg-gradient-to-r from-cyan-300 to-emerald-300 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_12px_30px_rgba(34,211,238,0.22)] transition hover:scale-[1.01]"
      >
        Tạo lesson mới
      </button>
    </form>
  );
}
