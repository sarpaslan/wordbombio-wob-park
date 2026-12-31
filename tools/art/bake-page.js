import { TILE, INK, DOG_COLORS, canvas, rect, silhouette } from "./core.js";
import { SHOWS, THEMES, showOf } from "./themes.js";
import { loadShows, themesOf } from "./shows.js";
import * as A from "./art.js";
import * as M from "./mechanics.js";
import * as G from "./ghosts.js";
import { SIGN_KINDS, signArt, signFrames, causeArt } from "./signs.js";
import { SCENERY, ownScenery } from "./scenery.js";
import { levelLayer, waterStrip, cloudArt, farArt, midArt, sunParts, blendArt, planetArt } from "./scene.js";
import { GLYPHS } from "./font.js";
import { bigSheet, dogSheet, glideSheet, longSheet, stoneSheet } from "./sprites.js";
import * as R from "./tune.js";
import * as C from "./train.js";
import * as E from "./gear.js";
import { buildLevel, LEVEL_COUNT, CAUSES } from "/game/levels.js";

const sprites = new Map();
const marks = {};
const warnings = new Set();
const all = (v) => v || [];
const MAIN = "main";
const SHARED = "shared";
const users = new Map();
let user = MAIN;
const add = (key, make) => {
  if (!sprites.has(key)) sprites.set(key, make());
  if (!users.has(key)) users.set(key, new Set());
  users.get(key).add(user);
};
const frames = (key, n, make) => {
  for (let f = 0; f < n; f++) add(`${key}:${f}`, () => make(f));
};

function addCrate(w, h, need, t) {
  add(`crate:${w}:${h}:${t}`, () => A.crateArt(w, h, t));
  marks[`${w}:${h}:${need}`] ??= A.markSpots(w, h, need);
}

function addBlocks(name, make, s, kind) {
  for (const on of [0, 1]) add(`${name}:${kind}:${s.w}:${s.h}:${on}`, () => make(kind, s.w, s.h, on));
}

function addRoll(kind, r) {
  if (kind === "bomb") frames(`bigbomb:${r}`, M.BIGBOMB_FRAMES, (f) => M.bigBombArt(r, f));
  else frames(`snowball:${r}`, M.SNOWBALL_FRAMES, (f) => M.snowballArt(r, f));
}

function addTheme(t) {
  frames(`cloud:${t}`, 4, (i) => cloudArt(t, i));
  add(`far:${t}`, () => farArt(t));
  add(`mid:${t}`, () => midArt(t));
  frames(`water:${t}`, 4, (f) => waterStrip(f, t));
  if (!sprites.has(`sun:${t}:0`) || !users.get(`sun:${t}:0`).has(user)) sunParts(t).forEach((c, i) => add(`sun:${t}:${i}`, () => c));
  for (let i = 1; i < THEMES[t].sky.length; i++) for (let zone = 1; zone <= 4; zone++) add(`blend:${t}:${i}:${zone}`, () => blendArt(t, i, zone));
}

const STEPS = Object.keys(R.STEP_H);
const BURSTS = ["crates", "planks", "rock"];

