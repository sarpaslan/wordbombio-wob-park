import { spawn, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import fs from "node:fs";
import http from "node:http";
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
const fps = Number(opt("fps", 30));
const phone = rest.includes("--phone");
const [w, h] = opt("size", phone ? "390x844" : "1280x720").split("x").map(Number);
const room = "D:/temp/wobpark/film";
const out = opt("out", `${room}/${id}-${part}-n${n}${phone ? "-phone" : ""}.mp4`);
const tmp = "D:/temp/wobpark/tmp";
const env = { ...process.env, TEMP: tmp, TMP: tmp };
const { startOf, buildLevel } = await import(pathToFileURL(path.join(GAME, "client/levels.js")).href);
const lv = startOf(id) + Number(part) - 1;
const L = buildLevel(lv, n);
const tape = L.song ? null : opt("tape", `${room}/${id}-${part}-n${n}.json`);
const beats = opt("beats", "-1-").split("-");
const long = tape ? (JSON.parse(fs.readFileSync(tape, "utf8")).frames.length * 16) / 1000 : 0;
const skip = Number(opt("from", 0));
const secs = Number(opt("secs", tape ? long - skip : 12));

const home = `${room}/${id}-${part}${opt("tag", "")}`;
fs.mkdirSync(home, { recursive: true });
const old = rest.includes("--keep") && fs.existsSync(`${home}/client/art/level-${lv}.webp`);
fs.cpSync(`${GAME}/client`, `${home}/client`, { recursive: true, filter: (f) => !(old && /[\\/]art([\\/]|$)/.test(f)) });
fs.copyFileSync(`${GAME}/preview.js`, `${home}/preview.js`);
fs.writeFileSync(`${home}/package.json`, '{ "type": "module" }\n');
if (tape) fs.copyFileSync(tape, `${home}/client/tape.json`);
if (!fs.existsSync(`${home}/node_modules`)) fs.symlinkSync(`${GAME}/node_modules`, `${home}/node_modules`, "junction");
if (!old) {
  const bake = spawnSync(process.execPath, [path.join(import.meta.dirname, "bake.cjs"), home, `${home}/client/art`, String(lv)], { env, encoding: "utf8" });
  if (bake.status) {
    console.log(`${bake.stdout}${bake.stderr}`.split("\n").filter((l) => /rror/.test(l)).slice(0, 12).join("\n"));
    process.exit(1);
  }
}

const free = () =>
  new Promise((ok) => {
    const s = net.createServer().listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => ok(port));
    });
  });
const parts = {};
const inbox = http.createServer((req, res) => {
  const name = req.url.slice(1);
  const file = fs.createWriteStream(`${home}/${name}.raw`);
  req.pipe(file);
  file.on("finish", () => {
    parts[name] = `${home}/${name}.raw`;
    res.writeHead(200, { "Access-Control-Allow-Origin": "*" });
    res.end("ok");
  });
});
const mail = await free();
inbox.listen(mail, "127.0.0.1");
const port = await free();
const server = spawn(process.execPath, [`${GAME}/node_modules/@wordbombio/sdk/dist/cli.js`, "preview", "client", "--host", "preview.js", "--port", String(port), "--players", String(tape ? 8 : Math.max(n, 2))], { cwd: home, env, stdio: "pipe" });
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
  executablePath: findChrome(), headless: true, env, protocolTimeout: 600000,
  args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio", `--window-size=${w},${h}`],
});
try {
  const t0 = Date.now();
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: phone ? 2 : 1, hasTouch: phone, isMobile: phone });
  page.on("pageerror", (e) => console.log("page error:", String(e).slice(0, 300)));
  page.on("console", (m) => { if (m.type() === "error" && !/404|Failed to load|decode/.test(m.text())) console.log("console:", m.text().slice(0, 300)); });
  await page.evaluateOnNewDocument(`window.FILM = ${JSON.stringify({ tape: !!tape, secs: secs + skip, skip, rate: Number(opt("rate", 9)) * 1e6 })};\n${fs.readFileSync(path.join(import.meta.dirname, "film-page.js"), "utf8")}`);
  const start = Number(beats[0] || beats[1] * -1 || 0);
  await page.goto(`http://127.0.0.1:${port}/?lv=${lv}&n=${n}${tape ? "" : `&beat=${start - 5}`}`, { waitUntil: "load" });
  if (tape) await page.waitForFunction(() => window.film.ready(), { polling: 50, timeout: 30000 });
  else await page.waitForFunction((b) => window.film.beat() >= b, { polling: 20, timeout: 30000 }, start - 1);
  await page.mouse.click(w / 2, 40);
  await page.waitForFunction(() => window.film.loaded(), { polling: 50, timeout: 30000 });
  await new Promise((r) => setTimeout(r, 200));
  const said = await page.evaluate((c, f, u) => window.film.shoot(c, f, u), Math.round(secs * fps), fps, `http://127.0.0.1:${mail}`);
  if (rest.includes("--tell")) console.log(JSON.stringify(await page.evaluate(() => window.film.told)));
  if (opt("ask")) console.log(await page.evaluate(opt("ask")));
  for (const line of said.lost) console.log(line);
  const mux = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "h264", "-r", String(fps), "-i", parts.video, "-f", "f32le", "-ar", "48000", "-ac", "2", "-i", parts.sound, "-filter:a", `volume=${opt("gain", 3)},alimiter=limit=0.9`, "-c:v", "libx264", "-preset", "veryfast", "-crf", opt("crf", "23"), "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", "-shortest", out], { env, encoding: "utf8" });
  if (mux.status) console.log(mux.stderr);
  console.log(`${out}: ${said.frames} frames of ${said.size}, ${(fs.statSync(out).size / 1e6).toFixed(1)} MB, filmed in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  const every = Number(opt("sheet", 0));
  if (every) {
    const sheet = out.replace(/\.mp4$/, ".png");
    const cols = phone ? 8 : 4;
    const many = Math.min(40, Math.ceil(secs / every));
    spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", out, "-vf", `fps=1/${every}:round=up,scale=${phone ? 240 : 480}:-1:flags=area,tile=${cols}x${Math.ceil(many / cols)}`, "-frames:v", "1", sheet], { env });
    console.log(sheet);
  }
} finally {
  await browser.close();
  server.kill();
  inbox.close();
}
process.exit(0);
