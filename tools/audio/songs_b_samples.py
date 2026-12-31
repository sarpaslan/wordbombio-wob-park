import json
import re
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import lfilter, resample_poly

HERE = Path(__file__).resolve().parent
LIB = Path(r"D:\projects\sound-libraries")
VSCO = LIB / "VSCO-2-CE"
MORE = HERE / "work" / "b" / "vsco"
VCSL = LIB / "VCSL"
STRUCK = VCSL / "Idiophones" / "Struck Idiophones"
VPO = LIB / "VirtualPlayingOrchestra3" / "Virtual-Playing-Orchestra3" / "libs"
RUSTY = LIB / "KaroryferBigRustyDrums" / "Samples"
SWIRLY = LIB / "KaroryferSwirlyDrums" / "Samples"
EGTR = LIB / "FreePats-ElectricGuitarDirect" / "EGuitarFSBS-direct SFZ+FLAC-20220911" / "samples" / "bridge"
OUT = HERE / "songs_b_samples.json"
STEP = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
WORDS = {"soft": 1, "pp": 1, "p": 1, "mp": 2, "medium": 2, "mf": 2, "f": 3, "loud": 3, "hard": 3, "ff": 4, "fff": 5}
LOUD = {"ppp": 0, "pp": 1, "p": 2, "mp": 3, "mf": 4, "f": 5, "ff": 6, "fff": 7}

SETS = {
    "upright": (LIB / "KaroryferSneakybass/Sneakybass/Samples/finger", "pluck"),
    "uprightmute": (LIB / "KaroryferSneakybass/Sneakybass/Samples/mute", "pluck"),
    "meat": (LIB / "KaroryferMeatbass/Meatbass/Samples/pizz", "pluck"),
    "nylon": (LIB / "FreePats-SpanishClassicalGuitar/SpanishClassicalGuitar-SFZ-20190618/samples", "pluck"),
    "egtr": (EGTR, "pluck"),
    "grand": (LIB / "SalamanderGrandPiano/SalamanderGrandPianoV3_48khz24bit/48khz24bit", "piano"),
    "harp": (VSCO / "Strings/Harp", "pluck"),
    "vibes": (STRUCK / "Vibraphone/Soft Mallets", "bar"),
    "chimes": (STRUCK / "Hand Chimes", "bar"),
    "celesta": (VPO / "stamperadam/samples/celesta", "bar"),
    "marimba": (STRUCK / "Marimba", "bar"),
    "vln": (VSCO / "Strings/Violin Section/susVib", "long"),
    "vla": (VSCO / "Strings/Viola Section/susvib", "long"),
    "vc": (VSCO / "Strings/Cello Section/susvib", "long"),
    "cb": (MORE / "Strings/Solo Contrabass/SusVib", "long"),
    "vlntrem": (VSCO / "Strings/Violin Section/Trem", "long"),
    "vlnspic": (VSCO / "Strings/Violin Section/Spic", "short"),
    "vlaspic": (VSCO / "Strings/Viola Section/spic", "short"),
    "vcspic": (VSCO / "Strings/Cello Section/spic", "short"),
    "vlnpizz": (MORE / "Strings/Violin Section/Pizz", "pluck"),
    "vlapizz": (MORE / "Strings/Viola Section/pizz", "pluck"),
    "vcpizz": (VSCO / "Strings/Cello Section/pizzT", "pluck"),
    "flute": (VSCO / "Woodwinds/Flute/susvib", "long"),
    "flutestac": (MORE / "Woodwinds/Flute/stac", "short"),
    "oboe": (MORE / "Woodwinds/Oboe/Vib", "long"),
    "clar": (MORE / "Woodwinds/Clarinet/susLong", "long"),
    "clarstac": (MORE / "Woodwinds/Clarinet/stac", "short"),
    "bsn": (MORE / "Woodwinds/Bassoon/vib", "long"),
    "bsnstac": (MORE / "Woodwinds/Bassoon/stac", "short"),
    "oboestac": (MORE / "Woodwinds/Oboe/Stacc", "short"),
    "picc": (MORE / "Woodwinds/Piccolo/Sus", "long"),
    "cbspic": (VSCO / "Strings/Solo Contrabass/Spic", "short"),
    "cbpizz": (VSCO / "Strings/Solo Contrabass/Pizz", "pluck"),
    "vlatrem": (VSCO / "Strings/Viola Section/trem", "long"),
    "vctrem": (VSCO / "Strings/Cello Section/trem", "long"),
    "hornsec": (VSCO / "Brass/F Horn/sus", "long"),
    "glock": (STRUCK / "Glockenspiel", "bar"),
    "xylo": (STRUCK / "Xylophone/Medium Mallets", "bar"),
    "horn": (VPO / "Iowa/samples/Horn-solo", "long"),
    "tpt": (MORE / "Brass/Trumpet/susvib", "long"),
    "tptstac": (MORE / "Brass/Trumpet/stac", "short"),
    "tptmute": (VSCO / "Brass/Trumpet/straightM-sus", "long"),
    "tbn": (VSCO / "Brass/Tenor Trombone/sus", "long"),
    "tbnstac": (MORE / "Brass/Tenor Trombone/stac", "short"),
    "tuba": (VSCO / "Brass/Tuba/sus", "long"),
    "tubastac": (MORE / "Brass/Tuba/stac", "short"),
}

