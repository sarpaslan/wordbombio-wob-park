import def, { ANIM, PUSH, TICK } from "./world.js";
import { BIG, CHAPTERS, LEVEL_COUNT, lastPart, placeOf } from "./levels.js";
import { dropsOf } from "./drops.js";
import { TILE, canvas as makeCanvas, levelImage, loadArt, sprite } from "./art.js";
import { COLORS } from "./sprites.js";
import { V, blit, canvas as view, eye, follow, fresh, g, near, resize, seen, shake } from "./view.js";
import { P, attach, compose, listen, recOf, waist } from "./picture.js";
import { drawRun, drawRunBack, drawRunFar, dressRun, R, runCue, setRun, stepRun } from "./runner.js";
import { dropShows, fetchShow, lostShow, showReady } from "./shows.js";
import { cutSong, dropSongs, fetchSong, readySong, stopSong } from "./song.js";
import { SONGS } from "./levels/songs.js";
import { drawBackdrop, drawLayer, drawWater, loaded, motes, redoSky, setScene } from "./scene.js";
import { boom, crateLands, drawBack, drawBooms, drawFront, drawFuses, drawLoads, drawMoving, drawWinds, setProps, springHit, stirred, toss, trapHit, useHints } from "./props.js";
import { drawCarried, drawCauses, drawCheer, drawDark, drawDogs, drawLost, floorY, setDogs } from "./dogs.js";
import { drawKnots, drawRopes, setRopes, stepRopes } from "./ropes.js";
import { setToys, stepToys, toysBack, toysFront, toysMoving } from "./toys.js";
import { drawBall, drawBallMark, drawGhosts, setGhosts } from "./ghosts.js";
import { drawHud, drawIris, drawOffscreen, drawStale, setHud } from "./hud.js";
import { bubbles } from "./bubbles.js";
import { bubbleSpot, clearNames, drawTags, forget, nameClicks, redoTags, setTagHeight, showCursor } from "./tags.js";
import { hush, initSound, loadEffects, musicOn, playMusic, resumeMusic, setMusic, sfx, stopHums, tickHums, wbSound } from "./sound.js";
import * as fx from "./fx.js";

const wb = window.wb;
const hint = document.getElementById("hint");
const pad = document.getElementById("pad");
const CLEAR_MS = 2600;
const CHAPTER_MS = 4200;
const SHUT_MS = 230;
const OPEN_MS = 170;
const BLIND_MS = 2000;
const HEAVE_S = PUSH.HEAVE / TICK;
const ROLL_S = 0.5;
const RUNG = [1, 1.122, 1.26, 1.498, 1.682, 2];
const FIREWORKS = COLORS.map((c) => ({ ...fx.FIREWORK, colors: [c, "#ffffff"] }));
const LEAPS = ["Space", "ArrowUp", "KeyW"];
const MOTE = { angle: -Math.PI / 2, spread: Math.PI * 2, speed: 6, life: 2600, gravity: -2, size: 1, jitter: 40, colors: ["#ffffff"] };
const FLAKE = { angle: Math.PI * 0.6, spread: 0.4, speed: 16, life: 3600, gravity: 4, size: 1, jitter: 20, colors: ["#ffffff"] };

let world = null;
let lastNow = 0;
let tagsOn = true;
let tuneOn = true;
let openAt = -1e9;
let blindTill = 0;
let shutAt = Infinity;
let recut = 0;
let cheerAt = Infinity;
let fireAt = 0;
let lastPhase = -1;
let voteLv = -1;
let restartAt = 0;
let nextArt = 0;
let away = false;
let heard = false;
let calmTill = 0;
let asked = "";
const told = new Set();

function measure() {
  resize(pad);
}

