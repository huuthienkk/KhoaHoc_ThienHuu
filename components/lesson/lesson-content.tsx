import { Fragment } from "react";

import { CourseTaskFlow } from "@/components/lesson/course-task-flow";
import { InlineText } from "@/components/lesson/inline-text";

type LessonContentProps = {
  courseId: string;
  lessonId: string;
  contentRevision?: string;
  isAuthenticated?: boolean;
  initialCompletedSteps?: number[];
  nextLessonHref?: string;
  nextLessonTitle?: string;
  content: string;
};

type Section =
  | { type: "heading"; value: string }
  | { type: "paragraph"; value: string }
  | { type: "list"; items: string[] }
  | { type: "image"; alt: string; src: string }
  | { type: "callout"; tone: "info" | "success" | "warning"; value: string }
  | { type: "code"; language: string; value: string };

function parseContent(content: string): Section[] {
  const lines = content.split("\n");
  const sections: Section[] = [];
  let paragraphBuffer: string[] = [];
  let listBuffer: string[] = [];
  let codeBuffer: string[] = [];
  let codeLanguage = "";
  let inCode = false;

  function flushParagraph() {
    if (paragraphBuffer.length > 0) {
      sections.push({
        type: "paragraph",
        value: paragraphBuffer.join(" ")
      });
      paragraphBuffer = [];
    }
  }

  function flushList() {
    if (listBuffer.length > 0) {
      sections.push({
        type: "list",
        items: [...listBuffer]
      });
      listBuffer = [];
    }
  }

  function flushCode() {
    if (codeBuffer.length > 0) {
      sections.push({
        type: "code",
        language: codeLanguage,
        value: codeBuffer.join("\n")
      });
      codeBuffer = [];
    }
  }

  for (const line of lines) {
    if (line.startsWith("```")) {
      if (!inCode) {
        flushParagraph();
        flushList();
        codeLanguage = line.replace("```", "").trim();
        inCode = true;
      } else {
        flushCode();
        codeLanguage = "";
        inCode = false;
      }
      continue;
    }

    if (inCode) {
      codeBuffer.push(line);
      continue;
    }

    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    if (trimmed.startsWith("## ")) {
      flushParagraph();
      flushList();
      sections.push({
        type: "heading",
        value: trimmed.replace("## ", "")
      });
      continue;
    }

    if (trimmed.startsWith("- ")) {
      flushParagraph();
      listBuffer.push(trimmed.replace("- ", ""));
      continue;
    }

    const imageMatch = trimmed.match(/^!\[(.*)\]\((.*)\)$/);
    if (imageMatch) {
      flushParagraph();
      flushList();
      sections.push({
        type: "image",
        alt: imageMatch[1],
        src: imageMatch[2]
      });
      continue;
    }

    if (trimmed.startsWith(":::info ")) {
      flushParagraph();
      flushList();
      sections.push({
        type: "callout",
        tone: "info",
        value: trimmed.replace(":::info ", "")
      });
      continue;
    }

    if (trimmed.startsWith(":::success ")) {
      flushParagraph();
      flushList();
      sections.push({
        type: "callout",
        tone: "success",
        value: trimmed.replace(":::success ", "")
      });
      continue;
    }

    if (trimmed.startsWith(":::warning ")) {
      flushParagraph();
      flushList();
      sections.push({
        type: "callout",
        tone: "warning",
        value: trimmed.replace(":::warning ", "")
      });
      continue;
    }

    paragraphBuffer.push(trimmed);
  }

  flushParagraph();
  flushList();
  flushCode();

  return sections;
}

function splitCourseContentFromSections(sections: Section[]) {
  const intro: Section[] = [];
  const steps: Array<{ title: string; sections: Section[] }> = [];
  let currentStep: { title: string; sections: Section[] } | null = null;

  for (const section of sections) {
    if (section.type === "heading" && section.value.startsWith("Bước ")) {
      if (currentStep) {
        steps.push(currentStep);
      }

      currentStep = {
        title: section.value,
        sections: []
      };
      continue;
    }

    if (currentStep) {
      currentStep.sections.push(section);
    } else {
      intro.push(section);
    }
  }

  if (currentStep) {
    steps.push(currentStep);
  }

  return { intro, steps };
}

export function LessonContent({
  courseId,
  lessonId,
  contentRevision,
  isAuthenticated = true,
  initialCompletedSteps,
  nextLessonHref,
  nextLessonTitle,
  content
}: LessonContentProps) {
  const sections = parseContent(content);
  const { intro, steps } = splitCourseContentFromSections(sections);

  if (steps.length >= 3) {
    return (
      <CourseTaskFlow
        courseId={courseId}
        lessonId={lessonId}
        contentRevision={contentRevision}
        isAuthenticated={isAuthenticated}
        initialCompletedSteps={initialCompletedSteps}
        nextLessonHref={nextLessonHref}
        nextLessonTitle={nextLessonTitle}
        intro={intro}
        steps={steps}
      />
    );
  }


  return (
    <div className="prose-lesson space-y-6">
      {sections.map((section, index) => {
        if (section.type === "heading") {
          return (
            <h2 key={`${section.type}-${index}`}>
              <InlineText text={section.value} />
            </h2>
          );
        }

        if (section.type === "paragraph") {
          return (
            <p key={`${section.type}-${index}`}>
              <InlineText text={section.value} />
            </p>
          );
        }

        if (section.type === "list") {
          return (
            <ul key={`${section.type}-${index}`}>
              {section.items.map((item, idx) => (
                <li key={`${section.type}-${index}-${idx}`}>
                  <InlineText text={item} />
                </li>
              ))}
            </ul>
          );
        }

        if (section.type === "image") {
          return (
            <figure key={`${section.type}-${index}`} className="overflow-hidden rounded-[24px] border border-white/10 bg-slate-950/70">
              <img src={section.src} alt={section.alt} loading="lazy" className="w-full object-cover" />
              <figcaption className="border-t border-white/10 px-4 py-3 text-sm text-slate-400">{section.alt}</figcaption>
            </figure>
          );
        }

        if (section.type === "callout") {
          const toneClass =
            section.tone === "success"
              ? "border-emerald-300/20 bg-emerald-300/10 text-emerald-50"
              : section.tone === "warning"
                ? "border-amber-300/20 bg-amber-300/10 text-amber-50"
                : "border-cyan-300/20 bg-cyan-300/10 text-cyan-50";

          return (
            <div key={`${section.type}-${index}`} className={`rounded-[22px] border px-4 py-4 text-sm leading-7 ${toneClass}`}>
              <InlineText text={section.value} />
            </div>
          );
        }

        return (
          <Fragment key={`${section.type}-${index}`}>
            <div className="overflow-hidden rounded-[24px] border border-white/10 bg-slate-950/80">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-xs uppercase tracking-[0.18em] text-slate-400">
                <span>Code</span>
                <span>{section.language || "plain text"}</span>
              </div>
              <pre className="overflow-x-auto px-4 py-4 text-sm leading-7 text-cyan-100">
                <code>{section.value}</code>
              </pre>
            </div>
          </Fragment>
        );
      })}
    </div>
  );
}
