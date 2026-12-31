import songs_d_score as sd
from songs_f_tools import ladder, moo, picks, scale, trill, tune

SEED = 33
LEVELS = {"Snare": 3, "Horns": 2, "Crowd": 3, "Slides": 5}
ROOMS = {}
MIX = {"mud": 1.5, "low": 1, "ceiling": -2.6}
Bb = 70
C = 72
Q = .25


def melody():
    t = sd.Lead()
    t.add(8, 1, 70)
    t.add(12, 1, 70)
    t.add(13, 1, 82)
    t.add(14, 1.5, 77)
    tune(t, 4, "abacabcd", Bb, "gallop")
    tune(t, 12, "a", Bb, "gallop")
    t.row(52.5, 1, [82, 77, 74, 77], "drum", .5)
    tune(t, 14, "b", Bb, "gallop")
    t.row(60, 2, [79, 82], "glide")
    tune(t, 16, "a", Bb, "gallop")
    t.row(68.5, 1, [83, 79, 77, 74], "drum", .5)
    tune(t, 18, "cd", Bb, "gallop", close=True)
    t.row(80, 1, [67, 70, 74, 79], "step", .75)
    t.add(84, 1.5, 82, "ride")
    t.add(87, 1, 67, "burst")
    t.row(88, 1, [69, 72, 74, 78], "step", .75)
    t.add(92, 1.5, 81, "ride")
    t.add(95, 1, 66, "burst")
    t.row(96, .5, [67, 70, 74, 79], "step")
    t.add(98, 2, 82, "ride")
    t.row(101, 2, [82, 82], "tile", 1)
    tune(t, 26, "a", Bb, "gallop")
    t.row(108, 1, [77, 75, 72], "burst", .75)
    t.add(112, 3, 82, "ride")
    t.add(115, 1, 79)
    t.add(116, 3, 75, "glide")
    t.add(119, 1, 77)
    t.add(120, 3, 80, "ride")
    t.add(123, 1, 75)
    t.add(124, 3, 74, "glide")
    t.add(127, 1, 77)
    t.row(128, 2, [79, 82, 79, 85], "ride")
    t.row(136, 1, [84, 81, 77, 75], "step")
    t.add(140, 2, 72, "glide")
    box(t)
    tune(t, 44, "abacabcd", C, "gallop")
    t.row(208, .5, [72, 74, 76, 77, 79, 81, 83, 84], "step")
    t.row(212, 2, [81, 84], "ride")
    t.row(216.5, 1, [79, 83, 79, 74], "drum", .5)
    t.row(220, .5, [84, 82, 81, 79, 77, 76, 74, 72], "step")
    t.row(224, 1, [72, 77, 69], "burst", .75)
    t.add(228, 1, 83, "glide")
    t.add(231, 1, 71, "burst")
    tune(t, 58, "cd", C, "gallop")
    t.row(240, 1, [84, 83])
    t.add(242, 2, 84, "glide")
    t.add(244, 1, 72, "burst")
    tune(t, 62, "ad", C, "gallop")
    t.add(256, 3.75, 84, "ride")
    t.add(260, 1, 72, "burst")
    return t


def box(t):
    for bar, notes in ((36, (70, 82, 77, 74, 75)), (38, (72, 81, 77, 74, 75))):
        for at, d, p, kind in zip((0, 2, 3, 4, 6), (1.5, 1, 1, 1.5, 1), notes, ("tile", "", "", "tile", "")):
            t.add(bar * 4 + at, d, p, kind)
    for b in (160, 164):
        t.add(b, 1, 74)
        t.add(b + 1, 1, 75)


def score():
    hits = [(b, "timp") for b in (52, 53, 54, 55, 68, 69, 70, 71, 128, 130, 132, 134, 216, 217, 218, 219)]
    hits += [(b, "crash") for b in (48, 60, 62, 87, 95, 112, 176, 192, 231, 240, 248, 256, 260)]
    hits += [(b, "slam") for b in (80, 81, 82, 83, 88, 89, 90, 91, 108, 109, 110, 224, 225, 226, 244)]
    parts = [(0, "fanfare"), (16, "ring"), (48, "smear"), (80, "clown"), (112, "flight"), (144, "box"), (168, "wait"), (176, "return"), (208, "mad"), (240, "false"), (248, "real")]
    return sd.sheet("circus", "Circus Gallop", [(0, 140), (48, 146), (80, 152), (112, 156), (176, 164), (208, 172)], 66, 2.2, melody(), hits, parts)


