# The art of a music level

One file per music level, `shows/<id>.js`, brings everything that only this level has: its theme, its backdrop, how its ground looks, its scenery, what is painted into the level picture, and its sprites. Copy the example at the end, look at it with the sheet tool, and change it from there.

| Theme | 12 | 13 | 14 | 15 | 16 | 17 |
|---|---|---|---|---|---|---|
| id | `parade` | `shanty` | `temple` | `circus` | `clock` | `finale` |

Nobody has to be told about a new file. Without one, or with `export default null`, the level gets the meadow's look and the bake says `no art for "<id>" yet`.

## Look at it

| Command | What | Time |
|---|---|---|
| `node D:/projects/wordbombio-gamemodes/wob-park/tools/art/sheet.cjs <id>` | theme, backdrop, ground, plank, pillar, spikes, crate, door, then every scenery piece and sprite of the show with its key, three times as big. Needs no song and no level | 1 s |
| `node D:/projects/wordbombio-gamemodes/wob-park/tools/art/map.mjs <id>` | the course: bars, parts, notes, drums, steps, slams, bursts, pipes, shoves, rides, mirrors, the ideal line (blue) and the presses (red) | 1 s |
| `node D:/projects/wordbombio-gamemodes/wob-park/tools/art/look.mjs <id> 1 --beat "12 40.5 96"` | the real game | 6 s |

A mistake in a file prints its name. For the line of a syntax error: `node --check shows/<id>.js`. Never bake into the game folder, only the lead does.

## What a show can bring

Only `theme` is needed. Everything else has a standard look.

| Field | What |
|---|---|
| `base` | 0 to 11. The world whose look is taken over wherever this file says nothing: ground, planks, pillars, grass, far, mid, clouds, door, crates. 0 meadow, 1 beach, 2 night, 3 snow, 4 factory, 5 space, 6 train at night, 7 cave, 8 snowy dawn, 9 sunrise, 10 jungle temple, 11 fair. Without it 0 |
| `theme` | the colors, same fields as in `themes.js`. Take one that is close and change it: `{ ...THEMES[1], sky: [...] }` |
| `far(g, W, H)` | 512 x 104, stands at 78 % of the screen's height, moves slowly |
| `mid(g, W, H)` | 384 x 84, stands at 90 %, moves faster |
| `cloud(i)` | 4 canvases, 56 x 20 |
| `sun()` | 3 canvases of the same odd size: wide glow, glow, disc. `theme.sunR` and `sunDrop` are enough for a normal sun |
| `ground(x, y, d, near, h)` | the color of one pixel of ground. `d` = pixels from the top edge, begins at 2 because the outline is drawn for you. `near` = beside a side wall. `h` = a random number of this pixel |
| `plank(x, y, d)`, `pillar(x, y, near)` | the same for planks (8 high) and pillars |
| `grass` | `false`, or `(g, x, y, h)` for what grows on the edge at this pixel |
| `door(open)`, `crate(w, h)` | own pieces, 30 x 34 and w x h tiles |
| `scenery` | `{ "<id>/mast": { draw(T), glow: 20, hangs: 1 } }`, kinds for `decor`. `glow` = height of a light in px, `hangs` = from a ceiling. Give each kind its ground and height in `client/levels/deco.js`, `FOOTPRINT` and `STANDS` |
| `hides(L, solid)` | true for ground you paint yourself, the deck of a ship for example |
| `behind(g, L, kit)` | paints into the level picture before scenery and ground |
| `under(g, L, kit)` | after the scenery, before the ground |
| `over(g, L, kit)` | on top of the ground |
| `sprites({ L, add, frames })` | everything that moves: `add(key, () => canvas)` and `frames(key, n, (f) => canvas)` for `key:0` to `key:n-1`. Keys begin with `<id>/` |
| `looks` | more worlds for the same level: `[{ theme, far, mid, sun, ground ... }]`. What one of them leaves out comes from the show itself |

