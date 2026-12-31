import { canvas, disc, gear, hash, line, mix, rect, wedge } from "../core.js";
import { bigTop, ferrisWheel } from "../fair.js";
import { wrap } from "../scene.js";
import { paper, paste, rays, bumpy, scallops, smile, STICK } from "./finale-kit.js";

export const DW = 288;
export const DH = 144;
export const FW = 320;
export const FH = 64;

function tree(g, x, y, r, tones, h = 10) {
  rect(g, tones[2], x - 1, y - h, 3, h);
  disc(g, tones[0], x + 0.5, y - h - r * 0.6, r, r);
  disc(g, tones[1], x - r * 0.3, y - h - r * 0.9, r * 0.5, r * 0.4);
}

function mill(g, x, y, body, dark, sail) {
  wedge(g, body, x, y - 30, 8, 14, 30);
  rect(g, dark, x + 2, y - 28, 3, 28);
  wedge(g, dark, x, y - 36, 2, 12, 6);
  rect(g, dark, x - 2, y - 8, 4, 8);
  for (const [dx, dy] of [[1, -1], [-1, -1], [1, 1], [-1, 1]]) {
    line(g, dark, x, y - 31, x + dx * 13, y - 31 + dy * 13, 1);
    for (let i = 4; i < 13; i++) rect(g, sail, x + dx * i + (dx > 0 ? 1 : -3), y - 31 + dy * i, 3, 1);
  }
}

function peak(g, x, y, w, h, body, dark, snow) {
  for (let i = 0; i < h; i++) {
    const half = ((i + 1) / h) * w * 0.5;
    rect(g, body, Math.round(x - half), y - h + i, Math.round(half * 2), 1);
    rect(g, dark, Math.round(x + half * 0.1), y - h + i, Math.round(half * 0.9), 1);
    const cap = h * 0.34;
    for (let k = Math.round(x - half); k < x + half; k++) {
      const teeth = Math.abs((((k - x) % 10) + 10) % 10 - 5);
      if (i < cap + teeth - 2) rect(g, k > x + half * 0.1 ? mix(snow, dark, 0.35) : snow, k, y - h + i, 1, 1);
    }
  }
}

function fir(g, x, y, h, tones) {
  rect(g, tones[2], x - 1, y - 4, 3, 4);
  for (let k = 0; k < 3; k++) {
    const top = y - 3 - h + Math.round(k * h * 0.27);
    const hh = Math.round(h * 0.46);
    wedge(g, tones[0], x + 0.5, top, 2, h * (0.34 + k * 0.16), hh);
    for (let i = 0; i < hh; i += 1) rect(g, tones[1], x + 1, top + i, Math.round((h * (0.34 + k * 0.16) * i) / hh / 2), 1);
  }
}

function house(g, x, y, w, h, wall, roof, light) {
  rect(g, wall, x, y - h, w, h);
  wedge(g, roof, x + w / 2 - 1, y - h - Math.round(w * 0.7), 2, w + 6, Math.round(w * 0.7));
  rect(g, light, x + 3, y - h + 4, 3, 5);
  rect(g, light, x + w - 6, y - h + 4, 3, 5);
}

