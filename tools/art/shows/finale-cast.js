import circus from "./circus.js";
import clock from "./clock.js";
import parade from "./parade.js";
import shanty from "./shanty.js";
import temple from "./temple.js";
import { INK, disc, inked, plain, rect, wedge } from "../core.js";

const run = (key, n, step = 1) => Array.from({ length: n }, (_, f) => `${key}:${f * step}`);

const GUESTS = [
  [parade, [...run("parade/goose", 2), ...run("parade/hen", 2), ...run("parade/snail", 2), ...run("parade/lamb", 2), ...run("parade/bull/run", 4), "parade/bull/head:0", "parade/bull/head:2"]],
  [shanty, [...run("shanty/wavearm", 3), ...run("shanty/walrus", 2)]],
  [temple, [...run("temple/ball", 8, 2), "temple/happy", ...run("temple/toucan", 4), ...run("temple/frog", 2)]],
  [circus, [...run("circus/clown-run", 2), "circus/clown-ding:0", ...run("circus/clown-shy", 3), ...run("circus/horse", 3), "circus/elephant:0", "circus/banana", ...run("circus/seal", 2), ...run("circus/ballerina", 3)]],
  [clock, [...run("clock/s16", 6), ...run("clock/cuckoo", 2)]],
];

function bow() {
  return inked(30, 20, (g) => {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 12; i++) rect(g, i > 8 ? "#a82a44" : "#e8506a", s < 0 ? 14 - i : 15 + i, 8 - (i >> 1), 1, 5 + i);
      wedge(g, "#c83450", 15 + s * 5, 12, 3, 6, 7);
    }
    disc(g, "#ff9a94", 15, 9, 4, 4);
  });
}

function kitten(f) {
  const [a, b, c] = ["#f0a050", "#c87434", "#ffd8a0"];
  return inked(34, 30, (g) => {
    const down = f === 3 ? 5 : 0;
    disc(g, b, 29, 23, 3, 4);
    rect(g, b, 29, f === 2 ? 10 : 14, 3, 10);
    disc(g, a, 21, 23, 8, 6.5);
    disc(g, c, 18, 25, 4, 4);
    for (const x of [12, 22]) wedge(g, a, x, 1 + down, 1, 6, 6), wedge(g, "#ff9a94", x, 3 + down, 1, 3, 4);
    disc(g, a, 17, 11 + down, 10, 7.5);
    rect(g, b, 16, 4 + down, 2, 4);
    disc(g, c, 15, 15 + down, 5, 3);
    const wide = f === 2;
    for (const x of [12, 20]) {
      if (f === 0) rect(g, INK, x - 1, 10, 4, 1);
      else if (f === 3) rect(g, INK, x - 1, 11 + down, 4, 1), rect(g, INK, x, 10 + down, 2, 1);
      else {
        disc(g, "#ffffff", x + 0.5, 10, wide ? 3.6 : 2.8, wide ? 4 : 3);
        rect(g, INK, x - (f === 1 ? 2 : 0), 9, 2, 3);
      }
    }
    rect(g, "#e0606a", 14, 13 + down, 2, 1);
    if (f === 0) {
      rect(g, "#4fc0b0", 2, 14, 13, 4);
      rect(g, "#a6ecdc", 2, 14, 13, 1);
      disc(g, "#ffc53d", 7, 13, 2.4, 2.4);
    } else {
      rect(g, "#4fc0b0", 4, 24, 13, 4);
      rect(g, "#a6ecdc", 4, 24, 13, 1);
      disc(g, "#ffc53d", 9, 23, 2.4, 2.4);
      if (wide) disc(g, INK, 15, 16, 2, 2);
    }
    disc(g, c, 14, f === 0 ? 19 : 25, 3, 2.4);
  });
}

function crest() {
  return plain(48, 30, (g) => {
    for (let x = 0; x < 48; x++) {
      const y = Math.round(6 - Math.abs(Math.sin((x / 48) * Math.PI * 2)) * 5);
      rect(g, "#fff0d2", x, y, 1, 2);
      rect(g, "#c84870", x, y + 2, 1, 28);
      rect(g, "#a83260", x, y + 9, 1, 28);
    }
  });
}

export function cast({ L, add, frames }) {
  for (const [show, keys] of GUESTS) {
    if (!show || !show.sprites) continue;
    const take = (key, draw) => keys.includes(key) && add(key, draw);
    show.sprites({ L, add: take, frames: (key, n, draw) => Array.from({ length: n }, (_, f) => take(`${key}:${f}`, () => draw(f))) });
  }
  add("finale/bow", bow);
  add("finale/crest", crest);
  frames("finale/kitten", 4, kitten);
  add("finale/limelight", () => plain(88, 88, (g) => disc(g, "#ffffff", 44, 44, 43)));
}