R = r"_vl(\d+)_rr\d+\.(?:flac|wav)$"
HITS = {
    "osnare": (VSCO / "VSCO 1 Percussion/drums/snare/drum1", r"snare1_(ppp|pp|p|mp|mf|f|ff|fff)_\d", None),
    "obass": (VSCO / "VSCO 1 Percussion/drums/bass", r"bdrum_(ppp|pp|p|mp|mf|f|ff|fff)_\d", None),
    "clash": (MORE / "VSCO 1 Percussion/varMetal/Cymbals/clash", r"crash_hit_(pp|mp|ff|fff)_loose", None),
    "clashtight": (MORE / "VSCO 1 Percussion/varMetal/Cymbals/clash", r"crash_hit_(ff)_(?:very)?tight", None),
    "kick": (RUSTY / "kick_24/kick/kick", R, "oh"),
    "snare": (RUSTY / "snare_14/center/top", R, "oh"),
    "side": (RUSTY / "snare_14/sidestick/top", R, "oh"),
    "brush": (RUSTY / "snare_14/brush/top", R, "oh"),
    "stir": (RUSTY / "snare_14/bstir/top", r"_dl(\d+)_rr\d+\.wav$", "oh"),
    "hat": (RUSTY / "hihat_14/tc/cl", R, "oh"),
    "hatb": (RUSTY / "hihat_14/tc_brush/cl", R, "oh"),
    "hatopen": (RUSTY / "hihat_14/qo/cl", R, "oh"),
    "chik": (RUSTY / "hihat_14/chik/cl", R, "oh"),
    "ride": (RUSTY / "ride_22/rd/cl", R, "oh"),
    "bell": (RUSTY / "ride_22/bl/cl", R, "oh"),
    "crash": (RUSTY / "crash_17/cr/cl", R, "oh"),
    "swellm": (RUSTY / "crash_17/mallet/cl", R, "oh"),
    "stack": (RUSTY / "stack_3_layer/mid/cl", R, "oh"),
    "choke": (RUSTY / "china_18/choke/cl", r"(\d)\.flac$", "oh"),
    "tomhi": (RUSTY / "tom_14/center/cl", R, "oh"),
    "tomlo": (RUSTY / "tom_18/center/cl", R, "oh"),
    "tomfl": (RUSTY / "tom_22/center/cl", R, "oh"),
    "cowbell": (SWIRLY / "cowbell", R, None),
    "wood": (STRUCK / "Woodblock", r"wood_click_(pp|mp|f|ff)", None),
    "shakdn": (STRUCK / "Shaker, Small", r"Mid_ShakerDouble_(Down)", None),
    "shakup": (STRUCK / "Shaker, Small", r"Mid_ShakerDouble_(Up)", None),
    "claves": (VPO / "Other/Samples/Percussion/VSCO2-CE", r"Claves1_Hit_v(\d)", None),
    "ratchet": (VPO / "Other/Samples/Percussion/VSCO2-CE", r"Ratchet1-(Slow)", None),
    "ratchetcrank": (VPO / "Other/Samples/Percussion/VSCO2-CE", r"Ratchet1-(Crank)", None),
    "tri": (MORE / "VSCO 1 Percussion/varMetal/triangle/1", r"triangle1_hit_(pp|mp)\.", None),
    "trimute": (MORE / "VSCO 1 Percussion/varMetal/triangle/1", r"triangle1_hit_(pp|mp)_muted", None),
    "cymswell": (VPO / "Other/Samples/Percussion/VSCO2-CE", r"susCymb1-(cresc)-Median", None),
    "cymswellshort": (VPO / "Other/Samples/Percussion/VSCO2-CE", r"susCymb1-(cresc)-Short", None),
    "belltree": (VPO / "Other/Samples/Percussion/VSCO2-CE", r"BellTree_Stroke(\d)", None),
    "tamb": (VPO / "Other/Samples/Percussion/VSCO2-CE", r"Tamb1-Hit_v(\d)", None),
    "gong": (VPO / "Other/Samples/Percussion/VSCO2-CE", r"gongHit_(f)-", None),
    "bassdrum": (VPO / "Other/Samples/Percussion/VSCO2-CE", r"BDrumNewhit_v(\d)", None),
    "timp": (VSCO / "Percussion/Timpani", r"Timpani\d_Hit_v(\d)", None),
    "timproll": (VSCO / "Percussion/Timpani/Rolls", r"Timpani\d_Roll_v(\d)", None),
}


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