function touchPad() {
  const held = new Map();
  const keys = [...pad.querySelectorAll("[data-b]")];
  const apply = () => {
    let move = 0;
    let jump = false;
    for (const b of held.values()) {
      if (b === "left") move -= 1;
      else if (b === "right") move += 1;
      else if (b === "jump") jump = true;
    }
    world.input.set("move", Math.max(-1, Math.min(1, move)));
    world.input.set("jump", jump);
    for (const el of keys) {
      let on = false;
      for (const b of held.values()) if (b === el.dataset.b) on = true;
      el.classList.toggle("on", on);
    }
  };
  const at = (e) => {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const b = el && el.closest("[data-b]");
    return b ? b.dataset.b : null;
  };
  pad.addEventListener("pointerdown", (e) => {
    const b = at(e);
    if (!b) return;
    e.preventDefault();
    initSound();
    pad.setPointerCapture(e.pointerId);
    held.set(e.pointerId, b);
    if (b === "jump") world.input.tap(b);
    apply();
  });
  pad.addEventListener("pointermove", (e) => {
    if (!held.has(e.pointerId)) return;
    const b = at(e);
    if (b && b !== held.get(e.pointerId) && held.get(e.pointerId) !== "jump" && b !== "jump") {
      held.set(e.pointerId, b);
      apply();
    }
  });
  const up = (e) => {
    if (!held.delete(e.pointerId)) return;
    apply();
  };
  pad.addEventListener("pointerup", up);
  pad.addEventListener("pointercancel", up);
  view.addEventListener("pointerdown", (e) => {
    if (!P.L || !P.L.song || e.button !== 0) return;
    initSound();
    view.setPointerCapture(e.pointerId);
    held.set(e.pointerId, "jump");
    world.input.tap("jump");
    apply();
  });
  view.addEventListener("pointerup", up);
  view.addEventListener("pointercancel", up);
  window.addEventListener("keydown", (e) => {
    if (!e.repeat && P.L && P.L.song && LEAPS.includes(e.code)) world.input.tap("jump");
  });
  window.addEventListener("blur", () => {
    held.clear();
    apply();
  });
}

function songOf(index) {
  if (index >= LEVEL_COUNT) return "";
  const { id } = CHAPTERS[placeOf(index).chapter];
  return SONGS[id] ? id : "";
}

function getShow(L) {
  const show = fetchShow(L.song);
  if (show.ready) return;
  show.done.then(() => {
    if (P.L !== L) return;
    setScene(L, true);
    setProps(L);
    dressRun();
  });
}

function onLevel(L) {
  if (!L) return;
  dropShows(L.song, songOf(L.index + 1));
  if (L.song) getShow(L);
  setScene(L);
  setProps(L);
  setDogs(L);
  setGhosts(L);
  setToys(L);
  setRopes(L);
  setHud(L);
  setRun(L);
  document.body.classList.toggle("run", !!L.song);
  if (L.song) readySong(L.song);
  dropSongs(L.song, songOf(L.index + 1));
  fx.clear();
  fresh();
  const now = performance.now();
  openAt = now;
  blindTill = now + BLIND_MS;
  recut = now + 260;
  shutAt = Infinity;
  cheerAt = Infinity;
  nextArt = now + 1500;
  sfx("tick");
  if (heard) playMusic(CHAPTERS[L.chapter].id);
}

function hear() {
  heard = true;
  loadEffects();
  playMusic(CHAPTERS[P.L.chapter].id);
}

function onHit(v, now) {
  shake(220);
  const x = v.x * TILE;
  const y = v.y * TILE;
  const { cause, kx, ky } = v.dead;
  sfx("oops");
  if (cause === "water") wbSound("study_slide_splash", 1.6);
  else if (cause === "button") wbSound("explosion", 0.8);
  else if (cause === "bell") wbSound("study_ship_bell", 1.4);
  else if (cause === "ghost") wbSound("ghost_talking", 1.6);
  else if (cause === "hive") wbSound("study_booth_squeak", 1.4);
  else if (cause === "bomb") boom(kx, ky, now);
  else sfx("thud", 0.7);
  if (cause === "water") fx.emit(x, y, 16, fx.SPLASH);
  else fx.emit(x, y - 6, 10, fx.STARS);
  trapHit(cause, v.x, now);
}

