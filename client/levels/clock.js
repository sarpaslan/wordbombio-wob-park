import { beatX, RUN } from "../sim/runner.js";
import { DOG_H } from "./kit.js";
import { score } from "./score.js";

const LEAP = 2.9;
const ROAD = 1.6;
const TOOTH = 3 / 8;
const HANG = 1.5;
const HERO = 9.375;
const GIANT = 12.375;
const HOP = 0.8;
const LIFT = 2.3;
const STAIR = 0.75;
const MESH_X = 15.181046;
const MESH_Y = 9.671393;

const rise = (r, d) => Math.sqrt(r * r - d * d);

function clock() {
  const s = score("clock", "Clockwork Symphony", { w: 796, h: 57, zero: 50 });
  const { kit, L } = s;
  L.clock = { wheels: [], lamps: [], bells: [], cases: [], horns: [], vents: [], presses: [], keys: [], clocks: [], joints: [], rollers: [], springs: [], lifts: [], dings: [], cog: null };
  kit.spawn(beatX(-0.8), s.top(7));

  const wheel = (b, up, r, off, dye, len = 1.5) => {
    const cx = beatX(b) + off;
    const reach = r + TOOTH;
    const high = (k) => rise(reach, beatX(b + 2.5 * k) - cx);
    const mid = up - high(0);
    const k = len / 2.5;
    s.ride("wheel", b, len, up, mid + high(k), Array.from({ length: 11 }, (_, i) => mid + high((k * (i + 1)) / 12)), { cx, cy: s.top(mid), r });
    if (k < 1) s.steps("rim", b + len, [0, 0.1, 0.2, 0.3].map((q) => mid + high(k + q)), 0.25, 0.9);
    L.clock.wheels.push({ x: cx, y: s.top(mid), r, b, way: 1, dye });
    return { cx, mid, up: Math.round((mid + high(1)) * 8) / 8 };
  };
  const under = (b, r, cx, mid, dye) => {
    const low = (k) => mid - rise(r, beatX(b + 2.5 * k) - cx) - HANG;
    s.ride("wheel", b, 2.5, low(0), low(1), Array.from({ length: 11 }, (_, i) => low((i + 1) / 12)), { pose: "hang", cx, cy: s.top(mid), r });
    L.clock.wheels.push({ x: cx, y: s.top(mid), r, b, way: -1, dye });
    return low(0);
  };
  const stairs = (b, from, to) => {
    const n = Math.ceil((from - to) / STAIR);
    const x = s.at(b);
    for (let i = 0; i < n; i++) kit.plank(x + i, s.top(from - ((from - to) * (i + 1)) / n), 1);
    return b + n / RUN.V;
  };

  s.land([-3.4, 7], [24, null], [25, 7], [40, null], [41, 7], [51.67, 9.25], [52.67, null], [53.67, 8], [59.67, 10.75], [60.67, null], [61.67, 9.5], [72, 6.5], [75.67, 7], [88, null], [89, 7], [100, null], [101, 7], [108, null]);
  s.leap([11.6, HOP], [16, ROAD], [19.1, HOP], [24, LEAP], [27.1, LIFT], [32, ROAD], [35.1, HOP], [40, LEAP], [43.1, LIFT]);

  s.steps("ivory", 48, [7.5, 8.25, 8, 8.75, 8.5, 9.25, 9, 9.25]);
  s.steps("ivory", 56, [8.5, 9.25, 9, 9.75, 9.5, 10.25, 10, 10.75]);
  s.steps("ivory", 72, [9.5, 8.75, 9, 8.25, 8.5, 7.75, 8, 7.25]);
  s.steps("ebony", 50.5, [11, 10.75, 11.25, 11]);
  s.steps("ebony", 58.5, [12.25, 12, 12.5, 12.25]);
  s.leap([49.6, HOP], [52, LEAP], [57.6, HOP], [60, LEAP], [64, ROAD], [77.1, HOP]);
  s.block(9.5, 68, 70);

  s.look({ slam: "steam", drum: "boiler" });
  s.leap([80, ROAD], [88, ROAD], [90.6, HOP], [100, LEAP], [105.6, HOP]);
  s.slam(7, 81, 83, 89, 91, 97, 99, 101);
  for (const b of [84, 92]) s.drum(b, 7.5).drum(b + 1, 7.5).drum(b + 2, 7.5).drum(b + 3, 7.5, 1, -0.5);
  s.ride("lid", 96, 2, 7, 7, 3.2).ride("lid", 98, 2, 7, 7, 4);
  s.burst(104, 7, "screws").burst(105, 7, "screws").burst(106, 7, "screws", 4);
  s.ride("hook", 108, 3, 7, 15, [7.7, 9.3, 11.4, 13.4, 14.6], { pose: "hang" });

  s.rack(111, 113.5, 15);
  const one = wheel(113.5, 15, HERO, 8.5, "brass", 2.5);
  const swing = { x: one.cx + MESH_X, y: one.mid + MESH_Y };
  const low = Math.floor(under(121.5, HERO, swing.x, swing.y, "copper") * 8) / 8;
  s.rack(116, 116.67, one.up);
  s.rack(stairs(116.67, one.up, low), 121.5, low);
  const far = Math.floor((low + 4) * 4) / 4;
  s.rack(124, 129.5, far);
  const two = wheel(129.5, far, HERO, 8.5, "brass");
  s.rack(132, 133.34, two.up);
  s.rack(stairs(133.34, two.up, 14.5), 140, 14.5);
  s.leap([117.1, HOP], [119.1, HOP], [125.1, LIFT], [131.1, HOP], [135.1, HOP], [140, LEAP]);

  s.land([140, 10], [148, null], [149, 10], [156, null], [157, 10], [163.67, null]);
  s.land([166.67, 10], [180, null]);
  s.leap([144, ROAD], [148, ROAD], [152, ROAD], [156, ROAD]);
  s.slam(10, 145, 149, 153, 157);
  s.burst(160, 10, "hatch").burst(161, 10, "hatch").burst(162, 10, "hatch");
  s.leap([164.1, HOP], [165.6, HOP]);
  s.steps("plate", 164, [10, 10.25, 10, 10.25, 10, 10.25]);
  s.burst(167, 10, "bricks", 5);

  s.leap([171.75, HOP], [173.75, HOP], [175.75, HOP], [177.6, HOP], [184.1, HOP]);
  s.look({ shove: "cog" });
  const drop = s.shove(180, 184, 10);
  kit.ground(s.at(180), drop, s.top(10)).ground(drop + 3, s.at(188), s.top(10));
  s.ride("jack", 188, 3, 10, 16, [10.5, 11.7, 13.2, 14.7, 15.6]);

  s.rack(191, 193.5, 16);
  const three = wheel(193.5, 16, GIANT, 10, "brass");
  s.rack(196, 197.67, three.up);
  s.rack(stairs(197.67, three.up, 16), 201.5, 16);
  const four = wheel(201.5, 16, GIANT, 11.5, "copper");
  s.rack(204, 204.67, four.up);
  s.rack(stairs(204.67, four.up, 16), 207.67, 16);
  s.leap([195.1, HOP], [199.1, HOP], [203.1, HOP]);

  s.land([207.67, 15.5], [215.67, 19.5], [225.5, null]);
  s.steps("chime", 208, [16, 16.75, 16.5, 17.25, 17, 17.75, 17.5, 18.25, 17.5, 18.25, 18, 18.75, 18.5, 19.25, 19, 19.75]);
  s.steps("sharp", 210.5, [19.75, 19.5, 20]);
  s.steps("sharp", 214.5, [21.25, 21]);
  s.leap([209.6, HOP], [213.6, HOP], [223.1, HOP]);
  s.drum(216, 20).drum(217, 20).drum(218, 20).drum(219, 20, 1, -0.5);
  s.burst(220, 19.5, "alarms").burst(221, 19.5, "alarms").burst(222, 19.5, "alarms", 4);

  const five = wheel(225.5, 19.5, HERO, 8.5, "iron");
  const shelf = Math.floor(five.up * 2) / 2;
  s.land([228, shelf], [233.5, null]);
  const six = wheel(233.5, shelf, HERO, 8.5, "brass");
  const top = Math.floor(six.up * 2) / 2;
  s.land([236, top], [238, top + 0.75], [242, top + 1.5], [244.34, top - 2], [262, null]);
  s.leap([227.1, HOP], [229.1, HOP], [231.1, HOP], [235.1, HOP], [237.1, HOP], [239.1, HOP], [241.1, HOP], [244, LEAP]);

  const put = (list, up, ...items) => {
    for (const [x, b, more] of items) L.clock[list].push({ x, y: s.top(up), b, ...more });
  };
  for (const b of [8, 10, 12, 14]) put("lamps", 14.75, [beatX(b), b]);
  for (const b of [170, 172, 173, 174, 175, 176, 177, 178]) put("lamps", 17.75, [beatX(b), b]);
  put("keys", 10.4, [beatX(1.7), 0]);
  put("keys", 13, [beatX(63.1), 62]);
  put("clocks", 7, [beatX(5.2), 3], [beatX(45.4), 3]);
  put("clocks", 9.5, [beatX(70.9), 3]);
  put("clocks", 10, [beatX(168.9), 3]);
  put("horns", 7, [beatX(22) + 2, 22, { len: 2 }], [beatX(30) + 2, 30, { len: 2 }]);
  put("horns", far, [beatX(127), 128, { len: 1.5 }], [beatX(128), 128, { len: 1.5 }], [beatX(129), 128, { len: 1.5 }]);
  put("horns", 10, [beatX(151) + 2.5, 151, { len: 1 }], [beatX(159) + 2.5, 159, { len: 1 }]);
  put("vents", 7, [beatX(96), 96], [beatX(98), 98]);
  for (const b of [81, 83, 89, 91, 97, 99, 101]) put("presses", 7, [beatX(b) - 4.5, b]);
  put("presses", 7, [beatX(103) + 1, 103]);
  for (const b of [145, 149, 153, 157]) put("presses", 10, [beatX(b) - 4.5, b]);
  put("bells", 19.5, [beatX(224), 224]);
  put("bells", shelf, [beatX(232), 232]);
  put("bells", top + 0.75, [beatX(240), 240]);
  put("bells", top - 2, [748.5, 246]);
  const box = (x0, x1, up1, up0) => L.clock.cases.push({ x0, x1, y0: s.top(up1), y1: s.top(up0) });
  box(62, 75, 5.5, 1);
  box(108, 126, 5.5, 0.5);
  box(drop - 22, drop + 9, 8.75, 3.5);
  L.clock.cog = { x: drop + 1.5, y: s.top(8.5), b: 184 };

  L.clock.joints.push(s.at(145), s.at(169.67));
  L.backs.push({ x: s.at(112), theme: 26 }, { x: s.at(145), theme: 36 }, { x: s.at(169.67), theme: 46 }, { x: s.at(192), theme: 56 });
  L.hunter = { kind: "engine", from: 144, to: 252 };
  s.finish("OK", 252, top - 2);

  const feet = (b) => L.line[Math.round(b * 8)] + DOG_H / 2;
  for (const q of L.clock.lamps) if (q.b === 12 || q.b > 171) q.cord = feet(q.b) - DOG_H - 0.4;
  for (const b of [19.85, 35.85, 77.85]) L.clock.rollers.push({ x: beatX(b), y: s.top(7), b });
  for (const [b, up] of [[90.6, 7], [135.1, 14.5]]) L.clock.springs.push({ x: beatX(b), y: s.top(up), b });
  for (const [b, at] of [[27.5, 27], [28.9, 27], [43.5, 43], [44.9, 43], [125.6, 125]]) L.clock.lifts.push({ x: beatX(b), y: feet(at), b });
  for (const b of [228, 230, 236, 238, 242]) L.clock.dings.push({ x: beatX(b), y: feet(b) - DOG_H - 0.5, b });
  return L;
}

let made = null;

export default {
  id: "clock",
  name: "Clockwork Symphony",
  theme: 16,
  bonus: 1,
  levels: [() => ({ ...(made ??= clock()) })],
};
