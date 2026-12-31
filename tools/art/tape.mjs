import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const GAME = process.env.WOB_GAME || "D:/projects/wordbombio-gamemodes/wob-park";
const [, , id, part, ...rest] = process.argv;
const opt = (name, or) => {
  const i = rest.indexOf(`--${name}`);
  return i < 0 ? or : rest[i + 1];
};
const n = Number(opt("n", 4));
const lag = Number(opt("lag", n === 4 ? 300 : 0));
const { startOf, buildLevel } = await import(pathToFileURL(path.join(GAME, "client/levels.js")).href);
const lv = startOf(id) + Number(part) - 1;
const { name } = buildLevel(lv, n);
const out = opt("out", `D:/temp/wobpark/film/${id}-${part}-n${n}.json`);
const home = `D:/temp/wobpark/film/take-${id}-${part}-n${n}-${path.resolve(GAME).replace(/\W+/g, "-")}`;
fs.mkdirSync(home, { recursive: true });
fs.cpSync(`${GAME}/test`, `${home}/test`, { recursive: true });
fs.writeFileSync(`${home}/package.json`, '{ "type": "module" }\n');
for (const dir of ["client", "src", "node_modules"]) if (!fs.existsSync(`${home}/${dir}`)) fs.symlinkSync(`${GAME}/${dir}`, `${home}/${dir}`, "junction");

const play = `${home}/test/play.ts`;
const cut = [
  ["  const p = new Pack(t, n, setup.lag);\n  try {", "  const p = new Pack(t, n, setup.lag);\n  tape(p, lv, n, setup);\n  try {"],
  ["  p.idle(400);\n  assert.ok(t.game.state.lv > lv", "  p.idle(400 + tail);\n  assert.ok(t.game.state.lv > lv"],
];
let text = fs.readFileSync(play, "utf8").replace(/\r\n/g, "\n");
for (const [from, to] of cut) {
  if (!text.includes(from)) throw new Error(`play.ts changed: ${from}`);
  text = text.replace(from, to);
}
fs.writeFileSync(play, `import { tail, tape } from "./tape.js";\n${text}`);
fs.writeFileSync(`${home}/test/tape.ts`, `
import { writeFileSync } from "node:fs";
import type { Pack, Setup } from "./play.js";
const env = process.env;
export const tail = 2000;
const round = (v: number) => Math.round(v * 1e4) / 1e4;
export function tape(p: Pack, lv: number, n: number, setup: Setup): void {
  if (lv !== Number(env.TAPE_LV) || n !== Number(env.TAPE_N) || (setup.lag ?? 0) !== Number(env.TAPE_LAG)) throw new Error("another take");
  const { world } = p.t.client(env.TAPE_WHO ?? "s1");
  const frames: unknown[] = [];
  let events: unknown[] = [];
  const last = new Map<number, string>();
  const seen = new Map<number, Record<string, number>>();
  let data = "";
  let state = "";
  let order = "";
  const full = (e: any) => {
    const f: Record<string, number> = {};
    for (const k in e.fields) f[k] = round(e.fields[k]);
    seen.set(e.id, f);
    return { id: e.id, kind: e.kind, owner: e.owner, mine: e.mine, parent: e.parent, x: round(e.x), y: round(e.y), tick: round(e.tick), fields: { ...f } };
  };
  const first = world.entities.map(full);
  world.on("add", (e) => events.push(["add", full(e)]));
  world.on("remove", (e) => events.push(["remove", e.id]));
  for (const kind of ["cue", "undo"] as const) world.on(kind, (c) => events.push([kind, c.entity.id, c.name, c.mine]));
  const frame = () => {
    const f: Record<string, unknown> = { n: round(p.t.game.now()), k: round(world.tick) };
    const d = JSON.stringify(world.data);
    if (d !== data) { data = d; f.d = JSON.parse(d); }
    const s = JSON.stringify(p.t.game.state);
    if (s !== state) { state = s; f.s = JSON.parse(s); }
    if (events.length) { f.v = events; events = []; }
    const o = world.entities.map((e) => e.id).join(" ");
    if (o !== order) { order = o; f.o = world.entities.map((e) => e.id); }
    const e: unknown[] = [];
    for (const q of world.entities) {
      const was = seen.get(q.id) ?? {};
      let diff: Record<string, number> | null = null;
      for (const k in q.fields) {
        const v = round(q.fields[k] ?? 0);
        if (was[k] !== v) { (diff ??= {})[k] = v; was[k] = v; }
      }
      seen.set(q.id, was);
      const row = [q.id, round(q.x), round(q.y), round(q.tick), q.parent];
      const key = row.slice(1).join(" ");
      if (!diff && last.get(q.id) === key) continue;
      last.set(q.id, key);
      e.push(diff ? [...row, diff] : row);
    }
    f.e = e;
    frames.push(f);
  };
  frame();
  p.frames.push(frame);
  process.on("exit", () => writeFileSync(env.TAPE_OUT ?? "", JSON.stringify({ lv, n, lag: setup.lag ?? 0, first, frames })));
}
`);
const plain = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const temp = "D:/temp/wobpark/tmp";
const t0 = Date.now();
const file = fs.existsSync(`${home}/test/${id}.test.ts`) ? id : "runner";
const run = spawnSync(process.execPath, ["--import", "tsx", "--test", "--test-reporter=tap", `--test-name-pattern=${plain}`, `test/${file}.test.ts`], {
  cwd: home, encoding: "utf8", timeout: 280000, maxBuffer: 1 << 28,
  env: { ...process.env, TEMP: temp, TMP: temp, TAPE_LV: String(lv), TAPE_N: String(n), TAPE_LAG: String(lag), TAPE_OUT: out, TAPE_WHO: opt("who", "s1") },
});
if (!fs.existsSync(out) || fs.statSync(out).mtimeMs < t0) {
  console.log(`no take of ${name} with ${n} at ${lag} ms\n${run.stdout.split("\n").filter((l) => /not ok|error:|Error/.test(l)).slice(0, 12).join("\n")}`);
  process.exit(1);
}
const said = run.stdout.split("\n").filter((l) => /error:/.test(l) && !/another take/.test(l)).slice(0, 4);
const { frames } = JSON.parse(fs.readFileSync(out, "utf8"));
console.log(`${out}: ${name} with ${n} at ${lag} ms, ${((frames.length * 16) / 1000).toFixed(0)} s, ${(fs.statSync(out).size / 1e6).toFixed(1)} MB, taken in ${((Date.now() - t0) / 1000).toFixed(0)} s${said.length ? `\nthe run failed: ${said.join(" ")}` : ""}`);
