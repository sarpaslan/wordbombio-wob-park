import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import fs from "node:fs";
import path from "node:path";

const require = createRequire("D:/projects/wordbomb/client/package.json");
const sharp = require("sharp");
const [, , id = "meadow", part = "1", players = "4", out = "D:/temp/wobpark/maps", game = "D:/projects/wordbombio-gamemodes/wob-park"] = process.argv;
const { buildLevel, startOf } = await import(pathToFileURL(path.join(game, "client/levels.js")).href);
const { vineAt } = await import(pathToFileURL(path.join(game, "client/sim/motion.js")).href);
const L = buildLevel(startOf(id) + Number(part) - 1, Number(players));
if (L.song) {
  const { songMap } = await import("./songmap.mjs");
  const sim = await import(pathToFileURL(path.join(game, "client/sim/runner.js")).href);
  const { SONGS } = await import(pathToFileURL(path.join(game, "client/levels/songs.js")).href);
  fs.mkdirSync(out, { recursive: true });
  for (const [i, svg] of songMap(L, SONGS[L.song], sim).entries()) {
    const file = path.join(out, `${id}-${i + 1}.png`);
    await sharp(Buffer.from(svg)).png().toFile(file);
    console.log(file);
  }
  console.log(`${L.name}: ${L.out} of ${SONGS[L.song].beats} beats, ${L.notes.length + L.tiles.length} notes, ${L.way.length} presses`);
  process.exit(0);
}
const S = 16;
const WIDE = 92;
const parts = [];
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const box = (r, fill, stroke = "none", more = "") => parts.push(`<rect x="${r.x * S}" y="${r.y * S}" width="${r.w * S}" height="${r.h * S}" fill="${fill}" stroke="${stroke}" ${more}/>`);
const text = (x, y, s, fill = "#222", size = 11, anchor = "middle") => parts.push(`<text x="${x * S}" y="${y * S}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-family="Arial">${esc(s)}</text>`);
const line = (pts, stroke, width = 1.5, dash = "") => parts.push(`<polyline points="${pts.map(([x, y]) => `${x * S},${y * S}`).join(" ")}" fill="none" stroke="${stroke}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ""}/>`);
const dot = (x, y, r, fill, stroke = "none") => parts.push(`<circle cx="${x * S}" cy="${y * S}" r="${r * S}" fill="${fill}" stroke="${stroke}"/>`);
const DIR = [[0, -1], [0.7, -0.7], [1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7]];

