import hashlib
import json
import math
import random
import re
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

import rpp
from rpp import amp, fxchain, hplp, rel

HERE = Path(__file__).resolve().parent
CAT = json.loads((HERE / "songs_b_samples.json").read_text())
DL = Path(r"D:\projects\sound-libraries\_downloads")
EDGE = 0.4
LEAD = 8.0
REF = -26.0
RATE = 48000
STEP = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
QUALITY = {
    "": (0, 4, 7), "m": (0, 3, 7), "7": (0, 4, 7, 10), "m7": (0, 3, 7, 10), "maj7": (0, 4, 7, 11), "6": (0, 4, 7, 9), "m6": (0, 3, 7, 9),
    "dim7": (0, 3, 6, 9), "dim": (0, 3, 6), "7sus": (0, 5, 7, 10), "sus": (0, 5, 7), "m7b5": (0, 3, 6, 10), "5": (0, 7), "add9": (0, 4, 7, 14),
    "m9": (0, 3, 7, 10, 14), "maj9": (0, 4, 7, 11, 14), "9": (0, 4, 7, 10, 14), "7b9": (0, 4, 7, 10, 13), "9sus": (0, 5, 7, 10, 14), "madd9": (0, 3, 7, 14), "7s": (0, 4, 10), "5": (0, 7),
}
TIMPANI = {1: 41.46, 2: 46.77, 3: 49.47, 4: 52.05, 5: 54.57}
HEAD = [(0, .75, 69), (.75, .75, 81), (1.5, .75, 76), (2.25, .75, 73)]
HEAD_E = [(0, .75, 71), (.75, .75, 80), (1.5, .75, 76), (2.25, .75, 73)]
HOOK_A = HEAD + [(3, .5, 74), (3.5, .5, 73)]
HOOK_B = HEAD + [(3, .25, 74), (3.25, .25, 73), (3.5, .5, 69)]
HOOK_E = HEAD_E + [(3, .5, 74), (3.5, .5, 73)]
HOOK_F = HEAD_E + [(3, .25, 74), (3.25, .25, 73), (3.5, .5, 69)]
RISE = [(0, 5.5, 73, 69), (5.5, 2.5, 76, 73), (8, 5.5, 78, 74), (13.5, 2.5, 80, 76), (16, 4, 81, 78), (20, 1.5, 83, 80), (21.5, 2.5, 85, 81), (24, 7, 83, 80)]
RECORDED = {
    "anvil": [("booth-r1/flac/fs675479.flac", t, .55) for t in (1.850, 8.440, 10.000, 13.355)],
    "anvilbig": [("booth-r1/flac/fs675479.flac", t, 1.3) for t in (5.830, 11.970, 19.045)],
    "boiler": [("booth-r1/flac/fs636878.flac", .020, .29)],
    "chuff": [("parks-r1/flac/fs623817.flac", .045, .5)],
    "hiss": [("parks-r1/flac/bsb0227.flac", .04, 3.6)],
    "latch": [("avatar-dungeon-r1/flac/fs391794.flac", t, .14) for t in (14.150, 15.560, 16.800, 18.105)],
    "chain": [("avatar-dungeon-r1/flac/fs235960.flac", .86, 1.5)],
    "clank": [("booth-r1/flac/fs383338.flac", t, .5) for t in (1.740, 11.790, 20.190)],
}
RING = dict(kick=.7, snare=.6, side=.3, brush=.45, stir=1.6, hat=.22, hatb=.22, hatopen=.5, chik=.3, ride=1.6, bell=1.8, crash=3.6, swellm=3.2, stack=.8, choke=.5,
            tomhi=.9, tomlo=1.1, tomfl=1.4, cowbell=.4, wood=.25, shakdn=.3, shakup=.3, claves=.3, ratchet=1.1, ratchetcrank=.5, tri=2.2, trimute=.3, belltree=3.2,
            tamb=.5, osnare=.32, obass=1.1, clash=2.8, clashtight=.6, gong=5, bassdrum=1.6, anvil=.55, anvilbig=1.3, boiler=1.4, chuff=.45, hiss=3.0, latch=.13, chain=1.4, clank=.5)