`kit` has `W, H` (the picture in px), `floorAt(x)` (top of the ground in px, `H` over a gap), `solidAt(x, y)` and `themeAt(tile)`. `L` is the finished level in tiles, 8 px each: `L.steps`, `L.drums`, `L.slams`, `L.rides` and so on, so a stand can be painted under every drum. The picture is behind everything that moves.

`L.backs = [{ x, theme }]` changes the world from `x` on, also to one of the other shows. The first entry of `looks` has the number of the theme plus 10, the second plus 20: the storm of `shanty` is 23. Backdrop and sky change at once when `x` is in the middle of the screen, so put a wall in front of them there. Each more look costs 3 to 5 KB. What `mirror` turns over keeps its ground, planks, spikes and scenery; `behind`, `under` and `over` paint nothing there.

Painted for you as in the train and the cave: piano frames under steps of the kind `key`, crystal columns under `crystal`, the hollow around a drum in the ground, and with `L.cars` the whole train.

Standard pieces the game asks for when the show draws nothing itself: drums, steps `xylo` `key` `crystal`, bursts `crates` `planks` `rock`, slams, pipes, shoves. A kind with another name gets no standard piece, so the show has to draw it.

## Helpers

- `core.js`: `canvas(w, h)`, `rect(g, color, x, y, w, h)`, `disc(g, color, x, y, r, ry)`, `blob`, `wedge(g, color, cx, y, w0, w1, h)`, `line(g, color, x0, y0, x1, y1, thick)`, `stamp(g, rows, colors, x, y)` for art written as text, `inked(w, h, draw)` which draws and then puts the outline around it (leave 1 px free), `outlineBox`, `paw`, `gear`, `shard`, `mix(a, b, 0.3)`, `hash(i)` for chance that stays the same, `INK`.
- `scene.js`: `wrap(g, W, (g) => ...)` so that pieces continue over the edge, `ridge` and `fillRidge` for hills. `worlds.js`: `humps` for bushes and dunes.
- `valley.js` and `fair.js`: giant trees, rock towers, waterfalls, mist, temple gates, leaves, circus tents, ferris wheel, coaster, strings of lights. How to call them is in `KEYS.md` under "Parts to draw with".
- `tune.js`: `drumArt`, `stepArt`, `burstArt`, `pipeArt`. `mechanics.js`: `stompArt(w, h)`. `train.js`: `drawCars`, `carArt`. `scenery.js`: `decoArt(kind, theme)`. Use them as they are or draw over them.

## Rules for the look

1. The dogs are 12 px high. A thing the player has to understand is at least as big as a dog and has one clear shape. Try it as one flat color: if you can't tell what it is, change the shape, not the shading.
2. Everything you can touch, stand on or be hit by has the dark outline `INK`, 1 px. Nothing in `far` and `mid` has it, never. That line alone tells the player what is real.
3. Three tones for each material: base, one darker, one lighter. The light comes from the upper left: light tone on the top and left edge, dark tone on the right and below. Shade the form once, then at most a few short marks. No noise, no gradients, no half transparent edges. Two flat colors meet with a hard line or a dithered one (`BAYER`).
4. The backdrop is quiet: neighbouring tones in `far` and `mid` lie close together, the farther the paler and the closer to the sky. No pure white, no black, no thin lines behind the course.
5. The course stays readable: the top edge of everything you stand on is the lightest line of the picture, 2 or 3 px, and the wall below is darker than the sky behind the dogs. Check it with all eight dog colors in front, yellow and white are the hard ones. Behind them the sky should be neither.
6. Things that hurt or smash are red, orange or steel, and nothing else uses the same shape.
7. One big thing per screen. A stretch gets one idea and two or three kinds of scenery, with empty ground between them. Space is part of the picture, the notes need it.
8. Movement comes from the show: whole pixels, few frames. Four frames are enough for a turn, two for a blink. Move, squash by one pixel or swap a frame on the beat instead of drawing more frames.
9. No sparkles, no stars in the air, no letters or paws on everything, no hearts.
10. Never scale or rotate a sprite in the game. Big things are drawn big.

