import json
import math
import random
import re
from pathlib import Path

import numpy as np
import soundfile as sf

import songs_c_score as score
from songs_b_samples import weigh

HERE = Path(__file__).resolve().parent
CAT = json.loads((HERE / "songs_c_samples.json").read_text())
STRIKES = HERE / "work" / "c" / "strikes.json"
DL = Path(r"D:\projects\sound-libraries\_downloads")
VCSL = HERE / "work" / "c" / "vcsl"
STEP = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
REF = -26.0
QUALITY = {
    "": (0, 4, 7), "m": (0, 3, 7), "7": (0, 4, 7, 10), "m7": (0, 3, 7, 10), "maj7": (0, 4, 7, 11), "6": (0, 4, 7, 9),
    "m6": (0, 3, 7, 9), "dim7": (0, 3, 6, 9), "dim": (0, 3, 6), "7sus": (0, 5, 7, 10), "sus": (0, 5, 7), "m7b5": (0, 3, 6, 10), "5": (0, 7)
}
PLAYERS = {
    "Violins I": dict(long="vln", short="vlnspic", pizz="vlnpizz", trem="vlntrem", pan=-.34, room=-10, bite=-8, hp=170, many=2, wide=.12),
    "Violins II": dict(long="vln", short="vlnspic", pizz="vlnpizz", trem="vlntrem", pan=-.2, room=-11, bite=-10, hp=170),
    "Violas": dict(long="vla", short="vlaspic", pizz="vlapizz", trem="vlatrem", pan=.14, room=-11, bite=-10, hp=120),
    "Celli": dict(long="vc", short="vcspic", pizz="vcpizz", trem="vctrem", pan=.3, room=-12, bite=-10, hp=60),
    "Basses": dict(long="cb", short="cbspic", pizz="cbpizz", pan=.12, room=-17, bite=-8, hp=30),
    "Harp": dict(long="harp", short="harp", pan=-.42, room=-11, hp=60),
    "Flute": dict(long="flute", short="flutestac", pan=-.08, room=-10, hp=220, many=2, wide=.12),
    "Piccolo": dict(long="picc", short="piccstac", pan=-.16, room=-10, hp=400),
    "Oboe": dict(long="oboe", short="oboestac", pan=.08, room=-10, hp=200),
    "Clarinet": dict(long="clar", short="clarstac", pan=-.14, room=-10, hp=120),
    "Bassoon": dict(long="bsn", short="bsnstac", pan=.17, room=-10, hp=60),
    "Horns": dict(long="horn", short="hornstac", pan=-.24, room=-8, hp=70, many=4, wide=.2),
    "Trumpets": dict(long="tpt", short="tptstac", pan=.19, room=-9, hp=150, many=3, wide=.16, bite=-7),
    "Trombones": dict(long="tbn", short="tbnstac", pan=.27, room=-9, hp=60, many=3, wide=.14, bite=-6),
    "Tuba": dict(long="tuba", short="tubastac", pan=.2, room=-13, hp=30, bite=-6),
    "Organ": dict(long="organ", short="organ", pan=0, room=-11, hp=30),
    "Quiet organ": dict(long="organsoft", short="organsoft", pan=0, room=-10, hp=40),
    "Piano": dict(long="grand", short="grand", pan=-.12, room=-14, hp=40),
    "Celesta": dict(long="celesta", short="celesta", pan=-.2, room=-9, hp=200),
    "Hand chimes": dict(long="chimes", short="chimes", pan=.2, room=-9, hp=150),
    "Tubular bells": dict(long="tubular", short="tubular", pan=.1, room=-9, hp=150),
    "Marimba": dict(long="marimba", short="marimba", pan=-.26, room=-12, hp=80),
    "Glockenspiel": dict(long="glock", short="glock", pan=-.3, room=-10, hp=500),
    "Xylophone": dict(long="xylo", short="xylo", pan=.24, room=-12, hp=300),
    "Timpani": dict(pan=.06, room=-11, hp=35),
    "Snare": dict(pan=-.08, room=-12, hp=140),
    "Big drums": dict(pan=0, room=-9, hp=28),
    "Bass drum": dict(pan=.02, room=-13, hp=28),
    "Cymbals": dict(pan=.24, room=-12, hp=250),
    "Small percussion": dict(pan=-.32, room=-10, hp=300),
    "Metal": dict(pan=.34, room=-9, hp=120),
    "Steam": dict(pan=-.1, room=-9, hp=110)
}
PLUCK = {"vlnpizz", "vlapizz", "vcpizz", "cbpizz", "harp", "glock", "xylo", "celesta", "chimes", "marimba", "tubular", "grand"}
RINGS = {"harp": 1.5, "glock": 1.3, "xylo": .6, "celesta": 1.4, "chimes": 2.2, "marimba": .8, "tubular": 4, "grand": .35}
TIMPANI = {1: 41.46, 2: 46.77, 3: 49.47, 4: 52.05, 5: 54.57}
TOY = VCSL / "Aerophones" / "Edge-blown Aerophones" / "Train Whistle, Toy"
TAKES = {
    "chuff": [(DL / "parks-r1/flac/fs623817.flac", .045, .5)],
    "hiss": [(DL / "parks-r1/flac/bsb0227.flac", .04, 4.1)],
    "boiler": [(DL / "booth-r1/flac/fs636878.flac", .02, 1.2)],
    "whistle": [(TOY / "Main_TrainLow_Sus-001.wav", 0, 2.6)],
    "toot": [(TOY / "Main_TrainLow_Med-001.wav", 0, 1.45)],
    "tootshort": [(TOY / "Main_TrainLow_Short-001.wav", 0, 1.05)],
}
SEAT = {"snare": "Snare", "sroll": "Snare", "bdrum": "Bass drum", "crash": "Cymbals", "choke": "Cymbals", "swell": "Cymbals", "surge": "Cymbals", "gong": "Cymbals", "taiko": "Big drums",
        "taikostick": "Big drums", "boom": "Big drums", "tenor": "Big drums", "quake": "Big drums", "anvil": "Metal", "anvildeep": "Metal", "boiler": "Metal", "ratchet": "Metal", "ratchetcrank": "Metal",
        "chuff": "Steam", "hiss": "Steam", "whistle": "Steam", "toot": "Steam", "tootshort": "Steam"}