def play(s):
    s.harmony(0, "Bb | F7 | Bb | F7")
    s.harmony(4, "Bb | Bb7/Ab | Gm7 | F7 | Bb | Gm | C7 F7 | F7 Bb")
    s.harmony(12, "Bb | Bb/D | Gm | Eb Edim7 | Bb/F | G7 | C7 F7 | F7 Bb")
    s.harmony(20, "Gm | Gm | D7 | D7 | Gm | Eb7 | Bb/F | F7")
    s.harmony(28, "Eb | Cm7 | Ab | Bb7 | Eb | Edim7 | F7 | F7")
    s.harmony(36, "Bb | Gm Ebm | F7 | Bb F7 | Bb F7 | Bb F7 | F7 | F7")
    s.harmony(44, "C | C7/Bb | Am7 | G7 | C | Am | D7 G7 | G7 C")
    s.harmony(52, "C | F F#dim7 | G7 | C7 | F | G7 | D7 G7 | G7 C")
    s.harmony(60, "C G7 C C | C | C | G7 C | C | C")
    s.leadtrim = {"return": 1.8, "mad": 1, "false": 1.5, "real": 1.8}
    for part in (fanfare, ring, smear, clown, flight, music, wait, back, mad, false, real):
        s.part = {"music": "box", "back": "return"}.get(part.__name__, part.__name__)
        part(s)


OOM = (("Tuba", 34, 0), ("Basses", 28, -2))
HEAVY = (("Tuba", 34, 0), ("Basses", 28, 0), ("Contrabassoon", 26, -8))


def gallop(s, a, b, vel, high=("Violas", "Violas", "Violins II"), low=OOM, lo=52, hi=64, less=12, art=".", beats=(0, 1, 2, 3)):
    s.bass(list(low), a, s.ch(a, b), [(x, .45) for x in beats], vel, ".", walk=tuple(range(1, len(beats), 2)))
    s.comp(list(high), a, s.ch(a, b), lo, hi, [x + .5 for x in beats], vel - less, art, .35)


def hooves(s, bars, vel=1.0, snare=True):
    s.beatbox("castanets", bars, "7.557.557.557.55", vel)
    if snare:
        s.beatbox("snare", bars, "6.446.446.446.55", vel)


def bang(s, bars, vel=1.0):
    s.beatbox("bdrum", bars, "8...6...8...6...", vel)
    s.beatbox("handcymbal", bars, "..6...5...6...5.", vel)


def fanfare(s):
    s.lead((0, 4), [("Accordion", 0, 0), ("Xylophone", 0, -2)], vel=86)
    s.hit("crash", 0, 104)
    s.hit("bdrum", 0, 106)
    s.timpani(0, "Bb2", 98)
    s.roll(.25, 1.75, (60, 40))
    s.roll(4.25, 1.75, (40, 80))
    for k in range(3):
        for at in (1, 5):
            s.stab(["Trumpets", "Horns", "Horns"], at + k / 3, "Bb" if at == 1 else "F7", 58, 72, .3, 88 + 3 * k, ".^")
    s.stab(["Trumpets", "Horns", "Horns", "Trombones"], 2, "Bb", 53, 77, 1.6, 96, "^")
    s.timpani(2, "Bb2", 92)
    s.timpani(4, "F2", 92)
    s.hit("bdrum", 4, 92)
    s.fall(6, "F4", 104, 1)
    s.slide("slidedown", 6, .95, 96, 3)
    s.hit("boing", 7, 100, db=6)
    s.hit("bdrum", 7, 100)
    s.hit("tri", 7.5, 72)
    gallop(s, 2, 4, 74, high=("Accordion",) * 3, lo=58, hi=70, less=10)
    hooves(s, (2, 4), .8, False)
    s.runup([("Clarinet", 0), ("Violins II", 0)], 16, "Bb C D Eb F G A", 65, 81, Q, 66, 88)


def race(s, beat, names, low, vel=84):
    run = scale(names, low, low + 26)[:13]
    ladder(s, [("Piccolo", 1, 6), ("Xylophone", 1, 2)], beat, run[:9], Q, vel - 8, vel + 6)
    ladder(s, [("Violins II", 0, 8), ("Violas", 0, 2)], beat + .5, run[:7], Q, vel - 8, vel + 6)


