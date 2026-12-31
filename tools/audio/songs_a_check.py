import json, sys
from collections import defaultdict
from songs_a_songs import SONGS
from lib import name_of

LOUD = 45


def clashes(s):
    notes = [x for x in s.ink if x["pitch"] is not None and x["vel"] >= LOUD]
    out = defaultdict(float)
    for i, a in enumerate(notes):
        for b in notes[i + 1:]:
            if a["track"] == b["track"] and a["inst"] == b["inst"] and a["track"] in ("pick guitar", "nylon", "harp", "vibes"):
                continue
            d = min(a["beat"] + a["dur"], b["beat"] + b["dur"]) - max(a["beat"], b["beat"])
            gap = abs(a["pitch"] - b["pitch"])
            if d * s.beat < .24 or gap == 0:
                continue
            bad = gap == 1 or gap == 13 or (gap in (2,) and min(a["pitch"], b["pitch"]) < 50) or (gap % 12 == 1 and "melody" in (a["role"], b["role"]))
            if bad:
                t = max(a["beat"], b["beat"])
                lo, hi = sorted((a, b), key=lambda x: x["pitch"])
                out[(int(t // s.meter), round(t % s.meter, 2), f"{lo['track']} {name_of(lo['pitch'])} v{lo['vel']}", f"{hi['track']} {name_of(hi['pitch'])} v{hi['vel']}")] = round(d * s.beat, 2)
    return out


def density(s):
    rows = []
    for b in range(0, s.bars, 4 if s.meter == 4 else 8):
        w = 4 if s.meter == 4 else 8
        x = [n for n in s.ink if b * s.meter <= n["beat"] < (b + w) * s.meter]
        secs = w * s.meter * s.beat
        rows.append(f"{b}:{sum(1 for n in x if n['pitch'] is not None) / secs:.1f}+{sum(1 for n in x if n['pitch'] is None) / secs:.1f}")
    return " ".join(rows)


if __name__ == "__main__":
    for k, f in SONGS.items():
        if len(sys.argv) > 1 and not any(a in k for a in sys.argv[1:]):
            continue
        s = f()
        c = clashes(s)
        print(f"{k} {s.length:.4f} s, {len(s.ink)} notes, notes/s pitched+drums {density(s)}")
        for key, d in sorted(c.items()):
            print("   bar", *key, d)
