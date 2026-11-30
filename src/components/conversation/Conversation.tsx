import { Check, Copy, LifeBuoy, Volume2 } from "lucide-react";
import { useState } from "react";
import type { Reply, Turn } from "@/lib/companion/types";
import { cn } from "@/lib/utils";

export function SuggestedPhrase({ text, onPlay }: { text: string; onPlay?: (t: string) => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <figure className="group flex items-start gap-3 rounded-lg bg-brand-soft px-4 py-3">
      <blockquote className="flex-1 font-display text-base font-semibold leading-snug text-foreground">“{text}”</blockquote>
      <div className="flex shrink-0 gap-1">
        {onPlay ? (
          <button type="button" onClick={() => onPlay(text)} aria-label={`Play phrase: ${text}`} className="grid size-9 place-items-center rounded-full text-brand hover:bg-card">
            <Volume2 className="size-4" />
          </button>
        ) : null}
        <button
          type="button"
          aria-label={copied ? "Copied" : `Copy phrase: ${text}`}
          onClick={() => {
            void navigator.clipboard?.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          }}
          className="grid size-9 place-items-center rounded-full text-brand hover:bg-card"
        >
          {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
        </button>
      </div>
    </figure>
  );
}

export function AIResponse({ reply, demo, onPlayPhrase, onChip, onOpenSafety }: { reply: Reply; demo: boolean; onPlayPhrase?: (t: string) => void; onChip?: (t: string) => void; onOpenSafety?: () => void }) {
  return (
    <article className="flex flex-col gap-5" aria-label="Better Parent's reply">
      <p className="text-body-lg text-foreground">{reply.acknowledgement}</p>
      {reply.safety ? (
        <button type="button" onClick={onOpenSafety} className="flex items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-left font-bold text-destructive">
          <LifeBuoy className="size-5 shrink-0" /> Talk to a real person now — see helpline numbers
        </button>
      ) : null}
      {reply.suggestions.length ? (
        <section className="flex flex-col gap-2">
          <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground" style={{ fontFamily: "var(--font-sans)" }}>
            {reply.safety ? "Right now" : "Try this"}
          </h3>
          <ul className="flex flex-col gap-2">
            {reply.suggestions.map((s) => (
              <li key={s} className="flex gap-3 text-base leading-relaxed">
                <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" />
                {s}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {reply.phrases.length ? (
        <section className="flex flex-col gap-2">
          <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground" style={{ fontFamily: "var(--font-sans)" }}>
            You could say
          </h3>
          {reply.phrases.map((p) => (
            <SuggestedPhrase key={p} text={p} {...(onPlayPhrase ? { onPlay: onPlayPhrase } : {})} />
          ))}
        </section>
      ) : null}
      <p className="font-semibold text-brand">{reply.clarifyingQuestion ?? reply.followUp}</p>
      {reply.askAge && onChip ? (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Child's age">
          {["2", "3", "4", "5", "6+"].map((a) => (
            <button key={a} type="button" onClick={() => onChip(`My child is ${a} years old.`)} className="h-9 rounded-full border border-border-strong bg-card px-4 text-sm font-bold text-brand hover:bg-brand-soft">
              {a}
            </button>
          ))}
          <button type="button" onClick={() => onChip("I'd rather not say their age.")} className="h-9 rounded-full px-3 text-sm font-semibold text-muted-foreground hover:text-brand">
            Skip
          </button>
        </div>
      ) : null}
      {demo ? <p className="text-xs font-semibold text-muted-foreground">Demo — sample reply, not live AI</p> : null}
    </article>
  );
}

export function ProcessingIndicator({ slow }: { slow: boolean }) {
  return (
    <div className="flex items-center gap-3 text-muted-foreground" role="status" aria-live="polite">
      <span className="flex gap-1" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className="animate-dot size-2 rounded-full bg-primary" style={{ animationDelay: `${i * 160}ms` }} />
        ))}
      </span>
      <span>{slow ? "Still thinking — thanks for your patience…" : "Taking that in…"}</span>
    </div>
  );
}

export function ConversationTimeline({
  turns,
  pending,
  slow,
  onPlayPhrase,
  onChip,
  onOpenSafety,
}: {
  turns: Turn[];
  pending: boolean;
  slow: boolean;
  onPlayPhrase?: (t: string) => void;
  onChip?: (t: string) => void;
  onOpenSafety?: () => void;
}) {
  const lastCompanion = [...turns].reverse().find((t) => t.role === "companion")?.id;
  return (
    <ol className="flex flex-col gap-8" aria-live="polite">
      {turns.map((t) =>
        t.role === "parent" ? (
          <li key={t.id} className="flex flex-col items-end gap-1">
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">You</span>
            <p className="max-w-[85%] rounded-lg rounded-tr-sm bg-card px-4 py-3 text-right shadow-1">{t.text}</p>
          </li>
        ) : (
          <li key={t.id} className={cn("border-l-2 border-border pl-5", t.id === lastCompanion && "border-primary")}>
            <AIResponse
              reply={t.reply}
              demo={t.demo}
              {...(onPlayPhrase ? { onPlayPhrase } : {})}
              {...(t.id === lastCompanion && onChip ? { onChip } : {})}
              {...(onOpenSafety ? { onOpenSafety } : {})}
            />
          </li>
        ),
      )}
      {pending ? (
        <li className="border-l-2 border-primary pl-5">
          <ProcessingIndicator slow={slow} />
        </li>
      ) : null}
    </ol>
  );
}