for (const z of L.winds) box(z, "#bfe3ff", "#6db4ea", 'opacity="0.45"');
for (const z of L.frosts) box(z, "#d6f4ff", "#7cc7e6", 'opacity="0.6"');
for (const z of L.turns) box(z, "#d9c2ff", "#8a5be0", 'opacity="0.6"');
for (const z of L.idols) box({ x: z.x0, y: z.y - 9, w: z.x1 - z.x0, h: 9 }, "#ffe2b0", "#d09030", 'opacity="0.35"');
for (const z of L.skips) box({ x: z.x0, y: z.y - 5, w: z.x1 - z.x0, h: 5 }, "#ffd3ec", "#e06aa8", 'opacity="0.5"');
for (const z of L.naps) box({ x: z.x, y: z.y - 3, w: z.w, h: 3 }, "#e8d6c0", "#a07a50", 'opacity="0.5"');
for (const s of L.solids) {
  const c = s.beat !== undefined ? (s.beat ? "#f7a8d0" : "#8fd0ff") : s.team !== undefined ? (s.team ? "#ff9d9d" : "#9db8ff") : s.flip !== undefined ? (s.flip ? "#ffc48a" : "#a8e6a0") : s.ice ? "#bdeaf7" : s.belt ? "#b0b0b0" : s.honey ? "#f2b632" : s.pillar ? "#c9b79a" : s.pedestal ? "#d86a6a" : "#8a6f52";
  box(s, c, "#4d3b28", 'stroke-width="0.7"');
  if (s.belt) text(s.x + s.w / 2, s.y + 0.8, s.belt > 0 ? ">>>" : "<<<");
  if (s.beat !== undefined) text(s.x + s.w / 2, s.y + 0.8, `beat ${s.beat}`);
}
for (const w of L.water) box(w, "#3f8fd8", "none", 'opacity="0.75"');
for (const s of L.spikes) box(s, "#d23c3c");
for (const g of L.gates) box(g, "#7a4be0"), text(g.x + g.w / 2, g.y + g.h / 2, `G${L.gates.indexOf(g)}`, "#fff");
for (const p of L.plates) box(p, "#e0b020"), text(p.x + p.w / 2, p.y - 0.3, `${p.need} > G${p.gate}${p.group ? `.${p.group}` : ""}`);
for (const c of L.crates) box(c, "#d8a25c", "#7a5220"), text(c.x + c.w / 2, c.y + c.h / 2 + 0.3, c.weight);
for (const m of L.movers) {
  box({ x: m.x, y: m.y, w: m.w, h: m.h }, "#5dbb63", "#2c6e31");
  line(m.path.map(([dx, dy]) => [m.x + dx + m.w / 2, m.y + dy + m.h / 2]), "#2c6e31", 1.5, "5 4");
}
for (const s of L.springs) box(s, "#ff7ab0"), text(s.x + 1, s.y - 0.2, "spring");
for (const s of L.scales) for (const a of [s.a, s.b]) box({ x: a.x, y: s.y, w: a.w, h: s.h }, "#9ad", "#357"), text(a.x + a.w / 2, s.y - 0.2, `scale ${s.reach}`);
for (const r of L.rafts) box(r, "#c98b4a", "#5a3a18"), text(r.x + r.w / 2, r.y - 0.2, `raft ${r.hold}`);
for (const c of L.crumbs) box(c, "#cbb89a", "#806a48", 'stroke-dasharray="3 2"');
for (const s of L.stomps) box(s, "#777", "#222"), line([[s.x + s.w / 2, s.y + s.h], [s.x + s.w / 2, s.y + s.h + s.drop]], "#222", 1, "3 3");
for (const s of L.saws) {
  dot(s.x, s.y, s.r, "#eee", "#a33");
  line(s.path.map(([dx, dy]) => [s.x + dx, s.y + dy]), "#a33", 1, "3 3");
}
for (const g of L.gulls) dot(g.x, g.y, 0.8, "#fff", "#333"), line(g.path.map(([dx, dy]) => [g.x + dx, g.y + dy]), "#333", 1, "3 3"), text(g.x, g.y - 1, "gull");
for (const w of L.walls) box(w, "#b9a07a", "#000", 'stroke-dasharray="4 3"'), text(w.x + w.w / 2, w.y + w.h / 2, "wall");
for (const b of L.bombs) dot(b.x, b.y - 0.8, 0.8, "#222"), text(b.x, b.y - 1.9, `bomb ${b.fuse}s`);
for (const w of L.words) for (const b of w.blocks) box(b, "#fff2c8", "#b08a30"), text(b.x + 1, b.y + 1.4, b.ch, "#222", 16);
for (const [i, p] of L.portals.entries()) box(p, i & 1 ? "#ffb35a" : "#5ac8ff", "#333", 'opacity="0.8"'), text(p.x + 0.75, p.y - 0.2, `p${i}>${p.to}`);
for (const l of L.lamps) dot(l.x, l.y - 1.5, 0.6, "#ffd94d", "#a07a00");
if (L.lantern) dot(L.lantern.x, L.lantern.y - 0.8, 0.7, "#ffe98a", "#c80"), text(L.lantern.x, L.lantern.y - 1.8, "lantern");
for (const g of L.ghosts) dot(g.x, g.y, 1, "#ddd6ff", "#6a5bc0"), text(g.x, g.y + 0.3, ["shy", "grumpy", "moth", "echo", "big"][g.g]);
for (const t of L.traps) box(t, "#ff5050", "#800", 'opacity="0.7"'), text(t.x + t.w / 2, t.y - 0.2, t.kind);
for (const v of L.vines) {
  const p = { x: 0, y: 0 };
  const arc = [];
  for (let k = 0; k <= 20; k++) {
    vineAt({ ...v, at: 0, period: 1 }, 60 * (-0.25 + k / 40), v.len, p);
    arc.push([p.x, p.y]);
  }
  line(arc, "#3a9a3a", 1, "3 3");
  line([[v.x, v.y], [v.x, v.y + v.len]], "#2f8a2f", 3);
  text(v.x, v.y - 0.3, `vine ${L.vines.indexOf(v)} ${v.period}s @${v.at}`);
}
for (const [i, b] of L.barrels.entries()) {
  const r = b.need > 1 ? 1.8 : 1.2;
  dot(b.x, b.y, r, "#a8703a", "#4d2f10");
  const last = b.turn ? (Math.abs(b.turn) >= 8 ? 7 : Math.abs(b.turn)) : 0;
  for (let k = 0; k <= last; k++) {
    const [dx, dy] = DIR[(b.dir + (b.turn < 0 ? 16 - k : k)) & 7];
    line([[b.x + dx * r, b.y + dy * r], [b.x + dx * b.far, b.y + dy * b.far]], "#c0561c", 1, "4 4");
  }
  if (b.lane) line(b.lane.path.map(([dx, dy]) => [b.x + dx, b.y + dy]), "#4d2f10", 1, "2 4");
  text(b.x, b.y + 0.3, `${i}${b.need > 1 ? `/${b.need}` : ""}`, "#fff");
}
for (const t of L.idols) box({ x: t.x - 1.5, y: t.y - 5, w: 3, h: 5 }, "#999", "#333"), text(t.x, t.y - 5.3, `face ${t.period}s open ${t.on}s`);
for (const t of L.totems) box({ x: t.x - 1, y: t.y - 0.4, w: 2, h: 0.4 }, "#c06"), text(t.x, t.y - 0.8, `totem ${t.order.join(",")} > G${t.gate}`);
for (const v of L.vents) dot(v.x, v.y - 1, 1.2, "#cfefff", "#3aa0d8"), line([[v.x, v.y - 1], [v.x, v.top]], "#3aa0d8", 1, "3 5"), text(v.x, v.y + 0.9, `bubbles ${v.period}s`);
for (const b of L.bones) dot(b.x, b.y, 0.6, b.gate < 0 ? "#ffcf33" : "#fff", "#555"), text(b.x, b.y - 0.8, b.gate < 0 ? "gold" : `G${b.gate}`);
for (const c of L.curtains) box({ x: c.x - 0.3, y: c.y, w: 0.6, h: c.h }, ["#7ec7ff", "#ff8f6b", "#b7e07a"][c.size], "#333"), text(c.x, c.y - 0.2, ["normal", "giant", "long"][c.size]);
for (const s of L.skips) text((s.x0 + s.x1) / 2, s.y - 2.5, `skip x${s.need} > G${s.gate}`, "#a02060", 14);
for (const p of L.posts) box({ x: p.x - 0.2, y: p.y - 1.2, w: 0.4, h: 1.2 }, "#733"), text(p.x, p.y - 1.4, "post");
if (L.snack) dot(L.snack.x, L.snack.y - 0.8, 0.8, "#ff7a3a", "#800"), text(L.snack.x, L.snack.y - 1.8, "snack");
if (L.balloon) box({ x: L.balloon.x, y: L.balloon.y, w: L.balloon.w, h: 0.75 }, "#e06", "#603"), box({ x: L.balloon.x + L.balloon.w / 2 - 3.6, y: L.balloon.y - 14, w: 7.2, h: 9 }, "#f8a", "#603", 'opacity="0.5"');
for (const s of L.signs) box({ x: s.x - 0.8, y: s.y - 2.2, w: 1.6, h: 1.4 }, "#fff", "#555"), text(s.x, s.y - 1.3, s.kind, "#333", 9);
for (const d of L.deco) dot(d.x, d.y - 0.5, 0.35, "#4a9a4a"), text(d.x, d.y - 1, d.kind, "#2f6a2f", 8);
if (L.key) dot(L.key.x + 0.5, L.key.y + 0.75, 0.7, "#ffd94d", "#a07a00"), text(L.key.x + 0.5, L.key.y - 0.2, "KEY", "#a06a00", 13);
if (L.door) box(L.door, "#4a78d8", "#1a3a80"), text(L.door.x + 1, L.door.y - 0.2, "DOOR", "#1a3a80", 13);
for (const [i, s] of L.spots.slice(0, L.players).entries()) box({ x: s.x - 0.75, y: s.y - 1.5, w: 1.5, h: 1.5 }, "#fff", "#222"), text(s.x, s.y - 0.4, i + 1);
if (L.chase) line(L.chase.points.map((p) => (p.length > 2 ? [p[1], p[2]] : [L.chase.kind === "tide" ? p[0] : p[0], p[1]])), "#06c", 1, "8 4");