_wav = {}
SRC = HERE / "work" / "b" / "src"


def midi(name):
    m = re.fullmatch(r"([A-G])([#b]?)(-?\d)", name)
    return 12 * (int(m.group(3)) + 1) + STEP[m.group(1)] + {"#": 1, "b": -1, "": 0}[m.group(2)]


def pc(name):
    return (STEP[name[0]] + {"#": 1, "b": -1}.get(name[1:2], 0)) % 12


def chord(symbol):
    body, _, bass = symbol.partition("/")
    m = re.fullmatch(r"([A-G][#b]?)(.*)", body)
    root = pc(m.group(1))
    return dict(root=root, tones=[(root + q) % 12 for q in QUALITY[m.group(2)]], bass=pc(bass) if bass else root, name=symbol)


def changes(text, meter=4):
    out = []
    for bar, part in enumerate(x for x in text.split("|") if x.strip()):
        marks = part.split()
        for i, c in enumerate(marks):
            out.append((bar * meter + i * meter / len(marks), meter / len(marks), chord(c)))
    return out


def parse(text):
    out, at = [], 0.0
    for token in text.replace("|", " ").split():
        m = re.fullmatch(r"(r|[A-G][#b]?-?\d(?:\+[A-G][#b]?-?\d)*)([.>~<*^]*)/([\d.]+)", token)
        if not m:
            raise ValueError(token)
        d = float(m.group(3))
        if m.group(1) != "r":
            out.append((at, d, [midi(x) for x in m.group(1).split("+")], m.group(2)))
        at += d
    return out, at