function addTune(L) {
  for (let c = 0; c < 6; c++) {
    frames(`note:${c}`, 4, (f) => R.noteArt(c, f));
    add(`ribbon:${c}`, () => R.ribbonArt(c));
    if (L.steps.some((s) => s.kind === "crystal")) add(`glow:${c}`, () => R.glowArt(c));
  }
  frames("notepop", 4, R.notePopArt);
  DOG_COLORS.forEach((col, i) => add(`glide:${i}`, () => glideSheet(col)));
  const drill = L.hunter && L.hunter.kind === "drill";
  if (drill) frames("drill", 4, R.drillArt);
  for (const kind of BURSTS) if (L.bursts.some((s) => s.kind === kind) || (drill && kind === "rock")) frames(`burstbit:${kind}`, 4, (i) => R.burstBitArt(kind, i));
  if (L.cars.length) {
    frames("trainwheel", 4, C.trainWheelArt);
    if (L.cars.some((c) => c.kind === "engine")) {
      frames("drivewheel", 8, C.driveWheelArt);
      add("rod", C.rodArt);
      frames("smoke", 4, C.smokeArt);
    }
    if (L.rail) for (const t of themesOf(L)) if (t === 6 || t === 8) add(`track:${t}`, () => C.trackArt(t));
  }
  themesOf(L).forEach(addTheme);
  const show = showOf(L.theme);
  if (!show || !show.sprites) return;
  const id = SHOWS[L.theme];
  const own = (key, make) => {
    if (!Object.values(SHOWS).some((s) => key.startsWith(`${s}/`))) warnings.add(`show ${id}: the key "${key}" has to begin with "${id}/"`);
    add(key, make);
  };
  show.sprites({ L, add: own, frames: (key, n, make) => { for (let f = 0; f < n; f++) own(`${key}:${f}`, () => make(f)); } });
}

function addLevel(L) {
  const t = L.theme;
  user = L.song || MAIN;
  if (L.song) addTune(L);
  const td = all(L.backs).reduce((k, b) => (L.door && L.door.x >= b.x ? b.theme : k), t);
  for (const o of [0, 1]) add(`door:${t}:${o}`, () => A.doorArt(td, o));
  for (const c of all(L.crates)) addCrate(c.w, c.h, c.need ?? c.weight ?? 1, t);
  for (const p of all(L.plates)) {
    for (const o of [0, 1]) add(`plate:${p.w}:${o}`, () => A.plateArt(p.w, o));
    for (let have = 0; have <= p.need; have++) add(`need:${p.need}:${have}`, () => A.needArt(p.need, have));
  }
  for (const s of all(L.gates)) add(`gate:${s.h}:${t}`, () => A.gateArt(s.h, t));
  for (const s of all(L.movers)) add(`lift:${s.w}:${t}`, () => A.liftArt(s.w, t));
  for (const s of all(L.traps)) if (s.kind === "rotten") add(`rotten:${s.w}:${t}`, () => A.rottenArt(s.w, t));
  for (const s of all(L.signs)) {
    if (!SIGN_KINDS.includes(s.kind)) warnings.add(`no sign "${s.kind}" (level ${L.index})`);
    add(`sign:${s.kind}:${t}`, () => signArt(s.kind, t, 0));
    for (let f = 1; f < signFrames(s.kind); f++) add(`sign:${s.kind}:${t}:${f}`, () => signArt(s.kind, t, f));
  }
  for (const d of all(L.deco)) if (!SCENERY[d.kind] && !ownScenery(d.kind, t)) warnings.add(`no scenery "${d.kind}" (level ${L.index})`);
  for (const s of all(L.solids)) {
    if (s.flip !== undefined) addBlocks("flip", M.flipArt, s, s.flip);
    if (s.team !== undefined) addBlocks("team", M.teamArt, s, s.team);
    if (s.beat !== undefined) for (const look of ["on", "soon", "off"]) add(`beat:${s.beat}:${s.w}:${s.h}:${look}`, () => E.beatArt(s.beat, s.w, s.h, look));
  }
  const scales = L.scales ? (Array.isArray(L.scales) ? L.scales : [L.scales]) : [];
  for (const s of scales) for (const p of [s.a, s.b]) {
    add(`pan:${p.w}:${t}`, () => M.panArt(p.w, t));
    add(`yoke:${p.w}`, () => M.yokeArt(p.w));
  }
  for (const s of all(L.rafts)) add(`raft:${s.w}:${s.h}:${t}`, () => M.raftArt(s.w, s.h, t));
  for (const s of all(L.crumbs)) frames(`crumb:${s.w}:${s.h}:${t}`, 3, (f) => M.crumbArt(s.w, s.h, t, f));
  if (all(L.crumbs).length) frames(`bit:${t}`, 4, (f) => M.bitArt(t, f));
  for (const s of all(L.stomps)) {
    add(`stomp:${s.w}:${s.h}`, () => M.stompArt(s.w, s.h));
    add(`socket:${s.w + 1}`, () => M.socketArt(s.w + 1));
  }
  for (const s of all(L.saws)) frames(`saw:${s.r}`, 3, (f) => M.sawArt(s.r, f));
  for (const s of all(L.walls)) {
    add(`wall:${s.w}:${s.h}:${t}`, () => M.wallArt(s.w, s.h, t));
    add(`rubble:${s.w}:${t}`, () => M.rubbleArt(s.w, t));
  }
  for (const s of all(L.portals)) for (let c = 0; c < 4; c++) frames(`portal:${c}:${s.w}:${s.h}`, 4, (f) => M.portalArt(s.w, s.h, c, f));
  if (L.chase && L.chase.r) addRoll(L.chase.kind, L.chase.r);
  for (const s of all(L.winds)) if (s.vy) frames(`vent:${s.w}`, 3, (f) => M.ventArt(s.w, f));
  for (const s of all(L.slams)) {
    add(`stomp:${s.w}:${s.h}`, () => M.stompArt(s.w, s.h));
    add(`socket:${s.w + 1}`, () => M.socketArt(s.w + 1));
  }
  for (const s of all(L.shoves)) add(`crate:${s.w}:${s.h}:${t}`, () => A.crateArt(s.w, s.h, t));
  for (const s of all(L.drums)) frames(`drum:${s.w}`, 2, (f) => R.drumArt(s.w, f));
  for (const s of all(L.steps)) if (STEPS.includes(s.kind)) for (let k = 0; k < 6; k++) frames(`step:${s.kind}:${s.w}:${k}`, 2, (f) => R.stepArt(s.kind, s.w, k, f));
  for (const s of all(L.pipes)) add(`pipe:${s.w}`, () => R.pipeArt(s.w));
  for (const s of all(L.bursts)) if (BURSTS.includes(s.kind)) add(`burst:${s.kind}:${s.w}:${s.h}`, () => R.burstArt(s.kind, s.w, s.h));
  for (const s of all(L.frosts)) for (const w of new Set([s.w, s.h])) frames(`frost:${w}`, 3, (f) => R.frostArt(w, f));
  for (const c of all(L.cars)) if (!C.CAR_KINDS.includes(c.kind)) warnings.add(`no car "${c.kind}" (level ${L.index})`);
  for (const s of all(L.lamps)) if (s.r) add(`light:${s.r}`, () => M.lightArt(s.r));
  user = MAIN;
}

