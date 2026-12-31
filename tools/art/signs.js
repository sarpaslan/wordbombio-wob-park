import { INK, CREAM, DOG_COLORS, canvas, rect, outlineBox, stamp, disc, line, mix, inked, edge, wedge } from "./core.js";
import { THEMES, lookOf } from "./themes.js";
import { textWidth, drawText } from "./font.js";
import { crateArt, keyArt, liftArt, springArt, plateArt, gateArt, catArt, pipArt } from "./art.js";
import { cubeArt, frostArt, noteArt, mistArt } from "./tune.js";
import { panArt, raftArt, crumbArt, beltArt, stompArt, shaftArt, bombArt, boomArt, wallArt, rubbleArt, letterArt, portalArt, flipArt, teamArt, lanternArt, windArt, ventArt } from "./mechanics.js";
import { ghostArt, mothArt } from "./ghosts.js";
import { barrelArt, beatArt, boneArt, boneSpotArt, clamArt, faceArt, gullArt, millArt, muzzleArt, ropeBitArt, skipBitArt, skipperArt, snackArt, totemSignArt, turnGateArt, vineBitArt, vineInkArt, SLOT_H } from "./gear.js";
import { bubbleArt } from "./tune.js";

const [BLUE_DOG, YELLOW_DOG, , RED_DOG, , ORANGE_DOG] = DOG_COLORS;
const GO = "#ff7a1f";
const GO_LIGHT = "#ffb45e";

const DOG = {
  idle: [
    "...#######...",
    ".##bbbbbbb##.",
    "#eebbbbbbbee#",
    "#eebbkbbkbee#",
    "#eebbkbbkbee#",
    "#eebbbbbbbee#",
    "#eebbmkkmbee#",
    ".##bbmmmmb##.",
    "..#bbbbpbb#..",
    "..#bb###bb#..",
    "..###...###..",
  ],
  jump: [
    ".##.#####.##.",
    "#ee#bbbbb#ee#",
    "#eebbkbbkbee#",
    ".#ebbkbbkbe#.",
    "..#bbbbbbb#..",
    "..#bbmkkmb#..",
    "..#bbmmmmb#..",
    "..#bbbbpbb#..",
    "..#bbbbpbb#..",
    "...#bb#bb#...",
    "....##.##....",
  ],
  glide: [
    ".###.#######.###.",
    "#eee##bbbbb##eee#",
    "#eeeebbkbbkbeeee#",
    ".#eeebbkbbkbeee#.",
    "..###bbbbbbb###..",
    "....#bbmkkmb#....",
    "....#bbmmmmb#....",
    "....#bbbbpbb#....",
    "....#bbbbpbb#....",
    ".....#bb#bb#.....",
    "......##.##......",
  ],
  push: [
    "...#######....",
    ".##bbbbbbb##..",
    "#eebbbbbbbee#.",
    "#eebbkbbkbee#.",
    "#eebbkbbkbee##",
    "#eebbbbbbbbbb#",
    "#eebbmkkmbbbb#",
    ".##bbmmmmb###.",
    "..#bbbbbbb#...",
    ".#bb###bb#....",
    ".####.####....",
  ],
  look: [
    "...#######...",
    ".##bbbbbbb##.",
    "#eebbbbbbbee#",
    "#eebbbkbbkee#",
    "#eebbbkbbkee#",
    "#eebbbbbbbbe#",
    "#eebbbmkkmm##",
    ".##bbbmmmmm#.",
    "..#bbbbbpb#..",
    "..#bb###bb#..",
    "..###...###..",
  ],
  run: [
    "...#######...",
    ".##bbbbbbb##.",
    "#eebbbbbbbee#",
    "#eebbbkbbkee#",
    "#eebbbkbbkee#",
    "#eebbbbbbbbe#",
    "#eebbbmkkmm##",
    ".##bbbmmmmm#.",
    ".#bbbbbbpbb#.",
    "#bb#####bb##.",
    "###....###...",
  ],
  hang: [
    "....#####....",
    "...#bmmmb#...",
    ".###b###b###.",
    "#eebbbbbbbee#",
    "#eebbkbbkbee#",
    "#eebbkbbkbee#",
    "#eebbbbbbbee#",
    "#eebbmkkmbee#",
    ".##bbmmmmb##.",
    "..#bbbbpbb#..",
    "...#bb#bb#...",
    "....##.##....",
  ],
  long: [
    ".....................#######...",
    "####################bbbbbbb##..",
    "#bbbbbbbbbbbbbbbbbbeebbbbbbbee#",
    ".#bbbbbbbbbbbbbbbbbeebbbkbbkee#",
    ".#bbbbbbbbbbbbbbbbbeebbbkbbkee#",
    ".#bbbbbbbbbbbbbbbbbeebbbbbbbbe#",
    ".#bbbbbbbbbbbbbbbbbeebbbmkkmm##",
    ".#bbbbbbbbbbbbbbbbbbbbbbmmmmm#.",
    ".#bbbbbbbbbbbbbbbbbbbbbbbbpb#..",
    ".#bb##bb#############bb###bb#..",
    ".########...........####.####..",
  ],
  giant: [
    ".....############.....",
    "...##bbbbbbbbbbbb##...",
    ".##bbbbbbbbbbbbbbbb##.",
    "#eebbbbbbbbbbbbbbbbee#",
    "#eeebbbbbbbbbbbbbbeee#",
    "#eeebbbbkkbbbbkkbbeee#",
    "#eeebbbbkkbbbbkkbbeee#",
    "#eeebbbbkkbbbbkkbbeee#",
    "#eeebbbbbbbbbbbbbbeee#",
    "#eeebbbbbmkkkkmbbbeee#",
    "#eeebbbbmmmkkmmmbbeee#",
    "#eeebbbbmmmmmmmmbbeee#",
    ".###bbbbbmkkkkmbbb###.",
    "...#bbbbbbbppbbbbb#...",
    "...#bbbbbbbppbbbbb#...",
    "...#bbbbbbbbbbbbbb#...",
    "...#bbbbbbbbbbbbbb#...",
    "...#bbbbb####bbbbb#...",
    "...#bbbb##..##bbbb#...",
    "...######....######...",
  ],
  slide: [
    "...#######...",
    ".##bbbbbbb##.",
    "#eebbbbbbbee#",
    "#eebkbbbbkee#",
    "#eebkbbbbkee#",
    "#eebbbkkbbee#",
    "#eebbmmmmbee#",
    ".##bbmkkmb##.",
    ".#bbbmkkmbb#.",
    "#bbb#####bbb#",
    "#####...#####",
  ],
};

function dogArt(color, pose = "idle") {
  const rows = DOG[pose];
  const c = canvas(rows[0].length, rows.length);
  stamp(c.getContext("2d"), rows, { "#": mix(color, INK, 0.62), b: color, e: mix(color, INK, 0.38), k: INK, m: mix(color, "#ffffff", 0.6), p: "#ff6a8c" }, 0, 0);
  return c;
}

function turned(src) {
  const c = canvas(src.width, src.height);
  const g = c.getContext("2d");
  g.scale(-1, 1);
  g.drawImage(src, -src.width, 0);
  return c;
}

