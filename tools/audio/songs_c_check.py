import sys

import songs_c_build as build

NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"]


def name(p):
    return f"{NAMES[p % 12]}{p // 12 - 1}"


def clashes(s, step=.25):
    seen, rows = set(), []
    for i in range(round(s.bars * 4 / step)):
        t = i * step + .01
        live = [n for n in s.ink if n["beat"] <= t < n["beat"] + n["dur"] * .95 and n["bank"] not in ("xylo", "glock")]
        for a in live:
            for b in live:
                gap = b["pitch"] - a["pitch"]
                if gap <= 0 or gap % 12 not in (1, 11) or gap > 25:
                    continue
                key = (id(a), id(b))
                both = min(a["beat"] + a["dur"], b["beat"] + b["dur"]) - max(a["beat"], b["beat"])
                if key in seen or both * s.span(t, 1) < .2:
                    continue
                seen.add(key)
                rows.append((int(t // 4), round(t % 4, 2), a["part"], f"{a['role']} {a['player']} {name(a['pitch'])}", f"{b['role']} {b['player']} {name(b['pitch'])}", round(both, 2)))
    return rows


if __name__ == "__main__":
    for key in sys.argv[1:] or build.MODULES:
        s = build.compose(key)
        got = {}
        for bar, at, part, a, b, both in clashes(s):
            got.setdefault((bar, at), []).append(f"{a} / {b} ({both})")
        print("==", key)
        for (bar, at), rows in sorted(got.items()):
            print(f" bar {bar} beat {at}: " + "; ".join(rows[:5]) + (f" +{len(rows) - 5}" if len(rows) > 5 else ""))
