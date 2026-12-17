import type { Lesson } from "@/lib/data/lessons";
import { LessonCard } from "@/components/dashboard/lesson-card";

type LessonGridProps = {
  lessons: Lesson[];
};

export function LessonGrid({ lessons }: LessonGridProps) {
  if (lessons.length === 0) {
    return (
      <div className="rounded-[28px] border border-dashed border-white/15 bg-white/[0.04] px-6 py-10 text-center text-slate-300">
        Chưa có lesson nào trong Firestore. Admin có thể thêm dữ liệu ở trang quản trị hoặc seed bằng script.
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {lessons.map((lesson) => (
        <LessonCard key={lesson.id} lesson={lesson} />
      ))}
    </div>
  );
}
