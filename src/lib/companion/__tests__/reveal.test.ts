import { describe, expect, it } from "vitest";
import { revealReply } from "../reveal";
import type { Reply } from "../types";

const reply: Reply = {
  acknowledgement: "That sounds hard.",
  suggestions: ["Take one slow breath first", "Kneel down to her level"],
  phrases: ["You really wanted that"],
  followUp: "How did she respond?",
  clarifyingQuestion: null,
  askAge: false,
  safety: false,
  spoken: "x",
};

describe("revealReply follows voice progress", () => {
  it("shows nothing before speech starts", () => {
    const r = revealReply(reply, 0);
    expect(r.suggestions).toEqual([]);
    expect(r.phrases).toEqual([]);
    expect(r.followUp).toBe("");
  });
  it("shows the first tip partway, nothing later yet", () => {
    const r = revealReply(reply, 0.2);
    expect(r.suggestions.length).toBe(1);
    expect("Take one slow breath first".startsWith(r.suggestions[0] ?? "?")).toBe(true);
    expect(r.phrases).toEqual([]);
  });
  it("shows everything when speech finishes", () => {
    expect(revealReply(reply, 1)).toEqual(reply);
  });
});
