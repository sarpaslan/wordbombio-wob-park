const fs = require("fs");
const http = require("http");
const path = require("path");
const puppeteer = require("D:/projects/wordbomb/scripts/node_modules/puppeteer-core");
const { findChrome } = require("D:/projects/wordbomb/scripts/lib/bake.cjs");

const id = process.argv[2] || "temple";
const file = process.argv[3] || `D:/temp/wobpark/looks/sheet-${id}.png`;
const game = process.argv[4] || "D:/projects/wordbombio-gamemodes/wob-park";
const roots = { "/gen/": `${__dirname}/`, "/game/": `${path.join(game, "client")}/` };
const server = http.createServer((req, res) => {
  const url = req.url.split("?")[0];
  if (url === "/") return res.writeHead(200, { "content-type": "text/html" }).end('<!doctype html><script type="module" src="/gen/sheet-page.js"></script>');
  const pre = Object.keys(roots).find((p) => url.startsWith(p));
  const at = pre && roots[pre] + url.slice(pre.length);
  if (!at || !fs.existsSync(at)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": "text/javascript" });
  fs.createReadStream(at).pipe(res);
});

server.listen(0, "127.0.0.1", async () => {
  const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, args: ["--mute-audio", "--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage();
  page.on("console", (m) => /404/.test(m.text()) || console.log(m.text()));
  const failed = new Promise((_, no) => page.on("pageerror", no));
  try {
    await page.goto(`http://127.0.0.1:${server.address().port}/?id=${id}`);
    await Promise.race([page.waitForFunction("window.sheet", { timeout: 60000 }), failed]);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, Buffer.from((await page.evaluate(() => window.sheet)).split(",")[1], "base64"));
    console.log(file);
  } catch (e) {
    console.error(e.stack || e.message);
    process.exitCode = 1;
  }
  await browser.close();
  server.close();
});
