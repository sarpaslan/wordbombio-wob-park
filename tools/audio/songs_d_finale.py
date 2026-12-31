import songs_d_score as sd
from songs_d_band import chord, midi

SEED = 31
LEVELS = {"Organ": -4, "Cymbals": -2, "Crowd": 6, "Slides": 5, "Body": 2, "Kazoo": 6, "Celesta": 1, "Log drums": 1, "Hand drums": 1}
ROOMS = {"Celesta": 2, "Kazoo": -3}
MIX = {}
HOOK = [(0, .75), (.75, .75), (1.5, .75), (2.25, .75), (3, .5), (3.5, .5)]
CLAVE = [(0, .75), (.75, .75), (1.5, 1), (2.5, .5), (3, .5), (3.5, .5)]
SIXES = [(k * 2 / 3, 2 / 3) for k in range(6)]
EIGHTHS = [(k / 2, .5) for k in range(6)]
BROAD = [(0, 1.5), (1.5, 1.5), (3, 1.5), (4.5, 1.5), (6, 1), (7, 1)]
GALLOP = [3, None, 0, 1, 2, None, 0, 1, 3, None, 0, 1, 2, None, 4, 2]
RACE = [3, 0, 1, 2, 0, 1, 3, 0, 1, 0, 2, 1, 3, 1, 2, 1]
T = 1 / 3


def tune(t, beat, rhythm, notes, kinds=()):
    kinds = dict(kinds)
    for i, ((at, length), n) in enumerate(zip(rhythm, notes)):
        if n:
            t.add(beat + at, length, n, kinds.get(i, ""))


def melody():
    t = sd.Lead()
    tune(t, 0, HOOK, [69, 81, 76, 73, 74, 73])
    tune(t, 4, HOOK, [69, 81, 76, 73, 74, 69])
    tune(t, 8, HOOK, [69, 81, 78, 73, 74, 73])
    tune(t, 12, HOOK, [71, 80, 76, 74, 76, 74])
    tune(t, 16, HOOK, [69, 81, 76, 73, 74, 73])
    tune(t, 20, HOOK, [69, 81, 78, 74, 76, 74])
    tune(t, 24, HOOK, [71, 83, 79, 76, 78, 76])
    t.row(28, .5, [62, 66, 69, 72, 74, 78, 81, 84], "step")
    tune(t, 32, HOOK, [67, 79, 74, 71, 72, 71], {0: "burst"})
    tune(t, 36, HOOK, [69, 78, 74, 71, 72, 69])
    tune(t, 40, HOOK, [67, 79, 74, 71, 72, 71])
    t.row(44, .5, [72, 76, 79, 76, 74, 76, 80, 83], "step")
    tune(t, 48, SIXES, [69, 81, 76, 73, 74, 73], {0: "burst"})
    tune(t, 52, SIXES, [71, 80, 76, 74, 71, 68])
    tune(t, 56, SIXES, [69, 81, 78, 74, 76, 74])
    tune(t, 60, SIXES, [74, 79, 83, 78, 82, 85])
    tune(t, 64, CLAVE, [71, 83, 78, 74, 76, 74], {0: "burst"})
    t.row(68.5, 1, [78, 74, 71, 74], "drum", .5)
    tune(t, 72, CLAVE, [71, 83, 79, 74, 76, 74])
    t.row(76, .5, [73, 76, 78, 82, 74, 77, 79, 83], "step")
    t.add(80, 1, 72, "burst")
    t.add(81, 2, 84, "glide")
    t.add(83, 2, 79)
    t.row(85, 1, [75, 77, 75, 72, 74])
    t.add(90, 1.5, 71)
    t.add(92, 1, 84, "burst")
    t.row(94, .5, [73, 76, 79, 81])
    tune(t, 96, BROAD, [74, 86, 81, 78, 79, 78], {0: "burst", 1: "glide"})
    tune(t, 104, HOOK, [74, 86, 81, 78, 79, 78])
    t.row(108, .5, [79, 83, 86, 83, 75, 78, 81, 83])
    tune(t, 112, EIGHTHS, [64, 76, 71, 68, 69, 68], {0: "burst"})
    t.add(115, .5, 71, "tile")
    tune(t, 116, EIGHTHS, [66, 75, 71, 68, 69, 66])
    t.add(119, .5, 71, "tile")
    tune(t, 120, HOOK, [64, 76, 71, 68, 69, 68])
    t.row(124, .5, [67, 72, 76, 79, 77, 80, 83, 85], "step")
    tune(t, 128, HOOK, [66, 78, 73, 69, 71, 69], {0: "burst"})
    tune(t, 132, HOOK, [66, 78, 74, 69, 71, 69])
    tune(t, 136, HOOK, [66, 78, 74, 71, 73, 71])
    t.row(140, 1, [74, 78, 81, 84], length=.75)
    t.add(144, 1, 67, "burst")
    t.add(145, 3, 79, "ride")
    t.add(148, 1.5, 74)
    t.add(149.5, 1.5, 71)
    t.row(151, .5, [72, 71])
    t.add(152, 1, 67)
    t.add(153, 3, 79, "ride")
    t.add(156, 1.5, 76)
    t.add(157.5, 1.5, 72)
    t.row(159, .5, [74, 72])
    t.add(160, 1, 70)
    t.add(161, 3, 82, "ride")
    t.row(164, .5, [77, 81, 84, 81], "step")
    t.add(166, 2, 86, "ride")
    tune(t, 168, HOOK, [74, 62, 67, 71, 69, 71], {i: "flip" for i in range(6)})
    tune(t, 172, HOOK, [79, 67, 72, 76, 74, 76], {i: "flip" for i in range(6)})
    tune(t, 176, HOOK, [76, 64, 69, 72, 71, 72], {i: "flip" for i in range(6)})
    tune(t, 180, HOOK, [78, 66, 71, 75, 73, 75], {i: "flip" for i in range(6)})
    tune(t, 184, HOOK, [83, 71, 76, 80, 78, 80], {i: "flip" for i in range(6)})
    t.add(188, 2, 76, "ride")
    tune(t, 192, BROAD, [69, 81, 76, 73, 74, 73], {0: "burst", 1: "glide", 3: "glide"})
    tune(t, 200, BROAD, [69, 81, 78, 74, 76, 74], {1: "glide", 3: "glide"})
    tune(t, 208, BROAD, [71, 80, 76, 73, 74, 73], {1: "glide", 3: "glide"})
    t.add(216, 2, 78, "pipe")
    t.add(218, 2, 80, "pipe")
    t.row(220, 1, [78, 82, 85], "burst", .75)
    tune(t, 224, HOOK, [71, 83, 78, 75, 76, 75])
    tune(t, 228, HOOK, [71, 83, 78, 75, 76, 71])
    tune(t, 232, HOOK, [71, 83, 80, 76, 78, 76])
    tune(t, 236, HOOK, [73, 82, 78, 75, 76, 73])
    t.add(240, 3.5, 83, "ride")
    t.add(244, 3.5, 85, "ride")
    t.add(248, 2, 87, "burst")
    t.row(252, 1, [76, 75], length=.75)
    t.add(256, 3, 83, "burst")
    return t


