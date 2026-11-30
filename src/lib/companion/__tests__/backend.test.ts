import { beforeEach, describe, expect, it, vi } from "vitest";

const { streamResponse } = vi.hoisted(() => ({ streamResponse: vi.fn() }));

vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let validate = (data: unknown): unknown => data;
    const builder = {
      inputValidator: (validator: (data: unknown) => unknown) => { validate = validator; return builder; },
      handler: (handler: (input: { data: unknown }) => Promise<unknown>) => (input: { data: unknown }) => handler({ data: validate(input.data) }),
    };
    return builder;
  },
}));
vi.mock("@lovable.dev/ai-gateway", async (importOriginal) => ({
  ...await importOriginal<typeof import("@lovable.dev/ai-gateway")>(),
  streamResponse,
}));

import { respondToParent } from "../companion.functions";

const generatedReply = { acknowledgement: "That sounds exhausting.", suggestions: ["Lower your voice and pause.", "Keep bedtime steady with one small choice."], phrases: ["Would you like this book or that one?"], followUp: "", clarifyingQuestion: null, askAge: false, safety: false, spoken: "That sounds exhausting. Lower your voice and pause. Keep bedtime steady with one small choice. You could say: Would you like this book or that one?" };

async function* completedStream() {
  const json = JSON.stringify(generatedReply);
  yield { type: "response.output_text.delta", delta: json.slice(0, 45) };
  yield { type: "response.output_text.delta", delta: json.slice(45) };
  yield { type: "response.completed" };
}

describe("live backend contract (SDK mocked, not live inference)", () => {
  beforeEach(() => { streamResponse.mockReset(); streamResponse.mockResolvedValue(completedStream()); });

  it("sends real parent input and ordered context and returns the generated stream result", async () => {
    const history = [{ role: "parent" as const, text: "My child is 3." }, { role: "companion" as const, text: "What is happening at bedtime?" }];
    const result = await respondToParent({ data: { history, message: "She screams when I turn off the light." } });
    expect(streamResponse).toHaveBeenCalledWith(expect.objectContaining({
      model: "openai/gpt-6-astra",
      input: [{ role: "user", content: "My child is 3." }, { role: "assistant", content: "What is happening at bedtime?" }, { role: "user", content: "She screams when I turn off the light." }],
    }));
    expect(result).toEqual(generatedReply);
  });

  it("rejects an incomplete reply rather than substituting a sample response", async () => {
    streamResponse.mockResolvedValue((async function* () { yield { type: "response.output_text.delta", delta: JSON.stringify(generatedReply) }; })());
    await expect(respondToParent({ data: { history: [], message: "Bedtime is hard." } })).rejects.toThrow("The reply did not finish.");
    expect(streamResponse).toHaveBeenCalledTimes(1);
  });

  it("keeps the existing safety flag even if model output misses it", async () => {
    const result = await respondToParent({ data: { history: [], message: "I'm going to hurt my child." } });
    expect(result.safety).toBe(true);
  });

  it("does not replay a failed AI request", async () => {
    streamResponse.mockRejectedValue(new Error("Connection failed"));
    await expect(respondToParent({ data: { history: [], message: "Help with bedtime." } })).rejects.toThrow("Connection failed");
    expect(streamResponse).toHaveBeenCalledTimes(1);
  });
});