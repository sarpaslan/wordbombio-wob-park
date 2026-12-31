import json
import re
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
import soundfile as sf

from songs_b_samples import LIB, STEP, measure, partials, pitches

HERE = Path(__file__).resolve().parent
OUT = HERE / "songs_d_samples.json"
R3 = LIB / "_downloads" / "wob-park-r3"
BANK = HERE / "work" / "d" / "bank"
PHIL = R3 / "philharmonia"
VCSL = R3 / "vcsl"
STRUCK = VCSL / "Idiophones" / "Struck Idiophones"
SKIN = VCSL / "Membranophones" / "Struck Membranophones"
BLOWN = VCSL / "Aerophones" / "Edge-blown Aerophones"
BODY = R3 / "body" / "Samples" / "body"
ORKS = R3 / "orks" / "samples" / "misc"
SOUND = R3 / "freesound"
BASE = json.loads((HERE / "songs_c_samples.json").read_text())
KIT = json.loads((HERE / "songs_b_samples.json").read_text())
RENAME = dict(kick="kick", snare="kitsnare", side="kitside", brush="brush", stir="stir", hat="hat", hatopen="hatopen", chik="chik", ride="ride", bell="ridebell", crash="kitcrash", swellm="kitswell",
              stack="stack", choke="kitchoke", tomhi="tomhi", tomlo="tomlo", tomfl="tomfl", cowbell="cowbell", bassdrum="bassdrum", upright="upright", meat="meat", nylon="nylon", egtr="egtr", hornsec="hornsec")
DYN = {"pianissimo": 1, "piano": 2, "mezzo-piano": 3, "mezzo-forte": 4, "forte": 5, "fortissimo": 6}
SHARP = {"s": 1, "": 0, "#": 1, "b": -1}