def score():
    hits = [(b, "crash") for b in (32, 40, 48, 56, 64, 72, 80, 92, 96, 104, 112, 120, 128, 136, 144, 160, 168, 192, 200, 208, 224, 232, 240, 244, 248, 256)]
    hits += [(b, "slam") for b in (128, 130, 132, 134, 136, 138, 188, 216, 218, 220, 221, 222)]
    hits += [(b, "timp") for b in (68, 69, 70, 71, 140, 141, 142, 143)]
    parts = [(0, "stars"), (16, "wake"), (32, "farm"), (48, "sea"), (64, "jungle"), (80, "night"), (96, "snow"), (112, "circus"), (128, "works"), (144, "sky"), (168, "flip"), (188, "breath"), (192, "glory"), (224, "curtain"), (240, "end")]
    tempo = [(0, 108), (16, 116), (20, 124), (24, 132), (28, 140), (32, 150), (240, 138), (244, 122), (248, 150)]
    return sd.sheet("finale", "Grand Finale", tempo, 65, 2.8, melody(), hits, parts, [(140, 144)])


def play(s):
    s.harmony(0, "A | F#m7 | Dmaj7 | E7")
    s.harmony(4, "A/C# | D | Em7 | D7")
    s.harmony(8, "G | D7 | G | C E7")
    s.harmony(12, "A | E7 | D | G F#7")
    s.harmony(16, "Bm | Bm | G | F#7 G7")
    s.harmony(20, "Cm Cm Cm Cm/Eb | Cm/Eb Cm/Eb Fm Fm | Fm G7 G7 G7 | Cm A7")
    s.harmony(24, "D | D D G D | D/F# | G B7")
    s.harmony(28, "E | B7 | E | C C#7")
    s.harmony(32, "F#m | D | Bm Bm/A C#7 C#7 | D7")
    s.harmony(36, "G | Em7 | C | Am7 | Eb | F D7")
    s.harmony(42, "G | C | Am | B7 | E7 | E7")
    s.harmony(48, "A | A/C# A/C# D A | F#m F#m D D | D D E7 E7 | E | C#m C#m D A/E | D E | F#7")
    s.harmony(56, "B | G#m | E | F# F# F# F#7")
    s.harmony(60, "G | A | B | B | B")
    s.trim = {"farm": -.5, "sea": -1, "jungle": -.5, "snow": -1.7, "circus": -.5, "works": -1.2, "flip": 1.4, "end": .2}
    s.leadtrim = dict(s.trim, snow=-1, works=-.8, flip=-.6, end=1.3)
    s.tuned = [(0, dict(logdrum="B2", logdrumhi="F#3", quinto="B3", tumba="B2", djembe="B1"))]
    stars(s)
    wake(s)
    farm(s)
    sea(s)
    jungle(s)
    night(s)
    snow(s)
    circus(s)
    works(s)
    sky(s)
    flip(s)
    glory(s)
    curtain(s)
    end(s)
    for beat in (43, 71.3, 227, 231, 235):
        hole(s, beat, int(beat) + 1)


def until(s, beat=None):
    s.cut = s.time(beat) if beat is not None else None


def hole(s, a, b, keep=("Crowd", "Body", "Slides", "Toys")):
    start, end = s.time(a), s.time(b)
    for player, items in s.items.items():
        if player in keep:
            continue
        left = []
        for i in items:
            if i["lead"] or i["pos"] >= end - .02 or i["pos"] + i["len"] <= start:
                left.append(i)
            elif i["pos"] < start - .02:
                left.append(dict(i, len=start + .06 - i["pos"], fout=min(.07, start + .06 - i["pos"])))
        s.items[player] = left


def gong(s, beat, vel, bass=None, crash=True, tam=0):
    s.hit("boom", beat, vel)
    s.hit("taiko", beat, vel, crew=3)
    if crash:
        s.hit("crash", beat, vel)
    if tam:
        s.hit("tamtam", beat, tam)
    if bass:
        s.timpani(beat, bass, vel)


def lift(s, beat, scale, low, high, vel=(70, 104), players=(("Violins I", 0), ("Violins II", 0), ("Flute", 0)), swell=84):
    s.runup(list(players), beat, scale, low, high, vel=vel[0], to=vel[1])
    if swell:
        s.hit("swell", beat, swell, 2, at_peak=True)


def stars(s):
    s.part = "stars"
    s.lead((0, 2), [("Celesta", 0, 0), ("Harp", 0, -4)], vel=90)
    s.lead((2, 4), [("Celesta", 0, 0), ("Harp", 0, -3), ("Hand chimes", 0, -10)], vel=92)
    s.arpeggio("Harp", 0, s.ch(0, 4), 50, 78, 1, [0, 1, 2, 3], 66)
    s.pad(["Violas", "Violins II", "Violins I"], 2, s.ch(2, 4), 57, 76, art="~", curve=[(0, 40), (8, 66)])
    s.pad(["Celli", "Celli"], 1, "F#m | D | E7", 45, 60, curve=[(0, 42), (12, 66)])
    s.choir(2, s.ch(2, 4), vowel="u", low=48, high=74, curve=[(0, 42), (8, 66)])
    for beat, note in ((2.5, 93), (6.5, 97), (10.5, 90), (14.5, 95)):
        s.note("Glockenspiel", beat, 1, note, 50, role="fill")
    s.hit("windchimes", 7, 34, length=5, fout=2)


def wake(s):
    s.part = "wake"
    s.lead((4, 6), [("Flute", 0, 0), ("Celesta", 0, 10), ("Harp", 0, 4), ("Violins I", 0, -6)], vel=84, shape=(0, 6))
    s.lead((6, 7), [("Violins I", 0, 2), ("Flute", 0, 0), ("Trumpets", 0, -2), ("Glockenspiel", 0, -6), ("Horns", -1, 0)], vel=90, shape=(0, 6))
    s.lead((7, 8), [("Violins I", 0, 0), ("Xylophone", 0, 0), ("Trumpets", 0, -4, "."), ("Clarinet", 0, 0)], vel=92, shape=(0, 12))
    plan = s.ch(4, 8)
    s.pad(["Celli", "Violas", "Violins II"], 4, plan, 48, 72, curve=[(0, 58), (16, 92)])
    s.choir(4, plan, vowel="", low=48, high=74, curve=[(0, 50), (12, 74), (16, 98)])
    s.line("Horns", 4, "mp r/1.5 E4/1.5 A4/1 | r/1.5 F#4/1.5 A4/1 | < G4/1.5 B4/1.5 G4/1 | F#4/1 A4/1 C5/2 f")
    s.bass([("Basses", 28, 0), ("Tuba", 34, -10)], 4, s.ch(4, 7), [(0, 2), (2, 2)], 70, "")
    s.bass([("Basses", 28, 2), ("Tuba", 34, -2)], 7, "D7", [(0, .5), (1, .5), (2, .5), (3, .5), (3.5, .5)], 88, ".")
    s.drive("Violas", 6, s.ch(6, 8), 57, GALLOP, 62, shape=(0, 18))
    s.drive("Celli", 6, s.ch(6, 8), 45, GALLOP, 60, shape=(0, 18))
    s.beatbox("snare", (4, 6), "3...2.223...2.22", vel=.62, shape=(.7, 1.1))
    s.beatbox("snare", (6, 8), "4..3422242234433", vel=.82, shape=(.8, 1.25))
    s.timpani(24, "E3", 70)
    s.timpani(26, "E3", 74)
    s.thunder(28, 4, "D3", 44, 98)
    s.comp(["Trombones", "Trombones", "Horns"], 7, "D7", 48, 65, [(0, 0), (1, 4), (2, 8), (3, 12)], 80, ".", .5)
    s.fill(31, "s sh hl lf", .95)
    s.hit("surge", 32, 96, 4, at_peak=True)
    s.gliss("Harp", 30, 2, "D E F# G A B C", 50, 91, 74)
    s.hit("tri", 16, 60)
    s.hit("tri", 20, 60)


