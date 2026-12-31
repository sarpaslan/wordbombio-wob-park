import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
BOOK = json.loads(Path(r"D:\projects\wordbomb\scripts\season13\audio\queue_halloween_analysis.json").read_text(encoding="utf-8"))
GAME = Path(r"D:\projects\wordbombio-gamemodes\wob-park\client\levels\songs.js")
LEAD_IN = .4


def tune():
    major = {n["q"]: (n["n"], n["d"]) for n in BOOK["original_transcription"]["lead"]}
    dark = {n["q"]: n["n"] for n in BOOK["owner_transcription"]["tracks"]["Lead (hook)"]}
    out = {False: {}, True: {}}
    for form, bar in dict(a=7, b=8, c=13, d=14).items():
        at = (bar - 1) * 4
        rows = [(q - at, d, n, dark[q]) for q, (n, d) in sorted(major.items()) if at <= q < at + 4]
        out[False][form] = [(b, d, n) for b, d, n, _ in rows]
        out[True][form] = [(b, d, n) for b, d, _, n in rows]
    return out


FORMS = tune()


class Lead:
    def __init__(self):
        self.notes = []
        self.themes = []

    def add(self, beat, length, midi, kind="", turn=None):
        self.notes.append(dict(beat=float(beat), len=float(length), midi=midi, kind=kind, turn=turn))

    def theme(self, bar, forms, key=69, minor=False, stretch=1, kind=""):
        for k, form in enumerate(forms):
            rows = FORMS[minor][form]
            at = (bar + k * stretch) * 4
            for b, d, n in rows:
                if len(rows) == 7 and b == 3.25:
                    continue
                turn = rows[5][2] + key - 69 if len(rows) == 7 and b == 3 else None
                self.add(at + b * stretch, (.5 if turn else d) * stretch, n + key - 69, kind, turn)
        self.themes.append(dict(bar=bar, forms=forms, key=key, minor=minor, stretch=stretch))

    def row(self, beat, step, midis, kind="", length=None):
        for i, m in enumerate(midis):
            if m:
                self.add(beat + i * step, length or step, m, kind)

    def done(self):
        self.notes.sort(key=lambda n: n["beat"])
        for a, b in zip(self.notes, self.notes[1:]):
            if a["beat"] + a["len"] > b["beat"] + 1e-6:
                raise ValueError(("overlap", a, b))
        return self


def express():
    t = Lead()
    t.row(4, 1, [69], length=.75)
    t.row(8, .75, [69, 81])
    t.row(12, .75, [69, 81])
    t.add(13.5, 1.25, 76)
    t.theme(4, "abababcd")
    t.theme(12, "a")
    t.row(52.5, 1, [81, 76, 73, 76], "drum", .5)
    t.theme(14, "a")
    t.row(60.5, 1, [83, 78, 74, 78], "drum", .5)
    t.theme(16, "a")
    t.row(68.5, 1, [81, 78, 74, 78], "drum", .5)
    t.theme(18, "c")
    t.row(76, 1, [80, 76, 74], "burst", .75)
    t.row(80, 2, [69, 81, 76, 73], "tile", 1.5)
    t.add(88, 2, 74, "glide")
    t.add(90, 2, 73, "glide")
    t.add(92, 2, 69, "glide")
    t.row(96, 2, [71, 80, 76, 73], "tile", 1.5)
    t.add(104, 2, 74, "glide")
    t.add(106, 2, 73, "glide")
    t.add(108, 2, 69, "glide")
    for k, up in enumerate((0, 2, 4, 5)):
        t.row(112 + 4 * k, .75, [69 + up, 81 + up, 76 + up if k != 3 else 81])
    t.row(133, 1, [73, 76, 78, 80, 82, 83, 85], length=.75)
    t.row(140, .75, [78, 82, 85], "burst")
    t.theme(36, "abababcd", 71)
    t.row(176, .5, [71, 73, 75, 76, 78, 80, 82, 83], "step")
    t.theme(45, "b", 71)
    t.row(184, .5, [83, 82, 80, 78, 76, 75, 73, 71], "step")
    t.theme(47, "c", 71)
    t.theme(48, "ad", 71)
    t.add(200, 4, 83)
    t.add(206, 1, 71, "burst")
    hits = [(16, "crash"), (32, "crash")]
    hits += [(b, "crash") for b in (48, 56, 64, 72, 76, 77, 78)]
    hits += [(b + i, "timp") for b in (52, 60, 68) for i in range(4)]
    hits += [(b, "slam") for b in range(112, 128, 2)]
    hits += [(b, "timp") for b in range(128, 132)]
    hits += [(132, "slam"), (134, "slam"), (136, "slam"), (138, "slam"), (140, "crash"), (140.75, "crash"), (141.5, "crash")]
    hits += [(b, "crash") for b in (144, 160, 176, 184, 192, 200)] + [(206, "slam")]
    parts = [(0, "start"), (16, "theme"), (48, "drums"), (80, "tunnel"), (112, "build"), (144, "tutti"), (176, "keys"), (200, "end")]
    return dict(title="Night Express", tempo=[(0, 144)], bars=52, beats=208, tail=2.6, lead=t.done(), hits=sorted(hits), parts=parts, shoves=[(128, 132)])


