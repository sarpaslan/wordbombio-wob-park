import { INK, canvas, disc, inked, line, mix, rect, wedge } from "../core.js";

export const RED = ["#dc3340", "#a01f3c", "#ff7a6c"];
export const CREAM = ["#fff0d2", "#e0c096", "#ffffff"];
export const GOLD = ["#ffc53d", "#c9821f", "#fff0a0"];
export const SUIT = ["#343850", "#25283c", "#555b7c"];
export const SKIN = ["#f7c8a0", "#cf8f6c", "#ffe4c8"];
const SHIRT = ["#2fb6b4", "#1c7f8c", "#8cf0e0"];
const PANTS = ["#ffd23f", "#dc9a22", "#fff2a4"];
const FACE = ["#fff8ee", "#e4c8bc"];
const HAIR = ["#ff8a2a", "#cc561c", "#ffc06a"];
const HAT = ["#7d52dc", "#5333a4", "#b99aff"];
const GLOVE = ["#ffffff", "#ccd6ea"];
const TUTU = ["#ff9ac6", "#d8609c", "#ffd6ea"];
const PLATE = ["#f2f6ff", "#a8bbdc", "#4f86d0"];
export const HIDE = ["#8f9cba", "#66718f", "#b9c5dc"];
const SEAL = ["#5f7396", "#43536f", "#93a9ca"];
const BRASS = ["#ffc94a", "#c8801e", "#fff3b0"];

const layer = (g, w, h, draw) => g.drawImage(inked(w, h, draw), 0, 0);

function limb(g, tones, pts, t) {
  for (let i = 0; i + 1 < pts.length; i++) line(g, tones[1], pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t);
  for (let i = 0; i + 1 < pts.length; i++) line(g, tones[0], pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], t - 1);
}

export function plateAt(g, x, y, w = 13) {
  rect(g, PLATE[0], x, y, w, 1);
  rect(g, PLATE[2], x + 1, y + 1, w - 2, 1);
  rect(g, PLATE[1], x + 3, y + 2, w - 6, 1);
}

const CW = 60;
const CH = 62;

function clown({ hip, chest, head, feet, hands, eyes = "open", mouth = "flat", hat = [0, 0], tray = 0, crown = 0, tutu = 0, toes = [0, 0], knees = null, honk = 0, back = 0, soot = 0 }) {
  const c = canvas(CW, CH);
  const g = c.getContext("2d");
  const [hx, hy] = hip;
  const [cx, cy] = chest;
  const [x, y] = head;
  const paint = (draw) => layer(g, CW, CH, draw);
  const arm = (i) => paint((q) => {
    const [ax, ay] = hands[i];
    const sx = cx + (i ? 4 : -7);
    limb(q, SHIRT, [[sx, cy - 3], [Math.round((sx + ax) / 2) + (i ? 1 : -1), Math.round((cy - 3 + ay) / 2) + 2], [ax, ay]], 4);
    disc(q, GLOVE[1], ax + 2, ay + 2, 3.6);
    disc(q, GLOVE[0], ax + 1.5, ay + 1.5, 3);
  });
  const shoe = (i) => paint((q) => {
    const [fx, fy] = feet[i];
    const up = toes[i];
    const pants = tutu ? FACE : PANTS;
    const knee = knees ? knees[i] : [Math.round((hx + fx) / 2) + (i ? 1 : -2), Math.round((hy + fy) / 2)];
    limb(q, pants, [[hx - 4 + i * 4, hy], [knee[0] - 3, knee[1]], [fx - 3, fy - 5]], tutu ? 5 : 8);
    if (!tutu) rect(q, PANTS[2], knee[0] - 2, knee[1], 2, 3);
    if (up) {
      disc(q, RED[1], fx + 1, fy - 5, 4, 7);
      disc(q, RED[0], fx, fy - 6, 3.4, 6);
      rect(q, RED[2], fx - 2, fy - 10, 2, 3);
    } else {
      disc(q, RED[1], fx + 3, fy - 2.5, 8, 4);
      rect(q, RED[0], fx - 3, fy - 5, 6, 4);
      disc(q, RED[0], fx + 4, fy - 3.5, 6, 3);
      rect(q, RED[2], fx + 3, fy - 6, 4, 1);
      rect(q, CREAM[0], fx - 4, fy - 1, 14, 1);
    }
  });
  arm(0);
  shoe(0);
  shoe(1);
  if (!tutu) paint((q) => {
    disc(q, PANTS[1], hx, hy - 1, 11, 8);
    disc(q, PANTS[0], hx - 1, hy - 2, 10, 7);
    rect(q, PANTS[2], hx - 9, hy - 5, 2, 5);
    for (const [dx, dy] of [[-5, -1], [2, 1], [5, -5], [-2, 4]]) rect(q, RED[0], hx + dx, hy + dy, 3, 3);
  });
  paint((q) => {
    limb(q, SHIRT, [[hx - 5, hy - 7], [cx - 5, cy - 3]], 11);
    rect(q, SHIRT[2], cx - 5, cy - 3, 2, 5);
    if (tutu) return;
    line(q, RED[0], hx - 6, hy - 6, cx - 4, cy - 5, 2);
    line(q, RED[0], hx + 4, hy - 6, cx + 3, cy - 5, 2);
  });
  if (tutu) paint((q) => {
    disc(q, TUTU[1], hx, hy - 1, 15, 5);
    disc(q, TUTU[0], hx, hy - 3, 14, 4);
    disc(q, TUTU[2], hx - 1, hy - 4, 11, 2);
    for (let i = -12; i <= 12; i += 6) rect(q, TUTU[1], hx + i, hy - 1, 1, 3);
  });
  paint((q) => {
    rect(q, CREAM[0], cx - 7, cy - 6, 14, 3);
    for (let i = 0; i < 4; i++) rect(q, CREAM[1], cx - 6 + i * 4, cy - 4, 1, 2);
  });
  paint((q) => {
    disc(q, HAIR[1], x - 9, y - 1, 5);
    disc(q, HAIR[0], x - 9.5, y - 2, 4.2);
    rect(q, HAIR[2], x - 12, y - 4, 2, 2);
    disc(q, HAIR[1], x + 9, y - 1, 5);
    disc(q, HAIR[0], x + 8.5, y - 2, 4.2);
    rect(q, HAIR[2], x + 7, y - 5, 2, 2);
  });
  paint((q) => {
    disc(q, FACE[1], x, y, 8.6);
    disc(q, FACE[0], x - 0.5, y - 0.8, 7.8);
  });
  if (!back) {
    const e = (dx, w = 2, h = 3, dy = -3) => rect(g, INK, x + dx, y + dy, w, h);
    if (eyes === "shut") {
      e(-5, 4, 1, -2);
      e(2, 4, 1, -2);
      e(-5, 1, 1, -3);
      e(5, 1, 1, -3);
    } else if (eyes === "wide") {
      for (const dx of [-6, 1]) {
        rect(g, INK, x + dx, y - 6, 5, 6);
        rect(g, "#ffffff", x + dx + 1, y - 5, 3, 4);
        rect(g, INK, x + dx + 2, y - 4, 1, 2);
      }
    } else if (eyes === "half") {
      e(-5, 4, 1, -3);
      e(2, 4, 1, -3);
      e(-4, 2, 1, -2);
      e(3, 2, 1, -2);
    } else if (eyes === "side") {
      for (const dx of [-6, 1]) {
        rect(g, "#ffffff", x + dx, y - 5, 5, 4);
        rect(g, INK, x + dx, y - 6, 5, 1);
        rect(g, INK, x + dx + 3, y - 4, 2, 3);
      }
    } else {
      e(-4);
      e(2);
    }
    if (mouth === "o") {
      rect(g, INK, x - 2, y + 3, 5, 4);
      rect(g, RED[1], x - 1, y + 4, 3, 2);
    } else if (mouth === "smug") {
      rect(g, RED[1], x - 3, y + 4, 6, 1);
      rect(g, RED[1], x + 3, y + 3, 1, 1);
    } else if (mouth === "wave") {
      rect(g, RED[1], x - 3, y + 4, 2, 1);
      rect(g, RED[1], x - 1, y + 5, 2, 1);
      rect(g, RED[1], x + 1, y + 4, 2, 1);
    } else rect(g, RED[1], x - 3, y + 5, 6, 1);
    const wide = honk ? [4.4, 2.2] : [3.4, 3.2];
    layer(g, CW, CH, (q) => {
      disc(q, "#f42a3a", x, y + 0.5, wide[0], wide[1]);
      rect(q, "#ffb8b0", x - 2, y - 1, 2, 1);
    });
  }
  paint((q) => {
    const [ox, oy] = hat;
    const a = x + ox;
    const b = y - 8 + oy;
    rect(q, HAT[1], a - 5, b - 1, 11, 2);
    rect(q, HAT[0], a - 5, b - 1, 10, 1);
    rect(q, HAT[1], a - 3, b - 6, 7, 5);
    rect(q, HAT[0], a - 3, b - 6, 5, 5);
    rect(q, HAT[2], a - 3, b - 6, 1, 4);
    rect(q, GOLD[0], a - 3, b - 2, 7, 1);
  });
  if (crown) paint((q) => plateAt(q, x - 9, y - 10, 18));
  if (soot) {
    g.globalCompositeOperation = "source-atop";
    for (const [sx, sy, r] of [[x - 5, y + 3, 3.4], [x + 5, y - 5, 3], [cx - 3, cy + 5, 3.6], [cx + 3, cy, 2.4], [hx + 4, hy + 4, 3.4]]) disc(g, "#4a4258", sx, sy, r, r * 0.8);
    g.globalCompositeOperation = "source-over";
  }
  arm(1);
  if (tray) paint((q) => {
    const [ax, ay] = hands[1];
    for (let i = 0; i < tray; i++) plateAt(q, ax - 5 + ((i * 2 + tray) % 3) - 1, ay - 3 - i * 3, 14);
  });
  return c;
}