def nominal(name):
    m = re.search(r"(?:[_.]|^)([A-Ga-g])(#|b)?(-?\d)(?=[_\-.v])", name)
    if not m:
        return None
    return 12 * (int(m.group(3)) + 1) + STEP[m.group(1).upper()] + {"#": 1, "b": -1, None: 0}[m.group(2)]


def dynamic(name, bank):
    if bank == "egtr":
        return 1 if "soft" in name else 2
    m = re.search(r"v(?:l)?(\d+)(?=[_.])", name)
    if m:
        return int(m.group(1))
    m = re.search(r"[_\-.](soft|medium|loud|hard|pp|mp|mf|ff|p|f)(?=[_\-.\d])", name)
    return WORDS[m.group(1)] if m else 2


def yin(x, sr, lo, hi):
    d0 = len(x) // 2
    size = 2 * len(x)
    s = x[:d0]
    corr = np.fft.irfft(np.fft.rfft(x, size) * np.conj(np.fft.rfft(s, size)), size)[:d0]
    e = np.concatenate([[0], np.cumsum(x ** 2)])
    d = e[d0] + e[d0:2 * d0] - e[:d0] - 2 * corr
    d[0] = 0
    cm = np.ones(d0)
    cm[1:] = d[1:] * np.arange(1, d0) / (np.cumsum(d[1:]) + 1e-12)
    a, b = max(2, int(sr / hi)), min(d0 - 2, int(sr / lo))
    if b <= a + 2:
        return None
    zone = cm[a:b]
    under = np.where(zone < .15)[0]
    t = a + (int(under[0]) if len(under) else int(np.argmin(zone)))
    while t + 1 < b and cm[t + 1] < cm[t]:
        t += 1
    if cm[t] > .4:
        return None
    p, q, r = cm[t - 1], cm[t], cm[t + 1]
    den = p - 2 * q + r
    return sr / (t + (.5 * (p - r) / den if den else 0))