DOG_COLORS.forEach((col, i) => {
  const sheet = dogSheet(col).canvas;
  add(`dog:${i}`, () => sheet);
  add(`soul:${i}`, () => silhouette(sheet));
  add(`pip:${i}`, () => A.pipArt(col));
  add(`mark:${i}`, () => A.markArt(col, true));
  add(`bigdog:${i}`, () => bigSheet(col));
  add(`longdog:${i}`, () => longSheet(col));
  add(`face:${i}`, () => E.faceArt(col));
});
add("dog:stone", stoneSheet);
add("echo", G.echoSheet);
add("pip:off", () => A.pipArt("#6b7088"));
add("mark:off", () => A.markArt("#8a8fa6", false));

const only = new URLSearchParams(location.search).get("only");
const wanted = only ? only.split(",").map(Number) : Array.from({ length: LEVEL_COUNT }, (_, lv) => lv);
const needed = new Set(wanted.flatMap((lv) => themesOf(buildLevel(lv, 8))));
for (const id of await loadShows([...needed].sort((a, b) => a - b))) warnings.add(`no art for "${id}" yet`);

const levels = [];
const layerFiles = {};
const MAX_SIDE = 8192;
for (let lv = 0; lv < LEVEL_COUNT; lv++) {
  if (!wanted.includes(lv)) {
    levels.push(null);
    continue;
  }
  const seen = new Map();
  const variants = [];
  let marksOfTrain = null;
  const players = [];
  let y = 0;
  let width = 1;
  for (let n = 1; n <= 8; n++) {
    const L = buildLevel(lv, n);
    addLevel(L);
    if (L.cars && L.cars.length) marksOfTrain = C.trainMarks(L);
    const layer = levelLayer(L);
    const data = layer.getContext("2d").getImageData(0, 0, layer.width, layer.height).data;
    let h = 2166136261 >>> 0;
    for (let i = 0; i < data.length; i++) h = Math.imul(h ^ data[i], 16777619) >>> 0;
    const key = `${layer.width}x${layer.height}:${h}`;
    let at = seen.get(key);
    if (at === undefined) {
      at = variants.length;
      seen.set(key, at);
      variants.push({ layer, y });
      y += layer.height;
      width = Math.max(width, layer.width);
    }
    players.push(at);
  }
  const c = canvas(width, y);
  const g = c.getContext("2d");
  for (const v of variants) g.drawImage(v.layer, 0, v.y);
  if (width > MAX_SIDE || y > MAX_SIDE) warnings.add(`level ${lv} is ${width}x${y}`);
  const file = `level-${lv}.webp`;
  layerFiles[file] = c.toDataURL("image/png");
  levels.push({ file, players, at: variants.map((v) => [v.y, v.layer.width, v.layer.height]), ...marksOfTrain });
}

