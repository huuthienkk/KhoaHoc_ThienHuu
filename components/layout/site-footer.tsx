import Link from "next/link";
import { Sparkles } from "lucide-react";

type SiteFooterProps = {
  compact?: boolean;
};

export function SiteFooter({ compact = false }: SiteFooterProps) {
  return (
    <footer className="border-t border-[#f5efe6]/10 bg-[#14110f]/80 backdrop-blur-xl">
      <div
        className={`mx-auto flex max-w-7xl flex-col gap-6 px-6 ${compact ? "py-6" : "py-10"} lg:flex-row lg:items-end lg:justify-between`}
      >
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#fff9f2]">
            <Sparkles className="h-4 w-4 text-[#d97757]" />
            thienhuu Academy
          </div>
          <p className="max-w-xl text-sm leading-7 text-[#9c8e80]">
            Nền tảng học thực hành từng bước với AI dành cho người mới bắt đầu — bài đọc rõ ràng, đồng bộ tiến độ và có trợ lý AI hỗ trợ xuyên suốt.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 text-sm text-[#b5a89a]">
          <Link
            href="/"
            className="rounded-xl border border-[#f5efe6]/10 bg-[#f5efe6]/[0.04] px-3.5 py-2 transition hover:border-[#d97757]/35 hover:text-[#fff9f2]"
          >
            Trang chủ
          </Link>
          <Link
            href="/courses"
            className="rounded-xl border border-[#f5efe6]/10 bg-[#f5efe6]/[0.04] px-3.5 py-2 transition hover:border-[#d97757]/35 hover:text-[#fff9f2]"
          >
            Khóa học
          </Link>
          <Link
            href="/profile"
            className="rounded-xl border border-[#f5efe6]/10 bg-[#f5efe6]/[0.04] px-3.5 py-2 transition hover:border-[#d97757]/35 hover:text-[#fff9f2]"
          >
            Hồ sơ
          </Link>
        </div>
      </div>
    </footer>
  );
}
