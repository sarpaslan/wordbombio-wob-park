# Wob Park: two music runner chapters, and ice cubes instead of the rope (2026-12-23)

Built 2026-12-23. Kept as the reference for both.

Read `plans/wob-park-overhaul.md` first: its rules, netcode rule and art contract hold here. Game repo: `D:\projects\wordbombio-gamemodes\wob-park`.

## What the owner asked for

> add a new chapter before ICE map it should be instrumental, like rayman legend one we create a special music, and character just keeps running and plays the songs as we go, it should be really cool and good instrumental songs not crappy ones, make sure like jumping + collecting stuff, everything matches with beat maybe also pushing things and breaking walls as beats etc. Make sure its just a runner and casual levels and only keep that section 1 level, after ice chapter it should have 1 more of those so those are special bonus chapters that only has 1 level and they are instrumental chapters as fun, make it fun as possible

> for example like 5-5 episode where we run from something. use 5-5 as example, this hitting things [the letter blocks R U N] makes sounds or collecting things or these [the stompers with red eyes] can make sounds when they hit to pace the song properly

> also this rope idea is working a bit weird maybe we bring another mechanic instead of rope that can be interesting

> make it so this instrument episodes not that hard so its more like relaxing and fun

## Relaxed (newer than the rest, wins where they differ)

- **Slower run**: 3 tiles a beat, about the speed the dog has everywhere else, so there are 3 beats to see things coming on a phone.
- **Few things you must do**: at most one obstacle that needs a press every 2 bars, never two within 4 beats, always at the same kind of spot in the bar. Everything else is a treat, not a test.
- **Wide windows**: an obstacle is cleared by pressing up to 0.4 beats early or late.
- **Running alone is already music**: about half of the notes lie at running height. Someone who never presses collects 50 to 55 % of them, someone who only taps once a bar at least 85 %. Glides, high roads and letter blocks are the extra.
- **Notes come to you**: within about 2 tiles they fly to the dog, but only 1.25 tiles upward (`RUN.ABOVE`), so high notes need a jump.
- **The song never breaks**: a missed note is only played softer (the lead drops to about 40 % for that note), never silent.
- **Nothing is mean**: stompers never hit a dog, they slam just ahead or behind and are steps to hop on. Walls and crates always burst. The bubble takes at most 2 beats and still collects what it floats through.
- **The hunter is a playmate**: it keeps a comfortable distance, looks silly when it bumps into things, and never fills the screen.

## The order

1 Sunny Meadow (5), 2 Puddle Pier (5), 3 Lantern Night (5), **BONUS Night Express (1)**, 4 Windy Peaks (5), **BONUS The Big Drill (1)**, 5 Boom Works (5), 6 Starlight (5). 32 levels.

`client/levels.js`: a chapter is `{ id, name, theme, levels, bonus? }`. `L.theme` picks the art (0 to 5 as before, 6 `express`, 7 `drill`), `L.part` and `L.parts` its place in the chapter, `L.stage` is "BONUS" for a bonus chapter. Find a level with `startOf("peaks")`, never with a number.

## The one idea

