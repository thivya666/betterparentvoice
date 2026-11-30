import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AppButton } from "@/components/foundations/AppButton";
import art from "@/assets/welcome-embrace.jpg";

const STEPS = [
  { t: "Hold the microphone and talk", d: "Say what's happening, in your own words. Or type if that's easier." },
  { t: "Check your words", d: "I'll show what I heard so you can fix anything before I reply." },
  { t: "Listen and try", d: "I'll comfort you first, then share a gentle idea and words you can say to your child." },
];

/** First-opening welcome. Calls onStart when the parent is ready. */
export function WelcomeScreen({ onStart, leaving }: { onStart: () => void; leaving: boolean }) {
  const [howOpen, setHowOpen] = useState(false);
  return (
    <div className={`flex h-dvh flex-col overflow-hidden bg-calm transition-[opacity,transform] duration-500 ease-[var(--ease-out-soft)] ${leaving ? "scale-[0.98] opacity-0" : "opacity-100"}`}>
      <main className="mx-auto flex min-h-0 w-full max-w-[440px] flex-1 flex-col items-center px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] text-center">
        <div className="relative flex min-h-0 w-full flex-1 items-center justify-center">
          <div className="welcome-art relative aspect-square h-full max-h-[340px] max-w-full overflow-hidden rounded-full shadow-pearl">
            <img src={art} alt="A parent kneeling to hold their small child close" width={1024} height={1024} className="size-full object-cover" />
          </div>
        </div>
        <div className="animate-rise-in flex shrink-0 flex-col items-center gap-2 pt-[clamp(1rem,3dvh,1.75rem)]">
          <h1 className="text-[28px] font-bold leading-tight tracking-[-0.01em]">Better Parent</h1>
          <p className="font-display text-[17px] font-semibold text-brand">Your Calm Companion for Stormy Moments.</p>
          <p className="max-w-[34ch] pt-1 text-[15px] leading-relaxed text-body">
            Hard moments happen to every parent. I'm here to listen and help — never to judge.
          </p>
        </div>
        <div className="flex w-full shrink-0 flex-col items-center gap-2 pt-[clamp(1rem,3.5dvh,2rem)]">
          <AppButton size="lg" className="w-full max-w-[320px] bg-brand hover:bg-brand-secondary active:bg-foreground" onClick={onStart}>
            Start your conversation
          </AppButton>
          <button type="button" onClick={() => setHowOpen(true)} className="h-10 px-3 text-sm font-bold text-brand underline-offset-4 hover:underline">
            How it works
          </button>
        </div>
      </main>

      <Dialog open={howOpen} onOpenChange={setHowOpen}>
        <DialogContent className="rounded-xl border-0 bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl text-foreground">How it works</DialogTitle>
            <DialogDescription className="text-sm text-body">Three simple steps, whenever you need a calm moment.</DialogDescription>
          </DialogHeader>
          <ol className="flex flex-col gap-4">
            {STEPS.map((s, i) => (
              <li key={s.t} className="flex gap-3 text-left">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-soft font-display text-sm font-bold text-brand">{i + 1}</span>
                <span>
                  <span className="block font-bold text-foreground">{s.t}</span>
                  <span className="block text-sm text-body">{s.d}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="text-xs text-muted-foreground">Supportive guidance — not medical or psychological care. Your voice isn't stored.</p>
          <AppButton onClick={() => { setHowOpen(false); onStart(); }}>Start your conversation</AppButton>
        </DialogContent>
      </Dialog>
    </div>
  );
}
