import { COLORS, dogSheet } from "./sprites.js";
import { INK } from "./art.js";

const tags = new Map();
let height = 0;

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif';
const FACE = [3, 1, 12, 12];

function notched(g, x, y, w, h, u) {
  g.fillRect(x + u, y, w - u * 2, h);
  g.fillRect(x, y + u, w, h - u * 2);
}

function render(t) {
  const u = Math.max(2, Math.round(height / 8));
  const H = u * 8;
  const av = u * 6;
  const font = Math.round(u * 4.4);
  const c = t.canvas;
  const g = c.getContext("2d");
  g.font = `700 ${font}px ${FONT}`;
  const name = t.name.length > 18 ? `${t.name.slice(0, 17)}...` : t.name;
  const tw = Math.ceil(g.measureText(name).width);
  const w = u + av + u * 2 + tw + u * 3;
  c.width = w;
  c.height = H + u * 2;
  const col = COLORS[t.slot % COLORS.length];
  g.fillStyle = col;
  notched(g, 0, 0, w, H, u);
  const mid = Math.round(w / 2 / u) * u;
  g.fillRect(mid - u * 2, H, u * 4, u);
  g.fillRect(mid - u, H + u, u * 2, u);
  g.fillStyle = INK;
  notched(g, u, u, w - u * 2, H - u * 2, u);
  g.fillRect(mid - u, H - u, u * 2, u);
  g.fillRect(mid - u, H, u * 2, u);
  const ax = u;
  const ay = u;
  g.fillStyle = col;
  g.fillRect(ax, ay, av, av);
  if (t.img && t.img.complete && t.img.naturalWidth > 0) {
    const s = Math.max(av / t.img.naturalWidth, av / t.img.naturalHeight);
    const iw = t.img.naturalWidth * s;
    const ih = t.img.naturalHeight * s;
    g.save();
    g.beginPath();
    g.rect(ax, ay, av, av);
    g.clip();
    g.imageSmoothingEnabled = true;
    g.drawImage(t.img, ax + (av - iw) / 2, ay + (av - ih) / 2, iw, ih);
    g.restore();
  } else {
    const k = Math.max(1, Math.floor(av / FACE[2]));
    const fw = FACE[2] * k;
    const fh = FACE[3] * k;
    g.imageSmoothingEnabled = false;
    g.drawImage(dogSheet(col).canvas, FACE[0], FACE[1], FACE[2], FACE[3], ax + Math.round((av - fw) / 2), ay + Math.round((av - fh) / 2), fw, fh);
  }
  g.fillStyle = INK;
  g.fillRect(ax, ay, u, u);
  g.fillRect(ax + av - u, ay, u, u);
  g.fillRect(ax, ay + av - u, u, u);
  g.fillRect(ax + av - u, ay + av - u, u, u);
  g.font = `700 ${font}px ${FONT}`;
  g.textBaseline = "middle";
  g.fillStyle = "#ffffff";
  g.fillText(name, ax + av + u * 2, H / 2 + Math.round(u / 3));
  t.w = w;
  t.h = H;
  t.dirty = false;
}

export function setTagHeight(h) {
  const next = Math.max(14, Math.round(h));
  if (next === height) return;
  height = next;
  for (const t of tags.values()) t.dirty = true;
}

export function tagFor(sid, slot, mine) {
  let t = tags.get(sid);
  if (!t) {
    t = { sid, name: "", slot, mine, img: null, asked: -1e9, canvas: document.createElement("canvas"), w: 0, h: 0, dirty: true };
    tags.set(sid, t);
  }
  const wb = window.wb;
  const name = (wb.player && wb.player(sid)?.name) || "Pup";
  if (name !== t.name || slot !== t.slot || mine !== t.mine) {
    t.name = name;
    t.slot = slot;
    t.mine = mine;
    t.dirty = true;
  }
  const now = performance.now();
  if (!t.img && now - t.asked > 6000 && typeof wb.avatar === "function") {
    t.asked = now;
    Promise.resolve(wb.avatar(sid))
      .then((url) => {
        if (!url) return;
        const img = new Image();
        img.onload = () => {
          t.img = img;
          t.dirty = true;
        };
        img.src = url;
      })
      .catch(() => {});
  }
  if (t.dirty && height > 0) render(t);
  return t;
}

export function forget(keep) {
  for (const sid of tags.keys()) if (!keep.has(sid)) tags.delete(sid);
}
