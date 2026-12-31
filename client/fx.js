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

const BITS = 40;
const bits = [];
for (let i = 0; i < BITS; i++) bits.push({ img: null, x: 0, y: 0, vx: 0, vy: 0, age: 1e9 });
let nextBit = 0;

export function toss(img, x, y, dx, dy) {
  const b = bits[nextBit++ % BITS];
  b.img = img;
  b.x = x;
  b.y = y;
  b.vx = dx;
  b.vy = dy;
  b.age = 0;
}

export function drawBits(blit) {
  for (const b of bits) if (b.age < 1100) blit(b.img, b.x - b.img.width / 2, b.y - b.img.height / 2);
}

export function step(dt) {
  const s = dt / 1000;
  for (const b of bits) {
    if (b.age >= 1100) continue;
    b.age += dt;
    b.vy += 260 * s;
    b.x += b.vx * s;
    b.y += b.vy * s;
  }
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
  for (const b of bits) b.age = 1e9;
}

export const DUST = { angle: -Math.PI / 2, spread: 2.4, speed: 22, life: 380, gravity: 30, size: 1, jitter: 6, colors: ["#f3ead8", "#d9cbb0", "#ffffff"] };
export const SPARK = { angle: -Math.PI / 2, spread: Math.PI * 2, speed: 60, life: 520, gravity: 40, size: 1, jitter: 2, colors: ["#fff3a3", "#ffd34d", "#ffffff"] };
export const CONFETTI = { angle: -Math.PI / 2, spread: 1.4, speed: 120, life: 1500, gravity: 90, size: 2, jitter: 4, colors: ["#ff6b6b", "#ffd34d", "#7be495", "#7eb6ff", "#c3a2ff", "#ff9ed2"] };
export const FIREWORK = { angle: 0, spread: Math.PI * 2, speed: 90, life: 1100, gravity: 35, size: 1, jitter: 1, colors: ["#ffd34d"] };
export const SPLASH = { angle: -Math.PI / 2, spread: 1.6, speed: 70, life: 600, gravity: 160, size: 1, jitter: 6, colors: ["#e6f8ff", "#6cc7e6", "#ffffff"] };
export const POOF = { angle: -Math.PI / 2, spread: Math.PI * 2, speed: 40, life: 500, gravity: -10, size: 2, jitter: 6, colors: ["#ffffff", "#e8ecf2", "#c9cfdc"] };
export const FIREFLY = { angle: -Math.PI / 2, spread: Math.PI * 2, speed: 6, life: 2600, gravity: -2, size: 1, jitter: 40, colors: ["#fff3a3", "#c8ffb0"] };
export const GRIT = { angle: Math.PI / 2, spread: 0.8, speed: 20, life: 520, gravity: 150, size: 1, jitter: 3, colors: ["#d9cbb0", "#9a8460", "#cfd6e2"] };
export const PUFF_L = { angle: -Math.PI * 0.92, spread: 0.7, speed: 62, life: 420, gravity: 12, size: 2, jitter: 3, colors: ["#f3ead8", "#d9cbb0", "#ffffff"] };
export const PUFF_R = { ...PUFF_L, angle: -Math.PI * 0.08 };
export const BUBBLE = { angle: -Math.PI / 2, spread: 1.2, speed: 26, life: 600, gravity: -20, size: 1, jitter: 3, colors: ["#e6f8ff", "#ffffff"] };
export const EMBER = { angle: -Math.PI / 2, spread: Math.PI * 2, speed: 130, life: 800, gravity: 120, size: 2, jitter: 8, colors: ["#ff6b3d", "#ffb12e", "#fff0a0", "#6a748b"] };
export const SNOW = { angle: -Math.PI * 0.75, spread: 1.1, speed: 70, life: 600, gravity: 170, size: 2, jitter: 8, colors: ["#ffffff", "#dcebfa", "#a9c8e8"] };
export const SWEAT = { angle: -Math.PI / 2, spread: 1.6, speed: 34, life: 420, gravity: 130, size: 1, jitter: 2, colors: ["#9fe6ff", "#ffffff"] };
export const STARS = { angle: -Math.PI / 2, spread: Math.PI * 2, speed: 55, life: 480, gravity: 30, size: 2, jitter: 2, colors: ["#fff3a3", "#ffffff"] };
export const TUNE = [["#7eb6ff", "#ffffff"], ["#7be4e0", "#ffffff"], ["#96e6a1", "#ffffff"], ["#ffe07a", "#ffffff"], ["#ffb27a", "#ffffff"], ["#ff9ed2", "#ffffff"]].map((colors) => ({ angle: -Math.PI / 2, spread: Math.PI * 2, speed: 62, life: 460, gravity: 50, size: 1, jitter: 4, colors }));
export const STREAK = { angle: Math.PI * 0.96, spread: 0.06, speed: 230, life: 900, gravity: 0, size: 1, jitter: 0, colors: ["#ffffff", "#dcebfa", "#a9c8e8"] };
const SWIRLS = [["#ff9a3d", "#ffd34d"], ["#3fc4ff", "#a8f0ff"], ["#ff6fc0", "#ffc4ea"], ["#5fe08a", "#c8ffd0"]];
export const SWIRL = SWIRLS.map((colors) => ({ angle: -Math.PI / 2, spread: Math.PI * 2, speed: 26, life: 620, gravity: 0, size: 1, jitter: 10, colors }));
export const WISP = { angle: -Math.PI / 2, spread: 2, speed: 8, life: 500, gravity: -10, size: 2, jitter: 8, colors: ["#6a5ac8", "#b2a6ff"] };
export const EMBERS = { angle: -Math.PI * 0.75, spread: 1.1, speed: 70, life: 420, gravity: 170, size: 1, jitter: 8, colors: ["#ffb12e", "#ff6b3d", "#d9cbb0"] };
export const BURST = SWIRLS.map((colors) => ({ angle: -Math.PI / 2, spread: Math.PI * 2, speed: 80, life: 420, gravity: 0, size: 2, jitter: 4, colors }));
export const DRIFT_R = { angle: 0.15, spread: 0.3, speed: 150, life: 420, gravity: 20, size: 1, jitter: 4, colors: ["#ffffff", "#dcebfa"] };
export const FROST = { angle: -Math.PI / 2, spread: 0.9, speed: 34, life: 520, gravity: -24, size: 1, jitter: 6, colors: ["#ffffff", "#d8f4ff", "#9fdcf5"] };
export const SHARD = { angle: -Math.PI / 2, spread: 2.6, speed: 78, life: 520, gravity: 230, size: 1, jitter: 8, colors: ["#ffffff", "#c4efff", "#7fcdec"] };
export const LEAF = { angle: -Math.PI / 2, spread: 2.4, speed: 34, life: 620, gravity: 80, size: 1, jitter: 8, colors: ["#8fdc4a", "#4fa83a", "#2f7a3a"] };
export const CRUMB = { angle: -Math.PI / 2, spread: 2.6, speed: 60, life: 520, gravity: 200, size: 2, jitter: 8, colors: ["#e0a050", "#b87430", "#ffd08a"] };
export const DRIFT_L = { ...DRIFT_R, angle: Math.PI - 0.15 };
