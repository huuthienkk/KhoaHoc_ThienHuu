import { readFileSync, mkdirSync, writeFileSync, existsSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

/** PNG 1×1 (placeholder). Thay bằng ảnh màn hình thật cùng tên trong `public/` khi cần. */
const PLACEHOLDER_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64"
);

function collectImagePaths(content) {
  const re = /!\[[^\]]*\]\(([^)]+)\)/g;
  const paths = new Set();
  let m;
  while ((m = re.exec(content))) {
    const p = m[1].trim();
    if (p.startsWith("/") && !p.startsWith("//")) paths.add(p);
  }
  return paths;
}

const coursePath = join(__dirname, "portfolio-course.json");
const course = JSON.parse(readFileSync(coursePath, "utf8"));
const paths = collectImagePaths(course.content);

let created = 0;
for (const webPath of paths) {
  const rel = webPath.replace(/^\//, "");
  const abs = join(root, "public", rel);
  mkdirSync(dirname(abs), { recursive: true });
  if (!existsSync(abs)) {
    writeFileSync(abs, PLACEHOLDER_PNG);
    created += 1;
    console.log("[course-assets] tạo placeholder:", rel);
  }
}

console.log(`[course-assets] xong: ${paths.size} đường dẫn, ${created} file mới.`);
