import hashlib, json, math, os, queue, random, re, shutil, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt
import reaper
from lib import n, name_of
from rpp import amp, volume, limiter

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.join(HERE, "work", "songs_a")
SRC = os.path.join(WORK, "src")
RENDER = os.path.join(WORK, "render")
RPP = os.path.join(HERE, "rpp")
FX = os.path.join(HERE, "songs_a_fx")
CAT = json.load(open(os.path.join(HERE, "songs_a_catalog.json")))
SLOT0 = 7100
REF = -24.0
LEAD = 10.0
EDGE = 0.4
PLUCK = {"flstac", "clstac", "obstac", "bsstac", "tptstac", "vcspic", "nylon", "egtr", "grand", "upright", "bass", "ebass", "harp", "vibes", "vcpizz", "vlnpizz", "vlapizz", "vlaspic", "vlnspic"}


def tone(hp=30, low=0, lf=200, pk=0, pf=800, q=1, high=0, hf=6000, lp=20000):
    return ("songs_a/tone", [hp, lf, low, pf, pk, q, hf, high, lp])


def glue(th=-18, ratio=1.6, at=25, rel=240, knee=6):
    return ("songs_a/glue", [th, ratio, at, rel, knee])


def hall(decay=1.8, pre=18, damp=5500, low=180, size=1):
    return ("songs_a/hall", [decay, pre, damp, low, size])


_mem = {}


def read(path):
    if path not in _mem:
        _mem[path] = sf.read(path, dtype="float32", always_2d=True)
    return _mem[path]


def bake(path, start, secs, env, cut, ch):
    st = os.stat(path)
    key = hashlib.sha1(f"{path}|{st.st_size}|{start:.4f}|{secs:.3f}|{env}|{cut}|{ch}".encode()).hexdigest()[:14]
    out = os.path.join(SRC, f"{re.sub(r'[^A-Za-z0-9]+', '_', os.path.splitext(os.path.basename(path))[0])}_{key}.wav")
    if not os.path.exists(out):
        x, sr = read(path)
        a = round(start * sr)
        y = x[a:a + round(secs * sr)]
        if ch == 1 and y.shape[1] == 2:
            y = y.mean(axis=1, keepdims=True)
        if cut:
            y = sosfilt(butter(1, cut, "low", fs=sr, output="sos"), y, axis=0).astype("float32")
        if env:
            t = np.linspace(0, 1, len(y))
            y = y * (10 ** (np.interp(t, [p[0] for p in env], [p[1] for p in env]) / 20))[:, None].astype("float32")
        tmp = out + f".{os.getpid()}.part.wav"
        sf.write(tmp, y, sr, subtype="FLOAT")
        os.replace(tmp, out)
    return out


BITE = dict(vln="vlnspic", vla="vlaspic", vc="vcspic")
TIMP = {1: 41.46, 2: 46.77, 3: 49.47, 4: 52.05, 5: 54.57}
SHAPES = {
    None: None,
    "arch": ((0, -3), (.35, 0), (.7, 0), (1, -4)),
    "swell": ((0, -9), (.75, 0), (1, -1)),
    "fade": ((0, 0), (.3, -.5), (1, -9)),
    "bloom": ((0, -5), (.4, 0), (1, 0)),
}