export const DROPS = {
  meadow(g) {
    rays(g, DW, DH, 200, 150, 14, "#86ccf2", "#96d6f6");
    paste(g, DW, DH, "#dff6ea", "#6fb9e4", (q) => {
      bumpy(q, "#a4dcc6", DW, DH, 122, [[2, 5, 0], [3, 3, 1]]);
      mill(q, 76, 122, "#e8f4ec", "#84b8b4", "#f4faf2");
    });
    paste(g, DW, DH, "#c4efb4", "#84c4a8", (q) => bumpy(q, "#8dd090", DW, DH, 134, [[1, 4, 2], [4, 2, 0]]));
  },
  pier(g) {
    ["#f59a70", "#f8ab7c", "#fbbd88", "#fdd09a"].forEach((c, i) => rect(g, c, 0, [0, 78, 94, 108][i], DW, 80));
    paste(g, DW, DH, "#fff6d8", "#f0a478", (q) => disc(q, "#ffe28c", 158, 122, 24));
    paste(g, DW, DH, "#ffe9cf", "#e89a74", (q) => {
      rect(q, "#c08a78", 40, 118, 30, 8);
      wedge(q, "#fff0dc", 54, 90, 7, 10, 30);
      for (const y of [96, 106]) rect(q, "#e06456", 50, y, 9, 4);
      rect(q, "#5a5478", 49, 84, 11, 6);
      rect(q, "#ffe28c", 52, 85, 5, 4);
      wedge(q, "#e06456", 54.5, 79, 2, 11, 5);
    });
    paste(g, DW, DH, "#a6dcec", "#d8947c", (q) => scallops(q, "#5aa6c8", 0, DW, 124, 8, DH));
    paste(g, DW, DH, "#8fd0e6", "#4690b4", (q) => scallops(q, "#4a98be", -6, DW + 12, 133, 9, DH));
  },
  vine(g) {
    rays(g, DW, DH, 96, 160, 10, "#b6d68e", "#c4e09a");
    paste(g, DW, DH, "#dff0b8", "#94bc84", (q) => {
      for (const [x, y, w] of [[176, 92, 26], [214, 104, 34], [252, 86, 24]]) {
        rect(q, "#8fbf8c", x, y, w, DH - y);
        disc(q, "#8fbf8c", x + w / 2, y, w / 2, 8);
        rect(q, "#7cae80", x + w - 7, y, 7, DH - y);
      }
      rect(q, "#e4f6f0", 226, 100, 6, 44);
    });
    paste(g, DW, DH, "#f0e8bc", "#86b07c", (q) => {
      for (let i = 0; i < 6; i++) {
        const w = 112 - i * 17;
        rect(q, i % 2 ? "#cdc08e" : "#d8cc9c", 86 - w / 2, 136 - i * 8, w, 8);
        rect(q, "#b0a274", 86 + w / 2 - 6, 136 - i * 8, 6, 8);
      }
      for (let y = 97; y < DH; y += 2) rect(q, "#ece2b4", 79, y, 14, 1);
      rect(q, "#6d6a50", 81, 86, 10, 10);
      rect(q, "#ece2b4", 76, 82, 20, 4);
    });
    paste(g, DW, DH, "#bfe08c", "#7ea878", (q) => bumpy(q, "#74b070", DW, DH, 136, [[3, 3, 1], [8, 2, 0]]));
  },
  night(g) {
    rect(g, "#232858", 0, 0, DW, DH);
    for (const [r, c] of [[92, "#282e64"], [66, "#2f3672"], [42, "#384080"]]) disc(g, c, 150, 98, r);
    paste(g, DW, DH, "#fff8dc", "#1d2150", (q) => {
      disc(q, "#f2e4a4", 150, 98, 18);
      disc(q, "#dcca88", 156, 92, 4);
      disc(q, "#dcca88", 142, 104, 3);
      disc(q, "#dcca88", 154, 108, 2);
    });
    paste(g, DW, DH, "#5a5aa4", "#1a1d48", (q) => {
      bumpy(q, "#33357a", DW, DH, 130, [[2, 6, 1], [5, 2, 0]]);
      house(q, 216, 128, 20, 18, "#33357a", "#2a2c6a", "#ffcf6b");
      rect(q, "#33357a", 224, 90, 10, 40);
      wedge(q, "#2a2c6a", 229, 80, 2, 16, 11);
      rect(q, "#ffcf6b", 227, 96, 4, 5);
      house(q, 60, 132, 16, 14, "#33357a", "#2a2c6a", "#ffcf6b");
    });
  },
  peaks(g) {
    ["#a8a8ea", "#b8b2ee", "#ccc0f0", "#e4cdee"].forEach((c, i) => rect(g, c, 0, [0, 80, 98, 112][i], DW, 80));
    paste(g, DW, DH, "#f6eefc", "#a49ede", (q) => {
      for (const [x, w, h] of [[40, 96, 50], [140, 120, 62], [236, 104, 48]]) peak(q, x, DH, w, h, "#9cace4", "#8696d4", "#f2f0ff");
    });
    paste(g, DW, DH, "#ffffff", "#98a4dc", (q) => {
      for (const [x, w, h] of [[-4, 80, 32], [92, 84, 38], [190, 90, 36], [284, 80, 32]]) peak(q, x, DH, w, h, "#7ea6d6", "#6890c4", "#ffffff");
    });
  },
  fair(g) {
    rays(g, DW, DH, 144, 8, 22, "#f2b45c", "#f8cc80");
    rect(g, "#e49a50", 0, 0, DW, 14);
    paste(g, DW, DH, "#ffe6ae", "#d88c4c", (q) => {
      for (let row = 0; row < 3; row++) {
        const c = ["#d07a5c", "#bc6458", "#a25054"][row];
        const y = 120 + row * 8;
        rect(q, c, 0, y + 4, DW, DH);
        for (let x = row * 5 - 4; x < DW + 8; x += 11) {
          const s = hash(x * 3 + row);
          disc(q, c, x, y + (s % 3), 4.4, 4.6);
          if (s % 3 === 0) wedge(q, c, x, y - 9 + (s % 3), 1, 6, 6);
          if (s % 3 === 1) rect(q, c, x - 4, y - 6 + (s % 3), 2, 4), rect(q, c, x + 2, y - 6 + (s % 3), 2, 4);
        }
      }
    });
  },
  works(g) {
    ["#4a2a50", "#6e3a58", "#a04e58", "#dc7c4c"].forEach((c, i) => rect(g, c, 0, [0, 78, 96, 112][i], DW, 80));
    paste(g, DW, DH, "#b86a68", "#5e3252", (q) => {
      const t = ["#7e4460", "#70395a", "#8e5068"];
      gear(q, t, 206, 118, 30, 12, 0.2, 5, 0);
      disc(q, "#5c3054", 206, 118, 9);
      gear(q, t, 254, 134, 20, 10, 0.5, 4, 0);
      disc(q, "#5c3054", 254, 134, 6);
    });
    paste(g, DW, DH, "#c47c70", "#6a3654", (q) => {
      for (const [x, y, w] of [[22, 88, 12], [48, 98, 12], [150, 92, 13]]) {
        wedge(q, "#5c3054", x + w / 2, y, w - 3, w + 5, DH - y);
        rect(q, "#8e4a60", x - 1, y, w + 2, 4);
      }
      for (const [x, y] of [[36, 82], [48, 76], [62, 72], [164, 86], [176, 80]]) disc(q, "#c88678", x, y, 8, 5);
      for (const [x, w, h] of [[0, 90, 24], [96, 60, 30], [170, 44, 20], [226, 62, 26]]) {
        rect(q, "#5c3054", x, DH - h, w, h);
        for (let k = x + 5; k < x + w - 5; k += 9) if (hash(k) % 4) rect(q, "#ffb45e", k, DH - h + 6, 4, 6);
      }
    });
  },
  space(g) {
    ["#171040", "#1f1652", "#2b2068", "#3a3084"].forEach((c, i) => rect(g, c, 0, [0, 40, 76, 108][i], DW, 80));
    for (let i = 0; i < 46; i++) rect(g, i % 4 ? "#8f8ad8" : "#dcd8ff", hash(i * 7) % DW, hash(i * 7 + 3) % (DH - 10), i % 9 ? 1 : 2, i % 9 ? 1 : 2);
    paste(g, DW, DH, "#a88cf0", "#130c38", (q) => {
      disc(q, "#6a4fc0", 226, 62, 26);
      for (const [x, y, r] of [[216, 52, 5], [236, 70, 6], [230, 48, 3]]) disc(q, "#5a40ac", x, y, r);
    });
    paste(g, DW, DH, "#ffcfa0", "#130c38", (q) => {
      disc(q, "#e88a74", 70, 96, 15);
      for (const [y, w] of [[90, 24], [96, 29], [102, 22]]) rect(q, "#f4a886", 70 - w / 2, y, w, 2);
      for (let x = -26; x <= 26; x++) rect(q, "#ffd890", 70 + x, 96 - Math.round(x * 0.22) + (Math.abs(x) < 14 ? 3 : 0), 1, 2);
    });
  },
  back(g) {
    rect(g, "#2c2844", 0, 0, DW, DH);
    for (let y = 0; y < DH; y += 8) for (let x = (y >> 3) % 2 ? 8 : 0; x < DW; x += 16) if (hash(x * 5 + y) % 5 === 0) rect(g, "#353052", x, y, 14, 6);
    for (const x of [40, 124, 230]) {
      rect(g, "#4a4264", x, 0, 1, DH - 60);
      rect(g, "#4a4264", x + 8, 0, 1, DH);
      disc(g, "#5c4a5e", x + 0.5, DH - 54, 5, 7);
      rect(g, "#4a3c52", x - 2, DH - 61, 5, 2);
    }
    for (let y = 40; y < DH; y += 7) rect(g, "#463e60", 178, y, 13, 2);
    for (const x of [176, 191]) rect(g, "#4e4668", x, 30, 2, DH);
  },
  morning(g) {
    ["#6fa6e0", "#a4b8ec", "#e8c0d4", "#ffd2a8", "#ffe6a4"].forEach((c, i) => rect(g, c, 0, [0, 56, 80, 98, 112][i], DW, 80));
    disc(g, "#ffeeb0", 206, 122, 34);
    disc(g, "#fff6cc", 206, 122, 26);
    disc(g, "#fffdf0", 206, 122, 18);
    bumpy(g, "#a8cfa8", DW, DH, 122, [[2, 5, 0], [3, 3, 1]]);
    mill(g, 76, 121, "#f8eede", "#8cb0a4", "#fffaf0");
    bumpy(g, "#84c07c", DW, DH, 134, [[1, 4, 2], [4, 2, 0]]);
    for (const [x, y] of [[126, 132], [136, 134], [250, 134], [24, 133]]) tree(g, x, y, 5, ["#6cac70", "#8cc884", "#7a6a54"], 5);
  },
};