const POSES = {
  march: [
    { hip: [28, 42], chest: [27, 31], head: [29, 20], feet: [[22, 61], [36, 58]], hands: [[14, 34], [42, 27]], eyes: "shut", mouth: "smug", tray: 5 },
    { hip: [28, 41], chest: [27, 30], head: [29, 19], feet: [[31, 61], [23, 57]], hands: [[16, 36], [42, 25]], eyes: "shut", mouth: "smug", tray: 5 },
  ],
  climb: [{ hip: [27, 40], chest: [26, 29], head: [28, 18], feet: [[21, 61], [38, 52]], hands: [[12, 28], [42, 20]], eyes: "shut", mouth: "smug", tray: 5, knees: [[24, 50], [41, 44]] }],
  sway: [
    { hip: [30, 42], chest: [22, 32], head: [17, 21], feet: [[22, 61], [36, 61]], hands: [[6, 14], [38, 24]], eyes: "wide", mouth: "o", hat: [-3, -1], tray: 5 },
    { hip: [26, 42], chest: [32, 32], head: [34, 21], feet: [[19, 61], [33, 61]], hands: [[12, 14], [50, 20]], eyes: "wide", mouth: "o", hat: [4, -2], tray: 5 },
  ],
  slide: [{ hip: [21, 41], chest: [33, 46], head: [43, 42], feet: [[8, 25], [16, 20]], toes: [1, 1], hands: [[50, 56], [54, 48]], eyes: "wide", mouth: "o", hat: [-4, -6], knees: [[12, 36], [18, 32]] }],
  heap: [
    { hip: [28, 54], chest: [28, 43], head: [28, 31], feet: [[12, 60], [46, 60]], toes: [1, 1], hands: [[8, 48], [46, 48]], eyes: "half", mouth: "wave", crown: 1, hat: [0, -4], knees: [[20, 53], [38, 53]] },
    { hip: [28, 54], chest: [27, 43], head: [25, 32], feet: [[12, 60], [46, 60]], toes: [1, 1], hands: [[8, 46], [46, 49]], eyes: "shut", mouth: "wave", crown: 1, hat: [-1, -4], knees: [[20, 53], [38, 53]] },
  ],
  wait: [{ hip: [28, 43], chest: [28, 32], head: [28, 21], feet: [[21, 61], [33, 61]], hands: [[13, 40], [42, 27]], eyes: "side", mouth: "flat", tray: 5 }],
  bell: [{ hip: [28, 43], chest: [28, 32], head: [28, 21], feet: [[21, 61], [33, 61]], hands: [[12, 11], [42, 27]], eyes: "side", mouth: "smug", tray: 5, hat: [0, -1] }],
  wind: [
    { hip: [26, 43], chest: [29, 33], head: [31, 22], feet: [[16, 61], [32, 61]], hands: [[40, 24], [46, 36]], eyes: "wide", mouth: "flat", soot: 1 },
    { hip: [26, 44], chest: [29, 35], head: [30, 24], feet: [[16, 61], [32, 61]], hands: [[44, 38], [42, 25]], eyes: "wide", mouth: "flat", soot: 1 },
  ],
  ding: [{ hip: [28, 43], chest: [28, 32], head: [28, 21], feet: [[21, 61], [33, 61]], hands: [[13, 41], [43, 13]], eyes: "side", mouth: "smug", hat: [0, -1] }],
  bow: [{ hip: [20, 43], chest: [32, 38], head: [43, 38], feet: [[14, 61], [26, 61]], hands: [[14, 32], [36, 50]], eyes: "shut", mouth: "smug", hat: [2, 0] }],
  slip: [{ hip: [28, 38], chest: [17, 40], head: [8 + 4, 34], feet: [[46, 24], [50, 34]], toes: [1, 1], hands: [[4, 50], [22, 22]], eyes: "wide", mouth: "o", hat: [-2, -5], knees: [[38, 32], [40, 38]] }],
  run: [
    { hip: [28, 42], chest: [31, 32], head: [34, 21], feet: [[12, 56], [42, 58]], hands: [[14, 24], [50, 30]], eyes: "wide", mouth: "o", hat: [-3, -3], knees: [[22, 50], [38, 46]] },
    { hip: [28, 40], chest: [31, 30], head: [34, 19], feet: [[26, 61], [32, 54]], hands: [[16, 34], [48, 22]], eyes: "wide", mouth: "o", hat: [-3, -4], knees: [[26, 50], [38, 46]] },
  ],
  shy: [
    { hip: [28, 45], chest: [28, 34], head: [28, 22], feet: [[24, 61], [30, 61]], hands: [[18, 42], [34, 42]], tutu: 1, back: 1, hat: [0, 0] },
    { hip: [28, 45], chest: [28, 34], head: [28, 22], feet: [[24, 61], [30, 61]], hands: [[15, 42], [37, 42]], tutu: 1, eyes: "side", mouth: "wave" },
    { hip: [28, 45], chest: [28, 34], head: [28, 22], feet: [[24, 61], [30, 61]], hands: [[14, 43], [31, 21]], tutu: 1, eyes: "shut", mouth: "flat", honk: 1, hat: [0, -3] },
  ],
};

