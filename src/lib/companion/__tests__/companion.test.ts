import { describe, expect, it } from "vitest";
import { demoReply } from "../demo";
import { transition } from "../machine";
import { detectSafetyRisk } from "../safety";
import { normalizeReply, normalizeSummary, replyToText } from "../types";
import { buildConversationInput } from "../conversation-input";

describe("state machine", () => {
  it("lets the parent cancel while a reply is being prepared", () => {
    expect(transition("processing", { type: "TYPE" })).toBe("typing");
  });
  it("lets the parent retry the microphone after denying it", () => {
    expect(transition("error", { type: "START" })).toBe("requesting_permission");
  });
  it("goes from recording through transcript confirmation to processing", () => {
    let p = transition("idle", { type: "START" });
    expect(p).toBe("requesting_permission");
    p = transition(p, { type: "PERMISSION_GRANTED" });
    expect(p).toBe("recording");
    p = transition(p, { type: "STOP_RECORDING" });
    p = transition(p, { type: "TRANSCRIBED" });
    expect(p).toBe("transcript_ready");
    expect(transition(p, { type: "SEND" })).toBe("processing");
  });
  it("lets the parent interrupt the spoken reply to talk again", () => {
    expect(transition("speaking", { type: "INTERRUPT" })).toBe("requesting_permission");
  });
  it("offers typing when the mic is denied", () => {
    expect(transition("permission_denied", { type: "TYPE" })).toBe("typing");
  });
  it("never traps the parent in an error", () => {
    expect(transition("error", { type: "TYPE" })).toBe("typing");
    expect(transition("error", { type: "SEND" })).toBe("processing");
    expect(transition("error", { type: "CANCEL" })).toBe("idle");
  });
});

describe("safety check", () => {
  it("flags a parent who fears hurting their child", () => {
    expect(detectSafetyRisk("I'm scared I'll hurt him, I'm going to shake the baby")).toBe(true);
  });
  it("flags self-harm", () => {
    expect(detectSafetyRisk("I don't want to live anymore")).toBe(true);
  });
  it("does not flag an ordinary tantrum", () => {
    expect(detectSafetyRisk("He won't leave the playground and he's screaming")).toBe(false);
  });
  it("demo mode answers a risk with a safety reply", () => {
    expect(demoReply("I want to hit my son so badly").safety).toBe(true);
  });
});

describe("reply and summary size", () => {
  it("keeps at most two suggestions and two phrases per reply", () => {
    const r = normalizeReply({ acknowledgement: "a", suggestions: ["1", "2", "3"], phrases: ["a", "b", "c", "d"], followUp: "f", clarifyingQuestion: null, askAge: false, safety: false, spoken: "s" });
    expect(r.suggestions).toHaveLength(2);
    expect(r.phrases).toHaveLength(2);
  });
  it("keeps at most three phrases in the summary", () => {
    expect(normalizeSummary({ keySuggestion: "k", phrases: ["a", "b", "c", "d"], reflection: "r", safety: false }).phrases).toHaveLength(3);
  });
});

describe("contextual parenting replies", () => {
  const reply = { acknowledgement: "That sounds exhausting.", suggestions: ["Pause before you respond."], phrases: ["Bedtime is still bedtime."], followUp: "What happened next?", clarifyingQuestion: null, askAge: false, safety: false, spoken: "That sounds exhausting. Pause before you respond." };

  it("preserves the child's age, previous guidance and real follow-up in order", () => {
    expect(buildConversationInput([
      { role: "parent", text: "My 3 year old is crying at bedtime." },
      { role: "companion", text: replyToText(reply) },
    ], "I tried that and she is still crying.")).toEqual([
      { role: "user", content: "My 3 year old is crying at bedtime." },
      { role: "assistant", content: replyToText(reply) },
      { role: "user", content: "I tried that and she is still crying." },
    ]);
  });

  it("uses only the age clarification when it is needed, not a second follow-up", () => {
    const result = normalizeReply({ ...reply, askAge: true, clarifyingQuestion: "How old is your child?" });
    expect(result.clarifyingQuestion).toBe("How old is your child?");
    expect(result.followUp).toBe("");
    expect(result.askAge).toBe(true);
  });

  it("does not repeat the same action or phrase across structured fields", () => {
    const result = normalizeReply({ ...reply, suggestions: [" Pause before you respond. ", "Pause before you respond."], phrases: ["Pause before you respond.", "Bedtime is still bedtime.", "Bedtime is still bedtime."] });
    expect(result.suggestions).toEqual(["Pause before you respond."]);
    expect(result.phrases).toEqual(["Bedtime is still bedtime."]);
  });

  it("preserves a safety concern in follow-up context", () => {
    expect(replyToText({ ...reply, safety: true })).toContain("[Safety concern raised in this turn.]");
  });
});
