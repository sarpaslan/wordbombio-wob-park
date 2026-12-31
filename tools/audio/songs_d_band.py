import json
import math
import os
import random
import re
from pathlib import Path

import numpy as np
import soundfile as sf

import songs_c_band as old
import songs_d_score as score
from songs_b_samples import weigh
from songs_c_band import TIMPANI, changes, chord, midi, pc

HERE = Path(__file__).resolve().parent
CAT = json.loads((HERE / "songs_d_samples.json").read_text())
for _name, _rows in CAT.items():
    for _row in _rows:
        _row["bank"] = _name
HOLD = {name: float(np.median([r["hold"] for r in rows if "hold" in r and not r.get("skip")])) for name, rows in CAT.items() if any("hold" in r for r in rows)}
CACHE = HERE / "work" / "d" / "strikes"
REF = -26.0
MARKS = dict(ppp=30, pp=40, p=52, mp=64, mf=76, f=90, ff=104, fff=116)
CHAIRS = ("Sopranos", "Altos", "Tenors", "Bass voices")

PLAYERS = {
    "Violins I": dict(long=["vln"], short=["vlnspic"], pizz=["vlnpizz"], trem=["vlntrem"], pan=-.42, seat=1, room=-6, bite=-8, hp=170, many=2, wide=.14, chair=("fiddle", -11)),
    "Violins II": dict(long=["vln"], short=["vlnspic"], pizz=["vlnpizz"], trem=["vlntrem"], pan=-.2, seat=2, room=-6, bite=-10, hp=170),
    "Violas": dict(long=["vla"], short=["vlaspic"], pizz=["vlapizz"], trem=["vlatrem"], pan=.16, seat=3, room=-6, bite=-10, hp=120),
    "Celli": dict(base=1, long=["vc"], short=["vcspic"], pizz=["vcpizz"], trem=["vctrem"], pan=.36, seat=4, room=-7, bite=-9, hp=55),
    "Basses": dict(base=3, long=["cb"], short=["cbspic"], pizz=["cbpizz"], pan=.14, seat=8, room=-13, bite=-8, hp=30),
    "Solo violin": dict(long=["fiddlevib", "fiddle"], short=["fiddlestac"], pizz=["snap"], pan=-.14, seat=2, room=-8, hp=180, solo=True),
    "Harp": dict(base=2, long=["harp"], short=["harp"], pan=-.46, seat=5, room=-6, hp=60),
    "Flute": dict(long=["flute"], short=["flutestac"], pan=-.12, seat=6, room=-7, hp=220, many=2, wide=.1),
    "Piccolo": dict(long=["picc"], short=["piccstac"], pan=-.2, seat=6, room=-7, hp=400, solo=True),
    "Oboe": dict(long=["oboe"], short=["oboestac"], pan=.1, seat=7, room=-7, hp=200, solo=True),
    "English horn": dict(long=["corang"], short=["corangstac"], pan=.06, seat=7, room=-7, hp=150, solo=True),
    "Clarinet": dict(long=["clar"], short=["clarstac"], pan=-.18, seat=6, room=-7, hp=120, solo=True),
    "Bass clarinet": dict(long=["bcl"], short=["bclstac"], pan=-.24, seat=6, room=-9, hp=50, solo=True),
    "Bassoon": dict(long=["bsn"], short=["bsnstac"], pan=.2, seat=7, room=-8, hp=55, solo=True),
    "Contrabassoon": dict(base=2, long=["cbsn"], short=["cbsnstac"], pan=.26, seat=7, room=-12, hp=30, solo=True),
    "Tin whistle": dict(long=["soprec"], short=["soprecstac"], pan=-.1, seat=2, room=-7, hp=450, solo=True),
    "Recorder": dict(long=["altrec"], short=["altrecstac"], pan=.14, seat=3, room=-7, hp=250, solo=True),
    "Ocarina": dict(long=["ocarina"], short=["ocarina"], pan=.2, seat=3, room=-7, hp=400, solo=True),
    "Harmonica": dict(long=["harmonica"], short=["harmonica"], pan=-.16, seat=2, room=-9, hp=200, solo=True),
    "Accordion": dict(long=["accordion"], short=["accordion"], pan=.22, seat=3, room=-11, hp=110, solo=True),
    "Kazoo": dict(long=["kazoo"], short=["kazoo"], pan=.12, seat=3, room=-12, hp=180, many=2, wide=.2),
    "Horns": dict(long=["horn", "hornsec", "hornphil", "horn"], short=["hornstac", "hornphilstac"], pan=-.28, seat=5, room=-4, hp=70, many=4, wide=.22, bite=-10),
    "Trumpets": dict(long=["tpt", "tptphil", "tptvib"], short=["tptstac", "tptphilstac"], mute=["tptmute"], pan=.2, seat=7, room=-5, hp=150, many=3, wide=.18, bite=-8),
    "Trombones": dict(long=["tbn", "tbnphil", "tbn"], short=["tbnstac", "tbnphilstac"], pan=.34, seat=8, room=-5, hp=55, many=3, wide=.16, bite=-7),
    "Tuba": dict(base=1.5, long=["tuba"], short=["tubastac", "tubaphilstac"], pan=.24, seat=8, room=-9, hp=30, bite=-7),
    "Sopranos": dict(long=["sopah", "sopahwide", "sopah"], short=["sopah", "sopahwide", "sopah"], oh=["sopoh", "sopohwide", "sopoh"], oo=["sopoo", "sopoowide", "sopoo"], pan=-.38, seat=5, room=-2, hp=200, many=3, wide=.3),
    "Altos": dict(long=["altah", "altahwide", "altah"], short=["altah", "altahwide", "altah"], oh=["altoh", "altohwide", "altoh"], oo=["altoo", "altoowide", "altoo"], pan=-.14, seat=6, room=-2, hp=170, many=3, wide=.3),
    "Tenors": dict(long=["tenah", "tenahwide", "tenah"], short=["tenah", "tenahwide", "tenah"], oh=["tenoh", "tenohwide", "tenoh"], oo=["tenoo", "tenoowide", "tenoo"], pan=.16, seat=7, room=-2, hp=110, many=3, wide=.3),
    "Bass voices": dict(long=["basah", "basahwide", "basah"], short=["basah", "basahwide", "basah"], oh=["basoh", "basohwide", "basoh"], oo=["basoo", "basoowide", "basoo"], pan=.38, seat=8, room=-3, hp=75, many=3, wide=.3),
    "Organ": dict(long=["organ"], short=["organ"], pan=0, seat=6, room=-7, hp=30),
    "Quiet organ": dict(long=["organsoft"], short=["organsoft"], pan=0, seat=6, room=-6, hp=40),
    "Piano": dict(long=["grand"], short=["grand"], pan=-.12, seat=2, room=-11, hp=40),
    "Celesta": dict(long=["celesta"], short=["celesta"], pan=-.24, seat=5, room=-6, hp=200),
    "Hand chimes": dict(long=["chimes"], short=["chimes"], pan=.2, seat=7, room=-6, hp=150),
    "Tubular bells": dict(long=["tubular"], short=["tubular"], pan=.12, seat=7, room=-6, hp=150),
    "Marimba": dict(long=["marimba"], short=["marimba"], pan=-.28, seat=5, room=-9, hp=80),
    "Vibraphone": dict(long=["vibes"], short=["vibes"], pan=.24, seat=7, room=-8, hp=120),
    "Balafon": dict(long=["balafon"], short=["balafon"], pan=.28, seat=7, room=-9, hp=110),
    "Glockenspiel": dict(base=-2, long=["glock"], short=["glock"], pan=-.32, seat=5, room=-7, hp=500),
    "Xylophone": dict(long=["xylo"], short=["xylo"], pan=.26, seat=7, room=-9, hp=300),
    "Banjo": dict(base=2, long=["banjo"], short=["banjo"], pan=-.24, seat=2, room=-13, hp=110),
    "Mandolin": dict(long=["mandolin"], short=["mandolin"], trem=["mandotrem"], pan=.26, seat=3, room=-12, hp=160, many=2, wide=.16),
    "Nylon guitar": dict(long=["nylon"], short=["nylon"], pan=.2, seat=3, room=-13, hp=75),
    "Steel guitar": dict(long=["steelguitar"], short=["steelguitar"], pan=-.22, seat=2, room=-13, hp=90),
    "Electric guitar": dict(long=["egtr"], short=["egtr"], pan=.34, seat=4, room=-13, hp=90),
    "Upright bass": dict(base=4, long=["upright"], short=["upright"], pan=.05, seat=3, room=-18, hp=32),
    "Bass guitar": dict(base=4, long=["meat"], short=["meat"], pan=0, seat=3, room=-20, hp=32),
    "Timpani": dict(base=4, pan=.08, seat=6, room=-7, hp=35),
    "Snare": dict(base=2, pan=-.1, seat=6, room=-9, hp=140),
    "Big drums": dict(base=6, pan=0, seat=6, room=-6, hp=28),
    "Bass drum": dict(base=5, pan=.03, seat=7, room=-9, hp=28),
    "Hand drums": dict(base=3, pan=.22, seat=7, room=-10, hp=60),
    "Log drums": dict(base=4, pan=-.24, seat=6, room=-9, hp=70),
    "Drum kit": dict(base=3, pan=0, seat=6, room=-13, hp=32),
    "Cymbals": dict(base=2, pan=.26, seat=8, room=-9, hp=250),
    "Small percussion": dict(base=1, pan=-.32, seat=5, room=-8, hp=300),
    "Metal": dict(base=1, pan=.34, seat=8, room=-7, hp=120),
    "Body": dict(base=1, pan=.05, seat=3, room=-10, hp=34),
    "Crowd": dict(base=4, pan=-.05, seat=6, room=-6, hp=130),
    "Toys": dict(pan=.1, seat=2, room=-11, hp=180),
    "Slides": dict(pan=-.1, seat=5, room=-5, hp=60),
    "Steam": dict(pan=-.1, seat=6, room=-7, hp=110)
}
PLUCK = {"vlnpizz", "vlapizz", "vcpizz", "cbpizz", "snap", "harp", "glock", "xylo", "celesta", "chimes", "marimba", "tubular", "grand", "vibes", "balafon", "banjo", "mandolin", "nylon", "steelguitar", "egtr", "upright", "meat"}
RINGS = dict(harp=1.5, glock=1.3, xylo=.6, celesta=1.4, chimes=2.2, marimba=.8, tubular=4, grand=.35, vibes=1.6, balafon=.7, banjo=.5, mandolin=.5, nylon=.6, steelguitar=.7, egtr=.25, upright=.12, meat=.1, snap=.3)
LIFT = dict(vlnpizz=4, vlapizz=4, vcpizz=4, cbpizz=2.5, upright=3, meat=3, balafon=2, xylo=-1)
NUDGE = dict(cb=-.01, tuba=-.008, upright=.012, meat=.011, piccstac=.014, accordion=.012)
DRAWN = {"organ", "organsoft", "accordion", "harmonica", "kazoo", "sopah", "sopoh", "sopoo", "altah", "altoh", "altoo", "tenah", "tenoh", "tenoo", "basah", "basoh", "basoo"}
DRAWN |= {b + "wide" for b in DRAWN if b[3:] in ("ah", "oh", "oo")}
SEAT = {
    "Snare": "snare sroll", "Bass drum": "bdrum obass bassdrum", "Cymbals": "crash choke swell surge gong tamtam clashbig sizzle chinaroll handcymbal",
    "Big drums": "taiko taikostick boom tenor quake surdo djun tomtomhi tomtomlo tomstickhi tomsticklo framebig framesmall", "Metal": "anvil anvildeep ratchet ratchetcrank boiler",
    "Drum kit": "kick kitsnare kitside brush stir hat hatopen chik ride ridebell kitcrash kitswell stack kitchoke tomhi tomlo tomfl cowbell",
    "Hand drums": "bongohi bongolo bongomute conga congamute quinto quintomute tumba tumbamute darbukadum darbukatek darbukaslap djembe", "Log drums": "logdrum logdrumhi",
    "Body": "clap clapcrowd stomp halfstomp fingersnap chest slapstick whip", "Crowd": "hey oi ohshout goshout ugh ey argh heycrowd cheer",
    "Toys": "slideup slidedown slidewhistle clownhorn honk motorhorn squeaker boing springcoil springhit gull whistleball whistleballlong flexatone vibraslap trainwhistle washboard",
    "Steam": "chuff hiss whistle toot tootshort"
}
SEAT = {n: seat for seat, names in SEAT.items() for n in names.split()}
SIDE = dict(hat=-.3, hatopen=-.3, chik=-.3, ride=.34, ridebell=.34, kitcrash=.28, kitswell=.2, stack=-.34, kitchoke=.4, tomhi=-.2, tomlo=.12, tomfl=.32, cowbell=.16, kitsnare=-.04, kitside=-.04, brush=-.04, stir=-.04,
            bongohi=.1, bongolo=.2, conga=0, quinto=-.12, tumba=.14, logdrumhi=.24, tomtomhi=-.2, tomtomlo=.2, tomstickhi=-.2, tomsticklo=.2, framesmall=-.2, framebig=.16)
