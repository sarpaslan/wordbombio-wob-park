import json, os, subprocess, sys
import numpy as np
import soundfile as sf
import songs_a_kit as kit
from songs_a_songs import SONGS
from songs_a_tune import FORMS, beats, MINOR
from lib import n, name_of

NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"]


def chroma(x, sr, t, secs, lo=55, hi=93):
    a = max(0, int(t * sr))
    s = x[a:a + int(secs * sr)]
    s = s * np.hanning(len(s))
    m = np.abs(np.fft.rfft(s, 2 ** 17)) ** 2
    f = np.fft.rfftfreq(2 ** 17, 1 / sr)
    out = np.zeros(12)
    for p in range(lo, hi):
        c = 440 * 2 ** ((p - 69) / 12)
        i = np.searchsorted(f, [c * .983, c * 1.017])
        out[p % 12] += m[i[0]:i[1]].max()
    return out


def salience(x, sr, t, secs, p):
    b = chroma(x, sr, t, secs)
    return int(np.sum(b > b[p % 12])) + 1


def tuning(x, sr):
    f = np.fft.rfftfreq(2 ** 16, 1 / sr)
    dev, wt = [], []
    for a in range(0, len(x) - 32768, 16384):
        m = np.abs(np.fft.rfft(x[a:a + 32768] * np.hanning(32768), 2 ** 16))
        z = (f > 180) & (f < 2200)
        pk = np.where((m[1:-1] > m[:-2]) & (m[1:-1] > m[2:]) & z[1:-1] & (m[1:-1] > m.max() * .08))[0] + 1
        for i in pk:
            c = 69 + 12 * np.log2(f[i] / 440)
            dev.append((c - round(c)) * 100)
            wt.append(m[i])
    dev, wt = np.array(dev), np.array(wt)
    return float(np.average(dev, weights=wt)), float(np.average(np.abs(dev) < 15, weights=wt))


def main(nm, folder):
    s = SONGS[nm]()
    mp3 = os.path.join(folder, nm + ".mp3")
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", mp3, "-f", "f32le", "-ac", "2", "-ar", "44100", "-"], capture_output=True).stdout
    st = np.frombuffer(raw, dtype="<f4").reshape(-1, 2).astype("float64")
    x, sr = st.mean(axis=1), 44100
    e = kit.EDGE
    ranks = []
    bad = []
    for t in s.theme:
        root = n(t["key"])
        notes = FORMS[t["form"]]
        if t["form"] == "t":
            continue
        for i, (step, deg) in enumerate(notes):
            d = MINOR.get(deg, deg) if t["minor"] else deg
            a = t["bar"] * s.meter + beats(step, s.meter) * t["stretch"]
            b = t["bar"] * s.meter + beats(notes[i + 1][0] if i + 1 < len(notes) else 16, s.meter) * t["stretch"]
            secs = min(.45, (b - a) * s.beat)
            r = salience(x, sr, e + s.when(a) + .015, max(.12, secs), root + d)
            ranks.append(r)
            if r > 3:
                bad.append(f"{t['bar'] + 0:g}{t['form']}:{name_of(root + d)}#{r}")
    r = np.array(ranks)
    print(f"{nm}: tune notes {len(r)}, pitch class loudest {np.mean(r == 1):.0%}, top two {np.mean(r <= 2):.0%}, top three {np.mean(r <= 3):.0%}; low: {' '.join(bad)}")
    cents, near = tuning(x, sr)
    print(f"  tuning mean {cents:+.1f} cents, {near:.0%} of partial energy within 15 cents")
    A, B = round(e * sr), round((e + s.length) * sr)
    w = int(.1 * sr)
    p, q = st[A - w:A + w], st[B - w:B + w]
    rms = lambda y: 20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-12)
    h = 220
    splice = np.concatenate([st[B - h:B], st[A:A + h]])
    print(f"  loop {e:.3f} to {e + s.length:.4f} s, decoded {len(st) / sr:.3f} s, edge mismatch {rms(p - q) - rms(p):.1f} dB, splice max step {np.abs(np.diff(splice, axis=0)).max():.4f} vs natural {np.abs(np.diff(st[B - h:B + h], axis=0)).max():.4f}, {os.path.getsize(mp3)} bytes")


if __name__ == "__main__":
    folder = os.path.join(kit.WORK, "out")
    args = [a for a in sys.argv[1:] if not os.path.isdir(a)]
    folder = next((a for a in sys.argv[1:] if os.path.isdir(a)), folder)
    for nm in SONGS:
        if not args or any(k in nm for k in args):
            main(nm, folder)
