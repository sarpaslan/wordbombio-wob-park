import json, os, re, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
import soundfile as sf
from scipy.signal import lfilter, resample_poly

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "songs_a_catalog.json")
LIB = r"D:\projects\sound-libraries"
EXTRA = r"D:\projects\wordbomb\scripts\jumpa-audio\work\vsco"
VSCO = os.path.join(LIB, "VSCO-2-CE")
VCSL = os.path.join(LIB, "VCSL")
VPO = os.path.join(LIB, "VirtualPlayingOrchestra3", "Virtual-Playing-Orchestra3", "libs")
BRD = os.path.join(LIB, "KaroryferBigRustyDrums", "Samples")
SWIRL = os.path.join(LIB, "KaroryferSwirlyDrums", "Samples")
PERC = os.path.join(VPO, "Other", "Samples", "Percussion")
STEP = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
SALA = {2: 1, 4: 2, 6: 3, 8: 4, 10: 5, 12: 6}
DYN = {"soft": 1, "pp": 1, "p": 1, "mp": 2, "mf": 2, "f": 3, "ff": 4}

SETS = {
    "nylon": (LIB + "/FreePats-SpanishClassicalGuitar/SpanishClassicalGuitar-SFZ-20190618/samples", r"^([A-G]#?)(\d)\.wav$", None, "pluck"),
    "egtr": (LIB + "/FreePats-ElectricGuitarDirect/EGuitarFSBS-direct SFZ+FLAC-20220911/samples/bridge", r"^([A-G]#?)(\d)_s", r"_(soft)_", "pluck"),
    "grand": (LIB + "/SalamanderGrandPiano/SalamanderGrandPianoV3_48khz24bit/48khz24bit", r"^([A-G]#?)(\d)v(?:2|4|6|8|10|12)\.wav$", r"v(\d+)\.", "pluck"),
    "upright": (VCSL + "/Chordophones/Zithers/Upright Piano, Knight/Sustains", r"_([A-G]#?)(-?\d)\.wav", r"_vl(\d)_", "pluck"),
    "bass": (LIB + "/KaroryferMeatbass/Meatbass/Samples/pizz", r"^([a-g]b?)(\d)_vl", r"_vl(\d)_", "pluck"),
    "ebass": (LIB + "/KaroryferSneakybass/Sneakybass/Samples/finger", r"_([a-g]b?)(\d)_finger", None, "pluck"),
    "harp": (VSCO + "/Strings/Harp", r"_([A-G]#?)(\d)_", r"_(mp|mf|f)\.", "pluck"),
    "vibes": (VCSL + "/Idiophones/Struck Idiophones/Vibraphone/Soft Mallets", r"_([A-G]#?)(\d)_v", r"_v(\d)_", "pluck"),
    "vcpizz": (VSCO + "/Strings/Cello Section/pizzT", r"_([A-G]#?)(\d)_", r"_v(\d)_", "pluck"),
    "vlnpizz": (EXTRA + "/Strings/Violin Section/Pizz", r"_([A-G]#?)(\d)_", r"_v(\d)_", "pluck"),
    "vlapizz": (EXTRA + "/Strings/Viola Section/pizz", r"_([A-G]#?)(\d)_", r"_v(\d)_", "pluck"),
    "vlaspic": (VSCO + "/Strings/Viola Section/spic", r"_([A-G]#?)(\d)_", r"_v(\d)_", "pluck"),
    "vlnspic": (VSCO + "/Strings/Violin Section/Spic", r"_([A-G]#?)(\d)_", r"_v(\d)_", "pluck"),
    "clar": (EXTRA + "/Woodwinds/Clarinet/susLong", r"_([A-G]#?)(\d)_v", r"_v(\d)_", "long"),
    "flute": (VSCO + "/Woodwinds/Flute/susvib", r"_([A-G]#?)(\d)_v", None, "long"),
    "fluteexp": (EXTRA + "/Woodwinds/Flute/expvib", r"_([A-G]#?)(\d)_v", None, "long"),
    "aflute": (VPO + "/Iowa/samples/Alto-Flute-solo", r"sus-([A-G]#?)(\d)-", None, "long"),
    "oboe": (EXTRA + "/Woodwinds/Oboe/Vib", r"_([A-G]#?)(\d)_v", r"_v(\d)_", "long"),
    "vcsolo": (VPO + "/NoBudgetOrch/SoloCello/Vibrato", r"^(\d)_([A-G]b?)[-_]", None, "long"),
    "vlnsolo": (VSCO + "/Strings/Solo Violin/Arco Vib", r"_([A-G]#?)(\d)_", r"_(p|f)(?:_|\.)", "long"),
    "vln": (VSCO + "/Strings/Violin Section/susVib", r"_([A-G]#?)(\d)_", r"_v(\d)_", "long"),
    "vla": (VSCO + "/Strings/Viola Section/susvib", r"_([A-G]#?)(\d)_", r"_v(\d)_", "long"),
    "vc": (VSCO + "/Strings/Cello Section/susvib", r"_([A-G]#?)(\d)_", r"_v(\d)_", "long"),
    "cb": (EXTRA + "/Strings/Solo Contrabass/SusVib", r"_([A-G]#?)(\d)_", r"_v(\d)_", "long"),
    "bsn": (EXTRA + "/Woodwinds/Bassoon/vib", r"_([A-G]#?)(\d)_", r"_v(\d)_", "long"),
    "tpt": (EXTRA + "/Brass/Trumpet/susvib", r"_([A-G]#?)(\d)_", r"_v(\d)_", "long"),
    "tbn": (VSCO + "/Brass/Tenor Trombone/sus", r"_([A-G]#?)(\d)_", r"_v(\d)_", "long"),
    "picc": (EXTRA + "/Woodwinds/Piccolo/Sus", r"_([A-G]#?)(\d)_", None, "long"),
    "flstac": (EXTRA + "/Woodwinds/Flute/stac", r"_([A-G]#?)(\d)_", r"_v(\d)_", "pluck"),
    "clstac": (EXTRA + "/Woodwinds/Clarinet/stac", r"_([A-G]#?)(\d)_", r"_v(\d)_", "pluck"),
    "obstac": (EXTRA + "/Woodwinds/Oboe/Stacc", r"_([A-G]#?)(\d)_", r"_v(\d)_", "pluck"),
    "bsstac": (EXTRA + "/Woodwinds/Bassoon/stac", r"_([A-G]#?)(\d)_", r"_v(\d)_", "pluck"),
    "tptstac": (EXTRA + "/Brass/Trumpet/stac", r"_([A-G]#?)(\d)_", r"_v(\d)_", "pluck"),
    "vcspic": (VSCO + "/Strings/Cello Section/spic", r"_([A-G]#?)(\d)_", r"_v(\d)_", "pluck"),
    "horn": (VSCO + "/Brass/F Horn/sus", r"_sus_([A-G]#?)(\d)_v", r"_v(\d)_", "long"),
    "horns": (VPO + "/Mattias-Westlund/Horns/Samples", r"-([a-g]#?)(\d)-", r"-(mp|ff)-", "long"),
    "hornio": (VPO + "/Iowa/samples/Horn-solo", r"[-_.]([A-G][#b]?)(\d)", r"[-_.](pp|mf|ff)[-_.]", "long"),
}
VL = r"_vl(\d+)_rr\d+"
KIT = {
    "kick": (BRD + "/kick_24/kick/kick", VL), "side": (BRD + "/snare_14/sidestick/top", VL),
    "brush": (BRD + "/snare_14/brush/top", VL), "stir": (BRD + "/snare_14/bstir/top", r"_dl(\d)_"), "flutter": (BRD + "/snare_14/bflutter/top", None),
    "bhat": (BRD + "/hihat_14/cl_brush/cl", VL), "hat": (BRD + "/hihat_14/cl/cl", VL), "hatopen": (BRD + "/hihat_14/open/cl", VL), "chik": (BRD + "/hihat_14/chik/cl", VL),
    "ride": (BRD + "/ride_22/rd/cl", VL), "bride": (BRD + "/ride_22/brush/cl", VL), "crash": (BRD + "/crash_17/cr/cl", VL), "bcrash": (BRD + "/crash_17/brush/cl", VL),
    "mcrash": (BRD + "/crash_17/mallet/cl", VL), "snare": (BRD + "/snare_14/center/top", VL),
    "tomhi": (BRD + "/tom_14/mallet/cl", VL), "tommid": (BRD + "/tom_15/mallet/cl", VL), "tomlo": (BRD + "/tom_18/mallet/cl", VL), "tomxl": (BRD + "/tom_22/mallet/cl", VL),
    "ckick": (SWIRL + "/cajon_kick", r"_vl(\d+)_rr\d+_front"), "hbongo": (SWIRL + "/hbongo", VL), "lbongo": (SWIRL + "/lbongo", VL), "djembe": (SWIRL + "/djembe", VL),
    "cajlow": (VCSL + "/Idiophones/Struck Idiophones/Cajon", r"hit1_(mp|f|fff)_"), "cajhi": (VCSL + "/Idiophones/Struck Idiophones/Cajon", r"hit2_(pp|mp|f)_"),
    "cajtip": (VCSL + "/Idiophones/Struck Idiophones/Cajon", r"hit3_(p|mp|f)_"),
    "shdown": (VCSL + "/Idiophones/Struck Idiophones/Shaker, Small", r"Shaker(?:Low|High)Faster_(Down)"), "shup": (VCSL + "/Idiophones/Struck Idiophones/Shaker, Small", r"Shaker(?:Low|High)Faster_(Up)"),
    "tri": (PERC + "/VSCO2-CE", r"Triangle3-Hit_v(\d)"), "tamb": (PERC + "/VSCO2-CE", r"Tamb1-Hit_v(\d)"), "tshake": (PERC + "/VSCO2-CE", r"Tamb1-Shake_v(\d)"),
    "conga": (PERC + "/VSCO2-CE", r"Conga-HitN_v(\d)"), "ctap": (PERC + "/VSCO2-CE", r"Conga-Tap1_v(\d)"), "quinto": (PERC + "/VSCO2-CE", r"Quinto-HitN_v(\d)"), "tumba": (PERC + "/VSCO2-CE", r"Tumba-HitN_v(\d)"),
    "swell": (VSCO + "/Percussion", r"susCymb1-cresc-(Long|Median|Short)"), "cabdown": (PERC + "/NBO", r"Cabasa(Down)"), "cabup": (PERC + "/NBO", r"Cabasa(Up)"),
    "sleigh": (PERC + "/VSCO2-CE", r"Sleighbells_Hit_v(\d)"), "chimes": (PERC + "/SSO", r"bar_chimes-(a|b|c)"),
}
KIT["osnare"] = (VSCO + "/VSCO 1 Percussion/drums/snare/drum1", r"snare1_(ppp|pp|p|mp|mf|f|ff|fff)_\d")
KIT["bdrum"] = (VSCO + "/VSCO 1 Percussion/drums/bass", r"bdrum_(ppp|pp|p|mp|mf|f|ff|fff)_\d")
for _k in range(1, 6):
    KIT[f"timp{_k}"] = (VSCO + "/Percussion/Timpani", rf"Timpani{_k}_Hit_v(\d)")
    KIT[f"troll{_k}"] = (VSCO + "/Percussion/Timpani/Rolls", rf"Timpani{_k}_Roll_v(\d)")
