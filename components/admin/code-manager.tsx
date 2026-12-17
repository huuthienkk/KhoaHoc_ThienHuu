"use client";

import { useActionState, useMemo, useState } from "react";
import { Ban, Check, Copy, KeyRound, Search } from "lucide-react";

import {
  generateActivationCodesAction,
  revokeActivationCodeAction,
  type GenerateCodesState
} from "@/app/actions/activation-codes";
import type { ActivationCode } from "@/lib/data/activation-codes";
import type { Course } from "@/lib/data/courses";

type CodeManagerProps = {
  courses: Course[];
  codes: ActivationCode[];
};

const initialState: GenerateCodesState = {};

export function CodeManager({ courses, codes }: CodeManagerProps) {
  const [state, formAction, isPending] = useActionState(generateActivationCodesAction, initialState);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "available" | "used" | "revoked">("all");

  const courseNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of courses) {
      map.set(c.id, c.title);
    }
    return map;
  }, [courses]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return codes.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) {
        return false;
      }
      if (!q) {
        return true;
      }
      const courseName = (courseNameById.get(item.courseId) ?? item.courseId).toLowerCase();
      return (
        item.code.toLowerCase().includes(q) ||
        courseName.includes(q) ||
        (item.usedByEmail ?? "").toLowerCase().includes(q) ||
        (item.note ?? "").toLowerCase().includes(q)
      );
    });
  }, [codes, query, statusFilter, courseNameById]);

  async function copyText(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1600);
    } catch {
      // Ignore clipboard failure
    }
  }

  return (
    <section className="grid gap-8 xl:grid-cols-[0.8fr_1.2fr]">
      {/* Left: Generate Codes Form */}
      <div className="space-y-5">
        <form action={formAction} className="bento-card grid gap-4 rounded-[28px] p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#d97757]">Cấp mã mới</p>
            <h2 className="font-editorial mt-1 text-2xl font-medium text-[#fff9f2]">Tạo mã kích hoạt khóa học</h2>
            <p className="mt-1 text-xs leading-6 text-[#9c8e80]">
              Mỗi mã chỉ gắn với 1 khóa học duy nhất và tự hủy ngay sau khi 1 học viên kích hoạt thành công.
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="code-courseId" className="text-xs font-medium uppercase tracking-[0.14em] text-[#9c8e80]">
              Chọn khóa học
            </label>
            <select
              id="code-courseId"
              name="courseId"
              defaultValue={courses[0]?.id ?? ""}
              required
              className="w-full rounded-2xl border border-[#f5efe6]/12 bg-[#171411] px-4 py-3 text-sm text-[#fff9f2] outline-none focus:border-[#d97757]/55"
            >
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="code-count" className="text-xs font-medium uppercase tracking-[0.14em] text-[#9c8e80]">
                Số lượng mã (1–50)
              </label>
              <input
                id="code-count"
                name="count"
                type="number"
                min={1}
                max={50}
                defaultValue={1}
                required
                className="w-full rounded-2xl border border-[#f5efe6]/12 bg-[#171411] px-4 py-3 text-sm text-[#fff9f2] outline-none focus:border-[#d97757]/55"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="code-note" className="text-xs font-medium uppercase tracking-[0.14em] text-[#9c8e80]">
                Ghi chú (tùy chọn)
              </label>
              <input
                id="code-note"
                name="note"
                type="text"
                placeholder="VD: Khách CK ngày 17/12"
                className="w-full rounded-2xl border border-[#f5efe6]/12 bg-[#171411] px-4 py-3 text-sm text-[#fff9f2] outline-none placeholder:text-[#7c7064] focus:border-[#d97757]/55"
              />
            </div>
          </div>

          {state.error && (
            <div className="rounded-2xl border border-rose-400/25 bg-rose-400/10 px-4 py-2.5 text-xs text-rose-200">
              {state.error}
            </div>
          )}

          <button
            type="submit"
            disabled={isPending || courses.length === 0}
            className="btn-terracotta inline-flex w-fit items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold disabled:opacity-60"
          >
            <KeyRound className="h-4 w-4" />
            {isPending ? "Đang tạo mã..." : "Tạo mã kích hoạt"}
          </button>
        </form>

        {/* Newly Generated Codes Result Box */}
        {state.codes && state.codes.length > 0 && (
          <div className="bento-card space-y-3 rounded-[26px] border-emerald-400/30 p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-500">
                  Đã tạo {state.codes.length} mã mới
                </p>
                <p className="mt-0.5 text-xs text-[#9c8e80]">{state.courseTitle}</p>
              </div>
              <button
                type="button"
                onClick={() => void copyText("all-new", state.codes!.join("\n"))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#d97757]/35 bg-[#d97757]/12 px-3 py-1.5 text-xs font-semibold text-[#f5beaa] transition hover:bg-[#d97757]/20"
              >
                {copiedKey === "all-new" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedKey === "all-new" ? "Đã copy tất cả" : "Copy tất cả"}
              </button>
            </div>

            <div className="grid gap-2">
              {state.codes.map((code) => (
                <div
                  key={code}
                  className="flex items-center justify-between rounded-xl border border-[#f5efe6]/12 bg-[#181512]/70 px-3.5 py-2 font-mono text-sm text-[#fff9f2]"
                >
                  <span>{code}</span>
                  <button
                    type="button"
                    onClick={() => void copyText(code, code)}
                    className="inline-flex items-center gap-1 text-xs font-sans text-[#e89578] hover:underline"
                  >
                    {copiedKey === code ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedKey === code ? "Đã copy" : "Copy"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right: Existing Codes List */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9c8e80]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm mã, email đã dùng, ghi chú..."
              className="w-full rounded-2xl border border-[#f5efe6]/12 bg-[#171411] py-2.5 pl-10 pr-4 text-sm text-[#fff9f2] outline-none placeholder:text-[#7c7064] focus:border-[#d97757]/50"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "all", label: "Tất cả" },
                { id: "available", label: "Chưa dùng" },
                { id: "used", label: "Đã dùng" },
                { id: "revoked", label: "Đã thu hồi" }
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                  statusFilter === tab.id
                    ? "border-[#d97757]/50 bg-[#d97757]/18 text-[#ffd9ca]"
                    : "border-[#f5efe6]/10 bg-[#f5efe6]/[0.04] text-[#9c8e80] hover:text-[#fff9f2]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="bento-card rounded-[26px] px-6 py-10 text-center text-sm text-[#9c8e80]">
            Chưa có mã kích hoạt nào phù hợp.
          </div>
        ) : (
          <div className="grid gap-3">
            {filtered.map((item) => (
              <div
                key={item.code}
                className="bento-card flex flex-col justify-between gap-3 rounded-[22px] p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-[#fff9f2]">{item.code}</span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        item.status === "available"
                          ? "border-emerald-400/30 bg-emerald-400/12 text-emerald-500"
                          : item.status === "used"
                            ? "border-[#d97757]/30 bg-[#d97757]/12 text-[#f5beaa]"
                            : "border-rose-400/25 bg-rose-400/10 text-rose-300"
                      }`}
                    >
                      {item.status === "available"
                        ? "Chưa dùng"
                        : item.status === "used"
                          ? "Đã kích hoạt"
                          : "Đã thu hồi"}
                    </span>
                  </div>
                  <p className="text-xs text-[#b5a89a]">{courseNameById.get(item.courseId) ?? item.courseId}</p>
                  {item.usedByEmail && (
                    <p className="text-xs text-[#9c8e80]">
                      Đã dùng bởi: <span className="font-medium text-[#e8dfd3]">{item.usedByEmail}</span>
                    </p>
                  )}
                  {item.note && <p className="text-[11px] text-[#9c8e80]">Ghi chú: {item.note}</p>}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {item.status === "available" && (
                    <>
                      <button
                        type="button"
                        onClick={() => void copyText(item.code, item.code)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#f5efe6]/12 bg-[#f5efe6]/[0.05] px-3 py-1.5 text-xs font-medium text-[#e8dfd3] transition hover:border-[#d97757]/40"
                      >
                        {copiedKey === item.code ? (
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {copiedKey === item.code ? "Đã copy" : "Copy"}
                      </button>

                      <form action={revokeActivationCodeAction}>
                        <input type="hidden" name="code" value={item.code} />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-400/25 bg-rose-400/10 px-3 py-1.5 text-xs font-medium text-rose-300 transition hover:bg-rose-400/20"
                        >
                          <Ban className="h-3.5 w-3.5" />
                          Thu hồi
                        </button>
                      </form>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
