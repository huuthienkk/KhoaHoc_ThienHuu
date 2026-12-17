import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import type { Lesson } from "@/lib/data/lessons";

type LessonCardProps = {
  lesson: Lesson;
};

export function LessonCard({ lesson }: LessonCardProps) {
  return (
    <Link
      href={`/lessons/${lesson.id}`}
      className="group flex h-full flex-col justify-between rounded-[28px] border border-white/10 bg-white/[0.04] p-6 transition hover:-translate-y-1 hover:border-cyan-300/40 hover:bg-white/[0.07]"
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-xl font-semibold text-white">{lesson.title}</h3>
          <ArrowUpRight className="h-5 w-5 shrink-0 text-cyan-200 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
        <p className="line-clamp-3 text-sm leading-7 text-slate-300">{lesson.description}</p>
      </div>
      <div className="mt-8 text-sm text-cyan-100/80">Mở khóa học này</div>
    </Link>
  );
}