def farm(s):
    s.part = "farm"
    gong(s, 32, 100, "G2")
    s.lead((8, 10), [("Solo violin", 0, 4), ("Solo violin", 1, -8), ("Banjo", 0, 0), ("Harmonica", 0, -10)], vel=92)
    s.lead((10, 11), [("Trumpets", 0, 4), ("Violins I", 1, 0), ("Horns", 0, -2), ("Banjo", 0, 0)], vel=102)
    s.lead((11, 12), [("Violins I", 0, 2, "."), ("Trumpets", 0, 2, "."), ("Xylophone", 0, 2), ("Clarinet", 0, 0, ".")], vel=100, shape=(0, 6))
    small = s.ch(8, 10)
    s.arpeggio("Banjo", 8, small, 55, 76, .25, [0, 2, 3, 1, 2, 3, 0, 3, 1, 2, 3, 0, 2, 3, 1, 3], 70)
    s.bass([("Upright bass", 28, 2), ("Tuba", 34, -6)], 8, small, [(0, .5), (2, .5)], 86, ".", walk=(1,))
    s.comp(["Steel guitar", "Steel guitar", "Mandolin"], 8, small, 55, 74, [1, 3], 76, ".", .4)
    s.beatbox("stomp", (8, 10), "8.......7.......", vel=1)
    s.beatbox("clap", (8, 10), "....7.......7...", vel=.95, crew=4)
    s.beatbox("washboard", (8, 10), "5.4353435.435343", vel=.85)
    s.line("Bassoon", 8, "r/2 D3./.5 G3./.5 B3./1 | r/2 F#3./.5 A3./.5 C4./1", 80, slur=False)
    s.hit("boing", 35, 70)
    grab = s.ch(10, 12)
    s.pad(["Celli", "Violas", "Violins II"], 10, grab, 48, 72, 90, 8)
    s.drive("Violas", 10, grab, 57, GALLOP, 78)
    s.comp(["Trombones", "Trombones", "Horns", "Horns"], 10, grab, 47, 67, [1, 1.5, 3, 3.5], 90, ".", .4)
    s.bass([("Basses", 28, 2), ("Tuba", 34, 2)], 10, grab, [(0, .7), (1, .5), (2, .7), (3, .5)], 98, ".", walk=(1, 3))
    s.kit((10, 11.75), kick="8.......8.......", snare="....8.......8.33", hat="6.4.6.4.6.4.6.4.")
    s.beatbox("clapcrowd", (10, 12), "....7.......7...")
    s.shout("hey", 43, 104)
    gong(s, 40, 100, "G2")
    s.timpani(44, "C3", 96)
    s.timpani(46, "E3", 100)
    s.fill(47, "sk sh hl lf")
    s.choir(11, "C E7", 92, low=48, high=77, swell=12)
    lift(s, 48, "E F# G# A B C# D", 74, 92)


def sea(s):
    s.part = "sea"
    gong(s, 48, 98, "A2")
    s.lead((12, 14), [("Tin whistle", 0, 0), ("Accordion", 0, 2), ("Solo violin", 0, -4), ("Mandolin", 0, 8)], vel=94)
    s.lead((14, 15), [("Trumpets", 0, 4), ("Violins I", 0, 2), ("Horns", -1, 2), ("Accordion", 0, -2), ("Piccolo", 1, -10)], vel=102)
    s.lead((15, 16), [("Trumpets", 0, 4), ("Violins I", 0, 2), ("Horns", -1, 2), ("Xylophone", 0, 0)], vel=104, shape=(0, 6))
    small = s.ch(12, 14)
    for player, up in (("Accordion", 0), ("Mandolin", 0)):
        for bar, name, low, mid in ((12, "A", 57, (61, 64, 69)), (13, "E7", 52, (59, 62, 68))):
            for half in (0, 2):
                s.note(player, bar * 4 + half, .5, low + (7 if half and player == "Accordion" else 0) + (12 if player == "Mandolin" else 0), 74, ".")
                for k in (1, 2):
                    for p in mid:
                        s.note(player, bar * 4 + half + k * 2 / 3, .4, p, 62 if player == "Accordion" else 66, ".")
    s.bass([("Upright bass", 28, 2), ("Tuba", 34, -4)], 12, small, [(0, .6), (2, .6)], 90, ".", walk=(1,))
    s.beatbox("stomp", (12, 16), "8.....7.....", vel=1, step=T, crew=2)
    s.beatbox("clap", (12, 14), "....6.....6.", vel=.85, step=T, crew=3)
    s.beatbox("framebig", (12, 14), "7...5.6...5.", vel=.9, step=T)
    s.beatbox("tamb", (12, 16), "5.3.4.5.3.4.", vel=.7, step=T)
    s.hit("gull", 53, 60)
    s.hit("gull", 55, 52, rate=1.12)
    s.shout("ho", 54 + 2 * T, 84)
    s.line("Bass voices", 12, "A2/2 E3/2 | E3/2 G#2/2", 82, art="o")
    s.line("Tenors", 12, "C#4/2 E4/2 | D4/2 B3/2", 78, art="o")
    grab = s.ch(14, 16)
    s.choir(14, grab, 94, low=47, high=77, swell=10)
    s.pad(["Celli", "Violas", "Violins II"], 14, grab, 48, 72, 88, 10)
    s.line("Celli", 14, "D3/2/3 F#3/2/3 A3/2/3 D4/2/3 A3/2/3 F#3/2/3 | G3/2/3 D3/2/3 B2/2/3 F#3/2/3 C#3/2/3 A#2/2/3", 96, slur=False)
    s.line("Trombones", 14, "D3>/2 A3>/2 | G3>/2 F#3>/2", 98)
    s.bass([("Basses", 28, 2), ("Tuba", 34, 2)], 14, grab, [(0, .6), (4 / 3, .5), (2, .6), (10 / 3, .5)], 98, ".")
    s.beatbox("kick", (14, 16), "8...6.8...6.", vel=.95, step=T)
    s.beatbox("kitsnare", (14, 16), "2.2.8.2.2.8.", vel=.9, step=T)
    s.beatbox("taiko", (14, 16), "8.....7.....", vel=.95, step=T, crew=3)
    gong(s, 56, 104, "D3")
    s.timpani(58, "A2", 92)
    s.timpani(60, "G2", 98)
    s.timpani(62, "F#2", 104)
    s.rip("horns", 62, "F#4", 94, before=.8, after=.6)
    lift(s, 64, "F# G A# B C# D E", 74, 90)


