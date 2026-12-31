import json
import sys
from pathlib import Path

import numpy as np

import songs_c_build as build
import songs_c_score as score
from songs_c_verify import SR, decode

BOOK = json.loads(Path(r"D:\projects\wordbomb\scripts\season13\audio\queue_halloween_analysis.json").read_text(encoding="utf-8"))
MAJOR = [(n["q"], n["n"]) for n in BOOK["original_transcription"]["lead"]]
MINOR = [(round(n["q"], 2), n["n"]) for n in BOOK["owner_transcription"]["tracks"]["Lead (hook)"]]


def forms(source):
    return {k: [(round(q - (b - 1) * 4, 2), n) for q, n in source if (b - 1) * 4 <= q < b * 4] for k, b in dict(a=7, b=8, c=13, d=14).items()}


def rank(x, at, size, pitch):
    w = x[int(at * SR):int(at * SR) + size]
    m = np.abs(np.fft.rfft(w * np.hanning(len(w)), 65536))
    row = []
    for s in range(-6, 6):
        best = 0
        for o in (-12, 0, 12):
            t = 0
            for h, k in ((1, 1), (2, .6), (3, .35)):
                f = 440 * 2 ** ((pitch + s + o - 69) / 12) * h * 65536 / SR
                t += k * m[int(f * .985):int(f * 1.015) + 2].max()
            best = max(best, t)
        row.append(best)
    return 1 + int(np.sum(np.array(row) > row[6]))


def main(name):
    s = score.SONGS[name]()
    clock = score.clock(s["tempo"])
    band, lead = (decode(build.SOUNDS / f"song_{name}_{k}.mp3").mean(1) for k in ("band", "lead"))
    notes = []
    for n in s["lead"].notes:
        notes.append((n["beat"], n["midi"], n["len"] if not n["turn"] else .25))
        if n["turn"]:
            notes.append((n["beat"] + .25, n["turn"], n["len"] - .25))
    found = []
    for bar in range(s["bars"]):
        have = [(round(b - bar * 4, 2), p) for b, p, _ in notes if bar * 4 <= b < bar * 4 + 4]
        for minor, source in ((False, MAJOR), (True, MINOR)):
            for k, form in forms(source).items():
                if len(have) == len(form) and all(abs(a[0] - f[0]) < .02 for a, f in zip(have, form)):
                    gap = {(a[1] - f[1]) for a, f in zip(have, form)}
                    if len({g % 12 for g in gap}) == 1:
                        found.append((bar, k, minor, min(gap)))
    print("==", name, "bars that are the owner's theme note for note:", len(found), " ".join(f"{b}{k}{'m' if m else ''}{g:+d}" for b, k, m, g in found))
    bars = {b for b, *_ in found}
    for label, gain in (("full mix", 1), ("lead at 40%", .4), ("band only", 0)):
        x = band + gain * lead
        row = [rank(x, score.LEAD_IN + clock(b) + .02, int(max(.09, min(.24, clock(b + d) - clock(b))) * SR), p) for b, p, d in notes if b // 4 in bars]
        wrong = [rank(x, score.LEAD_IN + clock(b) + .02, int(max(.09, min(.24, clock(b + d) - clock(b))) * SR), p + 6) for b, p, d in notes if b // 4 in bars]
        print(f"   {label}: theme notes {len(row)}, strongest pitch {np.mean(np.array(row) == 1) * 100:.0f}%, top two {np.mean(np.array(row) <= 2) * 100:.0f}%, top three {np.mean(np.array(row) <= 3) * 100:.0f}% (wrong pitch top two {np.mean(np.array(wrong) <= 2) * 100:.0f}%)")


for key in sys.argv[1:] or build.MODULES:
    main(key)