for (let n = 1; n <= 8; n++) for (let have = 0; have <= n; have++) add(`need:${n}:${have}`, () => A.needArt(n, have));
add("key", A.keyArt);
add("shadow", A.shadowArt);
frames("spring", 2, (f) => A.springArt(f));
frames("button", 2, (f) => A.buttonArt(f));
frames("hive", 2, A.hiveArt);
frames("bell", 2, (f) => A.bellArt(f));
frames("cat:0", 2, (f) => A.catArt(false, f));
frames("cat:1", 3, (f) => A.catArt(true, f));
for (const k of ["wake", "angry"]) add(`emote:${k}`, () => A.emoteArt(k));
frames("ghost:0", 2, (f) => G.ghostArt(false, f));
add("ghost:1:0", () => G.ghostArt(true, 0));
add("ghost:skid", G.ghostSkidArt);
frames("grumpy:sleep", 2, (f) => G.grumpyArt("sleep", f));
frames("grumpy:wake", 1, (f) => G.grumpyArt("wake", f));
frames("grumpy:charge", 2, (f) => G.grumpyArt("charge", f));
frames("moth", 3, G.mothArt);
frames("big:creep", 4, (f) => G.bigGhostArt("creep", f));
frames("big:shy", 2, (f) => G.bigGhostArt("shy", f));
frames("big:lunge", 2, (f) => G.bigGhostArt("lunge", f));
for (const c of new Set([...CAUSES, "bomb", "stomp", "saw", "ball"])) add(`cause:${c}`, () => causeArt(c));

add("rope:v", () => M.ropeArt(false));
add("rope:h", () => M.ropeArt(true));
add("wheel:post", M.wheelPostArt);
frames("wheel", 4, M.wheelArt);
for (const d of [0, 1]) for (const p of ["l", "m", "r"]) frames(`belt:${d}:${p}`, 4, (f) => M.beltArt(d, p, f));
add("shaft", M.shaftArt);
add("weight", M.weightArt);
add("rail", M.railArt);
add("bomb:off", () => M.bombArt("off", 0));
frames("bomb:lit", 4, (f) => M.bombArt("lit", f));
frames("bomb:hot", 4, (f) => M.bombArt("hot", f));
add("bomb:stand", M.bombStandArt);
frames("boom", 5, M.boomArt);
for (let i = 0; i < 26; i++) frames(`letter:${String.fromCharCode(65 + i)}`, 4, (s) => M.letterArt(String.fromCharCode(65 + i), s));
add("lamp:0", () => M.lampPostArt(0, 0));
frames("lamp:1", 2, (f) => M.lampPostArt(1, f));
frames("lantern", 2, M.lanternArt);
for (const r of [5, 6]) add(`light:${r}`, () => M.lightArt(r));
frames("wind", 3, (i) => M.windArt(i, false));
frames("up", 3, (i) => M.windArt(i, true));
addRoll("ball", 3);
addRoll("bomb", 3);
frames("planet", 2, planetArt);