def jungle(s):
    s.part = "jungle"
    gong(s, 64, 106, "B2")
    s.lead((16, 17), [("Horns", -1, 6), ("Flute", 0, 2), ("Trumpets", 0, 0), ("Marimba", 0, 0)], vel=98)
    s.lead((17, 18), [("Marimba", 0, 6), ("Balafon", 0, 4), ("Xylophone", 0, 2)], vel=102)
    s.lead((18, 19), [("Trumpets", 0, 4), ("Horns", -1, 4), ("Violins I", 0, 2), ("Piccolo", 1, -10)], vel=102)
    s.lead((19, 20), [("Trumpets", 0, 2, "."), ("Violins I", 0, 2, "."), ("Xylophone", 0, 2), ("Marimba", 0, 0)], vel=102, shape=(0, 8))
    s.beatbox("logdrum", (16, 20), "7..5..6...5...4. 7..5..6.7.7.....", vel=1.05)
    s.beatbox("logdrumhi", (16, 20), "..4..4..5.4.5.43 ..4..4......5.54", vel=1.05)
    s.beatbox("taiko", (16, 19), "8..5..7.....6.5. 8..5..7.8.8.....", vel=.95, crew=3)
    s.beatbox("djembe", (16, 20), "6.33.35.6.33.353 6.33.35.6.6.3333", vel=1)
    s.beatbox("quinto", (16, 20), "....5..5....5.5. ....5..5....6.66", vel=.95)
    s.beatbox("bigshaker", (16, 20), "6343534353435343", vel=.95)
    s.beatbox("clapcrowd", (16, 20), "....7.......7...", vel=.85)
    s.beatbox("agogohi", (16, 20), "6..5....6.5..... 6..5....6.......", vel=.8)
    for bar, name, root in ((16, "Bm", 35), (18, "G", 31)):
        up = 3 if name == "Bm" else 4
        for player, octave in (("Basses", 0), ("Tuba", 0), ("Celli", 12)):
            for at, step in ((0, 0), (.75, 0), (1.5, up), (2.5, 7), (3, 5), (3.5, up)):
                s.note(player, bar * 4 + at, .5, root + octave + step, 98, ".", role="bass")
    for player, octave in (("Basses", 0), ("Tuba", 0), ("Celli", 12), ("Trombones", 12)):
        for at, step in ((0, 0), (.75, 0), (1.5, -2), (2, 0), (2.5, 0)):
            s.note(player, 68 + at, .5, 35 + octave + step, 98, ".", role="bass")
    s.drive("Violas", 16, "Bm | Bm | G | F#7 G7", 57, GALLOP, 72)
    for beat in (68, 68.75, 70, 70.5):
        s.shout_choir(beat, "Bm", 100)
    for i, beat in enumerate((68, 69, 70, 71)):
        s.timpani(beat, ("B2", "F#2")[i % 2], 100)
    s.shout("hey", 71, 104)
    s.choir(18, "G | F#7 G7", 92, low=47, high=77, swell=14)
    s.comp(["Trombones", "Trombones", "Horns", "Horns"], 18, "G | F#7 G7", 47, 67, [0, .75, 1.5, 2.5], 94, ".", .4)
    s.bass([("Basses", 28, 2), ("Tuba", 34, 2)], 19, "F#7 G7", [(0, .5), (.75, .5), (1.5, .4), (2, .5), (2.75, .5), (3.5, .4)], 98, ".")
    gong(s, 72, 102, "G2")
    s.timpani(76, "F#2", 98)
    s.timpani(78, "G2", 104)
    s.rip("horns", 64.75, "B4", 98, before=.7, after=.6)
    s.beatbox("taikostick", (19, 20), "7.66.66.7.667777", vel=1, crew=2)
    

def night(s):
    s.part = "night"
    s.lead((20, 23), [("English horn", -1, 6), ("Celesta", 0, 6), ("Solo violin", 0, -8)], vel=78)
    s.lead((23, 24), [("Organ", 0, 0), ("Violins I", 0, 4, "~"), ("Clarinet", 0, 0)], vel=94, shape=(0, 8))
    s.note("Tubular bells", 80, 6, 60, 92)
    s.hit("crash", 80, 78, length=1.5)
    s.hit("whip", 80, 86)
    s.timpani(80, "C3", 88)
    s.hit("gong", 80, 44, length=6, fout=3)
    for beat, low, tones in ((80, 36, (63, 67)), (83, 39, (63, 67)), (86, 41, (60, 65)), (89, 43, (59, 65))):
        s.note("Basses", beat, .8, low, 74, "*", role="bass")
        s.note("Bass clarinet", beat, .9, low + 12, 60, ".", role="bass")
        for k in (1, 2):
            for p, player in zip(tones, ("Violas", "Violins II")):
                s.note(player, beat + k, .4, p, 58, "*")
            s.note("Harp", beat + k, .5, tones[1] + 12, 48)
    s.line("Bassoon", 20, "r/3 G3/1 | C4/1 Bb3/1 Ab3/1 C4/1 | F3/1 G3/1 B3/1 D4/1", 62)
    s.pad(["Violins II", "Violins I"], 20, "Cm Cm Cm Cm/Eb | Cm/Eb Cm/Eb Fm Fm | Fm G7 G7 G7", 74, 89, art="~", curve=[(0, 28), (6, 46), (12, 60)])
    s.choir(21, "Cm/Eb Cm/Eb Fm Fm | Fm G7 G7 G7", vowel="u", low=46, high=72, curve=[(0, 34), (4, 54), (8, 62)], chairs=("Altos", "Tenors", "Bass voices"))
    s.beatbox("wood", (20, 23), "4..3........", vel=.6, step=.25)
    s.hit("vibraslap", 85, 50)
    s.hit("windchimes", 86, 42, length=5, fout=2)
    s.hit("sizzle", 80, 36, length=6, fout=3)
    s.thunder(89, 3, "G2", 30, 86)
    s.hit("surge", 92, 86, 2, at_peak=True)
    gong(s, 92, 112, "C3", tam=84)
    s.stab(["Tuba", "Trombones", "Trombones", "Trombones", "Horns", "Horns"], 92, "Cm", 36, 67, 1.2, 106, "^")
    s.stab(["Organ"] * 5, 92, "Cm", 36, 75, 1.3, 104, "")
    s.shout_choir(92, "Cm", 110, dur=1)
    s.stab(["Organ"] * 5, 94, "A7", 33, 73, 1.6, 96, "")
    s.pad(["Trombones", "Trombones", "Horns", "Horns"], 23, "Cm A7", 45, 67, curve=[(0, 60), (2, 78), (4, 100)])
    s.drive("Celli", 23, "Cm A7", 45, RACE, 70, shape=(0, 16))
    s.bass([("Basses", 28, 2), ("Tuba", 34, 0)], 23, "Cm A7", [(2, .7), (3, .5), (3.5, .4)], 92, ".")
    s.beatbox("snare", (23.5, 24), "44445566", vel=.9)
    lift(s, 96, "A B C# D E F# G", 74, 92, swell=88)