def stage(path, width=1.0, start=0.0, limit=14.0):
    key = (str(path), width, start)
    if key in _wav:
        return _wav[key]
    st = Path(path).stat()
    name = hashlib.sha1(f"{path}|{width}|{start}|{limit}|{st.st_size}".encode()).hexdigest()[:14]
    out = SRC / f"{re.sub(r'[^A-Za-z0-9]', '_', Path(path).stem)[:30]}_{name}.wav"
    if not out.exists():
        SRC.mkdir(parents=True, exist_ok=True)
        sr = sf.info(str(path)).samplerate
        x, sr = sf.read(str(path), start=int(start * sr), frames=int(limit * sr), dtype="float64", always_2d=True)
        if x.shape[1] == 2:
            m, s = x.mean(axis=1), (x[:, 0] - x[:, 1]) / 2 * width
            x = np.stack([m + s, m - s], axis=1) if width else m[:, None]
        if sr != RATE:
            g = math.gcd(sr, RATE)
            x = resample_poly(x, RATE // g, sr // g, axis=0)
        tmp = out.with_suffix(f".{random.getrandbits(32):x}.wav")
        sf.write(tmp, x.astype(np.float32), RATE, subtype="FLOAT")
        tmp.replace(out)
    _wav[key] = str(out)
    return str(out)


class Part:
    def __init__(self, name, banks, db=0.0, pan=0.0, room=-12.0, fx=(), width=.7, lay=0.0, ring=None, bite=None, delay=None):
        self.name, self.banks, self.db, self.pan, self.room, self.fx, self.width = name, banks, db, pan, room, list(fx), width
        self.lay, self.ring, self.bite, self.delay = lay, ring, bite, delay


class Song:
    def __init__(self, name, bpm, bars, parts, seed=1, swing=.5, grid=.5, hall=(2.2, 5200, 22, 220), master=(), notes=""):
        self.name, self.bpm, self.bars, self.notes = name, bpm, bars, notes
        self.beat = 60 / bpm
        self.length = bars * 4 * self.beat
        self.parts = {p.name: p for p in parts}
        self.rng = random.Random(seed)
        self.swing, self.grid = swing, grid
        self.hall, self.master = hall, list(master)
        self.items = {p.name: [] for p in parts}
        self.ink = []
        self.turn = {}
        self.warn = []
        self.meter = 4
        self.themes = []
        trim = HERE / f"songs_b_trim_{name}.json"
        self.trim = json.loads(trim.read_text()) if trim.exists() else {}

    def time(self, beat):
        cell = 2 * self.grid
        k = math.floor(beat / cell + 1e-9)
        f = beat / cell - k
        f = f * 2 * self.swing if f < .5 else self.swing + (f - .5) * 2 * (1 - self.swing)
        return (k + f) * cell * self.beat

    def choose(self, bank, pitch, vel, wide=False):
        if bank == "hornsec" and pitch > 63:
            bank = "horn"
        every = [r for r in CAT[bank] if not r.get("skip")]
        near = min(abs(r["root"] - pitch) for r in every)
        if near > 4:
            self.warn.append(f"{bank} stretched {near} semitones at {pitch}")
        rows = [r for r in every if abs(r["root"] - pitch) == near]
        layers = sorted({r["layer"] for r in rows})
        want = layers[max(0, min(len(layers) - 1, int((vel - 34) / 82 * len(layers))))]
        rows = [r for r in rows if r["layer"] == want]
        if wide and len(rows) < 4:
            rows += [r for r in every if r["layer"] == want and near < abs(r["root"] - pitch) <= max(3, near + 2)]
        key = (bank, pitch, want)
        self.turn[key] = self.turn.get(key, self.rng.randrange(4)) + 1
        return rows[self.turn[key] % len(rows)]

    def put(self, part, at, length, r, rate, db, fin, fout, skip=0.0, width=None, path=None, onset=None, what=""):
        room = (min(r["dur"], 14.0) - r["onset"] - skip) / rate
        if length > room * 1.06 and what:
            self.warn.append(f"{part} {what} at {at:.1f}s wants {length:.2f}s has {room:.2f}s")
        length = min(length, room)
        if length <= .01:
            return
        p = self.parts[part]
        self.items[part].append(dict(path=path or r["file"], pos=at, len=length, soffs=(r["onset"] if onset is None else onset) + skip, rate=rate, db=db, fin=min(fin, length * .6),
                                     fout=min(fout, length * .85), width=p.width if width is None else width, what=what))

    def note(self, part, beat, dur, pitch, vel=84, art="", tie=False, role="harmony", ring=None, push=0.0):
        p = self.parts[part]
        vel = max(20, min(124, vel + self.rng.uniform(-3, 3) + (8 if ">" in art else 0)))
        at = self.time(beat) + p.lay + push + self.rng.uniform(-.006, .008)
        secs = self.time(beat + dur) - self.time(beat)
        kind = "short" if "." in art and "short" in p.banks else "pluck" if "pluck" in p.banks and ("*" in art or "long" not in p.banks) else "long"
        bank = p.banks[kind]
        self.ink.append(dict(part=part, beat=beat, dur=dur, pitch=pitch, vel=vel, role=role, kind=kind))
        r = self.choose(bank, pitch, vel, kind == "short")
        rate = 2 ** ((pitch - r["root"] - r["tune"]) / 12)
        db = 28 * math.log10(vel / 100) + REF - r["level"] + self.trim.get(f"{part}|{pitch}|{kind}", 0) + (4 if "pizz" in bank else 0)
        what = f"{bank} {pitch}"
        if kind == "pluck":
            tail = ring if ring is not None else p.ring if p.ring is not None else .25
            hold = secs if "." not in art else min(secs * .5, .16)
            self.put(part, at, max(hold, .06) + tail, r, rate, db, .001, tail * .9, what="")
            return
        if kind == "short":
            self.put(part, at - min(.09, r["rise"] / rate), min(max(secs, .14), .5) + .12, r, rate, db + 1, .003, .13)
            return
        reach = r["attack"]
        lead = min(reach + .1, .8) if tie else max(0, reach - .06)
        has = (min(r["dur"], 14.0) - r["onset"] - lead) / rate
        if bank == "hornsec" and secs * .97 + .13 > has:
            self.put(part, at - .03, has, r, rate, db, .07 if tie else .02 if reach < .12 else .05, .7, lead)
            q = self.choose(bank, pitch, vel)
            bend = 2 ** ((pitch - q["root"] - q["tune"]) / 12)
            left = secs * .97 + .13 - has + .75
            self.put(part, at - .03 + has - .75, left, q, bend, 28 * math.log10(vel / 100) + REF - q["level"], .6, .14, max(0, q["attack"]) + .1)
            return
        if "<" in art:
            self.put(part, at - .1, secs + .35, r, rate, db, secs * .55, .4, max(0, reach - .1), what=what)
        elif tie:
            self.put(part, at - .045, secs + .15, r, rate, db, .07, .13, min(reach + .1, .8), what=what)
        else:
            if "^" in art and secs > 1:
                q = self.choose(bank, pitch, min(124, vel + 34))
                bend = 2 ** ((pitch - q["root"] - q["tune"]) / 12)
                self.put(part, at + secs * .12, secs * .86 + .1, q, bend, 28 * math.log10(min(124, vel + 6) / 100) + REF - q["level"], secs * .7, .16, max(0, q["attack"]) + .1)
                db -= 3
            self.put(part, at - .03, secs * .97 + .13, r, rate, db, .02 if reach < .12 else .05, .14, max(0, reach - .06), what=what)
            if p.bite and secs > .2 and "short" in p.banks and "~" not in art:
                q = self.choose(p.banks["short"], pitch, vel)
                bend = 2 ** ((pitch - q["root"] - q["tune"]) / 12)
                self.put(part, at - min(.09, q["rise"] / bend), .26, q, bend, 28 * math.log10(vel / 100) + REF - q["level"] + p.bite, .003, .16)

    def line(self, part, bar, text, vel=84, up=0, tr=0, art="", role="melody", slur=True, shape=(0, 0), ring=None):
        notes, total = parse(text)
        flat = [p for _, _, ps, _ in notes for p in ps]
        low, top = min(flat), max(flat)
        before = None
        for at, d, ps, mark in notes:
            for p in ps:
                v = vel + (6 * ((p - low) / (top - low) - .5) if top > low else 0) + (3 if at % 4 == 0 else 0) + shape[0] + (shape[1] - shape[0]) * at / total
                joined = slur and before is not None and abs(before[1] - at) < 1e-6 and p not in before[0]
                self.note(part, bar * 4 + at, d, p + 12 * up + tr, v, mark + art, tie=joined and "." not in mark + art, role=role, ring=ring)
            before = (ps, at + d)
        return total / 4

    def hook(self, bar, kind, voices, key=0, minor=False, stretch=1.0):
        for v in voices:
            part, octave, vel, art, cut = (list(v) + ["", "all"][len(v) - 3:])[:5]
            shape = {"a": HOOK_A, "b": HOOK_B, "e": HOOK_E, "f": HOOK_F}[kind]
            pick_ = {"all": range(9), "head": range(3), "mid": range(1, 4), "tail": range(3, 9), "last": range(4, 9), "octave": range(2)}[cut]
            before = None
            for i, (at, d, p) in enumerate(shape):
                if i not in pick_:
                    continue
                q = p - (1 if minor and p % 12 == 1 else 0) + key + 12 * octave
                lift = {0: 2, 1: 5, 2: 2, 3: 0, 4: 1, 5: -3}.get(i, -2)
                self.note(part, bar * 4 + at * stretch, d * stretch, q, vel + lift, art, tie=before == i - 1 and "." not in art and "*" not in art and d * stretch * self.beat > .3 and i != 1, role="theme")
                before = i
            self.themes.append((bar, part, kind, cut))

    def rise(self, bar, part, octave=0, vel=84, art="", key=0, minor=False, upto=8, start=0, under=False, stretch=1.0, shape=(0, 0), role="theme"):
        for i, (at, d, p, low) in enumerate(RISE):
            if not start <= i < upto:
                continue
            q = (low if under else p)
            if minor and q % 12 in (1, 6):
                q -= 1
            if minor and q % 12 == 8 and i in (3, 5):
                q -= 1
            self.note(part, bar * 4 + at * stretch, d * stretch, q + key + 12 * octave, vel + (0, 2, 3, 4, 6, 6, 9, 4)[i] + shape[0] + (shape[1] - shape[0]) * i / 7, art, tie=i > start and "." not in art, role=role)
        self.themes.append((bar, part, "rise", "under" if under else "all"))

    def voicings(self, plan, low, high, count, first=None):
        last, out = None, []
        for _, _, c in plan:
            tones = c["tones"]
            if len(tones) > count:
                tones = ([tones[1]] + tones[3:] + [tones[2], tones[0]])[:count]
            pool = [n for n in range(low, high + 1) if n % 12 in tones]
            best = None
            stack = [[n] for n in pool]
            while stack:
                v = stack.pop()
                if len(v) == count:
                    names = {n % 12 for n in v}
                    cost = len(set(tones) - names) * 9 + (0 if c["tones"][1] in names else 14)
                    cost += sum(max(0, b - a - 9) + max(0, 3 - (b - a)) * 3 + (30 if b - a == 1 else 0) for a, b in zip(v, v[1:]))
                    cost += sum(abs(a - b) for a, b in zip(v, last)) if last else abs(sum(v) / count - (first or (low + high) / 2)) * 2
                    if best is None or cost < best[0]:
                        best = (cost, v)
                    continue
                stack += [v + [n] for n in pool if n > v[-1]]
            last = best[1]
            out.append(last)
        return out

    def pad(self, parts, bar, text, low, high, vel=60, shape=(0, 0), art="", first=None):
        plan = changes(text, self.meter)
        lines = self.voicings(plan, low, high, len(parts), first)
        end = plan[-1][0] + plan[-1][1]
        for i, part in enumerate(parts):
            j = 0
            while j < len(plan):
                k = j
                while k + 1 < len(plan) and lines[k + 1][i] == lines[j][i] and (plan[k + 1][0] + plan[k + 1][1] - plan[j][0]) * self.beat < 4:
                    k += 1
                at, d = plan[j][0], plan[k][0] + plan[k][1] - plan[j][0]
                self.note(part, bar * 4 + at, d, lines[j][i], vel + shape[0] + (shape[1] - shape[0]) * at / end, art, tie=j > 0 and lines[j - 1][i] != lines[j][i], role="pad")
                j = k + 1

    def comp(self, part, bar, text, low, high, count, hits, vel=66, art=".", dur=.5, roll=0.0, first=None, bars=None, ring=None):
        plan = changes(text, self.meter)
        lines = self.voicings(plan, low, high, count, first)
        m = self.meter
        total = int(round((plan[-1][0] + plan[-1][1]) / m))
        span = max(1, math.ceil(max(h[0] if isinstance(h, tuple) else h for h in hits) // m + 1))
        for b in range(0, total, span):
            for h in hits:
                beat, lift, d = (h + (0, dur)[len(h) - 1:]) if isinstance(h, tuple) else (h, 0, dur)
                at = b * m + beat
                if at >= total * m or bars and int(at // m) not in bars:
                    continue
                i = max(n for n, x in enumerate(plan) if x[0] <= at + 1e-6)
                for n, pitch in enumerate(lines[i]):
                    self.note(part, bar * 4 + at, d, pitch, vel + lift, art, push=n * roll, ring=ring)

    def arp(self, part, bar, text, low, high, count, step, pattern, vel=60, art="", ring=None, shape=(0, 0), first=None, skip=()):
        plan = changes(text, self.meter)
        lines = self.voicings(plan, low, high, count, first)
        end = plan[-1][0] + plan[-1][1]
        for n in range(round(end / step)):
            at = n * step
            key = pattern[n % len(pattern)]
            if key is None or at in skip:
                continue
            i = max(k for k, x in enumerate(plan) if x[0] <= at + 1e-6)
            self.note(part, bar * 4 + at, step, lines[i][key % count] + 12 * (key // count), vel + (5 if at % self.meter == 0 else 0) + shape[0] + (shape[1] - shape[0]) * at / end, art, ring=ring, role="arp")

    def hit(self, part, name, beat, vel=80, length=None, db=0.0, rate=1.0, push=0.0, room=1.0):
        p = self.parts[part]
        at = self.time(beat) + p.lay + push + self.rng.uniform(-.004, .005)
        vel = max(12, min(124, vel + self.rng.uniform(-4, 4)))
        loud = 28 * math.log10(vel / 100) + db
        ring = length * self.beat if length else RING.get(name, 1.0)
        if name in RECORDED:
            takes = RECORDED[name]
            self.turn[name] = self.turn.get(name, -1) + 1
            f, start, span = takes[self.turn[name] % len(takes)]
            level = loudness(str(DL / f), start)
            fake = dict(dur=start + span * 1.0, onset=max(0, start - .006))
            self.put(part, at - .004, min(ring, span) / rate, fake, rate, loud + REF - level, .001, ring * .6, path=str(DL / f))
            return
        rows = CAT[name]
        layers = sorted({r["layer"] for r in rows})
        want = layers[max(0, min(len(layers) - 1, int((vel - 14) / 104 * len(layers))))]
        rows = [r for r in rows if r["layer"] == want]
        self.turn[name, want] = self.turn.get((name, want), 0) + 1
        r = rows[self.turn[name, want] % len(rows)]
        db = loud + REF - r["level"]
        self.put(part, at - .002, ring, r, rate, db, .0008, ring * .8)
        if r.get("room") and room:
            self.put(part, at - .002, ring, r, rate, db - 5 + 20 * math.log10(room), .0008, ring * .8, path=r["room"])

    def grid16(self, part, name, bars, pattern, step=.25, vel=1.0, db=0.0, rate=1.0, length=None, room=1.0):
        pattern = pattern.replace(" ", "")
        span = len(pattern) * step / 4
        bar = bars[0]
        while bar < bars[1] - 1e-9:
            for i, c in enumerate(pattern):
                if c != "." and bar + i * step / 4 < bars[1] - 1e-9:
                    self.hit(part, name, bar * 4 + i * step, (10 + 11 * int(c)) * vel, db=db, rate=rate, length=length, room=room)
            bar += span

    def swell(self, part, beat, beats, vel=70, name="cymswell"):
        r = CAT[name][0]
        lead = min(beats * self.beat, r["peak"])
        self.put(part, self.time(beat) - lead, lead + .25, r, 1, 28 * math.log10(vel / 100) + REF - r["level"] - 6, lead * .7, .24, r["peak"] - lead)

    def timp(self, part, beat, name, vel=84, ring=1.8, roll=None):
        pitch = midi(name)
        drum = min(TIMPANI, key=lambda k: abs(TIMPANI[k] - pitch))
        bank = "timproll" if roll else "timp"
        rows = [r for r in CAT[bank] if f"Timpani{drum}_" in r["file"]]
        want = 1 if vel < 50 else 3 if vel < 96 else 4
        lay = min({r["layer"] for r in rows}, key=lambda x: abs(x - want))
        rows = [r for r in rows if r["layer"] == lay]
        self.turn[bank] = self.turn.get(bank, 0) + 1
        r = rows[self.turn[bank] % len(rows)]
        rate = 2 ** ((pitch - TIMPANI[drum]) / 12)
        db = 28 * math.log10(vel / 100) + REF - r["level"]
        self.ink.append(dict(part=part, beat=beat, dur=roll or 1, pitch=pitch, vel=vel, role="bass", kind="timp"))
        if roll:
            secs = roll * self.beat
            self.put(part, self.time(beat), secs + .08, r, rate, db, secs * .85, .1, .4)
        else:
            self.put(part, self.time(beat) - .004, ring, r, rate, db, .001, ring * .75)

    def project(self, desc=""):
        p = Loop(self.name, "loopb", desc or self.notes, self.length)
        p.song = self
        p.release = 200
        p.channels = 2
        p.loop = (LEAD - EDGE, LEAD + self.length + EDGE)
        p.loop_len = self.length
        p.loop_edge = EDGE
        p.master_fx = self.master or [hplp(30, 17000)]
        for part in self.parts.values():
            for it in self.items[part.name]:
                p.uses.append(dict(track=part.name, path=rel(it["path"])))
        return p


_level = {}


def loudness(path, start):
    if (path, start) not in _level:
        from songs_b_samples import weigh
        sr = sf.info(path).samplerate
        x, sr = sf.read(path, start=int(start * sr), frames=int(.3 * sr), dtype="float64", always_2d=True)
        y = weigh(x.mean(axis=1), sr) ** 2
        w = int(.005 * sr)
        e = np.sort(y[:len(y) // w * w].reshape(-1, w).mean(axis=1))[-18:]
        _level[path, start] = 10 * math.log10(e.mean() + 1e-12)
    return _level[path, start]


class Loop(rpp.Proj):
    def text(self, pattern, gain_db, ceiling, sr=48000, nocomp=False, stems=False):
        s = self.song
        end = self.loop[1]
        out = ['<REAPER_PROJECT 0.1 "7.0/win64" 0', "  SAMPLERATE 48000 1 0", "  PANLAW 1", "  PANMODE 3", f'  RENDER_FILE "{rpp.RENDER}"', f"  RENDER_PATTERN {pattern}",
               f"  RENDER_FMT 0 2 {sr}", "  RENDER_1X 0", f"  RENDER_RANGE 0 0.000000 {end:.6f} 0 0", "  RENDER_RESAMPLE 3 0 1", "  RENDER_ADDTOPROJ 0",
               f"  RENDER_STEMS {3 if stems else 0}", "  RENDER_DITHER 0", "  <RENDER_CFG", "    ZXZhdxgAAA==", "  >", "  MASTER_NCH 2 2", "  MASTER_VOLUME 1.000000 0 -1 -1 1"]
        out += fxchain("MASTERFXLIST", self.chains(gain_db, ceiling, nocomp), 2)
        names = [n for n in s.parts if s.items[n]]
        sel = ["    SEL 1"] if stems else []
        for n in names:
            part = s.parts[n]
            out += ["  <TRACK", f'    NAME "{n}"', f"    VOLPAN {amp(part.db):.6f} {part.pan:.3f} -1 -1 1", *sel, "    NCHAN 2", "    MAINSEND 1 0"]
            out += fxchain("FXCHAIN", part.fx, 4)
            for it in s.items[n]:
                src = stage(it["path"], it["width"])
                for cyc in (-1, 0, 1):
                    at = LEAD + it["pos"] + cyc * s.length
                    if at < 0 or at >= end:
                        continue
                    out += ["    <ITEM", f"      POSITION {at:.6f}", f"      LENGTH {it['len']:.6f}", "      LOOP 0", f"      FADEIN 1 {it['fin']:.6f} 0 1 0 0 0",
                            f"      FADEOUT 1 {it['fout']:.6f} 0 1 0 0 0", "      MUTE 0 0", f"      VOLPAN {amp(it['db']):.6f} 0 1 -1", f"      SOFFS {it['soffs']:.6f}",
                            f"      PLAYRATE {it['rate']:.8f} 0 0 -1 0 0.0025", "      CHANMODE 0", "      <SOURCE WAVE", f'        FILE "{src}"', "      >", "    >"]
            out.append("  >")
        for bus, chain, key in (("Hall", [("wob/hall", list(s.hall))], "room"), ("Echo", [("delay/delay_tempo", None)], "delay")):
            if bus == "Echo":
                continue
            out += ["  <TRACK", f'    NAME "{bus}"', "    VOLPAN 1 0 -1 -1 1", *sel, "    NCHAN 2", "    MAINSEND 1 0"]
            for i, n in enumerate(names):
                if s.parts[n].room is not None:
                    out.append(f"    AUXRECV {i} 0 {amp(s.parts[n].room):.6f} 0 0 0 0 0 0 -1:U 0 -1 ''")
            out += fxchain("FXCHAIN", chain, 4)
            out.append("  >")
        out.append(">")
        return "\n".join(out) + "\n"