def ring(s):
    s.lead((4, 8), [("Accordion", 0, 2), ("Xylophone", 0, 0), ("Clarinet", 0, -6)], vel=88)
    s.lead((8, 12), [("Violins I", 0, 2), ("Xylophone", 0, 0), ("Accordion", 0, -3)], vel=92)
    gallop(s, 4, 7, 78)
    gallop(s, 7, 8, 80, beats=(0, 1))
    gallop(s, 8, 11, 84, high=("Horns", "Violas", "Violins II"))
    gallop(s, 11, 12, 88, high=("Horns", "Violas", "Violins II"), beats=(0, 1))
    s.note("Tuba", 31, .3, 41, 86, ".", role="bass")
    s.note("Bassoon", 31.5, .3, 57, 84, ".")
    hooves(s, (4, 7.5), .85)
    hooves(s, (8, 11.5), .88)
    s.beatbox("bassdrum", (4, 7.5), "6.......5.......")
    s.beatbox("bassdrum", (8, 11.5), "6.......5.......")
    s.beatbox("handcymbal", (8, 11.5), "....4.......4...")
    s.beatbox("tamb", (8, 11.5), "..4...4...4...4.")
    race(s, 22, "Bb C D Eb F G Ab", 63, 78)
    race(s, 30, "F G A Bb C D Eb", 65, 80)
    race(s, 38, "G A Bb C D Eb F", 62, 82)
    s.line("Bassoon", 4, "mf F3/2 D3/2 | F3/2 Ab3/2 | G3/2 Bb3/2 | A3/2 C4/.5 r/1.5 | D4/2 Bb3/2 | G3/2 Bb3/2 | E3/2 C4/2 | C4/1 A3/1 Bb3/2", vel=72)
    s.hit("crash", 16, 84)
    s.hit("tri", 32, 80)
    s.roll(46.5, 1.5, (40, 84))
    s.runup([("Clarinet", 0), ("Flute", 0), ("Violins II", 0)], 48, "Bb C D Eb F G A", 65, 81, Q / 2 * 1.5, 72, 96)


def smear(s):
    lead = [("Trumpets", 0, 0), ("Violins I", 0, 2), ("Xylophone", 0, -4)]
    for a, b in ((12, 13), (14, 15), (16, 17), (18, 20)):
        s.lead((a, b), lead, vel=94)
    for a in (13, 17):
        s.lead((a, a + 1), [("Xylophone", 0, 2), ("Trumpets", 0, 0, "."), ("Piccolo", 1, -4)], vel=98)
    s.lead((15, 16), [("Trumpets", 0, 2), ("Violins I", 0, 2), ("Horns", -1, 0)], vel=96)
    for a, b in ((12, 13), (14, 15), (16, 17), (18, 20)):
        gallop(s, a, b, 88, high=("Horns", "Violas", "Violins II"))
        s.comp(["Banjo"] * 3, a, s.ch(a, b), 50, 64, [.5, 1.5, 2.5, 3.5], 80, ".", .35)
        hooves(s, (a, b), .95)
        bang(s, (a, b), .92)
        s.beatbox("surdo", (a, b), "7.......6.......")
        s.pad(["Celli", "Violas"], a, "C7 F | F Bb" if a == 18 else s.ch(a, b), 50, 63, 70)
    for n, (a, low, name) in enumerate(((52, "D3", "Bb/D"), (68, "G2", "G7"))):
        for i in range(4):
            v = 96 + 3 * i
            s.timpani(a + i, low if i % 2 == 0 else ("F3", "D3")[n], v, ring=.6)
            s.hit("bdrum", a + i, v + 4)
            s.hit("tomtomlo" if i % 2 else "tomtomhi", a + i, v, crew=2)
            s.hit("handcymbal", a + i, 74)
            s.stab(["Tuba", "Trombones", "Trombones"], a + i, name, 36, 58, .35, 88, ".^")
        s.beatbox("castanets", (a / 4, a / 4 + 1), "..77..77..77.777", 1)
    s.rip("trombones", 60, "Eb3", 110, 1, .9)
    s.rip("trombones", 62, "E3", 114, 1, .8, side=.3)
    for b, name in ((60, "Eb"), (62, "Edim7")):
        s.hit("choke", b, 104)
        s.hit("bdrum", b, 100)
        s.stab(["Tuba", "Horns", "Violas", "Violins II"], b, name, 38, 63, .5, 92, ".^")
        s.timpani(b, "Eb3" if b == 60 else "E3", 92, ring=.6)
    picks(s, "Clarinet", 60, "- - Bb5 A5 Bb5 G5 Eb5 - - - Bb5 C#6 Bb5 G5 E5 -", Q, 82)
    picks(s, "Flute", 60, "- - Eb6 D6 Eb6 Bb5 G5 - - - C#6 E6 C#6 Bb5 G5 -", Q, 80)
    s.hit("crash", 48, 104)
    s.timpani(48, "Bb2", 96)
    for b, name in ((56, "G2"), (64, "F2"), (72, "C3"), (74, "F2"), (76, "F2"), (78, "Bb2")):
        s.timpani(b, name, 88)
    s.line("Celli", 18, "f E3/1 G3/1 A3/1 Eb3/1 | C3/1 Eb3/1 D3/2", vel=80)
    race(s, 66, "Bb C D Eb F G A", 65, 86)
    s.stab(["Trombones", "Trombones", "Trombones", "Violas", "Violins II"], 79, "Bb", 46, 64, .35, 100, ".^")
    s.hit("choke", 79, 100)


