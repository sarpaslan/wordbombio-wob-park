# Wob Park sprite keys

`node bake.cjs game` reads `client/levels.js` and writes lossless `atlas-N.webp`, `show-<id>.webp`, `level-N.webp`, `font.webp` and `atlas.json` into the game's `client/art`. `node bake.cjs <game folder> <output folder> [show]` writes somewhere else. It prints a warning for a sign or scenery kind it doesn't know.

Sizes are art pixels (8 = one tile). `t` = theme: 0 to 5 as before, 6 Night Express, 7 The Big Drill, 8 snowy dawn and 9 sunrise (6 and 7 change into 8 and 9 through `L.backs`), 10 Vine Valley, 11 Wob Fair, `f` = frame, `w`/`h` in a key = tiles exactly as in the level data. "Feet" = bottom center of the sprite sits on that point. "Top left" = drawn at the box's own x, y. Everything that has a direction faces right: mirror it for left.

## atlas.json

| Field | What |
|---|---|
| `sprites[key]` | `[sheet, x, y, w, h]` |
| `levels[i]` | `{ file, players, at }`. `at[players[n - 1]]` = `[y, w, h]` of the variant for n players inside `file`. Levels with cars also have `wheels: [[x, y, big]]` (wheel centers, `big` 1 = `drivewheel`) and `smoke: [[x, y]]` (top of the chimney), in art px of the level |
| `marks["w:h:need"]` | `{ small, at: [[x, y], ...] }`, where the paws go on a crate, from its top left |
| `themes[t]` | `id, sky` (4 bands), `sunDrop, stars, water` (deep, light, foam), `glow, mote` (particle colors) |
| `font` | as before, with two more colors: `#7be495` and `#b9a37c` |
| `shows[id]` | the numbers of the `sheets` that only this music level needs, `show-shared.webp` (pieces of more than one music level) and `show-<id>.webp`. All other sheets are needed from the start |

`layers` is gone, replaced by `levels[i].players`.

Level images already hold ground, planks, pillars, ice, spikes, scenery and frame 0 of belts. They leave out solids with `team`, `flip` or `beat`: draw those every frame. Solids with `honey: 1` get their golden top there too.

## Backdrop

| Key | Size | Notes |
|---|---|---|
| `blend:t:band:zone` | 4 wide | as before |
| `sun:t:0..2` | square, differs per theme | glow at 0.22, glow at 0.35, disc. Center = floor(size / 2). x = 0.78 of the width, y = min(0.28 h, 60) + `sunDrop` * h |
| `planet:0`, `planet:1` | 15, 10 | theme 5 sky only, at (0.14 w, 0.12 h) and (0.47 w, 0.07 h) |
| `cloud:t:0..3` | 56 x 20 | `cloud:4:3` is a blimp, 56 x 24 |
| `far:t` | 512 x 104 | was 90 tall, still placed by its bottom edge |
| `mid:t` | 384 x 84 | was 70 tall, still placed by its bottom edge |
| `water:t:0..3` | 32 x 4 | body color = `themes[t].water[0]` |

## Changed or new for old things

| Key | Size | Notes |
|---|---|---|
| `crate:w:h:t` | w x h tiles | no number any more, top left |
| `mark:0..7`, `mark:off` | 9 x 8 | paw per dog slot, grey one. Used when `marks.small` is 0 |
| `pip:0..7`, `pip:off` | 7 x 7 | used when `marks.small` is 1, and on team blocks |
| `door:t:open`, `gate:h:t`, `lift:w:t`, `rotten:w:t`, `plate`, `need`, `spring`, `button`, `hive`, `bell`, `cat`, `key`, `shadow`, `icon`, `dog`, `soul` | as before | the two push frames of `dog` lean forward with both front paws out |

## Mechanics