export const FLATS = {
  meadow(g) {
    paste(g, FW, FH, "#d4f5a4", "#5ba45c", (q) => {
      bumpy(q, "#74c265", FW, FH, 50, [[2, 5, 1], [5, 2, 0]]);
      for (const x of [22, 118, 132, 262]) tree(q, x, 49, 9, ["#4fa458", "#7cc868", "#8a5e3e"], 8);
    });
    paste(g, FW, FH, "#ffe6c8", "#4f9854", (q) => {
      rect(q, "#d8604c", 186, 30, 40, 40);
      for (let i = 0; i < 12; i++) rect(q, "#8a4a58", 181 + i * 1.6, 30 - i, 50 - i * 3.2, 1);
      rect(q, "#fff0d8", 198, 38, 16, 2);
      rect(q, "#8c3a3c", 199, 41, 14, 30);
      line(q, "#fff0d8", 199, 41, 212, 60, 1);
      line(q, "#fff0d8", 212, 41, 199, 60, 1);
      rect(q, "#ffe6a0", 203, 22, 6, 5);
    });
    paste(g, FW, FH, "#ffeacc", null, (q) => {
      for (let x = 44; x < 96; x += 9) rect(q, "#d8a468", x, 46, 4, 20), rect(q, "#d8a468", x, 44, 3, 2);
      rect(q, "#d8a468", 42, 50, 52, 3);
      rect(q, "#d8a468", 42, 57, 52, 3);
    });
  },
  pier(g) {
    paste(g, FW, FH, "#ffe9cf", "#3f86ac", (q) => {
      for (const [x, c] of [[30, "#e06456"], [58, "#f0b850"], [220, "#5ab0a0"]]) {
        rect(q, "#fff0dc", x, 34, 20, 30);
        for (let k = 0; k < 20; k += 6) rect(q, c, x + k, 34, 3, 30);
        wedge(q, c, x + 10, 22, 2, 26, 12);
      }
      rect(q, "#a86c54", 14, 54, 78, 4);
      rect(q, "#a86c54", 206, 54, 50, 4);
      wedge(q, "#fff0dc", 290, 14, 1, 26, 30);
      rect(q, "#8a5a4c", 291, 12, 2, 38);
      rect(q, "#8a5a4c", 274, 48, 36, 8);
    });
  },
  vine(g) {
    paste(g, FW, FH, "#b4e478", "#4c8a5c", (q) => {
      for (const [x, h, s] of [[30, 40, 1], [92, 26, -1], [150, 34, 1], [214, 44, -1], [286, 30, 1]]) {
        for (let k = -3; k <= 3; k++) {
          const a = (k / 3.4) * 1.25;
          for (let i = 0; i < h; i++) {
            const u = i / h;
            const w = Math.max(1, Math.round(Math.sin(u * Math.PI) * h * 0.2));
            const px = x + Math.sin(a) * i * (1 + u * 0.3);
            const py = FH - Math.cos(a) * i + u * u * Math.abs(k) * 5;
            rect(q, (k + 4) % 2 ? "#5cae5c" : "#4a9a56", Math.round(px - w / 2), Math.round(py), w, 2);
          }
        }
      }
      bumpy(q, "#4a9a56", FW, FH, 58, [[9, 2, 0], [4, 2, 1]]);
    });
  },
  night(g) {
    paste(g, FW, FH, "#8c7cd0", "#1b1c48", (q) => {
      for (const [x, s] of [[34, 1], [176, -1], [284, 1]]) {
        rect(q, "#4a3c84", x, 20, 5, 44);
        line(q, "#4a3c84", x + 1, 30, x - 12 * s, 14, 3);
        line(q, "#4a3c84", x + 2, 26, x + 13 * s, 10, 3);
        line(q, "#4a3c84", x - 6 * s, 22, x - 14 * s, 24, 2);
        line(q, "#4a3c84", x + 8 * s, 16, x + 18 * s, 18, 2);
      }
      for (const [x, w, h] of [[78, 14, 16], [100, 11, 12], [226, 14, 17], [246, 10, 12]]) {
        rect(q, "#6456a4", x, FH - h, w, h);
        disc(q, "#6456a4", x + w / 2, FH - h, w / 2, w / 2);
        rect(q, "#4a3c84", x + 3, FH - h + 2, w - 6, 1);
        rect(q, "#4a3c84", x + 3, FH - h + 5, w - 6, 1);
      }
      bumpy(q, "#3c3270", FW, FH, 60, [[4, 2, 0], [7, 1, 1]]);
    });
  },
  peaks(g) {
    paste(g, FW, FH, "#f2faff", "#7898c4", (q) => {
      for (const [x, h] of [[24, 40], [52, 30], [128, 44], [156, 34], [236, 38], [262, 46], [300, 32]]) fir(q, x, 62, h, ["#5e9cb4", "#4a84a0", "#7a5a50"]);
    });
    paste(g, FW, FH, "#ffffff", "#8fb0d6", (q) => bumpy(q, "#dceafa", FW, FH, 58, [[3, 3, 0], [8, 1.5, 1]]));
  },
  fair(g) {
    paste(g, FW, FH, "#fff4d0", "#a4504c", (q) => {
      bigTop(q, 56, FH, 58, 18, 26, ["#e8506a", "#ffeac8", "#c83c58", "#e8c89c"], { n: 8, trim: "#ffc53d", door: ["#6d2a48", "#ffb45e"], pole: "#a8661e", top: "#3fc4d4" });
      bigTop(q, 246, FH, 48, 16, 22, ["#3fb0c4", "#ffeac8", "#2f94aa", "#e8c89c"], { n: 8, trim: "#ffc53d", door: ["#28506a", "#ffd98a"], pole: "#a8661e", top: "#e8506a" });
    });
    paste(g, FW, FH, "#fff4d0", "#a4504c", (q) => {
      rect(q, "#e8506a", 140, 40, 34, 24);
      for (let x = 140; x < 174; x += 8) rect(q, "#ffeac8", x, 40, 4, 24);
      rect(q, "#c83c58", 136, 34, 42, 6);
      for (let x = 137; x < 178; x += 6) disc(q, "#fff0c0", x, 31, 3.4);
      disc(q, "#ffe28c", 152, 27, 4);
      disc(q, "#fff0c0", 163, 27, 4);
    });
  },
  works(g) {
    paste(g, FW, FH, "#a892b0", "#3a2444", (q) => {
      rect(q, "#5c4c74", 20, 26, 44, 38);
      rect(q, "#6e5e88", 20, 26, 44, 4);
      disc(q, "#ffd98a", 42, 44, 9);
      disc(q, "#fff0c0", 42, 44, 7);
      line(q, "#c83c40", 42, 44, 47, 39, 2);
      rect(q, "#6e5e88", 64, 36, 60, 8);
      rect(q, "#8674a0", 64, 36, 60, 2);
      for (const x of [78, 104]) rect(q, "#8674a0", x, 33, 5, 14);
      rect(q, "#5c4c74", 120, 18, 10, 46);
      rect(q, "#8674a0", 118, 14, 14, 5);
      rect(q, "#6e5e88", 196, 34, 70, 30);
      for (let x = 202; x < 262; x += 15) rect(q, "#ff9a4c", x, 42, 9, 12), rect(q, "#ffd070", x + 2, 46, 5, 8);
      rect(q, "#5c4c74", 214, 10, 9, 26);
      rect(q, "#5c4c74", 240, 16, 9, 20);
      for (const [x, y] of [[212, 8], [238, 14]]) rect(q, "#8674a0", x, y, 13, 4);
    });
  },
  back(g) {
    for (const [x, w, h] of [[8, 58, 52], [92, 44, 38], [160, 66, 58], [252, 48, 44]]) {
      paste(g, FW, FH, "#dcc294", "#1e1a34", (q) => {
        rect(q, "#b8976c", x, FH - h, w, h);
        rect(q, STICK[1], x, FH - h, 3, h);
        rect(q, STICK[1], x + w - 3, FH - h, 3, h);
        rect(q, STICK[1], x, FH - h, w, 3);
        rect(q, STICK[1], x, FH - Math.round(h * 0.45), w, 3);
        line(q, STICK[0], x + 3, FH - h + 3, x + w - 6, FH - Math.round(h * 0.45) - 2, 2);
      });
      paste(g, FW, FH, "#3a2838", null, (q) => {
        line(q, STICK[0], x + w - 14, FH - Math.round(h * 0.7), x + w + 7, FH - 1, 3);
        rect(q, STICK[0], x + w - 14, FH - 5, 22, 3);
      });
    }
  },
};