def tumble(s, beat, land, heat=0):
    s.slide("slidedown", beat, land - beat - .04, 100, 4 + heat)
    s.hit("boing", land - .75, 88, db=5 + heat, length=.7)
    s.hit("bdrum", land, 112)
    s.hit("crash", land, 110 + heat, length=2, fout=.6)
    s.hit("tomsticklo", land, 100, crew=2)
    for player, pitch in (("Tuba", 43), ("Basses", 31), ("Contrabassoon", 31), ("Trombones", 46)):
        s.note(player, land, .5, pitch if s.chord_at(land)["root"] == 7 else pitch - 5 if pitch != 46 else 45, 100, ".^", role="bass")


def tiptoe(s, beat, count, step=1.0, vel=70):
    for i in range(count):
        s.hit("wood", beat + i * step + step / 2, vel - 14, rate=1.15)
        s.hit("wood", beat + i * step, vel + 4 * i, rate=1 + .06 * i)


def clown(s):
    for a in (20, 22):
        s.lead((a, a + 1), [("Trumpets", 0, 0), ("Bassoon", -1, 4), ("Xylophone", 0, 0)], vel=90, shape=(0, 10))
    s.lead((21, 22), [("Trombones", -1, 8, "^"), ("Xylophone", 0, 4), ("Bassoon", -1, 0)], vel=96, kinds=("burst",))
    s.lead((23, 24), [("Trombones", -1, 8, "^"), ("Xylophone", 0, 4), ("Bassoon", -1, 0)], vel=100, kinds=("burst",))
    s.lead((21, 25), [("Violins I", 0, 0, "~"), ("Flute", 1, -4), ("Xylophone", 0, -4)], vel=92, kinds=("ride",))
    s.lead((24, 25), [("Clarinet", 0, 0), ("Bassoon", -1, 2), ("Xylophone", 0, 0)], vel=88, kinds=("step",))
    s.lead((25, 26), [("Glockenspiel", 1, 4), ("Celesta", 0, 0)], vel=70)
    s.lead((26, 27), [("Clarinet", 0, 0), ("Violins I", 0, 0), ("Xylophone", 0, -2)], vel=88)
    s.lead((27, 28), [("Trumpets", 0, 2), ("Violins I", 0, 2), ("Xylophone", 0, 2)], vel=100)
    for a, name, v in ((80, "Gm", 0), (88, "D7", 5)):
        for i in range(4):
            s.stab(["Tuba", "Trombones", "Trombones", "Violas", "Violins II"], a + i, name, 36, 62, .35, 74 + v + 6 * i, ".^")
            s.hit("bdrum", a + i, 78 + v + 5 * i)
            s.hit("kitsnare", a + i, 72 + v + 5 * i)
        tiptoe(s, a, 4)
    for top, land, name, heat in ((84, 87, "Gm", 0), (92, 95, "D7", 2)):
        s.roll(top, 1.5, (44, 86 + heat))
        s.cluster(["Violins II", "Violas"], top, 1.5, 62 if name == "Gm" else 60, 67 if name == "Gm" else 66, 56, 92)
        s.hit("chik", top, 70)
        tumble(s, top + 1.5, land, heat)
    s.hit("kitchoke", 95.5, 88)
    s.hit("boiler", 95.75, 74)
    tiptoe(s, 96, 4, .5, 74)
    for i in range(4):
        s.note("Celli", 96 + i / 2, .4, (43, 46, 50, 55)[i], 74 + 4 * i, "*")
    s.roll(98, 2, (40, 108))
    s.cluster(["Violins II", "Violas", "Celli"], 98, 1.95, 55, 67, 56, 108)
    s.thunder(98, 1.9, "G2", 60, 104)
    s.hit("tri", 101, 84)
    s.hit("tri", 103, 74)
    s.note("Bassoon", 102, .4, 39, 56, ".")
    s.note("Bassoon", 103.5, .4, 38, 60, ".", role="fill")
    gallop(s, 26, 27, 80, high=("Clarinet", "Violas", "Violins II"), lo=50, hi=62)
    hooves(s, (26, 27), .9)
    for i, b in enumerate((108, 109, 110)):
        s.stab(["Tuba", "Trombones", "Trombones", "Horns", "Violas"], b, "F7", 41, 63, .4, 94 + 5 * i, ".^")
        s.hit("bdrum", b, 100 + 5 * i)
        s.hit("choke" if i < 2 else "crash", b, 96 + 5 * i, length=1, fout=.3)
        s.hit("kitcrash", b, 88 + 6 * i, length=1, fout=.3, side=-.4 + .4 * i)
        s.timpani(b, "F2", 96, ring=.6)
        s.hit("boiler", b + .5, 70 + 6 * i)
    s.slide("slidedown", 110.25, .7, 96, 3)
    s.roll(111, 1, (40, 112))
    s.hit("swell", 112, 88, 1.5, at_peak=True)