ODYN = dict(ppp=1, pp=2, p=3, mp=4, mf=5, f=6, ff=7, fff=8)
KDYN = {"p": 1, "pp": 1, "mp": 2, "f": 3, "fff": 4, "Down": 1, "Up": 1, "Long": 3, "Median": 2, "Short": 1, "a": 1, "b": 2, "c": 3}


def weigh(x, sr):
    a = 10 ** (4 / 40)
    w = 2 * np.pi * 1600 / sr
    c, s = np.cos(w), np.sin(w) / 2 * np.sqrt(2)
    r = 2 * np.sqrt(a) * s
    b = np.array([a * (a + 1 + (a - 1) * c + r), -2 * a * (a - 1 + (a + 1) * c), a * (a + 1 + (a - 1) * c - r)])
    d = np.array([a + 1 - (a - 1) * c + r, 2 * (a - 1 - (a + 1) * c), a + 1 - (a - 1) * c - r])
    x = lfilter(b / d[0], d / d[0], x)
    k = np.exp(-2 * np.pi * 45 / sr)
    return lfilter([1, -1], [1, -k], x)


def yin(x, sr, lo, hi):
    d0 = len(x) // 2
    size = 2 * len(x)
    corr = np.fft.irfft(np.fft.rfft(x, size) * np.conj(np.fft.rfft(x[:d0], size)), size)[:d0]
    e = np.concatenate([[0], np.cumsum(x ** 2)])
    d = e[d0] + e[d0:2 * d0] - e[:d0] - 2 * corr
    cm = np.ones(d0)
    cm[1:] = d[1:] * np.arange(1, d0) / (np.cumsum(d[1:]) + 1e-12)
    a, b = max(2, int(sr / hi)), min(d0 - 2, int(sr / lo))
    if b <= a + 2:
        return None
    z = cm[a:b]
    under = np.where(z < .15)[0]
    t = a + (int(under[0]) if len(under) else int(np.argmin(z)))
    while t + 1 < b and cm[t + 1] < cm[t]:
        t += 1
    if cm[t] > .4:
        return None
    p, q, r = cm[t - 1], cm[t], cm[t + 1]
    den = p - 2 * q + r
    return sr / (t + (.5 * (p - r) / den if den else 0))