def snow(s):
    s.part = "snow"
    gong(s, 96, 100, "D3")
    s.lead((24, 26), [("Horns", -1, 8), ("Violins I", 0, 2), ("Trumpets", -1, -2), ("Glockenspiel", 0, -6)], vel=98)
    s.lead((26, 27), [("Trumpets", 0, 2), ("Violins I", 0, 4), ("Horns", -1, 6), ("Flute", 0, 0)], vel=102)
    s.lead((27, 28), [("Trumpets", 0, 0), ("Violins I", 0, 4), ("Flute", 0, 2), ("Horns", -1, 4)], vel=104, shape=(0, 4))
    s.beatbox("sleighshake", (24, 28), "7...5...6...5...", vel=.86)
    s.beatbox("sleigh", (24, 28), "6.4.5.4.6.4.5.4.", vel=.86)
    s.beatbox("tri", (24, 28), "6.......4...5...", vel=.8)
    s.pad(["Violins II", "Violins II", "Violins I", "Violins I"], 24, s.ch(24, 27), 73, 90, art="~", curve=[(0, 58), (12, 80)])
    s.arpeggio("Glockenspiel", 24, s.ch(24, 26), 79, 98, .25, [3, 2, 1, 0, 2, 1, 3, 0], 40)
    s.arpeggio("Celesta", 24, s.ch(24, 28), 74, 96, .25, [0, 1, 2, 3, 2, 1, 3, 2], 66)
    s.arpeggio("Harp", 24, s.ch(24, 28), 50, 86, .5, [0, 1, 2, 3, 4, 3, 2, 1], 72)
    s.choir(24, s.ch(24, 26), 80, low=48, high=76, swell=14)
    s.choir(26, s.ch(26, 28), 96, low=48, high=78, swell=10)
    s.bass([("Basses", 28, 2), ("Tuba", 34, 0)], 24, "D", [(0, 1.8), (2, 1.8)], 92, "", walk=(1,))
    s.bass([("Basses", 28, 2), ("Tuba", 34, 0)], 25, "D D G D", [(0, 1.8), (2, .9), (3, .9)], 92, "")
    s.bass([("Basses", 28, 2), ("Tuba", 34, 0)], 26, "D/F# | G B7", [(0, 1.8), (2, 1.8)], 94, "")
    s.line("Celli", 24, "D3/1 A3/1 F#4/1.5 E4/.5 | D4/2 B3/1 A3/1 | A3/1 F#3/1 D4/1 F#3/1 | G3/1 D4/1 D#4/1 B3/1", 90)
    s.kit((24, 28), kick="8.......8.....6.", side="....7.......7...", ride="6...6...6...6...", vel=.9)
    s.pad(["Trombones", "Trombones", "Horns"], 26, s.ch(26, 28), 48, 66, 88, 10)
    gong(s, 104, 104, "F#2")
    s.timpani(108, "G2", 96)
    s.timpani(110, "B2", 102)
    s.hit("windchimes", 96, 62, length=6, fout=3)
    s.fill(111, "s sh hl lf")
    lift(s, 112, "B C# D# E F# G# A", 75, 92)


def circus(s):
    s.part = "circus"
    gong(s, 112, 102, "E3")
    s.lead((28, 30), [("Xylophone", 1, 4), ("Clarinet", 1, 0, "."), ("Piccolo", 2, -10, "."), ("Xylophone", 0, 0)], vel=100)
    s.lead((30, 31), [("Trumpets", 0, 4), ("Violins I", 1, 2), ("Xylophone", 1, 2), ("Piccolo", 1, -4)], vel=104)
    s.lead((31, 32), [("Trumpets", 0, 4, "."), ("Violins I", 0, 2, "."), ("Xylophone", 0, 4), ("Clarinet", 0, 0, ".")], vel=102, shape=(0, 8))
    plan = s.ch(28, 30)
    s.bass([("Tuba", 34, 2), ("Basses", 28, 0), ("Bassoon", 46, -4)], 28, plan, [(0, .4), (1, .4), (2, .4), (3, .4)], 96, ".", walk=(1, 3))
    s.comp(["Accordion", "Accordion", "Accordion"], 28, plan, 60, 75, [.5, 1.5, 2.5, 3.5], 74, ".", .25)
    s.comp(["Trombones", "Trombones", "Horns"], 28, plan, 50, 66, [.5, 1.5, 2.5, 3.5], 84, ".", .3)
    s.kit((28, 32), kick="8...8...8...8...", snare="..7...7...7...7.", hat="5.5.5.5.5.5.5.5.")
    s.beatbox("clap", (28, 32), "..5...5...5...5.", vel=.8, crew=2)
    s.hit("clownhorn", 115, 96)
    s.hit("clownhorn", 119, 96, rate=1.12)
    s.hit("squeaker", 119.5, 92)
    s.slide("slideup", 115.5, .5, 80)
    s.hit("ratchet", 113.5, 50, length=1)
    grab = s.ch(30, 32)
    s.pad(["Celli", "Violas", "Violins II"], 30, grab, 48, 71, 88, 10)
    s.choir(30, grab, 94, low=47, high=76, swell=12)
    s.bass([("Tuba", 34, 2), ("Basses", 28, 2)], 30, grab, [(0, .4), (1, .4), (2, .4), (3, .4)], 98, ".", walk=(1,))
    s.comp(["Trombones", "Trombones", "Horns", "Horns"], 30, grab, 48, 67, [.5, 1.5, 2.5, 3.5], 92, ".", .3)
    s.line("Piccolo", 30, "B6./.25 A6./.25 G#6./.25 F#6./.25 E6./.25 F#6./.25 G#6./.25 A6./.25 B6/1 r/1", 82, role="fill")
    gong(s, 120, 104, "E3")
    s.slide("slidedown", 123, 1, 78)
    s.timpani(124, "C3", 98)
    s.timpani(126, "C#3", 104)
    s.roll(126, 2, (54, 104))
    lift(s, 128, "C# D# F F# G# A B", 73, 89)


def hammer(s, beat, vel, name=None):
    s.hit("anvil", beat, vel)
    s.hit("anvildeep", beat, vel - 6)
    s.hit("taiko", beat, vel, crew=3)
    s.hit("boom", beat, vel - 4)
    if name:
        s.stab(["Tuba", "Trombones", "Trombones"], beat, name, 30, 57, .5, vel - 6, "^.")