export const CLOWN = Object.entries(POSES).map(([name, list]) => [name, list.length, (f) => clown(list[f])]);

export function drumStuck() {
  const c = canvas(CW, CH);
  const g = c.getContext("2d");
  g.drawImage(clown({ hip: [28, 44], chest: [24, 34], head: [22, 22], feet: [[42, 32], [48, 36]], toes: [1, 1], hands: [[6, 24], [36, 18]], eyes: "half", mouth: "o", hat: [-2, -6], knees: [[36, 38], [40, 40]] }), 0, 0);
  layer(g, CW, CH, (q) => {
    rect(q, RED[0], 14, 43, 30, 18);
    rect(q, RED[1], 37, 43, 7, 18);
    rect(q, RED[2], 14, 43, 2, 18);
    rect(q, GOLD[0], 13, 42, 32, 3);
    rect(q, GOLD[2], 13, 42, 32, 1);
    rect(q, GOLD[0], 13, 58, 32, 3);
    rect(q, GOLD[1], 13, 60, 32, 1);
    for (let i = 0; i < 4; i++) {
      line(q, CREAM[0], 15 + i * 7, 46, 19 + i * 7, 56, 1);
      line(q, CREAM[0], 22 + i * 7, 46, 19 + i * 7, 56, 1);
    }
  });
  return c;
}

const HEADS = {
  bald: (q, x, y) => {
    rect(q, "#b9bcc8", x - 6, y - 1, 2, 4);
    rect(q, "#b9bcc8", x + 4, y - 1, 2, 4);
    rect(q, SKIN[2], x - 3, y - 5, 4, 1);
  },
  bun: (q, x, y) => {
    disc(q, "#6a4432", x, y - 5, 5.4, 3);
    disc(q, "#6a4432", x - 1, y - 8, 3);
    rect(q, "#96664a", x - 3, y - 7, 4, 1);
  },
  part: (q, x, y) => {
    disc(q, "#c9562c", x, y - 4, 6, 3.4);
    rect(q, "#ef8a4a", x - 4, y - 6, 4, 1);
  },
  grey: (q, x, y) => {
    disc(q, "#d8dae4", x, y - 4, 6.4, 3.6);
    rect(q, "#d8dae4", x - 7, y - 3, 3, 6);
    rect(q, "#d8dae4", x + 4, y - 3, 3, 6);
    rect(q, "#ffffff", x - 4, y - 7, 5, 1);
  },
  slick: (q, x, y) => {
    disc(q, "#20222f", x, y - 4, 6, 3.4);
    rect(q, "#6a7090", x - 3, y - 6, 3, 1);
  },
};

function face(q, x, y, hair, nose = 1) {
  disc(q, SKIN[1], x, y, 6, 6.4);
  disc(q, SKIN[0], x - 0.6, y - 0.4, 5.4, 5.8);
  HEADS[hair](q, x, y);
  rect(q, INK, x - 3, y + 1, 3, 1);
  rect(q, INK, x + 2, y + 1, 3, 1);
  rect(q, SKIN[1], x + nose - 1, y + 2, 3, 3);
  rect(q, "#f0a88c", x + nose - 1, y + 2, 2, 2);
}

