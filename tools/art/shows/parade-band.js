import { rect, disc, wedge, line, inked } from "../core.js";

const EDGE = "#3d2632";
const EYE = "#2b1c28";
const BRASS = ["#d9a441", "#a4702c", "#f6d27a"];
const BLACKWOOD = ["#3c3242", "#8f8796"];
const W = 28;
const H = 32;

function eyes(g, xs, y, f) {
  for (const x of xs) {
    if (f) {
      rect(g, EYE, x, y + 1, 3, 1);
      rect(g, EYE, x + 1, y, 1, 1);
    } else {
      rect(g, "#fdf3e4", x, y, 3, 3);
      rect(g, EYE, x + 1, y, 2, 3);
      rect(g, "#fdf3e4", x + 1, y, 1, 1);
    }
  }
}

function trunk(g, tones, w = 16) {
  const x = 14 - w / 2;
  rect(g, tones[0], x, 17, w, 15);
  rect(g, tones[0], x + 1, 16, w - 2, 1);
  rect(g, tones[1], x + w - 3, 17, 3, 15);
  rect(g, tones[2], x + 1, 17, 2, 6);
}

function head(g, tones, x, y, rx, ry) {
  disc(g, tones[1], x, y, rx, ry);
  disc(g, tones[0], x - 0.6, y - 0.4, rx - 0.8, ry - 0.6);
  disc(g, tones[2], x - 2, y - ry * 0.55, rx * 0.4, 1);
}