function onLeave(r) {
  fx.emit(r.x * TILE, waist(r) * TILE, r.dead ? 14 : 8, fx.POOF);
  wbSound("study_booth_pop", 0.6, 0.9 + Math.random() * 0.3);
}

function onThaw(now) {
  openAt = now;
  recut = now + 200;
  fx.clear();
  fresh();
}

function onFlip(now) {
  if (P.L && P.L.solids.some((s) => s.flip !== undefined) && now - openAt > 300) sfx("flip", 1, 1, P.parity);
}

function onThing(r, was, now) {
  const L = P.L;
  const st = r.st;
  if (r.kind === "crumb") {
    const c = L.crumbs[r.f.i];
    if (!c) return;
    if (st === 1) sfx("crack", near(c.x, c.y));
    else if (st === 2) {
      sfx("crumble", near(c.x, c.y));
      toss(c.x * TILE, c.y * TILE, c.w * TILE, c.h * TILE, 6);
      fx.emit((c.x + c.w / 2) * TILE, (c.y + c.h) * TILE, 6, fx.DUST);
    } else fx.emit((c.x + c.w / 2) * TILE, c.y * TILE, 8, fx.DUST);
  } else if (r.kind === "bomb") {
    if (st === 3) boom(r.x, r.y, now);
    else if (was === 3 && st === 0) onPop(r);
  } else if (r.kind === "crate") {
    if (r.voice && now - r.voiceAt < HEAVE_S * 1000) hush(r.voice);
    r.voice = (st === 1 || st === 2) && P.still <= 0 ? sfx("heave", near(r.x, r.y), 1, -1, ROLL_S - HEAVE_S) : null;
    r.voiceAt = now;
  }
}

function onPop(r) {
  fx.emit(r.x * TILE, (r.y - 0.75) * TILE, 7, fx.POOF);
}