function player(w, h, x, hair, draw, dy = 0, more = null) {
  const c = canvas(w, h);
  const g = c.getContext("2d");
  layer(g, w, h, (q) => {
    rect(q, "#8a5a3c", x - 8, h - 9, 2, 8);
    rect(q, "#8a5a3c", x + 3, h - 9, 2, 8);
    rect(q, SUIT[1], x + 4, h - 10, 5, 9);
    rect(q, SUIT[0], x - 2, h - 10, 5, 9);
    rect(q, INK, x - 2, h - 2, 7, 1);
    rect(q, SUIT[1], x + 5, h - 2, 6, 1);
    rect(q, SUIT[1], x - 7, h - 21 + dy, 14, 13 - dy);
    rect(q, SUIT[0], x - 7, h - 21 + dy, 11, 13 - dy);
    rect(q, SUIT[2], x - 7, h - 21 + dy, 1, 11 - dy);
    wedge(q, "#ffffff", x, h - 21 + dy, 7, 1, 8);
    rect(q, RED[0], x - 2, h - 20 + dy, 5, 2);
  });
  layer(g, w, h, (q) => face(q, x, h - 27 + dy, hair));
  if (draw) draw(g, (paint) => layer(g, w, h, paint));
  if (more) more(g);
  return c;
}

const hand = (q, x, y) => {
  disc(q, SKIN[0], x, y, 2.4);
  rect(q, SKIN[1], x, y + 1, 2, 1);
};
const sleeve = (q, x0, y0, x1, y1) => {
  line(q, SUIT[0], x0, y0, x1, y1, 3);
  line(q, SUIT[2], x0, y0, x1, y1, 1);
};

export const BANDSMEN = {
  violin: (f) => player(34, 38, 15, "bun", (g, ink) => {
    ink((q) => {
      disc(q, "#c9682c", 22, 20, 4.6, 4);
      disc(q, "#c9682c", 26, 22, 3.8, 3.4);
      disc(q, "#ef9850", 21, 19, 2.6, 2);
      line(q, "#5c3020", 14, 16, 19, 19, 2);
    });
    ink((q) => {
      const s = [6, -1, -6][f];
      line(q, "#fff0d2", 18 + s, 14 + Math.round(s / 3), 32 + Math.min(0, s), 26 + Math.round(s / 2), 1);
      sleeve(q, 9, 20, 17 + s, 24);
      hand(q, 20 + s, 25);
    });
  }, 0),
  trombone: (f) => player(52, 38, 13, "slick", (g, ink) => ink((q) => {
    const r = [30, 39, 34][f];
    rect(q, BRASS[0], 14, 13, 20, 2);
    rect(q, BRASS[2], 14, 13, 20, 1);
    rect(q, BRASS[0], 18, 19, r, 2);
    rect(q, BRASS[1], 18, 23, r, 1);
    rect(q, BRASS[0], 17 + r, 19, 2, 5);
    rect(q, BRASS[0], 14, 13, 2, 8);
    for (let i = 0; i < 6; i++) rect(q, i > 4 ? BRASS[2] : BRASS[0], 30 + i, 13 - i, 1, 3 + i * 2);
    sleeve(q, 8, 21, 14, 21);
    hand(q, 17, 20);
    sleeve(q, 14, 23, r + 6, 24);
    hand(q, 11 + r, 22);
  })),
  tuba: (f) => player(36, 44, 13, "bald", (g, ink) => ink((q) => {
    const s = f ? 1 : 0;
    disc(q, BRASS[1], 24, 31, 8, 8);
    disc(q, BRASS[0], 23.4, 30.4, 7, 7);
    disc(q, BRASS[1], 24, 31, 4, 4);
    disc(q, SUIT[1], 24, 31, 2.6, 2.6);
    line(q, BRASS[0], 28, 28, 28, 14, 4);
    line(q, BRASS[2], 28, 28, 28, 14, 1);
    for (let i = 0; i < 7; i++) rect(q, i ? BRASS[0] : BRASS[2], 29 - Math.round((9 + s * 2 - i) * 0.9), 6 + i - s, Math.round((9 + s * 2 - i) * 1.8), 1);
    rect(q, BRASS[1], 23, 7 - s, 13, 1);
    line(q, BRASS[0], 15, 20, 20, 25, 2);
    sleeve(q, 7, 26, 18, 31);
    hand(q, 21, 32);
  }), 0, (g) => {
    if (f) rect(g, "#ff9a84", 16, 19, 3, 3);
  }),
  squeeze: (f) => player(38, 38, 18, "grey", (g, ink) => ink((q) => {
    const s = [4, 9, 1][f];
    for (let i = -s - 4; i <= s + 4; i++) rect(q, i % 3 === 0 ? RED[1] : RED[0], 18 + i, 19 + (i % 3 === 0 ? 1 : 0), 1, 12 - (i % 3 === 0 ? 2 : 0));
    for (const d of [-1, 1]) {
      rect(q, CREAM[0], d < 0 ? 18 - s - 8 : 18 + s + 4, 18, 5, 14);
      rect(q, GOLD[0], d < 0 ? 18 - s - 8 : 18 + s + 4, 18, 5, 2);
      hand(q, 18 + d * (s + 7), 27);
    }
  })),
  reed: (f) => player(30, 38, 13, "part", (g, ink) => ink((q) => {
    const s = [0, 2, -1][f];
    line(q, "#6a4a78", 15, 16, 23 + s, 31, 2);
    line(q, "#b8a0d0", 15, 16, 22 + s, 30, 1);
    rect(q, "#6a4a78", 21 + s, 31, 6, 2);
    rect(q, GOLD[0], 18, 21, 2, 1);
    rect(q, GOLD[0], 20, 25, 2, 1);
    sleeve(q, 8, 21, 16, 24);
    hand(q, 19, 23);
    hand(q, 21 + (s >> 1), 27);
  })),
};

