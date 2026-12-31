import json, os, re
import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "drums.json")
KIT = r"D:\projects\sound-libraries\KaroryferBigRustyDrums\Samples"
PIECES = {
    "kick": ("kick_24/kick", "kick", "oh"),
    "snare": ("snare_14/center", "top", "oh"),
    "side": ("snare_14/sidestick", "top", "oh"),
    "hat": ("hihat_14/cl", "cl", "oh"),
    "hatopen": ("hihat_14/open", "cl", "oh"),
    "crash": ("crash_17/cr", "cl", "oh"),
}


def scan():
    cat = {}
    for name, (folder, close, room) in PIECES.items():
        rows = []
        for fn in sorted(os.listdir(os.path.join(KIT, *folder.split("/"), close))):
            m = re.search(r"_vl(\d+)_rr(\d+)\.flac$", fn)
            if not m:
                continue
            path = os.path.join(KIT, *folder.split("/"), close, fn)
            x, sr = sf.read(path, dtype="float32", always_2d=True)
            x = x.mean(axis=1)
            a = np.abs(x)
            on = max(0, int(np.argmax(a > a.max() * 0.05)) - int(0.001 * sr))
            seg = x[on:on + int(0.1 * sr)]
            rows.append(dict(close=path, room=os.path.join(KIT, *folder.split("/"), room, fn), vl=int(m.group(1)), rr=int(m.group(2)),
                             onset=round(on / sr, 5), dur=round(len(x) / sr, 3), level=round(20 * np.log10(float(np.sqrt(np.mean(seg ** 2))) + 1e-9), 2)))
        cat[name] = rows
        vls = sorted({r["vl"] for r in rows})
        print(name, "layers", vls, "level by layer", [round(np.mean([r["level"] for r in rows if r["vl"] == v]), 1) for v in vls])
    with open(OUT, "w") as f:
        json.dump(cat, f, indent=1)


if __name__ == "__main__":
    scan()