function arrowArt(dir, shaft = 5) {
  const long = shaft + 6;
  const flat = dir === "left" || dir === "right";
  const c = canvas(flat ? long : 9, flat ? 9 : long);
  const g = c.getContext("2d");
  const cell = (color, along, across) => {
    const at = dir === "right" || dir === "down" ? along : long - 1 - along;
    rect(g, color, flat ? at : across, flat ? across : at, 1, 1);
  };
  const body = (a, b) => (a < shaft ? Math.abs(b - 4) <= 2 : Math.abs(b - 4) <= long - 1 - a) && a >= 0 && a < long;
  for (let a = 0; a < long; a++) {
    for (let b = 0; b < 9; b++) {
      if (!body(a, b)) continue;
      const inner = body(a - 1, b) && body(a + 1, b) && body(a, b - 1) && body(a, b + 1);
      cell(inner ? (b < 4 ? GO_LIGHT : GO) : INK, a, b);
    }
  }
  return c;
}

function houseArt(theme, open) {
  const T = THEMES[theme];
  const c = canvas(22, 25);
  const g = c.getContext("2d");
  rect(g, INK, 3, 9, 16, 16);
  rect(g, T.wall[0], 4, 10, 14, 15);
  for (let y = 13; y < 24; y += 3) rect(g, T.wall[1], 4, y, 14, 1);
  for (let i = 0; i < 8; i++) {
    rect(g, INK, 9 - i, 1 + i, 4 + 2 * i, 2);
    rect(g, T.roof[i % 3 === 0 ? 1 : 0], 10 - i, 1 + i, 2 + 2 * i, 1);
  }
  rect(g, INK, 1, 9, 20, 3);
  rect(g, T.roof[1], 2, 10, 18, 1);
  rect(g, "#ffd34d", 10, 0, 2, 2);
  rect(g, INK, 6, 13, 10, 12);
  if (open) {
    rect(g, "#ffc96b", 7, 14, 8, 11);
    rect(g, "#ffe3a0", 8, 16, 6, 9);
  } else {
    rect(g, "#9a6440", 7, 14, 8, 11);
    rect(g, "#b57c52", 7, 14, 8, 1);
    rect(g, "#ffc53d", 12, 18, 2, 3);
    rect(g, INK, 12, 19, 1, 2);
  }
  return c;
}

const GRUMP = [
  ".##.......##.",
  "#ww#.....#ww#",
  "#wwwwwwwwwww#",
  "#wwwwwwwwwww#",
  "#w#wwwwwww#w#",
  "#ww##www##ww#",
  "#ww#y#w#y#ww#",
  "#wwwwwwwwwww#",
  "#ww#######ww#",
  "#ww#t#t#t#ww#",
  "#ww#######ww#",
  "#wwwwwwwwwww#",
  "#ww##www##ww#",
  ".##..###..##.",
];

function grumpArt(awake) {
  const c = canvas(17, 14);
  const g = c.getContext("2d");
  const rows = awake ? GRUMP : GRUMP.map((row, y) => (y < 4 || y > 10 ? row : y === 6 ? "#ww###w###ww#" : y === 9 ? "#wwww###wwww#" : "#wwwwwwwwwww#"));
  stamp(g, rows, { "#": INK, w: awake ? "#ff7466" : "#ffc4b6", y: "#ffe07a", t: "#ffffff" }, 2, 0);
  return c;
}

function hugeArt(shy) {
  const c = inked(32, 34, (g) => {
    disc(g, "#efe9ff", 16, 16, 15, 15);
    rect(g, "#efe9ff", 1, 16, 30, 13);
    rect(g, "#c9bff0", 26, 11, 5, 18);
    rect(g, "#c9bff0", 28, 8, 2, 3);
    for (let i = 0; i < 4; i++) wedge(g, i === 3 ? "#c9bff0" : "#efe9ff", 5 + i * 7.4, 28, 8, 2, 5);
  });
  const g = c.getContext("2d");
  if (shy) {
    for (const [x, d] of [[7, -1], [18, 1]]) {
      rect(g, INK, x, 10, 6, 6);
      rect(g, "#ffffff", x + 1, 11, 2, 2);
      for (let i = 0; i < 3; i++) rect(g, INK, (d < 0 ? x : x + 4) - d * i * 2, 8 - i, 2, 1);
      rect(g, INK, x - 1, 15, 8, 5);
      rect(g, "#ffffff", x, 16, 6, 3);
      rect(g, INK, x + 1, 15, 1, 2);
      rect(g, INK, x + 4, 15, 1, 2);
      rect(g, "#ff9fb4", d < 0 ? x - 3 : x + 5, 21, 4, 2);
    }
    for (let i = 0; i < 9; i++) rect(g, INK, 12 + i, 24 + (i % 2), 1, 1);
    return c;
  }
  for (const x of [7, 18]) {
    rect(g, INK, x, 10, 6, 7);
    rect(g, "#ffffff", x + 1, 11, 2, 2);
  }
  rect(g, INK, 8, 20, 16, 6);
  for (let i = 0; i < 4; i++) rect(g, "#ffffff", 9 + i * 4, 21, 2, 3);
  return c;
}

function postArt(on) {
  const c = canvas(15, 30);
  const g = c.getContext("2d");
  g.drawImage(inked(15, 30, (q) => {
    rect(q, "#8b93b8", 6, 14, 3, 16);
    rect(q, "#8b93b8", 3, 27, 9, 3);
    wedge(q, "#8b93b8", 7.5, 1, 3, 13, 3);
    rect(q, on ? "#ffcf6b" : "#4a5288", 2, 4, 11, 10);
  }), 0, 0);
  rect(g, on ? "#fff3c0" : "#6a74a8", 3, 5, on ? 9 : 2, on ? 8 : 6);
  if (on) {
    rect(g, "#ff8a3d", 5, 7, 5, 6);
    rect(g, "#ffd34d", 6, 9, 3, 4);
  }
  return c;
}

function rollerArt(turn) {
  const c = canvas(28, 32);
  const g = c.getContext("2d");
  disc(g, INK, 14, 18, 13);
  disc(g, "#2f3352", 14, 18, 12);
  disc(g, "#454a72", 13, 17, 10);
  rect(g, INK, 10, 2, 8, 5);
  rect(g, "#98a2b6", 11, 3, 6, 3);
  rect(g, turn ? "#ffd34d" : "#ff7a3d", 12, 0, 4, 3);
  rect(g, "#ffffff", 13, 1, 2, 1);
  disc(g, "#fff4e2", 14, 17, 7, 6);
  rect(g, "#fff4e2", 11, 22, 6, 4);
  rect(g, INK, 9, 15, 4, 4);
  rect(g, INK, 15, 15, 4, 4);
  rect(g, INK, 13, 20, 2, 2);
  rect(g, INK, 12, 24, 1, 2);
  rect(g, INK, 15, 24, 1, 2);
  return c;
}

function snowArt(turn) {
  return inked(28, 28, (g) => {
    disc(g, "#a9c8e8", 14, 14, 13);
    disc(g, "#dcebfa", 13, 13, 11.5);
    disc(g, "#ffffff", 11.5, 11.5, 9);
    for (const [x, y, r] of turn ? [[19, 9, 2.5], [9, 18, 3], [18, 20, 2]] : [[9, 8, 2.5], [19, 15, 3], [9, 20, 2]]) disc(g, "#8fb4dc", x, y, r, r * 0.8);
  });
}

function burstArt() {
  const c = canvas(32, 32);
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  g.drawImage(boomArt(1), 0, 0, 32, 32);
  return c;
}