export function stand() {
  return inked(16, 22, (g) => {
    rect(g, SUIT[2], 7, 12, 2, 9);
    rect(g, SUIT[2], 3, 20, 10, 1);
    for (let i = 0; i < 8; i++) rect(g, "#ffffff", 2 + (i >> 2), 2 + i, 12, 1);
    for (const [y, w] of [[4, 8], [6, 9], [8, 7]]) rect(g, "#9aa3b8", 4, y, w, 1);
    rect(g, SUIT[2], 2, 10, 13, 2);
  });
}

export function pitman(f) {
  const w = 26;
  const h = 44;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const d = f ? 4 : 0;
  layer(g, w, h, (q) => {
    rect(q, SUIT[1], 5, 27 + d, 16, 16 - d);
    rect(q, SUIT[0], 5, 27 + d, 12, 16 - d);
    rect(q, SUIT[2], 5, 27 + d, 1, 14 - d);
    wedge(q, "#ffffff", 13, 27 + d, 8, 1, 8);
    rect(q, RED[0], 10, 28 + d, 6, 2);
  });
  layer(g, w, h, (q) => {
    disc(q, SKIN[1], 13, f ? 23 : 20, f ? 8.4 : 7, f ? 5 : 7.4);
    disc(q, SKIN[0], 12.4, f ? 22.5 : 19.6, f ? 7.6 : 6.2, f ? 4.4 : 6.8);
    const y = f ? 22 : 20;
    rect(q, INK, 8, y, 4, 1);
    rect(q, INK, 15, y, 4, 1);
    rect(q, "#f0a88c", 12, y + 1, 3, 3);
    rect(q, "#5c4030", 7, y + (f ? 4 : 5), 12, 2);
    rect(q, "#8a6248", 7, y + (f ? 4 : 5), 12, 1);
  });
  layer(g, w, h, (q) => {
    const y = d;
    const t = 9 - (f ? 1 : 0);
    rect(q, RED[0], 2, y + 4, 22, t);
    rect(q, RED[1], 19, y + 4, 5, t);
    rect(q, RED[2], 2, y + 4, 2, t);
    for (let i = 0; i < 3; i++) {
      line(q, CREAM[0], 5 + i * 6, y + 5, 7 + i * 6, y + 10, 1);
      line(q, CREAM[0], 10 + i * 6, y + 5, 8 + i * 6, y + 10, 1);
    }
    rect(q, GOLD[0], 1, y + 3, 24, 2);
    rect(q, GOLD[1], 1, y + 3 + t, 24, 2);
    rect(q, CREAM[2], 2, y + 1, 22, 2);
    rect(q, CREAM[1], 2, y + 2, 22, 1);
    if (f) rect(q, CREAM[1], 8, y + 1, 10, 1);
  });
  layer(g, w, h, (q) => {
    for (const x of [2, 22]) {
      line(q, SUIT[0], x === 2 ? 4 : 20, 30 + d, x, 15 + d, 3);
      disc(q, SKIN[0], x + 1, 13 + d, 2.2);
    }
  });
  return c;
}

function capped(f, tune) {
  const c = canvas(28, 46);
  const g = c.getContext("2d");
  const d = f ? 3 : 0;
  layer(g, 28, 46, (q) => {
    rect(q, SUIT[1], 6, 20 + d, 14, 25 - d);
    rect(q, SUIT[0], 6, 20 + d, 11, 25 - d);
    rect(q, SUIT[2], 6, 20 + d, 1, 25 - d);
    wedge(q, "#ffffff", 13, 20 + d, 7, 1, 8);
    rect(q, RED[0], 11, 21 + d, 5, 2);
  });
  layer(g, 28, 46, (q) => {
    disc(q, SKIN[1], 13, 14 + d, 6, 6.4 - d * 0.5);
    disc(q, SKIN[0], 12.4, 13.6 + d, 5.4, 5.8 - d * 0.5);
    rect(q, INK, 10, 15 + d, 3, 1);
    rect(q, INK, 15, 15 + d, 3, 1);
    rect(q, "#f0a88c", 13, 16 + d, 3, 2);
  });
  layer(g, 28, 46, (q) => {
    rect(q, SUIT[1], 7, 3 + d * 2, 13, 7 - d);
    rect(q, SUIT[0], 7, 3 + d * 2, 10, 7 - d);
    rect(q, SUIT[2], 7, 2 + d * 2, 13, 2);
    rect(q, "#8f97b8", 7, 2 + d * 2, 13, 1);
    rect(q, RED[0], 7, 8 + d, 13, 1);
    rect(q, SUIT[0], 3, 9 + d, 20, 2);
    rect(q, SUIT[2], 3, 9 + d, 20, 1);
  });
  tune((paint) => layer(g, 28, 46, paint), d, f);
  return c;
}

export const fiddler = (f) => capped(f, (ink, d) => {
  ink((q) => {
    disc(q, "#c9682c", 19, 25 + d, 4.4, 3.8);
    disc(q, "#ef9850", 18, 24 + d, 2.4, 1.8);
  });
  ink((q) => {
    line(q, "#fff0d2", 12, 22 + d + f * 4, 26, 30 + d - f * 5, 1);
    hand(q, 14 + f * 3, 25 + d + f);
  });
});

export const piper = (f) => capped(f, (ink, d) => ink((q) => {
  line(q, "#7a5890", 14, 19 + d, 21, 34 + d, 3);
  line(q, "#c8b0e0", 14, 19 + d, 21, 34 + d, 1);
  rect(q, "#7a5890", 19, 34 + d, 7, 3);
  hand(q, 17, 26 + d);
  hand(q, 20 - f, 30 + d);
}));

