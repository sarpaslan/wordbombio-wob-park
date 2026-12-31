const http = require("http");
const fs = require("fs");
const path = require("path");
const puppeteer = require("D:/projects/wordbomb/scripts/node_modules/puppeteer-core");
const { findChrome, writeLosslessWebp } = require("D:/projects/wordbomb/scripts/lib/bake.cjs");

const HOME = "D:/projects/wordbombio-gamemodes/wob-park";
const [game, out, only] = process.argv.slice(2);
if (!game) {
  console.error("node bake.cjs game                  bake into the game folder\nnode bake.cjs <game folder> <out> [show]  bake somewhere else");
  process.exit(1);
}
const GAME = game === "game" ? HOME : game;
const OUT = out || path.join(GAME, "client", "art");
const ONLY = only || "";
const roots = { "/gen/": __dirname + "/", "/game/": path.join(GAME, "client") + "/" };
const server = http.createServer((req, res) => {
  const url = req.url.split("?")[0];
  if (url === "/") {
    res.writeHead(200, { "content-type": "text/html" });
    return res.end('<!doctype html><script type="module" src="/gen/bake-page.js"></script>');
  }
  const pre = Object.keys(roots).find((p) => url.startsWith(p));
  const file = pre && roots[pre] + url.slice(pre.length);
  if (!file || !fs.existsSync(file)) {
    res.writeHead(404);
    return res.end();
  }
  res.writeHead(200, { "content-type": "text/javascript" });
  fs.createReadStream(file).pipe(res);
});

server.listen(0, "127.0.0.1", async () => {
  const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, args: ["--mute-audio", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--disable-software-rasterizer"] });
  process.on("exit", () => browser.process()?.kill());
  const page = await browser.newPage();
  const failed = new Promise((_, reject) => page.on("pageerror", reject));
  failed.catch(() => {});
  await page.goto(`http://127.0.0.1:${server.address().port}/${ONLY ? `?only=${ONLY}` : ""}`);
  const baked = await Promise.race([page.waitForFunction("window.baked", { timeout: 120000 }), failed])
    .then(() => page.evaluate(() => window.baked))
    .catch((e) => {
      console.error(e.stack || e.message);
      process.exitCode = 1;
      return null;
    });
  console.log(await page.evaluate(() => {
    const gl = document.createElement("canvas").getContext("webgl");
    const info = gl && gl.getExtension("WEBGL_debug_renderer_info");
    return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "no graphics card";
  }));
  await browser.close();
  server.close();
  if (!baked) return;
  for (const w of baked.warnings) console.log("warning:", w);
  fs.mkdirSync(OUT, { recursive: true });
  const old = fs.readdirSync(OUT).filter((f) => /^(atlas-\d+|show-[\w-]+|level-\d+|font)\.(png|webp)$/.test(f));
  let total = 0;
  for (const [name, url] of Object.entries(baked.files)) {
    const raw = Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
    await writeLosslessWebp(path.join(OUT, name), raw);
    const { size } = fs.statSync(path.join(OUT, name));
    total += size;
    console.log(name, size);
    if (name.startsWith("show-") && size > 60 * 1024) console.log(`warning: ${name} has ${Math.round(size / 1024)} KB, a show gets 60`);
  }
  const json = JSON.stringify(baked.atlas);
  fs.writeFileSync(path.join(OUT, "atlas.json"), json);
  for (const f of old) if (!baked.files[f]) fs.rmSync(path.join(OUT, f));
  console.log("atlas.json", json.length, "total", total + json.length);
});
