import os, sys
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
import songs_a_kit as kit
from songs_a_songs import SONGS
from songs_a_tune import FORMS, MINOR, beats
from lib import n, name_of


def main(nm):
    s = SONGS[nm]()
    cache = {}
    out = {}
    for t in s.theme:
        tr = t["track"]
        if tr not in cache:
            x, sr = sf.read(os.path.join(kit.RENDER, f"{nm}__{tr.replace(' ', '_')}.wav"), dtype="float32", always_2d=True)
            cache[tr] = resample_poly(x.mean(axis=1)[round((kit.LEAD - .5) * sr):], 1, 2).astype("float64")
        x, sr = cache[tr], 24000
        notes = [(12, 5), (13, 4), (14, 0)] if t["form"] == "t" and s.meter == 3 else FORMS[t["form"]]
        for i, (step, deg) in enumerate(notes):
            d = MINOR.get(deg, deg) if t["minor"] else deg
            p = n(t["key"]) + d
            a = .5 + s.when(t["bar"] * s.meter + beats(step, s.meter) * t["stretch"])
            end = notes[i + 1][0] if i + 1 < len(notes) else (16 if t["form"] != "t" else step + 4)
            b = .5 + s.when(t["bar"] * s.meter + beats(end, s.meter) * t["stretch"])
            f = 440 * 2 ** ((p - 69) / 12)
            ts = np.arange(a - .15, min(b, a + .5), .01)
            w = int(max(.035, 5 / f) * sr)
            tw = np.arange(w) / sr
            k = np.hanning(w) * np.exp(-2j * np.pi * f * tw)
            env = np.array([abs(np.dot(x[int(u * sr) - w // 2:int(u * sr) - w // 2 + w], k)) for u in ts])
            top = env[14:].max()
            rise = ts[14:][np.argmax(env[14:] > top * .32)] - a
            before = env[:10].max()
            out.setdefault(tr, []).append((rise * 1000, 20 * np.log10(top / (before + 1e-9)), (b - a) * 1000, f"{t['bar'] + step / 16 * t['bars']:.2f}{name_of(p)}", 20 * np.log10(top + 1e-9)))
    for tr, r in out.items():
        a = np.array([[x[0], x[2], x[4]] for x in r])
        late = [f"{x[3]}:{x[0]:.0f}/{x[2]:.0f}" for x in r if x[0] > max(70, .4 * x[2])]
        lv = a[:, 2] - np.median(a[:, 2])
        weak = [f"{x[3]}:{l:.0f}" for x, l in zip(r, lv) if l < -11]
        print(f"{nm} {tr}: {len(r)} notes, speaks after median {np.median(a[:, 0]):.0f} ms, 90th {np.percentile(a[:, 0], 90):.0f} ms; late {' '.join(late[:12])}; weak {' '.join(weak[:14])}")


for nm in SONGS:
    if len(sys.argv) < 2 or any(k in nm for k in sys.argv[1:]):
        main(nm)
