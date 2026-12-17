type WatermarkProps = {
  email: string;
};

export function Watermark({ email }: WatermarkProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed bottom-5 left-5 z-20 select-none rounded-full border border-[#d97757]/20 bg-[#d97757]/8 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#9c8e80] opacity-70 backdrop-blur-sm"
    >
      {email}
    </div>
  );
}
