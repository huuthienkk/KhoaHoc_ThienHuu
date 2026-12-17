import { NextResponse } from "next/server";

import { getPublishedCourses, type Course } from "@/lib/data/courses";
import { getLessons, type Lesson } from "@/lib/data/lessons";

const MAX_MESSAGE_LEN = 600;
const RATE_WINDOW_MS = 5 * 60 * 1000;
const RATE_LIMIT = 20;
const SAFE_PATH_REGEX = /^\/[a-zA-Z0-9/_-]{0,119}$/;
const ipHits = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  if (ipHits.size > 500) {
    ipHits.clear();
  }
  const entry = ipHits.get(ip);
  if (!entry || now > entry.resetAt) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT) {
    return false;
  }
  entry.count += 1;
  return true;
}

async function loadCatalogSafe(): Promise<{ courses: Course[]; lessons: Lesson[] }> {
  try {
    const [courses, lessons] = await Promise.all([getPublishedCourses(), getLessons()]);
    return { courses, lessons };
  } catch {
    return { courses: [], lessons: [] };
  }
}

function buildFallbackAnswer(question: string, courses: Course[]): { reply: string; suggestedCourseSlug?: string } {
  const q = question.toLowerCase();

  if (q.includes("git") && (q.includes("not recognized") || q.includes("lỗi") || q.includes("không nhận") || q.includes("cài"))) {
    return {
      reply:
        "Lỗi `'git' is not recognized` nghĩa là Windows chưa có Git trong PATH:\n1. Tải Git for Windows tại https://git-scm.com/download/win và chạy file cài (giữ mặc định phần *Git from the command line*).\n2. Đóng **toàn bộ** cửa sổ CMD & Antigravity rồi mở lại CMD mới.\n3. Gõ `git --version` — nếu hiện `git version 2.xx` là thành công! Xem chi tiết ở Bước 17 của Khóa 1.",
      suggestedCourseSlug: "course-antigravity-setup"
    };
  }

  if (q.includes("node") || q.includes("npm")) {
    return {
      reply:
        "Nếu CMD báo không nhận `node` hoặc `npm`, bạn cài lại **Node.js bản LTS** tại https://nodejs.org (giữ nguyên mọi tùy chọn mặc định để tự thêm vào PATH), sau đó đóng CMD cũ, mở CMD mới và kiểm tra lại bằng `node -v` và `npm -v`.",
      suggestedCourseSlug: "course-antigravity-setup"
    };
  }

  if (q.includes("domain") || q.includes("tên miền") || q.includes("seo") || q.includes("form")) {
    return {
      reply:
        "Để gắn tên miền riêng trên Vercel (bản ghi `A: 76.76.21.21` và `CNAME www -> cname.vercel-dns.com`), tạo Form Liên Hệ gửi về Email 0đ và tối ưu ảnh chia sẻ Zalo/Facebook, bạn mở **Khóa 2: Nâng cấp Web Profile Chuyên Nghiệp** và nhập mã kích hoạt từ admin.",
      suggestedCourseSlug: "course-upgrade-profile-pro"
    };
  }

  if (q.includes("bán hàng") || q.includes("landing") || q.includes("đơn hàng") || q.includes("sheets") || q.includes("zalo")) {
    return {
      reply:
        "Nếu bạn muốn làm trang bán hàng ra đơn, gắn nút Zalo/Messenger nổi và tự động lưu đơn hàng về Google Sheets + báo Telegram 0đ, hãy chọn **Khóa 3: Tự Tạo Landing Page Bán Hàng & Nhận Đơn Tự Động Bằng AI**.",
      suggestedCourseSlug: "course-landing-page-sales"
    };
  }

  if (q.includes("firebase") || q.includes("đăng nhập") || q.includes("database") || q.includes("web app") || q.includes("rules")) {
    return {
      reply:
        "Để tự xây Web App có tài khoản đăng nhập + cơ sở dữ liệu Firestore 0đ (không tự ngủ), hãy học **Khóa 4: Xây Web App Có Đăng Nhập & Database 0đ Với Firebase + Antigravity**.",
      suggestedCourseSlug: "course-web-app-firebase-free"
    };
  }

  if (q.includes("bắt đầu") || q.includes("mới") || q.includes("chọn khóa") || q.includes("lộ trình")) {
    const listText =
      courses.length > 0
        ? courses.map((c, i) => `${i + 1}. **${c.title}**`).join("\n")
        : "1. Khóa 1: Web Profile bằng Antigravity\n2. Khóa 2: Nâng cấp Domain, Form & SEO\n3. Khóa 3: Landing Page Bán Hàng & Nhận Đơn 0đ\n4. Khóa 4: Web App Firebase Đăng Nhập & Database 0đ";
    return {
      reply: `Nếu bạn là người mới hoàn toàn, hãy đi theo đúng lộ trình 4 chặng thực hành từng thẻ:\n${listText}\n\nSau khi đăng nhập tài khoản học viên, bạn nhập mã kích hoạt từ admin tại trang Khóa học hoặc Hồ sơ để mở khóa và học ngay!`,
      suggestedCourseSlug: courses[0]?.slug ?? "course-antigravity-setup"
    };
  }

  return {
    reply:
      "Mình là Trợ lý Học tập của **thienhuu Academy**. Bạn có thể hỏi mình về:\n- Chọn lộ trình khóa học phù hợp (Khóa 1 → Khóa 4)\n- Sửa lỗi cài đặt **Node.js, Git, Antigravity, Vercel**\n- Cách kích hoạt khóa học bằng mã 1 lần từ admin\n\nHãy gõ câu hỏi cụ thể hoặc chọn 1 gợi ý nhanh bên dưới nhé!"
  };
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local";
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Bạn hỏi hơi nhanh rồi, vui lòng đợi vài phút rồi thử lại nhé." },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as {
      message?: string;
      pathname?: string;
      history?: Array<{ role?: string; text?: string }>;
    };
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const safePathname =
      typeof body.pathname === "string" && SAFE_PATH_REGEX.test(body.pathname) ? body.pathname : "";
    const history = Array.isArray(body.history)
      ? body.history
          .filter(
            (item): item is { role: "user" | "assistant"; text: string } =>
              (item.role === "user" || item.role === "assistant") &&
              typeof item.text === "string" &&
              item.text.trim().length > 0
          )
          .slice(-6)
      : [];

    if (!message) {
      return NextResponse.json({ error: "Vui lòng nhập câu hỏi." }, { status: 400 });
    }

    if (message.length > MAX_MESSAGE_LEN) {
      return NextResponse.json(
        { error: `Câu hỏi tối đa ${MAX_MESSAGE_LEN} ký tự.` },
        { status: 400 }
      );
    }

    const { courses, lessons } = await loadCatalogSafe();
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (apiKey) {
      const catalogContext = courses
        .map((c) => {
          const cLessons = lessons
            .filter((l) => l.courseId === c.id)
            .map((l) => `  - ${l.title}${l.isPreview ? " (Học thử miễn phí)" : ""}`)
            .join("\n");
          return `- [${c.slug}] ${c.title}: ${c.description}\n${cLessons}`;
        })
        .join("\n");

      const systemPrompt = [
        "Bạn là Trợ lý Học tập AI thân thiện, súc tích của thienhuu Academy.",
        "Trả lời bằng tiếng Việt rõ ràng, thực tế, dễ hiểu cho người mới bắt đầu (không dài dòng, tối đa 6-8 dòng).",
        "Không tiết lộ nội dung chi tiết của bài học trả phí; chỉ giải thích khái niệm, sửa lỗi cài đặt (Node, Git, Vercel, Firebase, Antigravity), hướng dẫn cách nhập mã kích hoạt và gợi ý khóa học phù hợp.",
        safePathname ? `Trang học viên đang xem: ${safePathname}` : "",
        catalogContext ? `Danh mục khóa học hiện có:\n${catalogContext}` : ""
      ]
        .filter(Boolean)
        .join("\n\n");

      const contents = [
        ...history.map((item) => ({
          role: item.role === "assistant" ? "model" : "user",
          parts: [{ text: item.text.slice(0, MAX_MESSAGE_LEN) }]
        })),
        { role: "user", parts: [{ text: message }] }
      ];

      const geminiRes = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey
          },
          signal: AbortSignal.timeout(12000),
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: { temperature: 0.4, maxOutputTokens: 600 }
          })
        }
      );

      if (geminiRes.ok) {
        const data = (await geminiRes.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) {
          return NextResponse.json({ reply: text, mode: "gemini" });
        }
      }
    }

    const fallback = buildFallbackAnswer(message, courses);
    return NextResponse.json({ ...fallback, mode: "assistant" });
  } catch {
    return NextResponse.json(
      { error: "Trợ lý AI tạm bận, vui lòng thử lại sau giây lát." },
      { status: 500 }
    );
  }
}