def pitches(x, sr, start, stop, lo, hi, count=9):
    seg = int(max(.05, min(.16, 5 / lo)) * sr)
    out = []
    for i in np.linspace(start * sr, max(start * sr, stop * sr - seg), count).astype(int):
        s = x[i:i + seg]
        if len(s) < seg or np.abs(s).max() < 1e-4:
            continue
        f = yin(s - s.mean(), sr, lo, hi)
        if f:
            out.append(69 + 12 * np.log2(f / 440))
    return out


def partials(x, sr, on, root, count):
    s = x[int((on + .03) * sr):int((on + .55) * sr)]
    mag = np.abs(np.fft.rfft(s * np.hanning(len(s)), 2 ** 18))
    freq = np.fft.rfftfreq(2 ** 18, 1 / sr)
    if count == 1:
        f = 440 * 2 ** ((root - 69) / 12)
        a, b = np.searchsorted(freq, [f * 2 ** (-.08), f * 2 ** .08])
        return float(12 * np.log2(freq[a + int(np.argmax(mag[a:b]))] / f))
    grid = np.arange(-.8, .801, .02)
    total = np.zeros(len(grid))
    for h in range(1, count + 1):
        f = 440 * 2 ** ((root + grid - 69) / 12) * h
        if f[-1] > 9000:
            break
        total += np.sqrt(np.interp(f, freq, mag))
    return float(grid[int(np.argmax(total))])


def measure(path, kind):
    x, sr = sf.read(path, dtype="float64", always_2d=True)
    chans = x.shape[1]
    x = x.mean(axis=1)
    if sr > 48000:
        k = round(sr / 48000)
        x = resample_poly(x, 1, k)
        sr = round(sr / k)
    y = weigh(x, sr)
    hop = int(.005 * sr)
    env = np.sqrt(np.convolve(y ** 2, np.ones(hop * 2) / (hop * 2), "same"))[::hop]
    top = env.max()
    first = int(np.argmax(env > top * .035))
    fine = np.abs(x[max(0, (first - 4) * hop):(first + 8) * hop])
    on = max(0, max(0, (first - 4) * hop) + int(np.argmax(fine > fine.max() * .12)) - int(.002 * sr)) / sr
    head = int(on * sr / hop)
    if kind == "long":
        body = env[head:head + int(2.2 / .005)]
        level = float(np.sqrt(np.mean(body[int(.25 / .005):] ** 2)))
    else:
        body = env[head:head + int(.3 / .005)]
        level = float(np.sqrt(np.mean(np.sort(body ** 2)[-int(.09 / .005):])))
    peak = max(level, 1e-9)
    reach = np.where(env[head:] >= min(peak * .6, body.max() * .6))[0]
    slope = np.diff(env[max(0, head - 2):head + 60])
    rise = max(0, (int(np.argmax(slope)) - min(2, head)) * .005 + .0025)
    late = env[head + int(.5 / .005):head + int(.6 / .005)]
    decay = 20 * np.log10((float(late.mean()) if len(late) else 1e-9) / peak + 1e-9)
    row = dict(file=str(path), chans=chans, dur=round(sf.info(path).duration, 3), onset=round(on, 4), attack=round(float(reach[0] * .005) if len(reach) else 0, 3),
               rise=round(rise, 3), peak=round(float(np.argmax(env) * .005 - on), 3), level=round(20 * np.log10(peak), 2), decay=round(float(decay), 1))
    return x, sr, row


