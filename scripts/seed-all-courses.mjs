import { existsSync, readdirSync, readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

const __dirname = dirname(fileURLToPath(import.meta.url));
const coursesRoot = join(__dirname, "..", "content", "courses");
const isDryRun = process.argv.includes("--dry-run");

function loadCourseFolders() {
  if (!existsSync(coursesRoot)) {
    return [];
  }

  return readdirSync(coursesRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("_"))
    .map((entry) => {
      const folder = join(coursesRoot, entry.name);
      const manifestPath = join(folder, "course.json");
      if (!existsSync(manifestPath)) {
        return null;
      }

      const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
      const courseId = manifest.id || manifest.slug || entry.name;
      const slug = manifest.slug || courseId;
      const lessons = (manifest.lessons ?? []).map((lesson, idx) => {
        const contentPath = join(folder, lesson.contentFile);
        const content = readFileSync(contentPath, "utf8").trim();
        return {
          id: lesson.id,
          courseId,
          title: lesson.title,
          description: lesson.description ?? "",
          moduleTitle: lesson.moduleTitle ?? "",
          order: typeof lesson.order === "number" ? lesson.order : idx + 1,
          isPreview: Boolean(lesson.isPreview),
          contentRevision: lesson.contentRevision || "v1",
          content
        };
      });

      return {
        id: courseId,
        slug,
        title: manifest.title,
        description: manifest.description ?? "",
        level: manifest.level ?? "Người mới bắt đầu",
        order: typeof manifest.order === "number" ? manifest.order : 1,
        status: manifest.status === "published" ? "published" : "draft",
        lessons
      };
    })
    .filter(Boolean);
}

async function main() {
  const courses = loadCourseFolders();

  if (courses.length === 0) {
    console.log("[seed:courses] Chưa có thư mục khóa học nào trong content/courses/ (bỏ qua thư mục bắt đầu bằng _).");
    return;
  }

  console.log(`[seed:courses] Tìm thấy ${courses.length} khóa học (mode=${isDryRun ? "DRY_RUN" : "APPLY"}):`);
  for (const course of courses) {
    console.log(`  - ${course.id} (${course.status}): ${course.title} [${course.lessons.length} bài]`);
  }

  if (isDryRun) {
    return;
  }

  if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL || !process.env.FIREBASE_PRIVATE_KEY) {
    console.error("Thiếu biến môi trường Firebase Admin trong .env.local.");
    process.exit(1);
  }

  const app = initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n")
    })
  });
  const db = getFirestore(app);

  for (const course of courses) {
    const courseRef = db.collection("courses").doc(course.id);
    const courseSnap = await courseRef.get();
    await courseRef.set(
      {
        slug: course.slug,
        title: course.title,
        description: course.description,
        level: course.level,
        order: course.order,
        status: course.status,
        ...(courseSnap.exists ? {} : { createdAt: FieldValue.serverTimestamp() }),
        updatedAt: FieldValue.serverTimestamp()
      },
      { merge: true }
    );

    for (const lesson of course.lessons) {
      const lessonRef = db.collection("lessons").doc(lesson.id);
      const lessonSnap = await lessonRef.get();
      await lessonRef.set(
        {
          courseId: lesson.courseId,
          title: lesson.title,
          description: lesson.description,
          moduleTitle: lesson.moduleTitle || FieldValue.delete(),
          order: lesson.order,
          isPreview: lesson.isPreview,
          contentRevision: lesson.contentRevision,
          content: lesson.content,
          ...(lessonSnap.exists ? {} : { createdAt: FieldValue.serverTimestamp() }),
          contentUpdatedAt: FieldValue.serverTimestamp()
        },
        { merge: true }
      );
    }
  }

  console.log("[seed:courses] Đồng bộ thành công toàn bộ khóa học lên Firestore.");
}

main().catch((err) => {
  console.error("[seed:courses] Lỗi:", err);
  process.exit(1);
});
