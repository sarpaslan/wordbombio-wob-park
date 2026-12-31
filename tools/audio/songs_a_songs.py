from songs_a_kit import Song, tone, glue, hall
from songs_a_theory import changes, voicings, at as chord_at, near
from songs_a_tune import tune
from lib import n


def pad(s, tracks, bar, text, lo, hi, vel, shape="bloom", center=None, join=True, arc=0):
    plan = changes(text, s.meter)
    vs = voicings(plan, lo, hi, len(tracks), center)
    total = plan[-1][0] + plan[-1][1]
    for i, (trk, inst) in enumerate(tracks):
        j = 0
        while j < len(plan):
            k = j
            while join and k + 1 < len(plan) and vs[k + 1][i] == vs[j][i] and (plan[k + 1][0] + plan[k + 1][1] - plan[j][0]) * s.beat < 5.5:
                k += 1
            a, d = plan[j][0], plan[k][0] + plan[k][1] - plan[j][0]
            s.note(trk, inst, bar * s.meter + a, d, vs[j][i], vel + arc * a / total, slur=j > 0, shape=shape)
            j = k + 1


def step_to(c, goal, root):
    tones = {c["root"], c["fifth"], *c["must"], *c["more"]}
    near_by = [goal + d for d in (-1, -2, 1, 2, -3, 3, -5, 5) if (goal + d) % 12 in tones]
    under = [p for p in near_by if (p < goal) == (root <= goal)]
    return (under or near_by or [root])[0]


def bassline(s, trk, inst, bar, text, moves, vel, around, ring=.1, low=28):
    plan = changes(text, s.meter)
    bars = round((plan[-1][0] + plan[-1][1]) / s.meter)
    for b in range(bars):
        pat = moves[b % len(moves)]
        for i, (beat, dur, what, dv) in enumerate(pat):
            here = b * s.meter + beat
            c = chord_at(plan, here)[2]
            nxt = chord_at(plan, min((b + 1) * s.meter, bars * s.meter - .01))[2] if b + 1 < bars else plan[0][2]
            root = near(c["bass"], around)
            if root < low:
                root += 12
            goal = near(nxt["bass"], around)
            p = {"r": root, "o": root + 12, "5": near(c["fifth"], root + 6), "4": near(c["fifth"], root - 5), "3": near(c["must"][0], root + 4),
                 "a": step_to(c, goal, root), "s": goal - 2 if goal >= root else goal + 2, "n": goal}[what]
            if p < low:
                p += 12
            s.note(trk, inst, bar * s.meter + here, dur, p, vel + dv, ring=ring)


