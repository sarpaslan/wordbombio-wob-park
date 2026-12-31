import songs_d_band as band
from songs_d_band import CAT, REF, gain, midi

L, S = 2 / 3, 1 / 3
MAJOR = (0, 2, 4, 5, 7, 9, 11, 12)
SHAPES = dict(a=(1, 8, 5, 3, 4, 3), b=(1, 8, 5, 3, 4, 1), c=(2, 7, 5, 3, 4, 3), d=(2, 7, 5, 3, 4, 1))
SPOTS = dict(strut=(0, 1, 2, 2 + L, 3, 3 + L), gallop=(0, 1, 1.5, 2, 3, 3.5), hiccup=(0, .5, 1.5, 2, 3, 3.5))


def degree(n, key, minor=False):
    return key + MAJOR[n - 1] - (1 if minor and n in (3, 6) else 0)


def tune(t, bar, forms, key, spots, minor=False, kind="", close=False):
    at = SPOTS[spots] + (4,)
    for k, form in enumerate(forms):
        shape = SHAPES[form]
        for i, n in enumerate(shape):
            last = k == len(forms) - 1 and close
            if last and i == 5:
                continue
            turn = degree(3, key, minor) if form in "bd" and i == 4 and not last else None
            if last and i == 4:
                t.add((bar + k) * 4 + at[4], 1, degree(1, key, minor), kind)
                continue
            t.add((bar + k) * 4 + at[i], at[i + 1] - at[i], degree(n, key, minor), kind, turn)


def oompah(s, bar, bars, low, high, lo, hi, vel, dry=".", less=14, extra=(), on=(0, 2), off=(1, 3), dur=.55):
    s.bass(low, bar, s.ch(bar, bars), [(b, .7) for b in on], vel, ".", walk=tuple(range(1, len(on), 2)))
    s.comp(high, bar, s.ch(bar, bars), lo, hi, list(off) + list(extra), vel - less, dry, dur)


def moo(s, beat, low, vel=92, secs=1.3, root=53, side=0, less=3):
    r = next(r for r in CAT["tbnslide"] if r["root"] == root)
    foot = next(c for c in r["curve"] if c)
    rate = 2 ** (((midi(low) if isinstance(low, str) else low) - foot) / 12)
    s.role = "drums"
    s.put("Slides", s.time(beat) - .02, secs, r, rate, gain(vel) + REF - r["level"] - less, .03, .25, .06, side, aim=False)


def yow(s, name, beat, low, vel=92, secs=1.2, root=43, side=0, less=0):
    r = next(r for r in CAT[name] if r["root"] == root)
    foot = next(c for c in r["curve"] if c)
    rate = 2 ** (((midi(low) if isinstance(low, str) else low) - foot) / 12)
    s.role = "drums"
    s.put("Slides", s.time(beat) - .01, secs, r, rate, gain(vel) + REF - r["level"] - less, .02, .2, .02, side, aim=False)


def ladder(s, players, beat, pitches, step, vel, to, art=".", role="fill"):
    for i, p in enumerate(pitches):
        for player, octave, lift in players:
            s.note(player, beat + i * step, step, p + 12 * octave, vel + (to - vel) * i / max(1, len(pitches) - 1) + lift, art, role=role)


def scale(names, low, high):
    pool = {band.pc(x) for x in names.split()}
    return [n for n in range(low, high + 1) if n % 12 in pool]


def trill(s, player, beat, beats, low, high, vel, to, step=1 / 6, art="."):
    n = round(beats / step)
    for i in range(n):
        s.note(player, beat + i * step, step, high if i % 2 else low, vel + (to - vel) * i / n, art, role="fill")


def boom(s, beat, vel=100, crash=0, drums="bdrum"):
    s.hit(drums, beat, vel)
    if crash:
        s.hit("crash", beat, crash)


def picks(s, player, beat, text, step=S, vel=80, art=".", role="counter", octave=0, to=None, dur=None):
    cells = text.replace("|", " ").split()
    for i, cell in enumerate(cells):
        if cell in "-":
            continue
        name = cell.rstrip(".>^*~+_")
        mark = cell[len(name):]
        long = 1
        while i + long < len(cells) and cells[i + long] == "=":
            long += 1
        if name == "=":
            continue
        v = vel + ((to - vel) * i / len(cells) if to is not None else 0) + (4 if abs(i * step % 1) < 1e-6 else 0)
        s.note(player, beat + i * step, (dur or step) if long == 1 else long * step, midi(name) + 12 * octave, v, mark or (art if long == 1 else ""), role=role)
