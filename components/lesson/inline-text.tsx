import { Fragment } from "react";

const TOKEN_REGEX = /(\*\*[^*]+\*\*|`[^`]+`|https?:\/\/[^\s)<>]+)/g;

export function InlineText({ text }: { text: string }) {
  const parts = text.split(TOKEN_REGEX);

  return (
    <>
      {parts.map((part, index) => {
        if (!part) {
          return null;
        }

        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
          return (
            <strong key={index} className="font-semibold text-white">
              {part.slice(2, -2)}
            </strong>
          );
        }

        if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
          return (
            <code
              key={index}
              className="rounded-md border border-[#f5efe6]/12 bg-[#161311]/90 px-1.5 py-0.5 font-mono text-[0.9em] text-[#f5beaa]"
            >
              {part.slice(1, -1)}
            </code>
          );
        }

        if (part.startsWith("http://") || part.startsWith("https://")) {
          const cleaned = part.replace(/[.,;:!?]+$/, "");
          const trailing = part.slice(cleaned.length);
          return (
            <Fragment key={index}>
              <a
                href={cleaned}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#e89578] underline decoration-[#d97757]/45 underline-offset-4 transition hover:text-[#f5beaa]"
              >
                {cleaned}
              </a>
              {trailing}
            </Fragment>
          );
        }

        return <Fragment key={index}>{part}</Fragment>;
      })}
    </>
  );
}