function cue(c) {
  const e = c.entity;
  const L = P.L;
  if (!L || P.still > 0) return;
  const now = performance.now();
  const r = recOf(e.id);
  const x = e.x;
  const y = e.y;
  if (L.song && runCue(c.name, e)) return;
  const vol = c.mine ? 1 : near(x, y) * (L.song ? 0 : 0.75);
  const a = e.fields.a;
  const tall = r ? r.tall : 1.5;
  const dog = e.kind === "dog";
  switch (c.name) {
    case "jump":
      sfx(L.hic && r && r.jc === e.fields.jc ? "hic" : "jump", vol, (e.fields.sz === 1 ? 0.7 : 0.95) + Math.random() * 0.1);
      fx.emit(x * TILE, y * TILE, 4, fx.DUST);
      break;
    case "land":
      sfx("land", vol);
      fx.emit(x * TILE, y * TILE, 5, fx.DUST);
      break;
    case "boop":
      if (a === ANIM.stun) sfx("trip", vol);
      else sfx("boop", vol, 0.92 + Math.random() * 0.16);
      fx.emit(x * TILE, (y - tall) * TILE, a === ANIM.stun ? 9 : 5, fx.SPARK);
      break;
    case "back":
      if (c.mine) sfx("tick");
      else if (e.kind === "balloon") fx.emit((x + 3) * TILE, (y - 3) * TILE, 20, fx.POOF);
      else if (r && r.kind === "crate") {
        const s = L.crates[r.f.i];
        fx.emit((x + s.w / 2) * TILE, y * TILE, 7, fx.POOF);
        fx.emit((s.x + s.w / 2) * TILE, (s.y + s.h / 2) * TILE, 10, fx.POOF);
      }
      break;
    case "key":
      sfx("key", c.mine ? 1 : 0.6);
      fx.emit(x * TILE, (y - tall) * TILE, 6, fx.SPARK);
      break;
    case "open":
      sfx("unlock", Math.max(vol, 0.6));
      if (L.door) fx.emit((L.door.x + 1) * TILE, (L.door.y + 1) * TILE, 10, fx.SPARK);
      break;
    case "enter":
      sfx("enter", Math.max(vol, 0.4));
      fx.emit(x * TILE, (y - 1) * TILE, 10, fx.POOF);
      break;
    case "out":
      sfx("enter", Math.max(vol, 0.3), 0.82);
      fx.emit(x * TILE, (y - 1) * TILE, 6, fx.POOF);
      break;
    case "spring":
      sfx("spring", vol);
      springHit(x, y, now);
      fx.emit(x * TILE, y * TILE, 6, fx.DUST);
      break;
    case "hiss":
      wbSound("cat_meow", 1.3 * Math.max(vol, 0.5), 1.15);
      break;
    case "latch":
      if (a === ANIM.hang) {
        sfx("vine", vol, 0.94 + Math.random() * 0.12);
        fx.emit(x * TILE, (y - tall) * TILE, 6, fx.LEAF);
        break;
      }
      sfx("latch", vol);
      if (r) r.latchAt = now;
      fx.emit((x + (e.fields.l ? -0.75 : 0.75)) * TILE, (y - 0.6) * TILE, 3, fx.DUST);
      break;
    case "drop":
      if (e.kind === "skip") sfx("letter_bad", 1);
      else if (r) crateLands(r, now);
      break;
    case "pass":
      sfx("pass", Math.max(vol, 0.4));
      fx.emit(x * TILE, (y - tall - 1) * TILE, 8, fx.SPARK);
      break;
    case "plant":
      sfx("plant", Math.max(vol, 0.5));
      break;
    case "blast":
      if (e.kind === "balloon") {
        sfx("pop", 1, 0.6);
        shake(140);
      } else boom(x, y, now);
      break;
    case "lamp":
      sfx("lamp", Math.max(vol, 0.4));
      fx.emit(x * TILE, (y - tall) * TILE, 8, fx.SPARK);
      break;
    case "portal":
      if (r) through(r, vol);
      break;
    case "freeze":
      if (a !== ANIM.stone) break;
      sfx("stone", vol);
      fx.emit(x * TILE, (y - 0.7) * TILE, 12, fx.GRIT);
      break;
    case "bubble":
      if (dog) sfx("bubble", vol);
      else fx.emit(x * TILE, (y - 1) * TILE, 14, fx.CRUMB);
      break;
    case "pop":
      sfx("pop", vol);
      fx.emit(x * TILE, (y - 0.75) * TILE, 14, fx.BUBBLE);
      break;
    case "crumble":
      if (!dog && e.kind !== "wall") break;
      sfx("crumble", 1);
      shake(200);
      break;
    case "note": {
      const s = L.bones[e.fields.i];
      const gold = !!s && s.gate < 0;
      if (!L.song) sfx(gold ? "gold" : "bone", Math.max(vol, 0.6));
      fx.emit(x * TILE, y * TILE, gold ? 16 : 8, fx.SPARK);
      break;
    }
    case "word":
      if (e.kind !== "totem" && e.kind !== "skip") break;
      sfx("word", 1);
      fx.emit((e.kind === "skip" ? middle(L.skips[e.fields.i]) : x) * TILE, (y - 3) * TILE, 30, fx.CONFETTI);
      break;
    case "letter":
      if (e.kind === "skip") sfx("letter_ok", 0.8, RUNG[Math.min(5, e.fields.n % 6)]);
      break;
    case "wake":
      sfx("ghost_wake", near(x, y));
      break;
  }
}

const middle = (s) => (s.x0 + s.x1) / 2;