| Key | Size | Placing and frames |
|---|---|---|
| `pan:w:t` | w tiles x 10 | top left at the pan |
| `yoke:w` | w tiles x 26 | top left at pan x, pan y - 25. The ring is at its top center |
| `rope:v` / `rope:h` | 4 x 8 / 8 x 4 | tile from the ring to the wheel, and between the wheels |
| `wheel:0..3` | 20 x 20 | centered on the rope, 90 degrees of turn over the 4 frames, play backwards for the other way |
| `wheel:post` | 12 x 16 | optional bracket above a wheel |
| `weight` | 12 x 11 | iron weight hanging under a scale pan, one per `bias`, side by side |
| `raft:w:h:t` | w tiles x (h + 5 px) | top left, the 5 extra px are floats under water |
| `crumb:w:h:t:0..2` | w tiles x (h + 2 px) | 0 whole, 1 and 2 alternate while shaking |
| `bit:t:0..3` | 9 x 8 to 6 x 6 | pieces to throw when it drops |
| `belt:d:l`, `:m`, `:r` + `:0..3` | 8 x 8 | d 0 right, 1 left. Left end, middle, right end. Frame = floor(seconds * speed * 4) % 4 |
| `stomp:w:h` | w x h tiles | top left. Has a face from 2 x 2.75 tiles up |
| `shaft` | 10 x 8 | tile upward from the head's top center |
| `socket:w` | w tiles x 8 | w = stomper width + 1, on the ceiling over the shaft |
| `saw:r:0..2` | 2r tiles + 2 | centered, loops |
| `rail` | 4 x 4 | dots along a saw's path |
| `bomb:off`, `bomb:lit:0..3`, `bomb:hot:0..3` | 18 x 22 | ball center at (8, 15), it stands on y = 22. `hot` flashes red, for the end of the fuse |
| `bomb:stand` | 20 x 8 | feet, the bomb stands on its top |
| `boom:0..4` | 64 x 64 | centered, about 60 ms a frame |
| `wall:w:h:t` | w x h tiles | top left |
| `rubble:w:t` | (w tiles + 12) x 14 | feet, after the wall broke. Throw `bit:t:i` too |
| `letter:A..Z:0..3` | 16 x 16 | 0 idle, 1 bumped (lift it 2 px), 2 done, 3 wrong |
| `portal:c:w:h:0..3` | (w + 6 px) x (h + 4 px), at least 18 wide | centered on the box. c 0 orange and 1 blue are the first pair, 2 pink and 3 green the second |
| `flip:side:w:h:on` | w x h tiles | side 0 pink with round studs, 1 teal with square ones. on 0 = ghosted outline |
| `team:side:w:h:on` | w x h tiles | side 0 orange, 1 indigo. The middle is free for `pip`s, 8 px apart |
| `lamp:0`, `lamp:1:0..1` | 20 x 42 | feet. Flame center 31 px above the ground. Not the `lamp` scenery |
| `lantern:0..1` | 14 x 17 | carried: feet on the dog's head |
| `light:r` | 2r tiles | white disc with a dithered rim, a mask for dark levels. r 5, 6 and every lamp's r |
| `wind:0..2`, `up:0..2` | up to 34 x 6 / 6 x 34 | streaks blowing right / rising. Mirror for left |
| `vent:w:0..2` | w tiles x 8 | under an updraft, loops |
| `snowball:r:0..7` | 2r tiles + 6 | centered, 45 degrees a frame, clockwise |
| `bigbomb:r:0..11` | 2r tiles + 32 | centered, 30 degrees a frame, clockwise |

## Dogs

The frames of every dog sheet are `FRAMES` in `client/sprites.js`, all of them looking right and then all of them looking left: cell = (left ? 12 : 0) + frame. The feet stand on the row above the last one, so draw at `x - cell width / 2`, `y - cell height + 1`.

