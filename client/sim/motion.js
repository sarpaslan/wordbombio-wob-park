import { PHYS } from "../levels/kit.js";

const { TICK } = PHYS;

const wrap = (v, p) => ((v % p) + p) % p;

export function frozen(data, tick) {
  return !data || tick < (data.at || 0);
}

export function clockOf(data, tick) {
  if (!data) return tick;
  return tick - ((frozen(data, tick) ? data.was : data.at) || 0);
}

export function pathAt(m, clock, out) {
  const path = m.path;
  const legs = path.length - 1;
  const t = (wrap(clock / TICK + (m.at || 0), m.period) / m.period) * legs;
  const i = Math.min(legs - 1, Math.floor(t));
  const f = t - i;
  const a = path[i];
  const b = path[i + 1];
  const s = f * f * (3 - 2 * f);
  out.x = m.x + a[0] + (b[0] - a[0]) * s;
  out.y = m.y + a[1] + (b[1] - a[1]) * s;
  return out;
}

export const STOMP = { shake: 0.5, slam: 0.6, down: 0.65, rise: 0.78 };

export function stompAt(s, clock) {
  const p = wrap(clock / TICK + s.at, s.period) / s.period;
  if (p < STOMP.slam) return 0;
  if (p < STOMP.down) {
    const f = (p - STOMP.slam) / (STOMP.down - STOMP.slam);
    return s.drop * f * f;
  }
  if (p < STOMP.rise) return s.drop;
  return s.drop * (1 - (p - STOMP.rise) / (1 - STOMP.rise));
}

export function stompPhase(s, clock) {
  return wrap(clock / TICK + s.at, s.period) / s.period;
}

const RAMP = 0.35;

export function gustAt(z, clock) {
  if (!z.period) return 1;
  const t = wrap(clock / TICK + z.at, z.period);
  if (t >= z.on) return 0;
  return Math.min(1, t / RAMP, (z.on - t) / RAMP);
}

export function frostAt(z, clock) {
  return !z.period || wrap(clock / TICK + z.at, z.period) < z.on;
}

export function chaseAt(c, clock, out) {
  const t = clock / TICK;
  const pts = c.points;
  let i = 0;
  while (i < pts.length - 1 && pts[i + 1][0] <= t) i++;
  const a = pts[i];
  const b = pts[Math.min(i + 1, pts.length - 1)];
  const f = b[0] > a[0] ? Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))) : 0;
  if (c.kind === "tide") {
    out.x = 0;
    out.y = a[1] + (b[1] - a[1]) * f;
  } else {
    out.x = a[1] + (b[1] - a[1]) * f;
    out.y = a[2] + (b[2] - a[2]) * f;
  }
  return out;
}

export const LOOK = { far: 11, high: 4.5 };

export function sees(L, dx, dy, left, gx, gy, far = LOOK.far, high = LOOK.high) {
  const ey = dy - 1.05;
  const ddx = gx - dx;
  if (left ? ddx > 0.2 : ddx < -0.2) return false;
  if (Math.abs(ddx) > far || Math.abs(gy - ey) > high) return false;
  for (let i = 1; i < 8; i++) {
    const t = i / 8;
    const px = dx + ddx * t;
    const py = ey + (gy - ey) * t;
    for (const s of L.solids) if (px > s.x && px < s.x + s.w && py > s.y && py < s.y + s.h) return false;
  }
  return true;
}

export function napAt(L, x, y) {
  for (const z of L.naps) if (x > z.x && x < z.x + z.w && y > z.y - 8 && y < z.y + 0.5) return true;
  return false;
}