export const POPS = {
  sun: () => paper(62, 58, (g) => {
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2;
      for (let i = 0; i < 9; i++) disc(g, "#ffb43c", 31 + Math.cos(a) * (18 + i), 29 + Math.sin(a) * (18 + i), 3.6 - i * 0.36);
    }
    disc(g, "#ffd65a", 31, 29, 19);
    disc(g, "#ffe68a", 28, 25, 12);
    for (const x of [22, 36]) rect(g, "#7a4630", x, 24, 4, 6), rect(g, "#fff6d0", x, 24, 2, 2);
    for (const x of [16, 40]) disc(g, "#ff9a6a", x + 3, 35, 4, 2.5);
    smile(g, "#7a4630", 31, 35, 5);
    rect(g, "#d8504c", 28, 37, 7, 3);
  }, "#fff6d0", "#6fb4dc"),
  mask: () => paper(54, 56, (g) => {
    for (const [x, c] of [[-22, "#e8604c"], [-13, "#ffc53d"], [-4, "#4fc0b0"], [4, "#ffc53d"], [13, "#e8604c"], [22, "#4fc0b0"]]) for (let i = 0; i < 14; i++) disc(g, c, 27 + x * 0.6 + (x * i) / 36, 16 - i * 0.8, 3.6 - i * 0.06);
    rect(g, "#b98a54", 9, 16, 36, 30);
    disc(g, "#b98a54", 27, 44, 18, 9);
    rect(g, "#d6aa6c", 9, 14, 36, 4);
    rect(g, "#9a6e40", 38, 18, 7, 28);
    for (const x of [13, 30]) {
      rect(g, "#5a3a2c", x, 22, 11, 9);
      rect(g, "#fff0c0", x + 1, 23, 9, 7);
      rect(g, "#5a3a2c", x + 4, 24, 4, 6);
      rect(g, "#e8604c", x, 19, 11, 2);
    }
    wedge(g, "#d6aa6c", 27, 28, 3, 9, 7);
    rect(g, "#5a3a2c", 15, 38, 24, 9);
    for (let x = 16; x < 38; x += 5) rect(g, "#fff0c0", x, 38, 3, 3), rect(g, "#fff0c0", x + 1, 44, 3, 3);
  }, "#fff0c4", "#6fa06a"),
  snowman: () => paper(48, 60, (g) => {
    disc(g, "#eaf4ff", 24, 50, 18, 14);
    disc(g, "#cfe0f4", 30, 53, 11, 9);
    disc(g, "#f6fbff", 24, 27, 13, 12);
    rect(g, "#3c4470", 14, 6, 20, 10);
    rect(g, "#3c4470", 10, 14, 28, 3);
    rect(g, "#e8506a", 14, 12, 20, 3);
    rect(g, "#e8506a", 12, 37, 24, 4);
    rect(g, "#c83c58", 29, 39, 5, 11);
    for (const x of [18, 28]) rect(g, "#3c4470", x, 22, 3, 4);
    for (let i = 0; i < 10; i++) rect(g, "#ff9a3c", 23 + i, 27 + (i >> 2), 1, 4 - (i >> 2));
    smile(g, "#3c4470", 23, 33, 4);
    for (const y of [45, 51]) rect(g, "#3c4470", 23, y, 3, 3);
    line(g, "#8a5e4a", 8, 46, 1, 34, 2);
    line(g, "#8a5e4a", 40, 46, 45, 33, 2);
  }, "#ffffff", "#8894cc"),
  wheel: () => paper(64, 64, (g) => ferrisWheel(g, 32, 31, 25, 64, ["#e8506a", "#d88c5c", "#ffe28c"], ["#3fb0c4", "#ffc53d", "#e8506a", "#ffeac8"], ["#fff0c0"]), "#fff4d0", "#c47c48"),
  boiler: () => paper(56, 60, (g) => {
    rect(g, "#a8583c", 8, 20, 40, 40);
    disc(g, "#a8583c", 28, 20, 20, 10);
    rect(g, "#c87048", 8, 16, 14, 44);
    disc(g, "#c87048", 20, 18, 11, 8);
    rect(g, "#7c3c34", 40, 18, 8, 42);
    for (const y of [22, 54]) rect(g, "#ffc53d", 8, y, 40, 3);
    for (const x of [17, 33]) disc(g, "#5a2c34", x + 3, 32, 6), disc(g, "#ffe28c", x + 3, 32, 4), rect(g, "#5a2c34", x + 3, 31, 2, 4);
    rect(g, "#5a2c34", 16, 42, 26, 9);
    for (let x = 18; x < 41; x += 5) rect(g, "#ffb45e", x, 43, 3, 7);
    rect(g, "#7c3c34", 23, 2, 10, 10);
    rect(g, "#ffc53d", 21, 1, 14, 3);
  }, "#ffdca0", "#5c3050"),
};