| Key | Cell | Notes |
|---|---|---|
| `dog:0..7`, `soul:0..7` | 18 x 14 | two new frames at the end, `hang` (the paws meet in the middle, 11 px above the feet) and `stun` |
| `dog:stone` | 18 x 14 | the same sheet in stone, for the stone face |
| `bigdog:0..7` | 36 x 28 | the giant, body 24 x 24. In `hang` the paws are 23 px above the feet |
| `longdog:0..7` | 42 x 14 | body 36 x 12, flat back. In `hang` the paws are in the middle, 11 px above the feet |
| `face:0..7` | 11 x 9 | front view for `totemsign` |

## Toys

| Key | Size | Placing and frames |
|---|---|---|
| `vineink` | 5 x 5 | centered on every point of the vine, all of them first: the outline |
| `vinebit:0..3` | 13 x 7 | then these on the same points, every 4 px along the vine: draw at `x - 6`, `y - 3`. 0 bare, 1 leaf right, 2 leaf left, 3 both. `0 1 0 2 0 3` in turn looks best |
| `vinetop` | 24 x 13 | the vine's anchor, its middle: draw at `x - 12`, `y - 2`, after the vine |
| `vineknot` | 15 x 10 | centered on the grip, before the dog, so that the paws lie on it |
| `ropebit:0..1` | 3 x 3 | centered, in turn every 3 px along the rope |
| `ropeknot` | 9 x 7 | centered at the collar, 5 px above the feet, on the side the rope leaves |
| `post:0..1` | 14 x 23 | feet. The rope starts 9 px above its feet when tied |
| `barrel:0..7` | 30 x 30 | centered, the mouth is 12 px from the center |
| `bigbarrel:0..7` | 46 x 46 | centered, the mouth is 16 px from the center. The fuse ends 20 px behind the center and 5 px to its right, seen from the back to the mouth |
| `fusespark:0..3` | 9 x 9 | centered on the end of the fuse, loops |
| `muzzle:0..3` | 36 x 36 | centered on the mouth, once, about 50 ms a frame |
| `idol:0..3` | 52 x 60 | feet. 0 closed, 1 half open, 2 open, 3 blinking (awake) |
| `idolray:0..1` | 16 x 40 | feet, side by side over the ground it watches, behind the dogs. Frame 1 is a bit brighter |
| `totempad`, `totempad:1` | 24 x 4 | feet, 1 = lit |
| `totemsign`, `totemsign:1..3` | 29 x (9 + 11 n + 11) | feet, for 4 faces and for 1 to 3. Face k from the top goes at 9, 10 + 11 k from its top left |
| `vent:0..1` | 24 x 17 | feet, a clam, 0 shut, 1 open. A bubble starts 8 px above its feet |
| `gull:0..3` | 22 x 18 | centered on 10, 10, loops, looks right |
| `bone` | 13 x 7 | centered |
| `bonegold:0..3` | 13 x 7 | centered, the shine: 1 2 3, then 0 for a while |
| `boneboard`, `boneboard:4` | 47 x 29, 47 x 22 | feet, for up to 8 and up to 4 bones. Spot k goes at 3 + 11 (k % 4), 4 + 7 floor(k / 4) from its top left |
| `bonespot:0..1` | 9 x 5 | 0 missing, 1 found |
| `skipper:0..3` | 28 x 35 | feet, its middle at 14. The hand turns up, to the front, down, to the back: 10, -26 / 10, -15 / 9, -5 / 9, -15 from its feet |
| `skipbit:0..1` | 3 x 3 | centered, in turn every 3 px along the skipping rope |
| `mill:0..2:0..3` | 20 x 40 | feet, 0 normal, 1 giant, 2 long. Loops slowly, about 160 ms a frame. Draw it over the dogs, so they change behind the curtain |
| `snack:0..1` | 20 x 17 | feet, 1 has a shine and sits 1 px higher |
| `balloon` | 74 x 82 | its ropes start at the bottom, 8 px to both sides of the middle |
| `balloonbasket` | 48 x 12 | top left, the dogs stand on its top |
| `balloonrope` | 3 x 3 | centered, every 2 px along each rope |
| `burner:0..3` | 16 x 26 | feet, 0 only a pilot flame, 2 and 3 in turn when it burns |
| `balloonrag` | 50 x 28 | centered, what is left of it |
| `beat:side:w:h:on`, `:soon`, `:off` | w x h tiles | top left, side 0 green with dials, 1 blue with hourglasses. Baked for the sizes the levels use |
| `turngate:0..1:0..3` | 16 x 36 | centered, 0 down, 1 up, loops |

