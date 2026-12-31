import { spawn, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";

const require = createRequire(import.meta.url);
const puppeteer = require("D:/projects/wordbomb/scripts/node_modules/puppeteer-core");
const { findChrome } = require("D:/projects/wordbomb/scripts/lib/bake.cjs");

const GAME = process.env.WOB_GAME || "D:/projects/wordbombio-gamemodes/wob-park";
const [, , id, part, ...rest] = process.argv;
const opt = (name, or) => {
  const i = rest.indexOf(`--${name}`);
  return i < 0 ? or : rest[i + 1];
};
const n = Number(opt("n", 4));
const wait = Number(opt("wait", 1600));
const spots = (opt("at", "") || "").split(" ").filter(Boolean).map((s) => s.split(","));
const beats = (opt("beat", "") || "").split(" ").filter(Boolean).map(Number);
const roll = (opt("roll", "") || "").split("-").filter(Boolean).map(Number);
const run = beats.length > 0 || roll.length > 0;
const phone = rest.includes("--phone");
const [w, h] = (opt("size", phone ? "390x844" : "1280x720")).split("x").map(Number);
const out = opt("out", "D:/temp/wobpark/looks");
const home = `D:/temp/wobpark/look/${process.env.WOB_GAME ? "own-" : ""}${id}-${part}`;
const tmp = "D:/temp/wobpark/tmp";
const env = { ...process.env, TEMP: tmp, TMP: tmp };

const { startOf } = await import(pathToFileURL(path.join(GAME, "client/levels.js")).href);
const lv = startOf(id) + Number(part) - 1;
fs.mkdirSync(home, { recursive: true });
fs.mkdirSync(out, { recursive: true });
const old = rest.includes("--keep") && fs.existsSync(`${home}/client/art/level-${lv}.webp`);
fs.cpSync(`${GAME}/client`, `${home}/client`, { recursive: true, filter: (f) => !/[\\/]sounds([\\/]|$)/.test(f) && !(old && /[\\/]art([\\/]|$)/.test(f)) });
fs.copyFileSync(`${GAME}/preview.js`, `${home}/preview.js`);
fs.writeFileSync(`${home}/package.json`, '{ "type": "module" }\n');
if (!fs.existsSync(`${home}/node_modules`)) fs.symlinkSync(`${GAME}/node_modules`, `${home}/node_modules`, "junction");
if (!old) {
  const bake = spawnSync(process.execPath, [path.join(import.meta.dirname, "bake.cjs"), home, `${home}/client/art`, String(lv)], { env, encoding: "utf8" });
  const said = `${bake.stdout}${bake.stderr}`.split("\n").filter((l) => /warning|rror/.test(l) && !new RegExp("no track|no scenery").test(l));
  if (said.length) console.log(said.slice(0, 20).join("\n"));
  if (bake.status) process.exit(1);
  const size = fs.statSync(`${home}/client/art/level-${lv}.webp`).size;
  console.log(`level image ${(size / 1024).toFixed(0)} KB`);
}
const port = await new Promise((ok) => {
  const s = net.createServer().listen(0, "127.0.0.1", () => {
    const { port } = s.address();
    s.close(() => ok(port));
  });
});
const server = spawn(process.execPath, [`${GAME}/node_modules/@wordbombio/sdk/dist/cli.js`, "preview", "client", "--host", "preview.js", "--port", String(port), "--players", String(Math.max(n, 2)), ...(run ? [] : ["--still"])], { cwd: home, env, stdio: "pipe" });
let log = "";
server.stdout.on("data", (d) => (log += d));
server.stderr.on("data", (d) => (log += d));
for (let i = 0; i < 100; i++) {
  if (await fetch(`http://127.0.0.1:${port}/`).then((r) => r.ok, () => false)) break;
  if (server.exitCode !== null || i === 99) {
    console.log(`the preview did not start: ${log}`);
    process.exit(1);
  }
  await new Promise((r) => setTimeout(r, 100));
}
const browser = await puppeteer.launch({
  executablePath: findChrome(), headless: true, env,
  args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio", `--window-size=${w},${h}`],
});
try {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: phone ? 2 : 1, hasTouch: phone, isMobile: phone });
  await page.evaluateOnNewDocument(() => { Element.prototype.requestPointerLock = () => Promise.resolve(); });
  page.on("pageerror", (e) => console.log("page error:", String(e).slice(0, 300)));
  page.on("console", (m) => { if (m.type() === "error" && !/404|Failed to load|decode/.test(m.text())) console.log("console:", m.text().slice(0, 300)); });
  if (run) {
    await page.evaluateOnNewDocument(() => {
      let wb;
      Object.defineProperty(window, "wb", {
        configurable: true,
        get: () => wb,
        set(v) {
          wb = v;
          const make = v.world.bind(v);
          v.world = async (def) => {
            const world = await make(def);
            const { beatAt, clockOf, levelOf } = await import("/world.js");
            let want = [];
            let shots = [];
            window.pilot = {
              beat: () => (world.data ? beatAt(levelOf(world.data), clockOf(world.data, world.tick)) : -99),
              roll(from, to, wide) {
                want = [];
                shots = [];
                for (let b = from; b < to; b += 0.5) want.push(b);
                window.pilot.wide = wide;
              },
              left: () => want.length,
              sheet(cols) {
                const [w, h] = [shots[0].c.width, shots[0].c.height];
                const c = document.createElement("canvas");
                c.width = w * cols;
                c.height = Math.ceil(shots.length / cols) * h;
                const g = c.getContext("2d");
                shots.forEach((s, i) => {
                  const [x, y] = [(i % cols) * w, Math.floor(i / cols) * h];
                  g.drawImage(s.c, x, y);
                  g.fillStyle = "#000000";
                  g.fillRect(x, y, 58, 18);
                  g.fillStyle = "#ffffff";
                  g.font = "bold 14px sans-serif";
                  g.fillText(String(s.b), x + 6, y + 14);
                  g.strokeStyle = "#000000";
                  g.strokeRect(x, y, w, h);
                });
                return c.toDataURL("image/png");
              },
            };
            setInterval(() => {
              if (!world.data) return;
              const L = levelOf(world.data);
              const b = window.pilot.beat();
              world.input.set("jump", L.way.some(([at, hold]) => b >= at && b < at + hold));
            }, 4);
            const look = () => {
              requestAnimationFrame(look);
              if (!want.length || window.pilot.beat() < want[0]) return;
              const from = document.getElementById("park");
              const c = document.createElement("canvas");
              c.width = window.pilot.wide;
              c.height = Math.round((from.height / from.width) * c.width);
              c.getContext("2d").drawImage(from, 0, 0, c.width, c.height);
              shots.push({ b: want.shift(), c });
            };
            requestAnimationFrame(look);
            return world;
          };
        },
      });
    });
    const open = (b) => page.goto(`http://127.0.0.1:${port}/?lv=${lv}&n=${n}&beat=${b}`, { waitUntil: "load" });
    const name = `${id}-n${n}${phone ? "-phone" : ""}`;
    for (const b of beats) {
      await open(b - 5);
      await page.waitForFunction((at) => window.pilot && window.pilot.beat() >= at, { polling: "raf", timeout: 20000 }, b);
      const file = `${out}/${name}-b${b}.png`;
      await page.screenshot({ path: file });
      console.log(file);
    }
    if (roll.length) {
      const [from, to] = roll;
      await open(from - 5);
      await page.waitForFunction(() => window.pilot && window.pilot.beat() > -50, { polling: "raf", timeout: 20000 });
      await page.evaluate((a, b, wide) => window.pilot.roll(a, b, wide), from, to, phone ? 260 : 480);
      await page.waitForFunction(() => window.pilot.left() === 0, { polling: 100, timeout: 90000 });
      const url = await page.evaluate((cols) => window.pilot.sheet(cols), phone ? 8 : 4);
      const file = `${out}/${name}-roll-${from}-${to}.png`;
      fs.writeFileSync(file, Buffer.from(url.slice(url.indexOf(",") + 1), "base64"));
      console.log(file);
    }
  }
  for (const [i, spot] of (run ? [] : spots.length ? spots : [[]]).entries()) {
    const [x, y] = spot;
    await page.goto(`http://127.0.0.1:${port}/?lv=${lv}&n=${n}${x === undefined ? "" : `&x=${x}&y=${y}`}`, { waitUntil: "load" });
    await new Promise((r) => setTimeout(r, wait));
    const file = `${out}/${id}-${part}-n${n}${phone ? "-phone" : ""}-${i + 1}.png`;
    await page.screenshot({ path: file });
    console.log(file);
  }
} finally {
  await browser.close();
  server.kill();
}
process.exit(0);