const cast = {
  mouse(g, f) {
    const t = ["#a08c86", "#7f6a6a", "#bfaca2"];
    trunk(g, ["#5f86a0", "#476a84", "#7ea6bc"], 14);
    for (const x of [6, 21]) {
      disc(g, t[1], x, 6, 5, 5);
      disc(g, "#d99a94", x, 6.4, 3, 3);
    }
    head(g, t, 13.5, 10.5, 7, 6);
    eyes(g, [9, 15], 8, f);
    rect(g, "#d9716a", 12, 12, 4, 2);
    rect(g, "#cfd2d6", 7, 17, 14, 13);
    for (let y = 18; y < 29; y += 3) rect(g, "#8d93a0", 8, y, 12, 1);
    rect(g, "#a8703e", 6, 16, 2, 15);
    rect(g, "#a8703e", 20, 16, 2, 15);
    rect(g, t[0], f ? 5 : 9, f ? 19 : 23, 5, 4);
    rect(g, t[0], f ? 17 : 18, f ? 24 : 19, 5, 4);
  },
  pig(g, f) {
    const t = ["#e0a09a", "#bd7a7c", "#f2c0b4"];
    trunk(g, ["#6f8a5c", "#546c4c", "#8da876"], 18);
    wedge(g, t[1], 5, 3, 1, 6, 5);
    wedge(g, t[1], 16, 3, 1, 6, 5);
    head(g, t, 10.5, 10.5, 8 + f, 6.6);
    eyes(g, [5, 12], 7, f);
    rect(g, t[1], 6, 11, 9, 5);
    rect(g, "#8f4e58", 8, 13, 2, 2);
    rect(g, "#8f4e58", 12, 13, 2, 2);
    if (f) {
      disc(g, "#ec8f8a", 3, 12, 2.6, 2.6);
      disc(g, "#ec8f8a", 18, 12, 2.6, 2.6);
    }
    disc(g, BRASS[1], 21, 7, 6.5, 6 + f);
    disc(g, BRASS[0], 20.5, 6.5, 5.5, 5 + f);
    disc(g, "#5e3a24", 20.5, 6.5, 3.6, 3.2 + f);
    rect(g, BRASS[0], 19, 13, 5, 17);
    rect(g, BRASS[2], 19, 13, 1, 17);
    rect(g, BRASS[1], 23, 13, 1, 17);
    disc(g, BRASS[1], 13, 25, 7, 6);
    disc(g, BRASS[0], 13, 24.5, 6, 5);
    disc(g, "#546c4c", 13, 25, 3, 2.4);
    rect(g, t[0], 9, 19, 4, 4);
  },
  duck(g, f) {
    const t = ["#4f8a62", "#376a4e", "#74ab7c"];
    trunk(g, ["#a37250", "#7f553e", "#bf8f68"], 14);
    rect(g, "#f0e2c8", 8, 15, 11, 2);
    head(g, t, 12.5, 8.5, 6.5, 6.6);
    eyes(g, [8, 14], 5, f);
    rect(g, "#e59a3c", 10, 9, 12, 3 + f);
    rect(g, "#bd7328", 10, 11 + f, 12, 1);
    rect(g, "#b84a4a", 19, 8, 8, 5);
    rect(g, "#d9716a", 19, 8, 8, 1);
    rect(g, "#5e2c38", 26, 9, 1, 3);
    disc(g, "#e8c86a", 22, 7.5, 2, 1.6);
    rect(g, "#a37250", 15, 14, 7, 4);
  },
  goat(g, f) {
    const t = ["#c9b8a0", "#9e8c7a", "#e4d6bc"];
    trunk(g, ["#8a5a68", "#6a4354", "#a67684"]);
    for (const [x, d] of [[8, -1], [17, 1]]) for (let i = 0; i < 6; i++) rect(g, i % 2 ? "#8a7260" : "#a58c74", x + d * (i >> 1), 5 - i, 3, 1);
    rect(g, t[1], 3, 8, 5, 3);
    rect(g, t[1], 20, 8, 5, 3);
    head(g, t, 13.5, 9.5, 6, 6.5);
    eyes(g, [9, 15], 7, f);
    rect(g, t[2], 10, 12, 7, 4);
    rect(g, "#7a5c58", 12, 12, 3, 1);
    wedge(g, "#efe4cc", 13.5, 16, 5, 1, 5);
    disc(g, "#a8703e", 11, 25, 7, 6.4);
    disc(g, "#efe0c0", 11, 25, 5.6, 5);
    line(g, "#7a4632", 16, 21, 25, 14, 3);
    line(g, "#efe0c0", 11, 25, 25, 15, 1);
    rect(g, "#7a4632", 24, 12, 4, 4);
    rect(g, t[0], f ? 9 : 11, f ? 23 : 26, 4, 3);
    rect(g, t[0], 19, 16, 3, 4);
  },
  cat(g, f) {
    const t = ["#d08a4c", "#a8653a", "#e8b070"];
    trunk(g, ["#4c5a86", "#38446a", "#6c7ca6"], 14);
    wedge(g, t[0], 8, 1, 1, 7, 6);
    wedge(g, t[0], 19, 1, 1, 7, 6);
    head(g, t, 13.5, 9.5, 7.5, 6);
    for (const x of [11, 13, 15]) rect(g, t[1], x, 4, 1, 3);
    eyes(g, [9, 15], 7, f);
    rect(g, "#f4dcb8", 11, 11, 6, 3);
    rect(g, "#b05a5a", 13, 11, 2, 1);
    disc(g, "#7c3c2c", 20, 18, 5, 4);
    disc(g, "#a8552f", 19.5, 17.5, 4, 3);
    disc(g, "#a8552f", 14.5, 19, 3.4, 2.8);
    rect(g, "#3c2430", 10, 18, 12, 1);
    line(g, "#efe0c0", f ? 13 : 19, 25, f ? 22 : 28, f ? 11 : 13, 1);
    rect(g, t[0], f ? 12 : 17, 23, 4, 4);
  },
  sheep(g, f) {
    const t = ["#e6dac6", "#bba996", "#fbf3e2"];
    trunk(g, t, 18);
    for (const [x, y] of [[6, 20], [21, 20], [6, 27], [21, 27]]) disc(g, t[0], x, y, 3.4, 3.4);
    for (const [x, y, r] of [[8, 5, 4], [14, 3.6, 4], [20, 5, 4], [6, 9, 3], [22, 9, 3]]) disc(g, t[0], x, y, r, r);
    disc(g, t[2], 13, 2.5, 3, 1.4);
    disc(g, "#5c4650", 14, 10.5, 5.4, 6);
    rect(g, "#4a3640", 5, 9, 4, 3);
    rect(g, "#4a3640", 19, 9, 4, 3);
    eyes(g, [10, 15], 8, f);
    line(g, BLACKWOOD[0], 14, 15, f ? 20 : 18, 27, 3);
    line(g, BLACKWOOD[1], 14, 15, f ? 20 : 18, 27, 1);
    rect(g, BRASS[0], f ? 19 : 17, 27, 6, 3);
    rect(g, "#5c4650", f ? 14 : 13, 19, 4, 3);
    rect(g, "#5c4650", f ? 18 : 16, 23, 4, 3);
  },
  donkey(g, f) {
    const t = ["#8c8896", "#6a6678", "#aeaab4"];
    trunk(g, ["#9c5a42", "#774034", "#bc7a5c"]);
    for (const [x, d] of [[8, -1], [17, 1]]) {
      line(g, t[0], x, 7, x + d * (f ? 3 : 1), 0, 4);
      line(g, "#c9a09a", x + 1, 6, x + 1 + d * (f ? 3 : 1), 1, 1);
    }
    rect(g, "#43394a", 12, 1, 4, 5);
    head(g, t, 14, 9, 6.4, 5.4);
    eyes(g, [10, 15], 6, f);
    disc(g, "#d8cec6", 14, 13.6, 5.4, 3.6);
    rect(g, "#6a6678", 11, 12, 2, 1);
    rect(g, "#6a6678", 16, 12, 2, 1);
    line(g, BLACKWOOD[0], 14, 16, f ? 19 : 17, 29, 2);
    rect(g, BLACKWOOD[1], 15, 20, 1, 1);
    rect(g, BLACKWOOD[1], 16, 24, 1, 1);
    rect(g, t[0], f ? 13 : 12, 19, 4, 3);
    rect(g, t[0], f ? 17 : 15, 24, 4, 3);
  },
  cow(g, f) {
    const t = ["#ecdcc8", "#c0a898", "#fff6e6"];
    const spot = "#7c4a3c";
    trunk(g, t, 18);
    disc(g, spot, 8, 24, 4, 4);
    for (const x of [6, 19]) rect(g, "#d8c6a0", x, 1, 3, 4);
    rect(g, spot, 1, 6, 6, 4);
    rect(g, spot, 21, 6, 6, 4);
    head(g, t, 14, 8.5, 6.6, 6);
    disc(g, spot, 17.5, 6.5, 3.6, 4);
    eyes(g, [9, 16], 5, f);
    disc(g, "#dba59a", 14, 12.6, 6.4, 3.6);
    rect(g, "#a86a6a", 10, 12, 2, 2);
    rect(g, "#a86a6a", 16, 12, 2, 2);
    rect(g, BRASS[0], 6, 17, 18, 2);
    rect(g, BRASS[1], 6, 21, f ? 21 : 14, 2);
    rect(g, BRASS[1], f ? 26 : 19, 17, 2, 6);
    disc(g, BRASS[0], 5, 19, 4.4, 4.4);
    disc(g, "#5e3a24", 4.6, 19, 2.4, 2.8);
    rect(g, t[1], f ? 21 : 16, 19, 4, 4);
  },
  rooster(g, f) {
    const t = ["#b8643c", "#8c4632", "#d8895a"];
    trunk(g, ["#3f5f6c", "#2f4756", "#5e8290"], 16);
    for (const [x, h] of [[8, 4], [11, 6], [14, 6], [17, 4]]) rect(g, "#c8443c", x, 6 - h + f, 3, h);
    head(g, t, 13, 9.5, 6.2, 6);
    eyes(g, [8, 14], 7, f);
    wedge(g, "#e8b04a", 13, 10, 7, 2, 4);
    rect(g, "#c8443c", 11, 14, 4, 4);
    rect(g, "#c8443c", 5, 21, 18, 9);
    rect(g, "#8f2f34", 19, 21, 4, 9);
    rect(g, "#f2e6cc", 5, 20, 18, 3);
    rect(g, BRASS[0], 5, 29, 18, 2);
    for (let x = 7; x < 22; x += 5) rect(g, BRASS[0], x, 23, 1, 6);
    line(g, "#e4c08a", 5, f ? 12 : 17, 12, 19, 1);
    line(g, "#e4c08a", 23, f ? 17 : 12, 16, 19, 1);
    rect(g, t[0], 3, f ? 11 : 16, 4, 4);
    rect(g, t[0], 22, f ? 16 : 11, 4, 4);
  },
  horse(g, f) {
    const t = ["#8c5a40", "#6a4032", "#ac7a58"];
    trunk(g, ["#c9b48c", "#9c8866", "#e2d2ac"], 16);
    wedge(g, t[0], 9, 0, 1, 4, 5);
    wedge(g, t[0], 18, 0, 1, 4, 5);
    head(g, t, 13.5, 9, 5.6, 7);
    rect(g, "#3c2834", 11, 1, 5, 6);
    eyes(g, [8, 16], 6, f);
    rect(g, "#f2e6cc", 13, 6, 2, 6);
    disc(g, t[2], 13.5, 13.4, 5, 3.4);
    rect(g, "#4a2c30", 11, 13, 1, 1);
    rect(g, "#4a2c30", 15, 13, 1, 1);
    disc(g, BRASS[1], 17, 23, 7, 7);
    disc(g, BRASS[0], 16.6, 22.6, 6, 6);
    disc(g, "#9c8866", 16.6, 23, 3.4, 3.4);
    disc(g, BRASS[1], 7, 26, 5 + f, 4.6 + f);
    disc(g, "#5e3a24", 6.6, 26, 3 + f, 3 + f);
    rect(g, BRASS[2], 13, 17, 5, 1);
    rect(g, t[0], 19, 19, 4, 4);
  },
  rabbit(g, f) {
    const t = ["#c8a27c", "#a07c60", "#e2c49c"];
    trunk(g, ["#b0584e", "#8a4040", "#cc7a68"], 14);
    line(g, t[0], 9, 7, f ? 5 : 8, 0, 4);
    line(g, t[0], 15, 7, f ? 18 : 16, 0, 4);
    line(g, "#dba59a", 10, 6, f ? 7 : 9, 1, 1);
    line(g, "#dba59a", 17, 6, f ? 20 : 18, 1, 1);
    head(g, t, 13.5, 11, 6.6, 5.6);
    eyes(g, [9, 15], 8, f);
    rect(g, "#c8706a", 13, 12, 2, 1);
    rect(g, "#fffaf0", 12, 14, 4, 2);
    for (let i = 0; i < 6; i++) rect(g, i % 2 ? "#aeb4c0" : "#dfe4ea", 3 + i * 4, 22 + (i >> 1), 3, 8 - i);
    rect(g, "#8a5638", 2, 25, 25, 2);
    line(g, "#efe0c0", 6, f ? 15 : 19, 9, 20, 1);
    line(g, "#efe0c0", 21, f ? 19 : 15, 18, 20, 1);
    disc(g, "#c8443c", 9.5, 21, 1.6, 1.6);
    disc(g, "#c8443c", 18, f ? 21 : 17, 1.6, 1.6);
    rect(g, t[0], 5, f ? 15 : 18, 3, 3);
    rect(g, t[0], 20, f ? 18 : 14, 3, 3);
  },
  chick(g, f) {
    const t = ["#e8b84a", "#c08c30", "#fadc84"];
    rect(g, t[0], 9, 22, 11, 10);
    rect(g, t[1], 17, 22, 3, 10);
    rect(g, t[1], 13, 6 + f, 1, 4);
    rect(g, t[1], 15, 7 + f, 1, 3);
    head(g, t, 14, 15, 7, 6.6);
    eyes(g, [9, 16], 12, f);
    rect(g, "#d9782c", 12, 15, 5, 3);
    rect(g, "#d2d8e0", 14, 17, 13, 2);
    rect(g, "#8d93a0", 14, 19, 13, 1);
    rect(g, t[1], 18, 19 - f, 4, 3);
    rect(g, t[1], 23, 18 + f, 3, 3);
  },
};