export function ringmaster(f) {
  const w = 44;
  const h = 58;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const ink = (draw) => layer(g, w, h, draw);
  const drop = f >= 2;
  ink((q) => {
    rect(q, INK, 13, 53, 9, 4);
    rect(q, INK, 23, 53, 9, 4);
    if (drop) {
      rect(q, SKIN[0], 15, 41, 5, 10);
      rect(q, SKIN[0], 24, 41, 5, 10);
      rect(q, SKIN[1], 18, 41, 2, 10);
      rect(q, SKIN[1], 27, 41, 2, 10);
      rect(q, CREAM[2], 13, 33, 18, 9);
      rect(q, CREAM[1], 27, 33, 4, 9);
      for (const [x, y] of [[15, 35], [20, 38], [25, 35], [17, 40], [28, 39]]) rect(q, RED[0], x, y, 2, 2);
      rect(q, "#f4ead8", 12, 48, 20, 5);
      rect(q, "#c9b596", 12, 51, 20, 2);
      rect(q, "#fffaf0", 12, 48, 20, 1);
    } else {
      rect(q, "#f4ead8", 14, 33, 7, 14);
      rect(q, "#f4ead8", 23, 33, 7, 14);
      rect(q, "#c9b596", 19, 33, 2, 14);
      rect(q, "#c9b596", 28, 33, 2, 14);
      rect(q, SUIT[0], 13, 46, 8, 7);
      rect(q, SUIT[0], 23, 46, 8, 7);
      rect(q, SUIT[2], 13, 46, 1, 7);
    }
  });
  ink((q) => {
    disc(q, RED[1], 22, 28, 11, 8);
    disc(q, RED[0], 21, 27, 10, 7);
    rect(q, RED[0], 13, 18, 17, 10);
    rect(q, RED[1], 27, 18, 4, 14);
    rect(q, RED[2], 13, 18, 1, 14);
    wedge(q, "#ffffff", 22, 18, 8, 2, 7);
    rect(q, INK, 19, 19, 6, 2);
    for (const y of [26, 30]) for (const x of [19, 24]) rect(q, GOLD[0], x, y, 2, 2);
    rect(q, GOLD[0], 11, 18, 5, 2);
    rect(q, GOLD[0], 28, 18, 5, 2);
  });
  ink((q) => {
    disc(q, SKIN[1], 22, 11, 7, 7);
    disc(q, SKIN[0], 21.4, 10.6, 6.2, 6.4);
    disc(q, "#3a2a34", 22, 6, 7, 3);
    rect(q, "#3a2a34", 13, 14, 8, 2);
    rect(q, "#3a2a34", 23, 14, 8, 2);
    rect(q, "#3a2a34", 12, 12, 2, 2);
    rect(q, "#3a2a34", 30, 12, 2, 2);
  });
  if (drop) for (const x of [18, 23]) {
    rect(g, "#ffffff", x, 8, 4, 4);
    rect(g, INK, x + 1, 10, 2, 2);
  } else for (const x of [18, 24]) rect(g, INK, x, 10, 3, 1);
  const hatAt = (q, x, y) => {
    rect(q, SUIT[1], x - 6, y - 11, 12, 11);
    rect(q, SUIT[0], x - 6, y - 11, 9, 11);
    rect(q, SUIT[2], x - 6, y - 11, 1, 10);
    rect(q, RED[0], x - 6, y - 3, 12, 2);
    rect(q, SUIT[0], x - 9, y - 1, 18, 2);
    rect(q, SUIT[2], x - 9, y - 1, 18, 1);
  };
  const arm = (pts) => ink((q) => {
    for (let i = 0; i + 1 < pts.length; i++) line(q, RED[0], pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 4);
    const [x, y] = pts[pts.length - 1];
    rect(q, GOLD[0], x, y, 4, 2);
    disc(q, "#ffffff", x + 2, y - 1, 3);
  });
  if (f === 0) ink((q) => hatAt(q, 22, 6));
  if (f === 1 || f === 2) ink((q) => hatAt(q, 36, 17));
  arm(f === 0 ? [[29, 20], [33, 27], [30, 33]] : f === 3 ? [[29, 20], [36, 24], [38, 30]] : [[29, 20], [35, 22], [36, 14]]);
  arm([[11, 20], [7, 27], [9, 33]]);
  return c;
}

export function topHat() {
  return inked(22, 16, (g) => {
    rect(g, SUIT[1], 5, 2, 12, 11);
    rect(g, SUIT[0], 5, 2, 9, 11);
    rect(g, SUIT[2], 5, 2, 1, 10);
    rect(g, RED[0], 5, 10, 12, 2);
    rect(g, SUIT[0], 2, 12, 18, 2);
    rect(g, SUIT[2], 2, 12, 18, 1);
  });
}

export function horse(f) {
  const w = 60;
  const h = 48;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const ink = (draw) => layer(g, w, h, draw);
  const white = ["#fdf3ea", "#cdb4bc", "#ffffff"];
  const lift = [0, 2, 1][f];
  const legs = [
    [[[17, 28], [8, 31], [2, 28]], [[20, 28], [12, 34], [5, 34]], [[38, 28], [48, 29], [55, 27]], [[36, 28], [46, 34], [53, 36]]],
    [[[17, 30], [22, 36], [17, 41]], [[20, 30], [27, 36], [24, 43]], [[38, 30], [34, 37], [38, 43]], [[36, 30], [30, 37], [31, 43]]],
    [[[17, 29], [12, 36], [14, 45]], [[20, 29], [20, 37], [22, 45]], [[38, 29], [45, 34], [42, 40]], [[36, 29], [41, 37], [36, 41]]],
  ][f];
  const leg = (pts, tone) => ink((q) => {
    line(q, tone, pts[0][0], pts[0][1] - lift, pts[1][0], pts[1][1] - lift, 4);
    line(q, tone, pts[1][0], pts[1][1] - lift, pts[2][0], pts[2][1] - lift, 3);
    rect(q, GOLD[1], pts[2][0], pts[2][1] - lift, 4, 2);
  });
  leg(legs[1], white[1]);
  leg(legs[3], white[1]);
  ink((q) => {
    for (let i = 0; i < 14; i++) rect(q, i % 4 === 3 ? RED[1] : RED[0], 10 - Math.round(i * 0.7), 19 + Math.round(Math.sin(i / 3 + f) * 2) - lift + (i >> 1), 4, 3);
  });
  leg(legs[0], white[0]);
  leg(legs[2], white[0]);
  ink((q) => {
    disc(q, white[1], 27, 25 - lift, 16, 8);
    disc(q, white[0], 26, 23.6 - lift, 15, 6.8);
    for (let i = 0; i < 14; i++) {
      rect(q, white[1], 35 + Math.round(i * 0.55), 24 - i - lift, 10, 1);
      rect(q, white[0], 35 + Math.round(i * 0.55), 24 - i - lift, 7, 1);
    }
    disc(q, white[0], 47, 11 - lift, 6, 4.6);
    rect(q, white[0], 48, 11 - lift, 9, 6);
    rect(q, white[1], 49, 16 - lift, 8, 2);
    rect(q, white[0], 42, 4 - lift, 3, 5);
  });
  ink((q) => {
    for (let i = 0; i < 6; i++) rect(q, i % 2 ? GOLD[0] : RED[0], 43 + Math.round(Math.sin(i / 2) * 2), 7 - lift - i, 4, 1);
    for (let i = 0; i < 13; i++) rect(q, i % 3 === 2 ? RED[1] : RED[0], 33 + Math.round(i * 0.55), 22 - i - lift, 4, 1);
    rect(q, RED[0], 18, 16 - lift, 14, 11);
    rect(q, RED[1], 29, 16 - lift, 3, 11);
    rect(q, GOLD[0], 18, 26 - lift, 14, 2);
    rect(q, GOLD[0], 20, 14 - lift, 10, 3);
    rect(q, GOLD[2], 20, 14 - lift, 10, 1);
  });
  rect(g, INK, 48, 10 - lift, 2, 2);
  rect(g, INK, 55, 14 - lift, 1, 1);
  rect(g, RED[0], 46, 9 - lift, 1, 8);
  rect(g, GOLD[0], 46, 15 - lift, 10, 1);
  return c;
}

