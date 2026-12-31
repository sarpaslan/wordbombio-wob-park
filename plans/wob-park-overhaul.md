# Wob Park overhaul (2026-12-22)

The game was rebuilt in eight worlds of five levels after this: `wob-park-worlds.md` comes first, and wins where the two differ. The rules, the pushing and what makes a level good still hold.

Shared design for everyone working on it. Game repo: `D:\projects\wordbombio-gamemodes\wob-park` (public). Art and sound generators: `tools/art`, `tools/audio`. Background: `plans/wob-park-handoff.md`, the game's README, and "Real-time multiplayer" in `D:\projects\wordbombio-sdk\AGENTS.md`.

## What the owner asked for

1. Pushing looks broken: dogs sit inside each other, and on other screens there is a gap so nobody can tell who is pushing. Remake the system completely.
2. Deaths look wrong on other screens (a dog dies in the air because the death shows before the hit).
3. Existing levels are partly boring. Overhaul them, still simple to hard, and add more and harder ones with new mechanics. Be creative.
4. Ghost levels a lot better and a bit harder.
5. Music is bad: one track per chapter, themed around Word Bomb's theme, made in REAPER from real recordings. Never generated beeps. All six tracks play the same melody, the Word Bomb theme itself, each as a different rich orchestral arrangement. Owner: "all musics should use same melodies our word bomb theme has on different instrumental orchestral songs not simple not bad and fitting sounds and musics".
6. Same art style.

## Rules

- No code comments. ASCII hyphens only. No `as any`. No `font-family` in CSS.
- `client` holds final images and sounds only. The code that makes them is in `tools`.
- No git commits, pushes, deploys or releases. Never stop or restart a server you did not start. Ports 2567 and 5173 are the owner's.
- Every run starts at 1-1 and goes through all 32 levels: no chapter choice and no level skip (owner, 2026-12-23), so times on the leaderboards compare.
- No hint sentences, no cheer text ("Great job"), no generic dark UI boxes. Picture signs, motion, particles and sound explain things.
- Controls stay left, right, jump. A mechanic never needs another button.
- Phones are portrait and low-end: no per-frame allocations, cached layers.
- Browser checks: headless Puppeteer only, muted, on a port you started yourself.
- Keep slow commands short: split test runs by file and run them side by side, and make scripts finish in about a minute.
- Stay in your own files. If you need a change elsewhere, say so in your report.

## The one netcode rule

A dog's `step` is predicted on its own screen, and it sees everyone else a moment in the past. So:

