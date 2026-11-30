/** Very soft, low-contrast organic blob waves behind the voice screens. */
export function BlobBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
      <svg className="absolute -left-1/4 -top-24 w-[150%] max-w-none opacity-70 animate-blob-drift" viewBox="0 0 600 300" preserveAspectRatio="none">
        <path d="M0 120 C 90 40 190 200 300 120 S 480 30 600 110 L600 0 L0 0 Z" fill="var(--blob-1)" />
        <path d="M0 170 C 120 90 220 230 340 160 S 520 90 600 170 L600 0 L0 0 Z" fill="var(--blob-2)" />
      </svg>
      <svg className="absolute -bottom-20 -right-1/4 w-[150%] max-w-none opacity-80 animate-blob-drift [animation-delay:-9s]" viewBox="0 0 600 300" preserveAspectRatio="none">
        <path d="M0 160 C 110 230 230 80 330 150 S 510 240 600 160 L600 300 L0 300 Z" fill="var(--blob-2)" />
        <path d="M0 210 C 140 150 250 270 380 210 S 530 170 600 220 L600 300 L0 300 Z" fill="var(--blob-1)" />
      </svg>
      <div className="absolute left-[-20%] top-[38%] size-[70vw] max-w-[420px] rounded-[58%_42%_63%_37%/45%_55%_45%_55%] bg-[var(--blob-1)] blur-2xl opacity-60" />
      <div className="absolute right-[-15%] top-[22%] size-[55vw] max-w-[340px] rounded-[40%_60%_45%_55%/60%_40%_60%_40%] bg-[var(--blob-2)] blur-2xl opacity-50" />
    </div>
  );
}