function through(r, vol) {
  const L = P.L;
  let best = -1;
  let far = Infinity;
  for (const s of L.turns) {
    if (Math.abs(s.x + s.w / 2 - r.x) > s.w / 2 + 2 || Math.abs(s.y + s.h / 2 - r.y) > s.h / 2 + 3) continue;
    sfx("turn", vol, s.up ? 1.1 : 0.9);
    fx.emit((s.x + s.w / 2) * TILE, r.y * TILE, 12, fx.BURST[s.up ? 0 : 1]);
    return;
  }
  for (let i = 0; i < L.portals.length; i++) {
    const p = L.portals[i];
    const d = Math.abs(p.x + p.w / 2 - r.x) + Math.abs(p.y + p.h / 2 - r.y + r.tall / 2);
    if (d < far) {
      far = d;
      best = i;
    }
  }
  sfx("portal", vol);
  if (best < 0) return;
  for (const i of [best, L.portals[best].to]) {
    const p = L.portals[i];
    fx.emit((p.x + p.w / 2) * TILE, (p.y + p.h / 2) * TILE, 14, fx.BURST[i % 4]);
  }
}

function onState() {
  const s = wb.state;
  if (!s) return;
  const now = performance.now();
  if (s.lv !== voteLv) {
    voteLv = s.lv;
    asked = "";
  }
  if (s.phase !== lastPhase) {
    const was = lastPhase;
    lastPhase = s.phase;
    if (was === 0 && s.phase === 1) {
      cheerAt = now + 600;
      const song = songOf(s.lv + 1);
      if (song) readySong(song);
      shutAt = now + (lastPart(s.lv) ? CHAPTER_MS : CLEAR_MS) - SHUT_MS;
    }
    if (s.phase === 2 && was !== 2) {
      sfx("finish");
      fireAt = now;
    }
  }
  if (s.phase !== 0) return;
  if (Array.isArray(s.redo)) askVote(s.redo);
}

const here = () => {
  const { lv, tries } = wb.state;
  return () => wb.state && wb.state.phase === 0 && wb.state.lv === lv && wb.state.tries === tries;
};

function askVote(list) {
  const me = wb.me && wb.me.sid;
  if (!P.mine) return;
  if (!me || list.length === 0 || list.includes(me)) {
    if (list.length === 0) asked = "";
    return;
  }
  const key = `${list[0]}:${wb.state.lv}:${wb.state.tries}`;
  if (asked === key) return;
  asked = key;
  sfx("vote");
  if (typeof wb.ask !== "function") return;
  const name = wb.player(list[0])?.name || "A friend";
  const same = here();
  Promise.resolve(wb.ask({ text: `${name} wants to start this level over`, from: list[0], accept: "Restart", decline: "Keep playing", timeout: 15000 }))
    .then((yes) => {
      if (yes && same() && !(wb.state.redo || []).includes(me)) wb.send("restart");
    })
    .catch(() => {});
}

function restarting() {
  const s = wb.state;
  if (!P.mine || !s || s.phase !== 0 || performance.now() - restartAt < 800) return;
  restartAt = performance.now();
  if ((s.n || 1) <= 1 || typeof wb.confirm !== "function") {
    wb.send("restart");
    return;
  }
  if ((s.redo || []).includes(wb.me && wb.me.sid)) return;
  const same = here();
  Promise.resolve(wb.confirm({ title: "Restart level", text: "Ask the pack to start this level over?", confirm: "Ask to restart" }))
    .then((yes) => {
      if (yes && same()) wb.send("restart");
    })
    .catch(() => {});
}

const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

function iconUrl(name) {
  const big = makeCanvas(72, 72);
  const b = big.getContext("2d");
  b.imageSmoothingEnabled = false;
  b.drawImage(sprite(`icon:${name}`), 0, 0, 72, 72);
  return big.toDataURL("image/png");
}

function buttons() {
  if (typeof wb.setButtons !== "function") return;
  tuneOn = musicOn();
  wb.setButtons([
    { id: "restart", label: fine ? "Restart level (R)" : "Restart level", icon: iconUrl("restart"), onClick: restarting },
    { id: "names", label: "Name tags", icon: iconUrl("tag"), on: tagsOn, onClick: (on) => (tagsOn = on) },
    { id: "music", label: "Music", icon: iconUrl("music"), on: tuneOn, onClick: (on) => setMusic((tuneOn = on)) },
  ]);
}

