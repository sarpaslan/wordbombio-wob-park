import importlib
import json
import sys
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from songs_b_band import HOOK_A, HOOK_B, HOOK_E, HOOK_F, LEAD

ORIGINAL = Path(r"D:\projects\wordbomb\client\wcdn\sound\wordbomb.mp3")
SHAPES = dict(a=HOOK_A, b=HOOK_B, e=HOOK_E, f=HOOK_F)


def heard(y, sr, at, dur, want):
    n = int(min(max(dur, .16), .5) * sr)
    s = int((at + .03) * sr)
    seg = y[max(0, s):s + n]
    if len(seg) < 2048 or np.abs(seg).max() < 1e-5:
        return None
    seg = np.pad(seg * np.hanning(len(seg)), (0, 1 << 16))
    mag = np.abs(np.fft.rfft(seg, 1 << 17))
    hz = np.fft.rfftfreq(1 << 17, 1 / sr)
    score = []
    for p in range(want - 7, want + 8):
        f = librosa.midi_to_hz(p)
        score.append(sum(mag[(hz > f * h * .985) & (hz < f * h * 1.015)].max() * w for h, w in ((1, 1), (2, .5), (3, .3))))
    return int(np.argmax(score)) - 7


def main(names):
    y, sr = librosa.load(ORIGINAL, sr=44100)
    beat = 60 / 118
    good = total = 0
    for bar in range(1, 15):
        kind = ("e" if bar % 2 else "f") if bar in (13, 14) else ("a" if bar % 2 else "b")
        for at, d, p in SHAPES[kind]:
            got = heard(y, sr, ((bar - 1) * 4 + at) * beat, d * beat, p)
            total += 1
            good += got == 0
    print(f"original recording: {good}/{total} transcribed notes are the strongest line within 7 semitones")
    for name in names:
        s = importlib.import_module("songs_b_" + name).build()
        folder = HERE / "work/b/stems" / f"music_{name}"
        good = total = 0
        bad = {}
        cache = {}
        for n in s.ink:
            if n["role"] != "theme" or n["dur"] * s.beat < .13:
                continue
            part = n["part"]
            if part not in cache:
                x, rate = sf.read(folder / f"{part}.wav", dtype="float32", always_2d=True)
                cache[part] = x.mean(axis=1), rate
            got = heard(*cache[part], LEAD + s.time(n["beat"]), n["dur"] * s.beat, n["pitch"])
            total += 1
            good += got == 0
            if got != 0:
                bad.setdefault(part, []).append((round(n["beat"] / 4 + 1, 2), n["pitch"], got))
        bars = {}
        for bar, part, kind, cut in s.themes:
            bars.setdefault(int(bar) + 1, []).append(f"{part}:{kind}" + ("" if cut == "all" else f"({cut})"))
        print(f"{name}: {good}/{total} written theme notes sound at the written pitch in the lead stems;", {k: (len(v), v[:3]) for k, v in bad.items()})
        for b in sorted(bars):
            print("  bar", b, ", ".join(bars[b]))


if __name__ == "__main__":
    main(sys.argv[1:] or ["night", "works", "stars"])
