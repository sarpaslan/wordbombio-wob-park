import { ECHO, BIG, GRUMPY, MOTH, SHY, ledge, level, plateWidth } from "./kit.js";

const per = (n, counts) => counts[n - 1];

function dontBlink(n) {
  const crew = per(n, [1, 1, 2, 2, 3, 4, 4, 5]);
  const k = per(n, [1, 1, 2, 2, 3, 3, 3, 3]);
  const a = level("Don't Blink", 130, 38);
  const G = 32;
  const U = G - 4.25;
  const top = U - ledge(k);
  a.ground(0, 48, G).ground(48, 53, G + 2.25).spikes(48, G + 2.25, 5).ground(53, 78, G);
  a.ground(78, 107, U).ground(107, 110.5, U + 2).spikes(107, U + 2, 3.5).ground(110.5, 130, U);
  a.crate(30, G, 5, 2.25, crew).crate(61, G, 4, 2.25, crew);
  a.block(97, top, 4, 1);
  if (n === 1) a.step(92, U);
  a.spawn(12, G).key(99, top).door(124, U);
  a.ghost(23, G - 5.8, SHY, { from: 26 });
  a.ghost(n > 1 ? 84 : 115, U - 5.8, SHY, { from: n > 1 ? 68 : 104 });
  if (n > 2) a.ghost(56, G - 5.8, SHY, { from: 60 });
  if (n > 1) a.ghost(115, U - 5.8, SHY, { from: 93 });
  if (n > 5) a.ghost(86, U - 9, SHY, { from: 92 });
  a.sign(4, G, "watch").sign(88, U, n === 1 ? "push" : "tower");
  a.deco("lantern", 8, G).deco("deadtree", 23, G).deco("grave", 41, G).deco("pumpkin", 44.5, G).deco("deadtree", 56, G).deco("grave", 70, G);
  a.deco("deadtree", 84, U).deco("pumpkin", 105, U).deco("deadtree", 115, U).deco("lantern", 121, U);
  return a.L;
}

function lampHop() {
  const a = level("Stay in the Light", 162, 36);
  const G = 28;
  const U = G - 2.25;
  a.ground(0, 41, G).ground(41, 45, G + 3).spikes(41, G + 3, 4).ground(45, 105, G);
  a.ground(105, 124, U).ground(124, 128, U + 3).spikes(124, U + 3, 4).ground(128, 162, U);
  a.lamp(13.5, G, 8).lamp(35, G).lamp(52.5, G).lamp(67, G).lamp(88, G, 7).lamp(114, U, 5).lamp(133.5, U).lamp(154, U);
  a.step(62, G).plate(67.5, G, 1, 0).gate(74, G, 6);
  a.step(83, G).block(90, G - ledge(1), 4, 1);
  a.spawn(10, G).key(92, G - ledge(1)).door(156, U);
  a.ghost(29, G - 6, MOTH, { from: 20 }).ghost(60, G - 7, MOTH, { from: 42 }).ghost(98, G - 7, MOTH, { from: 77 }).ghost(144, U - 6, MOTH, { from: 119 });
  a.sign(18, G, "lamp").sign(79, G, "push");
  a.deco("deadtree", 29, G).deco("pumpkin", 38.5, G).deco("grave", 57.5, G).deco("deadtree", 98, G).deco("grave", 120, U).deco("deadtree", 144, U).deco("pumpkin", 148.5, U);
  return a.set({ dark: 1 }).L;
}

