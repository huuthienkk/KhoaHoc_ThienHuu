import { createCourseAction } from "@/app/actions/admin-lessons";

export function CourseCreateForm() {
  return (
    <form action={createCourseAction} className="grid gap-4 rounded-[28px] border border-white/10 bg-white/[0.04] p-6">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-cyan-200/80">Khóa học mới</p>
        <h3 className="mt-1 text-xl font-semibold text-white">Tạo khóa học</h3>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="course-title" className="text-sm font-medium text-slate-200">
            Tên khóa học
          </label>
          <input
            id="course-title"
            name="title"
            type="text"
            required
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50"
            placeholder="Ví dụ: Tạo Web Bán Hàng với AI"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="course-slug" className="text-sm font-medium text-slate-200">
            Slug (đường dẫn, để trống tự tạo)
          </label>
          <input
            id="course-slug"
            name="slug"
            type="text"
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 font-mono text-sm text-white outline-none transition focus:border-cyan-300/50"
            placeholder="tao-web-ban-hang-ai"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="course-description" className="text-sm font-medium text-slate-200">
          Mô tả khóa học
        </label>
        <textarea
          id="course-description"
          name="description"
          required
          rows={3}
          className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50"
          placeholder="Học viên sẽ làm được gì sau khi hoàn thành khóa này?"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <label htmlFor="course-level" className="text-sm font-medium text-slate-200">
            Trình độ
          </label>
          <input
            id="course-level"
            name="level"
            type="text"
            defaultValue="Người mới bắt đầu"
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="course-order" className="text-sm font-medium text-slate-200">
            Thứ tự hiển thị
          </label>
          <input
            id="course-order"
            name="order"
            type="number"
            defaultValue={1}
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="course-status" className="text-sm font-medium text-slate-200">
            Trạng thái
          </label>
          <select
            id="course-status"
            name="status"
            defaultValue="published"
            className="w-full rounded-2xl border border-white/10 bg-slate-950/90 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50"
          >
            <option value="published">Published (Công khai)</option>
            <option value="draft">Draft (Bản nháp)</option>
          </select>
        </div>
      </div>

      <button
        type="submit"
        className="inline-flex w-fit items-center justify-center rounded-full bg-gradient-to-r from-cyan-300 to-emerald-300 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_12px_30px_rgba(34,211,238,0.22)] transition hover:scale-[1.01]"
      >
        Tạo khóa học
      </button>
    </form>
  );
}
