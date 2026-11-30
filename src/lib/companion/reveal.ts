import type { Reply } from "./types";

/**
 * Returns the part of a reply that should be on screen when `fraction` (0–1)
 * of its voice has played. Words are weighted by length so longer words take
 * longer, matching how speech time is spent. Display order follows speech:
 * acknowledgement (safety only), tips, phrases, then the follow-up question.
 */
export function revealReply(reply: Reply, fraction: number): Reply {
  if (fraction >= 1) return reply;
  const f = Math.max(0, fraction);
  const question = reply.clarifyingQuestion ?? reply.followUp;
  const segments = [
    ...(reply.safety ? [reply.acknowledgement] : []),
    ...reply.suggestions.slice(0, 3),
    ...reply.phrases,
    question,
  ];
  const words = segments.map((s) => s.split(/\s+/).filter(Boolean));
  const total = words.flat().reduce((n, w) => n + w.length + 1, 0);
  let budget = f * total;
  const cut = words.map((ws) => {
    const out: string[] = [];
    for (const w of ws) {
      if (budget < w.length / 2 + 0.5) break; // a word appears once about half of it is spoken
      out.push(w);
      budget -= w.length + 1;
    }
    if (out.length < ws.length) budget = -1;
    return out.join(" ");
  });
  let i = 0;
  const next = () => cut[i++] ?? "";
  const acknowledgement = reply.safety ? next() : "";
  const suggestions = reply.suggestions.slice(0, 3).map(next).filter(Boolean);
  const phrases = reply.phrases.map(next).filter(Boolean);
  const q = next();
  return {
    ...reply,
    acknowledgement: reply.safety ? acknowledgement : reply.acknowledgement,
    suggestions,
    phrases,
    followUp: reply.clarifyingQuestion ? reply.followUp : q,
    clarifyingQuestion: reply.clarifyingQuestion ? q || null : null,
    askAge: false,
  };
}
