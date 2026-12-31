import re
from itertools import combinations

STEP = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
KIND = {
    "": ((4, 7, 0), ()), "add9": ((4, 2, 7), (0,)), "maj7": ((4, 11, 7), (0,)), "maj9": ((4, 11, 2), (7,)), "6": ((4, 9, 7), (0,)), "69": ((4, 9, 2), (7,)), "69x": ((4, 9, 2), ()),
    "m": ((3, 7, 0), ()), "m7": ((3, 10, 7), (0,)), "m9": ((3, 10, 2), (7,)), "m6": ((3, 9, 7), (0,)), "7": ((4, 10, 7), (0,)), "9": ((4, 10, 2), (7,)), "13": ((4, 10, 9), (2,)),
    "7b9": ((4, 10, 1), (7,)), "sus": ((5, 7, 0), ()), "7sus": ((5, 10, 7), (0,)), "9sus": ((5, 10, 2), (0,)), "7b5": ((3, 10, 6), (0,)),
}


def pc(s):
    return (STEP[s[0]] + {"#": 1, "b": -1}.get(s[1:2], 0)) % 12


def chord(sym):
    body, _, low = sym.partition("/")
    m = re.fullmatch(r"([A-G][#b]?)(.*)", body)
    root = pc(m.group(1))
    must, more = KIND[m.group(2)]
    return dict(name=sym, root=root, bass=pc(low) if low else root, must=[(root + x) % 12 for x in must], more=[(root + x) % 12 for x in more], fifth=(root + (6 if m.group(2) == "7b5" else 7)) % 12)


def changes(text, meter):
    out = []
    for b, part in enumerate([x for x in text.replace("\n", " ").split("|") if x.strip()]):
        marks = part.split()
        for i, c in enumerate(marks):
            if c == "." and out:
                out[-1][1] += meter / len(marks)
            else:
                out.append([b * meter + i * meter / len(marks), meter / len(marks), chord(c)])
    return [tuple(x) for x in out]


def at(plan, beat):
    return [x for x in plan if x[0] <= beat + 1e-6][-1]


def voicings(plan, lo, hi, count, center=None, top=None):
    last, out = None, []
    mid = center or (lo + hi) / 2
    for beat, _, c in plan:
        want = (c["must"] + c["more"])[:count] if count <= len(c["must"] + c["more"]) else c["must"] + c["more"]
        pool = [p for p in range(lo, hi + 1) if p % 12 in c["must"] + c["more"]]
        best = None
        for v in combinations(pool, count):
            names = {p % 12 for p in v}
            cost = 12 * len(set(want) - names) + 5 * (count - len(names))
            gaps = [b - a for a, b in zip(v, v[1:])]
            cost += sum(14 for i in range(count) for j in range(i + 1, count) if v[j] - v[i] in (1, 13))  + sum(max(0, g - 9) for g in gaps) + (3 if gaps and gaps[0] < 3 and v[0] < 55 else 0)
            cost += sum(abs(a - b) for a, b in zip(v, last)) * .8 if last else abs(sum(v) / count - mid) * 2
            cost += abs(sum(v) / count - mid) * .5
            if best is None or cost < best[0]:
                best = (cost, v)
        last = best[1]
        out.append(last)
    return out


def near(name_pc, around):
    p = around - 6 + (name_pc - (around - 6)) % 12
    return p