RING = {"snare": .3, "bdrum": .8, "crash": 2.6, "choke": .5, "tri": 1.2, "trimute": .25, "wood": .2, "gong": 4.5, "taiko": .6, "taikostick": .5, "boom": 1.7, "tenor": .5, "chuff": .45, "hiss": 4,
        "boiler": 1.1, "anvil": 1, "anvildeep": 1.6, "sleigh": .4, "shakdn": .3, "shakup": .3, "tamb": .4, "claves": .25, "ratchet": 1.1, "ratchetcrank": .5, "belltree": 3}
_strikes = json.loads(STRIKES.read_text()) if STRIKES.exists() else {}
_fresh = [0]
_takes = {}


def strike(path, start, fin=0.0):
    key = f"{path}|{start:.3f}|{fin:.3f}"
    if key not in _strikes:
        sr = sf.info(str(path)).samplerate
        x, sr = sf.read(str(path), start=max(0, int(start * sr)), frames=int(.45 * sr), dtype="float64", always_2d=True)
        x = x.mean(axis=1)
        ramp = int(fin * sr)
        if ramp:
            x[:ramp] *= np.arange(ramp)[:len(x)] / ramp
        y = weigh(x, sr) ** 2
        hop = max(1, int(.001 * sr))
        w = max(1, int(.005 * sr))
        env = np.sqrt(np.convolve(y, np.ones(w) / w, "same"))[::hop]
        top = env[:200].max()
        _strikes[key] = round(float(np.argmax(env >= top * .5)) * hop / sr, 4)
        _fresh[0] += 1
        if _fresh[0] % 400 == 0:
            remember()
    return _strikes[key]


def remember():
    STRIKES.parent.mkdir(parents=True, exist_ok=True)
    STRIKES.write_text(json.dumps(_strikes))


