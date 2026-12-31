import json, os, re
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "catalog.json")
LIB = r"D:\projects\sound-libraries"
VSCO = os.path.join(LIB, "VSCO-2-CE")
VCSL = os.path.join(LIB, "VCSL")
VPO = os.path.join(LIB, "VirtualPlayingOrchestra3", "Virtual-Playing-Orchestra3", "libs")

INSTR = {
    "kalimba": (os.path.join(VCSL, "Idiophones", "Plucked Idiophones", "Kalimba, Kenya"), r"_([A-G]#?)(\d)_k", None),
    "glock": (os.path.join(VCSL, "Idiophones", "Struck Idiophones", "Glockenspiel"), r"_([A-G]#?)(\d)_", r"glock_(soft|medium|loud)_"),
    "marimba": (os.path.join(VCSL, "Idiophones", "Struck Idiophones", "Marimba"), r"_([A-G]#?)(\d)_", r"_(soft|med|loud)_"),
    "xylo": (os.path.join(VCSL, "Idiophones", "Struck Idiophones", "Xylophone", "Soft Mallets"), r"_([A-G]#?)(\d)_", r"_(pp|ff)_"),
    "vlnpizz": (os.path.join(VSCO, "Strings", "Solo Violin", "Pizz"), r"_([A-G]#?)(\d)_", r"_(p|f)(?:_|\.)"),
    "cellopizz": (os.path.join(VSCO, "Strings", "Cello Section", "pizzT"), r"_([A-G]#?)(\d)_", r"_v(\d)_"),
    "harp": (os.path.join(VSCO, "Strings", "Harp"), r"_([A-G]#?)(\d)_", r"_(mp|mf|f)\."),
    "flute": (os.path.join(VSCO, "Woodwinds", "Flute", "susvib"), r"_([A-G]#?)(\d)_", None),
    "clarinet": (os.path.join(VPO, "NoBudgetOrch", "SoloClarinet", "Sustain"), r"^(\d)_([A-G]b?)_", r"_(mf|f)-"),
    "celesta": (os.path.join(VPO, "stamperadam", "samples", "celesta"), r"^([a-g])(\d)-", r"-(soft|hard)-"),
    "vibes": (os.path.join(VCSL, "Idiophones", "Struck Idiophones", "Vibraphone", "Soft Mallets"), r"_([A-G]#?)(\d)_v", r"_v(\d)_"),
    "basspizz": (os.path.join(VSCO, "Strings", "Solo Contrabass", "Pizz"), r"_([A-G]#?)(\d)_v", r"_v(\d)_"),
    "horn": (os.path.join(VSCO, "Brass", "F Horn", "sus"), r"_sus_([A-G]#?)(\d)_v", r"_v(\d)_"),
    "piano": (os.path.join(VCSL, "Chordophones", "Zithers", "Upright Piano, Knight", "Sustains"), r"_([A-G]#?)(-?\d)\.wav", r"_vl(\d)_"),
    "trumpetm": (os.path.join(VSCO, "Brass", "Trumpet", "straightM-sus"), r"_([A-G]#?)(\d)_v", r"_v(\d)_"),
}
NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
LAYER = {"soft": 1, "pp": 1, "p": 1, "mp": 2, "med": 2, "medium": 2, "mf": 3, "1": 1, "2": 2, "loud": 4, "f": 4, "ff": 4, "hard": 4}


def nominal(fn, rx):
    m = re.search(rx, fn)
    if not m:
        return None
    a, b = m.group(1), m.group(2)
    if a.isdigit():
        a, b = b, a
    name = a[0].upper()
    v = 12 * (int(b) + 1) + NOTE[name]
    if "#" in a:
        v += 1
    if a.endswith("b") and len(a) == 2:
        v -= 1
    return v


def load(path):
    x, sr = sf.read(path, dtype="float32", always_2d=True)
    return sr, x.mean(axis=1)