## Music levels and ice cubes

`c` = 0 to 5, the note's color: how many of 71, 74, 76, 79, 82 are not above `midi`.

| Key | Size | Placing and frames |
|---|---|---|
| `note:c:0..3` | 16 x 16 | centered, loops |
| `notepop:0..3` | 28 x 28 | centered, once |
| `ribbon:c` | 16 x 6 | tile along the line of a long note |
| `drum:w:0..1` | w tiles x (5w + 4 px) | top left, 1 = just hit |
| `step:kind:w:c:lit` | w tiles x 8 / 12 / 20 | top left, kind `xylo`, `key`, `crystal`. The shaft of `crystal` hangs below the box, the level picture goes on from there. The legs of `xylo` are in the level picture |
| `glow:c` | 32 x 40 | light around a lit `crystal`: 12 px left of its box and 10 px above it, drawn under the lit step |
| `pipe:w` | w tiles x 32 | top left at the pipe's top, repeat the last 8 px downward |
| `burst:kind:w:h` | w x h tiles | top left, kind `crates`, `planks`, `rock` |
| `burstbit:kind:0..3` | 12 x 12 | centered, pieces to throw |
| `bubble:0..3` | 28 x 28 | centered on the dog. 0 and 1 loop, 2 and 3 pop |
| `glide:n` | 112 x 14 | 4 cells of 28 x 14: right 0, right 1, left 0, left 1. Feet, same dog as `dog:n` with its ears spread |
| `drill:0..3` | 128 x 104 | feet on the ground at y = 104, the tip of the drill at the right edge. Show 90 px or more or its face is cut |
| `trainwheel:0..3` | 14 x 14 | centered on `wheels`, 90 degrees over the 4 frames |
| `drivewheel:0..7` | 26 x 26 | centered on `wheels` with `big` 1, 360 degrees over the 8 frames |
| `rod` | 44 x 8 | joins the pins of the two drive wheels |
| `smoke:0..3` | 24 x 24 | centered, once |
| `track:6`, `track:8` | 64 x 16 | sleepers and rail, scrolls under the train |
| `cube:0..4` | 18 x 16 | feet, over the frozen dog. 0 whole, 4 nearly broken |
| `cubebit:0..3` | 8 x 8 | centered |
| `frost:w:0..2` | w tiles x 8 | bottom center on the ground. Off, about to blow, blowing |
| `mist:0..3` | 16 x 16 | centered, once |

`stomp:w:h`, `socket:w` and `crate:w:h:t` are also baked for `slams` and `shoves`. For a slam the socket's top is 15 px above `y`: the gantries of theme 6 and the hangers of theme 7 in the level picture meet it there.

The level picture of themes 6 and 7 holds the cars (`L.cars`: `box piano drum xylo flat coal engine`), couplings, rail bed (`L.rail`, else `L.h` - 2), stomper gantries, stands under planks and xylophones, the crystal columns and piano frames under steps, the light in the mine's pits, snow on the roofs in theme 8, tunnels (`L.tunnels`) and the mine's ceiling. Wheels, smoke and sleepers move, so they are not in it. A `L.backs` entry belongs inside a tunnel; the ground changes at that tunnel's exit. Neighboring cars less than 1.6 tiles apart and under 4.5 tiles wide share one chassis. `engine` needs 22 tiles for its whole boiler, the doghouse stands at `x` + 3.

## Ghosts

