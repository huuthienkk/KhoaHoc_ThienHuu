import { HeroShowcase } from "@/components/home/hero-showcase";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getOptionalUser } from "@/lib/auth/guards";
import { isAdminEmail } from "@/lib/auth/roles";
import { getPublishedCourses } from "@/lib/data/courses";
import { getLessons } from "@/lib/data/lessons";

async function loadCounts(): Promise<{ courseCount: number; previewCount: number }> {
  try {
    const [courses, lessons] = await Promise.all([getPublishedCourses(), getLessons()]);
    const publishedIds = new Set(courses.map((c) => c.id));
    const previewCount = lessons.filter((l) => publishedIds.has(l.courseId) && l.isPreview).length;
    return { courseCount: courses.length, previewCount };
  } catch {
    return { courseCount: 4, previewCount: 0 };
  }
}

export default async function HomePage() {
  const [auth, { courseCount, previewCount }] = await Promise.all([getOptionalUser(), loadCounts()]);
  const isAdmin = auth ? isAdminEmail(auth.user.email) : false;

  return (
    <div className="page-shell min-h-screen">
      <SiteHeader user={auth?.user ?? null} isAdmin={isAdmin} />

      <main className="mx-auto max-w-7xl px-6 py-10 pb-20">
        <HeroShowcase
          courseCount={courseCount}
          previewCount={previewCount}
          isLoggedIn={Boolean(auth)}
        />
      </main>

      <SiteFooter compact />
    </div>
  );
}