function hollowArt(color, w, h) {
  const c = canvas(w, h);
  const g = c.getContext("2d");
  for (let x = 0; x < w; x++) if (x % 5 < 3) rect(g, color, x, 0, 1, 1), rect(g, color, x, h - 1, 1, 1);
  for (let y = 0; y < h; y++) if (y % 4 < 2) rect(g, color, 0, y, 1, 1), rect(g, color, w - 1, y, 1, 1);
  return c;
}

function echoed(pose) {
  const rows = DOG[pose];
  const c = canvas(rows[0].length, rows.length);
  stamp(c.getContext("2d"), rows, { "#": "#5f4fc0", b: "#a79af6", e: "#7a68e0", k: "#ffffff", m: "#c9c0ff", p: "#a79af6" }, 0, 0);
  return c;
}

const TICK = ["........#", ".......##", "......##.", "#....##..", "##..##...", ".####....", "..##....."];
const CROSS = ["##...##", "###.###", ".#####.", "..###..", ".#####.", "###.###", "##...##"];

function badge(rows, color) {
  const c = canvas(rows[0].length + 2, rows.length + 2);
  stamp(c.getContext("2d"), rows, { "#": color }, 1, 1);
  return edge(c);
}

function tinted(src, color) {
  const c = canvas(src.width, src.height);
  const g = c.getContext("2d");
  g.drawImage(src, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = color;
  g.fillRect(0, 0, c.width, c.height);
  return c;
}

function brush(g, w, h, theme) {
  const T = THEMES[theme];
  const r = (color, x, y, ww, hh) => rect(g, color, x, y, ww, hh);
  const put = (img, x, feet, left = false) => g.drawImage(left ? turned(img) : img, x, feet - img.height);
  return {
    g, r, put, theme, w, h,
    dog: (x, feet, color = BLUE_DOG, pose = "idle", left = false) => put(dogArt(color, pose), x, feet, left),
    arrow: (dir, x, y, shaft) => g.drawImage(arrowArt(dir, shaft), x, y),
    ground: (y = h - 4, x = 0, ww = w) => {
      r(INK, x, y, ww, h - y);
      r(T.top[1], x, y + 1, ww, 1);
      r(T.soil[0], x, y + 2, ww, h - y);
      if (x > 0) r(INK, x, y, 1, h - y);
      if (x + ww < w) r(INK, x + ww - 1, y, 1, h - y);
    },
    at: (img, x, y) => g.drawImage(img, x, y),
    trail: (points, color = INK) => points.forEach(([x, y]) => r(color, x, y, 2, 2)),
    cord: (points, bit) => points.forEach(([x, y], i) => g.drawImage(bit(i % 2), x - 1, y - 1)),
    yes: (x, y) => g.drawImage(badge(TICK, "#35b558"), x, y),
    no: (x, y) => g.drawImage(badge(CROSS, "#e2373f"), x, y),
    water: (y, alpha, ww = w) => {
      g.globalAlpha = alpha;
      r("#2e86b5", 0, y, ww, h - y);
      g.globalAlpha = 1;
      r("#e6f8ff", 0, y, ww, 1);
      r("#6cc7e6", 0, y + 1, ww, 1);
    },
    wind: (list) => list.forEach(([x, y, i]) => put(tinted(windArt(i, false), "#5a9ed8"), x, y + windArt(i, false).height, true)),
    rise: (list, f) => list.forEach(([x, y]) => g.drawImage(tinted(windArt(1, true), "#ff9a5a"), x, y + (f ? 0 : 2))),
  };
}

function thumbArt(down, full = 0) {
  const c = canvas(19, 17);
  const g = c.getContext("2d");
  disc(g, INK, 9.5, 9.5, 9.5, 7.5);
  disc(g, "#8b93b8", 9.5, 9.5, 8.5, 6.5);
  const y = down ? 8 : 5;
  disc(g, INK, 9.5, y + 1, 7, 5);
  disc(g, down ? "#d9481f" : "#b8480f", 9.5, y + 0.6, 6, 4.2);
  disc(g, down ? GO : "#ff8f3a", 9.5, y - (down ? 0 : 1), 6, 3.6);
  disc(g, GO_LIGHT, 8.5, y - (down ? 1 : 2), 3, 1.4);
  if (full) for (const x of [0, 17]) for (const k of [0, 5, 10]) rect(g, GO, x, 1 + k, 2, 3);
  return c;
}

function idolFace(open) {
  const S = ["#9b9d8c", "#75786a", "#c6c8b2"];
  const c = inked(30, 34, (g) => {
    rect(g, S[0], 1, 9, 28, 13);
    rect(g, S[1], 25, 9, 4, 13);
    rect(g, S[0], 5, 2, 20, 27);
    rect(g, S[2], 6, 1, 17, 2);
    rect(g, S[2], 5, 2, 2, 27);
    rect(g, S[1], 22, 3, 3, 26);
    rect(g, S[0], 2, 29, 26, 5);
    rect(g, S[2], 2, 29, 24, 1);
    rect(g, "#6aa83e", 5, 1, 8, 2);
    rect(g, "#6aa83e", 7, 3, 2, 2);
    rect(g, "#6aa83e", 20, 29, 7, 2);
  });
  const g = c.getContext("2d");
  rect(g, INK, 5, 8, 20, 1);
  for (const x of [7, 17]) {
    rect(g, INK, x, 9, 6, open ? 6 : 1);
    if (!open) {
      rect(g, S[2], x, 9, 6, 2);
      rect(g, INK, x, 12, 6, 1);
      continue;
    }
    rect(g, "#ff8a2b", x + 1, 9, 4, 5);
    rect(g, "#fff0a0", x + 1, 10, 4, 3);
    rect(g, INK, x + 2, 11, 2, 2);
  }
  if (open) for (let i = 0; i < 3; i++) for (const x of [7 + i * 2, 21 - i * 2]) rect(g, INK, x, 7 + i, 2, 2);
  rect(g, INK, 12, 15, 6, 3);
  if (open) {
    rect(g, INK, 8, 20, 14, 6);
    for (const x of [9, 13, 17]) rect(g, CREAM, x, 21, 2, 2);
    for (const x of [10, 18]) rect(g, CREAM, x, 23, 2, 2);
  } else {
    rect(g, INK, 9, 22, 12, 1);
    for (const x of [10, 18]) {
      rect(g, INK, x - 1, 20, 4, 3);
      rect(g, CREAM, x, 21, 2, 2);
    }
  }
  return c;
}

function balloonFace() {
  const c = inked(30, 32, (g) => {
    for (let y = 1; y < 28; y++) {
      const h = y < 13 ? 13.4 * Math.sqrt(1 - ((13 - y) / 13) ** 2) : 13.4 - 9 * ((y - 13) / 15) ** 1.7;
      for (let x = Math.round(15 - h); x < Math.round(15 + h); x++) {
        const k = Math.floor((Math.asin(Math.max(-1, Math.min(1, (x + 0.5 - 15) / h))) / Math.PI) * 5 + 2.5);
        rect(g, k % 2 ? "#fff4d8" : "#e2473f", x, y, 1, 1);
      }
    }
    rect(g, "#ffc53d", 11, 28, 8, 3);
  });
  return c;
}

function crossed(x0, y0, x1, y1, sag, n = 14) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n;
    return [Math.round(x0 + (x1 - x0) * k), Math.round(y0 + (y1 - y0) * k + sag * 4 * k * (1 - k))];
  });
}