| Key | Size | Notes |
|---|---|---|
| `ghost:0:0..1`, `ghost:1:0` | 18 x 14 | shy drifting, shy seen. Every small ghost is drawn on the same `ghostBody()`; only face and hands change |
| `ghost:skid` | 26 x 17 | just after it is seen while moving: same body, speed lines beside it |
| `grumpy:sleep:0..1`, `grumpy:wake:0`, `grumpy:charge:0..1` | 30 x 24 | body center at (14, 16), charging at (18, 14) |
| `moth:0..2` | 18 x 10 | centered, play 0 1 2 1 |
| `echo` | 432 x 14 | same cells and frames as `dog:n`, alpha is baked in |
| `big:creep:0..3`, `big:shy:0..1`, `big:lunge:0..1` | 76 x 72 | centered |

## Signs

`sign:kind:t`, then `sign:kind:t:1` and for some kinds `sign:kind:t:2`: show them in turn, 800 ms each. Feet, x is the middle of the post. Every frame of a kind has the same size. Only the kinds a level uses are baked. Divide by 8 for tiles.

| Kind | Size | Frames | Shows |
|---|---|---|---|
| `goal` | 56 x 41 | 2 | bring the key to the doghouse |
| `lift` | 40 x 44 | 2 | a lift goes up and down |
| `dont` | 46 x 33 | 1 | DON'T PRESS |
| `move` | 49 x 31 | 2 | walk left and right |
| `jump` | 46 x 42 | 3 | jump on a ledge |
| `door` | 60 x 41 | 2 | everybody goes in |
| `spring` | 34 x 52 | 2 | spring throws you up |
| `push` | 52 x 41 | 2 | push a crate |
| `heave` | 80 x 44 | 3 | two push one crate into a trench, then walk over it |
| `hayride` | 62 x 46 | 2 | one pushes, one rides |
| `stack` | 40 x 42 | 2 | jump on a friend |
| `tower` | 48 x 56 | 3 | third dog climbs the tower and gets on the ledge |
| `plate` | 58 x 42 | 2 | stand on the plate, gate opens |
| `ride` | 64 x 46 | 2 | a lift crosses a gap |
| `shh` | 60 x 34 | 2 | walk past the cat, a jump wakes it |
| `raft` | 50 x 48 | 2 | two float, three sink it |
| `scale` | 62 x 56 | 2 | heavier side sinks, the other rises |
| `tide` | 52 x 50 | 2 | water rises, climb |
| `watch` | 62 x 38 | 2 | ghost comes from behind, look at it and it backs off |
| `lamp` | 52 x 46 | 2 | touch a lamp to light it |
| `light` | 60 x 48 | 2 | stay in the lantern's light |
| `both` | 72 x 44 | 2 | look at the shy one, not at the grumpy one |
| `echo` | 66 x 48 | 2 | your path is replayed |
| `big` | 72 x 50 | 2 | everybody looks and it stops |
| `ice` | 62 x 38 | 2 | you slide |
| `gust` | 66 x 42 | 2 | shelter behind a crate |
| `heavy` | 62 x 52 | 2 | a tower holds in wind |
| `crumble` | 62 x 31 | 3 | blocks drop behind you |
| `updraft` | 42 x 54 | 2 | air lifts you |
| `sink` | 58 x 58 | 2 | one floats up, two sink |
| `ball`, `roll` | 64 x 44, 64 x 46 | 2 | run from the snowball, from the giant bomb |
| `stomp` | 62 x 50 | 3 | wait, pass while it is up |
| `belt` | 62 x 38 | 3 | belt carries you |
| `bomb` | 60 x 50 | 2 | pass it for a fresh fuse |
| `wall` | 64 x 50 | 3 | carry the bomb to the wall |
| `spell` | 62 x 52 | 3 | bump the letters in order |
| `moon` | 46 x 56 | 2 | high jumps |
| `flip` | 62 x 46 | 3 | a jump swaps the blocks |
| `colors` | 62 x 50 | 2 | solid for some dogs only |
| `portal` | 78 x 46 | 2 | in one, out of the other |
| `hop` | 68 x 50 | 3 | tap, a small jump takes the note |
| `glide` | 88 x 56 | 3 | hold, the ears carry you |
| `freeze` | 70 x 48 | 3 | cold air turns you into an ice cube |
| `thaw` | 64 x 46 | 3 | tap until the ice breaks |
| `vine` | 82 x 58 | 3 | grab the vine, swing, let go |
| `rope` | 68 x 60 | 2 | tied together, one holds the other |
| `haul` | 78 x 58 | 2 | walk away to pull a friend up |
| `barrel` | 84 x 58 | 3 | hop in, tap, fly |
| `idol` | 82 x 52 | 2 | walk while its eyes are shut, stand still while they are open |
| `totem` | 68 x 64 | 2 | stand on each other like on the sign |
| `bubble` | 58 x 62 | 2 | a bubble carries you and a friend on top |
| `gull` | 68 x 52 | 2 | a gull pops the bubble |
| `bones` | 80 x 50 | 2 | find all the bones, the gate opens |
| `skip` | 90 x 64 | 2 | jump when the rope comes |
| `long` | 78 x 58 | 2 | walk through and be long |
| `bridge` | 74 x 50 | 2 | a long dog is a bridge |
| `hiccup` | 62 x 50 | 2 | a friend's jump makes you hop |
| `balloon` | 66 x 68 | 2 | it flies to the side you stand on |
| `giant` | 78 x 52 | 2 | eat the biscuit, be huge, push and carry |
| `beat` | 70 x 52 | 2 | the clock swaps the blocks |
| `turn` | 78 x 60 | 2 | through the ring, walk on the ceiling |