const songs = new Set(Array.from({ length: LEVEL_COUNT }, (_, lv) => buildLevel(lv, 1)).filter((L) => L.song).map((L) => L.theme));
THEMES.forEach((T, t) => {
  if (only ? needed.has(t) && !songs.has(t) : !T.show && t !== 6 && t !== 7 && t !== 8 && t !== 9 && !songs.has(t)) addTheme(t);
});
for (const t of songs) if (THEMES[t]) add(`door:${t}:1`, () => A.doorArt(t, 1));

frames("note:3", 4, (f) => R.noteArt(3, f));
frames("bubble", 4, R.bubbleArt);
frames("cube", 5, R.cubeArt);
frames("cubebit", 4, R.cubeBitArt);
frames("mist", 4, R.mistArt);

frames("vinebit", 4, E.vineBitArt);
add("vineink", E.vineInkArt);
add("vinetop", E.vineTopArt);
add("vineknot", E.vineKnotArt);
frames("ropebit", 2, E.ropeBitArt);
add("ropeknot", E.ropeKnotArt);
frames("post", 2, E.postArt);
frames("barrel", 8, E.barrelArt);
frames("bigbarrel", 8, E.bigBarrelArt);
frames("fusespark", 4, E.sparkArt);
frames("muzzle", 4, E.muzzleArt);
frames("idol", 4, E.idolArt);
frames("idolray", 2, E.idolRayArt);
add("totempad", () => E.totemPadArt(0));
add("totempad:1", () => E.totemPadArt(1));
add("totemsign", () => E.totemSignArt(4));
for (const n of [1, 2, 3]) add(`totemsign:${n}`, () => E.totemSignArt(n));
frames("vent", 2, E.clamArt);
frames("gull", 4, E.gullArt);
add("bone", () => E.boneArt());
frames("bonegold", 4, (f) => E.boneArt(true, f));
add("boneboard", () => E.boneBoardArt(2));
add("boneboard:4", () => E.boneBoardArt(1));
frames("bonespot", 2, E.boneSpotArt);
frames("skipper", 4, E.skipperArt);
frames("skipbit", 2, E.skipBitArt);
for (const size of [0, 1, 2]) frames(`mill:${size}`, 4, (f) => E.millArt(size, f));
frames("snack", 2, E.snackArt);
add("balloon", E.balloonArt);
add("balloonbasket", () => E.basketArt());
add("balloonrope", E.balloonRopeArt);
frames("burner", 4, E.burnerArt);
add("balloonrag", E.ragArt);
for (const up of [0, 1]) frames(`turngate:${up}`, 4, (f) => E.turnGateArt(up, f));

const icon = (draw) => {
  const c = canvas(18, 18);
  const g = c.getContext("2d");
  draw((color, x, y, w, h) => rect(g, color, x, y, w, h));
  return c;
};
add("icon:restart", () => icon((r) => {
  r("#ffffff", 4, 4, 10, 2);
  r("#ffffff", 4, 4, 2, 9);
  r("#ffffff", 12, 4, 2, 5);
  r("#ffffff", 10, 8, 6, 2);
  r("#ffffff", 11, 10, 4, 1);
  r("#ffffff", 12, 11, 2, 1);
  r("#ffffff", 4, 12, 8, 2);
}));
add("icon:tag", () => icon((r) => {
  r("#ffffff", 2, 5, 14, 7);
  r(INK, 4, 7, 3, 3);
  r(INK, 8, 8, 6, 1);
  r("#ffffff", 8, 12, 2, 2);
}));
add("icon:music", () => icon((r) => {
  r("#ffffff", 6, 3, 9, 3);
  r("#ffffff", 6, 3, 2, 9);
  r("#ffffff", 13, 3, 2, 8);
  r("#ffffff", 4, 11, 4, 4);
  r("#ffffff", 3, 12, 5, 2);
  r("#ffffff", 11, 10, 4, 4);
  r("#ffffff", 10, 11, 5, 2);
}));