export const BAND = Object.keys(cast);

export function player(who, f) {
  const c = inked(W, H, (g) => cast[who](g, f), EDGE);
  const g = c.getContext("2d");
  g.globalCompositeOperation = "source-atop";
  g.globalAlpha = 0.24;
  rect(g, "#b07c54", 0, 0, W, H);
  return c;
}

export const hatArt = () => inked(16, 14, (g) => {
  rect(g, "#f2e6cc", 7, 1, 2, 4);
  rect(g, "#fffaf0", 6, 2, 1, 3);
  rect(g, "#b83a30", 3, 5, 10, 6);
  rect(g, "#8c2a2e", 11, 5, 2, 6);
  rect(g, BRASS[0], 3, 9, 10, 2);
  rect(g, EYE, 2, 11, 12, 2);
}, EDGE);

export const potArt = () => inked(20, 16, (g) => {
  rect(g, "#7d8494", 3, 2, 14, 12);
  rect(g, "#5a6072", 14, 2, 3, 12);
  rect(g, "#a9b0bd", 4, 3, 2, 9);
  rect(g, "#5a6072", 2, 13, 16, 2);
  rect(g, "#5a6072", 0, 6, 3, 2);
  rect(g, "#5a6072", 17, 6, 3, 2);
}, EDGE);