PHILS = {
    "hornphil": ("Brass/french horn", ("1", "15"), "normal", "long"), "hornphilstac": ("Brass/french horn", ("025", "05"), "normal", "short"),
    "tbnphil": ("Brass/trombone", ("1", "15"), "normal", "long"), "tbnphilstac": ("Brass/trombone", ("025", "05"), "normal", "short"),
    "tptphil": ("Brass/trumpet", ("1", "15"), "normal", "long"), "tptphilstac": ("Brass/trumpet", ("025", "05"), "normal", "short"),
    "tubaphil": ("Brass/tuba", ("1", "15"), "normal", "long"), "tubaphilstac": ("Brass/tuba", ("025", "05"), "normal", "short"),
    "bcl": ("Woodwind/bass clarinet", ("1", "15"), "normal", "long"), "bclstac": ("Woodwind/bass clarinet", ("025",), "normal", "short"),
    "cbsn": ("Woodwind/contrabassoon", ("1", "15"), "normal", "long"), "cbsnstac": ("Woodwind/contrabassoon", ("025",), "normal", "short"),
    "corang": ("Woodwind/cor anglais", ("1", "15"), "normal", "long"), "corangstac": ("Woodwind/cor anglais", ("025",), "normal", "short"),
    "fiddle": ("Strings/violin", ("1", "15"), "arco-normal", "long"), "fiddlestac": ("Strings/violin", ("025", "05"), "arco-normal", "short"),
    "fiddlevib": ("Strings/violin", ("1", "15", "long"), "molto-vibrato", "long"),
    "snap": ("Strings/violin", ("025",), "snap-pizz", "pluck"), "banjo": ("Strings/banjo", ("very-long",), "normal", "pluck"),
    "mandolin": ("Strings/mandolin", ("very-long",), "normal", "pluck"), "mandotrem": ("Strings/mandolin", ("very-long",), "tremolo", "long"),
    "steelguitar": ("Strings/guitar", ("very-long",), "normal", "pluck")
}
TONES = {
    "soprec": (BLOWN / "Baroque Soprano Recorder/Sustain", "long"), "soprecstac": (BLOWN / "Baroque Soprano Recorder/Staccato", "short"),
    "altrec": (BLOWN / "Baroque Alto Recorder/SusVib", "long"), "altrecstac": (BLOWN / "Baroque Alto Recorder/Staccato", "short"),
    "ocarina": (BLOWN / "Ocarina, Small/Staccato", "short"), "harmonica": (VCSL / "Aerophones/Free Aerophones/Harmonica-Hohner-Special20-C/Sustains/Vib", "long"),
    "balafon": (STRUCK / "Balafon/Hard Mallet", "bar"), "banjofive": (R3 / "ganjo/Common", "pluck")
}
P = PHIL / "Percussion"
HITS = {
    "logdrum": (STRUCK / "Slit Drum", r"LogDrumLo_MedM_v(\d)"), "logdrumhi": (STRUCK / "Slit Drum", r"LogDrumHi_MedM_v(\d)"),
    "bongohi": (SKIN / "Bongos", r"BongoH_Hit1_v(\d)"), "bongolo": (SKIN / "Bongos", r"BongoL_Hit1_v(\d)"), "bongomute": (SKIN / "Bongos", r"BongoH_HitMuted1_v(\d)"),
    "conga": (SKIN / "Conga", r"Conga_HitN_v(\d)"), "congamute": (SKIN / "Conga", r"Conga_HitFM_v(\d)"), "quinto": (SKIN / "Conga", r"Quinto_HitN_v(\d)"),
    "quintomute": (SKIN / "Conga", r"Quinto_HitFM1_v(\d)"), "tumba": (SKIN / "Conga", r"Tumba_HitN_v(\d)"), "tumbamute": (SKIN / "Conga", r"Tumba_HitFM_v(\d)"),
    "darbukadum": (SKIN / "Darbuka", r"Darbuka_1_hit_vl(\d)"), "darbukatek": (SKIN / "Darbuka", r"Darbuka_3_hit_vl(\d)"), "darbukaslap": (SKIN / "Darbuka", r"Darbuka_5_hit_vl(\d)"),
    "framebig": (SKIN / "Frame Drum", r"HDrumL_Hit_v(\d)"), "framesmall": (SKIN / "Frame Drum", r"HDrumS_Hit_v(\d)"),
    "tomtomhi": (SKIN / "Tom 1/Mallet", r"HitM_v(\d)"), "tomtomlo": (SKIN / "Tom 2/Mallet", r"HitM_v(\d)"), "tomstickhi": (SKIN / "Tom 1/Stick", r"HitS_v(\d)"), "tomsticklo": (SKIN / "Tom 2/Stick", r"HitS_v(\d)"),
    "agogohi": (STRUCK / "Agogo Bells", r"Agogo_High_v(\d)"), "agogolo": (STRUCK / "Agogo Bells", r"Agogo_Low_v(\d)"), "cabasa": (STRUCK / "Cabasa", r"Cabasa1_(Hit)"), "cabasarub": (STRUCK / "Cabasa", r"Cabasa1_Rub_v(\d)"),
    "clapcrowd": (STRUCK / "Claps", r"^(Clap)_rr"), "clap": (BODY, r"handclap_vl(\d)"), "stomp": (BODY, r"^stomp_[lr]_vl(\d)"), "halfstomp": (BODY, r"halfstomp_[lr]_vl(\d)"), "fingersnap": (BODY, r"^(snap)_"),
    "chest": (BODY, r"chestthump_l_vl(\d)"), "flexatone": (STRUCK / "Flexatone", r"(flexatone_fast|flexatone1|flexatone2)"), "guiro": (STRUCK / "Guiro", r"Guiro_(Med|Fast)"), "guirohit": (STRUCK / "Guiro", r"Guiro_(Hit)"),
    "slapstick": (STRUCK / "Slapstick", r"slapstick_(quiet)?_?rr"), "vibraslap": (STRUCK / "Vibraslap/Legacy", r"(vibraslap)"), "bigshaker": (STRUCK / "Shaker, Large", r"LShaker_(Hit)"),
    "bigshakerdn": (STRUCK / "Shaker, Large", r"Shake1(D)"), "bigshakerup": (STRUCK / "Shaker, Large", r"Shake1(U)"), "whistleball": (BLOWN / "Ball Whistle", r"BallWhistle_(Short)"), "whistleballlong": (BLOWN / "Ball Whistle", r"BallWhistle_(Long)"),
    "hey": (ORKS, r"^(hey)_"), "oi": (ORKS, r"^(oi)_"), "ohshout": (ORKS, r"^(oh)_"), "goshout": (ORKS, r"^(go)_"), "ugh": (ORKS, r"^(ugh)_"), "ey": (ORKS, r"^(ey)_"), "argh": (ORKS, r"^(argh)_"),
    "heycrowd": (SOUND, r"^(hey|heymen)\.mp3"), "cheer": (SOUND, r"^(cheer)\."), "slideup": (SOUND, r"^(slideup)\."), "slidedown": (SOUND, r"^(slidedown)\."), "slidewhistle": (SOUND, r"^(slidewhistle)\."),
    "clownhorn": (SOUND, r"^(clownhorn)\."), "honk": (SOUND, r"^(honk)\."), "boing": (SOUND, r"^(boing)\."), "gull": (SOUND, r"^(gull)\."),
    "surdo": (P / "surdo", r"_(05_forte_undamped|15_forte_damped)"), "djembe": (P / "djembe", r"_(05)_"), "djun": (P / "djundjun", r"_(05)_"), "castanets": (P / "castanets", r"_(025)_"), "castroll": (P / "castanets", r"_(long)_"),
    "tamtam": (P / "tam-tam", r"_(long_mezzo-piano_undamped|long_fortissimo_damped)"), "whip": (P / "whip", r"_025_(mezzo-forte|forte|fortissimo)_"), "washboard": (P / "washboard", r"_(025|05)_"), "motorhorn": (P / "motor horn", r"_(05)_"),
    "squeaker": (P / "squeaker", r"_(05)_"), "springcoil": (P / "spring coil", r"_(1_mezzo-forte_glissando|long_forte_glissando)"), "springhit": (P / "spring coil", r"_(05|1)_mezzo-forte_struck"), "windchimes": (P / "wind chimes", r"_(long)_"),
    "trainwhistle": (P / "train whistle", r"_(1|long)_"), "handcymbal": (P / "chinese hand cymbals", r"_(15|1)_"), "tamroll": (P / "tambourine", r"_(long_cresc)"), "tamshake": (P / "tambourine", r"_(1)_mezzo-piano"),
    "clashbig": (P / "clash cymbals", r"_(15_fortissimo|long_fortissimo)"), "sizzle": (P / "sizzle cymbal", r"_(long)_"), "chinaroll": (P / "chinese cymbal", r"_(1_crescendo)")
}
PREROLL = {"steelguitar", "mandolin", "banjo", "snap"}
VOICES = dict(sop="S", alt="A", ten="T", bas="B")