function focusHint() {
  const show = () => hint.classList.toggle("on", fine && !document.hasFocus() && !(wb.chat && wb.chat.focused) && !!wb.started && !(wb.me && wb.me.spectating));
  window.addEventListener("focus", show);
  window.addEventListener("blur", show);
  window.addEventListener("pointerdown", () => {
    initSound();
    window.focus();
    show();
  });
  if (typeof wb.on === "function") {
    wb.on("start", show);
    wb.on("stop", show);
  }
  show();
  setInterval(show, 400);
}

function look() {
  const L = P.L;
  const D = P.death;
  eye.n = 0;
  eye.mine = false;
  eye.tight = false;
  if (P.still > 20) return;
  if (D && (away || !seen(D.first.x, D.first.y, -3))) {
    const v = D.first;
    away = true;
    eye.tight = true;
    eye.tx = v.x + Math.max(-4, Math.min(4, v.dead.kx - v.x)) / 2;
    eye.ty = v.y + Math.max(-4, Math.min(4, v.dead.ky - v.y)) / 2;
    return;
  }
  away = false;
  eye.x0 = Infinity;
  eye.x1 = -Infinity;
  eye.y0 = Infinity;
  eye.y1 = -Infinity;
  for (const r of P.dogs) {
    if (!r || r.f.in || (r.gone && !P.end)) continue;
    eye.x0 = Math.min(eye.x0, r.x);
    eye.x1 = Math.max(eye.x1, r.x);
    eye.y0 = Math.min(eye.y0, r.up ? r.gy : r.gy - r.tall);
    eye.y1 = Math.max(eye.y1, r.up ? r.gy + r.tall : r.gy);
    eye.n++;
    if (!r.mine) continue;
    eye.mine = true;
    eye.mx = r.x;
    eye.my = r.y;
  }
  if (!eye.n) {
    if (P.dogs.some((r) => r && r.f.in) && L.door) {
      eye.tx = L.door.x + 1;
      eye.ty = L.door.y + L.door.h;
    } else {
      eye.tx = P.mine ? P.mine.e.x : L.spawn.x + 3;
      eye.ty = P.mine ? P.mine.e.y : L.spawn.y;
    }
    return;
  }
  if (eye.mine) {
    peek(L, P.mine);
    if (P.balloon) aloft(L.balloon.w / 2, P.mine);
  }
  const cat = stirred();
  if (cat) {
    eye.x0 = Math.min(eye.x0, cat.x);
    eye.x1 = Math.max(eye.x1, cat.x);
  }
  if (P.ball) chased(P.ball.x);
  for (const r of P.ghosts) if (r && r.f.g === BIG) chased(r.x);
}

function peek(L, r) {
  let deep = 0;
  for (const d of dropsOf(L)) {
    if (Math.abs(d.y - r.gy) > 0.6) continue;
    const away = Math.abs(d.x - r.x);
    if (away < 5) deep = Math.max(deep, Math.min(1, (5 - away) / 2.5) * (d.to - d.y - 2.5));
  }
  eye.y1 = Math.max(eye.y1, r.gy + Math.min(9.5, deep));
}

function aloft(half, r) {
  const b = P.balloon;
  if (b.f.st || Math.abs(r.x - b.x - half) > half + 0.6 || r.y > b.y + 0.2 || r.y < b.y - 5) return;
  eye.y0 = Math.min(eye.y0, b.y - 12);
  eye.y1 = Math.max(eye.y1, b.y + 3);
}

function chased(x) {
  if (x < eye.x0) eye.x0 = Math.max(x, eye.x0 - 5);
}

