# Better Parent — Your Calm Companion for Stormy Moments

A voice-first companion for parents of toddlers (ages 2–5). Hold the button, say what's happening, check the words it heard, and hear a warm reply that supports you first and then gives one or two practical ideas — with the exact words to say to your child.

## What it does
- **Push-to-talk voice** — hold to talk (or tap to start/stop), live waveform, 90-second limit.
- **Check your words** — edit what was heard before sending (or switch this step off).
- **Empathy-first replies** — acknowledge → reassure → 1–2 suggestions → phrases to say → follow-up.
- **Spoken replies** — play, pause, stop, and interrupt by pressing the mic.
- **Follow-ups** — remembers the conversation (e.g. your child's age) during the session.
- **Optional takeaway** — key suggestion, up to three phrases, a closing reflection.
- **Safety** — risk of harm to a child or parent switches to a safety response with helplines.
- **Demo mode** — works with no API key; sample replies are clearly labelled.

Not medical or psychological care. It does not diagnose.

## How it works
```text
Browser                         Server (same app)                 AI (Lovable AI Gateway)
Mic → recording ──────────────> transcribeSpeech ───────────────> openai/gpt-transcribe
Edited text + history ────────> respondToParent (+ safety check) > openai/gpt-6-astra
Reply text ───────────────────> speakText ──────────────────────> google/gemini-3.1-flash-tts-preview
Demo mode: scripted replies + browser voice, no AI calls
```
The AI's instructions are modular: `src/lib/companion/prompt.ts` (persona and reply recipe), `knowledge.ts` (child-development principles), `safety-rules.ts`, and `safety.ts` (fast keyword check + helplines). Keys stay on the server.

## Run locally
```bash
bun install
bun run dev        # http://localhost:8080 — demo mode unless LOVABLE_API_KEY is set
bun run test
```

## Docker
```bash
cp .env.example .env   # optional: add a key for live AI
docker compose up --build
# open http://localhost:3000
```
Note: the Docker setup builds a Node server (`NITRO_PRESET=node-server`). It has not been run inside Lovable's workspace (no Docker there) — run it once on a machine with Docker before a demo.

## Languages
English is fully supported. Tamil, Hindi and Malayalam replies work when typed; speech recognition and voice quality for these languages and for code-switching are **not yet verified**.