class Song:
    def __init__(self, name, bpm, meter, bars, swing=0.0, grid=.5, seed=1, unit=1.0, desc=""):
        self.name, self.bpm, self.meter, self.bars, self.swing, self.grid, self.desc = name, bpm, meter, bars, swing, grid, desc
        self.beat = 60 / bpm * unit
        self.length = round(bars * meter * self.beat * 300) / 300
        self.beat = self.length / (bars * meter)
        self.bpm = 60 / self.beat
        self.rng = random.Random(seed)
        self.tracks, self.order, self.ink, self.turn, self.uses = {}, [], [], {}, {}
        self.halls = {}
        self.theme = []
        self.master = []

    def bus(self, name, fx, db=0):
        self.halls[name] = dict(name=name, fx=fx, db=db)

    def track(self, name, db=0, pan=0, fx=(), send=None, mono=False, late=0.0, loose=.006, role="harmony"):
        self.tracks[name] = dict(name=name, db=db, pan=pan, fx=list(fx), send=send or {}, items=[], mono=mono, late=late, loose=loose, role=role)
        self.order.append(name)
        return name

    def when(self, beat):
        if self.swing:
            cell = self.grid * 2
            k = math.floor(beat / cell + 1e-6)
            f = beat - k * cell
            half = self.grid
            f = f * (1 + self.swing) if f <= half else half * (1 + self.swing) + (f - half) * (1 - self.swing)
            beat = k * cell + f
        return beat * self.beat

    def pick(self, inst, pitch, vel, alt):
        rows = [r for r in CAT[inst] if not r.get("skip")]
        near = min(abs(r["root"] - pitch) for r in rows)
        same = [r for r in rows if abs(r["root"] - pitch) == near]
        if inst == "nylon" and alt:
            same = [r for r in rows if abs(r["root"] - pitch) <= max(1, near)]
        if inst in ("flute", "aflute"):
            bank = rows + [r for r in CAT["fluteexp"] if not r.get("skip")] if inst == "flute" else rows
            same = [r for r in bank if abs(r["root"] - pitch) <= max(2, near)]
        layers = sorted({r["layer"] for r in same})
        want = layers[max(0, min(len(layers) - 1, int((vel - 35) / 75 * len(layers))))]
        rows = [r for r in same if r["layer"] == want]
        key = (inst, pitch, want)
        self.turn[key] = self.turn.get(key, -1) + 1
        return rows[self.turn[key] % len(rows)]

    def put(self, trk, at, secs, r, start, rate, db, fin, fout, env=None, cut=None):
        t = self.tracks[trk]
        avail = (r["dur"] - start) / rate - .01
        secs = min(secs, avail)
        if secs < .02:
            return
        ch = 1 if t["mono"] else r["ch"]
        if env:
            path = bake(r["file"], start, secs * rate, env, cut, ch)
        else:
            path = bake(r["file"], start, min(r["dur"] - start, 12.0), None, cut, ch)
        t["items"].append(dict(file=path, pos=at, len=secs, rate=rate, db=db, fin=min(fin, secs * .5), fout=min(fout, secs * .9)))
        self.uses.setdefault(r["file"], set()).add(trk)

    def note(self, trk, inst, beat, dur, pitch, vel=80, ring=None, slur=False, shape=None, push=0.0, alt=True, soft=True):
        t = self.tracks[trk]
        if isinstance(pitch, str):
            pitch = n(pitch)
        vel = max(12, min(124, vel + self.rng.gauss(0, 2.2)))
        at = self.when(beat) + t["late"] + push + max(-2.2, min(2.2, self.rng.gauss(0, 1))) * t["loose"]
        end = self.when(beat + dur)
        secs = end - self.when(beat)
        r = self.pick(inst, pitch, vel, alt)
        rate = 2 ** ((pitch - r["root"] - r["tune"]) / 12)
        db = 30 * math.log10(vel / 90) + REF - r["level"]
        self.ink.append(dict(track=trk, inst=inst, beat=beat, dur=dur, pitch=pitch, vel=round(vel), role=t["role"], ring=ring))
        if inst in PLUCK:
            cut = None
            if soft and inst in ("nylon", "bass", "vibes", "upright", "harp"):
                cut = 2600 if vel < 48 else 3800 if vel < 62 else 5600 if vel < 74 else 9000 if vel < 86 else None
            lead = min(.06, r["rise"] / rate) if inst.endswith(("spic", "stac")) or inst in ("vcpizz", "vlnpizz", "vlapizz", "ebass") else 0
            tail = .16 if ring is None else ring
            self.put(trk, at - lead, secs + tail, r, r["onset"], rate, db, .0015, max(.05, tail * 1.1), None, cut)
            return
        section = inst in ("vln", "vla", "vc", "cb")
        env = SHAPES[shape]
        if section and BITE.get(inst) and (secs < 1.0 or not slur):
            q = self.pick(BITE[inst], pitch, vel, True)
            bend = 2 ** ((pitch - q["root"] - q["tune"]) / 12)
            self.put(trk, at - min(.06, q["rise"] / bend), min(.3, secs + .1), q, q["onset"], bend, db + r["level"] - q["level"] - (6 if secs < .4 else 10), .003, .16)
        tail = ring if ring is not None else (.35 if section else .12)
        if slur:
            skip = min(r["attack"] + (.25 if section else .1), 1.0) + self.rng.uniform(0, .12)
            soak = min(.16, max(.03, secs * .3)) if section else min(.055, max(.02, secs * .25))
            self.put(trk, at - .045, secs + .045 + tail, r, r["onset"] + skip, rate, db, soak, tail * 1.1, env)
        else:
            skip = max(0, r["attack"] - (.16 if section else .06))
            self.put(trk, at - (.1 if section else .03), secs + (.1 if section else .03) + tail, r, r["onset"] + skip, rate, db, .14 if section else .018, tail * 1.1, env)

    def line(self, trk, inst, bar, text, vel=80, octave=0, ring=None, slur=True, shape=None, long=None, arc=5):
        at = bar * self.meter
        notes = []
        for b, part in enumerate([x for x in text.replace("\n", " ").split("|") if x.strip()]):
            c = at
            for tok in part.split():
                m = re.fullmatch(r"(r|[A-G][#b]?-?\d)([.>'~]*)/([\d.]+)", tok)
                if not m:
                    raise ValueError(tok)
                d = float(m.group(3))
                if m.group(1) != "r":
                    if "~" in m.group(2) and notes:
                        notes[-1][1] += d
                    else:
                        notes.append([c, d, n(m.group(1)) + 12 * octave, m.group(2)])
                c += d
            at += self.meter
            if abs(c - at) > 1e-6:
                raise ValueError(f"{self.name} {trk} bar {bar + b}: {c - at + self.meter} beats in {part}")
        if not notes:
            return
        lo, hi = min(x[2] for x in notes), max(x[2] for x in notes)
        prev = None
        for i, (b, d, p, mark) in enumerate(notes):
            v = vel + (arc * ((p - lo) / (hi - lo) - .5) if hi > lo else 0)
            v += 6 if ">" in mark else 0
            v -= 7 if "'" in mark else 0
            joined = slur and prev and abs(prev[0] + prev[1] - b) < 1e-6 and prev[2] != p and "." not in prev[3]
            secs = d * self.beat
            dd = d * (.55 if "." in mark else 1 if inst in PLUCK or (i + 1 < len(notes) and abs(notes[i + 1][0] - b - d) < 1e-6 and notes[i + 1][2] != p) else .94)
            sh = shape if shape is not None else (long if secs > 1.1 and inst not in PLUCK else None)
            self.note(trk, inst, b, dd, p, v, ring=ring, slur=bool(joined), shape=sh)
            prev = (b, d, p, mark)

    def strum(self, trk, inst, beat, dur, pitches, vel=70, spread=.014, up=False, ring=None, tilt=0):
        ps = [n(p) if isinstance(p, str) else p for p in (pitches.split() if isinstance(pitches, str) else pitches)]
        for i, p in enumerate(ps[::-1] if up else ps):
            self.note(trk, inst, beat, dur, p, vel + tilt * i, ring=ring, push=i * spread)

    def hit(self, trk, name, beat, vel=70, secs=None, rate=1.0, peak=False, fout=None):
        t = self.tracks[trk]
        rows = CAT["k_" + name]
        vel = max(5, min(124, vel + self.rng.gauss(0, 3)))
        layers = sorted({r["layer"] for r in rows})
        want = layers[max(0, min(len(layers) - 1, int(vel / 120 * len(layers))))]
        rows = [r for r in rows if r["layer"] == want]
        self.turn["k", name, want] = self.turn.get(("k", name, want), self.rng.randrange(4)) + 1
        r = rows[self.turn["k", name, want] % len(rows)]
        db = 30 * math.log10(vel / 90) + REF - r["level"]
        at = self.when(beat) + t["late"] + max(-2, min(2, self.rng.gauss(0, 1))) * t["loose"]
        if peak:
            lead = min(secs, r["peak"])
            self.put(trk, at - lead, lead + .5, r, r["onset"] + r["peak"] - lead, 1, db - 15, lead * .7, .45)
            return
        ring = secs or min(r["ring"] + .1, 3.5)
        self.put(trk, at - .001, ring, r, r["onset"], rate, db, .0006, fout or ring * .8)
        self.ink.append(dict(track=trk, inst="k_" + name, beat=beat, dur=0, pitch=None, vel=round(vel), role="drums", ring=None))

    def timp(self, trk, beat, pitch, vel=70, roll=0):
        t = self.tracks[trk]
        p = n(pitch) if isinstance(pitch, str) else pitch
        while p < 40:
            p += 12
        while p > 56:
            p -= 12
        drum = min(TIMP, key=lambda k: abs(TIMP[k] - p))
        rows = CAT[f"k_troll{drum}" if roll else f"k_timp{drum}"]
        want = min((r["layer"] for r in rows), key=lambda x: abs(x - (3 if roll else 1 if vel < 45 else 3 if vel < 90 else 4)))
        rows = [r for r in rows if r["layer"] == want]
        self.turn["t", drum] = self.turn.get(("t", drum), -1) + 1
        r = rows[self.turn["t", drum] % len(rows)]
        rate = 2 ** ((p - TIMP[drum]) / 12)
        db = 30 * math.log10(vel / 90) + REF - r["level"]
        self.ink.append(dict(track=trk, inst="timp", beat=beat, dur=max(1, roll), pitch=p, vel=round(vel), role="bass", ring=None))
        if roll:
            secs = roll * self.beat
            self.put(trk, self.when(beat), secs + .1, r, r["onset"] + .4, rate, db, secs * .85, .12)
        else:
            self.put(trk, self.when(beat) - .003 + self.rng.gauss(0, t["loose"]), 1.6, r, r["onset"], rate, db, .001, 1.2)

    def text(self, gain=0.0, ceiling=-1.5, solo=None, out=None):
        end = LEAD + self.length + EDGE
        o = ['<REAPER_PROJECT 0.1 "7.0/win64" 0', "  SAMPLERATE 48000 1 0", "  PANLAW 1", "  PANMODE 3", f"  TEMPO {60 / self.beat:.6f} 4 4",
             f'  RENDER_FILE "{RENDER}"', f"  RENDER_PATTERN {out or self.name}", "  RENDER_FMT 0 2 48000", "  RENDER_1X 0",
             f"  RENDER_RANGE 0 0.000000 {end:.6f} 0 0", "  RENDER_RESAMPLE 3 0 1", "  RENDER_ADDTOPROJ 0", "  RENDER_STEMS 0", "  RENDER_DITHER 0",
             "  <RENDER_CFG", "    ZXZhdyAAAA==", "  >", "  MASTER_NCH 2 2", "  MASTER_VOLUME 1.000000 0 -1 -1 1"]
        o += chain("MASTERFXLIST", [volume(gain), *([] if solo else self.master), limiter(ceiling, 220)], 2)
        names = [x for x in self.order if self.tracks[x]["items"] and (not solo or x in solo)]
        for nm in names:
            t = self.tracks[nm]
            o += ["  <TRACK", f'    NAME "{nm}"', f"    VOLPAN {amp(t['db']):.6f} {t['pan']:.3f} -1 -1 1", "    NCHAN 2", "    MAINSEND 1 0"]
            o += chain("FXCHAIN", t["fx"], 4)
            for it in t["items"]:
                for cyc in (-1, 0, 1):
                    at = LEAD + it["pos"] + cyc * self.length
                    if at < 0 or at > end:
                        continue
                    o += ["    <ITEM", f"      POSITION {at:.6f}", f"      LENGTH {it['len']:.6f}", "      LOOP 0",
                          f"      FADEIN 1 {it['fin']:.6f} 0 1 0 0 0", f"      FADEOUT 1 {it['fout']:.6f} 0 1 0 0 0", "      MUTE 0 0",
                          f"      VOLPAN {amp(it['db']):.6f} 0 1 -1", "      SOFFS 0.000000", f"      PLAYRATE {it['rate']:.8f} 0 0 -1 0 0.0025", "      CHANMODE 0",
                          "      <SOURCE WAVE", f'        FILE "{it["file"]}"', "      >", "    >"]
            o.append("  >")
        for h in self.halls.values():
            o += ["  <TRACK", f'    NAME "{h["name"]}"', f"    VOLPAN {amp(h['db']):.6f} 0 -1 -1 1", "    NCHAN 2", "    MAINSEND 1 0"]
            for i, nm in enumerate(names):
                if h["name"] in self.tracks[nm]["send"]:
                    o.append(f"    AUXRECV {i} 0 {amp(self.tracks[nm]['send'][h['name']]):.6f} 0 0 0 0 0 0 -1:U 0 -1 ''")
            o += chain("FXCHAIN", h["fx"], 4)
            o.append("  >")
        o.append(">")
        return "\n".join(o) + "\n"


