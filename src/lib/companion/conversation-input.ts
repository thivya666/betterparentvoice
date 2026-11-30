import type { HistoryItem } from "./types";

/** Forward the ordered tab history as model messages; never substitute demo content. */
export function buildConversationInput(history: HistoryItem[], message: string) {
  return [
    ...history.map((item) => ({
      role: item.role === "parent" ? ("user" as const) : ("assistant" as const),
      content: item.text,
    })),
    { role: "user" as const, content: message },
  ];
}