const SCENES = {
  vine: { w: 78, h: 48, n: 3, draw(k, f) {
    k.ground(38, 0, 17);
    k.ground(38, 61, 17);
    k.r(INK, 0, 0, k.w, 3);
    k.r(THEMES[k.theme].leaf[1], 0, 0, k.w, 2);
    const a = [-0.62, 0, 0.62][f];
    const at = Array.from({ length: 9 }, (_, i) => [Math.round(39 + Math.sin(a) * i * 3.2), Math.round(2 + Math.cos(a) * i * 3.2)]);
    at.forEach(([x, y]) => k.at(vineInkArt(), x - 2, y - 2));
    at.forEach(([x, y], i) => k.at(vineBitArt([0, 1, 0, 2][i % 4]), x - 6, y - 3));
    const [ex, ey] = at[8];
    if (f === 0) {
      k.dog(4, 28, BLUE_DOG, "jump");
      return k.arrow("right", 21, 32, 4);
    }
    if (f === 1) return k.dog(ex - 6, ey + 11, BLUE_DOG, "hang");
    k.dog(65, 38);
    k.trail([[52, 22], [57, 19], [62, 19], [67, 22]]);
  } },
  rope: { w: 64, h: 50, n: 2, draw(k, f) {
    k.ground(21, f ? 28 : 0, f ? 36 : 64);
    if (!f) {
      k.dog(6, 21, YELLOW_DOG);
      k.dog(44, 21, BLUE_DOG, "look");
      return k.cord(crossed(18, 16, 46, 16, 3, 12), ropeBitArt);
    }
    k.dog(30, 21, BLUE_DOG);
    k.cord([[29, 17], [26, 18], [23, 20], [21, 22], [20, 25], [20, 28], [20, 31]], ropeBitArt);
    k.dog(14, 42, YELLOW_DOG, "hang");
    k.yes(48, 3);
  } },
  haul: { w: 74, h: 48, n: 2, draw(k, f) {
    k.ground(21, 24, 50);
    const x = f ? 56 : 28;
    k.dog(x, 21, BLUE_DOG, "look");
    if (!f) {
      k.cord([[28, 17], [25, 18], [21, 20], [18, 22], [17, 25], [17, 28]], ropeBitArt);
      k.dog(11, 40, YELLOW_DOG, "hang");
      return k.arrow("right", 45, 5, 7);
    }
    k.cord(crossed(39, 16, 58, 16, 1, 8), ropeBitArt);
    k.dog(27, 21, YELLOW_DOG);
    k.arrow("up", 8, 18, 9);
  } },
  barrel: { w: 80, h: 48, n: 3, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    if (f === 0) {
      k.at(barrelArt(0), 34, 12);
      k.dog(3, y - 10, BLUE_DOG, "jump");
      return k.arrow("right", 20, 22);
    }
    k.at(barrelArt(1), 24, 14);
    if (f === 1) {
      k.at(thumbArt(1), 58, 24);
      return k.trail([[53, 13], [57, 9], [61, 5]]);
    }
    const g = k.g;
    g.drawImage(muzzleArt(1), 4, 4, 28, 28, 38, 2, 28, 28);
    k.dog(63, 14, BLUE_DOG, "jump");
  } },
  idol: { w: 78, h: 42, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    k.put(idolFace(f), 45, y);
    k.dog(f ? 21 : 5, y, BLUE_DOG, f ? "idle" : "run");
    if (f) return k.yes(23, 12);
    k.arrow("right", 22, 24, 9);
  } },
  totem: { w: 64, h: 54, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    const faces = [RED_DOG, YELLOW_DOG, BLUE_DOG];
    const frame = totemSignArt(3);
    k.g.drawImage(frame, 0, 0, 29, 44, 1, 6, 29, 44);
    faces.forEach((c, i) => k.at(faceArt(c), 10, 16 + i * SLOT_H));
    k.dog(f ? 41 : 49, y);
    if (!f) {
      k.dog(49, y - 11, YELLOW_DOG);
      k.dog(33, y, RED_DOG);
      return k.arrow("up", 35, 19, 7);
    }
    k.dog(41, y - 11, YELLOW_DOG);
    k.dog(41, y - 22, RED_DOG);
    k.yes(42, 3);
  } },
  bubble: { w: 54, h: 52, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    k.put(clamArt(!f), 24, y);
    if (!f) {
      k.at(bubbleArt(0), 22, 4);
      k.dog(4, 36, BLUE_DOG, "jump");
      return k.trail([[8, 41], [6, 45]]);
    }
    k.at(bubbleArt(0), 22, 13);
    k.dog(30, 33, BLUE_DOG);
    k.dog(30, 14, YELLOW_DOG);
    k.arrow("up", 8, 10, 10);
  } },
  gull: { w: 64, h: 42, n: 2, draw(k, f) {
    if (!f) {
      k.at(bubbleArt(0), 34, 7);
      k.dog(42, 27);
      k.at(gullArt(0), 3, 10);
      return k.arrow("right", 8, 31, 9);
    }
    k.at(gullArt(2), 10, 4);
    k.at(bubbleArt(2), 34, 3);
    k.dog(42, 38, BLUE_DOG, "jump");
    k.no(8, 27);
  } },
  bones: { w: 76, h: 40, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    const gate = gateArt(3.25, k.theme);
    k.r("#8e5a2c", 30, 3, 32, 9);
    k.r("#c98a4b", 31, 4, 30, 7);
    for (let i = 0; i < 3; i++) k.at(boneSpotArt(f ? 1 : i === 0), 32 + i * 10, 5);
    if (!f) {
      k.at(gate, 63, y - 26);
      k.at(boneArt(), 4, 8);
      k.at(boneArt(), 32, 27);
      k.dog(4, 32, BLUE_DOG, "jump");
      return k.dog(17, y, YELLOW_DOG, "look");
    }
    k.g.drawImage(gate, 0, 19, 12, 7, 63, y - 26, 12, 7);
    k.dog(13, y, YELLOW_DOG);
    k.dog(28, y);
    k.arrow("right", 45, 22, 7);
  } },
  skip: { w: 86, h: 54, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    k.put(skipperArt(f ? 2 : 0), 1, y);
    if (!f) {
      k.cord(crossed(26, 24, 84, 24, -9, 22), skipBitArt);
      k.dog(38, y);
      return k.dog(58, y, YELLOW_DOG);
    }
    k.dog(38, 39, BLUE_DOG, "jump");
    k.dog(58, 39, YELLOW_DOG, "jump");
    k.cord(crossed(25, 45, 84, 45, 1, 22), skipBitArt);
  } },
  long: { w: 74, h: 48, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    k.put(millArt(2, f), f ? 10 : 34, y);
    if (!f) {
      k.dog(3, y);
      return k.arrow("right", 20, 27);
    }
    k.dog(37, y, BLUE_DOG, "long");
  } },
  bridge: { w: 70, h: 40, n: 2, draw(k, f) {
    k.ground(27, 0, 22);
    k.ground(27, 48, 22);
    k.dog(19, 27, BLUE_DOG, "long");
    if (!f) {
      k.dog(2, 27, YELLOW_DOG);
      return k.trail([[9, 11], [13, 6], [18, 4], [23, 7], [26, 11]]);
    }
    k.dog(32, 16, YELLOW_DOG, "look");
    k.arrow("right", 51, 5, 6);
  } },
  hiccup: { w: 58, h: 40, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    k.dog(5, f ? 20 : y, YELLOW_DOG, f ? "jump" : "idle");
    k.dog(39, f ? 26 : y, BLUE_DOG, f ? "jump" : "idle");
    if (!f) return k.arrow("up", 7, 9, 5);
    for (const [x, h] of [[21, 5], [26, 9], [31, 13]]) {
      k.r("#ff7a1f", x + 1, 16 - Math.floor(h / 2), 2, h);
      k.r("#ff7a1f", x, 15 - Math.floor(h / 2), 2, 1);
      k.r("#ff7a1f", x, 16 + Math.ceil(h / 2), 2, 1);
    }
    k.r(INK, 41, 29, 9, 1);
    k.r(INK, 43, 32, 5, 1);
  } },
  balloon: { w: 62, h: 58, n: 2, draw(k, f) {
    const x = f ? 28 : 4;
    for (const [a, b] of [[10, 1], [12, 8], [17, 20], [19, 28]]) line(k.g, INK, x + a, 31, x + b, 47);
    k.at(balloonFace(), x, 1);
    k.r(INK, x - 1, 47, 32, 8);
    k.r("#ffc53d", x, 48, 30, 2);
    k.r("#c98a4b", x, 50, 30, 4);
    for (let i = 0; i < 5; i++) k.r("#8e5a2c", x + i * 6 + (i % 2), 51, 3, 2);
    k.dog(f ? x + 18 : x - 1, 47);
    k.arrow(f ? "right" : "left", f ? 7 : 43, 13, 7);
  } },
  giant: { w: 74, h: 42, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    if (!f) {
      k.dog(5, y);
      k.put(snackArt(0), 44, y);
      return k.arrow("right", 23, 22);
    }
    k.put(crateArt(3.25, 3, k.theme), 44, y);
    k.dog(21, y, BLUE_DOG, "giant");
    k.dog(25, y - 19, YELLOW_DOG);
    k.arrow("right", 3, 20, 7);
  } },
  beat: { w: 66, h: 42, n: 2, draw(k, f) {
    k.at(f ? hollowArt("#5f9a2a", 26, 8) : beatArt(0, 3.25, 1, "on"), 3, 32);
    k.at(f ? beatArt(1, 3.25, 1, "on") : hollowArt("#2a78c0", 26, 8), 37, 32);
    if (f) k.dog(43, 32);
    else k.dog(9, 32);
    disc(k.g, INK, 33, 11, 9);
    disc(k.g, "#ffffff", 33, 11, 8);
    k.r("#ff7a1f", 32, 4, 2, 2);
    k.r("#ff7a1f", 32, 16, 2, 2);
    k.r("#ff7a1f", 26, 10, 2, 2);
    k.r("#ff7a1f", 38, 10, 2, 2);
    if (f) k.r(INK, 32, 10, 6, 2);
    else k.r(INK, 32, 6, 2, 6);
    if (f) k.trail([[17, 18], [21, 15], [45, 15], [49, 18]]);
  } },
  turn: { w: 74, h: 50, n: 2, draw(k, f) {
    const T = THEMES[k.theme];
    k.ground(45);
    k.r(INK, 0, 0, k.w, 6);
    k.r(T.soil[0], 0, 0, k.w, 4);
    k.r(T.top[1], 0, 4, k.w, 1);
    k.at(turnGateArt(1, 0), 29, 8);
    if (!f) {
      k.dog(4, 45, BLUE_DOG, "look");
      return k.arrow("right", 6, 20);
    }
    const g = k.g;
    g.save();
    g.scale(1, -1);
    g.drawImage(dogArt(BLUE_DOG, "look"), 54, -17);
    g.restore();
    k.arrow("up", 56, 24, 8);
  } },
  hop: { w: 64, h: 40, n: 3, draw(k, f) {
    const y = k.h - 4;
    k.ground(y, 24, 40);
    k.at(thumbArt(f === 1), 2, 20);
    k.trail([[33, 24], [36, 19], [51, 19], [54, 24]]);
    if (f !== 2) k.at(noteArt(2, 0), 37, 2);
    if (f === 0) k.dog(26, y, BLUE_DOG, "look");
    if (f === 1) k.dog(38, 27, BLUE_DOG, "jump");
    if (f === 2) k.dog(50, y, BLUE_DOG, "look");
  } },
  glide: { w: 84, h: 46, n: 3, draw(k, f) {
    const y = k.h - 4;
    k.ground(y, 0, 18);
    k.ground(y, 66, 18);
    k.at(thumbArt(f !== 2, f !== 2), 33, 27);
    k.trail([[12, 24], [15, 18], [20, 13], [44, 9], [51, 11], [58, 14], [64, 19], [69, 25]]);
    if (f === 0) k.dog(13, 20, BLUE_DOG, "jump");
    if (f === 1) k.dog(28, 18, BLUE_DOG, "glide");
    if (f === 2) k.dog(68, y, BLUE_DOG, "look");
  } },
  freeze: { w: 66, h: 38, n: 3, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    k.put(frostArt(3, f ? 2 : 1), 26, y);
    if (f) for (const [x, my, m] of [[24, 12, 1], [34, 4, 2], [32, 16, 1], [25, -2, 1]]) k.at(mistArt(m), x, my);
    if (f === 0) {
      k.dog(4, y, BLUE_DOG, "look");
      k.arrow("right", 19, 10, 4);
    }
    if (f === 1) k.dog(31, 24, BLUE_DOG, "jump");
    if (f === 2) {
      k.dog(48, y - 1);
      k.at(cubeArt(0), 46, y - 15);
    }
  } },
  thaw: { w: 60, h: 36, n: 3, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    k.at(thumbArt(f === 1, f === 1), 4, 12);
    if (f === 2) {
      k.dog(36, 23, BLUE_DOG, "jump");
      for (const [x, py] of [[29, 14], [31, 25], [51, 13], [50, 26]]) {
        k.r(INK, x, py, 5, 5);
        k.r("#a8e4fa", x + 1, py + 1, 3, 3);
        k.r("#ffffff", x + 1, py + 1, 2, 1);
      }
      return;
    }
    k.dog(36, y - 1);
    k.at(cubeArt(f ? 3 : 0), 34, y - 15);
  } },
  goal: { w: 52, h: 31, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    if (f) k.dog(2, y);
    k.at(keyArt(), 3, f ? 6 : 13);
    k.arrow("right", 17, 13);
    k.put(houseArt(k.theme, f), 29, y);
  } },
  lift: { w: 36, h: 34, n: 2, draw(k, f) {
    const y = f ? 13 : k.h - 8;
    for (let i = 2; i < k.h - 1; i += 4) k.r("#c9b38c", 11, i, 2, 2);
    k.put(liftArt(2.5, k.theme), 2, y + 7);
    k.dog(5, y);
    k.arrow("up", 25, 4);
    k.arrow("down", 25, 19);
  } },
  move: { w: 45, h: 21, n: 2, draw(k, f) {
    k.ground();
    k.arrow("left", 2, 4);
    k.arrow("right", 32, 4);
    k.dog(f ? 17 : 15, k.h - 4, BLUE_DOG, "look", !f);
  } },
  jump: { w: 42, h: 32, n: 3, draw(k, f) {
    k.ground();
    k.ground(17, 24, 18);
    if (f === 0) k.arrow("up", 5, 4);
    if (f === 1) k.trail([[8, 21], [9, 16], [35, 6], [38, 10]]);
    if (f === 0) k.dog(3, 28);
    if (f === 1) k.dog(14, 14, BLUE_DOG, "jump");
    if (f === 2) k.dog(26, 17);
  } },
  door: { w: 56, h: 31, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    k.arrow("right", 16, 2);
    k.put(houseArt(k.theme, 1), 32, y);
    if (!f) k.dog(1, y);
    k.dog(f ? 37 : 16, y, YELLOW_DOG);
    if (f) k.dog(16, y);
  } },
  spring: { w: 30, h: 42, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    k.put(springArt(f ? 0 : 1), 7, y);
    if (!f) return k.dog(8, y - 4);
    k.dog(8, 13, BLUE_DOG, "jump");
    k.arrow("up", 11, 16);
  } },
  push: { w: 48, h: 31, n: 2, draw(k, f) {
    const y = k.h - 4;
    const x = f ? 13 : 2;
    k.ground();
    k.put(crateArt(2, 1.75, k.theme), x + 14, y);
    k.dog(x, y, BLUE_DOG, "push");
    k.arrow("right", x + 16, 2);
  } },
  heave: { w: 76, h: 34, n: 3, draw(k, f) {
    const y = 20;
    k.ground(y, 0, 49);
    k.ground(y, 69, 7);
    k.ground(32, 48, 22);
    const box = crateArt(2.5, 1.5, k.theme);
    const g = box.getContext("2d");
    g.drawImage(pipArt(BLUE_DOG), 2, 3);
    g.drawImage(pipArt(YELLOW_DOG), 11, 3);
    if (!f) {
      k.put(box, 29, y);
      k.dog(1, y, YELLOW_DOG, "push");
      k.dog(15, y, BLUE_DOG, "push");
      k.arrow("right", 52, 6);
      return;
    }
    k.r(INK, 49, y + 1, 20, 11);
    k.put(box, 49, 32);
    k.dog(20, y, YELLOW_DOG);
    k.dog(f === 1 ? 34 : 53, y);
    if (f === 2) k.arrow("right", 37, 6);
  } },
  hayride: { w: 58, h: 36, n: 2, draw(k, f) {
    const y = k.h - 4;
    const x = f ? 14 : 2;
    k.ground();
    k.put(crateArt(2.5, 1.5, k.theme), x + 14, y);
    k.dog(x, y, BLUE_DOG, "push");
    k.dog(x + 17, y - 12, RED_DOG);
    k.arrow("right", f ? 46 : 38, 10);
  } },
  stack: { w: 36, h: 32, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    k.dog(20, y);
    if (f) {
      k.trail([[8, 23], [8, 17], [10, 11], [14, 7]]);
      return k.dog(20, y - 11, YELLOW_DOG);
    }
    k.dog(3, y, YELLOW_DOG);
    k.arrow("up", 5, 4);
  } },
  tower: { w: 44, h: 46, n: 3, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    k.ground(17, 29, 15);
    k.dog(15, y);
    k.dog(15, y - 11, YELLOW_DOG);
    if (f === 0) {
      k.dog(1, y, RED_DOG);
      k.arrow("up", 3, 18);
    }
    if (f === 1) {
      k.dog(15, y - 22, RED_DOG);
      k.arrow("right", 30, 4);
    }
    if (f === 2) k.dog(30, 17, RED_DOG);
  } },
  plate: { w: 54, h: 32, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    k.put(plateArt(2, f), 18, y);
    k.dog(f ? 19 : 2, f ? y - 2 : y);
    const gate = gateArt(3.25, k.theme);
    if (!f) return k.at(gate, 39, 2);
    k.g.drawImage(gate, 0, 19, 12, 7, 39, 2, 12, 7);
    k.arrow("up", 40, 12);
  } },
  ride: { w: 60, h: 36, n: 2, draw(k, f) {
    k.ground(16, 0, 10);
    k.ground(16, 50, 10);
    const x = f ? 28 : 12;
    k.at(liftArt(2.5, k.theme), x, 16);
    k.dog(x + 4, 16);
    k.arrow("left", 18, 25);
    k.arrow("right", 32, 25);
  } },
  shh: { w: 56, h: 24, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    if (f) {
      k.put(catArt(true, 0), 32, y);
      k.dog(5, 13, BLUE_DOG, "jump");
      return k.no(21, 2);
    }
    const cat = catArt(false, 0);
    const g = cat.getContext("2d");
    g.clearRect(13, 0, 9, 7);
    rect(g, INK, 13, 6, 2, 1);
    rect(g, INK, 14, 7, 4, 1);
    rect(g, "#f0a35a", 14, 8, 4, 2);
    k.put(cat, 32, y);
    for (const [x, z] of [[43, 6], [49, 1]]) stamp(k.g, ["####", "..#.", ".#..", "####"], { "#": "#4a78c8" }, x, z);
    k.dog(3, y);
    k.arrow("right", 18, 9);
  } },
  scale: { w: 58, h: 46, n: 2, draw(k, f) {
    const a = f ? 36 : 29;
    const b = f ? 21 : 29;
    k.r(INK, 11, 2, 36, 4);
    k.r("#d39a5a", 12, 3, 34, 2);
    for (const [x, y] of [[2, a], [32, b]]) {
      line(k.g, "#a97c48", x + 12, 6, x + 1, y - 1);
      line(k.g, "#a97c48", x + 12, 6, x + 22, y - 1);
      k.at(panArt(3, k.theme), x, y);
    }
    k.dog(37, b);
    k.dog(7, a, YELLOW_DOG);
    if (!f) return;
    k.dog(7, a - 11, RED_DOG);
    k.arrow("up", 39, 33);
  } },
  raft: { w: 46, h: 38, n: 2, draw(k, f) {
    const y = f ? 28 : 21;
    k.at(raftArt(4.25, 0.75, k.theme), 6, y);
    k.dog(8, y);
    k.dog(24, y, YELLOW_DOG);
    if (f) k.dog(16, y - 11, RED_DOG);
    k.water(25, 0.62);
    if (f) k.no(35, 2);
    else k.yes(18, 1);
  } },
  tide: { w: 48, h: 40, n: 2, draw(k, f) {
    k.ground(30, 14, 34);
    k.ground(15, 31, 17);
    k.water(f ? 22 : 33, 0.8, f ? 31 : 14);
    if (f) {
      k.dog(33, 15);
      k.trail([[20, 14], [23, 8], [27, 5]]);
    } else k.dog(16, 30);
    k.arrow("up", 2, f ? 9 : 19);
  } },
  watch: { w: 58, h: 28, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    k.put(ghostArt(!!f, 0), f ? 1 : 8, y - 1);
    k.dog(43, y, BLUE_DOG, "look", !!f);
    k.arrow(f ? "left" : "right", f ? 24 : 29, 9);
  } },
  lamp: { w: 48, h: 36, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.r("#232a5e", 0, 0, k.w, k.h);
    if (f) disc(k.g, "#fff0b8", 36, 13, 18, 17);
    k.ground();
    k.put(postArt(f), 29, y);
    k.dog(f ? 16 : 2, y);
    if (!f) k.arrow("right", 17, 13);
  } },
  light: { w: 56, h: 38, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.r("#232a5e", 0, 0, k.w, k.h);
    disc(k.g, "#fff0b8", 17, 20, 18, 18);
    k.ground();
    k.dog(2, y);
    k.at(lanternArt(f), 2, y - 28);
    k.dog(f ? 39 : 18, y, YELLOW_DOG);
    k.at(mothArt(f), 37, f ? 14 : 20);
    if (f) k.no(41, 3);
    else k.yes(19, 7);
  } },
  both: { w: 68, h: 34, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    k.put(ghostArt(!f, 0), 1, y - 1);
    k.put(grumpArt(f), f ? 43 : 49, y);
    k.dog(27, y, BLUE_DOG, "look", !f);
    if (f) k.no(29, 4);
    else k.yes(28, 5);
  } },
  echo: { w: 62, h: 38, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    k.put(crateArt(1.75, 1.25, k.theme), 24, y);
    k.trail([[7, 19], [11, 12], [17, 7], [43, 7], [49, 12], [53, 19]], "#7a68e0");
    const ghost = echoed(f ? "jump" : "idle");
    k.put(ghost, f ? 24 : 2, f ? 16 : y);
    if (f) k.dog(47, y);
    else k.dog(24, 16, BLUE_DOG, "jump");
  } },
  big: { w: 68, h: 40, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    k.put(hugeArt(f), f ? 1 : 5, y + 1);
    k.dog(39, y, BLUE_DOG, "look", !!f);
    k.dog(53, y, YELLOW_DOG, "look", !!f);
    k.arrow(f ? "left" : "right", 43, 8, 7);
  } },
  ice: { w: 58, h: 28, n: 2, draw(k, f) {
    k.r(INK, 0, 20, k.w, 8);
    k.r("#a8def6", 0, 21, k.w, 7);
    for (const [x, y, w] of [[4, 23, 7], [20, 25, 9], [40, 23, 6], [50, 25, 5]]) k.r("#ffffff", x, y, w, 1);
    if (f) for (const [x, y, w] of [[8, 9, 12], [14, 13, 16], [6, 17, 26]]) k.r("#5a9ed8", x, y, w, 2);
    k.dog(f ? 36 : 3, 20, BLUE_DOG, f ? "slide" : "idle");
    if (!f) k.arrow("right", 20, 8);
  } },
  gust: { w: 62, h: 32, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    if (!f) {
      k.wind([[28, 3, 0], [36, 12, 1], [30, 19, 0]]);
      k.dog(4, 23, BLUE_DOG, "jump");
      return k.arrow("left", 18, 11);
    }
    k.wind([[44, 4, 1], [43, 12, 1], [44, 20, 1]]);
    k.put(crateArt(2, 2.25, k.theme), 25, y);
    k.dog(11, y);
    k.yes(13, 4);
  } },
  heavy: { w: 58, h: 42, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    k.wind([[30, 6, 0], [36, 16, 1], [31, 25, 0]]);
    if (!f) {
      k.dog(2, 32, BLUE_DOG, "jump");
      return k.arrow("left", 17, 22);
    }
    k.dog(15, y);
    k.dog(15, y - 11, YELLOW_DOG);
    k.dog(15, y - 22, RED_DOG);
    k.yes(2, 5);
  } },
  crumble: { w: 58, h: 21, n: 3, draw(k, f) {
    const block = (x, y, s) => k.at(crumbArt(1.75, 0.75, k.theme, s), x, y);
    if (f === 0) block(4, 12, 0);
    if (f === 1) block(4, 15, 2);
    block(22, f === 2 ? 15 : 12, f ? 2 : 0);
    block(40, 12, 0);
    k.dog([4, 22, 40][f], 12);
    if (f < 2) k.arrow("right", f ? 39 : 21, 1);
    if (f) for (const x of f === 1 ? [8, 14] : [26, 32]) k.r("#7d6a58", x, 9, 1, 4);
  } },
  updraft: { w: 38, h: 44, n: 2, draw(k, f) {
    k.at(ventArt(4.25, f), 2, 36);
    k.rise([[4, 8], [29, 8]], f);
    k.dog(12, f ? 14 : 34, BLUE_DOG, "jump");
    k.arrow("up", 14, f ? 18 : 8);
  } },
  sink: { w: 54, h: 48, n: 2, draw(k, f) {
    k.at(ventArt(6.25, f), 2, 40);
    k.rise([[2, 9], [25, 9], [47, 9]], f);
    k.dog(9, f ? 14 : 18, BLUE_DOG, "jump");
    k.arrow("up", 11, f ? 19 : 23);
    k.dog(33, f ? 40 : 37, YELLOW_DOG);
    k.dog(33, f ? 29 : 26, RED_DOG);
    k.arrow("down", 35, f ? 5 : 2);
  } },
  ball: { w: 60, h: 34, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    k.put(snowArt(f), f ? 6 : 2, y);
    k.dog(f ? 43 : 39, y, BLUE_DOG, f ? "run" : "look");
    k.arrow("right", 43, 5);
  } },
  roll: { w: 60, h: 36, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    k.at(rollerArt(f), f ? 5 : 1, 2);
    k.dog(f ? 43 : 39, y, BLUE_DOG, f ? "run" : "look");
    k.arrow("right", 43, 6);
  } },
  stomp: { w: 58, h: 40, n: 3, draw(k, f) {
    const y = k.h - 4;
    const top = f === 1 ? 6 : 24;
    k.ground();
    for (let i = 0; i < top; i += 8) k.g.drawImage(shaftArt(), 0, 0, 10, Math.min(8, top - i), 24, i, 10, Math.min(8, top - i));
    k.at(stompArt(2.5, 1.5), 19, top);
    k.dog(f === 2 ? 43 : 2, y);
    if (f === 1) k.arrow("right", 21, 22, 8);
  } },
  belt: { w: 58, h: 28, n: 3, draw(k, f) {
    for (let i = 0; i < 6; i++) k.at(beltArt(0, i === 0 ? "l" : i === 5 ? "r" : "m", f), 5 + i * 8, 18);
    const x = 5 + f * 12;
    k.dog(x, 18);
    k.arrow("right", x + 14, 5);
  } },
  bomb: { w: 56, h: 40, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    k.dog(4, y);
    k.dog(37, y, YELLOW_DOG);
    k.at(bombArt(f ? "lit" : "hot", 1), f ? 36 : 3, y - 33);
    if (!f) k.arrow("right", 22, 10);
  } },
  wall: { w: 60, h: 40, n: 3, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    if (f < 2) k.put(wallArt(1.75, 4.25, k.theme), 42, y);
    if (f === 0) {
      k.dog(7, y);
      k.at(bombArt("lit", 0), 6, y - 33);
      return k.arrow("right", 26, 20);
    }
    if (f === 1) {
      k.dog(2, y);
      return k.put(bombArt("hot", 1), 26, y);
    }
    k.dog(2, y);
    k.put(rubbleArt(1.75, k.theme), 31, y);
    k.at(burstArt(), 28, 0);
  } },
  spell: { w: 58, h: 42, n: 3, draw(k, f) {
    k.ground();
    ["W", "O", "B"].forEach((ch, i) => k.at(letterArt(ch, i <= f ? 2 : i === f + 1 ? 1 : 0), 4 + i * 17, i === f ? 2 : 4));
    k.dog(6 + f * 17, 31, BLUE_DOG, "jump");
  } },
  moon: { w: 42, h: 46, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.r("#2b2358", 0, 0, k.w, k.h);
    for (const [x, sy] of [[4, 5], [22, 9], [37, 27], [5, 24]]) k.r("#ffffff", x, sy, 1, 1);
    k.ground();
    k.at(inked(15, 15, (g) => {
      disc(g, "#ffd86b", 7.5, 7.5, 6.5);
      disc(g, "#e0a93f", 9, 9, 2);
      rect(g, "#e0a93f", 4, 4, 2, 2);
      rect(g, "#fff6c0", 6, 2, 3, 1);
    }), 25, 2);
    if (!f) {
      k.dog(6, y);
      return k.arrow("up", 8, 17);
    }
    k.dog(6, 14, BLUE_DOG, "jump");
    k.trail([[11, 19], [11, 24], [11, 29], [11, 34]], "#c9b8ff");
  } },
  flip: { w: 58, h: 36, n: 3, draw(k, f) {
    const pad = (kind, x, on) => k.at(on ? flipArt(kind, 2.75, 1, 1) : hollowArt(kind ? "#1f8f94" : "#c44a80", 22, 8), x, 26);
    pad(0, 4, f === 0);
    pad(1, 32, f > 0);
    if (f === 0) {
      k.dog(8, 26);
      k.arrow("up", 24, 5);
    }
    if (f === 1) k.dog(22, 14, BLUE_DOG, "jump");
    if (f === 2) k.dog(37, 26);
  } },
  colors: { w: 58, h: 40, n: 2, draw(k, f) {
    const own = f ? BLUE_DOG : ORANGE_DOG;
    const other = f ? ORANGE_DOG : BLUE_DOG;
    k.at(teamArt(f, 3.25, 1.25, 1), 2, 22);
    k.at(hollowArt(f ? "#4a55c4" : "#c4742a", 26, 10), 30, 22);
    k.dog(9, 22, own);
    k.yes(9, 1);
    k.dog(37, 35, other, "jump");
    k.arrow("down", 39, 8);
  } },
  portal: { w: 74, h: 36, n: 2, draw(k, f) {
    const y = k.h - 4;
    k.ground();
    k.put(portalArt(1.5, 2.5, 0, f), 15, y + 1);
    k.put(portalArt(1.5, 2.5, 1, f), 41, y + 1);
    k.r(INK, 34, 0, 6, y);
    k.r(THEMES[k.theme].stone[0], 35, 0, 4, y);
    k.r(THEMES[k.theme].stone[1], 37, 0, 2, y);
    k.dog(f ? 59 : 1, y);
    k.arrow("right", f ? 61 : 2, 7);
  } },
};

