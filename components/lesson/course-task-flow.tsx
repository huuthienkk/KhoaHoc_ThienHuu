"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Info,
  ListChecks,
  Lock,
  PlayCircle,
  X,
  ZoomIn
} from "lucide-react";

import { InlineText } from "@/components/lesson/inline-text";

type Section =
  | { type: "heading"; value: string }
  | { type: "paragraph"; value: string }
  | { type: "list"; items: string[] }
  | { type: "image"; alt: string; src: string }
  | { type: "callout"; tone: "info" | "success" | "warning"; value: string }
  | { type: "code"; language?: string; value: string };

type Step = {
  title: string;
  sections: Section[];
};

type CourseTaskFlowProps = {
  courseId: string;
  lessonId: string;
  contentRevision?: string;
  isAuthenticated?: boolean;
  initialCompletedSteps?: number[];
  nextLessonHref?: string;
  nextLessonTitle?: string;
  intro: Section[];
  steps: Step[];
};

function getCodeLabel(language?: string) {
  const normalized = (language ?? "").trim().toLowerCase();

  if (normalized === "cmd" || normalized === "powershell" || normalized === "bash" || normalized === "shell") {
    return "Lệnh CMD / Terminal";
  }

  if (normalized === "prompt" || normalized === "ai") {
    return "Prompt AI";
  }

  return "Code";
}

