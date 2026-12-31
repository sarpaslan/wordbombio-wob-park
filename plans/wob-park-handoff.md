# Wob Park handoff

The first handoff, kept for the owner's requirements. How the game works today: `wob-park-worlds.md`.

For whoever takes over Wob Park's overhaul (graphics, visuals, gameplay, levels, sounds, name tags).

## What it is

- A co-op pixel-art platformer, 1 to 8 players (solo included), levels change with the player count. A Word Bomb App mode app built on `@wordbombio/sdk` real-time worlds, and a public SDK example.
- Code: `D:\projects\wordbombio-gamemodes\wob-park` (its own public repo, MIT).
  - `client/world.js`: the world definition both halves load (dog physics, stacking, crates, key, door, plates, lifts). Shared code: deterministic, see the SDK rules.
  - `client/levels.js`, `client/main.js` (camera, input, touch pad, drawing), `client/render.js`, `client/sprites.js`, `client/sound.js`, `client/index.html`, `client/style.css`.
  - `src/park.ts`: the app side (level flow, seating, results). `server.ts` starts it.
  - `test/park.test.ts`: fast tests on `@wordbombio/sdk/testing`.
- Owner-approved: the dog sprite design in `client/sprites.js` (keep it). Everything else is open.

## Owner's requirements

- Stays pixel art, crisp, but cool and polished. Gamified: proper chapters like a real game, better levels, juice, a satisfying finish.
- Runs well on low-end phones (portrait, Word Bomb's phone layout) and desktop. No per-frame allocations, cached static layers.
- Art made in code only, no image generation.
- Each dog shows its player's Word Bomb name and avatar picture (`wb.avatar(sid)`, names from `wb.players`). Names can be in any script, so don't use a pixel font for them. Tags must stay readable in towers of 8 stacked dogs.
- Inspired by co-op party platformers, but its own game: don't copy Pico Park's look, characters or levels.
- Use more SDK features where they genuinely help (bottom-bar buttons, popups, options, results), and list them in the README.
- Sounds: real recordings via the REAPER pipeline (`D:\projects\wordbomb\plans\making-game-audio-in-reaper.md`, samples in `D:\projects\sound-libraries`). Never play audio through the owner's speakers: REAPER only with a dedicated `-cfgfile` on a dummy audio device, offline `-renderproject`, a limiter on the master, check with ffmpeg. No WebAudio synthesis. Reuse Word Bomb sounds via `wb.playSound` only when one really fits. Files ship inside `client/` (the sandbox loads only its own files). Lean, normalized, quiet.

## SDK guide

- Docs: `D:\projects\wordbombio-sdk\AGENTS.md`. Read "Real-time worlds" (definition, kinds, `step`/`tick`/`at`, fields and own fields, `parent`, input, authority, held changes, shapes, lifetime, preview), then "Your client" (`wb.*`, buttons, popups, sounds, `wb.avatar`), "Options" and "Ending a match". Types: `wordbomb.d.ts`.
- The SDK is generic: no game features go into it.

## Reporting to the SDK

The game is also a field test of the SDK: report every bug (steps, what happened, what you expected, the lag) and every generic idea.

## Running it

- Locally: `npm run play`.
- Tests: `npm test` and `npm run typecheck`. Keep tests fast (manual clock, no sleeps).
- Visual checks: `npm run preview`, or `tools/art/look.mjs`.

## Repo rules

No code comments, ASCII hyphens only, no `as any`, no git commits or pushes, no deploys, never stop the owner's dev servers.