function board(w, h, theme) {
  const c = canvas(w + 4, h + 10);
  const g = c.getContext("2d");
  const wood = THEMES[theme].sign;
  const mid = (w + 4) >> 1;
  rect(g, INK, mid - 3, h + 3, 6, 7);
  rect(g, wood[1], mid - 2, h + 3, 4, 7);
  rect(g, wood[0], mid - 2, h + 3, 1, 7);
  outlineBox(g, 0, 0, w + 4, h + 4, wood[0], INK);
  rect(g, wood[2], 1, 1, w + 2, 1);
  rect(g, wood[1], 1, h + 2, w + 2, 1);
  return c;
}

function sceneSign(kind, theme, frame) {
  const S = SCENES[kind];
  const c = board(S.w, S.h, theme);
  const g = c.getContext("2d");
  const pic = canvas(S.w, S.h);
  const p = pic.getContext("2d");
  rect(p, CREAM, 0, 0, S.w, S.h);
  S.draw(brush(p, S.w, S.h, theme), frame);
  g.drawImage(pic, 2, 2);
  if (lookOf(theme) === 3) {
    rect(g, "#ffffff", 1, 0, S.w + 2, 1);
    for (let x = 3, i = 0; x < S.w; x += 7, i++) rect(g, "#ffffff", x, 1, 3, 1 + (i % 2));
  }
  return c;
}