DRUM_PITCH = dict(logdrum=44.65, logdrumhi=50.99, quinto=56.63, tumba=48.96, conga=51.9, djembe=36.83, darbukadum=49.62, framesmall=47.92, bongolo=60.25, bongohi=69.82, tomtomhi=44.74, tomtomlo=41.4, agogohi=90.08, agogolo=84.0)
RING = dict(old.RING, kick=.35, kitsnare=.35, kitside=.2, brush=.3, stir=.5, hat=.12, hatopen=.45, chik=.15, ride=1.6, ridebell=1.4, kitcrash=2.4, kitswell=3, stack=.5, kitchoke=.6, tomhi=.7, tomlo=.9, tomfl=1.1, cowbell=.3,
            bassdrum=1.2, bongohi=.3, bongolo=.35, bongomute=.15, conga=.4, congamute=.2, quinto=.35, quintomute=.18, tumba=.5, tumbamute=.22, darbukadum=.5, darbukatek=.25, darbukaslap=.25, djembe=.5, logdrum=.55, logdrumhi=.5,
            framebig=1.2, framesmall=.8, tomtomhi=.9, tomtomlo=1.1, tomstickhi=.8, tomsticklo=1, surdo=.8, djun=.7, clap=.25, clapcrowd=.4, stomp=.4, halfstomp=.3, fingersnap=.2, chest=.3, slapstick=.25, whip=.28,
            hey=.7, oi=.6, ohshout=.6, goshout=.6, ugh=.5, ey=.6, argh=.7, heycrowd=.6, cheer=1.4, slideup=1.2, slidedown=1.15, slidewhistle=.8, clownhorn=.7, honk=1, motorhorn=.55, squeaker=.5, boing=1.4, springcoil=1.6,
            springhit=.8, gull=.7, whistleball=.7, whistleballlong=1.6, flexatone=1.4, vibraslap=1.2, trainwhistle=1.1, washboard=.35, agogohi=.5, agogolo=.6, cabasa=.2, cabasarub=.35, guiro=.8, guirohit=.2, castanets=.2,
            castroll=2, tamtam=5, clashbig=2.6, handcymbal=1.6, sizzle=3, chinaroll=1.2, windchimes=4, tamshake=1, tamroll=3, bigshaker=.25, bigshakerdn=.3, bigshakerup=.3, sleighshake=.8)
