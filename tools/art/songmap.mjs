const S = 14;
const ROW = 40;
const LEFT = 46;
const HEAD = 44;
const FOOT = 16;
const PER_FILE = 2;
const NOTE = { tile: "#e0a020", drum: "#c0561c", burst: "#8a5a3a", pipe: "#b08a1c", step: "#2f8a5a", ride: "#7a4be0", flip: "#d0408a", glide: "#1f7fc0" };

export function songMap(L, song, { beatX, rideY }) {
  const at = (b) => beatX(b) * S;
  const beatOf = (x) => (x - beatX(0)) / (beatX(1) - beatX(0));
  const end = Math.ceil((L.out ? L.out + 2 : song.beats) / 4) * 4;
  const first = Math.min(0, Math.floor(beatOf(0)));
  const under = [];
  const over = [];
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const put = (list, b0, b1, y0, y1, svg) => list.push({ b0, b1, y0, y1, svg });
  const box = (list, r, fill, stroke = "#333", more = "") => put(list, beatOf(r.x), beatOf(r.x + r.w), r.y, r.y + r.h, `<rect x="${r.x * S}" y="${r.y * S}" width="${r.w * S}" height="${r.h * S}" fill="${fill}" stroke="${stroke}" ${more}/>`);
  const text = (list, x, y, s, fill = "#222", size = 11, anchor = "middle") => put(list, beatOf(x) - 0.5, beatOf(x) + 0.5, y - 0.6, y, `<text x="${x * S}" y="${y * S}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-family="Arial" paint-order="stroke" stroke="#fff" stroke-width="2.5">${esc(s)}</text>`);
  const poly = (list, pts, stroke, width = 1.5, dash = "") => {
    for (let i = 0; i + 1 < pts.length; i += 40) {
      const run = pts.slice(i, i + 41);
      put(list, beatOf(run[0][0]), beatOf(run[run.length - 1][0]), Math.min(...run.map((p) => p[1])), Math.max(...run.map((p) => p[1])), `<polyline points="${run.map(([x, y]) => `${(x * S).toFixed(1)},${(y * S).toFixed(1)}`).join(" ")}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" ${dash ? `stroke-dasharray="${dash}"` : ""}/>`);
    }
  };
  const mirrors = L.mirrors || [];
  const turned = (x) => mirrors.find((m) => x >= m.x0 && x < m.x1);
  const seen = (r) => {
    const m = turned(r.x + r.w / 2);
    return m ? { ...r, y: 2 * m.y - r.y - r.h } : r;
  };
  const seenY = (x, y) => {
    const m = turned(x);
    return m ? 2 * m.y - y : y;
  };
  const bottom = L.h;

  for (const m of mirrors) {
    box(under, { x: m.x0, y: 0, w: m.x1 - m.x0, h: bottom }, "#f3dcff", "#b070d8", 'opacity="0.55"');
    poly(over, [[m.x0, m.y], [m.x1, m.y]], "#b070d8", 1.5, "8 5");
    text(over, m.x0 + 3, m.y - 0.2, `mirror ${m.b0}-${m.b1}`, "#8a40b8");
  }
  for (const t of L.tunnels || []) box(under, { x: t.x, y: 0, w: t.w, h: bottom }, "#cfd4e6", "#8890b0", 'opacity="0.5"');
  for (const b of L.backs || []) {
    poly(over, [[b.x, 0], [b.x, bottom]], "#d04a4a", 1.5, "3 5");
    text(over, b.x, 1, `theme ${b.theme}`, "#d04a4a");
  }
  const cuts = (s) => {
    const xs = [s.x, ...mirrors.flatMap((m) => [m.x0, m.x1]).filter((x) => x > s.x && x < s.x + s.w).sort((a, b) => a - b), s.x + s.w];
    return xs.slice(1).map((x, i) => seen({ ...s, x: xs[i], w: x - xs[i] }));
  };
  for (const s of L.solids) for (const p of cuts(s)) box(under, p, s.plank ? "#d8a860" : s.pillar ? "#c9b79a" : "#a8917a", "#4d3b28", 'stroke-width="0.8"');
  for (const c of L.cars || []) text(over, c.x + c.w / 2, c.y + 1.2, c.kind, "#5a4632", 10);
  for (const w of L.water || []) box(under, w, "#3f8fd8", "none", 'opacity="0.7"');
  for (const s of L.spikes || []) box(under, seen(s), "#d23c3c");
  for (const p of L.pipes || []) {
    box(under, { x: p.x, y: p.y - p.up, w: p.w, h: p.h + p.up }, "#ffe08a", "#8a6a10", 'opacity="0.8"');
    poly(over, [[p.x, p.y], [p.x + p.w, p.y]], "#8a6a10", 1, "3 3");
    text(over, p.x + p.w / 2, p.y - p.up + 1.1, `${p.kind || "pipe"} ${p.beats.join(",")}`, "#6a5000", 10);
  }
  for (const s of L.slams || []) {
    const down = { x: s.x, y: s.y + s.drop, w: s.w, h: s.h };
    box(under, down, "#8c93a8", "#222", 'opacity="0.75"');
    poly(under, [[s.x + s.w / 2, s.y + s.h], [s.x + s.w / 2, s.y + s.drop]], "#222", 1, "3 3");
    text(over, s.x + s.w / 2, down.y + s.h / 2 + 0.4, `${s.kind ? `${s.kind} ` : ""}${s.beats.map((b) => +b.toFixed(2)).join(",")}`, "#111", 10);
  }
  for (const [i, s] of (L.bursts || []).entries()) {
    box(under, s, "#f0b070", "#7a3a10", 'stroke-dasharray="4 2"');
    text(over, s.x + s.w / 2, s.y - (i % 2 ? 1 : 0.2), `${s.kind} ${s.b}`, "#7a3a10", 10);
  }
  for (const s of L.shoves || []) {
    const go = beatX(s.b1) - beatX(s.b0);
    box(under, s, "#d8a25c", "#7a5220");
    box(under, { ...s, x: s.x + go }, "none", "#7a5220", 'stroke-dasharray="4 3"');
    poly(over, [[s.x + s.w, s.y + s.h / 2], [s.x + go, s.y + s.h / 2]], "#7a5220", 1.5, "6 4");
    text(over, s.x + s.w / 2, s.y + s.h / 2 + 0.3, `${s.kind || "shove"} ${s.b0}-${s.b1}`, "#5a3a10", 10);
  }
  for (const s of L.steps || []) box(under, seen({ ...s, h: 0.6 }), s.kind === "key" ? "#ffffff" : s.kind === "crystal" ? "#a8e6e0" : "#8fd880", "#2f6a40");
  const runs = [];
  for (const s of [...(L.steps || [])].sort((a, b) => a.b - b.b)) {
    const last = runs[runs.length - 1];
    if (last && last.kind === s.kind && s.b - last.to < 1.6) last.to = s.b;
    else runs.push({ kind: s.kind, from: s.b, to: s.b, y: seen({ ...s, h: 0.6 }).y });
  }
  for (const r of runs) text(over, beatX(r.from), r.y + 2, r.kind, "#2f6a40", 10);
  for (const d of L.drums || []) {
    const s = seen({ ...d, h: d.w * 0.625 });
    box(under, s, "#e8743a", "#6a2810");
    text(over, d.x + d.w / 2, s.y + s.h + 0.9, `${d.kind || "drum"} ${d.b}${d.len > 1 ? ` (${d.len})` : ""}`, "#a03c10", 10);
  }
  for (const r of L.rides || []) {
    const pts = [];
    for (let k = 0; k <= 24; k++) pts.push([beatX(r.b + (r.len * k) / 24), rideY(r, r.b + (r.len * k) / 24)]);
    poly(over, pts, "#7a4be0", 5);
    text(over, beatX(r.b + r.len / 2), Math.min(...pts.map((p) => p[1])) - 0.5, `ride ${r.kind} ${r.b}-${r.b + r.len}`, "#5a2bc0", 12);
  }
  for (const d of L.deco || []) {
    const y = seenY(d.x, d.y);
    put(over, beatOf(d.x) - 0.5, beatOf(d.x) + 0.5, y - 1.4, y, `<circle cx="${d.x * S}" cy="${(y - 0.4) * S}" r="4" fill="#4a9a4a"/>`);
    text(over, d.x, y - 0.9, d.kind, "#2f6a2f", 9);
  }
  if (L.line && L.line.length) {
    let run = [];
    let was;
    L.line.forEach((y, i) => {
      const x = beatX(i / 8);
      const m = turned(x);
      if (m !== was && run.length) {
        poly(over, run, "#1f6fe0", 2);
        run = [];
      }
      was = m;
      run.push([x, seenY(x, y)]);
    });
    poly(over, run, "#1f6fe0", 2);
  }
  const lineAt = (b) => {
    if (!L.line || !L.line.length) return L.spawn.y;
    const q = Math.max(0, Math.min(L.line.length - 1, Math.round(b * 8)));
    return L.line[q];
  };
  const kinds = new Map(song.lead.map((n) => [n[0], n[3]]));
  for (const n of L.notes || []) {
    const y = seenY(n.x, n.y);
    const col = NOTE[kinds.get(n.b)] || "#e03050";
    if (n.len > 0.9) poly(over, [[n.x, y], [beatX(n.b + n.len * 0.92), y]], col, 3);
    put(over, n.b, n.b + 0.2, y - 0.4, y + 0.4, `<circle cx="${n.x * S}" cy="${y * S}" r="4.5" fill="${col}" stroke="#fff"/>`);
  }
  for (const t of L.tiles || []) {
    box(over, { x: t.x, y: t.y, w: 2, h: 2 }, "#fff2c8", "#b08a30");
    text(over, t.x + 1, t.y + 1.4, t.ch, "#222", 15);
  }
  for (const [b, hold] of L.way || []) {
    const x = beatX(b);
    const y = seenY(x, lineAt(b));
    poly(over, [[x, y], [beatX(b + hold), y]], "#e0202a", hold > 0.3 ? 1.5 : 3, hold > 0.3 ? "2 3" : "");
    put(over, b - 0.3, b + 0.3, y - 0.5, y + 0.5, `<path d="M ${x * S - 5} ${y * S + 9} L ${x * S + 5} ${y * S + 9} L ${x * S} ${y * S} Z" fill="#e0202a" stroke="#fff"/>`);
  }
  if (L.hunter) for (const [b, s] of [[L.hunter.from, `${L.hunter.kind} comes`], [L.hunter.to, `${L.hunter.kind} gone`]]) text(over, beatX(b), 2.2, s, "#a02020", 12);
  for (const s of L.signs || []) text(over, s.x, s.y - 2, `sign ${s.kind}`, "#444", 10);
  if (L.door) box(over, L.door, "#4a78d8", "#1a3a80"), text(over, L.door.x + 1, L.door.y - 0.2, `DOOR ${L.out}`, "#1a3a80", 12);

  const rows = [];
  for (let b0 = first; b0 < end; b0 = b0 < 0 ? ROW + first : b0 + ROW) {
    const b1 = b0 + ROW;
    const inside = (p) => p.b1 >= b0 && p.b0 <= b1;
    let top = Infinity;
    let low = -Infinity;
    for (let b = Math.max(0, b0); b <= b1; b += 0.125) {
      const y = seenY(beatX(b), lineAt(b));
      top = Math.min(top, y - 5);
      low = Math.max(low, y + 3.5);
    }
    for (const p of [...(L.notes || []), ...(L.tiles || [])]) if (p.b >= b0 && p.b <= b1) top = Math.min(top, seenY(p.x, p.y) - 2);
    for (const d of [...(L.deco || []), ...(L.solids || []).filter((s) => s.plank)]) if (beatOf(d.x) >= b0 && beatOf(d.x) <= b1) top = Math.min(top, seenY(d.x, d.y) - 2);
    for (const d of L.drums || []) if (d.b >= b0 && d.b <= b1) low = Math.max(low, d.y + d.w * 0.625 + 1.4);
    top = Math.max(-1, Math.floor(top));
    low = Math.min(bottom + 1, Math.ceil(low));
    const h = (low - top) * S;
    const x0 = at(b0);
    const w = at(b1) - x0;
    const g = [`<rect x="${x0}" y="${top * S}" width="${w}" height="${h}" fill="#fafafa"/>`];
    for (let y = Math.ceil(top / 2) * 2; y <= low; y += 2) g.push(`<line x1="${x0}" y1="${y * S}" x2="${x0 + w}" y2="${y * S}" stroke="#ececec"/>`);
    for (let b = b0; b <= b1; b++) g.push(`<line x1="${at(b)}" y1="${top * S}" x2="${at(b)}" y2="${low * S}" stroke="${b % 4 ? "#e4e8ee" : "#aeb8c8"}" stroke-width="${b % 4 ? 1 : 1.4}"/>`);
    const head = [];
    for (let b = b0; b < b1; b++) {
      if (b < 0) continue;
      const x = at(b) - x0 + LEFT;
      if (b % 4 === 0) head.push(`<text x="${x + 2}" y="40" font-size="14" font-weight="bold" fill="#222" font-family="Arial">${b}</text><text x="${x + 32}" y="40" font-size="10" fill="#888" font-family="Arial">bar ${b / 4 + 1}</text>`);
    }
    const parts = song.parts || [];
    parts.forEach(([b, name], i) => {
      const to = i + 1 < parts.length ? parts[i + 1][0] : song.beats;
      if (to <= b0 || b >= b1) return;
      const xa = at(Math.max(b, b0)) - x0 + LEFT;
      const xb = at(Math.min(to, b1)) - x0 + LEFT;
      head.push(`<rect x="${xa}" y="4" width="${xb - xa - 2}" height="20" fill="${i % 2 ? "#dfe8ff" : "#ffe9cf"}" stroke="#8890b0"/><text x="${xa + 8}" y="19" font-size="13" fill="#222" font-family="Arial">${esc(name)} (${b}-${to})</text>`);
    });
    const side = [];
    for (let y = Math.ceil(top / 2) * 2; y <= low; y += 2) side.push(`<text x="${LEFT - 6}" y="${HEAD + (y - top) * S + 4}" font-size="10" fill="#888" text-anchor="end" font-family="Arial">${L.zero === undefined ? y : `${y} / ${L.zero - y}`}</text>`);
    const body = `${g.join("")}${under.filter(inside).map((p) => p.svg).join("")}${over.filter(inside).map((p) => p.svg).join("")}`;
    rows.push({ w: w + LEFT + 10, h: h + HEAD + FOOT, svg: `${head.join("")}${side.join("")}<svg x="${LEFT}" y="${HEAD}" width="${w}" height="${h}" viewBox="${x0} ${top * S} ${w} ${h}">${body}</svg>` });
  }
  const files = [];
  for (let i = 0; i < rows.length; i += PER_FILE) {
    const set = rows.slice(i, i + PER_FILE);
    const w = Math.max(...set.map((r) => r.w));
    const h = set.reduce((n, r) => n + r.h, 0);
    let y = 0;
    const inner = set.map((r) => {
      const out = `<g transform="translate(0 ${y})">${r.svg}</g>`;
      y += r.h;
      return out;
    }).join("");
    files.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#ffffff"/>${inner}</svg>`);
  }
  return files;
}