def comb(x, sr, on, root, count=7):
    s = x[int((on + .03) * sr):int((on + .55) * sr)]
    mag = np.abs(np.fft.rfft(s * np.hanning(len(s)), 2 ** 18))
    freq = np.fft.rfftfreq(2 ** 18, 1 / sr)
    grid = np.arange(-.7, .701, .01)
    total = np.zeros(len(grid))
    for h in range(1, count + 1):
        f = 440 * 2 ** ((root + grid - 69) / 12) * h
        if f[-1] > 9000:
            break
        total += np.sqrt(np.interp(f, freq, mag))
    return float(grid[int(np.argmax(total))])


def measure(job):
    path, kind, nom = job
    x, sr = sf.read(path, dtype="float64", always_2d=True)
    ch = x.shape[1]
    dur = len(x) / sr
    wide = 0.0
    if ch == 2:
        wide = float(np.sqrt(np.mean((x[:, 0] - x[:, 1]) ** 2) / (np.mean((x[:, 0] + x[:, 1]) ** 2) + 1e-15)))
    x = x.mean(axis=1)
    y = weigh(x, sr)
    hop = int(.005 * sr)
    env = np.sqrt(np.convolve(y ** 2, np.ones(hop * 2) / (hop * 2), "same"))[::hop]
    top = env.max()
    first = int(np.argmax(env > top * .035))
    a = max(0, (first - 4) * hop)
    fine = np.abs(x[a:(first + 8) * hop])
    on = max(0, a + int(np.argmax(fine > fine.max() * .12)) - int(.002 * sr)) / sr
    head = int(on * sr / hop)
    if kind == "long":
        body = env[head:head + int(2.2 / .005)]
        level = float(np.sqrt(np.mean(body[int(.25 / .005):] ** 2)))
    else:
        body = env[head:head + int(.3 / .005)]
        level = float(np.sqrt(np.mean(np.sort(body ** 2)[-int(.09 / .005):])))
    reach = np.where(env[head:] >= min(level * .6, body.max() * .6))[0]
    slope = np.diff(env[max(0, head - 2):head + 60])
    quiet = np.where(env[head:] > top * .02)[0]
    row = dict(file=os.path.abspath(path), ch=ch, wide=round(wide, 2), dur=round(dur, 3), onset=round(on, 4), attack=round(float(reach[0] * .005) if len(reach) else 0, 3),
               rise=round(max(0, (int(np.argmax(slope)) - min(2, head)) * .005 + .0025), 3), ring=round(float(quiet[-1] * .005), 2),
               peak=round(float(np.argmax(env) * .005 - on), 3), level=round(20 * np.log10(max(level, 1e-9)), 2))
    if nom is not None:
        z, zr = (resample_poly(x, 1, 2), sr // 2) if sr > 40000 and nom < 84 else (x, sr)
        end = min(dur, on + (2.4 if kind == "long" else .7))
        start = on + (.2 if kind == "long" else .05)
        lo, hi = max(25, 440 * 2 ** ((nom - 69 - 14) / 12)), 440 * 2 ** ((nom - 69 + 26) / 12)
        seg = int(max(.06, min(.16, 5 / lo)) * zr)
        heard = []
        for i in np.linspace(start * zr, max(start * zr, end * zr - seg), 9).astype(int):
            s = z[i:i + seg]
            if len(s) == seg and np.abs(s).max() > 1e-4:
                f = yin(s - s.mean(), zr, lo, hi)
                if f:
                    heard.append(69 + 12 * np.log2(f / 440))
        row["heard"] = heard
    return row


def build(names):
    cat = json.load(open(OUT)) if os.path.exists(OUT) else {}
    with ProcessPoolExecutor(16) as ex:
        for name, (folder, rx, lrx, kind) in SETS.items():
            if names and name not in names:
                continue
            jobs, meta = [], []
            for fn in sorted(os.listdir(folder)):
                m = re.search(rx, fn)
                if not m or not fn.lower().endswith((".wav", ".flac")):
                    continue
                k, o = m.group(1), m.group(2)
                if k.isdigit():
                    k, o = o, k
                nom = 12 * (int(o) + 1) + STEP[k[0].upper()] + {"#": 1, "b": -1, "": 0}[k[1:]]
                lm = re.search(lrx, fn) if lrx else None
                g = lm.group(1) if lm else None
                layer = 2 if g is None else SALA[int(g)] if name == "grand" else int(g) if g.isdigit() else DYN[g]
                jobs.append((os.path.join(folder, fn), kind, nom))
                meta.append((nom, layer))
            rows = list(ex.map(measure, jobs))
            votes = [round((np.median(r["heard"]) - n) / 12) * 12 for r, (n, _) in zip(rows, meta) if r["heard"]]
            shift = max(set(votes), key=votes.count) if votes else 0
            for r, (n, layer) in zip(rows, meta):
                heard = r.pop("heard")
                r["root"], r["layer"] = n + shift, layer
                if len(heard) > 4 and abs(abs(np.median(heard) - r["root"]) - 1) < .2 and np.std(heard) < .12:
                    r["root"] = int(round(np.median(heard)))
                near = [h - r["root"] for h in heard if abs(h - r["root"]) < .75]
                r["sure"] = len(near) >= 3
                r["tune"] = round(float(np.median(near)), 3) if near else 0.0
                r["wob"] = round(float(np.std(near)), 3) if near else 0.0
                if kind == "pluck":
                    x, sr = sf.read(r["file"], dtype="float64", always_2d=True)
                    r["comb"] = round(comb(x.mean(axis=1), sr, r["onset"], r["root"]), 3)
                    if not r["sure"]:
                        r["tune"] = r["comb"]
                    r["sure"] = r["sure"] or abs(r["comb"]) < .5
                    r["skip"] = abs(r["comb"] - r["tune"]) > .25 or abs(r["tune"]) > .6
                else:
                    r["skip"] = not r["sure"] or r["wob"] > .3
            cat[name] = rows
            print(f"{name:9s} n={len(rows):3d} shift {shift:+3d} skip {sum(r['skip'] for r in rows):2d} roots {min(r['root'] for r in rows)}-{max(r['root'] for r in rows)} layers {sorted({r['layer'] for r in rows})} "
                  f"detune med {np.median([r['tune'] for r in rows]):+.2f} max {max(abs(r['tune']) for r in rows):.2f} attack {np.median([r['attack'] for r in rows]):.2f} lvl {min(r['level'] for r in rows):.0f}..{max(r['level'] for r in rows):.0f} ch {sorted({r['ch'] for r in rows})} wide {np.median([r['wide'] for r in rows]):.2f} ring {np.median([r['ring'] for r in rows]):.1f}", flush=True)
            for r in rows:
                if r["skip"]:
                    print("     skip", os.path.basename(r["file"]), r["root"], r["tune"], r.get("comb"), r["wob"])
        for name, (folder, rx) in KIT.items():
            if names and name not in names:
                continue
            jobs, lay = [], []
            for fn in sorted(os.listdir(folder)):
                m = re.search(rx, fn) if rx else re.search("_rr", fn)
                if not m or not fn.lower().endswith((".wav", ".flac")):
                    continue
                g = m.group(1) if rx else "1"
                jobs.append((os.path.join(folder, fn), "hit", None))
                lay.append(int(g) if g.isdigit() else ODYN[g] if name in ("osnare", "bdrum") else KDYN[g])
            rows = [dict(r, layer=k) for r, k in zip(ex.map(measure, jobs), lay)]
            cat["k_" + name] = rows
            ls = sorted(set(lay))
            print(f"k_{name:9s} n={len(rows):3d} layers {ls} level {[round(np.mean([r['level'] for r in rows if r['layer'] == v])) for v in ls]} ring {np.median([r['ring'] for r in rows]):.1f} ch {sorted({r['ch'] for r in rows})}", flush=True)
    json.dump(cat, open(OUT, "w"), indent=0)


if __name__ == "__main__":
    build(sys.argv[1:])