SWELLS = dict(swell=13, surge=13, quake=8, kitswell=6, cheer=8, chinaroll=8, slideup=8, tamroll=10, tootshort=9)
SHOUTS = dict(hey=[("heycrowd", 0, 0), ("hey", -2, .94), ("hey", -3, 1), ("hey", -3, 1.07), ("ey", -5, 1.03)], ho=[("ohshout", -1, .9), ("ohshout", -1, 1), ("ohshout", -3, 1.06), ("ugh", -7, 1)],
              oi=[("oi", 0, .96), ("oi", -1, 1.02), ("oi", -2, 1.08)], go=[("goshout", 0, .95), ("goshout", -1, 1.02), ("goshout", -2, 1.08)], ugh=[("ugh", 0, .92), ("ugh", -1, 1), ("ugh", -3, 1.06)],
              argh=[("argh", 0, .94), ("argh", -1, 1), ("argh", -2, 1.06)])
_strikes = {}
_seen = set()
for _f in CACHE.glob("*.json") if CACHE.exists() else ():
    try:
        _strikes.update(json.loads(_f.read_text()))
    except ValueError:
        pass


def strike(path, start, fin=0.0):
    key = f"{path}|{start:.3f}|{fin:.3f}"
    _seen.add(key)
    if key not in _strikes:
        sr = sf.info(str(path)).samplerate
        x, sr = sf.read(str(path), start=max(0, int(start * sr)), frames=int(.45 * sr), dtype="float64", always_2d=True)
        x = x.mean(axis=1)
        ramp = int(fin * sr)
        if ramp:
            x[:ramp] *= np.arange(ramp)[:len(x)] / ramp
        y = weigh(x, sr) ** 2
        hop, w = max(1, int(.001 * sr)), max(1, int(.005 * sr))
        env = np.sqrt(np.convolve(y, np.ones(w) / w, "same"))[::hop]
        _strikes[key] = round(float(np.argmax(env >= env[:200].max() * .5)) * hop / sr, 4) if len(env) else 0
    return _strikes[key]


def remember(name):
    CACHE.mkdir(parents=True, exist_ok=True)
    part = CACHE / f"{name}.{os.getpid()}.part"
    part.write_text(json.dumps({k: _strikes[k] for k in _seen}))
    os.replace(part, CACHE / f"{name}.json")


def gain(vel):
    return 32 * math.log10(max(4, vel) / 100)