def arp(s, trk, inst, bar, text, lo, hi, count, pats, vel, center=None, ring=.6, arc=0, hold=2.5):
    plan = changes(text, s.meter)
    vs = voicings(plan, lo, hi, count, center)
    bars = round((plan[-1][0] + plan[-1][1]) / s.meter)
    for b in range(bars):
        for beat, k, dv in pats[b % len(pats)]:
            here = b * s.meter + beat
            i = max(j for j, x in enumerate(plan) if x[0] <= here + 1e-6)
            stop = plan[i][0] + plan[i][1]
            s.note(trk, inst, bar * s.meter + here, max(.4, min(hold, stop - here)), vs[i][k % count] + 12 * (k // count), vel + dv + arc * b / bars, ring=ring)


def spread(text, k):
    return " | ".join(" | ".join([x.strip()] * k) for x in text.split("|"))


def meadow():
    s = Song("music_meadow", 96, 4, 40, swing=.06, grid=.25, seed=11, desc="Sunny Meadow")
    s.bus("room", [hall(1.7, 16, 5400, 220, .9)])
    s.track("clarinet", -2, .14, [tone(130, 0, 250, -1, 1400, 1, -1, 5000, 11000)], {"room": -8}, late=.004, role="melody")
    s.track("oboe", -4, -.12, [tone(210, 0, 300, -2.5, 1400, 1, -2, 4500, 10000)], {"room": -7}, late=.004, role="melody")
    s.track("flute", -5, -.2, [tone(230, 0, 300, -2, 2800, 1, -2, 6000, 11000)], {"room": -7}, late=.004, role="melody")
    s.track("violins", -1.8, -.3, [tone(190, 0, 300, -2, 2800, 1, -1, 6500, 13000)], {"room": -8}, late=-.004, loose=.008, role="melody")
    s.track("horn", -6, .22, [tone(80, 0, 200, -1.5, 500, 1, -1, 3500, 8000)], {"room": -7}, late=-.006, loose=.008, role="counter")
    s.track("lead guitar", -1, .06, [tone(110, 0, 200, 1.5, 2200, .8, 1.5, 6000, 13000)], {"room": -10}, mono=True, late=.006, role="melody")
    s.track("pick guitar", -6, -.4, [tone(75, -2, 180, -1.5, 420, 1, 2, 5000, 12000)], {"room": -13}, mono=True, loose=.007)
    s.track("harp", -5, .42, [tone(90, -1, 200, 0, 900, 1, 0, 5000, 12000)], {"room": -9}, loose=.006)
    s.track("pizz", -6, .3, [tone(120, 0, 200, 0, 900, 1, 0, 5000, 11000)], {"room": -8}, loose=.007)
    s.track("strings", -10, -.18, [tone(140, 0, 300, -1, 2500, 1, -2, 6500, 11000)], {"room": -7}, loose=.012)
    s.track("cellos", -8, .34, [tone(70, -1, 200, -1, 400, 1, -2, 5000, 10000)], {"room": -8}, loose=.012, role="counter")
    s.track("bassoon", -9, .18, [tone(75, 0, 200, -1, 500, 1, -1, 4000, 9000)], {"room": -8}, role="counter")
    s.track("bass", -4, 0, [tone(38, 1, 110, -2, 320, 1, 0, 3000, 5000)], {"room": -22}, mono=True, late=.006, role="bass")
    s.track("cajon", -3, .05, [tone(45, 0, 120, -2, 400, 1, 0, 5000, 12000)], {"room": -14}, mono=True, late=.003)
    s.track("brushes", -4, .12, [tone(180, 0, 300, 0, 1000, 1, 1, 7000, 14000)], {"room": -12}, mono=True, late=.006)
    s.track("shaker", -10, -.45, [tone(700, 0, 300, 0, 3000, 1, 0, 8000, 13000)], {"room": -14}, mono=True, loose=.005)
    s.track("small metal", -10, .4, [tone(600, 0, 600, 0, 3000, 1, 0, 8000, 15000)], {"room": -9}, loose=.004)

    G = {
        "D": ("D3", "A2", "F#3 A3 D4"), "Dadd9": ("D3", "A2", "F#3 A3 E4"), "D/F#": ("F#2", "D3", "A3 D4 E4"), "Gmaj7": ("G2", "D3", "B3 D4 F#4"), "Gmaj9": ("G2", "D3", "A3 B3 F#4"), "G6": ("G2", "D3", "B3 D4 E4"), "G69": ("D3", "G2", "B3 E4 A4"),
        "Bm7": ("B2", "F#3", "A3 D4 F#4"), "Bm9": ("B2", "F#3", "A3 C#4 D4"), "Em9": ("E2", "B2", "G3 D4 F#4"), "Em7": ("E2", "B2", "G3 B3 D4"), "A13": ("A2", "E3", "G3 C#4 F#4"), "A7": ("A2", "E3", "G3 C#4 E4"), "A7sus": ("A2", "E3", "G3 D4 E4"),
        "D/C#": ("C#3", "A2", "F#3 A3 D4"), "D/A": ("A2", "D3", "F#3 A3 D4"), "A13/E": ("E2", "A2", "G3 C#4 F#4"), "C69x": ("C3", "E3", "A3 D4 E4"), "Aadd9": ("A2", "E3", "B3 C#4 E4"), "Aadd9/E": ("E2", "A2", "B3 C#4 E4"), "Asus": ("A2", "E3", "A3 D4 E4"), "E7sus": ("E2", "B2", "A3 B3 D4"), "Cmaj7": ("C3", "G2", "G3 B3 E4"), "Bm7/A": ("A2", "F#3", "B3 D4 F#4"),
    }
    full = [
        [(0, "b", 6), (.5, 0, -4), (1, "l", -3), (1.5, 1, 0), (2, "b", 1), (2.5, 2, 3), (3, "l", -4), (3.5, 1, -5)],
        [(0, "b", 6), (0, 2, 0), (.75, 1, -4), (1, "l", -3), (1.5, 0, -2), (2, "b", 1), (2.25, 2, 1), (2.75, 1, -5), (3, "l", -4), (3.5, 0, -4)],
        [(0, "b", 6), (.5, 1, -3), (1, "l", -3), (1.5, 2, 2), (2, "b", 1), (2.5, 0, -3), (3.25, 1, -4)],
    ]
    thin = [[(0, "b", 5), (.5, 0, -3), (1, 1, -2), (1.5, 2, 3), (2.5, 1, -4), (3, 0, -5)], [(0, "b", 5), (.75, 1, -3), (1.5, 2, 2), (2, "l", -3), (2.75, 1, -4)]]

    def picking(bar, text, pats, vel, arc=0):
        plan = changes(text, 4)
        bars = round((plan[-1][0] + plan[-1][1]) / 4)
        for b in range(bars):
            for beat, what, dv in pats[(b * 2 + b // 4) % len(pats)]:
                here = b * 4 + beat
                a, d, c = chord_at(plan, here)
                lo, alt, tops = G[c["name"]]
                p = lo if what == "b" else alt if what == "l" else tops.split()[what]
                s.note("pick guitar", "nylon", bar * 4 + here, min(a + d - here, 2.5), p, vel + dv + arc * b / bars, ring=.22)

    IN = "Dadd9 | G69 | Dadd9 | A7sus"
    T1 = "D | D/F# | G69 | G69 | Bm7 | G69 | Aadd9 | Aadd9 . Asus ."
    T2 = "D | Bm7 | G69 | E7sus | D/F# | G69 | Aadd9/E | Aadd9 . Asus ."
    MID = "Bm7 | Bm7/A | G69 | G69 | Em7 | C69x | A7sus | A7"
    T3 = "D | Bm7 | G69 | C69x | Bm7 | G69 | Aadd9/E | Aadd9 . Asus ."
    OUT = "Dadd9 | G69 | Dadd9 | A7sus"

    picking(0, IN, thin, 66)
    picking(4, T1, thin + full[2:], 62)
    picking(12, T2, full, 62)
    picking(20, "Bm7 | Bm7/A | G69 | G69 | Em7 | C69x", thin, 60)
    picking(28, T3, full, 64)
    picking(36, OUT, thin, 64, -10)

    tune(s, "clarinet", "clar", 0, "b", "D4", 78)
    tune(s, "oboe", "oboe", 1, "t", "D5", 60)
    tune(s, "lead guitar", "nylon", 2, "b", "D4", 80, ring=.4)
    tune(s, "flute", "flute", 3, "t", "D5", 62)

    tune(s, "clarinet", "clar", 4, "abab", "D4", 78)
    tune(s, "oboe", "oboe", 8, "abc", "D4", 78)
    tune(s, "clarinet", "clar", 11, "d", "D4", 78)
    s.line("oboe", "oboe", 11, "r/.75 A5/2 F#5/.75 r/.5", 58, long="arch")
    s.line("cellos", "vc", 8, "D3/2 A3/2 | B3/3 A3/1 | G3/2 E3/2 | B3/3 r/1", 62, shape="arch")
    s.line("bassoon", "bsn", 6, "B2/2 D3/2 | E3/3 r/1", 58, shape="arch")
    s.line("lead guitar", "nylon", 7, "r/3 D5'/.5 E5/.5", 60, ring=.5)
    s.line("lead guitar", "nylon", 9, "r/2.5 B4'/.5 D5/.5 F#5/.5", 60, ring=.5)

    tune(s, "violins", "vln", 12, "ababab", "D5", 76)
    tune(s, "violins", "vln", 18, "cd", "D5", 80)
    tune(s, "clarinet", "clar", 16, "abcd", "D4", 62, mark=False)
    s.line("horn", "horn", 12, "F#3/3 A3/1 | B3/3 A3/1 | B3/2 D4/2 | E4/3 D4/1 | A3/4 | B3/2 D4/2 | C#4/3 B3/1 | A3/3 r/1", 64, shape="arch")
    s.line("flute", "flute", 12, "r/4 | r/2.5 A5'/.5 B5'/.5 C#6/.5 | D6/3 r/1 | r/2.5 F#5'/.5 A5'/.5 D6/.5 | B5/2 A5/2 | r/2.5 A5'/.5 B5'/.5 D6/.5 | C#6/2 B5/2 | A5/2.5 r/1.5", 60, long="arch")
    s.line("cellos", "vc", 12, "D3/4 | B2/4 | G2/4 | E2/4 | F#2/4 | G2/4 | E2/4 | A2/3 r/1", 62, shape="bloom")

    tune(s, "oboe", "oboe", 20, "a", "B4", 74, stretch=2, minor=True)
    tune(s, "flute", "flute", 22, "a", "G4", 78, stretch=2)
    tune(s, "clarinet", "clar", 24, "b", "E4", 76, stretch=2, minor=True)
    s.line("cellos", "vc", 20, "D4/4 | B3/2 F#3/2 | B3/3 A3/1 | D3/2 E3/2 | B3/3 G3/1 | E3/2 G3/2 | D3/2 E3/2 | C#3/2 E3/2", 62, shape="arch")
    s.line("bassoon", "bsn", 22, "r/4 | r/2 B3/1 A3/1 | G3/3 D3/1 | E3/4", 56, shape="arch")
    tune(s, "clarinet", "clar", 26, "t", "D4", 64)
    s.line("oboe", "oboe", 26, "r/3 A4/.25 G4/.25 E4/.5 | r/4", 66)
    s.line("flute", "flute", 27, "B4/.25 A4/.25 F#4/.5 r/3", 68)
    s.line("violins", "vln", 27, "r/1 D5/.25 C#5/.25 A4/.5 E5/.25 D5/.25 B4/.5 G5/.5 A5/.5", 72)
    s.line("horn", "horn", 26, "D4/4 | C#4/2 E4/2", 60, shape="swell")

    tune(s, "violins", "vln", 28, "abab", "D5", 86)
    tune(s, "flute", "flute", 28, "abab", "D5", 70, mark=False)
    tune(s, "horn", "horn", 28, "ab", "D3", 82, stretch=2)
    tune(s, "lead guitar", "nylon", 32, "ab", "D4", 82, ring=.35)
    s.line("clarinet", "clar", 32, "r/2.25 A4/.75 B4/1 | D5/2 C#5/1 A4/1", 60, long="arch")
    tune(s, "violins", "vln", 34, "cd", "D5", 80)
    tune(s, "oboe", "oboe", 34, "cd", "D4", 72, mark=False)
    s.line("horn", "horn", 34, "G3/2 B3/2 | C#4/2 A3/1 r/1", 62, shape="arch")
    s.line("cellos", "vc", 28, "D3/2 A3/2 | B3/2 A3/2 | B3/2 G3/2 | E3/2 A3/2 | B2/4 | G2/4 | E3/3 G3/1 | A3/3 r/1", 68, shape="bloom")

    tune(s, "oboe", "oboe", 36, "t", "D5", 62)
    tune(s, "flute", "flute", 37, "t", "D5", 58)
    tune(s, "clarinet", "clar", 38, "t", "D4", 60)
    tune(s, "lead guitar", "nylon", 39, "t", "D4", 60, ring=.6)

    pad(s, [("strings", "vla"), ("strings", "vln")], 4, T1, 57, 69, 46, center=62, arc=8)
    pad(s, [("strings", "vla"), ("strings", "vla")], 12, T2, 54, 66, 52, center=60)
    pad(s, [("strings", "vla"), ("strings", "vln")], 20, MID, 57, 71, 52, center=64, arc=8)
    pad(s, [("strings", "vla"), ("strings", "vla")], 28, T3, 54, 66, 58, center=60, arc=-6)
    pad(s, [("strings", "vla"), ("strings", "vln")], 36, OUT, 57, 69, 48, center=62, arc=-6)
    s.line("cellos", "vc", 36, "D3/4 | D3/4 | D3/4 | E3/3 r/1", 48, shape="bloom")

    sweep = [[(0, 0, 4), (.5, 1, -3), (1, 2, -2), (1.5, 3, 2), (2.5, 2, -4)], [(.5, 1, -2), (1, 2, -2), (1.5, 3, 2), (2, 4, 3), (3, 3, -5)]]
    arp(s, "harp", "harp", 12, T2, 57, 74, 4, sweep, 58, center=66)
    arp(s, "harp", "harp", 28, "D | Bm7 | G69 | C69x", 57, 74, 4, sweep, 62, center=66)
    arp(s, "harp", "harp", 36, OUT, 57, 74, 4, [sweep[0]], 54, center=66, arc=-6)
    s.strum("harp", "harp", 27 * 4 + 2.7, .8, "A3 C#4 E4 G4 A4 C#5 E5 G5 A5", 60, spread=.05, ring=.3)
    plan = changes(T1, 4)
    for (a, d, _), v in zip(plan, voicings(plan, 55, 69, 2, center=62)):
        for b, dv in ((1, 0), (2.5, -6), (3, 2)):
            s.strum("pizz", "vlapizz", 16 + a + b, .4, v, 56 + dv, spread=.006, ring=.35)

    soft = [[(0, 2.5, "r", 0), (3, 1, "5", -8)], [(0, 2, "r", 0), (2.5, 1.5, "r", -8)]]
    walk = [[(0, 1.5, "r", 0), (1.5, .5, "5", -12), (2, 1.5, "5", -4)], [(0, 1.5, "r", 0), (2, 1, "o", -5), (3, .5, "5", -8), (3.5, .5, "a", -8)],
            [(0, 1.5, "r", 0), (1.5, .5, "r", -14), (2, 2, "5", -4)], [(0, 1.5, "r", 0), (2, 1.25, "5", -4), (3.5, .5, "a", -8)]]
    bassline(s, "bass", "bass", 4, T1, soft, 72, 38)
    bassline(s, "bass", "bass", 12, T2, [[(0, 2, "r", 0), (2, 1.5, "r", -6), (3.5, .5, "a", -10)], [(0, 2, "r", 0), (2, 2, "r", -6)]], 78, 38)
    bassline(s, "bass", "bass", 20, MID, [[(0, 3.5, "r", 0)]], 68, 38)
    bassline(s, "bass", "bass", 28, T3, walk, 80, 38)
    s.note("bass", "bass", 144, 3.5, "D2", 66, ring=.4)
    s.note("bass", "bass", 152, 3.5, "D2", 58, ring=.4)

    for bar in range(12, 36):
        if 20 <= bar < 28 or bar in (32, 33):
            continue
        q, lv = bar * 4, 4 if bar >= 28 else 0
        last = bar in (19, 31, 35)
        s.hit("cajon", "ckick", q, 62 + lv)
        s.hit("cajon", "ckick", q + 2.5, 52 + lv)
        if bar % 2:
            s.hit("cajon", "ckick", q + 1.75, 38 + lv)
        s.hit("brushes", "brush", q + 1, 58 + lv)
        if last:
            for x, v in ((2.5, 40), (2.75, 34), (3, 56), (3.5, 46), (3.75, 52)):
                s.hit("brushes", "brush", q + x, v + lv)
        else:
            s.hit("brushes", "brush", q + 3, 62 + lv)
        for k in range(8):
            s.hit("shaker", "shdown" if k % 2 == 0 else "shup", q + k * .5, (60 if k % 4 == 2 else 48 if k % 2 == 0 else 38) + lv)
        if bar % 4 == 0:
            s.hit("small metal", "tri", q, 60)
        if bar >= 28 and bar % 2:
            s.hit("small metal", "tamb", q + 3, 52)
    s.hit("small metal", "swell", 112, 66, secs=2.4, peak=True)
    s.hit("small metal", "tri", 0, 50)
    s.hit("small metal", "tri", 80, 52)
    s.master = [tone(32, 0, 150, 0, 900, 1, 2.5, 5000, 18000), glue(-20, 1.5)]
    return s


def pier():
    s = Song("music_pier", 138, 3, 80, seed=23, desc="Puddle Pier")
    s.bus("quay", [hall(2.1, 24, 6000, 240, 1.05)])
    s.track("flute", -2, .08, [tone(230, 0, 300, -2, 2800, 1, -2, 6500, 11500)], {"quay": -7}, late=.006, role="melody")
    s.track("alto flute", -4, -.2, [tone(170, 0, 300, -2, 2400, 1, -3, 5000, 9000)], {"quay": -6}, late=.01, role="counter")
    s.track("violins", -.8, -.3, [tone(190, 0, 300, -2, 2800, 1, -1, 6500, 13000)], {"quay": -7}, late=-.006, loose=.009, role="melody")
    s.track("pad violins", -10, -.22, [tone(190, 0, 300, -2, 2800, 1, -2, 6500, 12000)], {"quay": -6}, late=-.006, loose=.011)
    s.track("violas", -8, .2, [tone(130, 0, 300, -1, 2500, 1, -2, 6500, 11000)], {"quay": -7}, late=-.006, loose=.011)
    s.track("cello tune", -2, .24, [tone(70, -1, 180, -1, 350, 1, 0, 4000, 11000)], {"quay": -8}, late=-.004, loose=.009, role="melody")
    s.track("cellos", -9, .32, [tone(65, -1, 180, -1, 350, 1, -2, 5000, 10000)], {"quay": -8}, loose=.011, role="counter")
    s.track("electric guitar", -3, .1, [tone(95, 2, 220, -3, 900, .8, -6, 2600, 4200), tone(60, 0, 200, 1.5, 1500, 1, 0, 6000, 6000)], {"quay": -8}, mono=True, late=.01, role="melody")
    s.track("vibes", -4, .38, [tone(160, -1, 250, -1.5, 900, 1, -2, 5000, 9000)], {"quay": -8}, late=.004, loose=.007, role="counter")
    s.track("nylon", -6, -.36, [tone(110, -1, 220, -1, 500, 1, 1.5, 5000, 12000)], {"quay": -13}, mono=True, loose=.006)
    s.track("harp", -6, .45, [tone(90, -1, 200, 0, 900, 1, 0, 5000, 12000)], {"quay": -8}, loose=.006)
    s.track("cello pizz", -5, .28, [tone(70, 0, 200, -1, 400, 1, 0, 5000, 9000)], {"quay": -9}, loose=.006)
    s.track("bass", -4, 0, [tone(36, 1, 100, -2, 300, 1, 0, 3000, 4500)], {"quay": -24}, mono=True, late=.004, role="bass")
    s.track("kick", -3, 0, [tone(38, 0, 100, -2, 350, 1, -3, 4000, 7000)], {"quay": -22}, mono=True, loose=.004)
    s.track("brushes", -5, .15, [tone(180, 0, 300, 0, 1000, 1, 0, 7000, 13000)], {"quay": -11}, mono=True, loose=.006)
    s.track("shaker", -11, -.42, [tone(700, 0, 300, 0, 3000, 1, 0, 8000, 13000)], {"quay": -13}, mono=True, loose=.005)
    s.track("cymbals", -13, .3, [tone(300, 0, 300, 0, 3000, 1, -2, 8000, 14000)], {"quay": -8}, loose=.004)

    IN = "F69 | F69 | F69 | F69 | Bb69 | Bb69 | C9sus | C9sus"
    T1 = "F69 | F69 | F69/A | F69/A | Bb69 | Bb69 | Eb69x | Eb69x | Dm7 | Dm7 | Bb69 | Bb69 | Cadd9 | Cadd9 | Cadd9 | Csus"
    T2 = spread("Dm7 | Eb69x | Bb69 | F69/A | G7sus | Dm7 | Cadd9", 2) + " | Cadd9 | Csus"
    MID = "Db69 | Db69 | Db69 | Db69/Ab | Gb69 | Gb69 | Eb9sus | Eb9sus | Ab69 | Ab69 | Fm7 | Fm7 | Cadd9 | Cadd9 | Cadd9 | Csus"
    T3 = "F69 | F69 | F69/A | F69/A | Bb69 | Bb69 | Eb69x | Eb69x | Dm7 | Dm7 | G7sus | G7sus | Cadd9 | Cadd9 | Cadd9 | Csus"
    OUT = "F69 | F69 | Bb69/F | Bb69/F | F69 | F69 | C9sus | C9sus"

    tune(s, "alto flute", "aflute", 0, "b", "F4", 80)
    tune(s, "vibes", "vibes", 2, "t", "F5", 60, ring=.9)
    tune(s, "electric guitar", "egtr", 4, "b", "F4", 74, ring=.2)
    tune(s, "flute", "flute", 6, "t", "F5", 62)

    tune(s, "flute", "flute", 8, "ababab", "F4", 76)
    tune(s, "flute", "flute", 20, "cd", "F4", 78)
    s.line("alto flute", "aflute", 16, "F4/3 | A4/2 F4/1 | D4/3 | G4/3 | E4/3 | G4/2 E4/1 | D4/3 | Bb3/2 r/1", 58, shape="arch")
    s.line("vibes", "vibes", 8, "r/3 | r/3 | r/3 | r/3 | r/3 | r/2 D5'/.5 F5/.5 | r/3 | r/1 G4'/.5 C5/.5 F5/1 | r/3 | r/3 | r/3 | r/3 | r/3 | r/3 | r/3 | r/2 D5/1", 58, ring=.9)

    tune(s, "cello tune", "vc", 24, "ababab", "F3", 80)
    tune(s, "cello tune", "vc", 36, "cd", "F3", 84)
    tune(s, "violas", "vla", 32, "abcd", "F4", 62, mark=False)
    s.line("flute", "flute", 24, """r/1 F5/1 A5/1 | C6/2 A5/1 | G5/3 | r/1 C6/.5 Bb5/.5 G5/1 | F5/2 D5/1 | r/1 F5/1 A5/1 | C6/3 | A5/1 G5/1 F5/1
        | C6/3 | A5/1 G5/1 D5/1 | F5/2 D5/1 | r/1 A5/1 C6/1 | Bb5/2 A5/1 | G5/1 E5/1 D5/1 | E5/3 | r/3""", 66, long="arch")

    tune(s, "electric guitar", "egtr", 40, "abab", "Db4", 82, ring=.18)
    s.line("alto flute", "aflute", 40, "r/3 | r/1 Eb5/1 Db5/1 | Ab4/3 | Bb4/3 | Ab4/3 | Bb4/2 Ab4/1 | Bb4/3 | F4/2 r/1", 60, shape="arch")
    tune(s, "violins", "vln", 48, "ab", "Ab4", 74)
    s.line("electric guitar", "egtr", 48, "r/3 | r/1 F4'/.5 Bb4/.5 Eb5/1 | r/3 | r/1.5 C4'/.5 Eb4/.5 Ab4/.5", 58, ring=.3)
    tune(s, "flute", "flute", 52, "cd", "F4", 80)
    tune(s, "violins", "vln", 52, "cd", "F4", 66, mark=False)
    s.line("cellos", "vc", 48, "C4/3 | Bb3/3 | Ab3/3 | Eb3/2 F3/1 | E3/3 | G3/3 | Bb3/3 | D4/3", 64, shape="arch")

    tune(s, "violins", "vln", 56, "abab", "F4", 82)
    tune(s, "violins", "vln", 64, "abcd", "F5", 84)
    tune(s, "flute", "flute", 56, "abab", "F5", 70, mark=False)
    tune(s, "cello tune", "vc", 64, "abcd", "F3", 72, mark=False)
    s.line("cellos", "vc", 56, "C4/3 | D4/3 | C4/2 D4/1 | C4/3 | D4/3 | C4/2 G3/1 | G3/3 | C4/2 G3/1", 66, shape="arch")
    s.line("flute", "flute", 64, "A5/3 | r/1 C6/1 D6/1 | F6/2 D6/1 | C6/3 | Bb5/3 | r/1 G5/1 C6/1 | Bb5/2 G5/1 | G5/2 r/1", 64, long="arch")
    s.line("vibes", "vibes", 56, "r/3 | r/2 G4'/.5 C5/.5 | r/3 | r/3 | r/3 | r/2 F4'/.5 A4/.5 | r/3 | r/1 C5/1 G4/1 | r/3 | r/3 | r/3 | r/3 | r/3 | r/3 | r/3 | r/3", 60, ring=.9)

    tune(s, "flute", "flute", 72, "t", "F5", 64)
    tune(s, "electric guitar", "egtr", 74, "t", "F4", 66, ring=.3)
    tune(s, "alto flute", "aflute", 76, "t", "F4", 62)
    tune(s, "vibes", "vibes", 78, "t", "F5", 52, ring=1.1)

    def waltz(bar, text, vel, pats, arc=0):
        plan = changes(text, 3)
        vs = voicings(plan, 55, 70, 4, center=62)
        for b in range(len(plan)):
            c, v = plan[b][2], vs[b]
            for beat, what, dv in pats[b % len(pats)]:
                vv = vel + dv + arc * b / len(plan)
                at = (bar + b) * 3 + beat
                if what == "x":
                    s.strum("nylon", "nylon", at, min(1.2, 3 - beat), v[1:], vv, spread=.011, ring=.14, tilt=1.5)
                elif what == "b":
                    s.note("nylon", "nylon", at, 2.8, near(c["bass"], 48), vv + 2, ring=.2)
                else:
                    s.note("nylon", "nylon", at, min(1.5, 3 - beat), v[what], vv, ring=.2)
    lilt = [[(0, "b", 4), (1, "x", 0), (2, "x", -5)], [(0, "b", 2), (1, "x", 0), (2, 1, -5), (2.5, 3, -2)], [(0, "b", 4), (1, "x", 0), (2, "x", -4)], [(0, "b", 2), (.5, 1, -6), (1, 2, -3), (1.5, 3, 0), (2, 2, -5)]]
    ripple = [[(0, "b", 4), (.5, 0, -5), (1, 1, -2), (1.5, 2, 0), (2, 3, 2), (2.5, 2, -6)], [(0, 1, 0), (1, 3, 2), (1.5, 2, -4), (2, 0, -5)]]
    waltz(0, IN, 58, ripple)
    waltz(8, T1, 60, lilt)
    waltz(24, T2, 58, [[(0, "b", 2), (1, "x", 0)], [(1, "x", -2), (2, "x", -6)]])
    waltz(40, MID, 58, lilt)
    waltz(56, T3, 64, lilt)
    waltz(72, OUT, 60, ripple, -8)

    wave = [[(0, 0, 3), (.5, 1, -2), (1, 2, 0), (1.5, 3, 2), (2, 4, 3), (2.5, 5, 0)], [(.5, 4, -4), (1.5, 2, -6)]]
    arp(s, "harp", "harp", 24, T2, 53, 72, 4, wave, 58, center=62)
    arp(s, "harp", "harp", 48, "Ab69 | Ab69 | Fm7 | Fm7 | Cadd9 | Cadd9 | Cadd9 | Csus", 53, 72, 4, wave, 58, center=62, arc=8)
    arp(s, "harp", "harp", 64, "Dm7 | Dm7 | G7sus | G7sus | Cadd9 | Cadd9 | Cadd9 | Csus", 53, 72, 4, wave, 62, center=62)
    plan = changes(T1, 3)
    for b, v in enumerate(voicings(plan, 48, 62, 2, center=55)):
        if b >= 8:
            s.strum("cello pizz", "vcpizz", (8 + b) * 3 + 1, .5, v, 52, spread=.005, ring=.35)
            s.strum("cello pizz", "vcpizz", (8 + b) * 3 + 2, .5, v, 46, spread=.005, ring=.35)

    pad(s, [("violas", "vla"), ("pad violins", "vln")], 0, IN, 57, 72, 44, center=64)
    pad(s, [("violas", "vla"), ("pad violins", "vln")], 16, "Dm7 | Dm7 | Bb69 | Bb69 | Cadd9 | Cadd9 | Cadd9 | Csus", 55, 70, 50, center=62)
    pad(s, [("pad violins", "vln"), ("pad violins", "vln")], 24, T2, 64, 77, 48, center=69)
    pad(s, [("violas", "vla"), ("cellos", "vc")], 40, "Db69 | Db69 | Db69 | Db69/Ab | Gb69 | Gb69 | Eb9sus | Eb9sus", 51, 66, 54, center=58)
    pad(s, [("violas", "vla"), ("violas", "vla")], 48, "Ab69 | Ab69 | Fm7 | Fm7 | Cadd9 | Cadd9 | Cadd9 | Csus", 55, 68, 56, center=61, arc=10)
    pad(s, [("violas", "vla"), ("violas", "vla")], 56, T3, 53, 67, 60, center=60)
    pad(s, [("cellos", "vc"), ("violas", "vla"), ("pad violins", "vln")], 72, OUT, 50, 70, 50, center=60, arc=-8)

    sway = [[(0, 2.6, "r", 0)], [(0, 1.8, "5", -4), (2, .9, "a", -9)]]
    lean = [[(0, 2.6, "r", 0)], [(0, 2, "r", -4), (2, .9, "5", -9)]]
    bassline(s, "bass", "bass", 4, "Bb69 | Bb69 | C9sus | C9sus", [[(0, 2.8, "r", 0)], [(0, 2.8, "r", -8)]], 64, 36)
    bassline(s, "bass", "bass", 8, T1, lean, 72, 36)
    bassline(s, "bass", "bass", 24, T2, sway, 74, 36)
    bassline(s, "bass", "bass", 40, MID, lean, 70, 36)
    bassline(s, "bass", "bass", 56, T3, sway, 80, 36)
    bassline(s, "bass", "bass", 72, OUT, [[(0, 2.8, "r", 0)], []], 64, 36)

    for bar in range(12, 74):
        q = bar * 3
        sec = 0 if bar < 24 else 1 if bar < 40 else 0 if bar < 56 else 2
        lv = (-6, 0, 4)[sec]
        if bar >= 72:
            lv = -10
        s.hit("kick", "kick", q, 52 + lv)
        end = bar in (23, 39, 55, 63, 71)
        s.hit("brushes", "brush", q + 1, 54 + lv)
        s.hit("brushes", "brush", q + 2, 48 + lv)
        if end:
            s.hit("brushes", "brush", q + 1.5, 40 + lv)
            s.hit("brushes", "brush", q + 2.5, 52 + lv)
        if sec and bar < 72:
            for k in range(6):
                s.hit("shaker", "shdown" if k % 2 == 0 else "shup", q + k * .5, (54 if k == 2 else 46 if k % 2 == 0 else 34) + lv)
    for bar, v, secs in ((8, 44, 3), (24, 60, 3), (40, 50, 3), (56, 74, 3.6), (72, 46, 3), (80, 40, 3)):
        s.hit("cymbals", "swell", bar * 3, v, secs=secs, peak=True)
    for bar in (24, 32, 56, 64):
        s.hit("cymbals", "tri", bar * 3, 58)
    s.hit("cymbals", "mcrash", 56 * 3, 56, secs=3.4)
    s.master = [tone(32, 0, 150, 0, 900, 1, 4, 5500, 18000), glue(-20, 1.5)]
    return s


def peaks():
    s = Song("music_peaks", 132, 4, 56, seed=37, desc="Windy Peaks")
    s.bus("valley", [hall(2.8, 30, 5600, 240, 1.3)])
    s.track("horns", -1, -.1, [tone(75, 0, 200, -1.5, 500, 1, 1, 3500, 10000)], {"valley": -5}, late=-.01, loose=.007, role="melody")
    s.track("trumpet", -4, .2, [tone(170, 0, 300, -1, 1200, 1, -1, 5000, 11000)], {"valley": -6}, loose=.006, role="melody")
    s.track("trombones", -8, .28, [tone(60, 0, 200, -1.5, 400, 1, -1, 3500, 8000)], {"valley": -7}, late=-.008, loose=.008, role="counter")
    s.track("violins", -2, -.24, [tone(190, 0, 300, -2, 2800, 1, 0, 7000, 14000)], {"valley": -7}, late=-.004, loose=.008, role="melody")
    s.track("high strings", -12, -.16, [tone(250, 0, 300, -2, 2800, 1, 0, 7000, 14000)], {"valley": -5}, late=-.01, loose=.012)
    s.track("violas", -9, .16, [tone(130, 0, 300, -1.5, 2500, 1, -1, 7000, 13000)], {"valley": -7}, late=-.01, loose=.01)
    s.track("bows", -6, .26, [tone(110, 0, 300, 0, 900, 1, 0, 6000, 13000)], {"valley": -9}, loose=.006)
    s.track("cellos", -7, .36, [tone(60, -1, 180, -1.5, 350, 1, -1, 5000, 11000)], {"valley": -9}, late=-.01, loose=.01, role="counter")
    s.track("basses", -9, .1, [tone(34, 0, 100, -2, 300, 1, 0, 3000, 6000)], {"valley": -14}, late=-.01, loose=.008, role="bass")
    s.track("bass pizz", -6, 0, [tone(34, 1, 100, -2, 300, 1, 0, 3000, 4500)], {"valley": -20}, mono=True, role="bass")
    s.track("flutes", -3, .1, [tone(230, 0, 300, -2, 2800, 1, -1, 6500, 12000)], {"valley": -5}, loose=.006, role="melody")
    s.track("oboe", -5, -.1, [tone(210, 0, 300, -2.5, 1400, 1, -2, 4500, 10000)], {"valley": -5}, loose=.006, role="melody")
    s.track("harp", -6, -.42, [tone(80, -1, 200, 0, 900, 1, 0, 5000, 13000)], {"valley": -8}, loose=.006)
    s.track("timpani", -3, .06, [tone(40, 0, 100, -2, 300, 1, 0, 3000, 8000)], {"valley": -8}, loose=.004, role="bass")
    s.track("bass drum", -7, 0, [tone(30, 0, 80, -2, 300, 1, 0, 3000, 6000)], {"valley": -10}, loose=.004)
    s.track("snare", -9, -.06, [tone(150, 0, 300, 0, 1000, 1, 0, 7000, 13000)], {"valley": -8}, loose=.005)
    s.track("tambourine", -9, -.3, [tone(600, 0, 600, 0, 3000, 1, 0, 8000, 15000)], {"valley": -9}, mono=True, loose=.005)
    s.track("cymbals", -12, .22, [tone(300, 0, 300, 0, 3000, 1, -1, 8000, 15000)], {"valley": -8}, loose=.004)

    IN = "Bbadd9 | Bbadd9 | Bbadd9 | Bbadd9 | Eb69 | Eb69 | F9sus | F9sus"
    A1 = spread("Bbadd9 | Ab69x | Eb69 | C9sus | Gm7 | Eb69 | Fadd9", 2) + " | Fadd9 | Fsus"
    A2 = "Bbadd9 | Bb/D | Eb69 | Ab69x | Gm7 | Bb/F | Fadd9 | Fadd9 . Fsus ."
    MID = "Gb69 | Gb69 | Ebm7 | Ebm7 | Eb69 | Eb69 | Cm7 | Cm7 | F9sus | F9sus | F9sus | F9"
    A3 = "Bbadd9 | Gm7 | Eb69 | Ab69x | Gm7 | Eb69 | Fadd9 | Fadd9 . Fsus ."
    OUT = "Bbadd9 | Eb69/Bb | Bbadd9 | F9sus"

    tune(s, "horns", "horn", 0, "ab", "Bb3", 74)
    tune(s, "flutes", "flute", 2, "t", "Bb4", 62)
    tune(s, "oboe", "oboe", 3, "t", "Bb4", 54)
    tune(s, "horns", "horn", 4, "ab", "Bb3", 78)
    s.line("flutes", "flute", 5, "r/3 F5/.25 G5/.25 Bb5/.5 | C6/2 Bb5/1 G5/1 | F5/3 r/1", 62, long="arch")

    tune(s, "horns", "horn", 8, "abababcd", "Bb3", 82, stretch=2)
    tune(s, "violins", "vln", 16, "abcd", "Bb4", 72, stretch=2, mark=False)
    s.line("flutes", "flute", 8, """r/4 | r/4 | r/4 | r/2 C6/.5 D6/.5 Eb6/.5 D6/.5 | Bb5/4 | r/4 | r/4 | r/2 G5/.5 Bb5/.5 C6/.5 D6/.5
        | D6/3 r/1 | r/2 A5/.5 Bb5/.5 D6/1 | D6/3 Bb5/1 | G5/3 r/1 | r/4 | r/2 D5/.5 F5/.5 G5/.5 A5/.5 | C6/3 A5/1 | G5/1 F5/1 r/2""", 62, long="arch")
    s.line("cellos", "vc", 8, "F3/4 | Bb3/2 F3/2 | C3/4 | Bb2/2 F3/2 | G3/4 | C3/2 Bb2/2 | G3/4 | F3/2 C3/2 | Bb3/4 | G3/2 F3/2 | G3/4 | C3/2 F3/2 | A3/4 | G3/2 F3/2 | C3/4 | G3/3 r/1", 62, shape="bloom")

    tune(s, "trumpet", "tpt", 24, "abab", "Bb3", 76)
    tune(s, "violins", "vln", 24, "ababab", "Bb4", 78, mark=False)
    tune(s, "violins", "vln", 30, "cd", "Bb4", 82)
    tune(s, "flutes", "flute", 28, "abcd", "Bb4", 72)
    s.line("horns", "horn", 24, "D4/3 C4/1 | Bb3/2 F3/2 | G3/3 Bb3/1 | C4/4 | Bb3/2 D4/2 | F4/3 D4/1 | Eb4/2 D4/2 | C4/2 A3/1 r/1", 70, shape="arch")
    s.line("cellos", "vc", 24, "Bb2/4 | D3/4 | Eb3/3 F3/1 | Ab3/2 Eb3/2 | G3/3 F3/1 | F3/4 | Eb3/2 A3/2 | F3/3 r/1", 64, shape="bloom")

    tune(s, "flutes", "flute", 32, "a", "Gb4", 80)
    tune(s, "oboe", "oboe", 33, "t", "Gb4", 64)
    tune(s, "oboe", "oboe", 34, "b", "Gb4", 80)
    tune(s, "flutes", "flute", 35, "t", "Gb5", 64)
    tune(s, "violins", "vln", 36, "a", "Eb5", 70, stretch=2)
    tune(s, "horns", "horn", 38, "b", "Eb3", 72, stretch=2)
    s.line("oboe", "oboe", 37, "r/2 C5/1 Bb4/1 | G4/3 r/1", 56, long="arch")
    s.line("cellos", "vc", 32, "Db4/3 Bb3/1 | Ab3/4 | Gb3/3 Eb3/1 | Db4/2 Bb3/2 | Bb3/4 | G3/2 C4/2 | C4/3 Bb3/1 | G3/2 Eb3/2 | C3/4 | Eb3/4 | G3/4 | A3/2 C4/2", 62, shape="bloom")
    tune(s, "oboe", "oboe", 40, "t", "Bb4", 60)
    s.line("flutes", "flute", 40, "r/3 F5/.25 Eb5/.25 C5/.5 | r/2 G5/.25 F5/.25 D5/.5 r/1 | r/2 G5/.25 F5/.25 Eb5/.5 A5/.25 G5/.25 F5/.5 | Bb5/.25 A5/.25 G5/.5 C6/.25 Bb5/.25 A5/.5 C6/1 r/1", 68)
    s.line("violins", "vln", 41, "r/3 Bb4/.25 A4/.25 F4/.5 | C5/.25 Bb4/.25 G4/.5 r/1 C5/.25 Bb4/.25 G4/.5 r/1 | Eb5/.25 D5/.25 C5/.5 r/1 F5/1 A5/1", 74)
    s.line("horns", "horn", 40, "Bb3/4 | C4/4 | Bb3/2 C4/2 | A3/2 C4/1.5 r/.5", 68, shape="swell")

    tune(s, "horns", "horn", 44, "abac", "Bb3", 88, stretch=2)
    tune(s, "trombones", "tbn", 44, "abac", "Bb2", 74, stretch=2, mark=False)
    tune(s, "violins", "vln", 44, "abababcd", "Bb4", 99)
    tune(s, "flutes", "flute", 44, "abababcd", "Bb5", 72, mark=False)
    s.line("trumpet", "tpt", 44, "F4/4 | G4/2 F4/2 | G4/3 F4/1 | F4/4 | F4/2 D4/2 | G4/4 | A4/2 G4/2 | F4/2 G4/1 r/1", 57, shape="arch")
    s.line("cellos", "vc", 44, "Bb2/2 F3/2 | G3/2 Bb3/2 | G3/2 Bb3/2 | C3/2 F3/2 | G3/2 Bb3/2 | G3/3 C4/1 | F3/2 A3/2 | C4/2 G3/1 r/1", 74, shape="bloom")

    tune(s, "horns", "horn", 52, "b", "Bb3", 70)
    tune(s, "flutes", "flute", 53, "t", "Bb4", 58)
    tune(s, "oboe", "oboe", 54, "t", "Bb4", 54)
    s.line("cellos", "vc", 52, "Bb2/4 | Bb2/4 | F3/4 | C3/3 r/1", 54, shape="bloom")

    pad(s, [("high strings", "vln"), ("high strings", "vln")], 0, IN, 72, 84, 50, center=77)
    pad(s, [("violas", "vla")], 0, IN, 57, 67, 48, center=62)
    pad(s, [("high strings", "vln")], 8, "Bbadd9 | Bbadd9 | Ab69x | Ab69x | Eb69 | Eb69 | C9sus | C9sus", 74, 84, 50, center=79)
    pad(s, [("violas", "vla"), ("violas", "vla")], 8, A1, 53, 67, 54, center=60)
    pad(s, [("violas", "vla"), ("violas", "vla")], 24, A2, 53, 67, 58, center=60)
    pad(s, [("violas", "vla"), ("high strings", "vln")], 32, MID, 58, 76, 52, center=67, arc=14)
    pad(s, [("violas", "vla"), ("violas", "vla")], 44, A3, 55, 70, 68, center=63)
    pad(s, [("violas", "vla"), ("high strings", "vln")], 52, OUT, 60, 79, 52, center=69, arc=-6)

    ACC = ((0, 0), (1.5, -4), (3, -2), (4.5, -4), (6, -2), (7, -6))
    WEAK = ((1, -16), (2.5, -15), (4, -16), (5.5, -15))

    def bows(bar, text, vel, weak=True, arc=0):
        plan = changes(text, 4)
        vs = voicings(plan, 48, 65, 2, center=56)
        bars = len(vs)
        for two in range(0, bars, 2):
            for beat, dv in ACC + (WEAK if weak else ()):
                b = two + int(beat // 4)
                if b >= bars:
                    continue
                v = vs[b]
                top = (beat, dv) in ACC
                inst = "vlaspic" if v[1] >= 55 else "vcspic"
                s.note("bows", inst, (bar + two) * 4 + beat, .45, v[1] if top else v[0], vel + dv + arc * b / bars, ring=.14)
                if top:
                    s.note("bows", "vcspic", (bar + two) * 4 + beat, .45, v[0], vel + dv - 6 + arc * b / bars, ring=.14)
    bows(4, "Eb69 | Eb69 | F9sus | F9sus", 54, False, 6)
    bows(8, A1, 60)
    bows(24, A2, 66)
    bows(40, "F9sus | F9sus | F9sus | F9", 56, True, 14)
    bows(44, A3, 74)

    flow = [[(0, 0, 4), (.5, 1, -3), (1, 2, -1), (2, 3, 2), (3, 2, -5)], [(.5, 1, -2), (1.5, 2, -1), (2, 4, 3), (3, 3, -4)]]
    arp(s, "harp", "harp", 0, IN, 53, 74, 4, flow, 58, center=62)
    arp(s, "harp", "harp", 8, A1, 53, 74, 4, [flow[0], [(1, 2, 0), (2, 3, 0)]], 58, center=62)
    arp(s, "harp", "harp", 32, "Gb69 | Gb69 | Ebm7 | Ebm7 | Eb69 | Eb69 | Cm7 | Cm7", 53, 74, 4, [[(0, 0, 4), (.5, 1, -3), (1, 2, -1), (1.5, 3, 1), (2, 4, 3), (2.5, 5, 1), (3, 4, -4)], flow[1]], 62, center=62)
    arp(s, "harp", "harp", 52, OUT, 53, 74, 4, flow, 58, center=62, arc=-4)
    s.strum("harp", "harp", 43 * 4 + 2.8, 1.5, "F3 A3 C4 Eb4 F4 A4 C5 Eb5 F5 A5 C6", 66, spread=.045, ring=.9)

    bassline(s, "bass pizz", "bass", 8, A1, [[(0, 3, "r", 0), (3, 1, "5", -9)], [(0, 2, "r", -3), (2, 2, "5", -7)]], 72, 34)
    bassline(s, "bass pizz", "bass", 24, A2, [[(0, 1.5, "r", 0), (1.5, 1.5, "5", -8), (3, 1, "r", -5)], [(0, 1.5, "r", 0), (2, 1.5, "o", -6), (3.5, .5, "a", -10)]], 78, 34)
    bassline(s, "bass pizz", "bass", 32, MID, [[(0, 4, "r", 0)]], 66, 34)
    bassline(s, "bass pizz", "bass", 44, A3, [[(0, 1.5, "r", 0), (1.5, 1.5, "5", -8), (3, 1, "r", -5)], [(0, 1.5, "r", 0), (2, 1.5, "o", -6), (3.5, .5, "a", -10)]], 86, 34)
    bassline(s, "basses", "cb", 0, IN, [[(0, 4, "r", 0)]], 52, 34)
    bassline(s, "basses", "cb", 40, "F9sus | F9sus | F9sus | F9", [[(0, 4, "r", 0)]], 62, 34)
    bassline(s, "basses", "cb", 44, A3, [[(0, 4, "r", 0)]], 74, 34)
    bassline(s, "basses", "cb", 52, OUT, [[(0, 4, "r", 0)]], 54, 34)

    for bar, p, v in ((8, "Bb2", 62), (12, "Eb3", 58), (16, "G2", 60), (20, "F2", 62), (22, "F2", 60), (24, "Bb2", 72), (26, "Eb3", 64), (28, "G2", 66), (30, "F2", 72),
                      (44, "Bb2", 92), (46, "Eb3", 84), (48, "G2", 84), (50, "F2", 90), (52, "Bb2", 60)):
        s.timp("timpani", bar * 4, p, v)
    for beat, v in ((3, 54), (3.5, 60)):
        s.timp("timpani", 23 * 4 + beat, "F2", v)
    s.timp("timpani", 41 * 4, "F2", 72, roll=12)
    for bar in range(24, 32):
        s.hit("bass drum", "bdrum", bar * 4, 54)
        for k, v in ((1, 44), (1.75, 26), (2.5, 34), (3, 50), (3.75, 30)):
            s.hit("snare", "osnare", bar * 4 + k, v)
    for i in range(16):
        s.hit("snare", "osnare", 42 * 4 + i * .5, 24 + i * 2.4 - (6 if i % 2 else 0))
    for bar in range(44, 52):
        s.hit("bass drum", "bdrum", bar * 4, 66)
        for k, v in ((0, 40), (1, 58), (1.75, 34), (2.5, 44), (3, 62), (3.5, 38), (3.75, 42)):
            s.hit("snare", "osnare", bar * 4 + k, v)
    for bar in list(range(26, 32, 2)) + list(range(45, 52, 2)):
        s.hit("cymbals", "tri", bar * 4, 60)
    for bar in range(44, 52):
        s.hit("tambourine", "tamb", bar * 4 + 1, 52)
        s.hit("tambourine", "tamb", bar * 4 + 3, 60)
    for bar in range(8, 24):
        for k, v in ((1.5, 40), (3, 48)) if bar % 2 == 0 else ((.5, 38), (2, 46), (3, 40)):
            s.hit("tambourine", "shdown", bar * 4 + k, v)
    for bar, v, secs in ((8, 56, 3), (24, 70, 3), (44, 72, 5), (56, 44, 3)):
        s.hit("cymbals", "swell", bar * 4, v, secs=secs, peak=True)
    for bar, v in ((8, 46), (24, 60), (32, 44), (44, 80), (48, 58), (52, 48)):
        s.hit("cymbals", "mcrash", bar * 4, v, secs=3.5)
    s.master = [tone(30, 0, 150, -1.5, 650, .8, 4, 5500, 18000), glue(-20, 1.5)]
    return s


SONGS = dict(music_meadow=meadow, music_pier=pier, music_peaks=peaks)