def drill():
    t = Lead()
    t.row(6, 1, [64, 68], length=.5)
    t.theme(2, "aba", minor=True)
    t.theme(6, "cd", minor=True)
    for at, up, tail, tiles in ((32, (69, 72, 76, 81), (76, 74, 72), (81, 77)), (40, (69, 74, 77, 81), (77, 76, 74), (76, 72)), (48, (71, 76, 80, 83), (80, 74, 72), (81, 76))):
        t.row(at, .5, up, "step")
        t.add(at + 2, .75, tail[0], "step")
        t.row(at + 3, .5, tail[1:], "step")
        t.row(at + 4, 2, tiles, "tile", 1.5)
    t.row(56, .5, (72, 77, 81), "step")
    t.add(57.5, 2.25, 84, "glide")
    t.row(60, 2, (80, 71), "tile", 1)
    t.theme(18, "aba", minor=True)
    t.theme(22, "cd", minor=True)
    t.theme(24, "a", minor=True, stretch=2, kind="pipe")
    t.theme(26, "a", minor=True, stretch=2, kind="pipe")
    t.theme(28, "c", minor=True, stretch=2, kind="pipe")
    t.theme(30, "a", minor=True)
    t.row(124, 1.5, (80, 76), "burst", 1)
    t.add(127, .75, 74, "burst")
    t.theme(32, "a", minor=True)
    t.add(132, 2, 81, "glide")
    t.add(134, 2, 77, "glide")
    t.theme(34, "a", minor=True)
    t.add(140, 2, 81, "glide")
    t.add(142, 2, 74, "glide")
    t.row(144.5, 1, (83, 80, 76, 80), "drum", .5)
    t.row(148.5, 1, (81, 76, 72, 76), "drum", .5)
    t.row(157, 1, (76, 78, 80), length=.75)
    t.theme(40, "ababcd")
    t.row(184, .5, (69, 71, 73, 74, 76, 78), "step")
    t.add(187, 1, 80, "step")
    t.add(188, 3.5, 81)
    hits = [(64, "crash"), (64, "slam")]
    hits += [(b * 4 + i, "timp") for b in (17, 18, 19, 22) for i in (0, 1.5, 3)]
    hits += [(84 + b, "timp") for b in (0, .75, 1.5, 2.25, 3, 3.5)]
    hits += [(80, "timp"), (81.5, "timp"), (83, "timp")] + [(92, "timp"), (93.5, "timp"), (95, "timp"), (95.5, "timp")]
    hits += [(b, "crash") for b in (96, 104, 112, 120, 124, 125.5, 127, 128, 136)]
    hits += [(b, "timp") for b in range(144, 156)] + [(156, "slam")]
    hits += [(b, "crash") for b in (160, 168, 176, 184, 188)]
    parts = [(0, "tiptoe"), (32, "crystals"), (64, "chase"), (96, "organ"), (128, "gallop"), (160, "sunrise"), (188, "end")]
    return dict(title="The Big Drill", tempo=[(0, 108), (32, 114), (64, 120), (96, 128), (128, 136), (160, 144)], bars=48, beats=192, tail=2.8,
                lead=t.done(), hits=sorted(hits), parts=parts, shoves=[(152, 156)])


SONGS = dict(express=express, drill=drill)


def clock(tempo):
    def at(beat):
        t = 0
        for i, (b, bpm) in enumerate(tempo):
            end = tempo[i + 1][0] if i + 1 < len(tempo) else 1e9
            if beat <= end or end == 1e9:
                return t + (beat - b) * 60 / bpm
            t += (end - b) * 60 / bpm
    return at


def seconds(s):
    return LEAD_IN + clock(s["tempo"])(s["beats"]) + s["tail"]


def num(v):
    return f"{v:g}"


def wrap(items, indent, width=128):
    rows, line = [], ""
    for it in items:
        if line and len(line) + len(it) + 2 > width - indent:
            rows.append(line)
            line = ""
        line += (" " if line else "") + it + ","
    rows.append(line)
    return "\n".join(" " * indent + r for r in rows)


def script():
    out = ["export const SONGS = {"]
    for name, make in SONGS.items():
        s = make()
        lead = [f"[{num(n['beat'])}, {num(n['len'])}, {n['midi']}" + (f', "{n["kind"]}"' if n["kind"] else "") + "]" for n in s["lead"].notes]
        out += [f"  {name}: {{", "    tempo: [" + ", ".join(f"[{b}, {v}]" for b, v in s["tempo"]) + "],", f"    beats: {s['beats']},", f"    lead_in: {LEAD_IN},",
                f"    seconds: {seconds(s):.4f},", "    parts: [" + ", ".join(f'[{b}, "{n}"]' for b, n in s["parts"]) + "],",
                "    shoves: [" + ", ".join(f"[{a}, {b}]" for a, b in s["shoves"]) + "],", "    lead: [", wrap(lead, 6), "    ],", "    hits: [",
                wrap([f'[{num(b)}, "{k}"]' for b, k in s["hits"]], 6), "    ],", "  },"]
    out.append("};")
    return "\n".join(out) + "\n"


if __name__ == "__main__":
    text = script()
    GAME.write_text(text, encoding="utf-8", newline="\n")
    for name, make in SONGS.items():
        s = make()
        per = [sum(1 for n in s["lead"].notes if b * 4 <= n["beat"] < b * 4 + 4) for b in range(s["bars"])]
        print(name, f"{seconds(s):.3f} s", len(s["lead"].notes), "notes", per)
