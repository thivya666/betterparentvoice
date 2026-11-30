import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { COMPANION_INSTRUCTIONS, SUMMARY_INSTRUCTIONS } from "./prompt";
import { detectSafetyRisk } from "./safety";
import { MAX_TRANSCRIPT, normalizeReply, normalizeSummary, type Reply, type Summary } from "./types";

const historySchema = z
  .array(z.object({ role: z.enum(["parent", "companion"]), text: z.string().max(4000) }))
  .max(60);

/** Live AI is available only when the server holds the AI key. */
export const getCompanionConfig = createServerFn({ method: "GET" }).handler(async () => {
  return { live: Boolean(process.env["LOVABLE_API_KEY"]) };
});

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

export const transcribeSpeech = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ audio: z.string().min(10).max(8_000_000), mimeType: z.string().max(100), language: z.string().max(10).optional() }).parse(d),
  )
  .handler(async ({ data }) => {
    const { transcribeAudio } = await import("@lovable.dev/ai-gateway");
    const type = data.mimeType.split(";")[0] || "audio/webm";
    const ext = type.includes("mp4") ? "mp4" : type.includes("ogg") ? "ogg" : type.includes("wav") ? "wav" : "webm";
    const bytes = base64ToBytes(data.audio);
    const file = new File([bytes.buffer as ArrayBuffer], `speech.${ext}`, { type });
    const res = await transcribeAudio({
      model: "openai/gpt-transcribe",
      file,
      prompt: "A parent describing a moment with their young child (toddler tantrums, bedtime, siblings).",
      ...(data.language ? { language: data.language } : {}),
    });
    const text = typeof res === "string" ? res : res.text;
    return { text: text.trim().slice(0, MAX_TRANSCRIPT) };
  });

async function streamJson(instructions: string, input: { role: "user" | "assistant"; content: string }[], name: string, schema: Record<string, unknown>): Promise<unknown> {
  const { streamResponse } = await import("@lovable.dev/ai-gateway");
  const stream = await streamResponse({
    model: "openai/gpt-6-astra",
    instructions,
    input,
    text: { format: { type: "json_schema", name, schema, strict: true } },
  });
  let text = "";
  let completed = false;
  for await (const event of stream) {
    if (event.type === "response.output_text.delta") text += event.delta;
    if (event.type === "response.completed") completed = true;
  }
  if (!completed || !text) throw new Error("The reply did not finish.");
  return JSON.parse(text);
}

const replySchema = {
  type: "object",
  additionalProperties: false,
  required: ["acknowledgement", "suggestions", "phrases", "followUp", "clarifyingQuestion", "askAge", "safety", "spoken"],
  properties: {
    acknowledgement: { type: "string" },
    suggestions: { type: "array", items: { type: "string" } },
    phrases: { type: "array", items: { type: "string" } },
    followUp: { type: "string" },
    clarifyingQuestion: { type: ["string", "null"] },
    askAge: { type: "boolean" },
    safety: { type: "boolean" },
    spoken: { type: "string" },
  },
};

const replyZod = z.object({
  acknowledgement: z.string(),
  suggestions: z.array(z.string()),
  phrases: z.array(z.string()),
  followUp: z.string(),
  clarifyingQuestion: z.string().nullable(),
  askAge: z.boolean(),
  safety: z.boolean(),
  spoken: z.string(),
});

export const respondToParent = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ history: historySchema, message: z.string().min(1).max(MAX_TRANSCRIPT) }).parse(d))
  .handler(async ({ data }): Promise<Reply> => {
    const flagged = detectSafetyRisk(data.message);
    const input = [
      ...data.history.map((h) => ({ role: h.role === "parent" ? ("user" as const) : ("assistant" as const), content: h.text })),
      {
        role: "user" as const,
        content: flagged ? `${data.message}\n\n[System note: possible safety risk detected. Follow the SAFETY rules.]` : data.message,
      },
    ];
    const raw = await streamJson(COMPANION_INSTRUCTIONS, input, "companion_reply", replySchema);
    const reply = normalizeReply(replyZod.parse(raw));
    return { ...reply, safety: reply.safety || flagged };
  });

export const speakText = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ text: z.string().min(1).max(2000) }).parse(d))
  .handler(async ({ data }) => {
    const { generateSpeech } = await import("@lovable.dev/ai-gateway");
    const audio = await generateSpeech({
      model: "google/gemini-3.1-flash-tts-preview",
      contents: [{ role: "user", parts: [{ text: `Say this in a warm, calm, gentle and reassuring voice, like a kind friend, at a relaxed natural pace:\n\n${data.text}` }] }],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Sulafat" } } },
      },
    });
    const bytes = new Uint8Array(await audio.arrayBuffer());
    return { audio: bytesToBase64(bytes), mimeType: audio.contentType || "audio/wav" };
  });

const summarySchema = {
  type: "object",
  additionalProperties: false,
  required: ["keySuggestion", "phrases", "reflection", "safety"],
  properties: {
    keySuggestion: { type: "string" },
    phrases: { type: "array", items: { type: "string" } },
    reflection: { type: "string" },
    safety: { type: "boolean" },
  },
};

export const summarizeSession = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ history: historySchema.min(2), safety: z.boolean() }).parse(d))
  .handler(async ({ data }): Promise<Summary> => {
    const transcript = data.history.map((h) => `${h.role === "parent" ? "Parent" : "Companion"}: ${h.text}`).join("\n");
    const raw = await streamJson(SUMMARY_INSTRUCTIONS, [{ role: "user", content: transcript }], "session_summary", summarySchema);
    const s = normalizeSummary(z.object({ keySuggestion: z.string(), phrases: z.array(z.string()), reflection: z.string(), safety: z.boolean() }).parse(raw));
    return { ...s, safety: s.safety || data.safety };
  });
