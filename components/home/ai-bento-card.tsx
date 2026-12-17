"use client";

import { ArrowRight, Sparkles } from "lucide-react";

const SAMPLE_QUESTIONS = [
  "Tôi chưa biết code, bắt đầu từ đâu?",
  "Muốn làm web bán hàng lưu Google Sheets?",
  "Lỗi cài Git hoặc Node.js trên Windows?"
];

export function AiBentoCard() {
  function openWithPrompt(prompt?: string) {
    window.dispatchEvent(new CustomEvent("open-ai-assistant", { detail: { prompt } }));
  }

  return (
    <div className="bento-card relative flex flex-col justify-between overflow-hidden rounded-[30px] p-6 lg:col-span-5">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d97757]/35 bg-[#d97757]/14 px-3 py-1 text-xs font-medium text-[#f5beaa]">
            <Sparkles className="h-3.5 w-3.5" />
            AI Mentor 24/7
          </span>
          <span className="text-xs text-[#9c8e80]">Tích hợp sẵn</span>
        </div>

        <div>
          <h2 className="font-editorial text-2xl font-medium text-[#fff9f2]">
            Bí bước nào, hỏi Trợ lý AI ngay bước đó
          </h2>
          <p className="mt-2 text-sm leading-7 text-[#b5a89a]">
            Tự động gợi ý lộ trình khóa học phù hợp, giải thích lệnh CMD/Git và hỗ trợ gỡ lỗi trong suốt quá trình thực hành.
          </p>
        </div>

        <div className="space-y-2 pt-1">
          {SAMPLE_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => openWithPrompt(q)}
              className="flex w-full items-center justify-between rounded-2xl border border-[#f5efe6]/10 bg-[#181512]/80 px-4 py-2.5 text-left text-xs text-[#e8dfd3] transition hover:border-[#d97757]/40 hover:bg-[#26201c]"
            >
              <span>“{q}”</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#d97757]" />
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => openWithPrompt()}
        className="btn-terracotta mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold"
      >
        <Sparkles className="h-4 w-4" />
        Mở khung chat Trợ lý AI
      </button>
    </div>
  );
}
