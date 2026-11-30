<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Voice flow is push-to-talk → transcribe → transcript → text reply → TTS, driven by the pure state machine in `src/lib/companion/machine.ts`; spoken words send automatically by default (the edit-before-send step stays available via a Help setting), keeping turns discrete for safety checks.
- AI instructions are split into independent modules (persona/recipe, knowledge foundation, safety rules) in `src/lib/companion/`; edit one without touching the others.
- Demo mode must work without any secret and every demo reply must be labelled; live mode is used only when the server reports an AI key.
- Conversation history lives only in the browser tab (no database, no accounts); the server is stateless.
- Build model input from ordered tab history through `buildConversationInput`; load assembled prompts inside server handlers so live turns retain context without shipping instructions to the browser.
- Welcome screen and mic explainer are shown once, remembered by small flags in browser localStorage (not conversation data), so returning parents go straight to the voice home.
