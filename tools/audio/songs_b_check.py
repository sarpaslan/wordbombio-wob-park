import importlib
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import lfilter, resample_poly

from songs_b_band import LEAD, midi

HERE = Path(__file__).resolve().parent
WORK = HERE / "work" / "b"
MODS = {"music_night": "songs_b_night", "music_works": "songs_b_works", "music_stars": "songs_b_stars"}
NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"]
BANDS = [(20, 60), (60, 120), (120, 250), (250, 500), (500, 1000), (1000, 2000), (2000, 4000), (4000, 8000), (8000, 16000)]


def nm(p):
    return f"{NAMES[p % 12]}{p // 12 - 1}"


def kfilter(x, sr=48000):
    y = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x, axis=0)
    return lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], y, axis=0)


def blocks(y, sr=48000):
    w = int(.1 * sr)
    p = (y[:len(y) // w * w] ** 2).reshape(-1, w, y.shape[1]).mean(axis=1).sum(axis=1)
    c = np.convolve(p, np.ones(4) / 4, "same")
    return c


def lufs(p, gate=True):
    if gate:
        q = p[p > 10 ** ((-70 + .691) / 10)]
        if not len(q):
            return -99
        q = q[q > q.mean() * .1]
        p = q
    return -.691 + 10 * np.log10(p.mean() + 1e-12)


def spectrum(x, sr=48000):
    n = 8192
    m = x.mean(axis=1) if x.ndim == 2 else x
    k = len(m) // n
    s = (np.abs(np.fft.rfft(m[:k * n].reshape(k, n) * np.hanning(n), axis=1)) ** 2).mean(axis=0)
    f = np.fft.rfftfreq(n, 1 / sr)
    return np.array([10 * np.log10(s[(f >= a) & (f < b)].sum() + 1e-12) for a, b in BANDS])


def tuning(x, sr=48000):
    m = resample_poly(x.mean(axis=1), 1, 4)
    sr //= 4
    n = 8192
    votes = []
    for i in range(0, len(m) - n, n // 2):
        s = np.abs(np.fft.rfft(m[i:i + n] * np.hanning(n)))
        f = np.fft.rfftfreq(n, 1 / sr)
        if s.max() < 1e-3:
            continue
        for j in np.argsort(s)[-6:]:
            if 0 < j < len(s) - 1 and s[j] > s[j - 1] and s[j] > s[j + 1] and 180 < f[j] < 2500:
                a, b, c = np.log(s[j - 1:j + 2] + 1e-12)
                h = (j + .5 * (a - c) / (a - 2 * b + c)) * sr / n
                p = 69 + 12 * np.log2(h / 440)
                votes.append(p - round(p))
    return (np.median(votes) * 100, np.percentile(np.abs(votes), 80) * 100) if votes else (0, 0)


def clashes(s, least=.3):
    out, seen = [], set()
    ink = sorted(s.ink, key=lambda n: n["beat"])
    for i, a in enumerate(ink):
        for b in ink[i + 1:]:
            if b["beat"] >= a["beat"] + a["dur"]:
                break
            lo, hi = sorted((a["pitch"], b["pitch"]))
            gap = hi - lo
            if gap % 12 not in (1,) and gap not in (11,) or "color" in (a["role"], b["role"]) and gap > 12:
                continue
            both = (min(a["beat"] + a["dur"], b["beat"] + b["dur"]) - b["beat"]) * s.beat
            if a["kind"] == "short" or b["kind"] == "short":
                both = min(both, .2)
            if both < least:
                continue
            key = (int(a["beat"] // 4), a["part"], b["part"], lo, hi)
            if key in seen:
                continue
            seen.add(key)
            out.append(f"  bar {int(b['beat'] // 4) + 1} beat {b['beat'] % 4 + 1:.2f}: {a['part']} {nm(a['pitch'])} ({a['role']}) x {b['part']} {nm(b['pitch'])} ({b['role']}) {both:.2f}s")
    return out


def main(name, sections):
    s = importlib.import_module(MODS[name]).build()
    folder = WORK / "stems" / name
    a, b = int(LEAD * 48000), int((LEAD + s.length) * 48000)
    bar = 4 * s.beat
    power, specs = {}, {}
    mix = 0
    for path in sorted(folder.glob("*.wav")):
        x = sf.read(path, dtype="float32", always_2d=True)[0][a:b].astype(np.float64)
        mix = mix + x
        power[path.stem] = blocks(kfilter(x))
        specs[path.stem] = (spectrum(x), tuning(x) if path.stem not in ("Kit", "Metal", "Clicks", "Hall", "Cymbals", "Machine") else None)
    power["MIX"] = blocks(kfilter(mix))
    whole = lufs(power["MIX"])
    edges = [e for e, _ in sections] + [s.bars]
    print(f"{name} mix {whole:.1f} LUFS peak {20 * np.log10(np.abs(mix).max()):.1f} dB; numbers below are relative to the whole mix (active loudness), then per section")
    print(f"{'stem':14s} {'act':>6s} {'tune':>10s} " + " ".join(f"{t[:7]:>7s}" for _, t in sections))
    for k, p in sorted(power.items(), key=lambda q: -lufs(q[1])):
        row = []
        for i in range(len(sections)):
            q = p[int(edges[i] * bar * 10):int(edges[i + 1] * bar * 10)]
            v = -.691 + 10 * np.log10(q.mean() + 1e-12) - whole
            row.append(f"{v:7.1f}" if v > -45 else "      .")
        t = specs[k][1] if k in specs else None
        print(f"{k:14s} {lufs(p) - whole:6.1f} " + (f"{t[0]:+4.0f}/{t[1]:3.0f}ct " if t else " " * 11) + " ".join(row))
    print("bands " + " ".join(f"{lo}" for lo, _ in BANDS))
    for i in range(len(sections)):
        v = spectrum(mix[int(edges[i] * bar * 48000):int(edges[i + 1] * bar * 48000)])
        print(f"  {sections[i][1]:10s}" + " ".join(f"{q - v.max():6.1f}" for q in v))
    v = spectrum(mix)
    print(f"  {'ALL':10s}" + " ".join(f"{q - v.max():6.1f}" for q in v))
    dens = []
    for i in range(len(sections)):
        n = [x for x in s.ink if edges[i] * 4 <= x["beat"] < edges[i + 1] * 4]
        dens.append(f"{sections[i][1]} {len(n) / ((edges[i + 1] - edges[i]) * bar):.1f}")
    print("pitched onsets per second: " + ", ".join(dens))
    side = mix[:, 0] - mix[:, 1]
    print("side/mid dB", round(20 * np.log10(side.std() / (mix.sum(axis=1).std())), 1), "L-R level", round(20 * np.log10(mix[:, 0].std() / mix[:, 1].std()), 1))
    c = clashes(s)
    print(len(c), "clashes")
    print("\n".join(c[:45]))
    outliers(s, folder, HERE / f"songs_b_trim_{name}.json" if "--trim" in sys.argv else None)
    if s.warn:
        print("warnings", len(s.warn), sorted(set(s.warn))[:14])


def outliers(s, folder, save=None):
    found = {}
    for part in s.parts:
        path = folder / f"{part}.wav"
        notes = [n for n in s.ink if n["part"] == part and n["kind"] != "timp"]
        if not notes or not path.exists():
            continue
        x = sf.read(path, dtype="float32", always_2d=True)[0].astype(np.float64)
        y = (kfilter(x) ** 2).sum(axis=1)
        for kind in ("long", "short", "pluck"):
            rows = {}
            for n in notes:
                if n["kind"] == kind:
                    rows.setdefault(round(n["beat"], 3), []).append(n)
            dev = []
            for beat, ns in rows.items():
                t = int((LEAD + s.time(beat)) * 48000)
                span = min(1.2, ns[0]["dur"] * s.beat) if kind == "long" else .22
                w = y[t:t + int(max(.12, span) * 48000)]
                want = 10 * np.log10(sum(10 ** (2.8 * np.log10(n["vel"] / 100)) for n in ns))
                dev.append((10 * np.log10(w.mean() + 1e-12) - want, beat, ns))
            if len(dev) < 3:
                continue
            med = np.median([d[0] for d in dev])
            by = {}
            for d, _, ns in dev:
                for n in ns:
                    by.setdefault(n["pitch"], []).append((d - med) / (1 if len(ns) == 1 else 2))
            for p, v in by.items():
                if abs(np.median(v)) > 1.5:
                    found[f"{part}|{p}|{kind}"] = round(float(np.clip(-.8 * np.median(v), -7, 7)), 1)
            bad = [f"{b / 4 + 1:.2f} {'+'.join(nm(n['pitch']) for n in ns)} {d - med:+.1f}" for d, b, ns in dev if abs(d - med) > 6]
            print(f"  {part} {kind}: spread {np.std([d[0] for d in dev]):.1f} dB" + (f", outliers {len(bad)}: " + "; ".join(bad[:5]) if bad else ""))
    if save:
        old = json.loads(save.read_text()) if save.exists() else {}
        for k, v in found.items():
            old[k] = round(float(np.clip(old.get(k, 0) + v, -9, 9)), 1)
        save.write_text(json.dumps(old, indent=0))


if __name__ == "__main__":
    n = sys.argv[1]
    mod = importlib.import_module(MODS[n])
    main(n, mod.SECTIONS)