export function elephant(f) {
  const w = 92;
  const h = 72;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const ink = (draw) => layer(g, w, h, draw);
  const leg = (x, tone, up) => ink((q) => {
    rect(q, tone[1], x, 44, 14, 27 - up);
    rect(q, tone[0], x, 44, 10, 27 - up);
    rect(q, tone[2], x + 1, 46, 2, 18);
    for (let i = 0; i < 3; i++) rect(q, CREAM[0], x + 1 + i * 4, 68 - up, 3, 2);
  });
  const dark = [HIDE[1], mix(HIDE[1], INK, 0.25), HIDE[1]];
  leg(18, dark, f ? 0 : 5);
  leg(52, dark, f ? 5 : 0);
  leg(8, HIDE, f ? 5 : 0);
  leg(42, HIDE, f ? 0 : 5);
  ink((q) => {
    line(q, HIDE[1], 6, 26, 2, 42, 2);
    disc(q, HIDE[1], 33, 33, 30, 21);
    disc(q, HIDE[0], 32, 31, 28.4, 19);
    disc(q, HIDE[2], 26, 17, 13, 3);
  });
  ink((q) => {
    rect(q, RED[0], 20, 11, 26, 27);
    rect(q, RED[1], 41, 11, 5, 27);
    rect(q, GOLD[0], 20, 35, 26, 3);
    rect(q, GOLD[1], 20, 37, 26, 1);
    rect(q, GOLD[0], 20, 10, 26, 3);
    for (let i = 0; i < 5; i++) rect(q, GOLD[0], 21 + i * 5, 38, 3, 3);
    disc(q, GOLD[0], 31, 24, 5);
    disc(q, RED[0], 31, 24, 3);
  });
  ink((q) => {
    disc(q, HIDE[1], 68, 25, 16, 17);
    disc(q, HIDE[0], 67, 23.6, 14.6, 15.6);
    disc(q, HIDE[2], 66, 11, 7, 2.4);
  });
  ink((q) => {
    disc(q, HIDE[1], 55, 27, 10, 15);
    disc(q, HIDE[0], 54, 26, 8.6, 13);
    disc(q, "#e6a0a8", 54, 27, 5, 9);
  });
  ink((q) => {
    disc(q, RED[0], 69, 9, 9, 3.4);
    rect(q, GOLD[0], 61, 11, 17, 2);
    disc(q, GOLD[0], 69, 5, 3);
  });
  rect(g, INK, 71, 20, 3, 3);
  rect(g, "#ffffff", 71, 20, 1, 1);
  rect(g, INK, 69, 18, 6, 1);
  ink((q) => {
    line(q, CREAM[0], 74, 34, 82, 38, 3);
    line(q, CREAM[2], 74, 34, 82, 37, 1);
  });
  return c;
}

export function marcher(f) {
  const c = elephant(f);
  const g = c.getContext("2d");
  g.globalCompositeOperation = "source-atop";
  g.globalAlpha = 0.32;
  rect(g, "#571a3c", 0, 0, c.width, c.height);
  return c;
}

export function trunk(f) {
  const w = 40;
  const h = 64;
  const path = [
    [[4, 34], [12, 41], [22, 41], [30, 34], [36, 32]],
    [[4, 34], [12, 36], [20, 28], [23, 16], [30, 8]],
  ][f];
  return inked(w, h, (g) => {
    const n = 40;
    for (const k of [1, 0]) for (let i = 0; i <= n; i++) {
      const t = (i / n) * (path.length - 1);
      const a = Math.min(path.length - 2, Math.floor(t));
      const u = t - a;
      const x = path[a][0] + (path[a + 1][0] - path[a][0]) * u;
      const y = path[a][1] + (path[a + 1][1] - path[a][1]) * u;
      const r = 6.4 - (i / n) * 3.2;
      disc(g, HIDE[k], x - (k ? 0 : 0.8), y - (k ? 0 : 0.8), r - (k ? 0 : 0.8));
      if (!k && i % 5 === 2) rect(g, HIDE[1], Math.round(x - r + 2), Math.round(y), Math.round(r * 1.2), 1);
    }
  });
}

