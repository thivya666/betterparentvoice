export type Reply = {
  acknowledgement: string;
  suggestions: string[];
  phrases: string[];
  followUp: string;
  clarifyingQuestion: string | null;
  askAge: boolean;
  safety: boolean;
  spoken: string;
};

export type Turn =
  | { id: string; role: "parent"; text: string }
  | { id: string; role: "companion"; reply: Reply; demo: boolean };

export type Summary = {
  keySuggestion: string;
  phrases: string[];
  reflection: string;
  safety: boolean;
};

export type HistoryItem = { role: "parent" | "companion"; text: string };

export const MAX_TRANSCRIPT = 1000;
export const MAX_TURNS = 20;
export const MAX_RECORDING_MS = 90_000;
export const WARN_RECORDING_MS = 75_000;

/** Keep the takeaway small: at most three phrases, one key suggestion. */
export function normalizeSummary(s: Summary): Summary {
  return {
    keySuggestion: s.keySuggestion.trim(),
    phrases: s.phrases.map((p) => p.trim()).filter(Boolean).slice(0, 3),
    reflection: s.reflection.trim(),
    safety: s.safety,
  };
}

/** One or two suggestions and up to three phrases per reply. */
export function normalizeReply(r: Reply): Reply {
  return {
    ...r,
    suggestions: r.suggestions.filter(Boolean).slice(0, 2),
    phrases: r.phrases.filter(Boolean).slice(0, 3),
  };
}

export function replyToText(r: Reply): string {
  return [r.acknowledgement, ...r.suggestions, ...r.phrases.map((p) => `"${p}"`), r.clarifyingQuestion ?? r.followUp]
    .filter(Boolean)
    .join(" ");
}
