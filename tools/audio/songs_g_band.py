from songs_c_band import changes, chord

CHOIR = ["Bass voices", "Tenors", "Altos", "Sopranos"]
WINDS = ["Clarinet", "Oboe", "Flute"]
HOOK = (0, .75, 1.5, 2.25, 3, 3.5)
BEAT = [(0, .75), (.75, .75), (1.5, .75), (2.25, .75), (3, .5), (3.5, .5)]
GALLOP = [3, None, 0, 2, 3, None, 0, 2, 3, None, 0, 2, 3, None, 4, 2]
FULL = [3, 0, 0, 2, 0, 0, 3, 0, 0, 2, 0, 0, 3, 0, 2, 0]
CHICKA = [(.5, 0), (.75, -9), (1.5, 2), (1.75, -9), (2.5, 0), (2.75, -9), (3.5, 2), (3.75, -9)]


def chuck(s, player, bar, text, low, high, hits, vel, stop=.09, count=3, first=None, bars=None):
    plan = changes(text)
    lines = s.voicings(plan, low, high, count, first)
    for b in range(int(round((plan[-1][0] + plan[-1][1]) / 4))):
        if bars is not None and b not in bars:
            continue
        for beat, lift in hits:
            at = b * 4 + beat
            i = max(n for n, x in enumerate(plan) if x[0] <= at + 1e-6)
            for k, pitch in enumerate(lines[i]):
                when = bar * 4 + at + k * .008
                s.note(player, when, .2, s.make_way(when, pitch), vel + lift - 2 * (k > 0), "", until=s.time(when) + stop)


def woo(s, beat, name, vel=80, short=.4, wait=.5, long=1.0, low=55, high=76, choir=True, winds=True, soft=False):
    size = min(4, max(3, len(chord(name)["tones"])))
    for at, dur, lift, mark in ((beat, short, -4, "."), (beat + wait, long, 2, "")):
        if dur <= 0:
            continue
        if choir:
            s.stab(CHOIR[4 - size:] if size < 4 else CHOIR, at, name, low, high, dur, vel + lift, "u" + mark)
        if winds:
            s.stab(WINDS, at, name, low + 8, high + 6, dur, vel + lift - (14 if soft else 8), mark)


def pound(s, beat, vel, note=None, crew=4, boom=True, metal=0, ring=.9):
    s.hit("taiko", beat, vel, crew=crew)
    if boom:
        s.hit("boom", beat, vel - 6)
    if metal:
        s.hit("anvil", beat, metal, length=1.2)
    if note:
        s.timpani(beat, note, min(112, vel - 2), ring=ring)


def skins(s, bars, vel, rhythm=HOOK, fill=4):
    for b in range(*bars):
        last = fill and (b + 1 - bars[0]) % fill == 0
        for i, at in enumerate(rhythm):
            s.hit("taiko" if i in (0, 2, 4) else "taikostick", b * 4 + at, vel + (6 if i == 0 else 0 if i in (2, 4) else -8), crew=2)
        s.hit("boom", b * 4, vel - 2)
        if last:
            for k, at in enumerate((2, 2.5, 2.75, 3.25, 3.75)):
                s.hit("taikostick", b * 4 + at, vel - 10 + 3 * k, crew=2)


def path(s, player, bar, notes, vel=80, art="", role="fill"):
    for beat, dur, pitch in notes:
        s.note(player, bar * 4 + beat, dur, pitch, vel, art, role=role)


def gap(s, start, stop, keep=()):
    a, b = s.time(start), s.time(stop)
    for player, items in s.items.items():
        if player in keep:
            continue
        rows = []
        for i in items:
            if not i["lead"] and i["pos"] >= a - .06 and i["pos"] < b - .06:
                continue
            if not i["lead"] and i["pos"] < a and i["pos"] + i["len"] > a + .05:
                i = dict(i, len=a + .05 - i["pos"], fout=min(.08, (a + .05 - i["pos"]) * .5))
                if i["env"]:
                    i["env"] = [(t, v) for t, v in i["env"] if t <= i["len"]] or None
            rows.append(i)
        s.items[player] = rows
    s.ink = [n if n["role"] == "lead" or n["player"] in keep or n["beat"] >= stop - .01 or n["beat"] + n["dur"] <= start else dict(n, dur=start - n["beat"]) for n in s.ink if n["role"] == "lead" or n["player"] in keep or not start - .01 <= n["beat"] < stop - .01]
    s.beats = [n for n in s.beats if n["player"] in keep or not start - .01 <= n["beat"] < stop - .01]


def tune(s, parts, bar, forms, key, minor=False, stretch=1, vel=72, art="", slur=True):
    first = len(s.ink)
    s.theme(parts, bar, forms, key, minor, stretch, vel, "tune", slur, art)
    sung(s, first)


def sing(s, player, bar, text, vel=72, octave=0, art="", **more):
    first = len(s.ink)
    s.line(player, bar, text, vel, octave, art, role="tune", **more)
    sung(s, first)