Death bubbles: `cause:<name>`, 13 x 15, now also `bomb stomp saw ball`.

## Scenery

`deco` kinds. Feet at `x, y`. Footprint = tiles of solid ground needed, centered on x. Stands = tiles to keep clear above the ground (tree tops may overlap things).

| Kind | Themes | Size | Footprint | Stands |
|---|---|---|---|---|
| `tree` | 0, 1, 2, 10, 11 | 40 x 46 | 1.5 | 2 |
| `bush` | 0, 1, 2, 3, 4, 5, 10, 11 | 26 x 13 | 3.25 | 1.5 |
| `flowers` | 0, 1, 2, 5, 10, 11 | 24 x 10 | 3 | 1.25 |
| `fence` | 0, 1, 2, 3, 5, 6, 7, 8, 9, 11 | 32 x 12 | 4 | 1.5 |
| `lamp` | 0, 1, 2, 3, 4, 6, 7, 8, 9, 11 | 12 x 32 | 1.5 | 3 |
| `lantern` | 2 | 12 x 32 | 1.5 | 3 |
| `crates` | 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11 | 19 x 18 | 2.5 | 2.25 |
| `hay` | 0 | 30 x 24 | 3 | 3 |
| `mailbox` | 0 | 18 x 24 | 1.5 | 3 |
| `sunflowers` | 0 | 30 x 30 | 3 | 3.75 |
| `umbrella` | 1 | 38 x 36 | 3.5 | 4.5 |
| `sandcastle` | 1 | 32 x 26 | 4 | 3.25 |
| `buoy` | 1 | 20 x 26 | 1.5 | 3.25 |
| `rowboat` | 1 | 42 x 16 | 4 | 2 |
| `pumpkin` | 2 | 22 x 19 | 2.75 | 2.25 |
| `grave` | 2 | 20 x 22 | 2.5 | 2.75 |
| `deadtree` | 2 | 42 x 44 | 2 | 2.75 |
| `pine` | 3 | 30 x 44 | 1.5 | 2.5 |
| `sapling` | 3 | 16 x 20 | 1 | 2.5 |
| `snowdog` | 3 | 22 x 22 | 2.75 | 2.75 |
| `sled` | 3 | 32 x 13 | 4 | 1.75 |
| `icerock` | 3 | 28 x 26 | 3.25 | 3.25 |
| `cabin` | 3 | 58 x 46 | 6.5 | 5.75 |
| `flags` | 3 | 50 x 28 | 6.25 | 3.5 |
| `drift` | 3 | 28 x 12 | 3.5 | 1.5 |
| `furnace` | 4 | 42 x 44 | 5.25 | 5.5 |
| `gears` | 4 | 42 x 38 | 4.25 | 4.75 |
| `pipes` | 4 | 46 x 38 | 5 | 4.75 |
| `barrels` | 4 | 30 x 30 | 3.75 | 3.75 |
| `bombrack` | 4 | 42 x 32 | 5.25 | 4 |
| `worklight` | 4 | 20 x 38 | 2 | 4.75 |
| `moontree` | 5 | 46 x 46 | 1.75 | 3 |
| `crystal` | 5 | 28 x 28 | 3.25 | 3.5 |
| `telescope` | 5 | 32 x 32 | 2.5 | 4 |
| `starlamp` | 5 | 20 x 34 | 1.5 | 4.25 |
| `mushrooms` | 5 | 32 x 22 | 3.5 | 2.75 |
| `rocket` | 5 | 32 x 48 | 3.5 | 6 |
| `moonrock` | 5 | 32 x 30 | 3.5 | 3.75 |
| `luggage` | 6, 8 | 28 x 24 | 3.5 | 3 |
| `gramophone` | 6, 8 | 28 x 32 | 3 | 4 |
| `tuba` | 6, 8 | 26 x 32 | 2.75 | 4 |
| `stovepipe` | 6, 8 | 14 x 20 | 1.5 | 2.5 |
| `semaphore` | 6, 8 | 30 x 50 | 2 | 6.25 |
| `stationclock` | 6, 8 | 20 x 44 | 1.5 | 5.5 |
| `minecart` | 7, 9 | 36 x 28 | 4 | 3.5 |
| `gems` | 7, 9 | 32 x 28 | 4 | 3.5 |
| `pitprop` | 7 | 50 x 46 | 6 | 5.75 |
| `pickaxe` | 7, 9 | 28 x 26 | 3 | 3.25 |
| `organ` | 7 | 42 x 44 | 5.25 | 5.5 |
| `dynamite` | 7, 9 | 28 x 24 | 3 | 3 |

