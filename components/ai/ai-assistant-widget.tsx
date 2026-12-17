"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, Loader2, RotateCcw, Send, Sparkles, X } from "lucide-react";

import { InlineText } from "@/components/lesson/inline-text";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  suggestedCourseSlug?: string;
};

const WELCOME_MSG: ChatMessage = {
  id: "welcome",
  role: "assistant",
  text: "Chào bạn! Mình là Trợ lý AI của **thienhuu Academy**. Bạn cần chọn lộ trình khóa học, giải thích bước thực hành hay gỡ lỗi cài đặt (`Node`, `Git`, `Vercel`, `Firebase`) cứ hỏi mình nhé."
};

export function AiAssistantWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiMode, setAiMode] = useState<"gemini" | "assistant">("assistant");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MSG]);
  const listRef = useRef<HTMLDivElement>(null);

  const quickPrompts = useMemo(() => {
    if (pathname.startsWith("/courses/")) {
      return [
        "Lỗi 'git' is not recognized sửa sao?",
        "CMD báo không nhận lệnh node thì làm sao?",
        "Gắn tên miền riêng trên Vercel cần bản ghi nào?",
        "Giải thích ngắn gọn bước đang học"
      ];
    }
    if (pathname.startsWith("/profile")) {
      return [
        "Sau Khóa 1 nên học tiếp khóa nào?",
        "Làm sao gắn link website vào hồ sơ?",
        "Khóa Web App Firebase 0đ học gì?"
      ];
    }
    return [
      "Người mới chưa biết code nên học khóa nào?",
      "Khóa bán hàng lưu Google Sheets 0đ học gì?",
      "Lỗi 'git' is not recognized sửa sao?",
      "Làm sao gắn tên miền riêng trên Vercel?"
    ];
  }, [pathname]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) {
      return;
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed
    };

    const historySnapshot = messages
      .filter((m) => m.id !== "welcome")
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, pathname, history: historySnapshot })
      });
      const data = (await res.json()) as {
        reply?: string;
        error?: string;
        mode?: "gemini" | "assistant";
        suggestedCourseSlug?: string;
      };

      if (data.mode) {
        setAiMode(data.mode);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: data.reply || data.error || "Mình chưa xử lý được câu hỏi này, bạn thử lại nhé.",
          suggestedCourseSlug: data.suggestedCourseSlug
        }
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: "Không kết nối được tới máy chủ. Bạn kiểm tra mạng rồi thử lại nhé."
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function copyMessage(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1600);
    } catch {
      // Ignore clipboard failure
    }
  }

  useEffect(() => {
    function handleOpenEvent(event: Event) {
      const custom = event as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom.detail?.prompt) {
        void sendMessage(custom.detail.prompt);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    window.addEventListener("open-ai-assistant", handleOpenEvent);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("open-ai-assistant", handleOpenEvent);
      window.removeEventListener("keydown", handleKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, messages]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  return (
    <>
      {open && (
        <div className="fixed bottom-20 right-5 z-50 flex h-[540px] max-h-[80vh] w-[400px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-[28px] border border-[#f5efe6]/15 bg-[#1b1714]/98 shadow-[0_28px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-[#f5efe6]/10 bg-[#231e1a] px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#d97757]/20 text-[#e89578] ring-1 ring-[#d97757]/40">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-[#fff9f2]">Trợ lý AI Học Tập</p>
                  <span className="rounded-full border border-[#d97757]/30 bg-[#d97757]/12 px-2 py-0.5 text-[10px] font-medium text-[#f5beaa]">
                    {aiMode === "gemini" ? "Gemini" : "24/7"}
                  </span>
                </div>
                <p className="text-[11px] text-[#9c8e80]">Nhớ ngữ cảnh · Gỡ lỗi & gợi ý lộ trình</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={() => setMessages([WELCOME_MSG])}
                  title="Làm mới cuộc trò chuyện"
                  aria-label="Làm mới cuộc trò chuyện"
                  className="rounded-xl border border-[#f5efe6]/10 bg-[#f5efe6]/5 p-1.5 text-[#b5a89a] transition hover:text-[#fff9f2]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Đóng trợ lý AI"
                className="rounded-xl border border-[#f5efe6]/10 bg-[#f5efe6]/5 p-1.5 text-[#b5a89a] transition hover:text-[#fff9f2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-6 ${
                    msg.role === "user"
                      ? "bg-[#d97757] text-[#fff9f2]"
                      : "border border-[#f5efe6]/10 bg-[#26211d] text-[#ebe2d6]"
                  }`}
                >
                  <InlineText text={msg.text} />

                  {msg.role === "assistant" && msg.id !== "welcome" && (
                    <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#f5efe6]/10 pt-2">
                      {msg.suggestedCourseSlug ? (
                        <Link
                          href={`/courses/${msg.suggestedCourseSlug}`}
                          onClick={() => setOpen(false)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#e89578] hover:underline"
                        >
                          Mở khóa học gợi ý
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      ) : (
                        <span />
                      )}
                      <button
                        type="button"
                        onClick={() => void copyMessage(msg.id, msg.text)}
                        className="inline-flex items-center gap-1 text-[11px] text-[#9c8e80] transition hover:text-[#e89578]"
                      >
                        {copiedId === msg.id ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                        {copiedId === msg.id ? "Đã copy" : "Copy"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="inline-flex items-center gap-2 rounded-2xl border border-[#f5efe6]/10 bg-[#26211d] px-4 py-2.5 text-xs text-[#b5a89a]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#d97757]" />
                Đang phân tích câu hỏi...
              </div>
            )}
          </div>

          {messages.length <= 2 && (
            <div className="flex flex-wrap gap-1.5 border-t border-[#f5efe6]/8 px-4 py-2.5">
              {quickPrompts.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void sendMessage(q)}
                  className="rounded-full border border-[#d97757]/25 bg-[#d97757]/10 px-3 py-1 text-left text-[11px] text-[#f3c5b3] transition hover:bg-[#d97757]/20"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-[#f5efe6]/10 bg-[#181512] p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Hỏi lỗi cài đặt hoặc chọn khóa học..."
              className="flex-1 rounded-xl border border-[#f5efe6]/10 bg-[#241f1b] px-3.5 py-2.5 text-sm text-[#fff9f2] outline-none placeholder:text-[#86796c] focus:border-[#d97757]/50"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Gửi câu hỏi"
              className="btn-terracotta inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="btn-terracotta fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold shadow-[0_14px_34px_rgba(217,119,87,0.38)]"
      >
        <Sparkles className="h-4 w-4" />
        <span>{open ? "Ẩn Trợ lý AI" : "Trợ lý AI"}</span>
      </button>
    </>
  );
}
