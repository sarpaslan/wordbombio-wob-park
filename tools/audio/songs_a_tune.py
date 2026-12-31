import json, math
from lib import n

SOURCE = r"D:\projects\wordbomb\scripts\season13\audio\queue_halloween_analysis.json"
LEAD = json.load(open(SOURCE, encoding="utf-8"))["original_transcription"]["lead"]
FORMS = {}
for _f, _bar in dict(a=7, b=8, c=13, d=14).items():
    FORMS[_f] = [(round((e["q"] - (_bar - 1) * 4) * 4), e["n"] - 69) for e in LEAD if (_bar - 1) * 4 <= e["q"] < _bar * 4]
FORMS["t"] = [(8, 5), (9, 4), (10, 0)]
SPAN = {k: 16 for k in FORMS}
MINOR = {4: 3, 11: 10}


def beats(step, meter):
    if meter == 4:
        return step / 4
    return step / 3 if step <= 12 else 4 + (step - 12) / 2


def tune(s, trk, inst, bar, form, key, vel=78, stretch=1, minor=False, ring=None, arc=9, long="arch", mark=True, sing=1.0):
    root = n(key)
    span = (4 if s.meter == 4 else 6) * stretch
    prev = None
    for k, f in enumerate(form):
        if f == "-":
            prev = None
            continue
        notes = FORMS[f]
        if f == "t" and s.meter == 3:
            notes = [(12, 5), (13, 4), (14, 0)]
        start = bar * s.meter + k * span
        for i, (step, deg) in enumerate(notes):
            at = start + beats(step, s.meter) * stretch
            stop = start + (beats(notes[i + 1][0], s.meter) * stretch if i + 1 < len(notes) else beats(16 if f != "t" else step + 4, s.meter) * stretch)
            p = root + (MINOR.get(deg, deg) if minor else deg)
            dur = stop - at
            v = vel + arc * (deg / 12 - .45) + (4 if step == 0 else 0) - (4 if step >= 12 else 0) + (1.5 if k % 2 == 0 else -1) + (5 * math.sin(math.pi * (k + .5) / len(form)) - 3 if len(form) > 2 else 0)
            if i + 1 == len(notes) and k + 1 == len(form):
                dur *= .92
            secs = dur * s.beat
            joined = prev is not None and prev != p and f != "t" or i > 0
            s.note(trk, inst, at, dur * sing, p, v, ring=ring, slur=joined and prev != p, shape=long if secs > .9 else None)
            s.ink[-1]["theme"] = f
            prev = p
        if mark:
            s.theme.append(dict(track=trk, bar=bar + k * span / s.meter, bars=span / s.meter, form=f, key=key, minor=minor, stretch=stretch))
