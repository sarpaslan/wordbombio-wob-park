import sys

import numpy as np

import songs_c_build as build
import songs_c_score as score

GROUPS = {
    "strings": ("ViolinsI", "ViolinsII", "Violas", "Celli"), "winds": ("Flute", "Piccolo", "Oboe", "Clarinet", "Bassoon"), "horns": ("Horns",), "trumpets": ("Trumpets",),
    "low brass": ("Trombones", "Tuba"), "bass": ("Basses",), "keys": ("Organ", "Quietorgan", "Piano", "Harp"), "bells": ("Celesta", "Handchimes", "Tubularbells", "Marimba", "Glockenspiel", "Xylophone"),
    "timpani": ("Timpani",), "drums": ("Snare", "Bigdrums", "Bassdrum"), "shine": ("Cymbals", "Smallpercussion", "Metal"), "steam": ("Steam",), "hall": ("Hall",)
}


def level(x):
    y = np.stack([build.weigh(x[:, k].astype(np.float64), build.RATE) for k in (0, 1)], 1)
    return -.7 + 10 * np.log10(np.mean(np.sum(y ** 2, 1)) + 1e-12)


def table(name, s, players=False):
    frames = round(s.end * build.RATE)
    folder = build.WORK / "stems" / name
    parts = s.data["parts"] + [(s.data["beats"], "tail")]
    cuts = [(n, round((score.LEAD_IN + s.time(a)) * build.RATE), round((score.LEAD_IN + s.time(b)) * build.RATE)) for (a, n), (b, _) in zip(parts, parts[1:])]
    print(f"{name:22s}" + "".join(f"{n[:9]:>10s}" for n, _, _ in cuts))
    sums = {}
    rows = {}
    for path in sorted(folder.glob("*.wav")):
        bus, player = path.stem.split("_")
        x = build.tone(build.load(path, frames))
        sums[bus] = sums.get(bus, 0) + x
        group = next((g for g, names in GROUPS.items() if player in names), player)
        key = f"{bus} {player if players else group}"
        rows[key] = rows.get(key, 0) + x if not players else x
        if players:
            print(f"{key:22s}" + "".join(f"{v:10.1f}" if (v := level(x[a:b])) > -75 else "         ." for _, a, b in cuts), flush=True)
            rows[key] = None
    for key, x in rows.items():
        if x is not None:
            print(f"{key:22s}" + "".join(f"{v:10.1f}" if (v := level(x[a:b])) > -75 else "         ." for _, a, b in cuts), flush=True)
    for bus in sums:
        print(f"{bus.upper():22s}" + "".join(f"{level(sums[bus][a:b]):10.1f}" for _, a, b in cuts))
    print(f"{'lead over band':22s}" + "".join(f"{level(sums['lead'][a:b]) - level(sums['band'][a:b]):10.1f}" for _, a, b in cuts))
    full = sums["band"] + sums["lead"]
    print("whole", round(build.loud(full), 1), "peak", round(20 * np.log10(np.abs(full).max()), 1))
    bar = [round(level(sums["band"][round((score.LEAD_IN + s.time(b * 4)) * build.RATE):round((score.LEAD_IN + s.time(b * 4 + 4)) * build.RATE)])) for b in range(s.bars)]
    print("band by bar", bar)
    bar = [round(level(full[round((score.LEAD_IN + s.time(b * 4)) * build.RATE):round((score.LEAD_IN + s.time(b * 4 + 4)) * build.RATE)])) for b in range(s.bars)]
    print("full by bar", bar)
    edges = [30, 60, 120, 250, 500, 1000, 2000, 4000, 8000, 16000]
    for label, x in (("band", sums["band"]), ("lead", sums["lead"]), ("full", full)):
        for tag, a, b in [("whole", 0, frames)] + (cuts if label == "full" else []):
            m = x[a:b].mean(1)
            size = 8192
            n = len(m) // size
            p = (np.abs(np.fft.rfft(m[:n * size].reshape(n, size) * np.hanning(size))) ** 2).mean(0)
            f = np.fft.rfftfreq(size, 1 / build.RATE)
            e = np.array([p[(f >= u) & (f < v)].sum() for u, v in zip(edges, edges[1:])])
            print(f"bands {label:5s} {tag:9s}", dict(zip(edges, np.round(10 * np.log10(e / e.sum()), 1).tolist())))


if __name__ == "__main__":
    table(sys.argv[1], build.compose(sys.argv[1]), "players" in sys.argv)
