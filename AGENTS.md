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

## Game
- Fight rules live in src/game/sim.ts (pure TS, no React/three); the scene only draws its state. Why: physics must stay testable without rendering.
- Fighters use real character names (personal, non-commercial fan project per user), one franchise per fighter/arena; use procedural art unless the user explicitly supplies a replacement model. Why: preserve franchise identity and the user's chosen visual direction.
- Dev-only `window.__game` exposes `state`, `sim(seconds)`, and `winRound(winner)` during fights; `[data-scene-ready]` marks both menu and fight canvas readiness. Why: deterministic browser verification under software rendering.
- Special moves are resolved from a directional input buffer inside sim.ts (`kitFor`, `KITS`, `BUFFER`); roster.ts stays data-only and never carries combat logic. Why: the same move table drives the engine, the CPU, and the in-game Move List.
- Touch controls appear from pointer capability (`pointer: coarse`), never from screen width, and sit inside `env(safe-area-inset-*)` padding. Why: a rotated phone is wider than the old 640px cutoff and its home bar covered the buttons.
- Bespoke fighter appearance parts live in dedicated presentation modules and reuse FighterModel's joints and sim state; cache static sculpted geometry at module scope. Why: visual upgrades remain isolated, animation-compatible and avoid rebuilding geometry each frame.
- User-supplied static Obi-Wan geometry is normalized and smoothly weighted in obiWanRig.ts, cloned per instance, and driven by FighterModel's existing joints; keep original UVs and asset attribution. Why: textured artwork replaces stand-ins without altering combat rules or sharing mutable skeletons.
- Fighters whose uploaded model ships a skeleton and clips (Jon Snow) play those clips from sim state in their own Appearance module, with root motion stripped and size measured from bones. Why: the sim owns movement and skinned bounds are unreliable.