`tree` also works in themes 3 (a pine), 4 (rust leaves) and 5 (a moon tree), so a hive can hang there. The hive only lines up with the round tree of themes 0, 1, 2 and 4.

### Vine Valley, theme 10

| Kind | Size | Footprint | Stands | Looks good |
|---|---|---|---|---|
| `palm` | 62 x 54 | 1.75 | 2.5 | at the start or on a high edge with sky behind it, the fronds reach nearly 4 tiles to both sides |
| `fern` | 36 x 20 | 4.5 | 2.5 | low filler at the foot of a wall, a statue or a column |
| `bigflower` | 34 x 38 | 3 | 4.75 | the one strong color of a stretch, one per screen |
| `statue` | 40 x 36 | 5 | 4.5 | on open ground, best with a `fern` beside it, one per screen |
| `column` | 34 x 36 | 4.5 | 4.25 | before a gate or a pillar, its fallen piece lies on the right |
| `arch` | 68 x 60 | 8.5 | 7.5 | wide flat ground, dogs walk through it. Keep signs, plates and gates out of its 8.5 tiles |
| `hangleaves` | 38 x 28 | 4.75 | hangs 3.5 | under a `block` or a floating piece of ground. `y` is the underside of the solid |
| `parrot` | 26 x 40 | 2 | 5 | next to a ledge or at the end of a jump, it looks right |
| `drum` | 26 x 26 | 3.25 | 3.5 | near the statue or the arch |

### Wob Fair, theme 11

