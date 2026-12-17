"use client";

import { useMemo, useState } from "react";
import { Search, ShieldAlert, ShieldCheck } from "lucide-react";

import { updateStudentAccessAction } from "@/app/actions/admin-lessons";
import { getEffectiveEnrolledCourseIds } from "@/lib/auth/access";
import type { Course } from "@/lib/data/courses";
import type { AppUser } from "@/lib/data/users";

type StudentAccessListProps = {
  users: AppUser[];
  courses: Course[];
};

export function StudentAccessList({ users, courses }: StudentAccessListProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return users;
    }
    return users.filter((u) => u.email.toLowerCase().includes(q) || u.id.toLowerCase().includes(q));
  }, [users, query]);

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Tìm học viên theo email..."
          className="w-full rounded-2xl border border-white/10 bg-slate-950/70 py-3 pl-11 pr-4 text-sm text-white outline-none transition focus:border-cyan-300/50"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-white/15 bg-white/[0.03] px-6 py-8 text-center text-sm text-slate-400">
          Không tìm thấy học viên phù hợp.
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((student) => {
            const effectiveCourses = getEffectiveEnrolledCourseIds(student);
            const isSuspended = student.status === "suspended";

            return (
              <form
                key={student.id}
                action={updateStudentAccessAction}
                className="grid gap-4 rounded-[26px] border border-white/10 bg-white/[0.04] p-5"
              >
                <input type="hidden" name="uid" value={student.id} />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-base font-semibold text-white">{student.email}</p>
                    <p className="mt-0.5 font-mono text-xs text-slate-400">UID: {student.id}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {isSuspended ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-rose-300/25 bg-rose-300/10 px-3 py-1 text-xs text-rose-100">
                        <ShieldAlert className="h-3.5 w-3.5" />
                        Đang bị khóa
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-xs text-emerald-100">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Đang hoạt động
                      </span>
                    )}
                    <select
                      name="status"
                      defaultValue={student.status ?? "active"}
                      className="rounded-xl border border-white/10 bg-slate-950/90 px-3 py-1.5 text-xs text-white outline-none"
                    >
                      <option value="active">Hoạt động</option>
                      <option value="suspended">Tạm khóa</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2 border-t border-white/10 pt-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Khóa học được cấp quyền</p>
                  {courses.length === 0 ? (
                    <p className="text-xs text-slate-400">Chưa có khóa học nào trong collection courses.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {courses.map((course) => (
                        <label
                          key={course.id}
                          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-slate-950/60 px-3.5 py-1.5 text-xs text-slate-200 transition hover:border-cyan-300/40"
                        >
                          <input
                            type="checkbox"
                            name="courseIds"
                            value={course.id}
                            defaultChecked={effectiveCourses.includes(course.id)}
                            className="h-3.5 w-3.5 accent-cyan-300"
                          />
                          <span>{course.title}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-slate-200"
                  >
                    Lưu phân quyền
                  </button>
                </div>
              </form>
            );
          })}
        </div>
      )}
    </div>
  );
}