def flight(s):
    lead = [("Trumpets", 0, 0), ("Violins I", 0, 4), ("Horns", -1, 0), ("Xylophone", 0, -10)]
    s.lead((28, 34), lead, vel=95)
    s.lead((34, 36), [("Violins I", 0, 2), ("Xylophone", 0, -2), ("Clarinet", 0, 0)], vel=88, shape=(4, -16))
    s.hit("boom", 112, 116)
    s.hit("bdrum", 112, 112)
    s.hit("crash", 112, 106)
    s.timpani(112, "Eb3", 104)
    s.slide("slideup", 112.25, 2.2, 90, -8)
    s.choir(28, s.ch(28, 32), 72, "u", curve=[(0, 84), (3, 60), (8, 70), (15, 82)])
    s.bass([("Basses", 28, 0), ("Tuba", 34, -4)], 28, s.ch(28, 32), [(0, .8), (1.5, .4), (2, .8), (3, .4)], 82, ".", walk=(2,))
    s.drive("Violins II", 28, s.ch(28, 32), 55, [0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1], 64)
    s.drive("Violas", 28, s.ch(28, 32), 50, [0, None, 1, 2, 0, None, 1, 2, 0, None, 1, 2, 0, None, 1, 2], 68)
    s.arpeggio("Harp", 28, s.ch(28, 32), 60, 80, .5, [0, 1, 2, 3, 4, 3, 2, 1], 70)
    s.line("Celli", 28, "f G3/2 Bb3/1 G3/1 | Eb3/2 G3/1 Bb3/1 | C4/2 Ab3/1 Eb3/1 | F3/2 Ab3/1 D3/1", vel=82)
    hooves(s, (28, 32), .8)
    s.beatbox("bdrum", (28, 32), "6.......5.......", .9)
    s.beatbox("tri", (28, 32), "....5.......5...", .9)
    s.hit("boom", 120, 100)
    s.hit("crash", 120, 84)
    s.timpani(120, "Ab2", 92)
    for i, b in enumerate((128, 130, 132, 134)):
        name = "Eb" if b < 132 else "Edim7"
        s.hit("bdrum", b, 98 + 4 * i)
        s.hit("tomtomlo" if i % 2 == 0 else "tomtomhi", b, 98 + 3 * i, crew=2)
        s.timpani(b, ("Eb3", "Bb2", "E3", "G2")[i], 92 + 4 * i, ring=.8)
        s.stab(["Tuba", "Trombones", "Trombones", "Bassoon"], b, name, 38, 60, .4, 88 + 4 * i, ".^")
        s.slide("slideup" if i % 2 == 0 else "slidedown", b + .2, 1.6, 88 + 3 * i, -8 if i % 2 == 0 else 5)
        s.comp(["Violas", "Violins II", "Violins II"], b // 4, name, 55, 67, [b % 4 + x for x in (.5, 1, 1.5)], 76, ".", .4)
        s.beatbox("castanets", (b / 4, b / 4 + .5), "..5.7.55", 1)
    s.bass([("Basses", 28, 0)], 34, s.ch(34, 35), [(0, .6), (1, .6), (2, .6), (3, .6)], 76, "*", walk=(1, 3))
    s.comp(["Violas", "Violas", "Violins II"], 34, s.ch(34, 35), 52, 64, [.5, 1.5, 2.5], 66, "*", .4)
    s.note("Basses", 140, 1, 29, 60, "*", role="bass")
    for i in range(9):
        s.hit("ratchetcrank", 141.5 + i * .25, 60 + 2 * i, rate=1.3)


def music(s):
    s.lead((36, 42), [("Celesta", 1, 0), ("Hand chimes", 0, 0), ("Glockenspiel", 1, -12)], vel=74)
    crooked = [("Bb4", "F5", "D5"), ("G4", "D5", "Bb4"), ("A4", "Eb5", "C5"), ("Bb4", "F5", "D5")]
    for k, tones in enumerate(crooked):
        for i in range(8):
            if i in (3, 7):
                continue
            tone = tones[i % 3]
            if k == 1 and i > 3:
                tone = ("Bb4", "Gb4", "Eb4")[i % 3]
            if k == 3 and i > 3:
                tone = ("C5", "A4", "Eb5")[i % 3]
            s.note("Harp", 144 + 4 * k + i / 2 + (.12 if i % 2 else 0), .4, sd_midi(tone), 58 + 4 * (i % 3 == 0), role="harmony")
    s.pad(["Celli", "Violas"], 36, "Bb | Gm Ebm | F7 | Bb F7", 50, 62, 46, art="")
    for b in (151, 159, 163, 167):
        s.hit("wood", b, 88 if b < 160 else 94, rate=1.35)
        s.hit("ratchetcrank", b, 48, rate=1.5)
    for b in (160, 164):
        s.note("Harp", b, .5, 58, 48)
        s.note("Harp", b + 1, .5, 57, 48)
    s.hit("squeaker", 162, 78, length=.5)
    s.hit("squeaker", 166, 84, length=.5, rate=1.12)
    s.hit("tri", 144, 50)
    s.hit("tri", 152, 50)


def sd_midi(name):
    from songs_d_band import midi
    return midi(name)


def wait(s):
    s.roll(168, 5, (30, 106))
    s.hit("swell", 172, 72, 4, at_peak=True)
    s.thunder(169, 4, "F2", 44, 98)
    s.hit("clownhorn", 175, 88, length=.8, rate=2 ** (8 / 12), db=4)


def back(s):
    lead = [("Trumpets", 0, 3), ("Violins I", 0, 3), ("Xylophone", 0, -2), ("Flute", 1, -4)]
    s.lead((44, 52), lead, vel=100, shape=(0, 4))
    for a, b, beats in ((44, 47, (0, 1, 2, 3)), (47, 48, (0, 1)), (48, 51, (0, 1, 2, 3)), (51, 52, (0, 1, 2))):
        gallop(s, a, b, 94, high=("Trombones", "Trombones", "Violas"), low=HEAVY, lo=48, hi=59, less=10, beats=beats)
        s.comp(["Banjo"] * 3, a, s.ch(a, b), 50, 64, [x + .5 for x in beats], 84, ".", .35)
    horn = "ff G4/3 E4/1 | C4/3 D4/1 | E4/3 C4/1 | B3/2 r/2 | G4/3 E4/1 | A4/3 G4/1 | F#4/2 D4/2 | D4/1 B3/1 C4/2"
    s.line("Horns", 44, horn, vel=98)
    s.line("Celli", 44, horn, vel=82)
    for bars in ((44, 47.5), (48, 51.75)):
        hooves(s, bars, 1.05)
        bang(s, bars, 1.04)
        s.beatbox("taiko", bars, "8...5.5.7...5.5.", .95, crew=2)
        s.beatbox("sleigh", bars, "5.4.5.4.5.4.5.4.")
        s.beatbox("surdo", bars, "8.......7.......")
    s.pad(["Violas", "Violins II"], 44, "C | C | Am | G", 55, 66, 82, art="~")
    s.pad(["Violas", "Violins II"], 48, "C | Am | D7 G | G C", 55, 66, 86, art="~")
    for b, v in ((176, 114), (192, 106)):
        s.hit("crash", b, v)
        s.hit("boom", b, v - 6)
        s.timpani(b, "C3", 104)
    for b, name in ((180, "Bb2"), (184, "A2"), (188, "G2"), (196, "A2"), (200, "D3"), (202, "G2"), (204, "G2"), (206, "C3")):
        s.timpani(b, name, 92)
    race(s, 182, "C D E F G A Bb", 64, 92)
    race(s, 190, "G A B C D E F", 67, 94)
    race(s, 198, "A B C D E F G", 64, 94)
    s.rip("trombones", 188, "G3", 108, 1, .6)
    s.hit("choke", 190, 98)
    s.fall(191, "G3", 108, .9)
    s.choir(48, "C | Am | D7 G | G7 C", 84, swell=12)
    s.roll(206.5, 1.5, (50, 100))


def mad(s):
    s.lead((52, 53), [("Violins I", 0, 6, "."), ("Xylophone", 0, -4), ("Flute", 0, 0)], vel=104)
    ladder(s, [("Violins II", 0, 0), ("Violas", 0, -2)], 208, scale("C D E F G A B", 60, 86)[:16], Q, 84, 104)
    s.note("Celli", 208, 3.8, 48, 80, "~", to=104)
    s.hit("crash", 208, 104)
    s.hit("bdrum", 208, 106)

    s.lead((53, 54), [("Trombones", -1, 6), ("Trumpets", 0, 0), ("Horns", -1, 0)], vel=102)
    for b, low, name in ((212, "F3", "F"), (214, "F#3", "F#dim7")):
        s.rip("trombones", b, low, 112, 1, 1.1)
        s.rip("tuba", b, "C3", 104, 1, .8, side=.3)
        s.hit("bdrum", b, 108)
        s.hit("choke", b, 96)
        s.stab(["Tuba", "Trombones", "Trombones"], b, name, 38, 56, .5, 100, ".^")
    moo(s, 213, "F2", 104, .75, side=.2, less=1)
    moo(s, 215, "F#2", 108, .75, side=-.2, less=1)

    s.lead((54, 55), [("Xylophone", 0, 4), ("Marimba", 0, 0), ("Piccolo", 1, -4)], vel=104)
    for i in range(4):
        b = 216 + i
        s.timpani(b, "G2" if i % 2 == 0 else "D3", 106, ring=.5)
        s.hit("bdrum", b, 108)
        s.hit("tomtomlo" if i % 2 else "tomtomhi", b, 106, crew=3)
        s.hit("cowbell", b + .5, 104, db=6)
        s.hit("clap", b + .5, 84, crew=2)
    s.beatbox("castanets", (54, 55), "7.777.777.777777", 1.1)
    s.beatbox("snare", (54, 55), "9.569.569.569989", 1.05, crew=2)
    s.hit("vibraslap", 219.5, 90)

    s.lead((55, 56), [("Clarinet", 0, 4), ("Flute", 0, 4), ("Piccolo", 1, 0), ("Oboe", 0, 0)], vel=104)
    trill(s, "Clarinet", 220, 2, 67, 69, 84, 92, Q)
    trill(s, "Bassoon", 220, 4, 48, 50, 88, 100, Q)
    s.beatbox("sleigh", (55, 56), "7.6.7.6.7.6.7.6.")
    s.hit("tri", 220, 90)

    s.lead((56, 57), [("Tuba", -2, 6, "^"), ("Trombones", -1, 2, "^"), ("Bassoon", -1, 2, "^")], vel=106)
    for i, b in enumerate((224, 225, 226)):
        s.hit("bdrum", b, 110)
        s.hit("stomp", b, 108, crew=3)
        s.hit("boom", b, 96)
        s.note("Contrabassoon", b, .6, (29, 29, 33)[i], 108, "^", role="bass")
        s.note("Basses", b, .6, (29, 29, 33)[i], 104, "^", role="bass")
        s.hit("kitcrash", b, 84, length=.8, fout=.3)
    s.hit("ratchetcrank", 227, 80)
    s.hit("ratchetcrank", 227.25, 84)

    s.lead((57, 58), [("Violins I", 0, 0), ("Xylophone", 0, 0), ("Trumpets", 0, 0)], vel=100)
    s.slide("slidedown", 228.05, .95, 104, 5)
    s.hit("boing", 229, 104, db=8, length=1)
    s.hit("bdrum", 230, 114)
    s.hit("tomsticklo", 230, 108, crew=2)
    s.hit("crash", 231, 112, length=1.2, fout=.3)
    s.stab(["Tuba", "Trombones", "Trombones", "Trombones", "Violas"], 231, "G7", 36, 60, .4, 104, ".^")

    s.lead((58, 60), [("Trumpets", 0, 3), ("Violins I", 0, 3), ("Xylophone", 0, -2), ("Flute", 1, -4)], vel=104)
    gallop(s, 58, 60, 98, high=("Trombones", "Trombones", "Violas"), low=HEAVY, lo=48, hi=59, less=10)
    s.line("Horns", 58, "ff F#4/2 D4/2 | D4/1 F4/1 E4/2", vel=100)
    hooves(s, (58, 60), 1.1)
    bang(s, (58, 60), 1.08)
    s.beatbox("taiko", (58, 60), "9.6.7.6.9.6.7.77", crew=3)
    s.hit("crash", 232, 104)
    s.roll(238, 2, (60, 108))


FULL = ["Tuba", "Trombones", "Trombones", "Trombones", "Horns", "Horns", "Violas", "Violins II"]


def slam(s, beat, name, dur, vel, crash=0, choir=True, ring=None):
    s.stab(FULL, beat, name, 36, 67, dur, vel, "^" if dur > .9 else ".^")
    root = {"C": 36, "G7": 31}[name]
    for player in ("Basses", "Contrabassoon"):
        s.note(player, beat, dur, root, vel, "^" if dur > .9 else ".^", role="bass")
    s.hit("bdrum", beat, vel + 4)
    s.hit("taiko", beat, vel, crew=4)
    s.timpani(beat, "C3" if name == "C" else "G2", vel, ring=.8)
    if choir:
        s.shout_choir(beat, name, vel)
    if crash:
        s.hit("crash", beat, crash, length=ring, fout=.3 if ring else None)


def false(s):
    s.lead((60, 62), [("Trumpets", 0, 4), ("Violins I", 0, 3), ("Flute", 1, -2), ("Glockenspiel", 1, -10)], vel=106)
    slam(s, 240, "C", .8, 106, 114)
    s.hit("boom", 240, 106)
    slam(s, 241, "G7", .8, 104)
    slam(s, 242, "C", 1.7, 108, 108)
    s.roll(242, 1.75, (60, 100))
    slam(s, 244, "C", .5, 112)
    s.hit("choke", 244, 108)
    s.hit("cheer", 245.25, 84, length=2.4, fout=.5)
    s.hit("tri", 247, 80)
    s.runup([("Violins II", 0), ("Clarinet", 0), ("Flute", 0)], 248, "C D E F G A B", 67, 83, Q / 2, 84, 106)


def real(s):
    s.lead((62, 64), [("Trumpets", 0, 4), ("Violins I", 0, 3), ("Xylophone", 0, -2), ("Flute", 1, -3)], vel=106)
    last = [("Trumpets", 0, 5), ("Violins I", 0, 3), ("Flute", 1, 0), ("Xylophone", 0, 0)]
    s.lead((64, 65), last, vel=108, hold=.64)
    s.lead((65, 66), last, vel=110)
    gallop(s, 62, 64, 100, high=("Trombones", "Trombones", "Violas"), low=HEAVY, lo=48, hi=59, less=8)
    s.line("Horns", 62, "ff G4/3 E4/1 | F4/1 D4/1 E4/2", vel=102)
    hooves(s, (62, 64), 1.12)
    bang(s, (62, 64), 1.1)
    s.beatbox("taiko", (62, 64), "9.6.7.6.9.6.7.77", crew=3)
    s.pad(["Violas", "Violins II"], 62, "C | G C", 55, 66, 90, art="~")
    s.hit("crash", 248, 112)
    s.hit("boom", 248, 104)
    s.timpani(248, "C3", 104)
    slam(s, 256, "C", 2.3, 110, 116, False, 2.4)
    s.hit("boom", 256, 110, length=2.4, fout=.3)
    s.stab(["Bass voices", "Tenors", "Altos", "Sopranos"], 256, "C", 46, 77, 2.3, 102, ">")
    s.roll(256, 2.4, (70, 114))
    s.thunder(256, 2.4, "C3", 84, 110)
    trill(s, "Piccolo", 256, 2.25, 91, 93, 88, 104, Q)
    trill(s, "Clarinet", 256, 2.25, 76, 77, 88, 104, Q)
    s.slide("slideup", 256.5, 1.7, 104, -5)
    s.slide("slidedown", 258.4, 1.55, 108, 7)
    slam(s, 260, "C", .9, 116, 120)
    s.hit("boom", 260, 116)
    s.hit("clownhorn", 260, 104, length=.8, rate=2 ** (-2 / 12), db=6)