export function gossip(who, f) {
  const sheep = who === "sheep";
  const t = sheep ? ["#5c4650", "#43323e", "#7a606a"] : ["#8c8896", "#6a6678", "#aeaab4"];
  const scarf = sheep ? ["#c8564a", "#98383c", "#e88a70"] : ["#5a8a8c", "#3e686e", "#84b2ac"];
  return inked(34, 40, (g) => {
    if (!sheep) for (const [x, d] of [[8, -2], [21, 2]]) {
      line(g, t[0], x, 9, x + d + (f === 2 ? d : 0), 0, 5);
      line(g, "#c9a09a", x + 2, 8, x + 2 + d + (f === 2 ? d : 0), 1, 1);
    }
    rect(g, scarf[0], 5, 24, 24, 16);
    rect(g, scarf[1], 25, 24, 4, 16);
    disc(g, scarf[1], 17, 14, 12, 12.5);
    disc(g, scarf[0], 16, 13.5, 11, 11.5);
    rect(g, scarf[2], 9, 5, 8, 2);
    for (const [x, y] of [[8, 9], [13, 4], [20, 4], [25, 10], [9, 30], [16, 34], [22, 29]]) rect(g, scarf[2], x, y, 2, 2);
    disc(g, t[1], 17.4, 16, 8.4, 8.6);
    disc(g, t[0], 17, 15.6, 7.6, 8);
    if (sheep) for (const x of [12, 16, 20]) disc(g, "#e6dac6", x + 1, 8.6, 3, 2.4);
    else rect(g, "#43394a", 14, 6, 6, 4);
    if (f === 2) for (const x of [10, 19]) {
      line(g, "#fdf3e4", x, 15, x + 2, 13, 2);
      line(g, "#fdf3e4", x + 2, 13, x + 4, 15, 2);
    } else for (const x of [10, 19]) {
      rect(g, "#fdf3e4", x, 12, 6, 5);
      rect(g, EYE, x + (f ? 3 : 0), 13, 3, 4);
      rect(g, t[1], x, 12, 6, 2 - f);
    }
    if (!sheep) disc(g, "#d8cec6", 17, 21, 7.6, 4);
    if (f) {
      disc(g, EYE, 17, 21, 3.6, f === 2 ? 3.4 : 2);
      rect(g, "#c8706a", 15, 22, 4, 1);
    } else rect(g, EYE, 14, 21, 7, 1);
    rect(g, scarf[1], 13, 27, 8, 4);
    rect(g, scarf[2], 14, 27, 6, 1);
    if (f < 2) {
      disc(g, t[0], 26, 22, 3.6, 4);
      rect(g, t[1], 25, 25, 5, 15);
    }
  }, EDGE);
}