export function sealArt(f) {
  const w = 34;
  const h = 34;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const s = [0, 5, -1][f];
  layer(g, w, h, (q) => {
    line(q, SEAL[1], 6, 28, 1, 25, 3);
    line(q, SEAL[1], 6, 30, 1, 32, 2);
    disc(q, SEAL[1], 14, 28, 11, 5.6);
    disc(q, SEAL[0], 13, 27, 10, 4.6);
    for (let i = 0; i < 17 - s; i++) {
      const hw = 7 - i * 0.18;
      rect(q, SEAL[1], Math.round(15 + i * 0.1 - hw), 28 - i, Math.round(hw * 2), 1);
      rect(q, SEAL[0], Math.round(15 + i * 0.1 - hw), 28 - i, Math.round(hw * 2) - 3, 1);
      rect(q, SEAL[2], Math.round(15 + i * 0.1 - hw) + 1, 28 - i, 2, 1);
    }
    disc(q, SEAL[0], 16, 14 + s, 6, 5);
    rect(q, SEAL[0], 14, 10 + s, 5, 5);
    rect(q, INK, 15, 10 + s, 3, 1);
    line(q, SEAL[1], f === 1 ? 5 : 8, f === 1 ? 24 : 22, f === 1 ? 1 : 5, f === 1 ? 20 : 30, 3);
    line(q, SEAL[1], 21, 23, f === 1 ? 28 : 25, f === 1 ? 20 : 30, 3);
  });
  rect(g, INK, 12, 13 + s, 2, 2);
  rect(g, INK, 19, 13 + s, 2, 2);
  rect(g, SEAL[2], 14, 16 + s, 5, 1);
  layer(g, w, h, (q) => {
    disc(q, RED[0], 16.5, 5 + s, 4.6);
    rect(q, CREAM[0], 15, 1 + s, 3, 9);
    rect(q, "#4fb8e0", 18, 2 + s, 2, 7);
    rect(q, "#ffffff", 14, 2 + s, 1, 2);
  });
  return c;
}

export function strongman(f) {
  const w = 40;
  const h = 42;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const ink = (draw) => layer(g, w, h, draw);
  const up = f === 0;
  ink((q) => {
    if (up) {
      for (const x of [13, 22]) {
        rect(q, SKIN[0], x, 29, 6, 5);
        rect(q, INK, x - 1, 33, 8, 3);
      }
    } else for (const x of [11, 23]) {
      rect(q, SKIN[0], x, 32, 6, 6);
      rect(q, INK, x - 1, 38, 9, 3);
    }
    rect(q, "#4a6ad8", 12, 26, 16, 7);
    rect(q, "#3048a0", 24, 26, 4, 7);
  });
  ink((q) => {
    const arm = up ? [[8, 18], [3, 12], [5, 5]] : [[8, 18], [2, 14], [8, 8]];
    for (const side of [1, -1]) {
      const m = (x) => (side > 0 ? x : w - 4 - x);
      line(q, SKIN[0], m(arm[0][0]), arm[0][1], m(arm[1][0]), arm[1][1], 5);
      line(q, SKIN[0], m(arm[1][0]), arm[1][1], m(arm[2][0]), arm[2][1], 4);
    }
    disc(q, SKIN[1], 20, 21, 11, 7);
    disc(q, SKIN[0], 19.4, 20, 10, 6);
    for (let y = 16; y < 28; y++) rect(q, y % 4 < 2 ? RED[0] : CREAM[0], 13, y, 14, 1);
    rect(q, SKIN[0], 16, 14, 8, 3);
  });
  ink((q) => {
    disc(q, SKIN[1], 20, 8, 6, 6.4);
    disc(q, SKIN[0], 19.4, 7.6, 5.4, 5.8);
    rect(q, SKIN[2], 16, 3, 4, 1);
    rect(q, "#4a2c2c", 14, 10, 5, 2);
    rect(q, "#4a2c2c", 21, 10, 5, 2);
    rect(q, "#4a2c2c", 12, 8, 2, 2);
    rect(q, "#4a2c2c", 26, 8, 2, 2);
  });
  rect(g, INK, 16, 7, 3, 1);
  rect(g, INK, 21, 7, 3, 1);
  return c;
}

export function barbell() {
  return inked(56, 20, (g) => {
    rect(g, "#a7b0c4", 8, 9, 40, 2);
    for (const x of [9, 47]) {
      disc(g, SUIT[1], x, 10, 8.6);
      disc(g, SUIT[0], x - 0.6, 9.4, 7.6);
      rect(g, "#8f97b8", x - 4, 5, 3, 2);
    }
  });
}

export function ballerina(f) {
  const w = 34;
  const h = 48;
  const c = canvas(w, h);
  const g = c.getContext("2d");
  const ink = (draw) => layer(g, w, h, draw);
  const skin = ["#cfd6f0", "#9aa6d0"];
  const tulle = ["#f0a8d4", "#a866a8", "#ffd8ee"];
  ink((q) => {
    line(q, skin[0], 16, 26, 16, 44, 2);
    if (f === 1) line(q, skin[1], 17, 27, 26, 34, 2);
    else line(q, skin[1], 17, 27, f ? 11 : 21, 35, 2);
    if (f !== 1) line(q, skin[1], f ? 11 : 21, 35, 16, 38, 2);
    rect(q, tulle[1], 15, 43, 4, 3);
  });
  ink((q) => {
    disc(q, tulle[1], 17, 25, f === 1 ? 9 : 12, 4);
    disc(q, tulle[0], 17, 24, f === 1 ? 8 : 11, 3);
    disc(q, tulle[2], 15, 23, 6, 1.4);
    rect(q, tulle[0], 14, 15, 6, 8);
    rect(q, tulle[1], 18, 15, 2, 8);
  });
  ink((q) => {
    if (f === 1) {
      line(q, skin[0], 16, 15, 24, 7, 2);
      line(q, skin[0], 24, 7, 20, 2, 2);
    } else for (const d of [-1, 1]) {
      line(q, skin[0], 16, 15, 16 + d * 9, 9, 2);
      line(q, skin[0], 16 + d * 9, 9, 16 + d * 4, 2, 2);
    }
  });
  ink((q) => {
    disc(q, skin[0], 17, 10, 4.4, 4.8);
    disc(q, "#5a4a8c", 17, f === 2 ? 9 : 7, 4.6, f === 2 ? 4.4 : 2.6);
    disc(q, "#5a4a8c", f === 1 ? 14 : 17, 4, 2.4);
  });
  if (f === 0) {
    rect(g, INK, 15, 10, 1, 1);
    rect(g, INK, 18, 10, 1, 1);
  }
  return c;
}