def parse(text, meter=4):
    rows, marks = [], []
    bars = [b for b in text.replace("\n", " ").split("|") if b.strip()]
    for i, bar in enumerate(bars):
        at = i * meter
        for token in bar.split():
            if token in MARKS or token in ("<", ">"):
                marks.append((at, token))
                continue
            m = re.fullmatch(r"(r|[A-G][#b]?-?\d)([.>~*,^_ou]*)/([\d./]+)", token)
            if not m:
                raise ValueError(f"cannot read {token!r} in bar {i + 1}: {bar}")
            num = m.group(3).split("/")
            d = float(num[0]) / float(num[1]) if len(num) == 2 else float(num[0])
            if m.group(1) != "r":
                rows.append((at, d, midi(m.group(1)), m.group(2)))
            at += d
        if abs(at - (i + 1) * meter) > 1e-4:
            raise ValueError(f"bar {i + 1} has {at - i * meter} beats: {bar}")
    return rows, len(bars), marks


def dynamics(marks, base, end):
    points = []
    for i, (at, m) in enumerate(marks):
        if m in MARKS:
            hairpin = i and marks[i - 1][1] in ("<", ">")
            if points and not hairpin:
                points.append((at - 1e-6, points[-1][1]))
            points.append((at, MARKS[m]))
        else:
            if not points:
                points.append((0, base))
            points.append((at, points[-1][1]))
            if i + 1 == len(marks):
                points.append((end, points[-1][1] + (16 if m == "<" else -16)))
    if not points:
        return lambda t: base
    xs, ys = zip(*points)
    return lambda t: float(np.interp(t, xs, ys))


