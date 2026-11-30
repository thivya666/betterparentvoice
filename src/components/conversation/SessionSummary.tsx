import { Copy, LifeBuoy } from "lucide-react";
import { useState } from "react";
import { AppButton } from "@/components/foundations/AppButton";
import type { Summary } from "@/lib/companion/types";
import { SuggestedPhrase } from "./Conversation";

export function summaryToText(s: Summary): string {
  return [`Key suggestion: ${s.keySuggestion}`, ...(s.phrases.length ? ["Phrases to try:", ...s.phrases.map((p) => `• "${p}"`)] : []), "", s.reflection].join("\n");
}

export function SessionSummary({ summary, onOpenSafety }: { summary: Summary; onOpenSafety: () => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <section aria-labelledby="summary-title" className="flex flex-col gap-5 rounded-lg bg-card p-5 shadow-1 sm:p-6">
      <h2 id="summary-title" className="text-xl font-semibold">Your takeaway</h2>
      <div className="flex flex-col gap-1">
        <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground" style={{ fontFamily: "var(--font-sans)" }}>Key suggestion</h3>
        <p className="text-body-lg text-foreground">{summary.keySuggestion}</p>
      </div>
      {summary.phrases.length ? (
        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground" style={{ fontFamily: "var(--font-sans)" }}>Phrases to try</h3>
          {summary.phrases.map((p) => <SuggestedPhrase key={p} text={p} />)}
        </div>
      ) : null}
      {summary.safety ? (
        <AppButton variant="secondary" onClick={onOpenSafety} className="self-start">
          <LifeBuoy /> Support and helplines
        </AppButton>
      ) : null}
      <p className="font-display text-base font-semibold italic text-brand">{summary.reflection}</p>
      <AppButton
        variant="tertiary"
        size="sm"
        className="self-start px-0"
        onClick={() => {
          void navigator.clipboard?.writeText(summaryToText(summary));
          setCopied(true);
        }}
      >
        <Copy /> {copied ? "Copied" : "Copy summary"}
      </AppButton>
    </section>
  );
}
