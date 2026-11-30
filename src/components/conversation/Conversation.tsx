import { Check, Copy, LifeBuoy, Volume2 } from "lucide-react";
import { useState } from "react";
import { revealReply } from "@/lib/companion/reveal";
import type { Reply, Turn } from "@/lib/companion/types";
import { cn } from "@/lib/utils";

export function SuggestedPhrase({ text, onPlay }: { text: string; onPlay?: (t: string) => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <figure className="group flex items-start gap-2 rounded-2xl bg-card/80 py-3 pl-4 pr-2 shadow-1">
      <blockquote className="flex-1 font-display text-[17px] font-semibold leading-snug text-foreground">“{text}”</blockquote>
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

const LABEL = "text-[12px] font-bold uppercase tracking-[0.1em] text-muted-foreground";

export function AIResponse({ reply: full, demo, compact, reveal, onPlayPhrase, onChip, onOpenSafety }: { reply: Reply; demo: boolean; compact?: boolean; reveal?: number; onPlayPhrase?: (t: string) => void; onChip?: (t: string) => void; onOpenSafety?: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const revealing = reveal !== undefined && reveal < 1;
  const reply = revealing ? revealReply(full, reveal) : full;
  const question = reply.clarifyingQuestion ?? reply.followUp;
  const short = compact && !expanded;
  return (
    <article className="flex flex-col gap-4" aria-label="Better Parent's reply">
      {demo ? <span className="self-start rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-bold text-brand">Demo — sample reply, not live AI</span> : null}
      {reply.safety ? <p className="text-body-lg text-body">{reply.acknowledgement}</p> : null}
      {reply.safety ? (
        <button type="button" onClick={onOpenSafety} className="flex items-center gap-3 rounded-2xl bg-primary px-4 py-3 text-left text-[15px] font-bold text-primary-foreground shadow-1 hover:bg-primary-glow">
          <LifeBuoy className="size-5 shrink-0" /> Talk to a real person now — see helpline numbers
        </button>
      ) : null}
      {reply.suggestions.length || reply.phrases.length ? (
        <section className="flex flex-col gap-3">
          <h3 className={LABEL} style={{ fontFamily: "var(--font-sans)" }}>{reply.safety ? "Right now" : "Try this"}</h3>
          {!short && reply.suggestions.length ? (
            <ul className="flex flex-col gap-1.5">
              {reply.suggestions.slice(0, 3).map((s) => (
                <li key={s} className="flex gap-3 text-[15px] leading-relaxed text-body">
                  <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  {s}
                </li>
              ))}
            </ul>
          ) : null}
          {reply.phrases.length ? (
            <div className="flex flex-col gap-2 rounded-3xl bg-brand-soft/60 p-3">
              <p className="px-1 text-[13px] font-bold text-brand">You could say</p>
              {reply.phrases.map((p) => (
                <SuggestedPhrase key={p} text={p} {...(onPlayPhrase ? { onPlay: onPlayPhrase } : {})} />
              ))}
            </div>
          ) : null}
        </section>
      ) : null}
      {!short && question ? <p className="text-[15px] font-semibold text-brand">{question}</p> : null}
      {compact && !revealing ? (
        <button type="button" onClick={() => setExpanded((e) => !e)} className="self-start text-sm font-bold text-brand underline-offset-4 hover:underline">
          {expanded ? "Show less" : "Show more"}
        </button>
      ) : null}
      {!compact && reply.askAge && onChip ? (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Child's age">
          {["2", "3", "4", "5", "6+"].map((a) => (
            <button key={a} type="button" onClick={() => onChip(`My child is ${a} years old.`)} className="h-11 min-w-11 rounded-full bg-card px-4 text-sm font-bold text-brand shadow-1 hover:bg-brand-soft">
              {a}
            </button>
          ))}
          <button type="button" onClick={() => onChip("I'd rather not say their age.")} className="h-11 rounded-full px-3 text-sm font-semibold text-muted-foreground hover:text-brand">
            Skip
          </button>
        </div>
      ) : null}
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
      {slow ? <span>Still thinking — thanks for your patience…</span> : <span className="sr-only">Responding</span>}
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
  revealId,
  revealProgress,
}: {
  revealId?: string | null;
  revealProgress?: number;
  turns: Turn[];
  pending: boolean;
  slow: boolean;
  onPlayPhrase?: (t: string) => void;
  onChip?: (t: string) => void;
  onOpenSafety?: () => void;
}) {
  const lastCompanion = [...turns].reverse().find((t) => t.role === "companion")?.id;
  return (
    <ol className="flex flex-col gap-6" aria-live="polite">
      {turns.map((t) =>
        t.role === "parent" ? (
          <li key={t.id} data-turn={t.id} className="border-l-2 border-primary/40 pl-4">
            <span className="text-[12px] font-bold uppercase tracking-[0.1em] text-muted-foreground">You said</span>
            <p className="pt-1 text-[15px] italic leading-relaxed text-body">“{t.text}”</p>
          </li>
        ) : (
          <li key={t.id} data-turn={t.id} className={cn("scroll-mt-[300px] lg:scroll-mt-20", t.id === lastCompanion && "animate-rise-in")}>
            <AIResponse
              reply={t.reply}
              demo={t.demo}
              compact={t.id !== lastCompanion}
              {...(t.id === revealId && revealProgress !== undefined ? { reveal: revealProgress } : {})}
              {...(onPlayPhrase ? { onPlayPhrase } : {})}
              {...(t.id === lastCompanion && onChip ? { onChip } : {})}
              {...(onOpenSafety ? { onOpenSafety } : {})}
            />
          </li>
        ),
      )}
      {pending || (revealId && (revealProgress ?? 0) === 0) ? (
        <li>
          <ProcessingIndicator slow={slow} />
        </li>
      ) : null}
    </ol>
  );
}