const grid = [];
for (let x = 0; x <= L.w; x += 5) grid.push(`<line x1="${x * S}" y1="0" x2="${x * S}" y2="${L.h * S}" stroke="${x % 10 ? "#e6e6e6" : "#cfcfcf"}"/>`, x % 10 ? "" : `<text x="${x * S + 2}" y="10" font-size="10" fill="#888" font-family="Arial">${x}</text>`);
for (let y = 0; y <= L.h; y += 5) grid.push(`<line x1="0" y1="${y * S}" x2="${L.w * S}" y2="${y * S}" stroke="${y % 10 ? "#e6e6e6" : "#cfcfcf"}"/>`);
fs.mkdirSync(out, { recursive: true });
const count = Math.max(1, Math.ceil((L.w - 6) / WIDE));
for (let k = 0; k < count; k++) {
  const x0 = k * WIDE;
  const w = Math.min(WIDE + 4, L.w - x0);
  const ys = [];
  for (let y = 0; y <= L.h; y += 5) ys.push(`<text x="${x0 * S + 2}" y="${y * S - 2}" font-size="10" fill="#888" font-family="Arial">${y}</text>`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * S}" height="${L.h * S}" viewBox="${x0 * S} 0 ${w * S} ${L.h * S}"><rect x="${x0 * S}" y="0" width="${w * S}" height="${L.h * S}" fill="#fafafa"/>${grid.join("")}${parts.join("")}${ys.join("")}</svg>`;
  const file = path.join(out, `${id}-${part}-p${players}-${k + 1}.png`);
  await sharp(Buffer.from(svg)).png().toFile(file);
  console.log(file);
}
console.log(`${L.stage} ${L.name}: ${L.w} x ${L.h} tiles, ${L.solids.length} solids`);