function stayInTheLight(n) {
  if (n === 1) return lampHop();
  const k = per(n, [0, 1, 2, 3, 3, 3, 4, 4]);
  const need = per(n, [0, 1, 1, 2, 3, 4, 4, 5]);
  const few = n < 4;
  const wide = few ? 8 : 9;
  const G = 30;
  const px = few ? 60 : 38;
  const pw = plateWidth(need);
  const gx = px + pw + 4;
  const bx = gx + 13;
  const tx = bx + 16;
  const end = tx + (few ? 52 : 28);
  const top = G - ledge(k);
  const a = level("Stay in the Light", end, 38);
  let x = 0;
  for (const p of few ? [34, 46, tx + 14, tx + 27] : []) {
    a.ground(x, p, G).ground(p, p + 3.5, G + 3).spikes(p, G + 3, 3.5);
    x = p + 3.5;
  }
  a.ground(x, end, G);
  a.lamp(13.5, G, wide).lantern(21.5, G);
  a.plate(px, G, need, 0).lamp(px + pw / 2, G, few ? 6 : wide).gate(gx, G, 6);
  a.plate(bx, G, 1, 0, 1).lamp(bx + 1.5, G, few ? 6 : wide);
  a.lamp(tx - (few ? 6.5 : 5.5), G, wide).block(tx, top, 4, 1).lamp(end - 6, G, wide);
  a.spawn(10, G).key(tx + 2, top).door(end - 5, G);
  a.ghost(29, G - 6, MOTH, { from: 24 }).ghost(bx + 6, G - 7, MOTH, { from: 32 });
  if (n > 3) a.ghost(gx + 6.5, G - 7, MOTH, { from: 32 });
  if (n > 5) a.ghost(tx + 8, G - 7, MOTH, { from: gx });
  if (n > 7) a.ghost(tx + 15, G - 7, MOTH, { from: gx });
  a.sign(17.5, G, "light").sign(px - 2.5, G, "plate").sign(tx - 3.5, G, "tower");
  a.deco("deadtree", 29, G).deco("grave", gx + 6.5, G).deco("deadtree", bx + 6, G).deco("grave", tx + 8, G);
  if (few) a.deco("pumpkin", 41.5, G).deco("deadtree", tx + 22.5, G).deco("pumpkin", tx + 38, G);
  else a.deco("pumpkin", tx + 13, G);
  return a.L;
}

function bothWays(n) {
  const fw = per(n, [4.5, 4.5, 6, 8.25, 9, 10.5, 12, 13.5]);
  const G = 44;
  const U = G - 17;
  const r = 48 + Math.max(0, fw - 8.25);
  const ride = r - 24.5 - fw;
  const dock = r + (n > 6 ? 14 : 12);
  const x0 = dock + fw;
  const T = U - 4.5;
  const c = x0 + (n > 6 ? 11 : 7);
  const end = c + 52;
  const a = level("Both Ways", end, 52);
  a.ground(0, 24, G).water(24, r, G + 3).ground(r, dock, G).water(dock, end, G + 3);
  const shore = [[ride, 0], [0, 0], [0, 0], [0, 0], [ride / 2, -2], [ride, 0], [ride, 0]];
  const shaft = [[0, 0], [0, 0], [0, -17], [0, -17], [0, 0]];
  if (n > 5) {
    shore.splice(1, 0, [0, 0]);
    shore.push([ride, 0]);
    shaft.splice(3, 0, [0, -17]);
  }
  a.lift(24.25, G, fw, shore, shore.length * 2.5).lift(dock, G, fw, shaft, shaft.length * 3.6);
  a.block(x0, U, end - x0, 2);
  a.block(c + 4, U - 2.25, 3, 0.5).block(c + 8, T, 19, 1);
  a.spawn(10, G).key(c + 25.5, U).door(c + 42, U);
  a.ghost(r - 12, G - 6.5, GRUMPY, { reach: 14 });
  a.ghost(x0 + 5, G - 7, GRUMPY, { reach: 13 });
  a.ghost(dock - 7, G - 18.5, GRUMPY, { reach: 10 });
  a.ghost(c + 23, U - 1.2, GRUMPY, { reach: 13 });
  if (n > 1) a.ghost(dock - 4, U - 6.5, SHY, { from: x0 + 5 });
  if (n > 2) a.ghost(c + 47, U - 5.8, SHY, { from: c + 27 });
  a.sign(19, G, "both").sign(c + 35, U, "door");
  a.deco("deadtree", 3, G).deco("lantern", 7, G).deco("pumpkin", r + 3, G).deco("grave", r + 7, G).deco("lantern", x0 + 1.5, U).deco("lantern", c + 39, U).deco("deadtree", c + 47, U);
  return a.L;
}

