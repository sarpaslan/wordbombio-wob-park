import { wave } from "../sim/motion.js";
import { beatX } from "../sim/runner.js";
import { score } from "./score.js";

const LEAP = 2.9;
const ROAD = 1.6;
const HOP = 0.12;
const BIT = 0.25;
const OVER = 0.3;

function finale() {
  const s = score("finale", "Grand Finale", { w: 812, h: 54, zero: 54 });
  const { kit, L } = s;
  kit.spawn(beatX(-0.9), 48);

  const roll = (b0, b1, height) => {
    let from = b0;
    let up = null;
    for (let b = b0; b <= b1; b += BIT) {
      const next = b < b1 ? Math.round(height(b + BIT / 2) * 8) / 8 : null;
      if (next === up) continue;
      if (up !== null) kit.ground(beatX(from), beatX(b), s.top(up));
      from = b;
      up = next;
    }
  };
  const flat = (...cuts) => cuts.forEach(([b, up], i) => up !== null && cuts[i + 1] && kit.ground(beatX(b), beatX(cuts[i + 1][0]), s.top(up)));
  const ease = (a, b, t) => a + (b - a) * (0.5 - wave(Math.max(0, Math.min(1, t)) / 2 + 0.25) / 2);
  const hill = (t) => wave(t) * wave(t);

  flat([-10 / 3, 6], [1, 6]);
  roll(1, 25, (b) => 6 + 0.55 * hill((b - 1) / 8));
  flat([25, 6], [31.75, 10], [36, null], [37, 10], [47.75, 12], [48.5, null]);
  s.leap([4.05, HOP], [8.05, OVER], [12.05, OVER], [16.05, LEAP], [20.05, LEAP], [24.05, LEAP]);
  s.steps("stair", 28, [6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10], 0.5, 1.5);

  s.burst(32, 10, "wall", 7);
  s.leap([32, ROAD], [36, LEAP], [40, ROAD]);
  s.rack(33, 34.67, 13.5).rack(41, 43, 13.5);
  s.steps("hay", 44, [10.5, 11, 11.5, 11, 10.5, 11, 11.5, 12], 0.5, 1.5);

  s.burst(48, 12, "wall", 7);
  flat([48.9, 10], [51.9, null], [52.9, 10], [56.1, null], [56.5, 10], [60.25, null]);
  s.leap([48, ROAD], [51.95, LEAP], [55.95, LEAP]);
  s.ride("surf", 60, 3.5, 10, 13, [11.2, 11, 12.6, 12.4, 14, 13.8]);

  s.burst(64, 12, "wall", 7);
  flat([63.25, 12], [67.7, 11.5], [68.6, 12.5], [69.6, 11.5], [70.6, 12.5], [71.6, 12], [72.4, null], [73.1, 12], [79.75, 14.5], [80.75, 12], [93.75, 12.5], [94.25, 13], [94.75, 13.5], [95.25, 14], [97, 14]);
  s.leap([64, ROAD], [72, ROAD]);
  s.drum(68, 12, 1, 1).drum(69, 13, 1, -1).drum(70, 12, 1, 1).drum(71, 13, 1, -1);
  s.rack(65, 66.67, 15.5).rack(73, 75, 15.5);
  s.steps("slab", 76, [12.5, 13, 13.5, 14, 13, 13.5, 14, 14.5], 0.5, 1.5);

  s.burst(80, 14.5, "wall", 7);
  s.leap([80.25, 3.2], [86, 0.9], [89, 0.9]);
  s.burst(92, 12, "boo", 7, 4);

  s.burst(96, 14, "wall", 7);
  roll(97, 104, (b) => ease(14, 10.5, (b - 97) / 6));
  s.leap([96.75, 4], [102.05, HOP], [104, LEAP], [108.05, OVER], [110.05, OVER]);
  flat([105, 10.5], [108, 10.5]);
  roll(108, 112, (b) => 10.5 + 0.5 * hill((b - 108) / 2));

  s.burst(112, 10.5, "wall", 7);
  flat([112, 10.5], [120, null], [121, 10.5], [127.75, 13], [128.75, 11], [132, null], [133, 11], [145, null]);
  s.leap([112, HOP], [116, HOP], [120, ROAD]);
  s.block(10.5, 115, 119);
  s.rack(121, 123, 14);
  s.steps("podium", 124, [11, 11.5, 12, 12.5, 11.5, 12, 12.5, 13], 0.5, 1.5);

  s.burst(128, 13, "wall", 7);
  s.leap([128, ROAD], [132, LEAP], [136, ROAD]);
  s.slam(11, 128, 130, 132, 134, 136, 138);
  s.shove(140, 144, 11, 6, 6);
  s.burst(144, 11, "boom");

  s.ride("star", 145, 3, 11, 14, 3.4);
  roll(147.75, 153, (b) => 13.6 + 0.8 * wave((b - 147.75) / 10.5));
  s.leap([148.1, 1.4], [156.1, 1.4]);
  s.ride("star", 153, 3, 13.75, 17, 3.4);
  roll(155.75, 161, (b) => 16.6 + 0.8 * wave((b - 155.75) / 10.5));
  s.ride("star", 161, 3, 16.75, 19.5, 3.4);
  s.steps("spark", 164, [19.5, 20, 20.5, 20], 0.5, 1.5);

  s.mirror(167, 189, 22, "flip", [20, 18], [18, 18], 2);
  flat([167, 18], [176, null], [177, 18], [184, null], [185, 18], [189, null]);
  s.leap([168.05, ROAD], [170.3, OVER], [172.05, LEAP], [176, ROAD], [178.3, OVER], [180.05, LEAP], [184, ROAD], [186.3, OVER]);

  flat([189, 18], [192.5, 18]);
  const waves = (b) => 17.25 + 0.75 * wave((b - 192.5) / 3.5 + 0.25);
  roll(192.5, 199.5, waves);
  flat([199.5, 18], [200.5, 18]);
  roll(200.5, 207.5, (b) => waves(b - 8));
  flat([207.5, 18], [212, null], [213.25, 18], [215.7, 17.5], [217.4, null], [217.6, 19.5], [219.7, 22], [223, 22]);
  s.burst(192, 18, "hem", 3);
  s.leap([192.75, 2.6], [195.75, 2.6], [199, OVER], [200.75, 2.6], [203.75, 2.6], [207, OVER], [208.75, 2.6], [211.75, 2.6]);
  s.drum(216, 18, 2, 2).drum(218, 20, 2, 2);
  s.burst(220, 22, "cloud", 4).burst(221, 22, "cloud", 4).burst(222, 22, "cloud", 4);
  s.leap([220.05, HOP], [221.55, HOP]);

  roll(223, 224, (b) => ease(22, 21, b - 223));
  flat([224, 21], [228, null], [229, 21], [236, null], [237, 21], [240.25, null]);
  s.leap([224, ROAD], [228, LEAP], [232, ROAD], [236, ROAD], [238.3, OVER]);

  s.rack(225, 226.67, 24.5).rack(233, 234.67, 24.5);
  s.ride("rocket", 240, 3.5, 21, 30, [21.8, 23.8, 26.8]);
  s.ride("rocket", 244, 3.5, 30.5, 33, [34, 38, 39.5, 37.5]);
  flat([247.5, 32], [255.9, 32.25], [256.25, 32], [267.33, 32]);
  s.burst(248, 32, "house", 4, 4);
  s.burst(256, 32, "back", 7);
  s.leap([252.25, HOP], [255.05, OVER]);
  L.backs = [{ x: beatX(251), theme: 27 }];
  return s.finish("WB", 258, 32);
}

let made = null;

export default {
  id: "finale",
  name: "Grand Finale",
  theme: 17,
  bonus: 1,
  levels: [() => ({ ...(made ??= finale()) })],
};
