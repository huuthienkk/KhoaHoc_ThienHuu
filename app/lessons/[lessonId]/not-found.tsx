import Link from "next/link";

export default function LessonNotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="glass-card w-full max-w-xl rounded-[32px] px-8 py-10 text-center">
        <h1 className="text-3xl font-semibold text-white">Không tìm thấy bài học</h1>
        <p className="mt-4 text-slate-300">
          Bài học này không tồn tại hoặc đã bị xóa khỏi Firestore.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950"
        >
          Quay về dashboard
        </Link>
      </div>
    </main>
  );
}