def sung(s, first):
    s.score += [dict(beat=n["beat"], len=n["dur"], midi=n["pitch"], turn=None, kind="") for n in s.ink[first:] if n["role"] == "tune"]
    s.score.sort(key=lambda n: n["beat"])


def waltz(text):
    bars = []
    for bar in text.replace("\n", " ").split("|"):
        if not bar.strip():
            continue
        out, total = [], 0
        for token in bar.split():
            if "/" not in token:
                out.append(token)
                continue
            head, size = token.split("/", 1)
            total += float(size)
            out.append(f"{head}/{float(size) / 3:.9f}")
        if abs(total - 3) > 1e-6:
            raise ValueError(f"{total} quarters in {bar!r}")
        bars.append(" ".join(out))
    while len(bars) % 4:
        bars.append("r/1")
    return " | ".join(" ".join(bars[i:i + 4]) for i in range(0, len(bars), 4))


def march(s, bar, name, pair, vel=104, ho=(0, 2)):
    for k in range(4):
        beat = bar * 4 + k
        v = vel - 4 * (k % 2)
        pound(s, beat, v, pair[k % 2], ring=1)
        s.hit("bdrum", beat, v)
        s.hit("stomp", beat, v - 6, crew=3)
    s.bass([("Tuba", 34, -4), ("Basses", 28, 0), ("Celli", 40, -2), ("Piano", 28, -6)], bar, name, [(0, .45), (1, .45), (2, .45), (3, .45)], vel - 8, ".", walk=(1, 3))
    s.comp(["Trombones", "Trombones", "Horns"], bar, name, 48, 62, [0, 1, 2, 3], vel - 16, ".", .4)
    for at in ho:
        s.shout("ho", bar * 4 + at, vel - 10)
    s.beatbox("clapcrowd", (bar, bar + 1), "..7...7...7...8.")
    s.beatbox("shakdn", (bar, bar + 1), "6.4.6.4.6.4.6.4.")


HEAD = [(0, .75, 69), (.75, .75, 81), (1.5, .75, 76), (2.25, .75, 73)]
HEAD_E = [(0, .75, 71), (.75, .75, 80), (1.5, .75, 76), (2.25, .75, 73)]
SHAPES = {
    "a": HEAD + [(3, .5, 74), (3.5, .5, 73)], "b": HEAD + [(3, .25, 74), (3.25, .25, 73), (3.5, .5, 69)],
    "e": HEAD_E + [(3, .5, 74), (3.5, .5, 73)], "f": HEAD_E + [(3, .25, 74), (3.25, .25, 73), (3.5, .5, 69)],
}
CUTS = {"all": range(9), "head": range(3), "mid": range(1, 4), "tail": range(3, 9), "last": range(4, 9), "octave": range(2)}
RISE = [(0, 5.5, 73, 69), (5.5, 2.5, 76, 73), (8, 5.5, 78, 74), (13.5, 2.5, 80, 76), (16, 4, 81, 78), (20, 1.5, 83, 80), (21.5, 2.5, 85, 81), (24, 7, 83, 80)]


def hook(s, bar, form, voices, key=0, minor=False, stretch=1, role="tune", main=True):
    first = len(s.ink)
    for player, octave, vel, *rest in voices:
        art, cut = (rest + ["", "all"][len(rest):])[:2]
        before = None
        for i, (at, d, p) in enumerate(SHAPES[form]):
            if i not in CUTS[cut]:
                continue
            q = p - (1 if minor and p % 12 == 1 else 0) + key + 12 * octave
            tie = before == i - 1 and i != 1 and not set(art) & set(".*") and s.span(bar * 4 + at * stretch, d * stretch) > .3
            s.note(player, bar * 4 + at * stretch, d * stretch, q, vel + {0: 2, 1: 5, 2: 2, 3: 0, 4: 1, 5: -3}.get(i, -2), art, tie=tie, role=role)
            before = i
    if main:
        sung(s, first)


def rise(s, bar, player, octave=0, vel=84, art="", key=0, minor=False, part=(0, 8), under=False, shape=(0, 0), role="counter", main=False):
    first = len(s.ink)
    for i, (at, d, p, low) in enumerate(RISE):
        if not part[0] <= i < part[1]:
            continue
        q = low if under else p
        if minor and q % 12 in (1, 6) or minor and q % 12 == 8 and i in (3, 5):
            q -= 1
        v = vel + (0, 2, 3, 4, 6, 6, 9, 4)[i] + shape[0] + (shape[1] - shape[0]) * i / 7
        curve = [(0, v - 3), (.5, v + 4), (1, v - 3)] if d > 2 else None
        s.note(player, bar * 4 + at, d, q + key + 12 * octave, v, art, tie=i > part[0] and "." not in art, role=role, curve=curve)
    if main:
        sung(s, first)