function CodeBlock({ language, value }: { language?: string; value: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#f5efe6]/12 bg-slate-950/90">
      <div className="flex items-center justify-between border-b border-white/10 px-3.5 py-2 text-[11px] uppercase tracking-[0.16em] text-slate-400">
        <span>{getCodeLabel(language)}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium normal-case tracking-normal text-slate-200 transition hover:bg-white/10"
        >
          {copied ? <Check className="h-3 w-3 text-emerald-300" /> : <Copy className="h-3 w-3" />}
          {copied ? "Đã copy" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto px-3.5 py-3 text-xs leading-6 text-cyan-100">
        <code>{value}</code>
      </pre>
    </div>
  );
}

export function CourseTaskFlow({
  courseId,
  lessonId,
  contentRevision,
  isAuthenticated = true,
  initialCompletedSteps = [],
  nextLessonHref,
  nextLessonTitle,
  intro,
  steps
}: CourseTaskFlowProps) {
  const router = useRouter();
  const storageKey = useMemo(
    () => `lesson-progress:${lessonId}:${contentRevision || "v1"}`,
    [lessonId, contentRevision]
  );
  const [completedSteps, setCompletedSteps] = useState<number[]>(initialCompletedSteps);
  const [currentStepIndex, setCurrentStepIndex] = useState(() => {
    const firstIncomplete = steps.findIndex((_, index) => !initialCompletedSteps.includes(index));
    return firstIncomplete === -1 ? Math.max(steps.length - 1, 0) : firstIncomplete;
  });
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [isLeaving, setIsLeaving] = useState<"left" | "right" | null>(null);
  const [showStepPicker, setShowStepPicker] = useState(false);
  const [showIntro, setShowIntro] = useState(false);
  const [showCongrats, setShowCongrats] = useState(false);
  const [zoomedImage, setZoomedImage] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const localSteps = (JSON.parse(saved) as number[]).filter(
          (n) => typeof n === "number" && Number.isInteger(n) && n >= 0 && n < steps.length
        );
        const merged = Array.from(new Set([...initialCompletedSteps, ...localSteps])).sort((a, b) => a - b);
        setCompletedSteps(merged);
        const firstIncomplete = steps.findIndex((_, index) => !merged.includes(index));
        setCurrentStepIndex(firstIncomplete === -1 ? Math.max(steps.length - 1, 0) : firstIncomplete);
      }
    } catch {
      // Keep server-provided progress if localStorage fails
    }
  }, [storageKey, steps, initialCompletedSteps]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setZoomedImage(null);
        setShowStepPicker(false);
        setShowIntro(false);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function transitionTo(nextIndex: number, dir: "next" | "prev") {
    if (nextIndex === currentStepIndex || nextIndex < 0 || nextIndex >= steps.length) {
      return;
    }
    setDirection(dir);
    setIsLeaving(dir === "next" ? "left" : "right");
    window.setTimeout(() => {
      setCurrentStepIndex(nextIndex);
      setIsLeaving(null);
    }, 150);
  }

  function renderSection(section: Section, key: string) {
    if (section.type === "heading") {
      return (
        <h3 key={key} className="text-sm font-semibold text-[#fff9f2]">
          <InlineText text={section.value} />
        </h3>
      );
    }

    if (section.type === "paragraph") {
      return (
        <p key={key} className="text-sm leading-6">
          <InlineText text={section.value} />
        </p>
      );
    }

    if (section.type === "list") {
      return (
        <ul key={key} className="space-y-1 text-sm leading-6">
          {section.items.map((item, idx) => (
            <li key={`${key}-${idx}`}>
              <InlineText text={item} />
            </li>
          ))}
        </ul>
      );
    }

    if (section.type === "image") {
      return (
        <figure key={key} className="overflow-hidden rounded-2xl border border-[#f5efe6]/12 bg-[#181512]/70">
          <button
            type="button"
            onClick={() => setZoomedImage({ src: section.src, alt: section.alt })}
            className="group relative block w-full cursor-zoom-in text-left"
          >
            <img src={section.src} alt={section.alt} loading="lazy" className="max-h-56 w-full object-cover" />
            <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full border border-white/15 bg-slate-950/80 px-2.5 py-1 text-[11px] text-slate-200 backdrop-blur transition group-hover:scale-105">
              <ZoomIn className="h-3 w-3" />
              Phóng to
            </span>
          </button>
          <figcaption className="border-t border-[#f5efe6]/10 px-3 py-2 text-[11px] text-[#9c8e80]">{section.alt}</figcaption>
        </figure>
      );
    }

    if (section.type === "callout") {
      const toneClass =
        section.tone === "success"
          ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-50"
          : section.tone === "warning"
            ? "border-amber-400/25 bg-amber-400/10 text-amber-50"
            : "border-[#d97757]/28 bg-[#d97757]/10 text-[#fbe4d8]";

      return (
        <div key={key} className={`rounded-2xl border px-3.5 py-2.5 text-xs leading-6 ${toneClass}`}>
          <InlineText text={section.value} />
        </div>
      );
    }

    return <CodeBlock key={key} language={section.language} value={section.value} />;
  }

  function markDoneAndAdvance(index: number) {
    const alreadyDone = completedSteps.includes(index);
    const next = alreadyDone ? completedSteps : [...completedSteps, index].sort((a, b) => a - b);

    if (!alreadyDone) {
      setCompletedSteps(next);
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }

      if (isAuthenticated) {
        void fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            courseId,
            lessonId,
            completedSteps: next,
            totalSteps: steps.length
          })
        })
          .then(() => {
            if (next.length === steps.length) {
              router.refresh();
            }
          })
          .catch(() => {});
      }
    }

    if (index < steps.length - 1) {
      transitionTo(index + 1, "next");
    } else if (next.length === steps.length) {
      setShowCongrats(true);
    }
  }

  const progress = steps.length === 0 ? 0 : Math.round((completedSteps.length / steps.length) * 100);
  const currentStep = steps[currentStepIndex];
  const isCurrentDone = completedSteps.includes(currentStepIndex);
  const remainingCount = Math.max(steps.length - 1 - currentStepIndex, 0);

  // Split sections into left (text/lists) & right (images/code/callouts) for a compact horizontal flashcard
  const primarySections = currentStep
    ? currentStep.sections.filter((s) => s.type === "heading" || s.type === "paragraph" || s.type === "list")
    : [];
  const sideSections = currentStep
    ? currentStep.sections.filter((s) => s.type === "image" || s.type === "code" || s.type === "callout")
    : [];
  const useTwoColumns = primarySections.length > 0 && sideSections.length > 0;

  return (
    <div className="space-y-3">
      {/* Ultra-slim Top Progress & Picker Bar */}
      <div className="relative flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f5efe6]/12 bg-[#181512]/60 px-4 py-2.5">
        <div className="flex min-w-[200px] flex-1 items-center gap-3">
          <span className="shrink-0 rounded-full bg-[#d97757] px-2.5 py-0.5 text-xs font-semibold text-[#fff9f2]">
            Thẻ {currentStepIndex + 1} / {steps.length}
          </span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#d97757] to-[#e8a87c] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="shrink-0 text-xs font-semibold text-[#9c8e80]">{progress}%</span>
        </div>

        <div className="flex items-center gap-2">
          {intro.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setShowIntro((v) => !v);
                setShowStepPicker(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-medium transition ${
                showIntro
                  ? "border-[#d97757]/50 bg-[#d97757]/15 text-[#f5beaa]"
                  : "border-[#f5efe6]/12 bg-[#f5efe6]/[0.04] text-[#b5a89a] hover:border-[#d97757]/35"
              }`}
            >
              <Info className="h-3.5 w-3.5" />
              Giới thiệu
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setShowStepPicker((v) => !v);
              setShowIntro(false);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-medium transition ${
              showStepPicker
                ? "border-[#d97757]/50 bg-[#d97757]/15 text-[#f5beaa]"
                : "border-[#f5efe6]/12 bg-[#f5efe6]/[0.04] text-[#b5a89a] hover:border-[#d97757]/35"
            }`}
          >
            <ListChecks className="h-3.5 w-3.5" />
            Chọn thẻ ({completedSteps.length}/{steps.length})
            <ChevronDown className={`h-3.5 w-3.5 transition ${showStepPicker ? "rotate-180" : ""}`} />
          </button>
        </div>

        {/* Floating Popover for Intro or Step Jump (never pushes the deck down!) */}
        {showIntro && intro.length > 0 && (
          <div className="bento-card absolute left-0 right-0 top-full z-30 mt-2 max-h-64 overflow-y-auto rounded-2xl p-4 shadow-2xl">
            <div className="prose-lesson space-y-3">{intro.map((s, i) => renderSection(s, `intro-${i}`))}</div>
          </div>
        )}

        {showStepPicker && (
          <div className="bento-card absolute left-0 right-0 top-full z-30 mt-2 grid max-h-64 gap-2 overflow-y-auto rounded-2xl p-3 shadow-2xl sm:grid-cols-2 lg:grid-cols-3">
            {steps.map((step, index) => {
              const isCompleted = completedSteps.includes(index);
              const isCurrent = index === currentStepIndex;
              const isUnlocked = index === 0 || completedSteps.includes(index - 1) || isCompleted;

              return (
                <button
                  key={`${index}-${step.title}`}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => {
                    if (isUnlocked) {
                      transitionTo(index, index > currentStepIndex ? "next" : "prev");
                      setShowStepPicker(false);
                    }
                  }}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition ${
                    isCurrent
                      ? "border-[#d97757]/50 bg-[#d97757]/15 text-[#fff9f2]"
                      : isCompleted
                        ? "border-emerald-400/25 bg-emerald-400/10 text-[#e8dfd3]"
                        : "border-[#f5efe6]/10 bg-[#f5efe6]/[0.03] text-[#9c8e80]"
                  } ${!isUnlocked ? "cursor-not-allowed opacity-45" : "hover:border-[#d97757]/40"}`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  ) : isUnlocked ? (
                    <PlayCircle className="h-3.5 w-3.5 shrink-0 text-[#d97757]" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 shrink-0 text-[#7c7064]" />
                  )}
                  <span className="truncate font-medium">{step.title}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 3D STACKED SINGLE-SCREEN FLASHCARD DECK */}
      <div className="relative pb-6">
        {/* Back Card #2 in the stack */}
        {remainingCount >= 2 && (
          <div
            aria-hidden="true"
            className="bento-card pointer-events-none absolute inset-x-6 bottom-0 top-6 rounded-[28px] opacity-45 transition-all duration-300"
            style={{
              transform: isLeaving === "left" ? "translateY(-6px) scale(0.96)" : "translateY(0px) scale(0.94)"
            }}
          />
        )}

        {/* Back Card #1 (Next card peeking out behind!) */}
        {remainingCount >= 1 && (
          <div
            aria-hidden="true"
            className="bento-card pointer-events-none absolute inset-x-3 bottom-3 top-3 rounded-[28px] opacity-75 transition-all duration-300"
            style={{
              transform: isLeaving === "left" ? "translateY(-6px) scale(0.99)" : "translateY(0px) scale(0.97)"
            }}
          >
            <div className="flex h-full items-end justify-between px-6 pb-3 text-[11px] text-[#9c8e80]">
              <span className="truncate">Tiếp theo: {steps[currentStepIndex + 1]?.title}</span>
              <span className="shrink-0 font-mono">+{remainingCount} thẻ phía sau</span>
            </div>
          </div>
        )}

        {/* Active Front Flashcard — Fixed Viewport Height (No Page Scroll Needed!) */}
        {currentStep && (
          <section
            key={currentStepIndex}
            className={`bento-card relative z-10 flex h-[calc(100vh-235px)] min-h-[430px] max-h-[560px] flex-col justify-between overflow-hidden rounded-[28px] border-[#d97757]/30 p-5 shadow-[0_22px_55px_rgba(0,0,0,0.16)] transition-all duration-200 sm:p-6 ${
              isLeaving === "left"
                ? "-translate-x-10 -rotate-1 opacity-0"
                : isLeaving === "right"
                  ? "translate-x-10 rotate-1 opacity-0"
                  : direction === "next"
                    ? "animate-deck-next"
                    : "animate-deck-prev"
            }`}
          >
            {/* Card Header (Pinned) */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#f5efe6]/10 pb-3.5">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  {isCurrentDone ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <PlayCircle className="h-4 w-4 text-[#d97757]" />
                  )}
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d97757]">
                    Thẻ {currentStepIndex + 1} / {steps.length}
                  </span>
                </div>
                <h2 className="font-editorial text-xl font-medium text-[#fff9f2] sm:text-2xl">{currentStep.title}</h2>
              </div>

              {isCurrentDone && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-400/12 px-3 py-1 text-xs font-semibold text-emerald-500">
                  <Check className="h-3.5 w-3.5" />
                  Đã xong
                </span>
              )}
            </div>

            {/* Card Body (Horizontal 2-Col on Desktop + Clean Internal Scroll if Long) */}
            <div className="deck-scroll my-4 flex-1 overflow-y-auto pr-1">
              {useTwoColumns ? (
                <div className="grid gap-5 lg:grid-cols-[1.08fr_0.92fr]">
                  <div className="prose-lesson space-y-3">
                    {primarySections.map((section, idx) => renderSection(section, `p-${idx}`))}
                  </div>
                  <div className="space-y-3">
                    {sideSections.map((section, idx) => renderSection(section, `s-${idx}`))}
                  </div>
                </div>
              ) : (
                <div className="prose-lesson space-y-3">
                  {currentStep.sections.map((section, idx) => renderSection(section, `a-${idx}`))}
                </div>
              )}
            </div>

            {/* Card Footer Action Bar (Always Pinned Visible!) */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#f5efe6]/10 pt-3.5">
              <button
                type="button"
                disabled={currentStepIndex === 0}
                onClick={() => transitionTo(currentStepIndex - 1, "prev")}
                className="inline-flex items-center gap-2 rounded-2xl border border-[#f5efe6]/14 bg-[#f5efe6]/[0.05] px-4 py-2 text-sm font-medium text-[#e8dfd3] transition hover:border-[#d97757]/40 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" />
                Thẻ trước
              </button>

              <span className="hidden text-xs text-[#9c8e80] sm:inline">
                {remainingCount > 0 ? `Còn ${remainingCount} thẻ phía sau` : "Thẻ cuối cùng của bài"}
              </span>

              <button
                type="button"
                onClick={() => markDoneAndAdvance(currentStepIndex)}
                className="btn-terracotta inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold"
              >
                {currentStepIndex < steps.length - 1
                  ? isCurrentDone
                    ? "Lật sang thẻ tiếp"
                    : "Hoàn thành & Lật thẻ tiếp"
                  : isCurrentDone
                    ? "Xem tổng kết"
                    : "Hoàn thành bài học"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        )}
      </div>

      {showCongrats && (
        <div className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur">
          <div className="bento-card w-[460px] max-w-[92vw] rounded-[28px] p-6 shadow-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-500">Hoàn thành</p>
            <h3 className="font-editorial mt-2 text-2xl font-medium text-[#fff9f2]">
              Bạn đã lật xong toàn bộ {steps.length} thẻ!
            </h3>
            <p className="mt-3 text-sm leading-7 text-[#b5a89a]">
              Tiến độ học tập đã được lưu tự động. Bạn có thể xem lại bất kỳ thẻ nào hoặc chuyển sang bài tiếp theo.
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowCongrats(false)}
                className="rounded-xl border border-[#f5efe6]/14 bg-[#f5efe6]/5 px-4 py-2 text-sm text-[#e8dfd3] transition hover:border-[#d97757]/40"
              >
                Ở lại xem lại
              </button>
              {nextLessonHref ? (
                <Link
                  href={nextLessonHref}
                  className="btn-terracotta inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
                >
                  {nextLessonTitle ? `Bài tiếp: ${nextLessonTitle}` : "Bài tiếp theo"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <Link
                  href="/profile"
                  className="btn-terracotta inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
                >
                  Về trang Hồ sơ
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {zoomedImage && (
        <div
          className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
          onClick={() => setZoomedImage(null)}
        >
          <div className="relative max-h-[92vh] max-w-[94vw]" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              onClick={() => setZoomedImage(null)}
              aria-label="Đóng ảnh phóng to"
              className="modal-close-btn absolute -right-2 -top-12 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-900/90 px-3 py-1.5 text-xs text-white transition hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
              Đóng (ESC)
            </button>
            <img
              src={zoomedImage.src}
              alt={zoomedImage.alt}
              className="max-h-[84vh] max-w-[92vw] rounded-2xl border border-white/15 object-contain shadow-2xl"
            />
            {zoomedImage.alt && <p className="mt-3 text-center text-sm text-slate-300">{zoomedImage.alt}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