def onset(x, sr):
    env = np.abs(x)
    idx = int(np.argmax(env > env.max() * 0.05))
    return max(0, idx - int(0.002 * sr)) / sr


def f0(x, sr, lo=60, hi=4200):
    while sr > 24000:
        x = resample_poly(x, 1, 2)
        sr //= 2
    n = len(x)
    seg = int(min(0.12 * sr, n * 0.4))
    first = int(min(0.03 * sr, n * 0.1))
    ests = []
    for start in np.linspace(first, max(first, min(n - seg - 1, int(0.6 * sr))), 6).astype(int):
        s = x[start:start + seg]
        if len(s) < seg or np.sqrt(np.mean(s ** 2)) < 1e-4:
            continue
        s = s - s.mean()
        w = len(s) // 2
        d = np.array([np.sum((s[:w] - s[t:t + w]) ** 2) for t in range(1, min(int(sr / lo), w))])
        cm = d * np.arange(1, len(d) + 1) / (np.cumsum(d) + 1e-12)
        tmin = max(1, int(sr / hi))
        cand = np.where(cm[tmin:] < 0.12)[0]
        if len(cand) == 0:
            continue
        t = cand[0] + tmin
        while t + 1 < len(cm) and cm[t + 1] < cm[t]:
            t += 1
        if 1 <= t < len(cm) - 1:
            a, b, c = cm[t - 1], cm[t], cm[t + 1]
            den = a - 2 * b + c
            t = t + (0.5 * (a - c) / den if den != 0 else 0)
        ests.append(sr / (t + 1))
    return float(np.median(ests)) if ests else None


def build(names=None):
    cat = json.load(open(OUT)) if os.path.exists(OUT) else {}
    for name, (folder, rx, lrx) in INSTR.items():
        if names and name not in names:
            continue
        rows = []
        for fn in sorted(os.listdir(folder)):
            if not fn.lower().endswith(".wav") or "loop" in fn.lower():
                continue
            nom = nominal(fn, rx)
            if nom is None:
                continue
            lm = re.search(lrx, fn) if lrx else None
            layer = LAYER.get(lm.group(1), 3) if lm else 3
            path = os.path.join(folder, fn)
            sr, x = load(path)
            on = onset(x, sr)
            hz = f0(x[int(on * sr):], sr)
            det = 69 + 12 * np.log2(hz / 440) if hz else None
            seg = x[int(on * sr):int((on + 0.25) * sr)]
            level = 20 * np.log10(float(np.sqrt(np.mean(seg ** 2))) + 1e-9)
            rows.append(dict(file=path, nominal=nom, layer=layer, dur=round(len(x) / sr, 3), onset=round(on, 4),
                             detected=None if det is None else round(float(det), 3), peak=round(float(np.abs(x).max()), 5), level=round(level, 2)))
        octs = [round((r["detected"] - r["nominal"]) / 12) * 12 for r in rows if r["detected"] is not None]
        shift = max(set(octs), key=octs.count) if octs else 0
        good = 0
        for r in rows:
            r["root"] = r["nominal"] + shift
            d = r["detected"]
            if d is not None and abs(d - round(d)) < 0.12 and 0.85 < abs(d - r["root"]) < 1.15:
                r["root"] = int(round(d))
            c = (d - r["root"]) if d is not None else None
            r["tune"] = round(c, 3) if c is not None and abs(c) < 0.5 else 0.0
            r["pitch_ok"] = c is not None and abs(c) < 0.5
            good += r["pitch_ok"]
        print(f"{name:10s} n={len(rows):3d} shift={shift:+d} pitch-checked {good}/{len(rows)} roots {min(r['root'] for r in rows)}-{max(r['root'] for r in rows)} layers {sorted(set(r['layer'] for r in rows))}")
        cat[name] = rows
    with open(OUT, "w") as f:
        json.dump(cat, f, indent=1)
    return cat


if __name__ == "__main__":
    import sys
    build(sys.argv[1:] or None)