def works(s):
    s.part = "works"
    gong(s, 128, 106, "F#2", tam=66)
    s.lead((32, 34), [("Trombones", -1, 4), ("Trumpets", 0, 2), ("Horns", 0, 0), ("Xylophone", 0, -4)], vel=102)
    s.lead((34, 35), [("Trumpets", 0, 4), ("Violins I", 0, 2), ("Trombones", -1, 2), ("Horns", 0, 0)], vel=104)
    s.lead((35, 36), [("Trumpets", 0, 4), ("Violins I", 0, 2), ("Horns", -1, 4), ("Organ", 0, -8)], vel=106, shape=(0, 6))
    for beat, name in ((128, "F#m"), (130, "F#m"), (132, "D"), (134, "D"), (136, "Bm"), (138, "C#7")):
        hammer(s, beat, 104, name)
    for beat in (129, 131, 133, 135, 137, 139):
        s.hit("anvil", beat, 74, rate=1.18)
        s.hit("anvil", beat + .5, 58, rate=1.32)
    s.beatbox("ratchetcrank", (32, 35), "..5...5...5...5.", vel=.9)
    s.beatbox("wood", (32, 36), "6.4.6.4.6.4.6.4.", vel=.85)
    s.beatbox("claves", (32, 35), "..5...5...5...5.", vel=.7)
    plan = s.ch(32, 35)
    s.drive("Celli", 32, plan, 42, [0, 0, 2, 0, 1, 0, 2, 0, 3, 0, 2, 0, 1, 0, 2, 1], 86)
    s.drive("Violas", 32, plan, 54, [0, 0, 2, 0, 1, 0, 2, 0, 3, 0, 2, 0, 1, 0, 2, 1], 82)
    s.drive("Violins II", 32, plan, 66, [2, None, 1, None, 0, None, 1, None, 2, None, 1, None, 0, None, 1, None], 82)
    s.bass([("Basses", 28, 2), ("Contrabassoon", 28, 0), ("Tuba", 28, 0)], 32, plan, [(0, .5), (.5, .4), (1, .5), (1.5, .4), (2, .5), (2.5, .4), (3, .5), (3.5, .4)], 90, ".")
    s.choir(32, plan, 90, vowel="o", low=45, high=73, swell=12)
    s.hit("boiler", 131, 66)
    s.hit("hiss", 134, 48, length=3, fout=1)
    s.kit((32, 35), kick="8...8...8...8...", snare="....7.......7...", vel=.9)
    gong(s, 136, 100, "B2")
    s.choir(35, "D7", 98, low=48, high=78, swell=14)
    s.comp(["Tuba", "Trombones", "Trombones", "Horns", "Horns"], 35, "D7", 36, 67, [(0, 0), (1, 4), (2, 8), (3, 12)], 94, ">", .8)
    s.drive("Celli", 35, "D7", 45, RACE, 86, shape=(0, 12))
    s.drive("Violas", 35, "D7", 57, RACE, 84, shape=(0, 12))
    for i, beat in enumerate((140, 141, 142, 143)):
        s.timpani(beat, "D3", 98 + 4 * i)
        s.hit("taiko", beat, 98 + 4 * i, crew=3)
        s.hit("ratchetcrank", beat + .5, 70 + 6 * i)
    s.roll(140, 4, (40, 108))
    s.gliss("Harp", 142, 2, "D E F# G A B C", 50, 98, 90)
    lift(s, 144, "D E F# G A B C", 74, 91, swell=100)


def sky(s):
    s.part = "sky"
    s.hit("crash", 144, 92)
    s.hit("boom", 144, 84)
    s.hit("windchimes", 144, 74, length=7, fout=3)
    s.timpani(144, "G2", 86)
    s.lead((36, 40), [("Sopranos", 0, 6), ("Violins I", 0, 2), ("Celesta", 1, 4), ("Flute", 0, -2)], vel=88, shape=(0, 8))
    s.lead((40, 41), [("Trumpets", 0, 0), ("Violins I", 0, 6), ("Horns", -1, 4), ("Flute", 0, 0)], vel=98, shape=(0, 6))
    s.lead((41, 42), [("Trumpets", 0, 0), ("Violins I", 0, 6), ("Horns", -1, 4), ("Flute", 0, 0), ("Celesta", 0, 4)], vel=102, shape=(0, 6))
    plan = s.ch(36, 42)
    s.choir(36, plan, low=46, high=74, curve=[(0, 70), (8, 78), (16, 92), (24, 108)], chairs=("Altos", "Tenors", "Bass voices"))
    s.pad(["Celli", "Violas", "Violins II"], 36, plan, 48, 74, curve=[(0, 62), (16, 86), (24, 104)])
    s.arpeggio("Harp", 36, plan, 50, 88, .5, [0, 1, 2, 3, 4, 3, 2, 1], 74)
    s.arpeggio("Celesta", 36, s.ch(36, 40), 79, 100, .5, [2, 0, 3, 1], 62)
    s.pad(["Violins I", "Violins I"], 36, s.ch(36, 40), 83, 95, art="~", curve=[(0, 40), (16, 62)])
    s.line("Horns", 37, "mf r/2 G4/1 E4/1 | r/1 E4/1 G4/2 | < E4/2 G4/2 f", 80)
    s.bass([("Basses", 28, 0), ("Tuba", 34, -8)], 36, s.ch(36, 40), [(0, 3.8)], 78, "")
    s.bass([("Basses", 28, 2), ("Tuba", 34, 0)], 40, s.ch(40, 42), [(0, 1.8), (2, 1.8)], 94, "")
    s.pad(["Trombones", "Trombones", "Horns", "Horns"], 40, s.ch(40, 42), 46, 68, curve=[(0, 80), (8, 108)])
    s.beatbox("tri", (36, 40), "5.......4.......", vel=.8)
    s.beatbox("kick", (38, 40), "7.......7.......", vel=.75)
    s.beatbox("ride", (38, 42), "5...5...5...5...", vel=.8, shape=(.8, 1.2))
    gong(s, 160, 100, "Eb3")
    s.timpani(164, "F2", 98)
    s.thunder(166, 2, "D3", 60, 108)
    s.beatbox("snare", (40, 42), "4..4444.4..44455", vel=.95, shape=(.7, 1.2))
    s.beatbox("taiko", (40, 42), "7.....6.7.....6.", vel=.95, crew=2)
    s.hit("surge", 168, 92, 3, at_peak=True)
    s.gliss("Harp", 166, 2, "D E F# G A B C", 50, 98, 92)
    s.slide("slideup", 166, 2, 84)
    s.hit("flexatone", 167, 84)


