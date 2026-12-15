const MAX = 320;

const px = new Float32Array(MAX);
const py = new Float32Array(MAX);
const vx = new Float32Array(MAX);
const vy = new Float32Array(MAX);
const life = new Float32Array(MAX);
const age = new Float32Array(MAX);
const grav = new Float32Array(MAX);
const size = new Uint8Array(MAX);
const color = new Array(MAX).fill("#ffffff");
let count = 0;

let seed = 1;
function rnd() {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff;
  return seed / 0x7fffffff;
}

export function emit(x, y, n, spec) {
  for (let i = 0; i < n; i++) {
    if (count >= MAX) return;
    const k = count++;
    const a = spec.angle + (rnd() - 0.5) * spec.spread;
    const s = spec.speed * (0.5 + rnd() * 0.7);
    px[k] = x + (rnd() - 0.5) * (spec.jitter || 0);
    py[k] = y + (rnd() - 0.5) * (spec.jitter || 0);
    vx[k] = Math.cos(a) * s;
    vy[k] = Math.sin(a) * s;
    life[k] = spec.life * (0.7 + rnd() * 0.6);
    age[k] = 0;
    grav[k] = spec.gravity || 0;
    size[k] = spec.size || 1;
    color[k] = spec.colors[Math.floor(rnd() * spec.colors.length)];
  }
}

export function step(dt) {
  const s = dt / 1000;
  let i = 0;
  while (i < count) {
    age[i] += dt;
    if (age[i] >= life[i]) {
      count--;
      px[i] = px[count];
      py[i] = py[count];
      vx[i] = vx[count];
      vy[i] = vy[count];
      life[i] = life[count];
      age[i] = age[count];
      grav[i] = grav[count];
      size[i] = size[count];
      color[i] = color[count];
      continue;
    }
    vy[i] += grav[i] * s;
    vx[i] *= 1 - Math.min(1, 1.5 * s);
    px[i] += vx[i] * s;
    py[i] += vy[i] * s;
    i++;
  }
}

export function draw(g, S, camX, camY, w, h) {
  for (let i = 0; i < count; i++) {
    const z = size[i] * S * (age[i] > life[i] * 0.6 ? 0.5 : 1);
    const sx = Math.round(px[i] * S) - camX;
    const sy = Math.round(py[i] * S) - camY;
    if (sx < -z || sy < -z || sx > w || sy > h) continue;
    g.fillStyle = color[i];
    g.fillRect(sx, sy, Math.max(1, Math.round(z)), Math.max(1, Math.round(z)));
  }
}

export function clear() {
  count = 0;
}

export const DUST = { angle: -Math.PI / 2, spread: 2.4, speed: 22, life: 380, gravity: 30, size: 1, jitter: 6, colors: ["#f3ead8", "#d9cbb0", "#ffffff"] };
export const SPARK = { angle: -Math.PI / 2, spread: Math.PI * 2, speed: 60, life: 520, gravity: 40, size: 1, jitter: 2, colors: ["#fff3a3", "#ffd34d", "#ffffff"] };
export const CONFETTI = { angle: -Math.PI / 2, spread: 1.4, speed: 120, life: 1500, gravity: 90, size: 2, jitter: 4, colors: ["#ff6b6b", "#ffd34d", "#7be495", "#7eb6ff", "#c3a2ff", "#ff9ed2"] };
export const FIREWORK = { angle: 0, spread: Math.PI * 2, speed: 90, life: 1100, gravity: 35, size: 1, jitter: 1, colors: ["#ffd34d"] };
export const SPLASH = { angle: -Math.PI / 2, spread: 1.6, speed: 70, life: 600, gravity: 160, size: 1, jitter: 6, colors: ["#e6f8ff", "#6cc7e6", "#ffffff"] };
export const POOF = { angle: -Math.PI / 2, spread: Math.PI * 2, speed: 40, life: 500, gravity: -10, size: 2, jitter: 6, colors: ["#ffffff", "#e8ecf2", "#c9cfdc"] };
export const FIREFLY = { angle: -Math.PI / 2, spread: Math.PI * 2, speed: 6, life: 2600, gravity: -2, size: 1, jitter: 40, colors: ["#fff3a3", "#c8ffb0"] };