const ICON_COLORS = { "#": INK, w: "#ffffff", b: "#7eb6ff", y: "#ffe07a", r: "#ff6b6b", c: "#d39a5a", u: "#3fb5d9", k: "#ffc96b" };

const CAUSE_ICONS = {
  water: ["...#...", "..#u#..", ".#uuu#.", "#uuuuu#", "#uwuuu#", ".#uuu#.", "..###.."],
  spikes: [".......", "#..#..#", "#..#..#", "w#.w#.w", "w#.w#.w", "wwwwwww", "#######"],
  fall: ["..###..", "..#w#..", "..#w#..", "#.#w#.#", ".#www#.", "..#w#..", "...#..."],
  ghost: [".#####.", "#wwwww#", "#w#w#w#", "#wwwww#", "#ww#ww#", "#wwwww#", "#.#.#.#"],
  button: ["..###..", ".#rrr#.", "#rwrrr#", "#rrrrr#", "#######", "#kkkkk#", "#######"],
  hive: ["...#...", ".#yyy#.", "#kkkkk#", "#yyyyy#", "#kkkkk#", ".#yyy#.", "..###.."],
  rotten: [".......", "##.####", "cc#cccc", "#.#.##.", ".......", "..u....", "uuuuuuu"],
  bell: ["...#...", "..#y#..", ".#yyy#.", ".#yyy#.", "#yyyyy#", "#######", "...#..."],
  cat: ["#.....#", "##...##", "#k#k#k#", "#kkkkk#", "#w#k#w#", "#kkkkk#", ".#####."],
  bomb: ["....#yr", "...#.ry", ".###...", "#wkkk#.", "#kkkk#.", "#kkkk#.", ".####.."],
  stomp: ["..#g#..", "#######", "#ggggg#", "#y#y#y#", "#######", ".......", "#bbbbb#"],
  saw: ["#.###.#", ".#www#.", "#wwwww#", "#wwrww#", "#wwwww#", ".#www#.", "#.###.#"],
  ball: [".#####.", "#wwwww#", "#wwuww#", "#wwwww#", "#wuwwu#", "#wwwuu#", ".#####."],
  gate: ["#######", "#w#w#w#", "#w#w#w#", "#w#w#w#", "#w#w#w#", "#w#w#w#", "#.#.#.#"],
};