def flip(s):
    s.part = "flip"
    s.lead((47, 48), [("Solo violin", 0, 0), ("Celesta", 1, 6), ("Harp", 0, 4)], vel=78)
    s.lead((42, 47), [("Tuba", -2, 0), ("Bassoon", -1, 10), ("Contrabassoon", -2, 0), ("Celli", -1, 4), ("Trombones", -1, -2), ("Marimba", -1, 6), ("Piano", -2, -4)], vel=98, shape=(0, 6))
    s.hit("choke", 168, 104)
    s.hit("boom", 168, 96)
    s.hit("tri", 168, 90)
    s.timpani(168, "G2", 100)
    plan = s.ch(42, 47)
    s.bass([("Piccolo", 79, -4), ("Glockenspiel", 79, -14), ("Violins I", 79, 0)], 42, plan, [(0, .4), (2, .4)], 88, ".", role="fill", walk=(1,))
    s.bass([("Violins I", 67, 4)], 42, plan, [(0, .4), (2, .4)], 90, "*", role="fill", walk=(1,))
    s.comp(["Violins II", "Violins II", "Clarinet", "Flute"], 42, plan, 71, 88, [1, 3], 80, ".", .35)
    s.comp(["Harp", "Harp", "Harp"], 42, plan, 72, 90, [1, 1.5, 3, 3.5], 72, ".", .35)
    s.kit((42, 47), kick="....8.......8...", side="8.......8.......", hat="..5...5...5...5.", vel=.85)
    s.beatbox("sleigh", (42, 47), "4...4...4...4...", vel=.7)
    s.line("Oboe", 43, "r/3 G5./.25 A5./.25 B5./.5 | r/4 | r/3 B5./.25 C#6./.25 D#6./.5", 80, role="fill")
    s.hit("boing", 175, 76)
    s.hit("squeaker", 183, 80)
    s.choir(45, "B7 | E7", 60, vowel="o", low=59, high=80, swell=34)
    s.pad(["Violas", "Violins II"], 46, "E7", 64, 80, art="~", curve=[(0, 60), (4, 104)])
    s.roll(185, 3, (30, 100))
    s.part = "breath"
    s.hit("choke", 188, 104)
    s.hit("taiko", 188, 108, crew=4)
    s.timpani(188, "E3", 104)
    s.stab(["Tuba", "Trombones", "Trombones", "Horns", "Violas", "Violins II"], 188, "E7", 40, 76, .4, 104, "^.")
    s.slide("slidedown", 188.75, 1.25, 54)
    s.hit("tri", 189, 84)
    s.runup([("Violins I", 0), ("Violins II", 0), ("Flute", 0), ("Piccolo", 0), ("Clarinet", 0)], 192, "E F# G# A B C# D", 71, 95, step=.0625, vel=70, to=112)
    s.fill(191, "s ss sss kst", 1)
    s.rip("horns", 192, "A4", 104, before=.9, after=.4)
    s.hit("surge", 192, 96, 1.5, at_peak=True)


def groove(s, bars, vel=1.0, hands=True):
    s.kit(bars, kick="8.....6.8.6.....", snare="....8..2.2..8..3", ride="7.5.7.5.7.5.7.5.", vel=vel)
    s.beatbox("taiko", bars, "8.....6.7.....6.", vel=vel, crew=3)
    s.beatbox("tamb", bars, "..5...5...5...5.", vel=vel * .9)
    s.beatbox("snare", bars, "5..45..45..45.45", vel=vel * .8)
    if hands:
        s.beatbox("bigshaker", bars, "5343534353435343", vel=vel * .8)
        s.beatbox("clapcrowd", bars, "....7.......7...", vel=vel * .85)


def glory(s):
    s.part = "glory"
    brass = [("Trumpets", 0, 6), ("Violins I", 0, 4), ("Horns", -1, 6), ("Trombones", -1, -4), ("Piccolo", 1, -10)]
    s.lead((48, 52), brass, vel=106, shape=(0, 4))
    s.lead((52, 54), [("Violins I", 0, 4), ("Horns", -1, 6), ("Trumpets", 0, -4), ("Glockenspiel", 0, -12)], vel=98, shape=(0, 10))
    s.lead((54, 56), brass[:3] + [("Glockenspiel", 0, -10)], vel=108, shape=(0, 6))
    plan = s.ch(48, 56)
    first = s.ch(48, 52)
    s.choir(48, first, 104, low=47, high=77, swell=6)
    s.choir(52, s.ch(52, 56), low=47, high=77, curve=[(0, 74), (8, 94), (16, 114)])
    s.pad(["Organ"] * 5, 48, first, 45, 74, 84, 8)
    s.pad(["Organ"] * 4, 54, s.ch(54, 56), 45, 72, 84, 10)
    s.pad(["Trombones", "Trombones", "Horns"], 48, first, 47, 64, 88, 8)
    s.pad(["Horns", "Horns"], 52, s.ch(52, 54), 52, 64, curve=[(0, 64), (8, 92)])
    s.drive("Celli", 48, first, 45, RACE, 88)
    s.drive("Violas", 48, first, 57, RACE, 86)
    s.drive("Violins II", 48, first, 64, GALLOP, 84)
    later = s.ch(52, 56)
    s.drive("Celli", 52, later, 45, RACE, 72, shape=(0, 22))
    s.drive("Violas", 52, later, 57, RACE, 68, shape=(0, 24))
    s.drive("Violins II", 53, s.ch(53, 56), 64, RACE, 72, shape=(0, 22))
    for bar, notes in ((48, "A5 A6 E6 C#6 D6 C#6"), (50, "A5 A6 F#6 D6 E6 D6")):
        text = " ".join(f"{n}/{d}" for n, (_, d) in zip(notes.split(), HOOK))
        s.line("Xylophone", bar, text, 88, slur=False)
        s.line("Flute", bar, text, 92, slur=False)
        s.line("Clarinet", bar, text, 92, -1, slur=False)
    beat = [(0, .7), (.75, .7), (1.5, .5), (2, .7), (2.75, .7), (3.5, .5)]
    s.bass([("Basses", 28, 4), ("Tuba", 34, 2), ("Contrabassoon", 28, -4)], 48, first, beat, 100, walk=(4,))
    s.bass([("Basses", 28, 0)], 52, s.ch(52, 54), beat, 82, "*", walk=(4,))
    s.bass([("Basses", 28, 4), ("Tuba", 34, 2), ("Contrabassoon", 28, -4)], 54, s.ch(54, 56), beat, 102, walk=(4,))
    groove(s, (48, 52))
    s.beatbox("snare", (52, 54), "4..34..34..34.34", vel=.8, shape=(.8, 1.2))
    s.beatbox("tamb", (52, 54), "..4...4...4...4.", vel=.9)
    s.beatbox("kick", (52, 54), "6.......6.......", vel=.85)
    s.beatbox("bigshaker", (52, 54), "5343534353435343", vel=.8)
    s.kit((54, 55), kick="8...8...8...8...", snare="4.4.8.4.4.4.8.44", ride="7.5.7.5.7.5.7.5.")
    for beat, note, bell in ((192, "A2", 69), (196, "C#3", 73), (200, "F#2", 66), (204, "D3", 74), (208, "E3", 71), (212, "C#3", 76), (216, "D3", 74), (218, "E3", 71)):
        loud = 108 if not 208 <= beat < 216 else 84
        s.timpani(beat, note, loud)
        if beat < 208:
            s.timpani(beat + 1.5, note, 92)
            s.timpani(beat + 3, note, 96)
        s.note("Tubular bells", beat, 3, bell, 94)
    s.thunder(212, 2, "C#3", 40, 74)
    s.thunder(214, 2, "A2", 74, 104)
    gong(s, 192, 118, tam=100)
    s.hit("crash", 200, 108)
    s.hit("crash", 208, 84)
    s.hit("swell", 216, 92, 4, at_peak=True)
    for beat in (199, 207, 215):
        s.gliss("Harp", beat, 1, "A B C# D E F# G#", 57, 98, 96)
    for i, (beat, name, note) in enumerate(((216, "D", "D3"), (218, "E", "E3"), (220, "F#7", "F#2"), (221, "F#7", "F#2"), (222, "F#7", "F#2"))):
        s.hit("taiko", beat, 106 + 2 * i, crew=4)
        s.hit("boom", beat, 104 + 2 * i)
        s.hit("crash", beat, 88 + 6 * i, length=.9 if 220 <= beat < 222 else 2)
        s.stab(["Tuba", "Trombones", "Trombones", "Horns", "Horns"], beat, name, 34, 67, .6, 102 + 2 * i, "^")
        if beat >= 220:
            s.timpani(beat, note, 106)
            s.shout_choir(beat, name, 108)
            s.hit("whip", beat, 80)
    s.roll(222.5, 1.5, (60, 112))
    s.hit("surge", 224, 104, 3, at_peak=True)
    s.runup([("Violins I", 0), ("Violins II", 0), ("Flute", 0), ("Piccolo", 0)], 224, "F# G# A# B C# D# E", 75, 95, vel=88, to=114)


