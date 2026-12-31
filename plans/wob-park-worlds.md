# Wob Park: eight worlds (2026-12-31)

The shared design for the second overhaul. Read `wob-park-overhaul.md` (rules, pushing, level data, what makes a level good) and `wob-park-bonus.md` (music levels) first: everything there still holds unless this file says otherwise.

Game repo: `D:\projects\wordbombio-gamemodes\wob-park` (public, MIT). Generators: `tools/art`, `tools/audio`. They still use `sharp`, `puppeteer-core` and the bake helpers of the `wordbomb` checkout next to this repo, and the samples in `D:\projects\sound-libraries`.

## Where it stands (2026-12-31)

All of it is on the `rework` branch. `main` is the version that is live, and nothing of this is deployed. To see it: `npm install`, `npm run play`, then `http://127.0.0.1:8790/?level=2-1`, every tab is a player, `npm run play -- --lag 300` adds lag.

Still open:

- **6-4 Up, Up and Away:** the bots clear it, but when they start a few frames later they often fail with 4 (spikes at 47.6, 35.7) and with 8 (the last ones don't get in the door at 92.75). Find out whether the level is too tight there or only the bots' plan, as was the case with 5-1 and 5-3.
- **Other levels at other start times:** the bots' plans for 8 dogs in 2-1, 3-5, 4-2, 4-4, 7-1 and 7-4 also depend on the timing. Not looked into.
- **Not tested:** real phones, Safari, inside Discord, one long session.
- **To decide:** a full run takes about an hour and always starts at 1-1.
- The best times start over, because the levels changed.

## What the owner asked for (2026-12-30 and 31)

1. Bring the mechanics and ideas of PICO PARK in, never its levels, art, sound or code. Add what is missing, the rope above all, very well networked.
2. Restructure the levels completely. Every world has 5 levels and every level introduces something new.
3. After every world one musical level that matches the quality of the Rayman Legends music levels: orchestral and very epic. Some can be funny.
4. Overhaul the physics and make the game more fun.
5. 200 to 300 ms ping plays without issues or rollbacks, 500 ms as well as possible.
6. General improvements go into the SDK, platformer specifics stay here.
7. Optimized, network efficient, small to load. Every song made in REAPER from high quality recorded instruments, compressed.
8. Commit and push. The game is not deployed until the owner has seen it.

## Worlds

48 levels: 8 worlds of 5 and a music level after each. Best times are saved under the chapter ids, on boards named in `src/times.ts`: `park-1`, `park-2`, `park-4`, `park-8` by the size of the pack. A changed level list needs new board names, times of other levels mean nothing.

| # | id | Name | Theme | Music level (id, name, idea) |
|---|---|---|---|---|
| 1 | `meadow` | Sunny Meadow | 0 | `parade`, Barnyard Parade: a farm march that gets out of hand (funny) |
| 2 | `pier` | Puddle Pier | 1 | `shanty`, Kraken Shanty: a pirate shanty over ship decks, tentacles slam on the downbeat |
| 3 | `vines` | Vine Valley (new) | 10 | `temple`, Temple Run: jungle drums and brass, a stone ball rolls after the pack |
| 4 | `night` | Lantern Night | 2 | `express`, Night Express |
| 5 | `peaks` | Windy Peaks | 3 | `drill`, The Big Drill |
| 6 | `fair` | Wob Fair (new) | 11 | `circus`, Circus Gallop: faster and faster, everything goes wrong (funny) |
| 7 | `works` | Boom Works | 4 | `clock`, Clockwork Symphony: hammers, gears and a full orchestra |
| 8 | `stars` | Starlight | 5 | `finale`, Grand Finale: every world comes back, the biggest one |

Themes 6 to 9 belong to the train and the cave. New music levels take 12 and up.

### Levels and what each one brings

| Level | New thing | How it works |
|---|---|---|
| 1-1 Hello, Park | walk, jump, key, door | stays short, one run to the right that never goes down (owner), only prettier |
| 1-2 Puppy Pile | towers | a dog on a dog |
| 1-3 Heave Ho | pushing together | crates with a weight |
| 1-4 Hold the Gate | plates and gates | holders and runners |
| 1-5 Fetch! | bones and lifts | the gate opens once the pack has all the bones, so it splits up |
| 2-1 Ferry Ride | rafts | sink when too many board |
| 2-2 Shh, Cat Nap | cats | no jumping next to them |
| 2-3 Tip the Scales | scales | the heavier side sinks |
| 2-4 Bubble Trouble | bubbles and gulls | a bubble carries a dog and whoever stands on it, gulls pop it |
| 2-5 High Tide | rising water | climb |
| 3-1 Swing Time | vines | grab, swing, let go at the right moment |
| 3-2 Tied Together | the rope | dogs hang from each other and pull each other up |
| 3-3 Barrel Blast | barrel cannons | turn, wait, fire; the big one waits for the whole pack |
| 3-4 Freeze! | the stone face | nobody moves while its eyes are open |
| 3-5 Totem | towers in the right order | the sign shows whose head goes where, tied together again |
| 4-1 to 4-5 | shy, moth and lantern, grumpy, echo and big ghost | as now, new layouts |
| 5-1 to 5-5 | ice, gusts, frost, updraft, avalanche | as now, new layouts |
| 6-1 Jump Rope | the skipping rope | everybody clears it together, faster and faster |
| 6-2 Long Dog | the stretcher | a long dog is a bridge |
| 6-3 Hiccups | hiccups | a friend's jump makes you hop |
| 6-4 Up, Up and Away | the balloon | steer it with where you stand |
| 6-5 Big Dog | the giant | one dog becomes huge, pushes everything, carries everyone |
| 7-1 Assembly Line | belts and stompers | as now |
| 7-2 Hot Potato | the bomb | as now |
| 7-3 Spell It | letter blocks | as now |
| 7-4 Tick Tock | beat blocks | they come and go with the clock |
| 7-5 The Big Bomb | the rolling bomb | as now |
| 8-1 Moon Hop | low gravity | as now |
| 8-2 Flip Side | flip blocks | as now |
| 8-3 True Colors | painted blocks | as now |
| 8-4 Wormhole | portals | as now |
| 8-5 Upside Down | gravity flips | the finale, walks on the ceiling |

Split Shift, Hayride, Short Fuse and Grand Parade go: they brought nothing new. Their best rooms may live on inside other levels.

Every level also hides one or two golden bones off the main way. They are never needed, they need a bit of skill or a friend, and each one gives the whole pack points.

### What was wrong with the old layouts

Lovely art, flat strips: nearly every level was one line of ground from left to right. The new ones:

- Use height. At least a third of the level's way goes up, down or over itself. Mix the shapes: a climb, a shaft, a loop back to the start, a room seen first and reached later.
- Three acts: the new thing alone and safe, then a real test of it, then a twist that joins it with one older thing.
- One set piece worth remembering per level.
- 40 to 100 seconds for a pack that knows it, 1 to 8 dogs, and nobody waits longer than about 8 seconds with nothing to do.
- A failed jump on the easy worlds costs a walk back, not the whole level. Death is for spikes, water and monsters.
- A wide place to gather before each hard part, no spot where 8 dogs block each other.

## Netcode

Rules from the first overhaul stay (parents for what moves together, the app ticks shared things, claims are predicted, toggles are derived, hazards are functions of the tick, the victim is always right). Added:

**One owner for every degree of freedom.** Two dogs that both correct themselves against each other's old position swing forever: `x(t) = L - x(t - D)` never dies down. That is why the first leash was dropped. So whenever things are coupled, one side decides and the coupling only runs outward from it. The other side, and every screen, computes the rest from the constraint.

**Draw the constraint, not the packet.** A screen shows each dog at another moment. Something that hangs, rides or is pulled is placed on that screen from the thing it hangs on as that screen shows it, so a rope is never stretched and a vine never leaves its dog behind.

**Shared answers carry their own time.** The app announces things for a future tick (a cannon that fires, the first pass of the skipping rope), at least 0.75 s ahead, so every player plays them at the same tick and the announcement has always arrived.

How old others are in a dog's own step (`up` 30, `rate` 30): 0.32 s between two players at 200 ms, 0.42 s at 300 ms, 0.62 s at 500 ms. That is 2.2, 2.9 and 4.3 tiles of running.

**Two dogs that land on each other** both keep their ride (SDK 5.24.1): the first command to arrive counts for everyone, the other one rides on its own player's screen only and lets go once it sees the first one on it. Nobody is corrected. Friends slide over in 0.2 s when they get on or off something, because the screen shows the two at different moments.

**A bomb takes its last pass early.** It can be passed until its fuse is out, then nobody can take it any more and it turns red and shakes for `BOMB.LATE` = 40 ticks until it blows. In that time the last pass of a player with 500 ms arrives.

**Jump windows.** Measure a jump that has to land on something in tiles of run-up: 1 tile is 0.14 s. A needed jump gets at least 1 tile. A dog that jumps at full speed comes down 2.7 tiles further on something 1.5 higher (a crate, a dog, a cube). A crate on ice slides until something stops it, so the bed under it ends at most 2 tiles behind the crate's length.

### The rope

`L.rope = { len }`, 6 tiles. Dogs are tied to the seat before and after them.

- **A dog that hangs** (field `hg`): in the air, the rope is tight, and a neighbour holds it (stands, stands on something, hangs itself, or hops over its own ground). It swings on a pendulum around the pivot: the ledge corner next to its holder, or the holder when nothing is between them. The free length is the rope minus the way from the holder to the corner. Left and right swing, a jump leaves a tight rope at full strength. `hg` stays set until the dog lands, leaps or the rope has more than a tile of slack: while a pack is pulled up the rope goes slack for a tick again and again, and a dog that counts as jumping freely in such a tick gets the longer rope meant for late positions and falls.
- **The holder** is never moved by who hangs on it. It walks away from the edge to pull them up, slower with more of them, and it can't walk off its ledge while someone hangs there. It can jump off, then the next one in the chain has to hold. At the shortest length the hanging dog pops over the edge.
- **Both on the ground**: nobody walks further than the rope from where the other really is by now (dead reckoned with `mv`). Someone who stands still gets dragged along at pushing speed, and only that one moves for it.
- **Both in the air**: nothing holds, only a soft pull past the rope's length.
- **On other screens** a hanging dog is placed from its holder as shown there (`hang` in `client/picture.js`), with the same `bend` the rules use, and a dragged one is kept within the rope. Every change of how it is placed fades out over 0.1 s.
- **A falling holder**: a dog knows the lowest point its friend can ever reach (that friend's own rope, and so on up the line), and stops one rope below it. So nobody waits for news of the catch, and nobody falls past it on a slow line.
- A lone player is tied to posts (`L.posts`): the last one touched holds the rope. Standing on the ground further away than the rope reaches takes it off.

### The rest

| Thing | Who decides | Why it holds at 500 ms |
|---|---|---|
| vine | knots are `at` entities, the dog's `parent` is a knot | computed on every screen |
| barrel | turning is a function of the tick, being inside is the dog's own field `br` | own state only; the big one fires at an announced tick |
| stone face | eyes are a function of the tick, each dog judges itself | own state only |
| totem | parents of the dogs as seen | nothing moves while it counts |
| bubble | born and rising as functions of the tick, the dog in it owns it (`bb`) | own state only |
| gull | function of the tick | as saws |
| bone | a one time claim | as lamps |
| skipping rope | passes are functions of an announced start tick, each dog judges its own trip, the app counts clean passes | 1.5 s between tries |
| size (`sz`) | the dog's own field | own state only |
| hiccup | my dog hops when it sees a friend's `jc` change; a forced hop doesn't count itself | own state only |
| balloon | ticked by the app with a lot of inertia, dogs ride it | steering feels like a balloon anyway |
| beat blocks | function of the tick | as stompers |
| upside down (`up`) | the dog's own field, set by a gate | own state only |

## What the new pieces do exactly

Numbers from the running game. A dog is 1.5 x 1.5, runs 7 tiles a second and jumps 2.58 up and about 5 across.

| Piece | What a dog can do with it |
|---|---|
| vine | up to 4 knots, 1.5 apart, counted from the end, one dog per knot. A dog hangs with its feet 1.4 below its knot. It grabs by itself in the air when a knot is at most 1.15 beside its paws, 1.6 above or 1.2 below them (paws = 1.4 above the feet). Jump lets go and flings it the way the vine moves, holding the direction keeps the speed. The next vine can be grabbed at once, the same one after 0.3 s |
| vine reach | an end 2.6 above the ground can be grabbed with a jump. Landing distance from the anchor at the same height, the same for any release between 35 and 85 % of the swing: length 7, 0.8 rad, 2.6 s: 9. Length 9, 0.8, 3 s: 11. Length 11, 0.8, 3.4 s: 12.5. Length 11, 0.6, 3.4 s: 9.5. A late release also gains 5 to 6 tiles of height |
| two vines | anchors about `len` apart with `at` half a turn apart meet in the middle, so a dog goes from one to the next without touching the ground |
| barrel | takes a dog in whose middle is within 1.5 (the big one 2.2). Centre 3 above the ground: reached with a jump. Flies 24 tiles a second in a straight line for `far` = 11 tiles, or until it hits something, then falls with what is left of the speed. Straight up: 12.5 higher. Diagonal: 8.5 higher and lands 13 away. Sideways: 13.5 away. Barrel to barrel: put the next one on the line, less than `far` away. Directions: 0 up, 1 up right, 2 right, 3 down right, 4 down, and so on clockwise |
| the big barrel | `need` dogs (less when fewer are left): 0.75 s after the last one is in, they are shot out one by one, 0.08 s apart. Before that a jump takes a dog out again |
| stone face | eyes open for the last `on` seconds of every `period`, the 0.6 s before show it. The first 0.15 s are mercy. Walking or being in the air turns a dog to stone for 0.9 s and puts it back at `back` (2 left of the zone). A dog that hangs on a vine or rope, sits in a barrel or floats in a bubble is fine |
| totem | `order` lists seats (0 to n-1) from the bottom up, standing still in that order for 0.4 s on the pad opens the gate for good. The third dog needs a step 1.5 high next to the pad, nobody jumps onto two friends |
| bubbles | one every `period` seconds, rises 2.6 a second (1.45 with one friend on top, 0.3 with two, sinks with three), steers 4.2 a second, bursts at `top`, after 10 s, on landing, on a jump or on a gull. The jump out of it is a full jump. Bubbles go through walls until somebody is in them |
| bone | touch. With a gate: that gate opens once all bones of the gate are found. Without: golden, worth points for everybody |
| skipping rope | starts 0.6 s after the whole pack stands inside, first pass 1.5 s later, then every 1.5 s down to every 0.95 s. Who is on the ground when it passes trips and lies there for 0.9 s, the count starts again. A pass is counted 0.4 s after it |
| giant | 3 x 3 tiles, jumps 3.26, counts as four for crates, plates, rafts and scales, walks through cracked walls, carries three dogs side by side. Can't use vines, barrels, bubbles |
| long dog | 4.5 x 1.5, jumps like a normal dog, a walking bridge. Can't use vines, barrels, bubbles |
| honey | nobody jumps from it by themselves. A friend's jump (`hiccup`), a spring or a lift gets a dog out |
| hiccup | any jump of a friend makes every other dog on the ground hop. Alone: every `period` seconds |
| balloon | the basket is `w` wide, dogs stand on it. Somebody in the middle (within 1.1) works the burner: up 2.6 a second, otherwise down 1.7. Goes sideways up to 3.6 a second to the side most dogs stand on, slowly speeding up and slowing down. The cloth is 8 wide and 9 high, 5 above the basket: spikes pop it, solid blocks stop it. Comes back to its stand after 2.5 s, or when it is left alone for 5 s |
| beat blocks | side 0 and side 1 take turns every `L.beat.period` seconds (2.4), and flash half a second before. Who stands inside one is pushed out |
| upside down | a `turn` gate sets which way is down for who walks or falls through. On a ceiling everything works mirrored except keys, doors, springs, crates and pushing |
| rope | 6 tiles between neighbours by seat. Hangs, swings and climbs as described above. A dog whose friend hangs on it can't walk off its ledge but can jump off it, so chains form on purpose. With less than 1.35 of free rope the hanging dog pops back up |
| ledge help | a jump that ends up to 0.32 below an edge makes it, a head that clips a corner by up to 0.4 slides past |

## New level data (`client/levels/kit.js`)

| Call | Data |
|---|---|
| `rope(len = 6)`, `post(x, top)` | `L.rope`, `L.posts` |
| `vine(x, y, len, amp, period, at)` | `L.vines`: hangs from `x, y`, swings `amp` radians each way |
| `barrel(x, y, { dir, turn, period, need, auto, path })` | `L.barrels`: centre, directions in eighths of a circle, `need` dogs before it fires |
| `idol(x, top, x0, x1, period, on, at)` | `L.idols`: watches from `x0` to `x1`, eyes open the last `on` seconds of each `period` |
| `totem(x, top, order, gate)` | `L.totems`: seats from the bottom up |
| `bubbles(x, y, top, period, at, sway)` | `L.vents`: a bubble every `period` seconds, up to `top` |
| `gull(x, y, path, period, at)` | `L.gulls` |
| `bone(x, top, gate)` | `L.bones`: with a gate it is needed, without one it is golden |
| `skip(x0, x1, top, need, gate)` | `L.skips`: `need` clean passes open the gate |
| `curtain(x, top, h, size)` | `L.curtains`: a dog that walks through gets that size: 0 normal, 1 giant, 2 long |
| `snack(x, top)` | `L.snack`: one dog becomes the giant |
| `balloon(x, y, w)` | `L.balloon` |
| `wheel(x, y, from, n)` | `L.wheels`: draws hub, spokes and rim of a big wheel through `n` lifts, starting with mover `from` |
| `beat(x, y, w, side, h)` | a solid with `beat: 0 or 1`, `L.beat = { period }` |
| `turn(x, y, w, h, up)` | `L.turns`: gates that set which way is down |
| solid flags | `honey: 1` nobody jumps from it by themselves |
| `hiccup(period)` | `L.hic`: friends' jumps make you hop, `period` for a lone player |

## Building a level, step by step

1. Write it in `client/levels/<id>.js`: `export default { id, name, theme, levels: [five functions of n] }`. The file is already imported by `client/levels.js`, a placeholder that exports `null` stays out of the game.
2. Look at the whole map: `node D:/projects/wordbombio-gamemodes/wob-park/tools/art/map.mjs <id> <part 1-5> <players>` prints the paths of PNGs, 92 tiles wide each, with coordinates, reach lines and labels. 0.2 s.
3. Prove it: `test/<id>.test.ts` clears it with real button presses, `clears(index, n, solution, { lag, jitter })` from `test/play.ts`. Bots can already `walk, hop, jump, wait, pause, enter`, `grab(i, dir)` and `swing(dir)` on vines, `into(i, dir)` and `fire(aim)` for barrels, `sneak(x)` past stone faces, `skip()` the rope, `float(x, y)` in a bubble, and a `Pack` can `tower`. With lag a bot acts on what its own screen shows. `lab(n, L, { lag, jitter })` runs any small test scene, `test/gear.test.ts` and `test/rope.test.ts` show every piece at work.
4. Look at it in the real game: `node D:/projects/wordbombio-gamemodes/wob-park/tools/art/look.mjs <id> <part> --n 4 --at "12,24 60,18"` bakes just that level into a private copy, starts it, puts your dog at each spot and prints the paths of the screenshots. `--phone` for a portrait phone. 6 s. When it is done, `node bake.cjs game` in `tools/art` bakes everything into the game folder (40 s).
5. `npm test` and `npm run typecheck` in the game folder, everything takes about two minutes. One world alone: `node --import tsx --test test/<id>.test.ts`.

Every level has to be cleared by the test with 1, 3 and 8 dogs without lag and with 4 dogs at 300 ms, 40 ms jitter, without a death. The intended trick can't be skipped (show it for at least the main one). For a world with a new mechanic also run one level at 500 ms.

## Sizes

The whole client stays under 20 MB and 300 files, that is the platform's limit, and a player only loads what the next level needs. Music is Ogg Opus at 48 to 64 kbit/s, better than the old MP3 at 70 and smaller. World loops at most 0.75 MB, a song (band and lead together) at most 1.2 MB, a level image at most 150 KB.

## Music levels: how one is built

Rules and the feel: `plans/wob-park-bonus.md`. A music level has four parts, all named after its id:

| Part | File | What it holds |
|---|---|---|
| Song chart | `client/levels/songs/<id>.js` | written by the composer's `publish`: tempo, lead, hits, parts, shoves |
| Level | `client/levels/<id>.js` | the course, built with `score(id, name, { w, h, zero })` |
| Show | `client/shows/<id>.js` | everything that moves or has its own look, drawn on the beat |
| Art | `tools/art/shows/<id>.js` | theme, backdrop, ground, scenery and all sprites of this level |

Themes: 12 `parade`, 13 `shanty`, 14 `temple`, 15 `circus`, 16 `clock`, 17 `finale`.

### The course

`score()` offers `train land rack drum steps block burst slam span pillar pipe shove decor leap finish` as in `express.js` and `drill.js`, and new:

- `ride(kind, b, len, up0, up1, high, more)`: something carries the dog from beat `b` for `len` beats, whatever the player presses: a vine, a wave, a cannon, a cog, a see-saw. It starts at height `up0`, ends at `up1`, and is `high` above the straight line in the middle, negative = it sags like a swing. Instead of a number, `high` can be a list of heights in between. The dog leaves it with the speed the path has at its end, so a path that ends upward throws the dog. Nobody can miss it. `kind` is a word the show uses to draw it, `more` any extra data for the show (`pose: "hang" | "sit" | "roll" | "stand"`, default `sit`).
- `mirror(b0, b1, up, kind, [from, to], [from, to], len = 2)`: the pack runs along the ceiling between these beats. The course is written as usual, the picture is turned over the line at height `up`. The leap up and the leap down are rides of the kind `kind`, `len` beats long with the turn in the middle, each from the ground height before to the one after it. Only ground, steps, bursts and notes may stand in there. Only the finale uses it.
- `look({ drum: "barrel", slam: "arm" })`: from here on these pieces get that `kind`, for the show to draw (`drum slam span pipe shove`). Steps and bursts have a kind of their own anyway.

### The show

`client/shows/<id>.js` exports an object, every function is optional. What is missing is drawn in the standard look. `client/runner.js` exports `R` with `beat`, `x`, `y` (tiles), `clock`, `mood` (0 all is well, 1 the hunter is close), `room` (art pixels from the left edge to the dog), `peek` (0 to 1, the hunter shows itself), and `passed(b)` (true in the one frame in which beat `b` goes by, for things that happen once), `beatOf(x)`, `pathY(b)` (the ground the camera follows), `lineY(b)` (the middle of the ideal dog), `bonk(b)`. `client/shows/express.js` and `drill.js` are finished examples.

| Function | When |
|---|---|
| `set(L)` | the level is loaded: pick the sprites, prepare lists. May run twice |
| `far(now)` | behind the level picture, for big set pieces with their own depth |
| `back(now)` | over the level picture, behind machines and dogs |
| `front(now)` | over the dogs |
| `drum(s, age, soon)` | `age` beats since it was hit, `soon` true shortly before |
| `slam(s, down, soon, since)` | `down` in tiles, `soon` beats until it lands, `since` beats after (99 = never) |
| `pipe(s, up)`, `burst(s, wait)`, `shove(s, x, y, busy)`, `step(s, age)` | the same idea. All of these may return `false` for the standard look |
| `bits(s)` | a list of sprites to throw when a burst breaks |
| `ride(s, k, x, y, n)` | the carrier of a ride, behind the dogs. Always once for the dog in front (`n` 0), `k` from 0 to 1 while it carries, below 0 before and above 1 after. And once for every friend who is on it (`n` 1 to 7), so a vine or a wagon for each of them, or only one big thing when `n` is 0 |
| `over(s, k, x, y, n)` | the same, over the dogs |
| `hunter(t, k)` | what is behind the pack, `t` beats since `L.hunter.from`, `k` 0 to 1 as it comes and goes |
| `tone(s)` | pitch of a drum's hit, 1 = as recorded |
| `sounds` | `{ drum, slam, shove, fall, crates, planks, rock, <own burst kind> }`: other names from `client/sound.js`, `""` = silent |
| `side: [wide, tall]`, `up` | how much further right the dog runs while the hunter shows itself (share of the screen, landscape and portrait), and how many tiles the picture moves up for it |
| `rush` | art pixels a second the backdrop moves by itself, for a course on a train or a ship |

All numbers in functions are tiles and beats, drawing functions take art pixels (8 a tile). No allocations per frame, at most about 60 sprites of its own on the screen, nothing smooth-scaled.

### The art

`tools/art/shows/<id>.js`: see `tools/art/SHOWS.md`. All keys of a show begin with `<id>/`, for example `shanty/arm:2`. They are packed into an own sheet `show-<id>.webp` of at most 60 KB, together with this theme's backdrop, and only loaded when the level before starts.

### Looking at it

- `node D:/projects/wordbombio-gamemodes/wob-park/tools/art/map.mjs <id>` draws the whole course with bars, notes, the ideal line and the presses.
- `node D:/projects/wordbombio-gamemodes/wob-park/tools/art/look.mjs <id> 1 --beat "12 40.5 96"` plays the level by itself and takes a picture at each beat. `--roll 100-116` makes one contact sheet of these beats, two pictures a beat.
- `test/runner.test.ts` checks every music level that has a song: ideal play, one tap a bar, never pressing, mashing, 8 dogs, lag, late joiners.

## Files

| Files | What is in them |
|---|---|
| `client/sim/*`, `client/world.js` | the rules, the same code for the player and the app: only plain math, no `Math.sin` and friends |
| `client/picture.js` | where friends are drawn: riders, pushers, dogs on a rope |
| `client/levels/kit.js`, `client/levels/<world>.js`, `test/<world>.test.ts` | the pieces, one world's five levels, and the bots that clear them |
| `client/levels/<song>.js`, `client/levels/songs/<song>.js`, `client/shows/<song>.js` | a music level: its course, the chart of the song, its show |
| `client/runner.js`, `client/sim/runner.js`, `client/levels/score.js` | what all music levels share |
| `client/toys.js`, `client/ropes.js`, `client/props.js` | the pictures of the moving pieces |
| `src/*` | the app: the judge, the lobby, best times |
| `test/play.ts`, `test/pilot.ts` | bots that play with real button presses, with lag when asked |
| `tools/art/*` | all pictures: `themes.js`, `scenery.js`, `worlds.js`, `sprites.js`, `gear.js`, `shows/<song>.js`, and `client/levels/deco.js` in the game places the decorations |
| `tools/audio/*` | all music and sounds, one `songs_*_<name>.py` per song |

## Song: Barnyard Parade

`parade`, 58 bars, 232 beats, 105.0 s with the tail, 132 BPM, from beat 176 on 150. G major, the stampede in A. Everything swings: the short notes sit on two thirds of a beat, not on the half (`b + 0.6667`). The melody is the theme as a strut, one leap a bar: the leap lands on beat 1 of the bar, so the jump starts between beat 0.3 and 0.6. Its second tune (bars 20 to 27, long notes) comes back in the horns underneath the theme from bar 28 on. Module `songs_f_parade.py`.

| Bars | Beats | Music | Level |
|---|---|---|---|
| 0-3 | 0 | a washboard alone, then a tuba that is too proud (it shows off on 14 to 16), a kazoo that dares one note, then two | flat farm road, five notes on the ground. One dog, one snail, a washboard on a fence |
| 4-11 | 16 | the theme, tiny: kazoo and banjo, from bar 8 a fiddle | one jump a bar over puddles, buckets and low fences. Half of the notes on the road |
| 12 | 48 | clarinet and violins join | as before, the hen house comes into view |
| 13 | 52 | hens: drums on 52, 53, 54, cluck, cluck, then the big "bawk" on 55 | three hens as `drum`, one beat each, the third throws high (`len` 2) so the long note 55 is at the top. Each hen lays an egg when hit |
| 14 | 56 | theme | easy jumps between hay bales |
| 15 | 60 | the cow: trombones moo from 60 to 63, cowbell on 63 | `ride` for 3 beats on the back of a cow that stands up, sways and sits down again |
| 16 | 64 | theme with piccolo chicks | chicks run along beside the pack |
| 17 | 68 | piccolo and xylophone run up a scale | 8 `step`s, uneven like the swing (68, 68.667, 69, 69.667 ...), so two calls of `steps` with gap 1, one from 68 and one from 68.6667: hay bales, a chick on each |
| 18-19 | 72 | theme, end of the first half | down again, a small gap |
| 20-26 | 80 | the second tune, long notes, a clarinet and an oboe gossip above it. The goose honks on 87, 95, 103 and 103.667 | glides from haystack to haystack with washing lines between them. A goose on a post sticks its head into the picture exactly on each honk |
| 27 | 108 | three knocks on 108, 109, 110, then a drum roll | three `burst`s: fence, fence, crates |
| 28-31 | 112 | **the barn door bursts open on 112**: full marching band, snare line, glockenspiel, horns | a barn door as wide as the path bursts, inside and behind it the whole band marches in the back row, one jump a bar |
| 32 | 128 | the band falls apart: three beats against four (128, 129.333, 130.667), a pot falls on 131.333 | flat ground, the marchers bump into each other, hats fly |
| 33 | 132 | the tuba alone saves it: four fat notes on 132, 133, 134, 135 | four `drum`s with a tuba bell each, or stomping on barrels: the only sound is the pack's |
| 34-35 | 136 | crash, the band is back, ends dry on 143 | short dash, a `slam` (barn gate) just behind the pack on 143 |
| 36-39 | 144 | tiptoe in G minor: plucked strings and bassoon. One snore from 159 to 161 | night shade under a tree, a huge sleeping bull. Small hops on 145 and 153, everybody walks on tiptoe. The bubble at its nose grows with the snore |
| 40-41 | 160 | bells, very soft | 4 `tile`s: cow bells hanging over the bull on 160, 162, 164, 166 |
| 42 | 168 | two more steps, and **somebody honks on 170**. Then silence until 173 | flat. A dog steps on the goose. Everybody freezes, nothing moves in the picture for three beats |
| 43 | 172 | an eye opens on 173, the other on 173.667, everything rises from 174 | the bull stands up and throws the pack up: `ride` from 174 to 176, straight into the stampede |
| 44-48 | 176 | **stampede**, A major, 150 BPM, tutti, theme plus second tune | the bull right behind, all animals run along. One jump a bar, fences burst by themselves on 176 and 192. The band stops on 191, the goose honks into the hole on 191.333 |
| 49 | 196 | drums on 196, 197, 198, 199 | the pack bounces over the backs of four cows or four milk cans |
| 50-51 | 200 | theme, a moo on 206 | jumps |
| 52-53 | 208 | up a scale, down a scale | 8 `step`s up the hay cart, 8 down the other side, uneven as in bar 17 |
| 54 | 216 | three blows on 216, 217, 218 | three `burst`s right through the farm house: door, kitchen, back wall |
| 55 | 220 | one long high note over a rising roll | `ride` of 3.5 beats: the bull tosses the pack high over the village |
| 56-57 | 224 | big chord on 224, blows on 226 and 227, last chord on 228. Then a honk on 230 and **one honk too many on 231** | glide down to the doghouse, `burst` the last fence on 228, `L.out` 228. The goose sits on the roof, honks on 230, looks into the camera, honks again on 231 |

- Sounds under the hits: hens (52 to 54), knocks (108 to 110), barn door (112), tuba and bass drum (132 to 135), dry stop (143), bull's eyes (173, 174), cow drums (196 to 199), blows (216 to 218, 226, 227).
- The hunter is the bull, from 174 on. Before that nobody chases anybody, the first music level is a walk. It should look more embarrassed than angry: a goose sits on its head, straw hat, a ribbon of washing around the horns.
- The joke of the level: the marching band behind the pack grows by one group with every section, and each animal is only seen when its own instrument plays.
- `parts` in the chart: start 0, tiny 16, yard 48, gossip 80, barn 112, lost 128, found 136, bull 144, wake 170, stampede 176, climb 208, end 224.

## Song: Circus Gallop

`circus`, 66 bars, 264 beats, 104.8 s with the tail. Tempo: 140, from beat 48 on 146, 80: 152, 112: 156, 176: 164, 208: 172. B flat major, clown in G minor, flight in E flat, from beat 176 on C major. Straight, no swing. The theme gallops: long, short-short, long, short-short (0, 1, 1.5, 2, 3, 3.5), the leap lands on beat 1 of the bar. Module `songs_f_circus.py`.

| Bars | Beats | Music | Level |
|---|---|---|---|
| 0-1 | 0 | a fanfare for the greatest show on earth. The second one breaks: the trombones slide off on 6, boing on 7, a small ding on 7.5 | in front of the tent at sunset. The ringmaster lifts his hat on 0, his trousers fall on 6 |
| 2-3 | 8 | the gallop starts: castanets, tuba, accordion | four notes on the ground, the curtain opens |
| 4-11 | 16 | the theme, accordion as fairground organ and xylophone, then violins. The band stops on 30 and on 46 | the ring: one jump a bar over low barriers and through hoops. Horses gallop in the back row |
| 12 | 48 | crash, trumpets | through a paper hoop (`burst` on 48, no note, only for show) |
| 13 | 52 | drums on 52, 53, 54, 55 | circus drums, one beat each, notes at the top of each bounce (`b + 0.5`) |
| 14 | 56 | theme | jump |
| 15 | 60 | trombones smear upward into 60 and into 62, cymbals choked | two long `glide`s: a seal throws the pack to the next seal |
| 16 | 64 | theme | jump |
| 17 | 68 | drums on 68, 69, 70, 71 | drums again, each a bit higher |
| 18-19 | 72 | theme, ends dry on 79 | one jump, then flat |
| 20-21 | 80 | **the clown, first try**: four proud steps on 80, 81, 82, 83, he sways on top from 84, slides down from 85.5, hits the ground on 87 with everything | four `step`s, one per beat, up a ladder. `ride` on the swaying top for 1.5 beats, slide down, land in a pile of plates: `burst` on 87 |
| 22-23 | 88 | second try, higher and louder: steps 88 to 91, top 92, fall 93.5, landing 95, one more plate on 95.5, a pot on 95.75 | the same, one plate rolls on and falls late |
| 24-25 | 96 | third try, twice as fast (96, 96.5, 97, 97.5), sways for two beats from 98, the roll grows and grows, and on 100 nothing happens. Ding on 101. Ding on 103 | 4 `step`s, `ride` on 98 to 100, then he simply stands there. Two `tile`s: small bells on 101 and 103 |
| 26 | 104 | relieved theme | one jump |
| 27 | 108 | now all the plates: 108, 109, 110, slide down, roll | three `burst`s of plates stacked to the ceiling |
| 28-31 | 112 | **the cannon on 112**: a broad new tune in the violins and horns, a choir says "ooh" | `ride` from 112 to 115 out of the cannon through the top of the tent, `glide` on 116, second shot on 120 (`ride` to 123), `glide` on 124 |
| 32-33 | 128 | the see-saw: a blow on 128, 130, 132, 134, whistle up, down, up, down | four `ride`s of 2 beats: a strongman jumps on the other end each time, higher every time |
| 34-35 | 136 | runs down and dies away, somebody winds up a music box (141.5 to 143.5) | four `step`s down on 136 to 139, a `glide` on 140 into the dark |
| 36-39 | 144 | **the music box**: the theme at half speed on celesta and chimes. One tooth is broken: instead of the last note there is only a dry click, on 151 and on 159 | a tiny crooked ring inside a music box, one spotlight. `tile`s on 144, 148, 152, 156. The empty place of the missing tile is there to see on 151 and 159 |
| 40-41 | 160 | it gets stuck: the last two notes again and again, click on 163 and 167, a squeak on 162 and 166 | flat, the ballerina on the box jerks to and fro |
| 42 | 168 | a drum roll that lasts one beat too long, until 173 | flat, the spotlight looks for somebody |
| 43 | 173 | silence for two beats, then **a small honk on 175**. It is the note that was missing in the music box | the clown squeezes his nose in the spotlight |
| 44-51 | 176 | **the full ring a key higher**, everybody, the flight tune in the horns below. The band stops on 190, a trombone falls off alone on 191 | all lights on. Everything from before at once: hoops, drums as decoration, plates, seals. One jump a bar, crashes on 176 and 192 |
| 52 | 208 | the strings go mad | 8 `step`s up, half a beat each |
| 53 | 212 | the trombones go mad | two `ride`s of 2 beats on two elephants' trunks |
| 54 | 216 | the drummers go mad | four `drum`s on 216 to 219 |
| 55 | 220 | the woodwinds go mad | 8 `step`s down, half a beat each |
| 56 | 224 | tuba, bassoon and trombones, three elephant steps | three `burst`s on 224, 225, 226 |
| 57 | 228 | the clown, exactly on the beats: slides on 228, boing on 229, bass drum on 230, crash on 231 | a `glide` off a banana skin, the last stack of plates on 231 |
| 58-59 | 232 | theme, everybody | one jump, run |
| 60-61 | 240 | **the false ending**: chords on 240, 241, 242, the last one on 244. Applause from 245, a ding on 247 | the doghouse stands there, confetti, the pack bows on 244 ... |
| 62-63 | 248 | ... and off again, faster and wilder | the doghouse has wheels and drives off, everybody after it. Two jumps |
| 64-65 | 256 | the last chord grows, whistle up from 256.5. On 258.4 everything stops and only the whistle falls, **final blow on 260** with one honk inside | `ride` of 3.75 beats: the last cannon, a dive from the very top, through the roof of the doghouse on 260 (`burst`, `L.out` 260) |

- Sounds under the hits: drums (52 to 55, 68 to 71, 216 to 219), choked cymbals (60, 62), falls (87, 95, 231), proud steps (80 to 83, 88 to 91), plates (108 to 110), cannon (112), see-saw (128, 130, 132, 134), elephants (224 to 226), chords (240, 244, 256, 260).
- The hunter: the pile. From 176 on everything that broke so far rolls after the pack as one growing ball of plates, drums, hoops, the clown and one seal that still balances its ball.
- The joke of the level: nobody in the picture ever laughs. The band sits in the back in black suits and never looks up, only the tempo gets worse.
- `parts` in the chart: fanfare 0, ring 16, smear 48, clown 80, flight 112, box 144, wait 168, return 176, mad 208, false 240, real 248.

## Song: Kraken Shanty

`shanty`, module `songs_e_shanty.py`. 61 bars, 244 beats, 108.5 s. 140 BPM, beats 152 to 176 at 112, from 176 at 146. A minor, chorus in C major, calm in C, return in B minor, chorus in D major, the last bars in B major.

**How it swings.** Every beat is three triplets: heel, rest, toe. Boots stomp on beats 0 and 2 of a bar, hands clap on 1 and 3. So almost every note sits on a full beat or two thirds after it (`.6667`), never on a half. Decoration that moves in time should swing the same way: long, short, long, short.

**The hook** is the theme in sailor's boots: low note on beat 0 of the bar, the leap up on beat 1, then it tumbles down in long and short steps until beat 3. One jump a bar, pressed just before beat 1. In the bars after it the crew shouts HEY (beat 2) and HO (beat 3) while the whole band stops: nothing to do there, let something shout, wave or pop up.

**The chorus** is new and rolls like a swell: two quick steps up, then a note of two beats on beat 1. That is the wave that carries the dog.

| Bars | Beats | Music | Level |
|---|---|---|---|
| 0-3 harbour | 0-15 | two strokes of the ship's bell, a gull, boots on wood. Fiddle and whistle try the first leap. HEY 6, HO 7, HEY 11, HEY 15 | the jetty, then over the gangway onto the first deck. Ground notes, one free hop at 5 and one at 13. The crew leans over the rail and answers |
| 4-11 deck | 16-47 | the hook, four times. Band stops for HEY HO at 22-23 and 30-31, HEY at 47 | decks, coils of rope, low cabins. Jumps at 17, 25, 33, 37: gaps between two ships at 25 and 33, small things to hop over at 17 and 37. Quiet ground in the HEY HO bars |
| 12-19 crew | 48-79 | chorus in C, the crew sings "yo-HO-ho" under the long notes. HEY 55, HEY HO 62-63 and 78-79 | the first waves: `ride` "wave" 49-51, 57-59, 65-67. The bow dips, a wave takes the dog and sets it down on the next ship. Glide at 53 from a crow's nest. 68-76 runs down over the deck |
| 20-27 barrels | 80-111 | 80 theme, 84-87 four kettle drums, 88 theme, 92-95 four drums, 96 and 100 fast runs up, 104-106 three crashes, 109 the band holds its breath and swells | four barrels to bounce on, twice: land on 84 85 86 87 and 92 93 94 95. 96 and 100: ratlines or a ship's stairs, six steps of one tile in two beats, then two broad steps at 98 99 and 102 103. Crates of oranges burst at 104 105 106. 109-112 `ride` "crane": a net lifts the dog, and the light goes |
| 28-29 rise | 112-119 | tamtam, thunder rolls in, tuba and trombones creep up out of the depth by half steps | `shove` 112-116: the pack pushes a cannon, UGH at 113 and 115, it drops at 116 with a bang and is the bridge. Glide 116-119 over dark water with two yellow eyes in it. The backdrop changes to storm while the crate falls. ARGH at 119 |
| 30-37 kraken | 120-151 | a tentacle slams on every first beat: 120 124 128 132 136 140. At 120 and 128 the theme drags its feet, six even notes in a bar, because a kraken can't dance. At 125 and 133 the kraken answers on the tuba. 136 the crew sings the chorus against the storm. 144 145 146 148 crashes, 149 the biggest one, then only thunder that dies away | slams ahead of and behind the dog, they shake the deck and never hit. `ride` "arm" 126-128 and 134-136: a tentacle picks the dog up from below and puts it on the next wreck. Glides at 137 and 141 between ships that break apart. Masts burst at 144 145 146, the last hull at 149. From 150 there is nothing left but water and one plank |
| 38-43 calm | 152-175 | slower. A lone whistle, a held chord, humming, wood creaks at 153 157.5 162.7 167.3 170.5. Far bell at 154 and 165. One mandolin answers at 159 and 165-167. **172: one deep note under the ship.** Silence, then everything swells | a raft on flat water, moon or a gap in the clouds, reflections. Only long soft notes: hops at 153.3 and 160, glide at 160 and 164, no obstacle at all. 170-172 the water bulges. 172 the raft lifts one tile, a huge shadow and two eyes open below. 174-176 the kraken rises and the raft slides up its head |
| 44-51 return | 176-207 | everything, a step higher, full orchestra and choir. HEY HO 182-183, drums 188-191, run up 200-203, HEY 207 | sunrise after the storm. The kraken is a friend now: its head and arms are the course. Jumps at 177, 185, 193, 197. Bounce on its suckers at 188 189 190 191. Stairs at 200, one tile each, broad steps at 202 203 |
| 52-57 feast | 208-231 | the chorus in D major, bells and all. HEY 215 with the band silent for that beat, HEY 223, crashes 224 225 226 227, a held chord that grows for four beats | `ride` "arm" 209-211 and 217-219: the kraken throws the dog from arm to arm. Glide 213. Fireworks crates burst at 224 225 226. `ride` 228-231: the highest lift of the level, the whole fleet to be seen |
| 58-60 end | 232-243 | theme in B major, everybody the same notes, stops dead on 236 with a HEY. 237.7 and 238 the kraken alone: two low burps. 239 a squeak. **240 the last chord** | home harbour. 232-236 the pack runs down the arm onto the quay. 236 confetti, everybody freezes. 238 the kraken burps a bubble, 239 it pops on somebody's nose. 240 `burst` through the last crate, bell, doghouse. `finish(..., 240, up)` |

**What sounds look like.** Drums are barrels, the third time the kraken's suckers. Steps are ratlines and ship's stairs, in the feast the kraken's teeth would be funny. Slams are tentacles with a curl: they wind up over the deck for one beat, fall in the last quarter and stay down for half a beat. Bursts are crates, masts and the last hull.

**The hunter** is the kraken: nothing but bubbles behind the ship until 112, then eyes and two arms from 120 to 150. From 176 it doesn't hunt any more, it plays along and rocks its head on beats 0 and 2.

**Funny**: gulls that duck on every HEY, a crab that claps on 1 and 3, a ship's cook who loses his soup in every slam. **Grand**: 172 to 176, the raft on the head of something the size of an island.

**Exact moments**: 16 48 80 176 208 232 crashes of a new part. 116 the cannon drops. 120 to 140 every 4 beats a slam. 149 the ship is gone. 172 the deep note. 236 stop. 240 end. Lead notes on triplets are written with four to six digits, so take a beat for `steps` from the chart, letter blocks only on whole beats. In the bounce bars the note comes a third of a beat after the barrel, not half a beat.

## Song: Clockwork Symphony

`clock`, module `songs_e_clock.py`. 64 bars, 256 beats, 104.2 s. 150 BPM, from beat 192 at 156. E minor and G major, from 192 in B flat major.

**How it moves.** Strict sixteenths, nothing swings. Tick on beats 0 and 2, tock on 1 and 3, a small stumble at the end of every bar (3.5 and 3.75). Wheels of different sizes play figures of 5, 6, 8 and 12 sixteenths that only meet again after some bars: draw the cogs with different numbers of teeth and let them turn in jerks, one tooth per sixteenth or eighth, never smoothly.

**The hook**: tick tock is the theme. At 8 10 12 the xylophone picks its first notes out of the ticking, from 16 it runs at full speed: low note on 0, leap on .75, then down. From 112 the same notes stand twice as long and broad over the racing wheels: low note on 0, leap on 1.5 and held for 2.5 beats, and that long note is always a ride.

**The second idea** is the gear figure on the steps: up two, back one, up two, back one, in eighths. The steps should do exactly that, so the dog wobbles up like the tooth of a ratchet.

| Bars | Beats | Music | Level |
|---|---|---|---|
| 0-3 tick | 0-15 | somebody winds the clock: cranks at 0 and 1, a ratchet at 2. Ticks from 3. First notes at 8 10 12 14 | dusk, the factory is dark and asleep. A big key turns at 0 and 1. Lamps go on with the notes at 8 10 12. Ground only |
| 4-11 pizz | 16-47 | first wheel: plucked strings in sixteenths, xylophone and clarinet. Theme at 16 24 32 40, flute and bassoon answer at 22 and 30 | one cog turns, then two. A hop per theme at 16.75, 24.75, 32.75, 40.75, only two of them over a gap. Glide 38-40 from a pipe. Conveyor belts as ground look |
| 12-19 keys | 48-79 | second wheel: marimba, piano, celli. Steps at 48 56 72. **62 and 63 the machine skips a beat**, only two cranks and the melody. Letter blocks 68 and 70 | piano and xylophone keys that light up: 48-51.5 and 56-59.5 wobble up, 72-75.5 wobble down, 1.5 tiles apart. Jumps of three beats at 52 and 60. The wheels in the back all stand still from 62 to 64 and start with a jerk. Blocks 68 70 |
| 20-27 hammers | 80-111 | third wheel: hammers on the anvil at 81 83 89 91 97 99 101 103, boilers, steam at the end of every bar. Boiler drums 84-87 and 92-95. Glides 96 98. Crashes 104 105 106, a hole, a swell from 108 | `slam` ahead and behind on each of the eight hammer beats. Bounce on boilers at 84 85 86 87 and 92 93 94 95. Steam lifts the glides at 96 and 98. Crates of screws burst at 104 105 106. `ride` "hook" 108-111 up out of the hall, gates open |
| 28-35 hero | 112-143 | the big tune: brass, choir, violins over the racing wheels. Long notes at 113.5 121.5 129.5. 143 everything stops for one beat, one ratchet click | the great hall, all wheels turn, gold light. `ride` "wheel" 113.5-116, 121.5-124, 129.5-132: a wheel as high as the screen takes the dog over the top. Between them broad, easy running. Glide 140-143 |
| 36-41 heat | 144-167 | too fast: each bar a step higher, hammers at 145 149 153 157, factory whistles at 151 and 159, bursts at 160 161 162, alarm in eighths from 164, **167 one blow and it stops dead** | red lamps, needles in the red, rivets pop, steam everywhere. Small jumps at 144.75 148.75 152.75 156.75. Boiler doors burst at 160 161 162. 164-167 a shaking bridge, 167 the last wall, and all goes dark |
| 42-44 stop | 168-179 | nothing. 168.5 a spring falls off. **170 one single tick.** 172 to 178 a celesta counts seven quarter notes over soft tick tock. 179 a squeak | complete standstill, all wheels frozen at an angle, only the dogs run. 168.5 a spring hops across the picture. 170 one lamp. 172-178 one lamp more with every note, no obstacle |
| 45-47 restart | 180-191 | something small starts again, cranks at 180 182 184, wheel after wheel comes in, `ride` 188-191 into the biggest swell of the song | `shove` 180-184: the pack pushes a lost cog in front of it. **184 it drops into the hole in the machine and fits**: that is why everything starts again. Wheels start one by one until 188, then a lift |
| 48-55 engine | 192-223 | key change, faster, twice the power: organ, choir, everything. Rides 193.5 201.5. Steps 208-215.5, 215 the band is silent for a beat. Drums 216-219, bursts 220 221 222 | the front of the factory opens, night sky, fireworks. Wheels 193.5-196 and 201.5-204, bigger than before. Two bars of wobbling keys. Boilers at 216 217 218 219. Bursts at 220 221 222 |
| 56-61 bells | 224-247 | **twelve bell strokes: 224 226 228 230 232 234 236 238 240 242 244 246**, the tune on top. Rides 225.5 and 233.5, glide 244-248 | the clock tower. A huge face stands behind it all, its hand jumps to the next hour with every stroke and is at twelve on 246. The course climbs the tower on wheels at 225.5-228 and 233.5-236, easy jumps at 237.5 and 241.5, glide from the bell at 244 |
| 62-63 end | 248-255 | a full chord at 248, cut off at 249.5. 250 a cuckoo, quite pleased with itself. 251 tick, 251.5 tock. **252 the last hammer is the last note** | 248 the roof, everybody freezes. 250 the cuckoo comes out over the door of the doghouse. 252 the big hammer comes down, `burst` through the last wall, only a bent spring is left where the cuckoo was, and it looks out next to it, unhurt. `finish(..., 252, up)` |

**What sounds look like.** Drums are boilers with a lid that jumps. Steps are piano keys in the hall (48 to 80) and xylophone bars on the tower side (208). Slams are steam hammers on an anvil, sparks on the beat, white steam 2.5 beats after the first one of a bar. Bursts are crates, boiler doors, the last wall. Rides are wheels, the dog stands on a tooth.

**The hunter**: until 144 none. From 144 to 167 the overheated machine itself: a wall of steam with two round gauges that look like eyes. From 192 the big bomb from Boom Works may roll along behind the pack, ticking, its fuse gets shorter with each of the twelve strokes and at 252 the hammer puts it out.

**Funny**: the beats where the machine stumbles (62, 143, 215), the celesta that counts to seven, the cuckoo. **Grand**: 112, 192 and the clock face.

**Exact moments**: 48 80 112 128 192 208 224 248 crashes of a new part. 143 and 215 silence for one beat. 167 dead stop. 170 the tick. 184 the cog fits. 246 the twelfth stroke. 252 the last hammer. All beats of steps, blocks and drums are halves, so they can be written as they are.

## Song: Temple Run

`temple`, module `songs_d_temple.py`. 59 bars, 236 beats, 102.7 s with the tail. 128 BPM, from beat 64 on 146, from 176 on 152. A minor, the return in B minor, the last chord B major.

**How it moves.** Straight sixteenths, nothing swings. The whole song walks on one stomp: long, long, long, short, short (0, .75, 1.5, 2.5, 3 in the bar), and the next bar answers boom, boom, boom-boom-boom (0, .75, 1.5, 2, 2.5), then the crowd shouts HEY on 3. The theme sits on the same stomp: low note on 0, the leap up on .75, then it tumbles down on 1.5, 2.5, 3, 3.5. One jump a bar, pressed just before .75.

**The second tune** is the vine tune: two quick steps, then a note of three beats that swings up. First quiet with horns over the jungle (48), then with everybody over the chasm (96), last in D major under the open sky (208), with the theme below it.

| Bars | Beats | Music | Level |
|---|---|---|---|
| 0-3 birds | 0-15 | log drums alone play the stomp, claps on 7 and 7.5. Birds answer each other at 5, 6 and 7, more birds at 10.5, 11.25 and 13.5. Something very big snores at 12 to 15 | dawn, wet leaves, steaming ruins. Flat ground, a few notes, one free hop at 8.75. A toucan on every log drum. The snore moves the leaves of a round "hill" in the back: it is the stone ball, overgrown |
| 4-11 sneak | 16-47 | the theme on plucked strings, each time answered by a short growl of the low brass (21.5 to 22.5, 29.5 to 30.5, 36 to 38.5). Claps from 32, everything grows from 40 | jumps at 16.75, 24.75, 32.75, 40.75, gaps at 24.75 and 40.75. Letter blocks at 22, 30, 38 are stone faces: hit from below they open one eye and growl. 7 `steps` from 44.5 to 47.5 up a stair of temple slabs, half a tile each |
| 12-14 vines | 48-59 | the vine tune, horns, choir, harp. Stops dead at 59.5 | three `ride`s "vine" with `pose: "hang"`: 48-51, 52-55, 56-59.5, each one longer and higher over a green valley with waterfalls. Four beats of ground are not needed between them, the dog lands for the two quick notes at 51 and 55 |
| 15 crack | 60-63 | **60 a stone cracks, everything is silent**, pebbles roll from 61, faster and faster, the ground shakes, somebody shouts GO on 63 | flat, no notes. At 60 the round hill behind the pack breaks loose, all birds fly up. The pack looks back at 61, at 63 it runs. This is the first time the hunter is seen: a stone ball as high as six dogs with a carved grumpy face that turns with it |
| 16-23 ball | 64-95 | faster. One bar theme over galloping strings, one bar answer: brass and choir slam 68 70, 76 78, 84 86 and the band stops for a HEY at 71, 79, 87. **Three walls 92 93 94** | the ball rolls behind. `slam` stone fists ahead and behind at 68 70 76 78 84 86, they come out of the temple's front, always two, left and right hand. Jumps at 64.75, 72.75, 80.75, 88.75 over holes that the ball simply fills up. In the HEY beats all stone faces along the wall open their mouths. `burst` rock 92 93 94: the ball makes the holes bigger behind the pack |
| 24-27 chasm | 96-111 | the vine tune, everybody at full power. **111 one beat of nothing but GO** | `ride` vine 96-99, `glide` 100, `ride` vine 104-107, `glide` 108. The ball rolls along on a ridge above, jumps when the pack jumps |
| 28 sun | 112-115 | C major, bell, the brightest bar | out of the trees for one bar, sunlight, the whole valley. One jump at 112.75 |
| 29 | 116-119 | small and quick, xylophone and plucked strings run down | 8 `steps` down, half a tile each: slabs that sink a little when stepped on, the ball rolls down the stairs behind, one bump per beat |
| 30-31 | 120-127 | theme again, then a run up in eighths | jump at 120.75, 8 `steps` up into the temple |
| 32-33 | 128-135 | **pillars: 128 130 132 134**, each a half step higher and louder | four `pipe`s with `slam`s beside them: pillars push the pack up while the hall falls down |
| 34-35 | 136-143 | one long high note, everything falls: drums tumble, trombones slide down, the tune trips down 140 to 142, then nothing | the floor is gone. `glide` 136-139.5 from the last pillar with broken slabs falling along, 140 to 142 five notes straight down the hole. The ball falls past the pack, looks surprised, a soft thud far below at 143 |
| 36-39 deep | 144-159 | **the quiet place.** A lonely flute, water drops at 144, 146.25, 148, 151.25, 152, 155.75. From 152 log drums far away, claps at 151, 155, 157, 159 | a dark flooded hall, blue light, glowing mushrooms. No obstacle until 152. Two letter blocks 153.5 and 156.5: glyphs that light up a whole wall painting: eight dogs that carry a ball. Rings in the water under every drop |
| 40-41 drums | 160-167 | only drums and feet: 160 161 162 163, then 164 and 166 higher, HEY on 165 and 167 | temple drums, `len` 1 on 160 161 162 163, `len` 2 on 164 and 166. The notes hang at the top of the bounce (`b + .5`, for the long ones `b + 1`). Carved frogs drum along in the back row |
| 42-43 doors | 168-175 | **stone doors slam open: 168, 170, 172, 173, 174**, each a chord higher. 175 the whole band takes a run | the same five beats are drums under the feet (`len` 2 on 168 and 170, 1 on 172 173 174) and doors ahead: each one that opens lets a bigger beam of light in. Behind the last one the ball waits, wet and angry |
| 44-51 escape | 176-207 | **the return, a key higher**, choir and all drums. Stops for HEY at 183 and 191. 8 quick notes up from 196. Three blows 204 205 206 | everything at once in golden evening light. Jumps at 176.75, 180.75, 184.75, 188.75, 192.75, 200.75, holes only at 180.75, 188.75, 200.75. `steps` 196 to 199.5. `burst` 204 205 206, the last one is the outer wall of the temple |
| 52-55 sky | 208-223 | the vine tune in D major, bells, the theme underneath | outside, high above the jungle at sunset. `ride` 208-211 and 216-219, `glide` 212 and 220. The birds from the beginning fly along, one sits on the ball |
| 56-57 gate | 224-231 | everybody plays the stomp together, no harmony. Dry blows on 228 228.75 229.5 230 230.5, then HEY on 231 with nothing but clapping hands and drums | the last bridge, straight, the ball half a tile behind. The gate sinks a bit with every blow |
| 58 | 232 | **the last hit, the gate falls shut**, B major. At 236.5 a dull "tock", at 237.5 a small bird | the pack slides under it on 231, the gate slams on 232 (`slam`), `L.out` 234. The ball bumps against the gate from inside at 236.5, dust. A bird lands on top and tweets |

- **What sounds look like**: log drums are hollow trunks with birds, drums are temple drums with a carved mouth. Slams are stone fists and doors. Steps are slabs with one glyph each. Bursts are rock walls with a face that looks sorry just before it breaks. Rides are vines, the last two are flower garlands.
- **The hunter**: the ball, asleep from 12, awake from 60, gone from 143 to 174, back until 232. It always jumps the holes a moment after the pack and gets a new thing stuck to it in every part: a vine, a parrot, a sign, a helmet.
- **Funny**: it is not evil, it wants to play fetch. The wall painting at 156.5 tells it, the bump at 236.5 confirms it. **Grand**: 48, 112, 168 to 176, 208.
- All beats of steps, blocks and drums are halves, so they can be written as they are. Everything on `.75` is a jump.

## Song: Grand Finale

`finale`, module `songs_d_finale.py`. 65 bars, 260 beats, 111.3 s with the tail. It starts at 108 BPM and gets faster every bar from 16 (116, 124, 132, 140), 150 from beat 32 to 239, broad at the end: 138 from 240, 122 from 244, 150 again from 248.

**The idea.** Every world comes back in its own clothes, a few bars each, and every time the whole orchestra grabs the tune and lifts it one step: G, A, B minor, C minor, D, E, F sharp minor, G. Behind each lift stands a wall with the next world painted on it, and the pack runs right through (`burst` on 32 48 64 80 96 112 128 144). In most worlds the theme leaps at .75 of the bar, so the jump stays the same and only the clothes change.

| Bars | Beats | Music | Level |
|---|---|---|---|
| 0-3 stars | 0-15 | the theme on a celesta and a harp, alone | night, a meadow under a huge sky. Flat, one small hop a bar if you like. Every note lights a star, together they draw a dog |
| 4-7 wake | 16-31 | flute, horns, choir, drums come in one by one, each bar faster. 8 quick notes up from 28 | the stars begin to fall behind the pack, hills roll by faster. Hops at 16.75, 20.75, 24.75. `steps` 28 to 31.5 up a ramp of light to the curtain of a huge theatre |
| 8-11 **Sunny Meadow** | 32-47 | banjo and fiddle, stomping and clapping. 40 the orchestra takes over, HEY on 43, up a scale from 44 | `burst` 32 through the curtain. Fence, hay, snail. Jumps at 32.75, 36.75, 40.75. `steps` 44 to 47.5: up, down, up again like on hay bales |
| 12-15 **Puddle Pier** | 48-63 | a shanty: six even notes a bar, two thirds of a beat each (48, 48.667, 49.333 ...). Gulls 53 and 55, HO on 54.667. 56 everybody | `burst` 48. Rafts that rock on 48, 50, 52 and so on. Leaps at 48.667, 52.667, 56.667. At 60 the last raft climbs a wave in six steps |
| 16-19 **Vine Valley** | 64-79 | the stomp of Temple Run with choir. Drums 68 69 70 71, HEY on 71. 72 brass | `burst` 64. Jump 64.75. `drum`s on 68 69 70 71, `len` 1, notes at the top (`b + .5`). Jump 72.75. `steps` 76 to 77.5, one down, 78 to 79.5. The stone ball rolls by in the back, wearing a ribbon |
| 20-22 **Lantern Night** | 80-91 | suddenly quiet: English horn and celesta, a waltz in three over the same beat (steps on 80, 83, 86, 89) | `burst` 80 through a paper moon. `glide` 81-83, flat after it. Lanterns swing in threes, small ghosts dance in pairs |
| 23 | 92-95 | **BOO on 92**: organ, choir, everybody. Then a run up from 94 | the big ghost jumps up through the path: `burst` on 92, it is made of paper too |
| 24-27 **Windy Peaks** | 96-111 | broad horns over sleigh bells and icy strings, from 104 the theme at full speed | `burst` 96 through a snowball. `glide` 97.5, long slides downhill, jump 104.75. 108 to 111.5 plain running notes |
| 28-31 **Wob Fair** | 112-127 | a circus gallop on the xylophone. Clown horn on 115 and 119, squeak on 119.5. 120 everybody | `burst` 112 through a hoop of paper. Hop 112.5 and 116.5, letter blocks on 115 and 119 are clown noses that honk. Jump 120.75. `steps` 124 to 127.5 |
| 32-34 **Boom Works** | 128-139 | hammers on every beat, big ones on 128 130 132 134 136 138 | `burst` 128, `slam` on the six big hammers, ahead and behind. Jumps 128.75, 132.75, 136.75 |
| 35 | 140-143 | four heavy steps up, 140 141 142 143 | `shove` 140-144: the pack pushes the last bomb of the works in front of it |
| 36-39 **Starlight** | 144-159 | the sky opens: choir sings the theme, harp and celesta | **the bomb goes off on 144 as a firework** (`burst`), the ground stays behind. `ride` "star" 145-148 and 153-156: shooting stars take the pack from one planet to the next, landing for four slow notes. Low gravity look |
| 40-41 | 160-167 | bigger and bigger. A whistle climbs from 166 | `ride` 161-164, `steps` 164 to 165.5 on small stars, then **`ride` 166-168: up to the ceiling, the turn is on 167** |
| 42-46 **upside down** | 168-187 | **the whole orchestra stands on its head**: tuba and bassoons play the theme mirrored (it leaps down where it always leapt up), piccolo and bells play the bass, the drum kit has kick and snare swapped. Boing on 175, squeak on 183. From 185 a drum roll | `mirror(168, 188, up)`, all notes are `flip`. Below (that is, above) the pack hang the worlds it came through, upside down, with their animals looking up. One jump a bar at 168.75, 172.75, 176.75, 180.75, 184.75: the leap away from the ceiling goes with the note that falls. Only holes in the ceiling on 176.75 and 184.75 |
| 47 **the breath** | 188-191 | a blow on 188, then only one violin and a small ding on 189. Silence. 191 everybody takes a run | **`ride` 188-190: the fall, the turn back is on 189**, slow, all friends in the air at once, nothing else moves. 190 landing on a dark stage. 191 a line of light under a huge curtain |
| 48-51 glory | 192-207 | **the full theme, twice as slow and as broad as it gets**, over the gallop, with choir, organ, bells | `burst` 192 the curtain. A golden road over all the worlds. `glide`s 193.5, 196.5, 201.5, 204.5: wave after wave. In the back everybody met on the way runs along: snails, cats, gulls, ghosts, the ball, the clown, the kraken's arm |
| 52-53 | 208-215 | softer, only strings, horns and choir, growing | `glide` 209.5 and 212.5, clouds close in, the road gets narrow |
| 54-55 | 216-223 | two steps up 216 218, three blows 220 221 222, a run | `pipe` 216 and 218: two pillars of light lift the pack. `burst` 220 221 222 through three clouds |
| 56-59 curtain call | 224-239 | **the last key change**, theme at full speed. Each bar another world joins: banjo 224, drums 228, sleigh bells 232 and **one lonely honk on 235**, hammers 236. HEY 227 and 231 | jumps 224.75, 228.75, 232.75, 236.75, gaps only at 228.75 and 236.75. On each bar one world jumps up beside the road like a pop-up book. On 227, 231 and 235 the band stops for a beat, on 235 everybody looks at the clown |
| 60-61 | 240-247 | two giant chords, slower and slower, one step up each | `ride` "rocket" 240-243.5 and 244-247.5: two fireworks carry the whole pack to the highest point of the game. No ground needed between them, only a spark to hop over |
| 62 **false ending** | 248-251 | the last chord. It is over ... | `burst` 248: the doghouse, a banner, confetti. But the doghouse is cardboard, the pack runs right through it on 248. Behind it an empty stage, one lamp, the back of the scenery with its wooden props |
| 63 **the joke** | 252-255 | ... a kazoo tries the end of the theme all alone, 252, 253, and doesn't dare to play the last note. **A squeaky toy plays it on 254.** Silence | two notes on the ground, then somebody steps on a rubber bone on 254. Everybody stands still in the picture |
| 64 | 256-259 | **the last chord**, everything there is, bells ring on | `burst` 256: the back wall falls over, behind it the real doghouse in the meadow from the beginning, sunrise, the stars draw the dog again. `L.out` 258 |

- **The flip**: up with the ride 166-168 (turn on 167), on the ceiling 168-188, down with the ride 188-190 (turn on 189), first ground note on 192. No other `flip` anywhere.
- **What sounds look like**: walls between the worlds are painted cardboard with a real hole in the shape of the first dog afterwards. Drums 68 to 71 are the temple drums. Slams are the steam hammers. Steps change with the world: planks, slabs, stars.
- **The hunter**: nobody. This time everybody the pack ever ran from runs along, first in the back (from 64), then beside it (from 192), at the end they all sit in the audience.
- **Exact moments**: 32 48 64 80 96 112 128 144 a new world. 92 boo. 115 and 119 honks. 167 and 189 the world turns over. 188 to 191 nothing. 192 the curtain. 224 the last key. 235 one honk. 248 it seems over. 254 the squeak. 256 it is over.
- Steps, blocks and drums sit on halves. Only the shanty (48 to 63) counts in two thirds of a beat, take its beats from the chart (`.6667`, `.3333`), there are no steps in it.

## Song: Night Express

`express`, 144 BPM, 52 bars, 208 beats, 89.7 s. The chart is the old one, the finished level stays valid. New is only the playing: a boom-chicka train band with steel guitar, brushes and pizzicato basses, a full brass section, and a choir that is the whistle of the train ("woo-woo"). The song starts on A, the last quarter stands in B.

| Bars | Beats | Music | Level and show |
|---|---|---|---|
| 0-3 | 0-16 | The engine wakes: slow heavy steps get closer together, a station chime rings on beats 1, 1.75 and 2.5, the guard whistles on 3.25. The brass tries the first note of the theme three times, the train answers | Night platform, steam from below, the station clock lights up with the chime. The wagons jerk on 4, 8 and 12 |
| 4-7 | 16-32 | Theme with strings and clarinet over boom-chicka-boom. Everything stops on 30, only the train and the choir call on 30.5 | Easy roofs, letters in the air. On 30.5 all chimneys puff at once |
| 8-11 | 32-48 | Theme with trumpets and horns, a banjo joins, horns sing against it. "Woo-woo" on 38.5 | The train is at speed: telegraph poles, houses with lit windows |
| 12-19 | 48-80 | A bar of theme, a bar of drums, four times. The drum bars are marches: the whole band stamps on every beat, the crowd claps between and shouts. Three hits on 76, 77, 78 with choir | The barrels are drums, a dent and dust at each hit. The crates of 76, 77, 78 burst with the shouts |
| 20-27 | 80-112 | The tunnel, very quiet: hand chimes, vibraphone, harmonica, the choir as a low "u". Every chime note has a soft echo one beat later. Far away on 94.25 the train answers itself | Dark, lamps pass, each wagon roof lights up when its note rings, and a second time weaker one beat later. A pale wagon with its own lights drives beside on 94.25 |
| 28-31 | 112-128 | The ghost comes: the theme climbs one step every bar, hammer blows every two beats, "woo-woo" higher each time on 114.5, 118.5, 122.5 and 126.5 | The ghost of the old engine behind the pack. Its headlight flares on the four calls, the signals slam on the blows |
| 32 | 128-132 | Shove: four chords, each half a tone higher, "ho!" on every beat, a ratchet between them | All dogs push the wagon, it gives one notch per beat |
| 33-35 | 132-144 | Up the scale over one held chord. Three hits with choir on 140, 140.75 and 141.5, then silence. In the silence only the whistle, 142.5 | Xylophone stairs, three walls. On 142.5 everything holds its breath, a white cloud over the whole picture |
| 36-43 | 144-176 | New key, everybody plays. Stop on 158, the choir alone calls on 158.5 | Out of the night, the moon is huge, fireworks of sparks on 144 and 160 |
| 44-47 | 176-192 | The band drops out twice: a xylophone alone with bass and clapping (176-180), a grand piano alone (184-188). In between the full band | The wagon roofs are a xylophone and a piano, keys go down under the paws. The passengers clap on 1 and 3 of these bars |
| 48-51 | 192-208 | Last theme, then the big ending: B on 200, G on 202, A on 204, home on 206 | The dogs leave the last drum on 200.5, fly over three chords and land on the engine on 206 |
| tail | 209, 209.75 | A small, happy toot-toot | The engine puffs twice, the front dog has the hat of the driver |

Funny: the choir takes the whistle completely seriously. Grand: the silence with the lonely whistle on 142.5, right before the new key.

## Song: The Big Drill

`drill`, 108 to 144 BPM (a bit faster every eight bars), 48 bars, 192 beats, 96.3 s. The chart is the old one, the finished level stays valid. New is the playing: a mountain full of trolls (low brass and men's choir), a real church organ, crystals of celesta, harp and chimes, and a sunrise with everything the kit has.

| Bars | Beats | Music | Level and show |
|---|---|---|---|
| 0-4 | 0-20 | On tiptoe: plucked basses, bassoon and clarinet play the theme very softly. A small pickaxe goes "tink" on 1.5 and 3 of every bar | The pack sneaks past the camp, lamps low. A lone mole hammers with the tink |
| 5 | 20-24 | Everybody freezes. A troll snores: up to 21.75, down from 22 | The dogs stand still in the picture as far as the run allows: ears flat, eyes wide. A blanket goes up and down with the snore |
| 6-7 | 24-32 | Tiptoe goes on, a little faster | The last tents, then the hole down |
| 8-14 | 32-60 | Crystals: runs of celesta and harp, long chimes, a far choir. The highest note floats from 57.5 to 59.75 | Every crystal shines in its own colour with its note. On 57.5 the whole cave lights up once |
| 15 | 60-64 | Nearly nothing. A ratchet turns: 61, 61.5, 62.5, 62.75, 63 | Behind the wall something is wound up. Dust falls with every click |
| 16-17 | 64-72 | The drill breaks in on 64: gong, brass, choir. Then the riff of the trolls, crawling in half tones | Rock bursts, the drill fills a third of the picture, its driver looks as surprised as the dogs |
| 18-23 | 72-96 | Chase: the trolls chant "oh" on 0 and 1.5, stamping on 0, 1.5 and 3. In bar 21 (84-88) the whole band plays only the rhythm of the theme | Beams crash with the stamping. In 84-88 the ground breaks piece by piece, one piece per blow |
| 24-30 | 96-124 | The organ: a slow, huge chorale, the theme in the pipes, choir around it, each bar higher | Giant pipes rise out of the ground, each blows when its note comes |
| 31 | 124-128 | Three walls: 124, 125.5, 127 with shouting choir | Rock, planks, rock |
| 32-35 | 128-144 | Gallop and floating in turns. 132-136 and 140-144 are light: harp, flute, soft choir, only sticks under it | Mine carts jump, then long glides over glowing lakes |
| 36-37 | 144-152 | March of the kettles, "ho!" on 0 and 2 of the bar, clapping between | Eight kettles, the trolls of the drill now stamp along, they like it |
| 38 | 152-156 | Shove: four chords in half tones, "ho!" on each | The last cart has to go, one notch per beat |
| 39 | 156-160 | One blow on 156, then a breath. Three notes rise out of nothing on 157, 158, 159 | The drill falls into its own hole on 156. Darkness, then a thin line of light that grows with the three notes |
| 40-46 | 160-188 | Sunrise in major: organ, bells, choir, horns, everything | The mountain opens, warm light, flower meadow. The best picture of the level belongs on 160 |
| 47 | 188-192 | The ending rolls out: 188, 191, and home on 192 | The dogs reach the top on 188, the sun is full on 192 |
| tail | 196.75 | One last soft "tink" | The mole is still working |

Funny: the snore, and the trolls who begin to sing along. Grand: from the thin line of light on 157 to the sun on 160.

## Loop: Vine Valley

`client/sounds/music_vines.ogg`, 112.5 BPM, 48 bars, exactly 102.4 s, seamless. Table: `vines: { volume: 0.2, start: 0.4, end: 102.8 }`. A warm morning between old stones: marimba and log drums keep one gentle pattern in 3-3-2, plucked basses, nylon guitar, wooden flutes. Nothing is loud and nothing is in a hurry. One beat is 0.5333 s, handy for things that swing: a vine that takes 4 beats needs 2.13 s.

| Bars | From second | What plays |
|---|---|---|
| 0-7 | 0.0 | The valley wakes: only the pattern, bird calls of ocarina and tin whistle, a horn far away calls the first three notes of the theme, a clarinet answers |
| 8-15 | 17.1 | The theme, half as fast as in the songs, sung by the clarinet over the guitar |
| 16-23 | 34.1 | The theme a fourth higher with flute and recorder, congas join |
| 24-31 | 51.2 | The temple: no pattern, minor, English horn, a very soft choir, harp and chimes, a deep frame drum |
| 32-39 | 68.3 | The widest place: a new song of horns and violins, flutes and marimba answer |
| 40-47 | 85.3 | Evening: guitar and vibraphone hum the beginning of the theme, the pattern goes on into bar 0 |

## Loop: Wob Fair

`client/sounds/music_fair.ogg`, a waltz with 144 quarters a minute, 80 waltz bars, exactly 100 s, seamless. Table: `fair: { volume: 0.2, start: 0.4, end: 100.4 }`. A carousel at sunset that is a little too old and very happy about it. One waltz bar is 1.25 s: a carousel, a big wheel or a swing that turns in a multiple of that moves with the music.

| Waltz bars | From second | What plays |
|---|---|---|
| 0-7 | 0.0 | A music box starts the theme as a waltz, then the basses begin to walk |
| 8-23 | 10.0 | The carousel: clarinet and accordion with the whole theme, tuba and guitar go oom-pah-pah |
| 24-39 | 30.0 | A silly tune of its own for the bassoon, the tuba answers with three notes, later oboe and horns |
| 40-47 | 50.0 | The sun goes down: no drums, a lonely violin plays the theme one note a bar, harp, celesta, soft choir |
| 48-63 | 60.0 | The lamps are on: violins with everybody, horns sing against it, little bells |
| 64-71 | 80.0 | The tuba wants to play the theme too, and may |
| 72-79 | 90.0 | It gets late: flute and clarinet, the harp leads back to the music box |

## Songs Kraken Shanty and Clockwork Symphony: which jumps may be needed

`test/runner.test.ts` wants at least 6 beats between two places where a dog that never presses falls in. The leaps of both songs come every 4 beats in some bars, so there only every second one is a gap, the other stays a free hop over flat ground.

- `shanty`: gaps at 25, 33, 177, 185, 193. Free hops: 5, 13, 17, 37, 197, 233.
- `clock`: gaps at 24.75, 40.75, 52 and 241.5. Free hops: 16.75, 32.75, 60, 64.75, 144.75, 148.75, 152.75, 156.75, 237.5.

## Songs Barnyard Parade and Circus Gallop: which jumps may be needed

"One jump a bar" in both tables is where the music leaps, the press belongs about 0.35 beats after the bar line (bars start at the beats below). Those leaps come every 4 beats and gaps need 6 beats between them, so at most every second one is a gap, the others are free hops over flat ground. Drums, steps, rides and bursts need no press.

- `parade`: gaps at 24, 32, 40, 56, 72, 116, 124, 180, 188, 200. Free hops: 12, 16, 20, 28, 36, 44, 48, 64, 76, 112, 120, 136, 140, 144, 152, 176, 184, 192, 204.
- `circus`: gaps at 24, 32, 40, 56, 72, 180, 188, 196, 204, 236. Free hops: 12, 16, 20, 28, 36, 44, 48, 64, 76, 104, 176, 184, 192, 200, 232, 240, 248, 252.

## Loop: Boom Works

`client/sounds/music_works.ogg`, new recording of the old loop: same tempo, course, length and table, the melody stands in the same places. 112 BPM, 46 bars, exactly 98.571 s, seamless. Table: `works: { volume: 0.2, start: 0.4, end: 98.971 }`. A machine that is proud of itself: a dry march with clock ticks, anvils and small puffs of steam. One beat is 0.5357 s, one bar 2.1428 s, handy for presses, pistons and cog wheels. The ticks stand on every beat, only bar 34 has none.

| Bars | From second | What plays |
|---|---|---|
| 0-3 | 0.0 | The machine starts: bassoon and celli with the theme in minor, clarinet and violas join in |
| 4-11 | 8.6 | The march: trombones, later horns, at the end trumpets, tuba and basses walk below |
| 12-19 | 25.7 | Small cogs: pairs of woodwinds, plucked basses, xylophone |
| 20-27 | 42.9 | The wide tune of horns with a men's choir behind it, the bassoon goes on working below |
| 28-31 | 60.0 | Four gears: every bar the theme starts three semitones higher with other players, anvils hammer its rhythm |
| 32-34 | 68.6 | The fuse: a roll on one bass note, steam, everything climbs |
| 35 | 75.0 | One hit, then only the clock |
| 36-43 | 77.1 | The whole works: trumpets and trombones with the theme, horns and choir with the wide tune |
| 44-45 | 94.3 | Steam, the bassoon starts again and leads into bar 0 |

## Loop: Starlight

`client/sounds/music_stars.ogg`, new recording of the old loop: same tempo, course, length and table, every melody note stands in the same place. 88 BPM, 40 bars, exactly 109.091 s, seamless. Table: `stars: { volume: 0.2, start: 0.4, end: 109.491 }`. Floating high above everything: long quiet stretches, a choir far away and one place where the sky opens. One beat is 0.6818 s, one bar 2.7273 s, handy for things that float up and down.

| Bars | From second | What plays |
|---|---|---|
| 0-3 | 0.0 | Celesta and harp hum the beginning of the theme, a flute answers |
| 4-11 | 10.9 | The theme from hand to hand: clarinet, oboe, flute, horns |
| 12-19 | 32.7 | The long rising tune of the celli and the English horn over very soft violins |
| 20-23 | 54.5 | Horns, flute and trumpets climb, the choir comes nearer |
| 24-31 | 65.5 | Horns and trumpets with the theme, sopranos sing the rising tune above it |
| 32-35 | 87.3 | The one big place: three chords go up, bells, low brass, everybody. From bar 35 it fades |
| 36-39 | 98.2 | Far away again: one horn, a clarinet, celesta and harp lead back to bar 0 |

## How much there is to press in a music level

A pretty level that plays itself is no fun. Every music level asks for 44 to 54 presses (the finale up to 58), never makes you wait more than 12 beats (16 over a ride), has at least 2 presses in every 4 bars except the first and the last, and gets busier in chases and climaxes. Somebody who never presses gets 45 to 68 % of the notes, somebody who only taps 75 to 92 %, somebody 0.35 beats early or late nearly all. A dog in a bubble collects nothing, so a fall costs the melody for a moment and nothing else.

Extra presses are friendly: a hop over flat ground with the melody on its arc, something to bump or stomp. Real gaps stay at least 6 beats apart.
