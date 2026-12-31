import json, os, sys
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
import songs_a_kit as kit
from songs_a_catalog import weigh
from songs_a_songs import SONGS

FORM = dict(music_meadow=[("intro", 0, 4), ("T1a", 4, 8), ("T1b", 8, 12), ("T2a", 12, 16), ("T2b", 16, 20), ("mid1", 20, 24), ("mid2", 24, 28), ("T3a", 28, 32), ("T3b", 32, 36), ("out", 36, 40)],
            music_pier=[("intro", 0, 8), ("T1a", 8, 16), ("T1b", 16, 24), ("T2a", 24, 32), ("T2b", 32, 40), ("mid1", 40, 48), ("mid2", 48, 56), ("T3a", 56, 64), ("T3b", 64, 72), ("out", 72, 80)],
            music_peaks=[("intro", 0, 8), ("A1a", 8, 16), ("A1b", 16, 24), ("A2a", 24, 28), ("A2b", 28, 32), ("mid1", 32, 36), ("mid2", 36, 40), ("build", 40, 44), ("A3a", 44, 48), ("A3b", 48, 52), ("out", 52, 56)])


def db(x):
    return 10 * np.log10(float(np.mean(np.square(x))) + 1e-12)


def load(name):
    x, sr = sf.read(os.path.join(kit.RENDER, name + ".wav"), dtype="float32", always_2d=True)
    return x[round(kit.LEAD * sr):], sr


def main(nm):
    s = SONGS[nm]()
    mix, sr = load(nm)
    bar = s.meter * s.beat
    cut = lambda x, a, b: x[round(a * bar * sr):round(b * bar * sr)]
    form = FORM[nm]
    w = weigh(mix.mean(axis=1), sr)
    print(nm, "mix K-loud  " + "  ".join(f"{k} {db(cut(w, a, b)) - .7:.1f}" for k, a, b in form))
    bands = [(30, 60), (60, 120), (120, 250), (250, 500), (500, 1000), (1000, 2000), (2000, 4000), (4000, 8000), (8000, 15000)]
    m = mix.mean(axis=1)
    f = np.abs(np.fft.rfft(m[:round(s.length * sr)])) ** 2
    fr = np.fft.rfftfreq(round(s.length * sr), 1 / sr)
    tot = f.sum()
    print("  bands " + "  ".join(f"{a}-{b}: {10 * np.log10(f[(fr >= a) & (fr < b)].sum() / tot):.1f}" for a, b in bands))
    side = (mix[:, 0] - mix[:, 1]) / 2
    print(f"  mid/side {db(m) - db(side):.1f} dB, L-R {db(mix[:, 0]) - db(mix[:, 1]):+.1f} dB, crest {20 * np.log10(np.abs(mix).max()) - db(mix):.1f}")
    rows, total = {}, 0
    for tr in s.order:
        p = os.path.join(kit.RENDER, f"{nm}__{tr.replace(' ', '_')}.wav")
        if os.path.exists(p) and s.tracks[tr]["items"]:
            x, _ = load(f"{nm}__{tr.replace(' ', '_')}")
            rows[tr] = weigh(x.mean(axis=1).astype("float64"), sr)
            total = total + rows[tr]
    if rows:
        print("  stem minus sum of stems, dB" + "".join(f"{k:>7s}" for k, _, _ in form))
        for tr, x in rows.items():
            print(f"  {tr:16s} {s.tracks[tr]['db']:+5.1f}     " + "".join(f"{db(cut(x, a, b)) - db(cut(total, a, b)):7.1f}" if db(cut(x, a, b)) > -75 else "      ." for _, a, b in form))
        lead = {}
        for t in s.theme:
            x = rows[t["track"]]
            a, b = t["bar"], t["bar"] + t["bars"]
            if t["form"] == "t":
                continue
            y, z = cut(x, a, b), cut(total - x, a, b)
            lead.setdefault(t["track"], []).append(f"{a:g}{t['form']}:{db(y) - db(z):+.1f}")
        for k, v in lead.items():
            print("  tune vs rest", k, " ".join(v))


if __name__ == "__main__":
    for nm in SONGS:
        if len(sys.argv) < 2 or any(k in nm for k in sys.argv[1:]):
            main(nm)