**The dog is the instrument.** The band plays by itself. The melody, the Word Bomb theme, is only heard while you play it: each thing you collect or hit is one note of it. In every bar of the theme the melody leaps up an octave and falls back (A4 A5 E5 C#5 D5 C#5 at beats 0, .75, 1.5, 2.25, 3, 3.5), so one bar is one jump. Someone who only listens and presses when it feels right should get most of it.

## Rules of a music level

- **The dog runs by itself, and its x is the music.** `x = RUN.X0 + RUN.V * beat`, `RUN.V` = 3 tiles a beat, `beat` from the song's tempo map and `w.tick - w.data.at`. Never integrated, never pushed, never stopped. Faster music is a faster run.
- **One button.** Tap = short hop. Hold = full jump, and still held on the way down = the ears spread and the dog glides. So a short note is a tap and a long note is a hold. Left and right do nothing.
- **Jumping is worked out in beats, not seconds**: the same jump covers the same tiles at every tempo.
- **Nobody dies and nothing restarts.** Miss a gap or run into something: a bubble carries the dog along the path for at most 2 beats and pops on a beat over safe ground. A dog nobody touches still arrives at the end.
- **Generous.** A note counts when the dog passes within about 2 tiles (1.25 for notes above it; in a bubble always 2). An obstacle can be cleared by pressing up to 0.4 beats early or late.
- **Dogs pass through each other**, nobody can get in the way.
- **On your screen your dog is in front.** Everybody has the same x at the same moment, so on each screen the own dog leads and friends follow 2 tiles (two thirds of a beat) apart, in slot order, drawn from where they really were when they passed that spot. Their picture is never late or guessed, because it is meant to be that much older. Someone watching sees the lowest slot in front.
- **Everything else is a function of the beat or of your own dog**: no entities besides the dogs, the key and the door. Walls break, letters light up and notes vanish on each screen when the dog in front gets there.
- **Something hunts you**, only for show: it comes a little closer when you miss and falls back when you play well. It never catches anyone.
- Something new every 8 bars. Every 8-bar section shows its trick once in an easy place, then plays with it.
- No text on screen besides the level name card and a small count of notes collected in the game's own style. No "Perfect!".
- No leaderboard for bonus chapters (everyone takes the same time). A cleared bonus level gives the usual points.

## Songs

One tempo map and one bar plan, fixed. Beats count from 0 and bars from 0, 4/4.

**express** "Night Express", 144 BPM, 52 bars, 208 beats, 86.7 s, A major, gallop:

| Bars | Music | Level |
|---|---|---|
| 0-3 | the train starts: chuffing drums, low strings, whistle | roofs, a few easy notes on the ground |
| 4-11 | theme, brass and violins | one jump a bar over the gaps between cars |
| 12-19 | theme again, bigger, with drums | drum cars: land on a drum and bounce to the beat; crates and walls burst on the crashes |
| 20-27 | tunnel: quiet, pizzicato, harp, bells | letter blocks overhead, W O R D B O M B: one hit with the head is one note; long glides |
| 28-35 | build-up: snare roll, rising brass | stompers slam on the strong beats just ahead and just behind; the pack shoves a big crate for four beats and it drops into a gap as a bridge |
| 36-49 | theme in full, up to B major, tutti | everything together, xylophone and piano-key cars, the big ghost from 3-5 right behind |
| 50-51 | last chord | the engine, the doghouse, snowy mountains ahead |

**drill** "The Big Drill", 48 bars, 192 beats, 93 s. Tempo by 8 bars: 108, 114, 120, 128, 136, 144 BPM. Owner's minor version of the theme (Am Am Dm Dm F F E E) that breaks into A major for the last 8 bars. Sneaks, then grows without stopping, like a troll king's hall:

| Bars | Music | Level |
|---|---|---|
| 0-7 | pizzicato and bassoon on tiptoe, theme from bar 2 | mine tunnel, small hops, crystals chime |
| 8-15 | celesta, harp, clarinets | crystal bridges that light up underfoot, letter blocks |
| 16-23 | timpani, low brass: the drill breaks through the wall | the chase starts; its stompers pound the timpani part |
| 24-31 | organ and choir-like strings | organ pipes that rise and sink as steps; rock walls burst on the crashes |
| 32-39 | full gallop | long glides over the deep, drums, crate shove |
| 40-47 | A major, tutti | out of the mountain at sunrise, to the gate of Boom Works |

### `client/levels/songs.js`

Data only, written by the composer's script. A provisional one with the right plan and the plain theme is there now, so nobody waits.

```js
export const SONGS = {
  express: {
    tempo: [[0, 144]],          // [first beat, bpm], steps
    beats: 208,
    lead: [[16, 0.75, 69], ...], // [beat, length in beats, midi], one voice, sorted
    hits: [[48, "crash"], ...],  // strong moments the level should use: crash, timp, slam
  },
};
```

Audio: `client/sounds/song_<id>_band.mp3` and `song_<id>_lead.mp3`, same length, sample-aligned, `SONGS[id].lead_in` seconds of audio before beat 0, tail after the last beat. Played together they are the finished mix. Lead notes must be separate enough that closing the lead for one missed note doesn't cut into its neighbours.

## Shapes in a music level

All in tiles; `b` is the beat something happens on, and `x = RUN.X0 + RUN.V * b`.

| Field | Items | Meaning |
|---|---|---|
| `L.song` | string | id in `SONGS`; its presence is what makes a level a music level |
| `L.notes` | `{ b, x, y, len, midi, i }` | `x, y` is the note's middle; collected by passing within reach; `len` > 0.9 draws a ribbon to follow in a glide; sorted by `b` |
| `L.line` | numbers | the ideal way through the level: y of the dog's middle every 1/8 beat from beat 0 (`L.line[b * 8]`), what a ribbon follows from `b` to `b + len` |
| `L.way` | `[beat, hold]` | the button presses that collect everything, `L.line` is that run |
| `L.out` | beat | when everybody goes into the doghouse. The door is open from the start (`op` 1) and there is no key |
| `L.tiles` | `{ b, x, y, ch, midi, i }` | 2 x 2 letter block over the path, hit from below with the head; counts like a note, `i` runs on in one common count with notes |
| `L.drums` | `{ b, x, y, w, up, len, rise }` | throws the dog `up` tiles high exactly on `b` (one that lands early waits), it comes down after `len` beats, `rise` tiles higher. No press needed. Sunk half a tile over the roof |
| `L.bursts` | `{ b, x, y, w, h, kind }` | a wall the dog runs through; bursts on `b` |
| `L.slams` | `{ x, y, w, h, drop, beats, hold }` | a stomper that is down on each beat in `beats` and `hold` beats longer; `slamAt` = tiles below `y`, a bit negative while it winds up. Never hits a dog: it is up again before the dog comes, or it is the floor over a hole |
| `L.shoves` | `{ b0, b1, x, y, w, h }` | a crate the dog pushes from `b0` to `b1`, then it falls and is a bridge |
| `L.steps` | `{ b, x, y, w, kind, midi }` | xylophone plank, piano key, crystal: a solid that lights up and dips when the front dog is on it |
| `L.pipes` | `{ x, y, w, h, up, beats, hold }` | organ pipe, `y` its sunk top, that rises by `up` on each beat in `beats` and stays for `hold` beats; `pipeAt` = tiles above `y` |
| `L.cars` | `{ x, y, w, kind }` | what a roof belongs to, for the picture only |
| `L.hunter` | `{ kind, from, to }` | "ghost" or "drill", in beats |

Dog fields for it, all seen by everybody: `nc` (how many collected), `bb` (tick the bubble pops, 0 = none), `ni` (next item: all with `i < ni` are decided), `nm` (bit `i & 31` is 1 when item `i` was collected, valid from `ni - 16` to `ni + 15`). `a` = 5 (`RUN.SPREAD`) is a glide, 4 is shoving.

`client/sim/runner.js` exports, passed on by `client/world.js`: `RUN`, `beatAt(L, clock)`, `clockAt(L, beat)`, `beatX(beat)`, `runX(L, clock)`, `slamAt(s, beat)`, `pipeAt(p, beat)`, `shoveAt(s, beat, out?)` = the crate's `{ x, y }`, `itemsOf(L)` = notes and tiles by `i`, `stepRunner(me, input, w, L)`. `clock` is ticks since `data.at` and equals the place in the audio file (beat 0 comes `lead_in` seconds in). Cues: `note`, `miss`, `drum`, `bubble`, `pop`.

Levels are written in `client/levels/express.js` and `drill.js` with the helpers of `client/levels/score.js`, which runs the real step along `L.way` and puts every lead note on that path.

## Playing the song in time

The page plays both files itself (Web Audio) and follows the world's clock: song time = `(world.tick - data.at) / 60`, corrected for the device's output delay when it is known. Off by more than about 60 ms: jump there with a very short fade; less: bend the speed by at most 0.5 %. The lead opens a hair before a note that was collected and drops to about 40 % on one that was missed. A restart, a late join, a hidden tab and coming back all end up in time again.

## Ice cubes instead of the rope

The leash is deleted completely (field, code, picture, sound, sign, tests). Windy Peaks 4-3 and 4-5 are rebuilt around something that suits the snow:

- **Frost jets** blow in a rhythm you can see coming. A dog caught in one becomes an **ice cube**: it keeps the speed it had, slides, and can't walk or jump.
- A cube is **safe from spikes** and floats on water. Friends can push it, stand on it and ride it. So somebody gets frozen on purpose: to be the step, the bridge over the spikes, the raft.
- **Tapping jump cracks it**: five taps and the dog is free again, so nobody is ever stuck. Alone it works too: run into the jet at full speed, slide over the spikes as a cube, break out behind them.
- It is one dog's own state, predicted by its own `step` like the rest of the dog; friends latch on to it the way they latch on to a crate.

Dog field `fz` (u8, seen by all): 0 free, otherwise taps left. `L.frosts`: `{ x, y, w, h, period, on, at }`, kit method `frost(...)`. Cues `freeze`, `chip`, `thaw`.

4-3 gets a new name and teaches it. 4-5 stays the giant snowball, without anything tying dogs together, and may use one jet.

## Art keys

Drawn in `tools/art`, 8 px tiles, same style as the rest. Sizes are art pixels (8 = one tile), `w` and `h` in a key are tiles exactly as in the level data. All of these are in the atlas; anchors and more in `KEYS.md`.

**What the level data gives the picture** (baked into the level image, nothing to draw for the client):

| Data | Picture |
|---|---|
| `L.rail` | tile y of the top of the rails, default `L.h - 2` (0 counts as not set). Below it track bed to the bottom |
| `L.cars` `{ x, y, w, kind }` | `y` = its roof (= the solid's top). Body, windows, under-frame and the coupling to the next car are drawn from the roof down to `L.rail`, any height from 3 tiles up (6 is the normal one, 3 to 4 for `flat`). Every solid inside a car's box is drawn by the car, not as ground. Kinds `box flat drum piano xylo coal engine`. `engine`: `w` at least 22, its flat deck is `y`; the doghouse is its cab, so put `L.door.x` at `car.x + 3`; everything right of `car.x + 7` is boiler and chimney standing up to 4 tiles above `y`, picture only. Cars less than 1.6 tiles apart and each under 4.5 tiles wide share one chassis. Planks and xylophone steps get wooden stands down to the roof under them. `key` steps on a `piano` car are its keyboard, elsewhere they get a wooden piano frame |
| `L.tunnels` `[{ x, w }]` | rock wall behind everything over the full height, arches at both ends |
| `L.backs` `[{ x, theme }]` | from `x` on the backdrop (sky, far, mid, clouds, sun) is the one of `theme`: 8 `dawn` (snowy mountains, for express) or 9 `sunrise` (in front of Boom Works, for drill). Switch it when the middle of the screen passes `x`, in the middle of a tunnel at least 40 tiles wide, so nobody sees it. The ground changes at the exit of the tunnel around `x` |
| theme 7 | cave ceiling with stalactites a good way above the path (it keeps clear of every note, tile, slam, drum and burst), until the last tunnel ends |

Keep `L.h` at 30 or more with the rails near the bottom, so a phone held upright sees no edge.

**Sprites**

| Key | Size | What |
|---|---|---|
| themes 6 `express`, 7 `drill`, 8 `dawn`, 9 `sunrise` | as every theme | 8 and 9 are only ever a backdrop |
| `trainwheel:0..3` | 14 x 14 | centered on `atlas.levels[i].wheels` = `[[x, y, big], ...]` in art pixels. (`wheel:0..3` was already taken by the scales) |
| `drivewheel:0..7` | 26 x 26 | the same for `big` 1. `rod` 44 x 8 joins two of them: center it between the two wheels plus the pin's offset, `(cos, sin)(frame / 8 turn) * 7` |
| `smoke:0..3` | 24 x 24 | centered, a puff growing and thinning out. Starts at `atlas.levels[i].smoke` = `[[x, y], ...]` and drifts left and up |
| `track:6`, `track:8` | 64 x 16 | strip, repeats sideways, top at `L.rail`: draw it over the baked bed, scrolling left fast, before the wheels. Optional |
| `note:<c>:0..3` | 16 x 16 | centered, collectible, bobs and glints. `c` 0 to 5 from low to high: `[71, 74, 76, 79, 82]`, `c` = how many of them are not above `midi` |
| `notepop:0..3` | 28 x 28 | centered, burst of a collected note |
| `ribbon:<c>` | 16 x 6 | long-note trail, repeats sideways, may be cut into columns to follow a curve |
| `drum:<w>:0..1` | w tiles x (5 w + 4) px | kettle drum, top left at the drum's `x, y`, 0 at rest, 1 hit |
| `step:<kind>:<w>:<c>:0..1` | w tiles x 8 (`xylo`), 12 (`key`), 20 (`crystal`) | top left, 0 dark, 1 lit. `xylo` is an 8 px plank, its legs are in the level picture, `crystal` the tip of a column that the level picture continues to the ground or down the pit |
| `glow:<c>` | 32 x 40 | optional light around a lit crystal, drawn under the lit step at `x * 8 - 12`, `y * 8 - 10` |
| `pipe:<w>` | w tiles x 32 | organ pipe: the first 24 px are its top, the last 8 px repeat downward |
| `burst:<kind>:<w>:<h>` | w x h tiles | top left, kinds `crates planks rock` |
| `burstbit:<kind>:0..3` | 12 x 12 | centered pieces to throw |
| `glide:<dog>` | 112 x 14 | dog with spread ears: 4 cells of 28 x 14, right 0, right 1, left 0, left 1. Wider than the dog sheet's cell because of the ears: draw at `x - 14`, same height as a dog |
| `bubble:0..3` | 28 x 28 | centered on the dog's middle, 0 and 1 wobble, 2 and 3 pop |
| `drill:0..3` | 128 x 104 | the hunter of level 7, facing right: tip of the drill at (127, 56), tracks stand on y = 104. Frames turn the drill |
| `cube:0..4` | 18 x 16 | ice around a dog, drawn over it, same x as the dog's cell, feet at y = 15; 0 whole, 4 nearly broken |
| `cubebit:0..3` | 8 x 8 | centered pieces of ice to throw |
| `frost:<w>:0..2` | w tiles x 8 | the jet's nozzle, under it or beside it: 0 still, 1 about to blow, 2 blowing |
| `mist:0..3` | 16 x 16 | centered puff of freezing air for the jet |
| signs `hop`, `glide`, `freeze`, `thaw` | see `KEYS.md` | tap and hold as pictures; a dog in a jet; taps breaking it |

`crate`, `letter`, `stomp`, `socket` and `drum` sprites for `L.shoves`, `L.tiles`, `L.slams` and `L.drums` are baked for the sizes the levels use, like before.

**Scenery** (`deco` kinds) for theme 6: `luggage`, `gramophone`, `tuba`, `stovepipe`, `semaphore`, `stationclock`; for theme 7: `minecart`, `gems`, `pitprop`, `pickaxe`, `organ`, `dynamite`. Old ones that work in both: `crates`, `lamp`, `fence`.

Letter blocks, stompers, crates and the big ghost are already there.

## Who owns what

| Who | Files |
|---|---|
| Composer | `tools/audio/songs_c_*`, `client/levels/songs.js`, `client/sounds/song_*`, new effect files and their lines in `client/sounds/CREDITS.md` |
| Runner | `client/sim/runner.js`, `client/levels/express.js`, `client/levels/drill.js`, `client/levels.js`, `src/*`, `test/runner.test.ts`, `test/flow.test.ts`, `test/levels.test.ts` |
| Screen | `client/runner.js` (new), `client/main.js`, `client/hud.js`, `client/sound.js`, `client/picture.js`, `client/view.js`, `client/scene.js`, `client/ghosts.js` |
| Art | `tools/art/*` |
| Ice | `client/sim/dog.js`, `client/sim/boxes.js`, `client/sim/things.js`, `client/levels/peaks.js`, `client/dogs.js`, `client/props.js`, `test/peaks.test.ts`, `test/mechanics.test.ts`, `test/push.test.ts` |

Shared, small exact edits only, read again right before writing: `client/world.js`, `client/levels/kit.js`, `src/client.d.ts`, `test/play.ts`, `README.md`, this file.
