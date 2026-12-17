import { AppHeader } from "@/components/layout/app-header";

export default function LessonLoading() {
  return (
    <div className="min-h-screen">
      <AppHeader email="loading@session.local" />
      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="glass-card animate-pulse rounded-[32px] px-6 py-8 sm:px-10">
          <div className="space-y-4 border-b border-white/10 pb-8">
            <div className="h-4 w-32 rounded-full bg-white/10" />
            <div className="h-10 w-3/4 rounded-2xl bg-white/10" />
            <div className="h-5 w-full rounded-full bg-white/10" />
            <div className="h-5 w-2/3 rounded-full bg-white/10" />
          </div>

          <div className="space-y-4 pt-8">
            <div className="h-5 w-full rounded-full bg-white/10" />
            <div className="h-5 w-5/6 rounded-full bg-white/10" />
            <div className="h-48 w-full rounded-[24px] bg-white/10" />
            <div className="h-5 w-4/6 rounded-full bg-white/10" />
            <div className="h-5 w-3/6 rounded-full bg-white/10" />
          </div>
        </div>
      </main>
    </div>
  );
}