## What it may cost

A show gets 60 KB for its sheet with backdrop, the bake warns above that. The train needs 12 KB, the cave 16 KB with its drill. The level picture gets 150 KB.

| Example | Size |
|---|---|
| backdrop with clouds, sun and water | 4 to 6 KB |
| the drill, 4 frames of 128 x 104 | 2.4 KB |
| the big barrel, 8 frames of 46 x 46 | 1.9 KB |
| the stone face, 4 frames of 52 x 60 | 0.8 KB |
| the ghost of the train, 4 frames of 76 x 72 | 1.1 KB |

Flat areas cost nearly nothing, scattered single pixels cost the most. Frames where only a small part changes: draw the big part once and the moving part as its own sprite. What is mirrored or turned by 90 degrees needs no second sprite if the show can place it. What never moves belongs into the level picture, not into a sprite.

A sprite that several music levels use lands in `show-shared.webp` by itself, one that a world uses too in the main atlas. Nothing to do for that.

## Example

```js
import { INK, disc, inked, line, rect } from "../core.js";
import { THEMES } from "../themes.js";
import { wrap } from "../scene.js";
import { humps } from "../worlds.js";

const WOOD = ["#a8683c", "#7a4630", "#d8985c"];
const SKIN = ["#d0587a", "#98385e", "#f49aa8"];

function mast() {
  return inked(34, 60, (g) => {
    rect(g, WOOD[0], 15, 2, 4, 58);
    rect(g, WOOD[2], 15, 2, 1, 58);
    rect(g, WOOD[1], 18, 2, 1, 58);
    rect(g, "#fff0d4", 3, 8, 28, 24);
    rect(g, "#d8c0a0", 3, 28, 28, 4);
    rect(g, "#e0563c", 3, 14, 28, 5);
  });
}

function arm(f) {
  return inked(30, 48, (g) => {
    const lean = [0, 3, 0, -3][f];
    for (let y = 2; y < 48; y++) {
      const half = 3 + Math.round(y / 8);
      const x = 15 + Math.round(lean * Math.sin(y / 9));
      rect(g, SKIN[0], x - half, y, half * 2, 1);
      rect(g, SKIN[2], x - half, y, 2, 1);
      rect(g, SKIN[1], x + half - 2, y, 2, 1);
      if (y % 8 === 4) disc(g, "#ffd8c8", x, y, 2);
    }
  });
}

export default {
  base: 1,
  theme: { ...THEMES[1], sky: ["#27406e", "#3f6a94", "#7fa8b4", "#d8d8b8"], sunR: 12, plank: ["#e0a868", "#a8683c", "#6a3c2c"] },
  far(g, W, H) {
    humps(g, W, H, H - 26, 64, 30, ["#6f96aa", "#86aab8"], 3);
    wrap(g, W, (g) => {
      rect(g, "#5a82a0", 300, H - 60, 40, 40);
      line(g, "#5a82a0", 320, H - 92, 320, H - 60, 3);
    });
  },
  ground(x, y, d, near) {
    if (d < 4) return "#f0c088";
    if (d < 6) return WOOD[0];
    return near || y % 9 === 0 || (x + (Math.floor(y / 9) % 2) * 20) % 40 === 0 ? "#4a2c30" : "#7a4a3c";
  },
  grass: false,
  scenery: { "shanty/mast": { draw: mast } },
  under(g, L, { floorAt }) {
    for (const s of L.drums) {
      const x = Math.round((s.x + s.w / 2) * 8);
      const y = Math.round(s.y * 8) + 12;
      rect(g, INK, x - 3, y, 6, floorAt(x) - y);
      rect(g, WOOD[0], x - 2, y, 4, floorAt(x) - y);
    }
  },
  sprites({ frames }) {
    frames("shanty/arm", 4, arm);
  },
};
```