export const SIGN_KINDS = ["dont", ...Object.keys(SCENES)];
export const signFrames = (kind) => SCENES[kind]?.n ?? 1;

export function signArt(kind, theme, frame = 0) {
  return SCENES[kind] ? sceneSign(kind, theme, frame) : dontSign(theme);
}

function dontSign(theme) {
  const c = board(42, 23, theme);
  const g = c.getContext("2d");
  rect(g, CREAM, 2, 2, 42, 23);
  drawText(g, "DON'T", 23 - textWidth("DON'T") / 2, 5, "#d2333f");
  drawText(g, "PRESS", 23 - textWidth("PRESS") / 2, 15, "#d2333f");
  return c;
}

export function causeArt(kind) {
  const icon = CAUSE_ICONS[kind] || CAUSE_ICONS.fall;
  const pal = { ...ICON_COLORS, g: "#98a2b6", k: kind === "bomb" ? "#3a3e5c" : ICON_COLORS.k };
  const c = canvas(13, 15);
  const g = c.getContext("2d");
  outlineBox(g, 0, 0, 13, 12, "#ffffff", INK);
  rect(g, INK, 5, 12, 3, 1);
  rect(g, INK, 6, 13, 1, 1);
  rect(g, "#ffffff", 6, 11, 1, 2);
  for (let y = 0; y < icon.length; y++) {
    for (let x = 0; x < icon[y].length; x++) {
      const col = pal[icon[y][x]];
      if (col) rect(g, col, 3 + x, 2 + y, 1, 1);
    }
  }
  return c;
}
