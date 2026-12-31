import json
import re
from pathlib import Path

import soundfile as sf

import songs_b_samples as old
from songs_b_samples import LIB, STRUCK, VCSL, dynamic, measure, nominal, partials

HERE = Path(__file__).resolve().parent
NEW = HERE / "work" / "c" / "vcsl"
OUT = HERE / "songs_c_samples.json"
ORGAN = VCSL / "Aerophones" / "Edge-blown Aerophones" / "Pipe Organ"
BASE = json.loads(Path(r"D:\projects\wordbomb\scripts\jumpa-audio\samples.json").read_text())
MORE = json.loads((HERE / "songs_b_samples.json").read_text())
KEEP = ("celesta", "chimes", "marimba", "grand", "vctrem", "vibes", "shakdn", "shakup", "claves", "ratchet", "ratchetcrank", "belltree", "tamb", "obass")
TONES = {"organ": (ORGAN / "Loud", 7), "organsoft": (ORGAN / "Quiet", 7), "tubular": (NEW / "Idiophones/Struck Idiophones/Tubular Bells 1", 0)}
HITS = {"sleigh": (NEW / "Idiophones/Struck Idiophones/Sleigh Bells", r"(?:Sleighbells_Hit_rr\d_Mid|sleighbell2_hit_2)"), "sleighshake": (NEW / "Idiophones/Struck Idiophones/Sleigh Bells", r"shake1"),
        "anvil": (NEW / "Idiophones/Struck Idiophones/Anvil", r"Anvil_Hit1_v(\d)"), "anvildeep": (NEW / "Idiophones/Struck Idiophones/Anvil", r"Anvil_Hit3_v(\d)")}


def bell(x, sr, on, nom):
    import numpy as np
    s = x[int((on + .05) * sr):int((on + 2.0) * sr)]
    mag = np.abs(np.fft.rfft(s * np.hanning(len(s)), 2 ** 19))
    f = np.fft.rfftfreq(2 ** 19, 1 / sr)
    rows = []
    m = mag.copy()
    m[f < 120] = 0
    for _ in range(8):
        i = int(np.argmax(m))
        rows.append((round(float(69 + 12 * np.log2(f[i] / 440)), 2), round(float(20 * np.log10(m[i] / mag.max())))))
        m[(f > f[i] * .97) & (f < f[i] * 1.03)] = 0
    return rows


def build():
    cat = {}
    for name, rows in BASE.items():
        cat[name] = [dict(r, file=r["file"].replace(r"D:\projects\wordbomb\scripts\jumpa-audio\work\vsco", str(HERE / "work" / "b" / "vsco"))) for r in rows]
    for name in KEEP:
        cat[name] = MORE[name]
    for name, (folder, count) in TONES.items():
        rows = []
        for path in sorted(folder.glob("*.wav")):
            nom = nominal(path.name)
            x, sr, row = measure(path, "long" if count else "pluck")
            row.update(root=nom, layer=dynamic(path.name, name), skip=False)
            if count:
                row["tune"] = round(partials(x, sr, row["onset"] + .3, nom, count), 3)
            else:
                row["root"] = nom + 12
                row["tune"] = round(min((p for p, _ in bell(x, sr, row["onset"], nom)), key=lambda p: abs(p - nom - 24)) - nom - 24, 2)
            rows.append(row)
        cat[name] = rows
        for r in rows:
            print(name, Path(r["file"]).name, r["root"], r["tune"], r["layer"], r["level"], r["attack"], r.get("seen"))
    for name, (folder, rx) in HITS.items():
        rows = []
        for path in sorted(folder.glob("*.wav")):
            m = re.search(rx, path.name)
            if m:
                row = measure(path, "hit")[2]
                rows.append(dict(row, layer=int(m.group(1)) if m.groups() else 1))
        cat[name] = rows
        print(name, [(Path(r["file"]).name, r["dur"], r["level"]) for r in rows])
    for rows in cat.values():
        for r in rows:
            r["file"] = str(Path(r["file"]))
            if not Path(r["file"]).exists():
                raise FileNotFoundError(r["file"])
    OUT.write_text(json.dumps(cat, indent=0))


if __name__ == "__main__":
    build()
