import json, os, random
import rpp

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = r"D:\projects\sound-libraries"
DL = os.path.join(LIB, "_downloads")
VCSL = os.path.join(LIB, "VCSL")
VSCO = os.path.join(LIB, "VSCO-2-CE")
VPO_PERC = os.path.join(LIB, "VirtualPlayingOrchestra3", "Virtual-Playing-Orchestra3", "libs", "Other", "Samples", "Percussion")
CAT = json.load(open(os.path.join(HERE, "catalog.json")))
REF = -24.0
NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"]
STEP = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def dl(rel):
    return os.path.join(DL, *rel.split("/"))


def perc(rel):
    return os.path.join(VPO_PERC, *rel.split("/"))


def vcsl(rel):
    return os.path.join(VCSL, *rel.split("/"))


def n(name):
    base = STEP[name[0]]
    rest = name[1:]
    acc = 0
    while rest and rest[0] in "#b":
        acc += 1 if rest[0] == "#" else -1
        rest = rest[1:]
    return 12 * (int(rest) + 1) + base + acc


def name_of(midi):
    return f"{NAMES[midi % 12]}{midi // 12 - 1}"


_rr = {}


def reset_rr():
    _rr.clear()


def pick(inst, midi, layer):
    rows = [r for r in CAT[inst] if r["pitch_ok"]]
    best = min(abs(r["root"] - midi) for r in rows)
    near = [r for r in rows if abs(r["root"] - midi) == best]
    bl = min(abs(r["layer"] - layer) for r in near)
    cands = sorted([r for r in near if abs(r["layer"] - layer) == bl], key=lambda r: r["file"])
    k = (inst, midi, layer)
    _rr[k] = _rr.get(k, -1) + 1
    return cands[_rr[k] % len(cands)]


def note(p, t, inst, midi, at, dur, db=0.0, layer=3, fout=0.25, fin=0.002):
    r = pick(inst, midi, layer)
    rate = 2 ** ((midi - r["root"] - r["tune"]) / 12)
    avail = (r["dur"] - r["onset"]) / rate
    tl = min(dur + fout, avail)
    gain = db + (REF - r["level"])
    return p.add(t, r["file"], r["onset"], tl * rate, at=at, rate=rate, db=gain, fin=fin, fout=min(fout, tl * 0.9),
                 what=f"{inst} {name_of(midi)}")


def chord(p, t, inst, midis, at, dur, db=0.0, layer=3, fout=0.3, spread=0.0):
    for i, m in enumerate(midis):
        note(p, t, inst, m, at + i * spread, dur - i * spread, db=db, layer=layer, fout=fout)


def humanize(seed):
    rnd = random.Random(seed)
    return lambda amt: rnd.uniform(-amt, amt)