| Kind | Size | Footprint | Stands | Looks good |
|---|---|---|---|---|
| `tent` | 62 x 56 | 6.5 | 7 | at the start or before the door, one per screen |
| `popcorn` | 38 x 42 | 4.5 | 5.25 | on open ground where dogs wait. It glows in dark levels |
| `ticket` | 34 x 46 | 3.5 | 5.75 | before a gate or at the start. It glows in dark levels |
| `bunting` | 66 x 34 | 8.25 | 4.25 | over a long flat run, two of them 7.375 tiles apart share a post |
| `horse` | 40 x 48 | 3.5 | 6 | alone on a raised piece of ground, it looks right |
| `lollipops` | 34 x 44 | 3.5 | 5.5 | between two ledges, or as the bright spot of a quiet stretch |
| `balloons` | 36 x 50 | 1.5 | 3 | on narrow and high ledges, it needs the least ground |
| `striker` | 30 x 64 | 3.5 | 8 | beside a spring or a tall step, nothing may be above it |
| `drum` | 30 x 28 | 3.25 | 3.5 | next to the tent |

The footprints are `FOOTPRINT`, the heights `STANDS` and, for a kind that hangs from a ceiling, `HANGS` in `client/levels/deco.js`. A hanging kind is drawn downward from `y`: `a.deco("hangleaves", x, underside)`. Mix two or three kinds on a screen, not all of them.

## Parts to draw with

`valley.js` and `fair.js` export the pieces of their skylines. All of them draw on a 2d context `g`, `base` is the row they stand on, `W, H` are the size of the layer. A layer that has to repeat wraps its pieces: `wrap(g, W, (g) => { giantTree(g, 18, H, 50, tones, 3); })`.

| Call | Tones | What |
|---|---|---|
| `haze(g, W, y, h, H, color)` | one color | dithered mist from `y` over `h` rows, solid below |
| `karst(g, cx, top, w, H, tones, seed)` | rock, shade, lit, leaf, bright leaf | a steep rock tower with a green cap |
| `waterfall(g, x, y, w, h, tones)` | water, darker streaks | put it on the face of a `karst` |
| `pyramid(g, cx, base, tones, k)` | wall, shade, lit, leaf, dark | stepped temple with stairs, `k` scales it |
| `giantTree(g, x, base, h, tones, seed, k)` | bark, dark, light, leaf, deep leaf, bright leaf | jungle tree with roots and hanging vines, `k` is its width |
| `thicket(g, x, y, k, tones)` | lit, dark, rib | a fan of big leaves |
| `ruin(g, x, base, tones, vine)` | wall, shade, lit | temple gate, 54 wide and 55 high, `x` is its left pillar, `vine` a color |
| `leaf(g, tones, x, y, angle, length, fat, bend, teeth)` | lit, dark, rib | one leaf, `teeth` cuts it into a frond |
| `bigTop(g, cx, base, w, wall, roof, tones, { n, trim, door, pole, top, tail })` | stripe, stripe, both in shade | circus tent, `w` wide, `wall` and `roof` high, `n` stripes. `door` = [dark, light inside], `top` = color of the flag |
| `ferrisWheel(g, cx, cy, r, base, tones, cars, lights)` | frame, spokes, light | `cars` and `lights` are lists of colors |
| `coaster(g, points, base, tones, { loop: [x, r], cars: [x, ...colors], light })` | rail, posts, lit rail | goes smoothly through the `points` [x, y]. One car per color, the first at `x`, `light` is the color of the riders |
| `slideTower(g, x, base, h, tones)` | wall, slide, shade, roof | tower with a slide around it |
| `bulbs(g, x0, y0, x1, y1, sag, step, wire, colors)` | | string of lights, a bulb every `step` px |
| `flag(g, x, y, pole, color, w)` | | pole and pennant |

Themes 12 to 17 belong to the music levels: 12 parade, 13 shanty, 14 temple, 15 circus, 16 clock, 17 finale. Each has its own file, see `SHOWS.md`.