function ambient(dt) {
  const x = V.camX + Math.random() * V.w;
  const y = V.camY + V.h * (0.1 + Math.random() * 0.8);
  const c = P.L.theme;
  if (P.L.song) {
    if (P.L.rail) for (let k = dt / 26; Math.random() < k; k--) fx.emit(V.camX + V.w * (0.3 + Math.random() * 0.9), V.camY + Math.random() * V.h, 1, fx.STREAK);
    else if (Math.random() < dt / 260) {
      MOTE.colors = motes.colors;
      MOTE.gravity = -1;
      fx.emit(x, y, 1, MOTE);
    }
    return;
  }
  if (c === 2 && Math.random() < dt / 300) fx.emit(x, y, 1, fx.FIREFLY);
  else if (c === 3 && Math.random() < dt / 110) {
    FLAKE.colors = motes.colors;
    fx.emit(x, V.camY + Math.random() * V.h * 0.6, 1, FLAKE);
  } else if (c > 3 && Math.random() < dt / 380) {
    MOTE.colors = motes.colors;
    MOTE.gravity = c === 4 ? -9 : -1;
    fx.emit(x, y, 1, MOTE);
  }
}

function party(now) {
  const L = P.L;
  if (now >= cheerAt) {
    cheerAt = Infinity;
    const s = wb.state;
    if (!L.song) sfx(s && lastPart(s.lv) ? "chapter" : "clear");
    if (L.door) fx.emit((L.door.x + 1) * TILE, L.door.y * TILE, 60, fx.CONFETTI);
  } else if (cheerAt !== Infinity && P.dogs.every((r) => !r || r.f.in)) cheerAt = now;
  if (lastPhase === 2 && now - fireAt > 420) {
    fireAt = now;
    fx.emit(V.camX + V.w * (0.2 + Math.random() * 0.6), V.camY + V.h * (0.15 + Math.random() * 0.3), 36, FIREWORKS[Math.floor(Math.random() * FIREWORKS.length)]);
  }
}

function closing(x) {
  if (x < 0) return 2;
  if (x < 8) return 2 - x / 8;
  if (x < 15) return 1;
  return Math.max(0, 1 - (x - 15) / 4);
}

function iris(now) {
  const m = P.mine;
  const L = P.L;
  if (now < blindTill && (!loaded() || !showReady(L.song))) openAt = Math.max(openAt, now - 40);
  let k = 2;
  if (P.end) k = closing(P.still);
  else if (now > shutAt) k = now - shutAt > 1500 ? 2 : Math.max(0, 2 - ((now - shutAt) / SHUT_MS) * 2);
  else if (now - openAt < OPEN_MS) k = ((now - openAt) / OPEN_MS) * 2;
  if (k >= 2) return;
  const v = P.end && P.death ? P.death.first : m;
  if (v && !v.f.in) drawIris(v.x, Math.min(waist(v), floorY(v.y)), k, 4);
  else if (L.door && now > shutAt) drawIris(L.door.x + 1, L.door.y + 1.5, k, 4);
  else drawIris(L.spawn.x + 3, L.spawn.y - 0.75, k, 4);
}

function camera(L, dt, now) {
  look();
  if (P.mine && P.mine.jumped && !seen(P.mine.x, P.mine.y, -3)) V.cut = true;
  for (const r of P.dogs) if (r && !r.mine && r.jumped) calmTill = now + 1200;
  eye.calm = now < calmTill;
  follow(L, dt, now);
}

function drawPark(dt, now) {
  toysBack(now);
  drawMoving(dt, now);
  toysMoving(now);
  drawRopes();
  if (lastPhase === 1 || lastPhase === 2) drawCheer(now);
  drawDogs(now);
  drawKnots();
  drawCarried(now);
  drawGhosts(now, false);
  drawFront(now);
  toysFront(now);
  drawBall(now);
  drawLost(now);
  drawWinds(dt, now);
  drawBooms(now);
}