const FONT_COLORS = ["#000000", INK, "#ffffff", "#ffd34d", "#ffe7b0", "#ffb0a8", "#7be495", "#b9a37c"];
const chars = Object.keys(GLYPHS);
const glyphs = {};
let fx = 0;
for (const ch of chars) {
  glyphs[ch] = [fx, GLYPHS[ch][0].length];
  fx += GLYPHS[ch][0].length + 1;
}
const font = canvas(fx, FONT_COLORS.length * 8);
{
  const g = font.getContext("2d");
  FONT_COLORS.forEach((col, row) => {
    g.fillStyle = col;
    for (const ch of chars) {
      const gl = GLYPHS[ch];
      const [x0] = glyphs[ch];
      for (let r = 0; r < gl.length; r++) for (let c = 0; c < gl[r].length; c++) if (gl[r][c] === "#") g.fillRect(x0 + c, row * 8 + r, 1, 1);
    }
  });
}

const SHEET_W = 1024;
const SHEET_H = 2048;
const groups = new Map([[MAIN, []]]);
for (const [key, c] of sprites) {
  const by = [...users.get(key)];
  const group = by.includes(MAIN) ? MAIN : by.length > 1 ? SHARED : by[0];
  if (!groups.has(group)) groups.set(group, []);
  groups.get(group).push([key, c]);
}
const sheets = [];
const index = {};
const out = {};

function pack(name, list) {
  const made = [];
  let sheet = null;
  let x = 0;
  let y = 0;
  let rowH = 0;
  for (const [key, c] of list.sort((a, b) => b[1].height - a[1].height || b[1].width - a[1].width)) {
    if (!sheet || x + c.width > SHEET_W) {
      x = 0;
      y += rowH + 1;
      rowH = 0;
    }
    if (!sheet || y + c.height > SHEET_H) {
      sheet = { n: sheets.length, h: 0, placed: [] };
      made.push(sheet);
      sheets.push(name === MAIN ? `atlas-${made.length - 1}.webp` : `show-${name}${made.length > 1 ? `-${made.length}` : ""}.webp`);
      x = 0;
      y = 0;
      rowH = 0;
    }
    sheet.placed.push([c, x, y]);
    index[key] = [sheet.n, x, y, c.width, c.height];
    sheet.h = Math.max(sheet.h, y + c.height);
    x += c.width + 1;
    rowH = Math.max(rowH, c.height);
  }
  for (const s of made) {
    const c = canvas(SHEET_W, s.h);
    const g = c.getContext("2d");
    for (const [art, px, py] of s.placed) g.drawImage(art, px, py);
    out[sheets[s.n]] = c.toDataURL("image/png");
  }
  return made.map((s) => s.n);
}

pack(MAIN, groups.get(MAIN));
const shared = groups.has(SHARED) ? pack(SHARED, groups.get(SHARED)) : [];
const shows = {};
for (const [name, list] of groups) if (name !== MAIN && name !== SHARED) shows[name] = [...shared, ...pack(name, list)];
Object.assign(out, layerFiles);
out["font.webp"] = font.toDataURL("image/png");

const atlas = {
  tile: TILE,
  sheets,
  shows,
  sprites: index,
  levels,
  marks,
  themes: Array.from(THEMES, (T) => (T ? { id: T.id, sky: T.sky, sunDrop: T.sunDrop, stars: T.stars || 0, water: T.water, glow: T.glow, mote: T.mote } : null)),
  font: { file: "font.webp", colors: FONT_COLORS, height: 7, glyphs },
};

window.baked = { files: out, atlas, warnings: [...warnings] };