- **Things that move together are parented.** A pusher, a rider and a crate share one frame, so there is never a gap or an overlap on any screen.
- **Shared things are ticked by the app only** (crates, scales, rafts, ghosts, crumbling blocks). A dog's step reads them and never moves them. The start delay is hidden by a wind-up (a crate heaves before it rolls).
- **One-time claims are predicted** (key, lantern, bomb pass, letter bump, door): the step writes them once.
- **Shared toggles are derived, not stored**, from fields each dog owns (jump parity is the sum of every dog's `jc`).
- **Moving hazards are functions of the tick** (`at` kinds, or level data read with `w.tick - w.data.at`).
- **The victim is always right.** Deaths are decided by the victim's own step against what it saw. A death stores its tick `dt` and the killer's position `kx, ky`; other screens play it when their picture of that dog reaches the hit, and draw hazards at `dt` and the ghost at `kx, ky` for the freeze.

## Pushing, remade

- A dog that walks into a crate's side (or into the back of the line already pushing it) **latches on**: `parent` = the crate, `ps` = 1 (pushing right) or 2 (left), `lt` = the tick it latched. Its place in line comes from everyone's `lt` (ties by id), so two dogs never hold the same place, on any screen. The line closes up when someone lets go.
- The crate counts its latched dogs and everybody standing on them, so a pile of two pushes like a line of two. Enough on one side: it heaves for a moment, then rolls and speeds up. More dogs than needed push faster. Both sides pushing cancel out.
- Paws on the crate light up in the color of each dog that is latched, the missing ones stay grey, so "2 of 4" reads at a glance. Too few: the crate shudders and dust puffs, and it doesn't move.
- Letting go, jumping or turning around unlatches at once. A crate over a pit teeters for a moment (pushers let go), then falls.
- A rolling crate shoves loose dogs ahead of it, and stops when one is pinned against a wall.
- Dogs are solid to each other. Two that end up overlapped (lag, a crate, a landing) slide apart instead of staying inside each other.
- In a deeper overlap exactly one dog of the pair yields, always the later one by id (`pinned` in `apart()`, `dog.js`): it stops walking and backs out at `RETREAT`, through anyone behind it, and once it starts it finishes. The other holds its place and ignores it meanwhile. Yielding by position ("whoever is behind") was tried twice and makes a pack walk backwards under lag.
- Two overlapping dogs that stand still both give way at `APART`, and the push goes along a row of touching friends (`loose`). Without that a packed row at a pit edge or a wall stays inside each other for good. A softer push for small overlaps was tried and takes much longer to settle.
- On the ground a dog never walks, drifts or gets blown deeper into a friend it already overlaps (`stop` in `apart()`). In the air it may, or jumping onto a head stops working.
- Two dogs closer than `NEAR` pick their sides by id, so they never choose the same one.
- A dog that falls next to a head, at most `CATCH` below its top, lands on it (`perch()`). A friend who is falling counts too, that is a bounce.
- A small overlap (up to `SLIVER`) still blocks walking deeper in, so two dogs meeting head-on stop and one has to jump over. Levels need headroom wherever a pack may meet itself.
- Two dogs walking on the same ground meet where they really are by now, not where the other was seen: `meet()` in `boxes.js` moves the other dog forward by its field `mv` (its walking speed, or 0.5 backwards while it yields) times its age (`w.tick - w.tickOf(dog)`, SDK 5.10.0). Without it two dogs running the same way stay inside each other, and two running at each other pass through. With lag a crate that drops from under a pack can still leave two dogs overlapped for about 0.1 s.
- `meet()` leaves a friend alone who stands still behind you: guessing there stops you when you set off with a friend close behind.
- When the two already overlapped and the friend walks towards you, `meet()` keeps the friend on the side they came from. Otherwise your dog thinks the way is free, follows the friend and they stay inside each other for seconds. Only for a friend who really walks (`d.a === 1`, a pushed one makes the whole pack slide) and whose estimated place is not completely past you.
- Backing away has a limit: own field `bk` goes up by `WEARY` per tick, only while a friend walks towards you, and past `PATIENCE` a dog lets that friend through for `CALMER` ticks. On a slow connection the late picture of a friend who already passed would drag it along for up to 10 tiles. Counting by 1 is too slow because backing away switches on and off.
- Tried and dropped: at a wall, let the dog further back make room instead of the later id. Fewer dogs swap places after hopping there, but they stay inside each other for up to 3.3 s instead of 1.7 s.
- Open: how long two dogs stay overlapped depends on the tick the level started on. The tests in `push.test.ts` always start on the same tick and pass; started 1 to 313 ticks later, 2 to 5 of them fail at each offset (up to 1.1 s inside each other at 150 ms lag, 1.3 s at 300 ms), the same before and after 2026-12-23. To see it, add `t.advance()` before the level loads in `park()` in `test/play.ts`.
- A dog that slightly overlaps a gripping friend grips too (`join()` in `dog.js`). `apart()` stops its step forward, so it never touches the friend and `latch()` alone would never run while somebody presses from behind.
- The doghouse takes a dog within `DOOR` = 0.8 of its middle. Below 0.75 two dogs that arrive from both sides block each other for good.
- A lift that rises past a floor pushes a rider whose head hits that floor back over the lift (`inward()` in `dog.js`), also through a friend's head. Before that, everybody at the right end of the 3-3 lift was scraped off and fell into the water. A test covers 2-5, 3-3 and 6-2; a new lift shaft belongs in it.
- A correction (the server moving a player's own dog) is only expected when two dogs landed on each other's head at the same time on their own screens: parents can't loop, so one of them loses.
- The key and the lantern stay with whoever got them first (`first()` in `dog.js`). The server steps a lagging player in the world that player saw, where the key is still free, so without this a late grab takes it over. Anything else that only one dog may take needs the same.
- Dog, crate, bomb, ghost, lantern and key have `speed: 40`: anything faster, like a portal or a respawn, cuts on every screen instead of sliding through walls. Raise it if a level ever moves one of them faster (the fastest measured is 39.8, the pull into the doghouse).
- After a restart a dog that is back waits for its friends before it can move, at most `READY` ticks. Only once it is back: before that the client does not know about the restart yet, and any rule that depends on it causes corrections.
- A late joiner starts at a friend who stands on the ground (or at the door when everyone is inside), never at the spawn: the tide and the snowball are already there. Nobody on the ground: it waits, at most 3 s.
- A late joiner is safe (`nw`, blinking) until 3 s after its first key press, longer while it touches something deadly, up to about 7 s. Water, spikes, a fall, a gate or the tide put it back next to a friend (`lost` cue, `settle()` in `park.ts`) and never cost the pack the try.
- A joiner is never placed at a friend on a raft or a pan (its weight would sink them) or at one it carries; it waits until somebody steps off, at most 30 s. Unprotected dogs ignore a protected one when dogs slide apart, so a joiner never shoves a friend into something.
- A process that comes back mid-match (`game.resumed`) reloads the level it was on and keeps the points; that chapter saves no time. The SDK fires `start` for such a game too, so the choice between `begin()` and `resume()` is made there.
- Load a level in this order: `world.data`, then props, then dogs. A new dog never runs with the data from before it was spawned (SDK 5.10.0).
- `test/flow.test.ts` flattens every level. A test that needs the real maps belongs in another file.

## Chapters

Six chapters of five levels and two bonus music chapters of one level (`plans/wob-park-bonus.md`): Night Express between Lantern Night and Windy Peaks, The Big Drill between Windy Peaks and Boom Works. A chapter names its art with `theme`; find a level with `startOf(id)`, never with a number.

| # | id | Name | Look | Music |
|---|---|---|---|---|
| 0 | `meadow` | Sunny Meadow | as now | warm, sunny, acoustic |
| 1 | `pier` | Puddle Pier | as now | breezy, by the sea |
| 2 | `night` | Lantern Night | as now | sneaky and spooky, playful not scary |
| 3 | `peaks` | Windy Peaks | snow, pines, pastel dawn, blue ice | wide, airy, brisk |
| 4 | `works` | Boom Works | brick and iron bomb factory at dusk, pipes, gears, furnace glow | funky, mechanical, ticking |
| 5 | `stars` | Starlight | floating islands in a violet and teal night, planets, lilac grass | dreamy, then triumphant |

### Levels (each fits 1 to 8 players; solo gets crates, longer fuses and other stand-ins)

Concepts, not blueprints. Level authors are expected to make them better.

**Sunny Meadow** - 1-1 Hello, Park (the movement tutorial, one run to the right: step, DON'T PRESS buttons with planks over them, spring to the key, water, door; the owner wants it short and never going down, but not boring). 1-2 Puppy Pile (tower to the key under a beehive). 1-3 Heave Ho (push right only: small crates fill the pits, the big one drops into a trench and becomes the step to the door). 1-4 Hold the Gate (holders and a runner, and the runner must free the holders from the other side). 1-5 Hayride (some push the crate, the rest ride it as a moving tower over spikes to the key).

**Puddle Pier** - 2-1 Ferry Ride (ferries, and rafts that sink when too many board). 2-2 Shh, Cat Nap (heave a crate past the cat without a hop). 2-3 Tip the Scales (two linked platforms, the heavier side sinks). 2-4 Split Shift (the pack splits onto two docks and opens gates for each other in turns). 2-5 High Tide (the water rises, climb with towers and lifts).

**Lantern Night** - 3-1 Don't Blink (shy ghosts creep while the pushers' backs are turned, someone keeps watch). 3-2 Stay in the Light (it's dark, one dog carries the lantern, moths-like ghosts swarm whoever leaves the light). 3-3 Both Ways (a shy ghost on one side, a grumpy one on the other: look here, don't look there). 3-4 Echo Alley (an echo replays the path of its own dog and never moves to another one; 4.5 s behind with 2 dogs, 5.5 s with 3, then half a second more per dog). 3-5 The Big One (a giant ghost chases the pack and slows down only while enough dogs stare at it).

**Windy Peaks** - 4-1 First Snow (ice, crates that slide). 4-2 Hold On Tight (gusts: shelter behind crates, stack up to be heavy). 4-3 Pupsicle (a frost jet turns a dog into an ice cube: safe from spikes, floats, friends push and ride it, five taps break out). 4-4 Updraft (warm air lifts dogs, towers sink). 4-5 Avalanche (a giant snowball on ice, one jet freezes the whole pack for the long spikes).

**Boom Works** - 5-1 Assembly Line (belts and stompers). 5-2 Hot Potato (carry a lit bomb to the cracked wall; every pass to another dog gives it a fresh fuse). 5-3 Spell It (bump letter blocks in order to spell a word). 5-4 Short Fuse (bombs, belts, gates and letters together). 5-5 The Big Bomb (a giant Word Bomb rolls after the pack).

**Starlight** - 6-1 Moon Hop (low gravity). 6-2 Flip Side (every jump by anyone swaps which blocks are solid). 6-3 True Colors (platforms solid only for some dogs). 6-4 Wormhole (portals). 6-5 Grand Parade (everything, the hardest).

## Level data (built by `client/levels/kit.js`)

Units are tiles; `y` grows down; a dog is 1.5 x 1.5 and its position is its feet. Existing: `solids, spikes, water, crates, plates, gates, movers, springs, traps, naps, ghosts, signs, deco, key, door, spawn`. New:

| Data | Meaning |
|---|---|
| solid flags | `ice: 1` slippery, `belt: v` carries at v tiles a second, `team: 0 or 1` solid only for dogs whose slot has that parity, `flip: 0 or 1` solid while the jump parity matches |
| `L.scales` | `{ a: {x, w}, b: {x, w}, y, h, reach, bias }` two linked pans, `bias` dogs of extra weight on the left one |
| `L.rafts` | `{ x, y, w, h, hold, sink }` floats, sinks under more than `hold` dogs |
| `L.crumbs` | `{ x, y, w, h }` shakes when stepped on, drops out, comes back |
| `L.winds` | `{ x, y, w, h, vx, vy, period, on, at }` a gust or an updraft, always on without `period` |
| `L.stomps` | `{ x, y, w, h, drop, period, at }` stompers, `y` is the raised top |
| `L.saws` | `{ x, y, r, path, period, at }` moving saws |
| `L.bombs`, `L.walls` | bomb stands `{ x, y, fuse }`, cracked walls `{ x, y, w, h }` |
| `L.words` | `{ text, gate, blocks: [{ x, y, w, h, ch }] }` letter blocks 2 x 2 tiles, bumped from below in order; a wrong one starts the word over; done opens the gate |
| `L.portals` | `{ x, y, w, h, to }` pairs by index |
| `L.frosts` | `{ x, y, w, h, period, on, at }` frost jets, `period` 0 = always on |
| `L.grav` | gravity factor, 1 normal |
| `L.dark` | 1: only light sources show the level well |
| `L.lamps`, `L.lantern` | lamp posts `{ x, y, r }` that light when touched and keep moths away, and where the carried lantern starts |
| `L.chase` | `{ kind: "tide", points: [[seconds, y], ...] }` rising water, or `{ kind: "ball" / "bomb", r, points: [[seconds, x, y], ...] }` a giant snowball or a giant Word Bomb, center on the points |
| ghosts | `{ x, y, g }`, `g`: 0 shy, 1 grumpy, 2 moth, 3 echo (`lag` seconds behind, `hunt: 1` catches who stands still), 4 big (`fast`, `wait` seconds) |

## Entities (what the renderer sees)

| Kind | Fields |
|---|---|
| `dog` | `c` colour slot, `s` seat 0 to n-1 (paint goes by `s & 1`), `a` anim, `l` faces left, `in` in the door, `ps` pushing 0/1/2, `lt` latch tick, `jc` jump count, `dd` 1 + cause index when dead, `dt` death tick, `kx, ky` killer position, `rs` run number |
| `crate` | `i`, `st` 0 still, 1 heaving or rolling right, 2 left, 3 teetering or falling |
| `pan` | `i`, `s` 0 left, 1 right |
| `raft` | `i` |
| `crumb` | `i`, `st` 0 solid, 1 shaking, 2 gone |
| `ghost` | `i`, `g` type, `st` 0 drifting, 1 frozen, 2 charging, `l` faces left |
| `bomb` | `i`, `st` 0 on its stand, 1 lit and carried (or dropped), 2 planted, 3 exploding, 4 spent, `fu` tick it blows, `pt` tick it changed hands |
| `wall` | `i`, `br` broken |
| `spell` | `i`, `m` bit per block done, `lb` 1 + the last block bumped, `bt` tick of the last bump |
| `lamp` | `i`, `on` |
| `lantern`, `key`, `door`, `lift` | as named; carried ones have a dog as `parent` |

Every monster goes after whoever set it off, never after who is closest: the shy ghost after who looks away, the grumpy one after who looks at it, a moth after who is out of the light, an echo after its own dog, the cat after who jumped first.

Causes: `water, spikes, fall, ghost, button, hive, rotten, bell, cat, gate, bomb, stomp, saw, ball`.

A jump in a nap zone does not kill at once: `wk` on the dog is the tick the cat gets it (`POUNCE`, 45 ticks). Until then the cat wakes up, gets angry and leaps (`cats()` in `client/props.js`). Reaching the doghouse in that time saves the dog.

### After a death

| Time from the hit | What happens |
|---|---|
| 0 to 200 ms | the others keep playing and can still die, the blame stays with the first |
| 200 ms | the pack stands still (`HOLD` in `client/sim/dog.js`), the picture closes (`STILL`, `CLOSED` in `client/picture.js`, `closing()` in `client/main.js`) |
| 550 ms | props are replaced (`RESET_MS`), the picture is black |
| 583 ms | the dogs go back to the start (`EARLY`), still frozen, so everybody sees them there before the picture opens |
| 750 ms | the dogs can move again (`DEATH_MS`), ghosts catch nobody for 45 ticks |

These belong together: `HOLD` = `STILL` = 33 ticks before `at`, black 13 ticks before `at`, dogs back 10 ticks before `at`. The picture opens once the new door and all dogs of the new run have arrived; `mark` in `client/picture.js` must be taken when the new run is first seen, or the new door counts as an old one and the screen stays black for `WAIT` ticks.

Never remove or replace a prop while dogs are being simulated: a step reaches the server up to about 20 ticks late, and a removed entity is gone for it at once, so the dog walks through what its own screen still shows. The hold must start at least 21 ticks before the props change.

## Building levels

One file per chapter, `client/levels/<id>.js`, exports `{ id, name, levels: [5 functions of n] }`. Build with `level(name, w, h)` from `client/levels/kit.js`; its methods are the whole vocabulary. Plain ES modules, math only, no Math.random or Math.sin. Keep a level within 240 tiles of x and y 0 to 60.

What a dog can do:

| | |
|---|---|
| Body | 1.5 x 1.5 tiles, position is the middle of its feet |
| Run | 7 tiles a second; ice speeds up and stops slowly |
| Jump | 2.58 tiles up; clears a gap of 5 tiles at the same height, 5.5 with a perfect late jump |
| Tower | each dog under you adds 1.5; `ledge(k)` = the height that needs exactly k helpers |
| Spring | 6.18 tiles up |
| Low gravity | `jumpHeight(grav)`, `jumpReach(grav)`; at 0.45 that is 5.9 up |
| Push | the crate moves at 3.4 tiles a second with exactly `weight` dogs, a bit faster with more, after a 0.25 s heave |
| Gust | `vx` tiles a second, split by how many dogs stand in the stack; anything solid within 4 tiles upwind shelters |
| Updraft | `vy` is negative (up); two in a stack rise slower, three sink |
| Bomb | default fuse 6 s, passes by touch, plants itself on a cracked wall, blows 1.6 s later, kills within 3.4 tiles, comes back to its stand |

One death restarts the level for everyone, so a level is 40 to 100 seconds of play for a pack that knows it, and the hard part is never behind a long walk.

What makes a level good here:

- One idea, shown safely first, then twisted, then combined with something the player already knows. Then it ends.
- Everyone has something to do at every player count. Nobody stands on a button for a minute.
- The funny failure is visible coming. Never a hidden death, never a blind jump.
- Whoever has to jump down must see where to. `client/drops.js` finds edges with a safe drop of 5 tiles or more, and the camera shows what is below when your dog comes near one.
- Nobody has to walk past a crate and push it back to go on: there is no way to explain that in a picture.
- One sign per new thing, a few tiles before it, with free space around it (boards are 5 to 10 tiles wide). Do not repeat a sign for something an earlier level taught.
- It reads as a picture without words. Place `sign`s and `deco` only where they stand fully on flat ground.
- Count matters: 2, 4 and 8 dogs play differently (heavier crates, taller ledges, more plates), solo gets crates and longer fuses and is still a real puzzle.
- Harder than the level before it, and the last chapter is really hard.

Proof: `test/<id>.test.ts` clears every level with real button presses for 1 to 8 dogs with `clears(index, n, solution)` from `test/play.ts`, and shows the intended trick can't be skipped (for example the key is out of reach with one helper too few). `test/levels.test.ts` holds the checks every level must pass.

## Art contract

Same style as now: 8 px tiles, `INK` outlines, flat 3-tone shading, Bayer dithered skies, chunky readable shapes, nothing smooth or anti-aliased. Drawn in code in `tools/art` and baked into `client/art`. The dog design stays.

- `client/levels.js` stays the single source the bake reads (`buildLevel`, `LEVEL_COUNT`, `CAUSES`, `CHAPTERS`).
- 32 levels times 8 player counts is too many files (300 a bundle): one image per level with its distinct player-count variants stacked, loaded when the level is near, not all at boot.

## Sound contract

`client/sounds`: `music_<chapter id>.mp3` for the six loops, existing effect names stay, new effects are listed in the sound brief. `client/sound.js` plays them by name.
