import { COLORS } from "./sprites.js";

const tags = new Map();
let height = 0;

function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * k);
  const g = Math.round(((n >> 8) & 255) * k);
  const b = Math.round((n & 255) * k);
  return `rgb(${r},${g},${b})`;
}

function render(t) {
  const h = height;
  const pad = Math.round(h * 0.18);
  const av = h - pad * 2;
  const font = Math.max(9, Math.round(h * 0.5));
  const c = t.canvas;
  const g = c.getContext("2d");
  g.font = `700 ${font}px system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif`;
  const name = t.name.length > 18 ? `${t.name.slice(0, 17)}...` : t.name;
  const tw = Math.ceil(g.measureText(name).width);
  const w = pad + av + pad + tw + pad + 2;
  c.width = w;
  c.height = h + Math.round(h * 0.3);
  g.font = `700 ${font}px system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif`;
  g.textBaseline = "middle";
  const edge = Math.max(2, Math.round(h * 0.09));
  const col = COLORS[t.slot % COLORS.length];
  g.fillStyle = t.mine ? "#ffffff" : col;
  roundRect(g, 0, 0, w, h, Math.round(h * 0.28));
  g.fill();
  g.fillStyle = "rgba(29,31,51,0.92)";
  roundRect(g, edge, edge, w - edge * 2, h - edge * 2, Math.round(h * 0.2));
  g.fill();
  const tip = Math.round(h * 0.3);
  g.fillStyle = t.mine ? "#ffffff" : col;
  g.beginPath();
  g.moveTo(w / 2 - tip, h - 1);
  g.lineTo(w / 2 + tip, h - 1);
  g.lineTo(w / 2, h + tip - 1);
  g.closePath();
  g.fill();
  const ax = pad;
  const ay = pad;
  g.fillStyle = shade(col, 0.75);
  roundRect(g, ax, ay, av, av, Math.round(av * 0.3));
  g.fill();
  if (t.img && t.img.complete && t.img.naturalWidth > 0) {
    g.save();
    roundRect(g, ax, ay, av, av, Math.round(av * 0.3));
    g.clip();
    const s = Math.max(av / t.img.naturalWidth, av / t.img.naturalHeight);
    const iw = t.img.naturalWidth * s;
    const ih = t.img.naturalHeight * s;
    g.imageSmoothingEnabled = true;
    g.drawImage(t.img, ax + (av - iw) / 2, ay + (av - ih) / 2, iw, ih);
    g.restore();
  } else {
    g.fillStyle = "#1d1f33";
    g.font = `800 ${Math.round(av * 0.6)}px system-ui, sans-serif`;
    g.textAlign = "center";
    g.fillText(Array.from(t.name)[0] || "?", ax + av / 2, ay + av / 2 + 1);
    g.textAlign = "left";
    g.font = `700 ${font}px system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif`;
  }
  g.fillStyle = "#ffffff";
  g.fillText(name, ax + av + pad, h / 2 + 1);
  t.w = w;
  t.h = h;
  t.dirty = false;
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.lineTo(x + w - r, y);
  g.quadraticCurveTo(x + w, y, x + w, y + r);
  g.lineTo(x + w, y + h - r);
  g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  g.lineTo(x + r, y + h);
  g.quadraticCurveTo(x, y + h, x, y + h - r);
  g.lineTo(x, y + r);
  g.quadraticCurveTo(x, y, x + r, y);
  g.closePath();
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