def curtain(s):
    s.part = "curtain"
    s.lead((56, 60), [("Trumpets", 0, 6), ("Violins I", 0, 4), ("Horns", -1, 6), ("Piccolo", 1, -6), ("Xylophone", 0, -8)], vel=108, shape=(0, 4))
    plan = s.ch(56, 60)
    s.choir(56, plan, 108, low=47, high=79, swell=6)
    s.pad(["Organ"] * 5, 56, plan, 47, 75, 86)
    s.drive("Celli", 56, plan, 45, RACE, 90)
    s.drive("Violas", 56, plan, 57, RACE, 88)
    s.runs("Violins II", 56, plan, "B C# D# E F# G# A#", 66, 88, 88)
    s.runs("Clarinet", 56, plan, "B C# D# E F# G# A#", 66, 88, 84)
    s.line("Trombones", 56, "F#3/1.5 B3/1.5 D#4/1 | D#4/1.5 B3/1.5 G#3/1 | E3/1.5 G#3/1.5 B3/1 | A#3/1.5 C#4/1.5 E4/1", 100)
    s.bass([("Basses", 28, 4), ("Tuba", 34, 2)], 56, plan, [(0, .7), (.75, .7), (1.5, .5), (2, .7), (2.75, .7), (3.5, .5)], 102, walk=(4,))
    groove(s, (56, 59.5))
    for beat, note, bell in ((224, "B2", 71), (228, "G#2", 75), (232, "E3", 76), (236, "F#2", 73)):
        s.timpani(beat, note, 110)
        s.timpani(beat + 1.5, note, 94)
        s.timpani(beat + 3, note, 98)
        s.note("Tubular bells", beat, 3, bell, 94)
    gong(s, 224, 116)
    s.hit("crash", 232, 114)
    s.arpeggio("Banjo", 56, "B", 59, 80, .25, [0, 2, 3, 1, 2, 3, 0, 3], 98)
    s.beatbox("washboard", (56, 57), "6.5464546.546454")
    s.beatbox("logdrum", (57, 58), "8..6..7...6...5.")
    s.beatbox("logdrumhi", (57, 58), "..6..6..7.6.7.65")
    s.beatbox("djembe", (57, 58), "7.55.56.7.55.575")
    s.beatbox("sleighshake", (58, 59), "8...7...8...7...", vel=1.1)
    s.hit("clownhorn", 235, 112, db=5)
    s.beatbox("anvil", (59, 60), "8...8...8.8.8.88", vel=1)
    s.shout("hey", 227, 106)
    s.shout("hey", 231, 100)
    s.rip("horns", 224.75, "B4", 102, before=.7, after=.6)
    s.fill(239, "sk sh hl lfs", 1.05)
    s.hit("surge", 240, 104, 2, at_peak=True)


def end(s):
    s.part = "end"
    s.lead((60, 62), [("Trumpets", 0, 6), ("Violins I", 0, 6), ("Horns", -1, 8), ("Flute", 0, 0), ("Piccolo", 0, 0)], vel=112)
    s.lead((62, 63), [("Trumpets", -1, 6), ("Violins I", 0, 10), ("Horns", -1, 6), ("Flute", 0, 6), ("Piccolo", 0, 6)], vel=112)
    s.lead((63, 64), [("Kazoo", -2, 12), ("Bassoon", -1, -6, ".")], vel=96)
    s.lead((64, 65), [("Trumpets", 0, 6), ("Violins I", 0, 8), ("Horns", -1, 8), ("Piccolo", 1, -6)], vel=114)
    plan = "G | A"
    s.choir(60, plan, low=47, high=79, curve=[(0, 106), (4, 112), (8, 120)])
    s.pad(["Organ"] * 5, 60, plan, 43, 76, 96, 8)
    s.pad(["Trombones", "Trombones", "Trombones", "Horns", "Horns"], 60, plan, 43, 68, curve=[(0, 98), (8, 116)])
    s.pad(["Celli", "Violas", "Violins II"], 60, plan, 50, 78, curve=[(0, 96), (8, 116)], art="~")
    s.bass([("Basses", 28, 4), ("Tuba", 28, 2), ("Contrabassoon", 28, 0)], 60, plan, [(0, 3.9)], 108, ">")
    for beat, name, note, bell in ((240, "G", "G2", 74), (244, "A", "A2", 76)):
        gong(s, beat, 114, note, tam=80)
        s.thunder(beat + .5, 3.4, note, 80, 112)
        s.note("Tubular bells", beat, 3, bell, 96)
        s.gliss("Harp", beat + 1, 3, "G A B D E" if name == "G" else "A B C# E F#", 45, 100, 96)
        s.note("Piano", beat, 2, 31 if name == "G" else 33, 108)
    for beat in (241.5, 242, 243, 243.5, 245.5, 246, 247, 247.25, 247.5, 247.75):
        s.hit("taiko", beat, 98, crew=2)
    s.roll(244, 4, (50, 114))
    s.hit("surge", 248, 106, 4, at_peak=True)
    for beat, vel in ((248, 116), (256, 124)):
        long = beat == 256
        d = 3.4 if long else 1.9
        s.stab(["Tuba", "Trombones", "Trombones", "Trombones", "Horns", "Horns"], beat, "B", 35, 70, d, vel - 8, "^")
        s.stab(["Celli", "Violas", "Violins II", "Violins II"], beat, "B", 47, 82, d, vel - 8, "~>" if long else ">")
        s.stab(["Organ"] * 6, beat, "B", 35, 78, d, vel - 14, "")
        for player in ("Basses", "Contrabassoon"):
            s.note(player, beat, d, 35, vel - 6, "^", role="bass")
        for p in (23, 35, 47, 59):
            s.note("Piano", beat, d, p, vel - 6)
        s.note("Tubular bells", beat, 4 if long else 1.5, 71, 98, until=None if long else s.time(251))
        gong(s, beat, vel, "B2", crash=long, tam=108 if long else 0)
        if not long:
            s.hit("clashbig", beat, 104, length=2.2, fout=.2)
    s.stab(["Bass voices", "Tenors", "Altos", "Sopranos"], 248, "B", 47, 79, 1.9, 114, "")
    s.stab(["Bass voices", "Tenors", "Altos", "Sopranos"], 256, "B", 47, 79, 3.6, 122, "")
    s.hit("choke", 250, 96)
    s.hit("squeaker", 254, 112, db=7)
    s.thunder(256.1, 3.4, "B2", 108, 60)
    s.gliss("Harp", 256.25, 1.75, "B D# F#", 47, 102, 98)
    s.hit("windchimes", 256.5, 76, length=7, fout=3)
    s.hit("surge", 256, 104, 1.5, at_peak=True)