class Song(old.Song):
    def __init__(self, data, seed=1, levels=None, rooms=None):
        self.data = data
        self.name = data["id"]
        self.notes = []
        self.title = data["title"]
        self.time = score.clock(data["tempo"])
        self.bars = data["bars"]
        self.meter = 4
        self.rng = random.Random(seed)
        self.levels = dict(levels or {})
        self.rooms = dict(rooms or {})
        self.hall = data.get("hall", "hall")
        self.items = {}
        self.ink = []
        self.beats = []
        self.turn = {}
        self.last = {}
        self.sway = {}
        self.part = ""
        self.role = "harmony"
        self.trim = {}
        self.leadtrim = {}
        self.cut = None
        self.end = score.seconds(data)
        self.score = data["lead"].notes
        self.chart = []
        self.odd = []

    def harmony(self, bar, text):
        parts = [" ".join(p.split()) for p in text.replace("\n", " ").split("|") if p.strip()]
        for i, p in enumerate(parts):
            while len(self.chart) <= bar + i:
                self.chart.append(None)
            self.chart[bar + i] = p
        return len(parts)

    def ch(self, a, b):
        got = self.chart[a:b]
        if len(got) != b - a or None in got:
            raise ValueError(f"no chords written for bars {a} to {b}")
        return " | ".join(got)

    def chord_at(self, beat):
        bar = int(beat // 4)
        if bar >= len(self.chart) or self.chart[bar] is None:
            return None
        marks = self.chart[bar].split()
        return chord(marks[min(len(marks) - 1, int((beat - bar * 4) / 4 * len(marks) + 1e-6))])

    def drift(self, player, spread=.005):
        v = self.sway.get(player, 0) * .8 + self.rng.gauss(0, spread * .6)
        self.sway[player] = max(-.011, min(.011, v))
        return self.sway[player]

    def choose(self, bank, pitch, vel, taken=()):
        rows = [r for r in CAT[bank] if not r.get("skip")]
        fresh = [r for r in rows if r["file"] not in taken and abs(r["root"] - pitch) <= 4]
        rows = fresh or rows
        near = min(abs(r["root"] - pitch) for r in rows)
        best = [r for r in rows if abs(r["root"] - pitch) == near]
        layers = sorted({r["layer"] for r in best})
        want = layers[max(0, min(len(layers) - 1, int((vel - 42) / 64 * len(layers))))]
        best = [r for r in best if r["layer"] == want]
        used = self.last.get(bank, ())
        if len(best) == 1 and best[0]["file"] in used:
            wider = [r for r in rows if near < abs(r["root"] - pitch) <= max(2, near + 1) and abs(r["layer"] - want) <= 1 and r["file"] not in used]
            best = wider or best
        key = (bank, pitch, want)
        self.turn[key] = self.turn.get(key, self.rng.randrange(4)) + 1
        got = best[self.turn[key] % len(best)]
        self.last[bank] = (got["file"],) + tuple(used)[:1]
        return got

    def put(self, player, at, length, r, rate, db, fin, fout, skip=0, side=0, aim=True, until=None, env=None):
        start = r["onset"] + skip
        if aim:
            at -= strike(r["file"], start, fin * rate) / rate - (NUDGE.get(r.get("bank"), 0))
        early = -at - score.LEAD_IN
        if early > 0:
            at, length, start = at + early, length - early, start + early * rate
            env = [(max(0, t - early), v) for t, v in env] if env else None
        length = min(length, (r["dur"] - start - .004) / rate)
        limit = until if until is not None else self.cut
        if limit is not None and at + length > limit:
            length = limit - at
            fout = min(max(fout, .05), .09)
        if length <= .012:
            return
        self.items.setdefault(player, []).append(dict(path=r["file"], pos=at, len=length, soffs=start, rate=rate, db=db + (self.leadtrim if self.role == "lead" else self.trim).get(self.part, 0),
                                                     fin=min(fin, length * .5), fout=min(fout, length * .8), lead=self.role == "lead", side=max(-1, min(1, side)), part=self.part, env=env))

    def pick(self, p, art, secs, tie, pitch):
        if "*" in art and "pizz" in p:
            return p["pizz"], "pluck"
        if "~" in art and "trem" in p:
            return p["trem"], "long"
        if "+" in art and "mute" in p:
            return p["mute"], "long"
        if "o" in art and "oh" in p:
            return p["oh"], "short" if "." in art else "long"
        if "u" in art and "oo" in p:
            return p["oo"], "short" if "." in art else "long"
        if "." in art or (secs < .24 and not tie and p["short"] != p["long"] and "_" not in art):
            if p["short"][0] == "flutestac" and pitch < 69 or p["short"][0] == "piccstac" and pitch < 79:
                return p["long"], "short"
            return p["short"], "short"
        return p["long"], "long"

    def note(self, player, beat, dur, pitch, vel=84, art="", bank=None, tie=False, loose=1.0, role="harmony", until=None, to=None, curve=None):
        p = PLAYERS[player]
        lead = role == "lead"
        if ">" in art:
            vel += 6
        if "^" in art:
            vel += 10
        nudge = self.rng.uniform(-3, 3) * (.5 if lead else 1)
        curve = [(f, max(18, min(124, v + nudge))) for f, v in (curve or ([(0, vel), (1, to)] if to is not None else [(0, vel)]))]
        secs = self.span(beat, dur)
        at = self.time(beat) + (self.rng.uniform(-.002, .002) if lead else self.drift(player) * loose)
        if "," in art:
            secs = max(secs * .8, secs - .16)
        banks, kind = ([bank], "pluck" if bank in PLUCK else "short" if bank.endswith("stac") or bank.endswith("spic") else "long") if bank else self.pick(p, art, secs, tie, pitch)
        self.ink.append(dict(player=player, beat=beat, dur=dur, pitch=pitch, part=self.part, role=role, bank=banks[0], vel=max(v for _, v in curve), art=art))
        self.role = role
        many = p.get("many", 1)
        taken = set()
        if kind == "long" and len(banks) > 1:
            banks = [b for b in banks if HOLD.get(b, 9) > min(secs, 2.4)] or banks[:1]
        for k in range(many):
            side = p.get("wide", 0) * (2 * k / (many - 1) - 1) if many > 1 else 0
            bend = self.rng.uniform(-.055, .055) if k else self.rng.uniform(-.015, .015)
            late = (self.rng.uniform(-.002, .004) if lead else self.rng.uniform(.001, .013)) if k else 0
            level = -8 * math.log10(many) + (self.rng.uniform(-1, 1) if k else 0)
            self.voice(player, at + late, secs, pitch + bend, curve, banks[k % len(banks)], kind, level, tie, taken, side, art, until)
        if "chair" in p and role in ("lead", "counter") and pitch >= 55 and kind == "long":
            bank, less = p["chair"]
            self.voice(player, at, secs, pitch, curve, bank, "long", less, tie, taken, .05, art, until)

    def voice(self, player, at, secs, pitch, curve, bank, kind, level, tie, taken, side, art, until):
        p = PLAYERS[player]
        vel = curve[0][1]
        hard = ">" in art or "^" in art
        tops = [v for _, v in curve]
        r = self.choose(bank, round(pitch), vel if len(curve) == 1 else tops[0], taken)
        taken.add(r["file"])
        rate = 2 ** ((pitch - r["root"] - r["tune"]) / 12)
        db = gain(vel) + level + REF - r["level"]
        if bank in PLUCK:
            ring = RINGS.get(bank, .75)
            self.put(player, at, max(secs, .12) + ring, r, rate, db + LIFT.get(bank, 0), .001, ring * .9, side=side, until=until)
            return
        if kind == "short":
            body = min(max(secs * (.8 if "^" in art else 1.05), .13), .42)
            slow = bank in DRAWN or bank in p["long"]
            self.put(player, at, body + (.2 if slow else .11), r, rate, db + 1.5, .012 if slow else .003, .2 if slow else .13, max(0, r["attack"] - .09) if slow else 0, side, until=until)
            return
        reach = r["attack"]
        lead = self.role == "lead"
        soft = secs > .9 and not lead and not hard and vel < 88
        if tie:
            begin, fin, skip, aim = at - .05, .07, min(reach + .12, .8), False
            total = secs + .16
        elif soft:
            skip = reach * .4
            begin, fin, aim = at - (reach - skip) / rate * .75, .05, False
            total = secs + (at - begin) + .16
        else:
            begin, fin, skip, aim = at, .022 if reach < .12 else .04, max(0, reach - .07), True
            total = secs * .97 + .13
        self.sustain(player, begin, total, r, rate, pitch, curve, bank, level, fin, .24 if p.get("oh") else .15, skip, side, aim, until, taken, secs)
        if "bite" in p and secs > .15 and not tie and not soft and p["short"] != p["long"]:
            q = self.choose(p["short"][0], round(pitch), vel, taken)
            speed = 2 ** ((pitch - q["root"] - q["tune"]) / 12)
            self.put(player, at, .26, q, speed, gain(vel) + level + REF - q["level"] + p["bite"] + (3 if hard else 0) + (4 if lead else 0), .003, .16, side=side, until=until)

    def sustain(self, player, begin, total, r, rate, pitch, curve, bank, level, fin, fout, skip, side, aim, until, taken, secs):
        flat = len(curve) == 1
        lo, hi = min(v for _, v in curve), max(v for _, v in curve)
        breathe = flat and secs > .9 and self.role != "lead"
        grid = np.linspace(0, 1, 13 if total > 1.5 else 9)
        if flat:
            want = gain(lo) + (1.1 * np.sin(np.pi * grid ** .8) - .5 if breathe else 0 * grid)
        else:
            xs, ys = zip(*curve)
            want = np.array([gain(v) for v in np.interp(grid, xs, ys)])
        solo = PLAYERS[player].get("solo")
        if solo and hi - lo > 14:
            r = self.choose(bank, round(pitch), lo + (hi - lo) * .65, ())
            rate = 2 ** ((pitch - r["root"] - r["tune"]) / 12)
            skip = min(skip, max(0, r["attack"]))
        layers = [(r, None)]
        if hi - lo > 14 and not solo:
            soft, loud = self.choose(bank, round(pitch), lo, ()), self.choose(bank, round(pitch), hi, ())
            if soft["layer"] != loud["layer"]:
                blend = np.clip((np.interp(grid, *zip(*curve)) - lo) / (hi - lo) * 1.25 - .12, 0, 1)
                layers = [(soft, np.cos(blend * np.pi / 2)), (loud, np.sin(blend * np.pi / 2))]
        for row, weight in layers:
            speed = 2 ** ((pitch - row["root"] - row["tune"]) / 12)
            shape = 10 ** (want / 20) * (weight if weight is not None else 1)
            into = min(row["attack"] + .12, .8) if row is not r and skip > .3 else skip if row is r else max(0, row["attack"] - .07)
            base = level + REF - row["level"]
            room = (row.get("hold") or row["dur"] - row["onset"]) - into
            room = max(room, .4) / speed
            if total <= room + .05:
                env = [(float(g * total), float(s)) for g, s in zip(grid, shape)] if not flat or breathe or weight is not None else None
                self.put(player, begin, total, row, speed, base + (gain(lo) if env is None else 0), fin, fout, into, side, aim, until, env)
                continue
            at, first, now, join = begin, True, row, .28
            while at < begin + total - .05:
                pace = 2 ** ((pitch - now["root"] - now["tune"]) / 12)
                start = into if first else min(now["attack"] + .1, .8)
                room = max(.7, ((now.get("hold") or now["dur"] - now["onset"]) - start) / pace)
                piece = min(room * (1 if first or room < 2 else self.rng.uniform(.8, 1)), begin + total - at)
                last = at + piece >= begin + total - .05
                spots = np.linspace(0, 1, 7)
                env = [(float(t * piece), float(np.interp((at + t * piece - begin) / total, grid, shape))) for t in spots]
                self.put(player, at, piece, now, pace, level + REF - now["level"], fin if first else join, fout if last else join, start, side, aim and first, until, env)
                if last:
                    break
                at += piece - join
                taken.add(now["file"])
                now = self.choose(bank, round(pitch), hi if weight is None or weight[-1] > .5 else lo, taken)
                first = False

    def lead(self, bars, parts, vel=96, kinds=None, shape=(0, 0), hold=None):
        a, b = bars[0] * 4, bars[1] * 4
        rows = [n for n in self.score if a - 1e-6 <= n["beat"] < b - 1e-6 and (kinds is None or n["kind"] in kinds)]
        for n in rows:
            later = [m["beat"] for m in self.score if m["beat"] > n["beat"] + 1e-6]
            nxt = self.time(later[0]) if later else self.end
            pieces = [(n["beat"], n["len"], n["midi"])] if not n["turn"] else [(n["beat"], .25, n["midi"]), (n["beat"] + .25, n["len"] - .25, n["turn"])]
            v = vel + 6 * ((n["midi"] - 69) / 12 - .4) + (3 if n["beat"] % 4 == 0 else 0) + shape[0] + (shape[1] - shape[0]) * (n["beat"] - a) / (b - a)
            smooth = n["kind"] in ("glide", "pipe", "ride", "flip")
            for i, (at, d, p) in enumerate(pieces):
                until = self.time(at + d) + .03 if i + 1 < len(pieces) else nxt + (.02 if smooth else -.004)
                for player, octave, lift, *rest in parts:
                    art = rest[0] if rest else ""
                    accent = ">" if n["beat"] % 4 in (0, .75) and "~" not in art else ""
                    long = d * (hold or (.96 if smooth else .82))
                    curve = [(0, v + lift - 4), (.45, v + lift + 3), (1, v + lift - 3)] if self.span(at, long) > 1 and "." not in art else None
                    self.note(player, at, long, p + 12 * octave, v + lift, art + accent, role="lead", until=until, curve=curve)

    def line(self, player, bar, text, vel=84, octave=0, art="", role="counter", shape=None, slur=True, arch=5):
        notes, bars, marks = parse(text)
        level = dynamics(marks, vel, bars * 4)
        low, top = min(p for _, _, p, _ in notes), max(p for _, _, p, _ in notes)
        phrases, now = [], []
        for n in notes:
            if now and (abs(now[-1][0] + now[-1][1] - n[0]) > 1e-4 or "," in now[-1][3]):
                phrases.append(now)
                now = []
            now.append(n)
        phrases.append(now)
        for phrase in phrases:
            a, b = phrase[0][0], phrase[-1][0] + phrase[-1][1]
            before = None
            for i, (at, d, p, mark) in enumerate(phrase):
                def heat(t):
                    bow = arch * (math.sin(math.pi * min(1, (t - a) / max(b - a, .01)) ** 1.25) - .4) if b - a > 2 else 0
                    slope = shape[0] + (shape[1] - shape[0]) * t / (bars * 4) if shape else 0
                    return level(min(t, bars * 4 - 1e-4)) + bow + slope
                extra = (5 * ((p - low) / (top - low) - .5) if top > low else 0) + (3 if at % 4 == 0 else 0)
                style = mark + art + ("," if i == len(phrase) - 1 and b < bars * 4 - 1e-4 else "")
                long = self.span(bar * 4 + at, d) > .55
                joined = slur and before is not None and before[2] != p and self.span(bar * 4 + at, d) >= .2 and "." not in style and "*" not in style
                curve = [(0, heat(at + .01) + extra), (.5, heat(at + d / 2) + extra), (1, heat(at + d - .01) + extra)] if long else [(0, heat(at + d / 2) + extra)]
                self.note(player, bar * 4 + at, d, p + 12 * octave, curve[0][1], style, tie=joined, role=role, curve=curve)
                before = (at, d, p)

    def pad(self, players, bar, text, low, high, vel=62, swell=0, first=None, art="", role="harmony", curve=None):
        plan = changes(text)
        lines = self.voicings(plan, low, high, len(players), first)
        end = plan[-1][0] + plan[-1][1]
        heat = (lambda t: float(np.interp(t / end, *zip(*curve)))) if curve else (lambda t: vel + swell * t / end)
        for i, player in enumerate(players):
            j = 0
            while j < len(plan):
                k = j
                while k + 1 < len(plan) and lines[k + 1][i] == lines[j][i] and self.span(bar * 4 + plan[j][0], plan[k + 1][0] + plan[k + 1][1] - plan[j][0]) < 5.5:
                    k += 1
                at, d = plan[j][0], plan[k][0] + plan[k][1] - plan[j][0]
                shape = [(f, heat(at + f * d)) for f in (0, .25, .5, .75, 1)] if curve or swell else None
                self.note(player, bar * 4 + at, d, lines[j][i], heat(at), art, tie=j > 0 and lines[j - 1][i] != lines[j][i], role=role, curve=shape)
                j = k + 1

    def choir(self, bar, text, vel=78, vowel="", low=46, high=77, swell=0, first=None, curve=None, art="", chairs=CHAIRS):
        self.pad(list(chairs)[::-1], bar, text, low, high, vel, swell, first, vowel + art, curve=curve)

    def shout_choir(self, beat, name, vel=100, dur=.5, vowel="", low=48, high=76):
        self.stab(list(CHAIRS)[::-1], beat, name, low, high, dur, vel, vowel + ".^")

    def cluster(self, players, beat, beats, low, high, vel=70, to=100, art="~"):
        for i, player in enumerate(players):
            self.odd.append((beat, beat + beats))
            self.note(player, beat, beats, low + round((high - low) * i / max(1, len(players) - 1)), vel, art, to=to)

    def tuning(self, name, beat):
        now = {}
        for bar, wanted in getattr(self, "tuned", ()):
            if beat >= bar * 4 - 1e-6:
                now = wanted
        return 2 ** ((midi(now[name]) - DRUM_PITCH[name]) / 12) if name in now else 1.0

    def hit(self, name, beat, vel=80, length=None, fout=None, at_peak=False, rate=1.0, db=0.0, crew=1, side=None):
        self.role = "drums"
        player = SEAT.get(name, "Small percussion")
        self.beats.append(dict(name=name, player=player, beat=beat, vel=vel, part=self.part, peak=at_peak))
        base = 30 * math.log10(max(6, vel + self.rng.uniform(-3, 3)) / 100) + REF + db - 7 * math.log10(crew)
        at = self.time(beat) + self.rng.uniform(-.002, .003)
        rate *= self.tuning(name, beat)
        ring = RING.get(name, 1)
        put_side = side if side is not None else SIDE.get(name, 0)
        if name in old.TAKES:
            path, start, secs = old.TAKES[name][0]
            r = dict(file=str(path), onset=start, dur=start + secs)
            smooth = name in ("whistle", "toot", "tootshort", "hiss")
            self.put(player, at, min(self.span(beat, length) if length else ring, secs / rate), r, rate, base - old.loudness(path, start + (.2 if smooth else 0)), .02 if smooth else .001, fout or (.12 if smooth else ring * .7), aim=not smooth)
            return
        rows = CAT[name]
        layers = sorted({r["layer"] for r in rows})
        want = layers[max(0, min(len(layers) - 1, int(vel / 118 * len(layers))))]
        pool = [r for r in rows if r["layer"] == want]
        near = [r for r in rows if abs(layers.index(r["layer"]) - layers.index(want)) <= 1]
        if len(pool) < 2 or crew > 1 and len(pool) < crew:
            pool = near
        for k in range(crew):
            self.turn[name] = self.turn.get(name, self.rng.randrange(7)) + 1
            options = [r for r in pool if r["file"] not in self.last.get(name, ())] or pool
            r = options[self.turn[name] % len(options)]
            self.last[name] = (r["file"],) + tuple(self.last.get(name, ()))[:max(0, min(2, len(pool) - 2))]
            speed = rate * 2 ** ((self.rng.uniform(-.35, .35) if k else self.rng.uniform(-.08, .08)) / 12)
            level = base - r["level"] - SWELLS.get(name, 0) + (self.rng.uniform(-2, 0) if k else 0)
            late = self.rng.uniform(.002, .016) if k else 0
            place = put_side + (((k + 1) // 2) * (.5 if k % 2 else -.5) * 2 / crew if k else 0)
            if at_peak:
                lead = min(self.time(beat) - self.time(beat - length), r["peak"])
                self.put(player, at - lead, lead + .12, r, 1, level, lead * .6, .14, r["peak"] - lead, place, aim=False)
                continue
            shift = strike(r["file"], r["onset"], .001 * speed) / speed
            span = self.span(beat, length) if length else ring
            self.put(player, at + late - shift, span, r, speed, level, .001, fout or ring * .85, 0, place, aim=False)
            if r.get("room"):
                self.put(player, at + late - shift, span + .15, dict(r, file=r["room"]), speed, level - 3, .001, fout or ring, 0, place * .3, aim=False)

    def shout(self, word, beat, vel=92, crew=None):
        parts = SHOUTS[word]
        for k, (bank, less, rate) in enumerate(parts[:crew] if crew else parts):
            self.role = "drums"
            self.hit(bank, beat + (self.rng.uniform(0, .025) if k else 0) / self.span(beat, 1), vel, rate=(rate or 1) * self.rng.uniform(.99, 1.01), db=less - 3, side=(-1) ** k * .2 * (k + 1) / 2)

    def kit(self, bars, step=.25, vel=1.0, shape=(1, 1), swing=0, **voices):
        names = dict(kick="kick", snare="kitsnare", side="kitside", hat="hat", open="hatopen", chik="chik", ride="ride", bell="ridebell", crash="kitcrash", hi="tomhi", lo="tomlo", floor="tomfl", stack="stack", brush="brush", cowbell="cowbell")
        for k, pattern in voices.items():
            self.beatbox(names.get(k, k), bars, pattern, vel=vel, step=step, shape=shape, swing=swing)

    def beatbox(self, name, bars, pattern, vel=1.0, rate=1.0, db=0.0, step=.25, shape=(1, 1), swing=0, crew=1):
        pattern = pattern.replace(" ", "").replace("|", "")
        span = len(pattern) * step / 4
        bar = bars[0]
        while bar < bars[1] - 1e-9:
            for i, c in enumerate(pattern):
                at = bar + (i * step + (swing * step if i % 2 else 0)) / 4
                if c != "." and at < bars[1] - 1e-9:
                    heat = shape[0] + (shape[1] - shape[0]) * (at - bars[0]) / (bars[1] - bars[0])
                    self.hit(name, at * 4, (14 + 11 * int(c)) * vel * heat, rate=rate, db=db, crew=crew)
            bar += span

    def fill(self, beat, text, vel=1.0, step=.25):
        names = dict(k="kick", s="kitsnare", h="tomhi", l="tomlo", f="tomfl", c="kitcrash", T="tomtomhi", B="tomtomlo", t="taiko", b="boom", o="logdrumhi", O="logdrum")
        for i, group in enumerate(text.split()):
            for c in group:
                if c in names:
                    self.hit(names[c], beat + i * step, (86 + 14 * (i % 4 == 0)) * vel)

    def roll(self, beat, beats, vel=(30, 80), name="snare", rate=.068):
        n = max(3, round(self.span(beat, beats) / rate))
        for i in range(n):
            self.hit(name, beat + beats * i / n, vel[0] + (vel[1] - vel[0]) * i / n - 6 * (i % 2), length=max(.17, rate * 2.4) / self.span(beat, 1), fout=.1)

    def thunder(self, beat, beats, name, vel=70, to=None):
        self.role = "drums"
        pitch = midi(name)
        while pitch < 40:
            pitch += 12
        while pitch > 57:
            pitch -= 12
        drum = min(TIMPANI, key=lambda k: abs(TIMPANI[k] - pitch))
        r = [r for r in CAT["timproll"] if f"Timpani{drum}_Roll_v3" in r["file"]][0]
        secs = self.span(beat, beats)
        self.ink.append(dict(player="Timpani", beat=beat, dur=beats, pitch=pitch, part=self.part, role="bass", bank="timproll", vel=vel, art=""))
        speed = 2 ** ((pitch - TIMPANI[drum] - r["tune"]) / 12)
        start, end = gain(vel * .5), gain(to or vel)
        room = (r["dur"] - r["onset"] - .7) / speed
        at, first = self.time(beat), True
        while at < self.time(beat) + secs - .02:
            piece = min(room, self.time(beat) + secs + .05 - at)
            env = [(float(t * piece), float(10 ** (np.interp((at + t * piece - self.time(beat)) / secs, (0, 1), (start, end)) / 20))) for t in np.linspace(0, 1, 9)]
            self.put("Timpani", at, piece, r, speed, REF - r["level"], .08 if first else .3, .1 if piece < room else .3, .5, aim=False, env=env)
            if piece < room:
                break
            at += piece - .3
            first = False

    def timpani(self, beat, name, vel=84, ring=1.5):
        super().timpani(beat, name, vel, ring)
        self.ink[-1].update(vel=vel, art="", dur=min(1, ring))
        self.beats.append(dict(name="timp", player="Timpani", beat=beat, vel=vel, part=self.part, peak=False))

    def rip(self, name, beat, pitch, vel=92, before=1.0, after=.6, side=0):
        kind = dict(horns="hornrip", trumpets="tptrip", trombones="tbnslide", tuba="tubaslide")[name]
        target = midi(pitch) if isinstance(pitch, str) else pitch
        rows = []
        for r in CAT[kind]:
            good = [(i * .03, c) for i, c in enumerate(r["curve"]) if c]
            top = max(c for _, c in good)
            reach = next(t for t, c in good if c > top - .5)
            floor = min([c for t, c in good if t < reach] or [top])
            if reach > .2 and top - floor > 2.4 and r["dur"] < 5:
                rows.append((abs(top - target), top, reach, r))
        rows.sort(key=lambda x: x[0])
        self.role = "drums"
        self.ink.append(dict(player="Slides", beat=beat, dur=self.span(beat, 1) and after / self.span(beat, 1), pitch=target, part=self.part, role="fill", bank=kind, vel=vel, art=""))
        for k, (_, top, reach, r) in enumerate(rows[:2]):
            rate = 2 ** ((target - top) / 12)
            secs = min(self.span(beat - before, before), reach / rate)
            self.put("Slides", self.time(beat) - secs, secs + after, r, rate, gain(vel) + REF - r["level"] - 3 * (k + 1), .03, .2, reach - secs * rate, side + (.25 if k else -.1), aim=False)

    def fall(self, beat, pitch, vel=92, length=1.0, side=0):
        target = midi(pitch) if isinstance(pitch, str) else pitch
        rows = []
        for r in CAT["tbnslide"]:
            good = [(i * .03, c) for i, c in enumerate(r["curve"]) if c]
            top = max(c for _, c in good)
            peak = max(t for t, c in good if c > top - .3)
            floor = min([c for t, c in good if t > peak] or [top])
            if top - floor > 2.4 and r["dur"] < 5:
                rows.append((abs(top - target), top, peak, r))
        rows.sort(key=lambda x: x[0])
        self.role = "drums"
        self.ink.append(dict(player="Slides", beat=beat, dur=.25, pitch=target, part=self.part, role="fill", bank="tbnslide", vel=vel, art=""))
        for k, (_, top, peak, r) in enumerate(rows[:2]):
            rate = 2 ** ((target - top) / 12)
            self.put("Slides", self.time(beat), self.span(beat, length), r, rate, gain(vel) + REF - r["level"] - 2 * (k + 1), .015, .25, max(0, peak - .1), side + (.2 if k else -.1), aim=False)

    def slide(self, name, beat, beats, vel=84, db=0.0):
        r = CAT[name][0]
        secs = self.span(beat, beats)
        rate = max(.5, min(2.2, (r["dur"] - r["onset"]) / secs))
        self.role = "drums"
        self.beats.append(dict(name=name, player="Toys", beat=beat, vel=vel, part=self.part, peak=True))
        self.put("Toys", self.time(beat), secs + .02, r, rate, gain(vel) + REF - r["level"] + db, .01, .05, aim=False)

    def runup(self, players, beat, names, low, high, step=.125, vel=80, to=100, art="."):
        pool = [n for n in range(low, high + 1) if n % 12 in {pc(x) for x in names.split()}]
        start = beat - len(pool) * step
        for i, p in enumerate(pool):
            for player, octave in players:
                self.note(player, start + i * step, step, p + 12 * octave, vel + (to - vel) * i / len(pool), art, role="fill")