def chain(tag, fx, indent):
    if not fx:
        return []
    p = " " * indent
    o = [p + "<" + tag, p + "  SHOW 0", p + "  LASTSEL 0", p + "  DOCKED 0"]
    for name, vals in fx:
        o += [p + "  BYPASS 0 0 0", p + f'  <JS {name} ""', p + "    " + " ".join(f"{v:g}" for v in vals) + " -" * (64 - len(vals)), p + "  >", p + "  FLOATPOS 0 0 0 0", p + "  WAK 0 0"]
    o.append(p + ">")
    return o


SLOTS = queue.Queue()
for _i in range(12):
    SLOTS.put(SLOT0 + _i)


def render(text, out, keep=None):
    slot = SLOTS.get()
    try:
        os.makedirs(RENDER, exist_ok=True)
        eff = os.path.join(reaper.WORK, f"reaper-res-{slot}", "Effects", "songs_a")
        os.makedirs(eff, exist_ok=True)
        for f in os.listdir(FX):
            shutil.copyfile(os.path.join(FX, f), os.path.join(eff, f))
        path = keep or os.path.join(WORK, out + ".rpp")
        with open(path, "w", newline="\r\n", encoding="utf-8") as f:
            f.write(text)
        wav = os.path.join(RENDER, out + ".wav")
        if os.path.exists(wav):
            os.remove(wav)
        for _ in range(3):
            for f in os.listdir(FX):
                os.makedirs(eff, exist_ok=True)
                shutil.copyfile(os.path.join(FX, f), os.path.join(eff, f))
            code, log = reaper.render(path, slot=slot, timeout=240)
            if "refusing" in log:
                raise SystemExit(log)
            need = [os.path.join(reaper.WORK, f"reaper-res-{slot}", "Effects", *f.split("/")) for f in reaper.JSFX + ["songs_a/" + f for f in os.listdir(FX)]]
            if os.path.exists(wav) and os.path.getsize(wav) > 10000 and all(os.path.exists(f) for f in need):
                return wav
        raise RuntimeError(f"no render for {out} ({code}): {log}")
    finally:
        SLOTS.put(slot)


def load(wav, whole=False):
    x, sr = sf.read(wav, dtype="float64", always_2d=True)
    return (x if whole else x[round(LEAD * sr):]), sr


os.makedirs(SRC, exist_ok=True)
