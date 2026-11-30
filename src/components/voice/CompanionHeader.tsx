import { ArrowLeft, Info, LifeBuoy } from "lucide-react";
import avatar from "@/assets/companion-avatar.jpg";

export function CompanionHeader({ status, onBack, onHelp, onInfo, badge }: { status: string; onBack?: () => void; onHelp: () => void; onInfo: () => void; badge?: string | null }) {
  return (
    <header className="sticky top-0 z-20 pt-[env(safe-area-inset-top)] border-b border-border/70 bg-background-subtle/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 sm:h-16 w-full max-w-[720px] items-center gap-3 px-4 sm:px-6">
        {onBack ? (
          <button type="button" onClick={onBack} aria-label="Start over" className="-ml-1 grid size-9 place-items-center rounded-full text-foreground hover:bg-brand-soft">
            <ArrowLeft className="size-5" />
          </button>
        ) : null}
        <img src={avatar} alt="" width={40} height={40} className="size-9 sm:size-10 shrink-0 rounded-full object-cover ring-2 ring-card shadow-1" />
        <div className="min-w-0 flex-1">
          <p className="font-display text-base font-bold leading-tight text-foreground">Calm Companion</p>
          <p className="truncate text-xs text-muted-foreground" aria-live="polite">
            {status}
            {badge ? <span className="ml-2 rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-bold text-brand">{badge}</span> : null}
          </p>
        </div>
        <button type="button" onClick={onHelp} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary px-3 text-[13px] font-bold text-primary-foreground shadow-1 hover:opacity-90">
          <LifeBuoy className="size-4" /> Help
        </button>
        <button type="button" onClick={onInfo} aria-label="About and settings" className="grid size-9 place-items-center rounded-full text-brand hover:bg-brand-soft">
          <Info className="size-5" />
        </button>
      </div>
    </header>
  );
}