function echoAlley(n) {
  const need = per(n, [1, 1, 1, 2, 3, 3, 3, 4]);
  const k = per(n, [1, 1, 1, 1, 2, 2, 2, 3]);
  const many = per(n, [1, 1, 2, 2, 2, 3, 4, 4]);
  const pit = n === 1 ? 4 : 3;
  const G = 30;
  const px = 50;
  const pw = plateWidth(need);
  const gx = px + pw + 2;
  const bx = gx + (n > 4 ? 17 : 11.5);
  const tx = gx + 45;
  const top = n === 1 ? G - 3.75 : G - ledge(k);
  const a = level("Echo Alley", tx + 13, 38);
  a.ground(0, 34, G).ground(34, 34 + pit, G + 3).spikes(34, G + 3, pit).ground(34 + pit, gx + 4.5, G);
  a.ground(gx + 4.5, gx + 4.5 + pit, G + 3).spikes(gx + 4.5, G + 3, pit).ground(gx + 4.5 + pit, tx + 13, G);
  a.block(gx + 16, G - 3.75, 16, 0.5);
  a.plate(px, G, need, 0).gate(gx - 1, G, 6).plate(bx, n > 4 ? G - 3.75 : G, 1, 0, 1);
  a.block(tx, top, 5, n === 1 ? 0.5 : 1);
  if (n === 1) a.step(43, G).step(tx - 5, G);
  a.block(gx + 34.25, G - 1.75, 2.25, 1.75);
  a.spawn(17, G).key(tx + 2.5, top).door(n > 4 ? 26.5 : 9, G);
  for (let i = 0; i < many; i++) a.ghost(1 + i * 0.4, G - 6 - i * 1.3, ECHO, { lag: n === 1 ? 5 : 4.5, hunt: 1 });
  a.sign(n > 4 ? 31.5 : 27, G, "echo").sign(tx - 6.8, G, n === 1 ? "push" : "tower");
  a.deco("lantern", 1, G).deco("lantern", 12.5, G).deco("grave", 5.5, G).deco("deadtree", gx + 2, G).deco("pumpkin", gx + 24, G - 3.75).deco("lantern", tx + 10.5, G);
  return a.L;
}

function bigOne(n) {
  const crew = per(n, [1, 1, 1, 2, 2, 3, 3, 4]);
  const need = crew;
  const G = 32;
  const U = G - ledge(1);
  const px = 80;
  const pw = plateWidth(need);
  const gx = px + pw + (n === 1 ? 1 : 2 + Math.ceil(1.55 * (n - need)));
  const log = n > 4 ? 50 : 46;
  const wx = gx + 48;
  const end = wx + 48;
  const pit = n === 1 ? 4 : 3;
  const a = level("The Big One", end, 40);
  a.ground(0, 29, G).ground(29, 29 + pit, G + 3).spikes(29, G + 3, pit).ground(29 + pit, 64, G).ground(64, 69, G + 2.25).spikes(64, G + 2.25, 5);
  a.ground(69, gx + 16, G).ground(gx + 16, gx + 16 + pit, G + 3).spikes(gx + 16, G + 3, pit).ground(gx + 16 + pit, gx + 26, G).ground(gx + 26, gx + 26 + pit, G + 3).spikes(gx + 26, G + 3, pit);
  a.ground(gx + 26 + pit, wx, G).ground(wx, wx + 19.5, U).ground(wx + 19.5, wx + 22.5, U + 2.5).spikes(wx + 19.5, U + 2.5, 3).ground(wx + 22.5, wx + 30, U).ground(wx + 30, wx + 33, U + 2.5).spikes(wx + 30, U + 2.5, 3).ground(wx + 33, end, U).block(end - 1.5, U - 9, 1.5, 9);
  a.crate(log, G, 5, 2.25, crew);
  if (n < 5) a.block(38, G - 1.75, 3, 1.75);
  a.plate(px, G, need, 0).gate(gx, G, 6).plate(gx + (n > 7 ? 8.5 : 7), G, 1, 0, 1);
  if (n === 1) a.step(px - 5, G);
  a.step(wx - 12, G);
  a.spawn(11, G).key(end - 4, U).door(wx + 8, U);
  a.ghost(-6, G - 5, BIG, { wait: 3 + Math.max(0, n - 4) * 0.75, fast: per(n, [4.5, 4.4, 4.5, 4.6, 4.8, 5, 5, 5.2]) });
  if (n > 3) a.ghost(end - 9, U - 5.8, SHY, { from: end - 7 });
  a.sign(20, G, "big").sign(wx - 15.5, G, "push");
  a.deco("lantern", 25.5, G).deco("grave", 43, G).deco("pumpkin", 73.5, G).deco("deadtree", gx + 23, G).deco("lantern", wx + 5, U).deco("grave", wx + 15, U).deco("deadtree", end - 9, U);
  return a.L;
}

export default { id: "night", name: "Lantern Night", levels: [dontBlink, stayInTheLight, bothWays, echoAlley, bigOne] };