def name_pitch(text):
    m = re.fullmatch(r"([A-G])(s|#|b)?(-?\d)", text)
    return 12 * (int(m.group(3)) + 1) + STEP[m.group(1)] + SHARP[m.group(2) or ""]


def carry(path, bank):
    if path.suffix.lower() in (".wav", ".flac"):
        return path
    out = BANK / bank / (path.stem + ".flac")
    if not out.exists():
        out.parent.mkdir(parents=True, exist_ok=True)
        x, sr = sf.read(path, dtype="float32", always_2d=True)
        top = np.abs(x).max()
        if bank in PREROLL:
            w = int(.004 * sr)
            env = np.sqrt(np.convolve(x.mean(1) ** 2, np.ones(w) / w, "same"))
            x = x[max(0, int(np.argmax(env > env[:int(1.5 * sr)].max() * .3)) - int(.012 * sr)):]
        sf.write(out, x * min(1, .97 / top), sr, subtype="PCM_16")
    return out


def hold(path, onset, level, attack=.1):
    x, sr = sf.read(path, dtype="float32", always_2d=True)
    x = x.mean(1)
    n = int(.02 * sr)
    e = 10 * np.log10((x[:len(x) // n * n].reshape(-1, n) ** 2).mean(1) + 1e-12)
    a = int(onset / .02)
    body = np.median(e[a + 5:a + 60]) if len(e) > a + 12 else e.max()
    skip = max(6, int(attack / .02) + 4)
    first = next((i for i in range(a + skip, len(e)) if e[i] > body - 4), a + skip)
    skip = first - a
    live = e[a + skip:] > body - 5.5
    calm = np.convolve(live, np.ones(4) / 4, "valid") > .4
    stop = int(np.argmin(calm)) if len(calm) and not calm.all() else len(live)
    return round(float((stop + skip) * .02), 3)


def purity(x, sr, on, pitch):
    s = x[int((on + .04) * sr):int((on + .5) * sr)]
    p = np.abs(np.fft.rfft(s * np.hanning(len(s)), 2 ** 16)) ** 2
    f = np.fft.rfftfreq(2 ** 16, 1 / sr)
    p[f < 45] = 0
    base = 440 * 2 ** ((pitch - 69) / 12)
    h = np.maximum(1, np.round(f / base))
    near = np.abs(12 * np.log2(np.maximum(f, 1) / (h * base))) < np.maximum(.45, 12 * np.log2(1 + 5 / np.maximum(f, 30)))
    return float(p[near & (h < 16)].sum() / (p.sum() + 1e-15))


def tone(job, moved=False):
    path, kind, nom, layer, count = job
    x, sr, row = measure(path, kind)
    on = row["onset"]
    end = min(len(x) / sr, on + (2.4 if kind == "long" else .6))
    lo, hi = max(22, 440 * 2 ** ((nom - 69 - 14) / 12)), 440 * 2 ** ((nom - 69 + 14) / 12)
    heard = pitches(x, sr, on + (.15 if kind == "long" and row["dur"] > .6 else .05), end, lo, hi)
    fine = partials(x, sr, on + (.1 if kind == "long" and row["dur"] > .7 else 0), nom, count)
    if heard and not moved and len(heard) > 3:
        far = float(np.median(heard)) - nom
        if .6 < abs(far) and np.std([h for h in heard if abs(h - nom - far) < 1]) < .25 and sum(abs(h - nom - far) < .4 for h in heard) > .6 * len(heard) and (abs(far) < 1.5 or abs(abs(far) - 12) < 1.5):
            return tone((path, kind, nom + round(far), layer, count), True)
    near = [h - nom for h in heard if abs(h - nom) < .9]
    row.update(root=nom, layer=layer, yin=round(float(np.median(near)), 3) if near else None, fine=round(fine, 3), votes=len(near), tried=len(heard),
               far=round(float(np.median(heard)) - nom, 2) if heard else None, hold=hold(path, on, row["level"], row["attack"]), skip=False)
    trust = row["yin"] if len(near) >= 3 and kind != "bar" else row["fine"]
    row["tune"] = trust
    row["pure"] = round(purity(x, sr, on, nom + trust), 2)
    if "phil" in str(path) or "d\\bank" in str(path):
        row["skip"] = row["pure"] < .45
    if row["dur"] < .06 or (heard and not near):
        row["skip"] = True
    if row["skip"]:
        return row
    if kind in ("long", "short") and row["yin"] is not None and abs(row["yin"] - row["fine"]) > .35 and row["votes"] < 5:
        row["skip"] = True
    return row


def hit(job):
    path, layer, bank = job
    path = carry(path, bank)
    row = measure(path, "hit")[2]
    row["layer"] = layer
    return row


def jobs():
    out = {}
    for voice, letter in VOICES.items():
        for vowel in ("ah", "oh", "oo"):
            rows = []
            for path in sorted((R3 / "epic-choir/samples" / letter).glob(f"{letter}_{vowel}_*.wav")):
                _, _, dyn, note = path.stem.split("_")
                rows.append((path, "long", name_pitch(note), {"p": 1, "mf": 2, "f": 3}[dyn], 7))
            out[voice + vowel] = rows
    for bank, (folder, lengths, art, kind) in PHILS.items():
        rows = []
        for path in sorted((PHIL / folder).glob("*.mp3")):
            parts = path.stem.split("_")
            if len(parts) != 5 or parts[2] not in lengths or parts[4] != art:
                continue
            rows.append((carry(path, bank), kind, name_pitch(parts[1]), DYN[parts[3]], 7))
        out[bank] = rows
    for bank, (folder, kind) in TONES.items():
        rows = []
        for path in sorted(folder.glob("*.wav")):
            m = re.search(r"[_\- ]([A-G]#?\d)(?=[_. ]|$)", path.stem)
            v = re.search(r"_vl?(\d)", path.stem)
            rows.append((path, kind, name_pitch(m.group(1)), int(v.group(1)) if v else 2, 1 if kind == "bar" else 7))
        out[bank] = rows
    rows = []
    for root in ("C5", "F#5", "C6", "F#6", "C7", "F#7"):
        target = BANK / "accordion" / f"accordion_{root}.flac"
        if not target.exists():
            target.parent.mkdir(parents=True, exist_ok=True)
            pair = [sf.read(R3 / "fluid/accordion" / f"Accordian_{root}_{s}_.wav", dtype="float32", always_2d=True) for s in "LR"]
            n = min(len(p[0]) for p in pair)
            sf.write(target, np.stack([p[0][:n, 0] for p in pair], 1), pair[0][1], subtype="PCM_16")
        rows.append((target, "long", name_pitch(root) - 12, 2, 7))
    out["accordion"] = rows
    return out


def whoops():
    out = {}
    for bank, folder in dict(hornrip="Brass/french horn", tbnslide="Brass/trombone", tptrip="Brass/trumpet", tubaslide="Brass/tuba").items():
        out[bank] = [(path, name_pitch(path.stem.split("_")[1]), bank) for path in sorted((PHIL / folder).glob("*glissando.mp3"))]
    return out


def track(job):
    path, nom, bank = job
    path = carry(path, bank)
    x, sr, row = measure(path, "long")
    seg = int(.05 * sr)
    from songs_b_samples import yin
    curve = []
    for i in range(int(row["onset"] * sr), len(x) - seg, int(.03 * sr)):
        s = x[i:i + seg]
        f = yin(s - s.mean(), sr, 50, 1400) if np.abs(s).max() > 10 ** (row["level"] / 20) * .3 else None
        curve.append(round(69 + 12 * float(np.log2(f / 440)), 1) if f else None)
    good = [c for c in curve if c]
    row.update(root=nom, layer=1, tune=0, skip=False, start=float(np.median(good[:4])) if good else None, end=float(np.median(good[-4:])) if good else None, low=min(good, default=None), high=max(good, default=None), curve=curve)
    return row


def settle(row):
    x, sr = sf.read(row["file"], dtype="float64", always_2d=True)
    x = x.mean(1)
    pitch = row["root"]
    def clean(t, span=.22):
        s = x[int(t * sr):int((t + span) * sr)]
        p = np.abs(np.fft.rfft(s * np.hanning(len(s)), 2 ** 16)) ** 2
        f = np.fft.rfftfreq(2 ** 16, 1 / sr)
        p[(f < 60) | (f > 5000)] = 0
        base = 440 * 2 ** ((pitch - 69) / 12)
        h = np.maximum(1, np.round(f / base))
        near = np.abs(12 * np.log2(np.maximum(f, 1) / (h * base))) < np.maximum(.75, 12 * np.log2(1 + 6 / np.maximum(f, 30)))
        return p[near & (h < 20)].sum() / (p.sum() + 1e-15)
    end = min(row["dur"] - .5, 5)
    steady = float(np.median([clean(t) for t in np.arange(1.2, end, .15)]))
    grid = np.arange(row["onset"], row["onset"] + 1.3, .03)
    good = [clean(t) > steady * .88 for t in grid]
    at = next((t for t, a, b in zip(grid, good, good[1:]) if a and b), row["onset"])
    n = int(.02 * sr)
    level = 10 * np.log10(np.convolve(x ** 2, np.ones(n) / n, "same")[::n] + 1e-12)
    body = np.median(level[int(1.2 / .02):int(end / .02)])
    while at < row["onset"] + 1.2 and level[int(at / .02)] < body - 7:
        at += .02
    row["scoop"] = round(float(at - row["onset"]), 3)
    row["hold"] = round(row["hold"] - row["scoop"], 3)
    row.update(onset=round(float(at), 4), attack=.05, steady=round(steady, 2))
    return row


def octave(rows):
    votes = [round(r["far"] / 12) * 12 for r in rows if r["far"] is not None and abs(r["far"]) > 9]
    return max(set(votes), key=votes.count) if len(votes) > len(rows) * .5 else 0


LONGS = ("vln", "vla", "vc", "cb", "vlntrem", "vlatrem", "vctrem", "flute", "picc", "oboe", "clar", "bsn", "horn", "hornsec", "tpt", "tptvib", "tptmute", "tbn", "tuba", "organ", "organsoft")


def lasting(row):
    return hold(row["file"], row["onset"], row["level"], row["attack"])


def retune(rows):
    for r in rows:
        x, sr = sf.read(r["file"], dtype="float64", always_2d=True)
        x = x.mean(1)[int((r["onset"] + .05) * sr):int((r["onset"] + .9) * sr)]
        mag = np.abs(np.fft.rfft(x * np.hanning(len(x)), 2 ** 18))
        f = np.fft.rfftfreq(2 ** 18, 1 / sr)
        zone = (f > 440 * 2 ** ((r["root"] - 71) / 12)) & (f < 440 * 2 ** ((r["root"] - 67) / 12))
        r["tune"] = round(float(69 + 12 * np.log2(f[zone][int(np.argmax(mag[zone]))] / 440)) - r["root"], 3)


def build(names):
    cat = json.loads(OUT.read_text()) if OUT.exists() and names else {}
    for name, rows in BASE.items():
        cat[name] = rows
    for old, name in RENAME.items():
        cat[name] = KIT[old]
    retune(cat["celesta"])
    for r in cat["organsoft"]:
        r["skip"] = "_F#1_" in r["file"]
    all_jobs = jobs()
    with ProcessPoolExecutor(12) as ex:
        for name, todo in all_jobs.items():
            if names and name not in names:
                continue
            rows = list(ex.map(tone, todo, chunksize=4))
            move = octave(rows)
            if move:
                rows = list(ex.map(tone, [(p, k, n + move, l, c) for p, k, n, l, c in todo], chunksize=4))
            if name[:3] in VOICES and name[3:] in ("ah", "oh", "oo"):
                rows = list(ex.map(settle, rows))
                print(name, "steady", [min(r["steady"] for r in rows if r["layer"] == k) for k in (1, 2, 3)], "scoops cut", sorted((r["scoop"] for r in rows), reverse=True)[:10])
                cat[name + "wide"] = [r for r in rows if r["layer"] != 2]
                rows = [r for r in rows if r["layer"] == 2]
            cat[name] = rows
            good = [r for r in rows if not r["skip"]]
            print(f"{name:12s} n {len(rows):3d} skip {len(rows) - len(good):2d} move {move:+3d} roots {min(r['root'] for r in good)}-{max(r['root'] for r in good)} layers {[(l, sum(r['layer'] == l for r in good)) for l in sorted({r['layer'] for r in good})]}"
                  f" pure {np.percentile([r['pure'] for r in rows], 5):.2f} detune {np.median([abs(r['tune']) for r in good]):.2f}/{max(abs(r['tune']) for r in good):.2f} attack {np.median([r['attack'] for r in good]):.2f}/{max(r['attack'] for r in good):.2f} hold {np.median([r['hold'] for r in good]):.1f} level {min(r['level'] for r in good):.0f}..{max(r['level'] for r in good):.0f}", flush=True)
        for name, (folder, rx) in HITS.items():
            if names and name not in names:
                continue
            todo = []
            for path in sorted(folder.glob("*.*")):
                m = re.search(rx, path.name)
                if m and path.suffix.lower() in (".wav", ".flac", ".mp3"):
                    g = m.group(1)
                    todo.append((path, int(g) if g and g.isdigit() and len(g) == 1 and "phil" not in str(path) else {None: 2, "quiet": 1}.get(g, 1) if name == "slapstick" else DYN.get(g, 1), name))
            cat[name] = list(ex.map(hit, todo))
            print(f"{name:12s} n {len(todo):3d} layers {sorted({r['layer'] for r in cat[name]})} dur {[r['dur'] for r in cat[name]][:4]} level {[float(r['level']) for r in cat[name]][:6]} peak {[r['peak'] for r in cat[name]][:4]}", flush=True)
        for name in LONGS:
            if not names or name in names:
                for row, value in zip(cat[name], ex.map(lasting, cat[name], chunksize=4)):
                    row["hold"] = value
                print(name, "holds", min(r["hold"] for r in cat[name]), "to", max(r["hold"] for r in cat[name]), flush=True)
        path = carry(SOUND / "kazooshort.mp3", "kazoo")
        cat["kazoo"] = [dict(tone((path, "long", 48, 1, 7)), layer=1)]
        print("kazoo", cat["kazoo"])
        for name, todo in whoops().items():
            if names and name not in names:
                continue
            cat[name] = list(ex.map(track, todo))
            for r in cat[name]:
                print(name, Path(r["file"]).stem, r["dur"], "from", r["start"], "to", r["end"], "low", r["low"], "high", r["high"])
    for name, rows in cat.items():
        for r in rows:
            r["file"] = str(Path(r["file"]))
            if not Path(r["file"]).exists():
                raise FileNotFoundError((name, r["file"]))
    OUT.write_text(json.dumps(cat, indent=0))
    print(len(cat), "banks", sum(len(v) for v in cat.values()), "samples")


if __name__ == "__main__":
    build(sys.argv[1:])