export const hills = (T) => ({
  far(g, W, H) {
    wrap(g, W, (q) => {
      bumpy(q, T.far, W, H, H - 40, [[2, 5, 0], [5, 2, 1]]);
      mill(q, 120, H - 38, T.farShade, T.midShade, T.farShade);
      for (const x of [212, 226, 380, 454]) tree(q, x, H - 38, 6, [T.farShade, T.farShade, T.farShade], 5);
    });
    bumpy(g, T.farShade, W, H, H - 30, [[3, 4, 2], [7, 1.5, 0]]);
  },
  mid(g, W, H) {
    bumpy(g, T.mid, W, H, H - 47, [[2, 4, 1], [5, 2, 0]]);
    wrap(g, W, (q) => {
      for (const [x, r] of [[40, 9], [150, 8], [164, 10], [300, 9]]) tree(q, x, H - 44, r, [T.midShade, T.mid, T.midShade], 5);
      for (let x = 210; x < 262; x += 9) rect(q, T.midShade, x, H - 54, 3, 14);
      rect(q, T.midShade, 206, H - 50, 58, 2);
      rect(q, T.midShade, 206, H - 45, 58, 2);
    });
    bumpy(g, T.midShade, W, H, H - 38, [[3, 2, 2], [8, 1, 0]]);
  },
});
export const layerOf = (list, key, w, h) => () => {
  const c = canvas(w, h);
  list[key](c.getContext("2d"));
  return c;
};
