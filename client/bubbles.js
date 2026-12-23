const LIFE_MIN = 4000;
const LIFE_MAX = 9000;
const LIFE_CHAR = 60;
const FADE_MS = 300;
const SHOWN_MAX = 8;
const EDGE = 6;
const GAP = 4;
const EASE_MS = 70;
const POP = [{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "none" }];
const EMOJI = /^(?:\p{Extended_Pictographic}|\p{Emoji_Component}|\s){1,24}$/u;
const PICTURE = /\p{Extended_Pictographic}/u;

export function bubbles(place) {
  const root = document.createElement("div");
  root.id = "bubbles";
  root.setAttribute("aria-hidden", "true");
  document.body.append(root);
  const live = new Map();
  let frame = 0;
  let last = 0;
  const drop = (sid) => {
    live.get(sid)?.el.remove();
    live.delete(sid);
  };
  const measure = (b) => {
    b.w = b.el.offsetWidth;
    b.h = b.el.offsetHeight;
  };
  const draw = (now) => {
    frame = 0;
    const width = root.clientWidth;
    const height = root.clientHeight;
    const ease = 1 - Math.exp(-Math.min(100, now - last) / EASE_MS);
    last = now;
    const seen = [];
    for (const [sid, b] of [...live]) {
      if (now >= b.until || !wb.player(sid)) {
        drop(sid);
        continue;
      }
      const at = place(sid);
      b.el.style.visibility = at ? "visible" : "hidden";
      if (!at) continue;
      b.at = { scale: 1, ...at };
      b.away = at.x < 0 || at.x > width || at.y < 0 || at.y > height;
      seen.push(b);
      if (b.until - now < FADE_MS) b.box.classList.add("out");
    }
    seen.sort((a, b) => b.at.y - a.at.y || a.born - b.born);
    const taken = [];
    for (const b of seen) {
      const scale = b.at.scale;
      let w = b.w * scale;
      let h = b.h * scale;
      const fit = () => {
        const x = w + EDGE * 2 > width ? width / 2 : Math.min(width - EDGE - w / 2, Math.max(EDGE + w / 2, b.at.x));
        let y = Math.min(height - EDGE, Math.max(h + EDGE, b.at.y - 8 * scale));
        for (let moved = true; moved;) {
          moved = false;
          for (const t of taken) {
            if (Math.abs(t.x - x) * 2 < t.w + w && y > t.y - t.h - GAP && y - h < t.y + GAP) {
              y = t.y - t.h - GAP - 0.01;
              moved = true;
            }
          }
        }
        return { x, y: Math.max(h + EDGE, y) };
      };
      let spot = fit();
      const apart = b.away || b.at.y - 8 * scale - spot.y > 14 || Math.abs(spot.x - b.at.x) * 2 > w - 16;
      if (apart !== b.named) {
        b.named = apart;
        b.el.classList.toggle("named", apart);
        measure(b);
        w = b.w * scale;
        h = b.h * scale;
        spot = fit();
      }
      const lift = b.at.y - spot.y;
      b.lift = b.lift === null || b.away ? lift : b.lift + (lift - b.lift) * ease;
      taken.push({ x: spot.x, y: spot.y, w, h });
      b.el.style.transform = `translate(${(spot.x - w / 2).toFixed(1)}px,${(b.at.y - b.lift - h).toFixed(1)}px) scale(${scale.toFixed(3)})`;
    }
    if (live.size) frame = requestAnimationFrame(draw);
  };
  const part = (kind, of) => {
    const node = document.createElement("span");
    node.className = kind;
    of.append(node);
    return node;
  };
  wb.on("chat", ({ player, text }) => {
    drop(player.sid);
    while (live.size >= SHOWN_MAX) drop(live.keys().next().value);
    const now = performance.now();
    const el = document.createElement("div");
    el.className = EMOJI.test(text) && PICTURE.test(text) ? "bubble emoji" : "bubble";
    el.style.visibility = "hidden";
    const box = document.createElement("div");
    box.className = "box";
    el.append(box);
    const line = part("text", box);
    line.dir = "auto";
    part("name", line).textContent = player.name + ": ";
    part("words", line).textContent = text;
    part("tail", box);
    root.append(el);
    const b = { el, box, w: 0, h: 0, at: null, lift: null, away: false, named: false, born: now, until: now + Math.min(LIFE_MAX, LIFE_MIN + text.length * LIFE_CHAR) };
    measure(b);
    live.set(player.sid, b);
    box.animate(POP, { duration: 180, easing: "cubic-bezier(.2, 1.4, .4, 1)" });
    if (frame) return;
    last = now;
    frame = requestAnimationFrame(draw);
  });
}