function frame(now) {
  requestAnimationFrame(frame);
  try {
    draw(now);
  } catch (e) {
    if (g.reset) g.reset();
    g.imageSmoothingEnabled = false;
    const text = String((e && e.stack) || e);
    if (told.has(text)) return;
    told.add(text);
    console.error(e);
  }
}

function draw(now) {
  const passed = lastNow ? now - lastNow : 16;
  const dt = Math.min(100, passed);
  lastNow = now;
  clearNames();
  world.update(now);
  compose(passed, now);
  const L = P.L;
  if (!L || !P.data) {
    g.fillStyle = "#1d1f33";
    g.fillRect(0, 0, V.cw, V.ch);
    if (world.mismatch) {
      document.body.classList.add("stale");
      drawStale();
    }
    tickHums(dt);
    return;
  }
  if (now > nextArt) {
    nextArt = Infinity;
    levelImage(L.index + 1, L.players);
    const song = songOf(L.index + 1);
    if (song) {
      fetchSong(song);
      fetchShow(song);
    }
  }
  if (L.song && lostShow(L.song, now)) getShow(L);
  useHints(!(wb.options && wb.options.hints === false));
  const running = !!L.song;
  if (now < recut) {
    V.cut = true;
    if (P.mine) recut = now;
  }
  if (running) stepRun(dt, now);
  else {
    stepToys(now);
    stepRopes(dt);
    camera(L, dt, now);
  }
  fx.step(dt);
  ambient(dt);
  party(now);
  drawBackdrop(now);
  if (running) drawRunFar(now);
  drawLayer();
  if (running) drawRunBack(now);
  drawBack(dt, now);
  if (running) drawRun(now);
  else drawPark(dt, now);
  fx.drawBits(blit);
  fx.draw(g, V.S, V.px, V.py, V.cw, V.ch);
  drawWater(now, P.tide);
  drawLoads(now);
  drawDark(now);
  drawGhosts(now, true);
  drawCauses(now);
  setTagHeight(Math.round(Math.max(15 * V.ratio, Math.min(24 * V.ratio, 6 * V.goal))));
  drawTags(tagsOn, running, running && R.tight);
  drawFuses(now);
  if (running) clearNames();
  else {
    drawOffscreen();
    drawBallMark(now);
  }
  iris(now);
  drawHud(running ? R.count : undefined);
  if (!heard && loaded()) hear();
  tickHums(dt);
  showCursor();
}

async function main() {
  const art = loadArt();
  world = await wb.world(def);
  world.input.bind(view, {
    keys: { move: ["ArrowLeft", "ArrowRight", "KeyA", "KeyD"], jump: LEAPS },
  });
  attach(world);
  await art;
  measure();
  window.addEventListener("resize", measure);
  view.addEventListener("contextrestored", () => {
    redoSky();
    redoTags();
    measure();
  });
  window.addEventListener("keydown", (e) => {
    if (e.code === "KeyR" && !e.repeat) restarting();
  });
  listen({ level: onLevel, hit: onHit, thaw: onThaw, leave: onLeave, flip: onFlip, state: onThing, pop: onPop });
  touchPad();
  nameClicks();
  focusHint();
  if (wb.chat) wb.chat.setKey("Enter");
  bubbles((sid) => bubbleSpot(sid, tagsOn));
  initSound();
  buttons();
  world.on("cue", cue);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    stopHums();
    stopSong(0.05);
  });
  if (typeof wb.on === "function") {
    wb.on("state", onState);
    wb.on("start", resumeMusic);
    wb.on("volume", () => {
      if (tuneOn !== musicOn()) buttons();
    });
    wb.on("stop", () => {
      stopHums();
      cutSong();
    });
    wb.on("players", () => {
      const keep = new Set();
      for (const p of wb.players || []) if (wb.player(p.sid)) keep.add(p.sid);
      forget(keep);
    });
  }
  requestAnimationFrame(frame);
}

main().catch((e) => console.error(e));