def scan(name):
    folder, kind = SETS[name]
    rows = []
    for path in sorted(folder.glob("*.*")):
        if path.suffix.lower() not in (".wav", ".flac"):
            continue
        nom = nominal(path.name)
        if nom is None or name == "grand" and not re.fullmatch(r"[A-G]#?\dv\d+", path.stem):
            continue
        if name == "grand" and dynamic(path.name, name) not in (3, 5, 7, 9, 11, 13):
            continue
        x, sr, row = measure(path, kind)
        on = row["onset"]
        end = min(len(x) / sr, on + (2.4 if kind == "long" else .6))
        lo, hi = max(22, 440 * 2 ** ((nom - 69 - 14) / 12)), 440 * 2 ** ((nom - 69 + 26) / 12)
        row.update(nominal=nom, layer=dynamic(path.name, name), heard=pitches(x, sr, on + (.2 if kind == "long" else .05), end, lo, hi))
        row["x"] = (x, sr) if kind != "long" else None
        rows.append(row)
    votes = [round((np.median(r["heard"]) - r["nominal"]) / 12) * 12 for r in rows if r["heard"]]
    shift = max(set(votes), key=votes.count) if votes else 0
    for r in rows:
        heard = r.pop("heard")
        data = r.pop("x")
        r["root"] = r["nominal"] + shift
        if len(heard) > 4 and np.std(heard) < .1 and .85 < abs(np.median(heard) - r["root"]) < 1.15:
            r["root"] = int(round(np.median(heard)))
        near = [h - r["root"] for h in heard if abs(h - r["root"]) < .75]
        r["sure"] = len(near) >= 3
        r["tune"] = round(float(np.median(near)), 3) if near else 0
        r["skip"] = False
        if data is not None:
            fine = partials(*data, r["onset"], r["root"], 1 if kind == "bar" else 7)
            r["skip"] = kind == "pluck" or kind == "short"
            r["skip"] = r["skip"] and bool(len(near) > 2 and abs(fine - r["tune"]) > .3 or abs(fine) > .6)
            r["yin"], r["tune"] = r["tune"], round(fine, 3)
        if kind == "piano":
            r["heard"], r["tune"], r["skip"] = r["tune"], 0, False
    return name, shift, rows


def scan_hits(name):
    folder, rx, room = HITS[name]
    rows = []
    for path in sorted(folder.glob("*.*")):
        m = re.search(rx, path.name)
        if not m or path.suffix.lower() not in (".wav", ".flac"):
            continue
        row = measure(path, "hit")[2]
        g = m.group(1)
        layer = int(g) if g.isdigit() else LOUD.get(g, 1) if name in ("osnare", "obass", "clash") else WORDS.get(g, 1)
        row.update(layer=layer, room=str(folder.parent / room / path.name) if room and (folder.parent / room / path.name).exists() else None)
        rows.append(row)
    return name, rows


def build(names):
    cat = json.loads(OUT.read_text()) if OUT.exists() else {}
    todo = [n for n in SETS if (names and n in names) or (not names and n not in cat)]
    hits = [n for n in HITS if (names and n in names) or (not names and n not in cat)]
    with ProcessPoolExecutor(10) as ex:
        for name, shift, rows in ex.map(scan, todo):
            cat[name] = rows
            tune = [abs(r["tune"]) for r in rows]
            print(f"{name:11s} n={len(rows):3d} shift {shift:+3d} unsure {sum(not r['sure'] for r in rows):2d} skip {sum(r['skip'] for r in rows):2d} roots {min(r['root'] for r in rows)}-{max(r['root'] for r in rows)}"
                  f" layers {sorted({r['layer'] for r in rows})} detune med {np.median(tune):.2f} max {max(tune):.2f} attack {np.median([r['attack'] for r in rows]):.2f}/{max(r['attack'] for r in rows):.2f}"
                  f" level {min(r['level'] for r in rows):.0f}..{max(r['level'] for r in rows):.0f} decay {np.median([r['decay'] for r in rows]):.0f} ch {sorted({r['chans'] for r in rows})}", flush=True)
        for name, rows in ex.map(scan_hits, hits):
            cat[name] = rows
            print(f"{name:11s} n={len(rows):3d} layers {sorted({r['layer'] for r in rows})} room {sum(bool(r['room']) for r in rows)} level {min(r['level'] for r in rows):.0f}..{max(r['level'] for r in rows):.0f}" if rows else f"{name} NONE", flush=True)
    OUT.write_text(json.dumps(cat, indent=0))


if __name__ == "__main__":
    build(sys.argv[1:])