def loudness(path, start):
    key = (str(path), start)
    if key not in _takes:
        sr = sf.info(str(path)).samplerate
        x, sr = sf.read(str(path), start=int(start * sr), frames=int(.3 * sr), dtype="float64", always_2d=True)
        y = weigh(x.mean(axis=1), sr) ** 2
        w = int(.005 * sr)
        e = np.sort(y[:len(y) // w * w].reshape(-1, w).mean(axis=1))[-18:]
        _takes[key] = 10 * math.log10(e.mean() + 1e-12)
    return _takes[key]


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
    for bar, part in enumerate(x for x in text.replace("\n", " ").split("|") if x.strip()):
        marks = part.split()
        for i, c in enumerate(marks):
            out.append((bar * meter + i * meter / len(marks), meter / len(marks), chord(c)))
    return out


def parse(text, meter=4):
    notes = []
    bars = [b for b in text.replace("\n", " ").split("|") if b.strip()]
    for i, bar in enumerate(bars):
        at = i * meter
        for token in bar.split():
            m = re.fullmatch(r"(r|[A-G][#b]?-?\d)([.>~*]*)/([\d.]+)", token)
            if not m:
                raise ValueError(token)
            d = float(m.group(3))
            if m.group(1) != "r":
                notes.append((at, d, midi(m.group(1)), m.group(2)))
            at += d
        if abs(at - (i + 1) * meter) > 1e-6:
            raise ValueError(f"bar {i + 1} has {at - i * meter} beats: {bar}")
    return notes, len(bars)


class Song:
    def __init__(self, name, seed, levels, notes):
        self.name, self.notes = name, notes
        self.data = score.SONGS[name]()
        self.title = self.data["title"]
        self.time = score.clock(self.data["tempo"])
        self.bars = self.data["bars"]
        self.meter = 4
        self.rng = random.Random(seed)
        self.levels = levels
        self.items = {}
        self.ink = []
        self.turn = {}
        self.part = ""
        self.role = "harmony"
        self.trim = {}
        self.leadtrim = {}
        self.cut = None
        self.end = score.seconds(self.data)
        self.score = self.data["lead"].notes

    def span(self, beat, dur):
        return self.time(beat + dur) - self.time(beat)

    def sung(self, beat):
        live = [n for n in self.score if n["beat"] <= beat + 1e-6 < n["beat"] + n["len"]]
        if not live:
            return None
        n = live[-1]
        return n["turn"] if n["turn"] and beat >= n["beat"] + .25 - 1e-6 else n["midi"]

    def choose(self, bank, pitch, vel, taken=()):
        rows = [r for r in CAT[bank] if not r.get("skip")]
        fresh = [r for r in rows if r["file"] not in taken and abs(r["root"] - pitch) <= 4]
        rows = fresh or rows
        near = min(abs(r["root"] - pitch) for r in rows)
        rows = [r for r in rows if abs(r["root"] - pitch) == near]
        layers = sorted({r["layer"] for r in rows})
        want = layers[max(0, min(len(layers) - 1, int((vel - 45) / 60 * len(layers))))]
        rows = [r for r in rows if r["layer"] == want]
        key = (bank, pitch, want)
        self.turn[key] = self.turn.get(key, self.rng.randrange(4)) + 1
        return rows[self.turn[key] % len(rows)]

    def put(self, player, at, length, r, rate, db, fin, fout, skip=0, side=0, aim=True, until=None):
        start = r["onset"] + skip
        if aim:
            at -= strike(r["file"], start, fin * rate) / rate
        early = -at - score.LEAD_IN
        if early > 0:
            at, length, start = at + early, length - early, start + early * rate
        length = min(length, (r["dur"] - start) / rate)
        limit = until if until is not None else self.cut
        if limit is not None and at + length > limit:
            length = limit - at
            fout = min(max(fout, .05), .09)
        if length <= .012:
            return
        self.items.setdefault(player, []).append(dict(path=r["file"], pos=at, len=length, soffs=start, rate=rate, db=db + (self.leadtrim if self.role == "lead" else self.trim).get(self.part, 0), fin=min(fin, length * .5), fout=min(fout, length * .8),
                                                     lead=self.role == "lead", side=side, part=self.part))

    def note(self, player, beat, dur, pitch, vel=84, art="", bank=None, tie=False, loose=1.0, role="harmony", until=None):
        p = PLAYERS[player]
        lead = role == "lead"
        vel = max(20, min(124, vel + self.rng.uniform(-3, 3) * (.5 if lead else 1)))
        at = self.time(beat) + (self.rng.uniform(-.002, .002) if lead else self.rng.uniform(-.006, .007) * loose)
        secs = self.span(beat, dur)
        if "*" in art and "pizz" in p:
            bank = p["pizz"]
        if "~" in art and "trem" in p:
            bank = p["trem"]
        if "." in art:
            bank = bank or p["short"]
        elif bank is None:
            bank = p["long"] if secs >= .24 or "~" in art or tie else p["short"]
        if pitch < 69 and bank == "flutestac":
            bank = p["long"]
        loud = 24 * math.log10(vel / 100) + (1.8 if ">" in art else 0)
        self.ink.append(dict(player=player, beat=beat, dur=dur, pitch=pitch, part=self.part, role=role, bank=bank))
        self.role = role
        many = p.get("many", 1)
        taken = set()
        for k in range(many):
            side = p.get("wide", 0) * (2 * k / (many - 1) - 1) if many > 1 else 0
            bend = self.rng.uniform(-.05, .05) if k else 0
            late = (self.rng.uniform(-.002, .004) if lead else self.rng.uniform(.001, .011)) if k else 0
            self.voice(player, at + late, secs, pitch, vel, bank, loud - 8 * math.log10(many), tie, taken, bend, side, ">" in art, until)

    def voice(self, player, at, secs, pitch, vel, bank, loud, tie, taken, bend, side, hard, until):
        p = PLAYERS[player]
        r = self.choose(bank, pitch, vel, taken)
        taken.add(r["file"])
        rate = 2 ** ((pitch + bend - r["root"] - r["tune"]) / 12)
        db = loud + REF - r["level"]
        if bank in PLUCK:
            db += {"cbpizz": 2.5}.get(bank, 0 if bank not in ("vlnpizz", "vlapizz", "vcpizz") else 4)
            ring = RINGS.get(bank, .75)
            self.put(player, at, max(secs, .12) + ring, r, rate, db, .001, ring * .9, side=side, until=until)
            return
        if bank == p.get("short") and bank != p.get("long"):
            body = min(max(secs * 1.05, .13), .42)
            self.put(player, at, body + .11, r, rate, db + 1.5, .003, .13, side=side, until=until)
            return
        reach = r["attack"]
        if tie:
            self.put(player, at - .05, secs + .15, r, rate, db, .07, .13, min(reach + .12, .8), side, aim=False, until=until)
            return
        skip = max(0, reach - .07)
        fin = .022 if reach < .12 else .04
        self.put(player, at, secs * .97 + .13, r, rate, db, fin, .13, skip, side, until=until)
        if "bite" in p and secs > .15:
            q = self.choose(p["short"], pitch, vel, taken)
            rate = 2 ** ((pitch + bend - q["root"] - q["tune"]) / 12)
            self.put(player, at, .26, q, rate, loud + REF - q["level"] + p["bite"] + (3 if hard else 0) + (5 if self.role == "lead" else 0), .003, .16, side=side, until=until)

    def lead(self, bars, parts, vel=96, kinds=None, shape=(0, 0), hold=None):
        a, b = bars[0] * 4, bars[1] * 4
        rows = [n for n in self.score if a <= n["beat"] < b and (kinds is None or n["kind"] in kinds)]
        for n in rows:
            later = [m["beat"] for m in self.score if m["beat"] > n["beat"] + 1e-6]
            nxt = self.time(later[0]) if later else self.end
            pieces = [(n["beat"], n["len"], n["midi"])] if not n["turn"] else [(n["beat"], .25, n["midi"]), (n["beat"] + .25, n["len"] - .25, n["turn"])]
            v = vel + 5 * ((n["midi"] - 69) / 12 - .4) + (3 if n["beat"] % 4 == 0 else 0) + shape[0] + (shape[1] - shape[0]) * (n["beat"] - a) / (b - a)
            for i, (at, d, p) in enumerate(pieces):
                until = self.time(at + d) + .03 if i + 1 < len(pieces) else nxt + (.02 if n["kind"] in ("glide", "pipe") else -.004)
                for player, octave, lift, *rest in parts:
                    art = rest[0] if rest else ""
                    accent = ">" if n["beat"] % 4 in (0, .75) and "~" not in art else ""
                    self.note(player, at, d * (hold or (.96 if n["kind"] in ("glide", "pipe") else .8)), p + 12 * octave, v + lift, art + accent, role="lead", until=until)

    def line(self, player, bar, text, vel=84, octave=0, art="", role="counter", shape=None, slur=True):
        notes, bars = parse(text)
        before = None
        top, low = max(p for _, _, p, _ in notes), min(p for _, _, p, _ in notes)
        for at, d, p, mark in notes:
            v = vel + (5 * ((p - low) / (top - low) - .5) if top > low else 0) + (3 if at % 4 == 0 else 0)
            if shape:
                v += shape[0] + (shape[1] - shape[0]) * at / (bars * 4)
            joined = slur and before is not None and abs(before[0] + before[1] - at) < 1e-6 and before[2] != p and self.span(bar * 4 + at, d) >= .24
            self.note(player, bar * 4 + at, d, p + 12 * octave, v, mark + art, tie=joined and "." not in art + mark and "*" not in art + mark, role=role)
            before = (at, d, p)

    def voicings(self, plan, low, high, count, first=None):
        last, out = None, []
        for _, _, c in plan:
            tones = c["tones"]
            if len(tones) > count:
                tones = ([tones[1]] + tones[3:] + [tones[0], tones[2]])[:count]
            pool = [n for n in range(low, high + 1) if n % 12 in tones]
            best = None
            stack = [[n] for n in pool]
            while stack:
                v = stack.pop()
                if len(v) == count:
                    names = {n % 12 for n in v}
                    miss = len(set(tones[:count]) - names) * 9 + (0 if c["tones"][1] in names else 14)
                    gap = sum(max(0, b - a - 9) + max(0, 3 - (b - a)) * 2 for a, b in zip(v, v[1:]))
                    move = sum(abs(a - b) for a, b in zip(v, last)) if last else abs(sum(v) / count - (first or (low + high) / 2)) * 2
                    par = 0
                    if last:
                        for i in range(count):
                            for j in range(i + 1, count):
                                if (v[j] - v[i]) % 12 in (0, 7) and (last[j] - last[i]) % 12 == (v[j] - v[i]) % 12 and v[i] != last[i]:
                                    par += 6
                    cost = miss + gap + move + par
                    if best is None or cost < best[0]:
                        best = (cost, v)
                    continue
                stack += [v + [n] for n in pool if n > v[-1]]
            last = best[1]
            out.append(last)
        return out

    def pad(self, players, bar, text, low, high, vel=62, swell=0, first=None, art=""):
        plan = changes(text)
        lines = self.voicings(plan, low, high, len(players), first)
        end = plan[-1][0] + plan[-1][1]
        for i, player in enumerate(players):
            j = 0
            while j < len(plan):
                k = j
                while k + 1 < len(plan) and lines[k + 1][i] == lines[j][i] and self.span(bar * 4 + plan[j][0], plan[k + 1][0] + plan[k + 1][1] - plan[j][0]) < 3.7:
                    k += 1
                at, d = plan[j][0], plan[k][0] + plan[k][1] - plan[j][0]
                self.note(player, bar * 4 + at, d, lines[j][i], vel + swell * at / end, art, tie=j > 0 and lines[j - 1][i] != lines[j][i])
                j = k + 1

    def bass(self, players, bar, text, hits, vel=84, art=".", role="bass", walk=()):
        plan = changes(text)
        bars = round((plan[-1][0] + plan[-1][1]) / 4)
        for b in range(bars):
            for i, (at, d) in enumerate(hits):
                t = b * 4 + at
                c = [x for x in plan if x[0] <= t + 1e-6][-1][2]
                for player, floor, lift in players:
                    p = floor + (c["bass"] - floor) % 12
                    if i in walk:
                        up = (c["root"] + 7 - p) % 12
                        q = p + (up if up <= 7 else up - 12)
                        p = q if self.make_way(bar * 4 + t, q) == q else p
                    self.note(player, bar * 4 + t, d, p, vel + lift + (4 if i == 0 else 0), art, role=role)

    def drive(self, player, bar, text, floor, figure, vel=74, step=.25, accents=(0, 3, 6, 9, 12, 14), lift=9, role="harmony", shape=(0, 0)):
        plan = changes(text)
        bars = round((plan[-1][0] + plan[-1][1]) / 4)
        for b in range(bars):
            for i, f in enumerate(figure):
                if f is None:
                    continue
                t = b * 4 + i * step
                c = [x for x in plan if x[0] <= t + 1e-6][-1][2]
                base = floor + (c["root"] - floor) % 12
                tones = [base + (q - c["root"]) % 12 for q in c["tones"][:3]]
                self.note(player, bar * 4 + t, step, tones[f % 3] + 12 * (f // 3), vel + (lift if i in accents else 0) + shape[0] + (shape[1] - shape[0]) * t / (bars * 4), ".", role=role)

    def runs(self, player, bar, text, scale, low, high, vel=74, role="fill", start=None, only=None, art="."):
        plan = changes(text)
        bars = round((plan[-1][0] + plan[-1][1]) / 4)
        names = {pc(x) for x in scale.split()}
        here, way = start or (low + high) // 2, 1
        for beat in range(bars * 4):
            c = [x for x in plan if x[0] <= beat + 1e-6][-1][2]
            odd = set(c["tones"]) - names
            allowed = names - {(t + 1) % 12 for t in odd} - {(t - 1) % 12 for t in odd} | set(c["tones"])
            pool = [n for n in range(low - 8, high + 9) if n % 12 in allowed]
            goal = [n for n in pool if n % 12 in c["tones"] and low <= n <= high]
            here = min(goal, key=lambda n: abs(n - here - way))
            i = pool.index(here)
            if not 0 <= i + 4 * way < len(pool) or not low <= pool[i + 4 * way] <= high:
                way = -way
            for k in range(4):
                if only is None or beat % 4 in only:
                    self.note(player, bar * 4 + beat + k / 4, .25, pool[i + k * way], vel + (6 if k == 0 else 0), art, role=role)
            here = pool[i + 4 * way]

    def theme(self, parts, bar, forms, key, minor=False, stretch=1, vel=90, role="counter", slur=False, art=""):
        for name, octave, lift in parts:
            before = None
            for k, form in enumerate(forms):
                for step, d, n in score.FORMS[minor][form]:
                    p = midi(key) + n - 69 + 12 * octave
                    v = vel + lift + 7 * ((n - 69) / 12 - .4) + (3 if step == 0 else 0)
                    self.note(name, (bar + k * stretch) * 4 + step * stretch, d * stretch, p, v, art, tie=slur and before not in (None, p), role=role)
                    before = p

    def make_way(self, beat, pitch):
        top = self.sung(beat)
        if top is None:
            return pitch
        gap = (top - pitch) % 12
        return pitch + 1 if gap == 1 else pitch - 1 if gap == 11 else pitch

    def comp(self, players, bar, text, low, high, hits, vel=66, art=".", dur=.7, first=None, bars=None):
        plan = changes(text)
        lines = self.voicings(plan, low, high, len(players), first)
        for b in range(int(round((plan[-1][0] + plan[-1][1]) / 4))):
            if bars is not None and b not in bars:
                continue
            for h in hits:
                beat, lift = h if isinstance(h, tuple) else (h, 0)
                at = b * 4 + beat
                i = max(n for n, x in enumerate(plan) if x[0] <= at + 1e-6)
                for player, pitch in zip(players, lines[i]):
                    self.note(player, bar * 4 + at, dur, self.make_way(bar * 4 + at, pitch), vel + lift, art)

    def stab(self, players, beat, name, low, high, dur, vel, art=">"):
        line = self.voicings([(0, 1, chord(name))], low, high, len(players))[0]
        for player, pitch in zip(players, line):
            self.note(player, beat, dur, pitch, vel, art)

    def arpeggio(self, player, bar, text, low, high, step, pattern, vel=60, art="", count=4, first=None, shape=(0, 0)):
        plan = changes(text)
        lines = self.voicings(plan, low, high, count, first)
        end = plan[-1][0] + plan[-1][1]
        for n in range(round(end / step)):
            at = n * step
            i = max(k for k, x in enumerate(plan) if x[0] <= at + 1e-6)
            key = pattern[n % len(pattern)]
            if key is not None:
                self.note(player, bar * 4 + at, step, lines[i][key % count] + 12 * (key // count), vel + (5 if n % len(pattern) == 0 else 0) + shape[0] + (shape[1] - shape[0]) * at / end, art)

    def gliss(self, player, beat, beats, names, low, high, vel=70, down=False, shape=(0, 0)):
        pool = [n for n in range(low, high + 1) if n % 12 in {pc(x) for x in names.split()}]
        pool = pool[::-1] if down else pool
        for i, p in enumerate(pool):
            self.note(player, beat + beats * i / len(pool), beats / len(pool), p, vel + shape[0] + (shape[1] - shape[0]) * i / len(pool), role="fill")

    def hit(self, name, beat, vel=80, length=None, fout=None, at_peak=False, rate=1.0, db=0.0):
        self.role = "drums"
        player = SEAT.get(name, "Small percussion")
        level = 26 * math.log10(max(8, vel + self.rng.uniform(-3, 3)) / 100) + REF + db
        at = self.time(beat) + self.rng.uniform(-.003, .004)
        ring = RING.get(name, 1)
        if name in TAKES:
            path, start, secs = TAKES[name][0]
            r = dict(file=str(path), onset=start, dur=start + secs)
            long = min(self.span(beat, length) if length else ring, secs / rate)
            smooth = name in ("whistle", "toot", "tootshort", "hiss")
            self.put(player, at, long, r, rate, level - loudness(path, start + (.2 if smooth else 0)), .02 if smooth else .001, fout or (.12 if name in ("toot", "whistle", "tootshort") else ring * .7), aim=not smooth)
            return
        rows = CAT[name]
        layers = sorted({r["layer"] for r in rows})
        want = layers[max(0, min(len(layers) - 1, int(vel / 118 * len(layers))))]
        rows = [r for r in rows if r["layer"] == want]
        self.turn[name, want] = self.turn.get((name, want), 0) + 1
        r = rows[self.turn[name, want] % len(rows)]
        level -= r["level"] + {"swell": 13, "surge": 13, "quake": 8}.get(name, 0)
        if at_peak:
            lead = min(self.time(beat) - self.time(beat - length), r["peak"])
            self.put(player, at - lead, lead + .12, r, 1, level, lead * .6, .14, r["peak"] - lead, aim=False)
            return
        self.put(player, at, self.span(beat, length) if length else ring, r, rate, level, .001, fout or ring * .85)

    def beatbox(self, name, bars, pattern, vel=1.0, rate=1.0, db=0.0, step=.25, shape=(1, 1)):
        pattern = pattern.replace(" ", "")
        span = len(pattern) * step / 4
        bar = bars[0]
        while bar < bars[1] - 1e-9:
            for i, c in enumerate(pattern):
                at = bar + i * step / 4
                if c != "." and at < bars[1] - 1e-9:
                    self.hit(name, at * 4, (14 + 11 * int(c)) * vel * (shape[0] + (shape[1] - shape[0]) * (at - bars[0]) / (bars[1] - bars[0])), rate=rate, db=db)
            bar += span

    def roll(self, beat, beats, vel=(30, 80)):
        n = max(3, round(self.span(beat, beats) / .068))
        for i in range(n):
            self.hit("snare", beat + beats * i / n, vel[0] + (vel[1] - vel[0]) * i / n - 5 * (i % 2), length=.17 / self.span(beat, 1), fout=.1)

    def timpani(self, beat, name, vel=84, ring=1.5):
        self.role = "drums"
        pitch = midi(name)
        while pitch < 40:
            pitch += 12
        while pitch > 57:
            pitch -= 12
        drum = min(TIMPANI, key=lambda k: abs(TIMPANI[k] - pitch))
        want = 1 if vel < 48 else 3 if vel < 98 else 4
        rows = [r for r in CAT["timp"] if f"Timpani{drum}_Hit" in r["file"]]
        lay = min({r["layer"] for r in rows}, key=lambda x: abs(x - want))
        rows = [r for r in rows if r["layer"] == lay]
        self.turn["timp"] = self.turn.get("timp", 0) + 1
        r = rows[self.turn["timp"] % len(rows)]
        self.ink.append(dict(player="Timpani", beat=beat, dur=1, pitch=pitch, part=self.part, role="bass", bank="timp"))
        self.put("Timpani", self.time(beat), ring, r, 2 ** ((pitch - TIMPANI[drum] - r["tune"]) / 12), 24 * math.log10(vel / 100) + REF - r["level"], .001, ring * .7)

    def thunder(self, beat, beats, name, vel=70):
        self.role = "drums"
        pitch = midi(name)
        drum = min(TIMPANI, key=lambda k: abs(TIMPANI[k] - pitch))
        r = [r for r in CAT["timproll"] if f"Timpani{drum}_Roll_v3" in r["file"]][0]
        secs = self.span(beat, beats)
        self.ink.append(dict(player="Timpani", beat=beat, dur=beats, pitch=pitch, part=self.part, role="bass", bank="timproll"))
        self.put("Timpani", self.time(beat), secs + .05, r, 2 ** ((pitch - TIMPANI[drum] - r["tune"]) / 12), 24 * math.log10(vel / 100) + REF - r["level"], secs * .9, .1, .5, aim=False)
