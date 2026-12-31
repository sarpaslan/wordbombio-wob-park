import songs_d_score as sd
from songs_f_tools import L, S, ladder, moo, oompah, picks, scale, trill, tune, yow

SEED = 21
LEVELS = {"Snare": 4, "Horns": 1.5, "Crowd": 3}
ROOMS = {}
MIX = {"mud": 1.5, "low": .5, "ceiling": -3.2}
G = 67
A = 69


def melody():
    t = sd.Lead()
    t.add(4, 1, 67)
    t.row(8, 1, [67, 79])
    t.row(12, 1, [67, 79])
    t.add(14, 1.5, 74)
    tune(t, 4, "abacabcd", G, "strut", close=True)
    tune(t, 12, "a", G, "strut")
    t.add(52 + L, S, 74, "drum")
    t.add(53 + L, S, 74, "drum")
    t.add(55, 1, 83, "drum")
    tune(t, 14, "b", G, "strut")
    t.add(60, 3, 76, "ride")
    tune(t, 16, "a", G, "strut")
    stairs(t, 68, [67, 69, 71, 72, 74, 76, 78, 79])
    tune(t, 18, "cd", G, "strut", close=True)
    t.add(80, 2, 67, "glide")
    t.add(82, 1, 72)
    t.add(83, 1, 69)
    t.add(84, 3, 67, "glide")
    t.add(88, 2, 69, "glide")
    t.add(90, 1, 74)
    t.add(91, 1, 72)
    t.add(92, 3, 71, "glide")
    t.add(96, 2, 72, "glide")
    t.add(98, 1, 76)
    t.add(99, 1, 74)
    t.add(100, 3, 72, "glide")
    t.add(104, 1, 69)
    t.add(105, 1, 66)
    t.add(106, 2, 67)
    t.row(108, 1, [74, 76, 78], "burst", .75)
    tune(t, 28, "abac", G, "strut")
    t.row(128, 4 / 3, [67, 79, 74])
    t.row(132, 1, [67, 74, 67, 74], "drum")
    tune(t, 34, "cd", G, "strut", close=True)
    t.row(144, 1, [67, 79, 74, 70, 72, 70, 67], length=.75)
    t.row(152, 1, [69, 78, 74, 70, 72, 70, 67], length=.75)
    t.row(160, 2, [67, 79, 74, 70], "tile", 1.5)
    t.row(168, 1, [72, 70], length=.75)
    t.add(174, 2, 76, "ride")
    tune(t, 44, "abaca", A, "strut")
    for i, p in enumerate((81, 76, 73, 76)):
        t.add(196 + i + L, S, p, "drum")
    tune(t, 50, "cd", A, "strut")
    stairs(t, 208, [69, 71, 73, 74, 76, 78, 80, 81])
    stairs(t, 212, [83, 81, 80, 78, 76, 74, 73, 71])
    t.row(216, 1, [76, 80, 83], "burst", .75)
    t.add(220, 3.5, 85, "ride")
    t.add(224, 2, 81, "glide")
    t.add(226, 1, 76)
    t.add(227, 1, 78)
    t.add(228, 1.5, 81, "burst")
    return t


def stairs(t, beat, pitches):
    for i, p in enumerate(pitches):
        t.add(beat + i // 2 + (L if i % 2 else 0), S if i % 2 else L, p, "step")


def score():
    hits = [(b, "timp") for b in (52, 53, 54)] + [(112, "crash"), (136, "crash")] + [(b, "slam") for b in (108, 109, 110)]
    hits += [(b, "timp") for b in (132, 133, 134, 135)] + [(143, "slam"), (173, "timp"), (174, "slam")]
    hits += [(b, "crash") for b in (176, 192, 208, 224)] + [(b, "timp") for b in (196, 197, 198, 199)] + [(b, "slam") for b in (216, 217, 218, 226, 227)] + [(220, "crash"), (228, "crash")]
    parts = [(0, "start"), (16, "tiny"), (48, "yard"), (80, "gossip"), (112, "barn"), (128, "lost"), (136, "found"), (144, "bull"), (170, "wake"), (176, "stampede"), (208, "climb"), (224, "end")]
    return sd.sheet("parade", "Barnyard Parade", [(0, 132), (176, 150)], 58, 2.2, melody(), hits, parts)


def play(s):
    s.harmony(0, "G | G | G | D7")
    s.harmony(4, "G | G | C | D7 | G | Em | A7 D7 | D7 G")
    s.harmony(12, "G | G | Em7 | C | G | G | A7 D7 | D7 G")
    s.harmony(20, "C | Am7 | F | G7 | C | F#dim7 | D7 G7 | D7")
    s.harmony(28, "G | Em7 | C | D7 | G | G | A7 D7 | D7 G")
    s.harmony(36, "Gm | Cm Gm | D7 Gm | Cm Gm | Gm | Gm/Bb | Cm Eb | E7")
    s.harmony(44, "A | F#m7 | D | E7 | A | A | B7 E7 | E7 A")
    s.harmony(52, "A/C# | E7 | E7 | E7 | A E7 | A")
    s.leadtrim = {"barn": 1, "found": 1, "stampede": 1.8, "climb": 1.8, "end": 1.2}
    start(s)
    tiny(s)
    yard(s)
    gossip(s)
    barn(s)
    lost(s)
    found(s)
    bull(s)
    wake(s)
    stampede(s)
    climb(s)
    end(s)


def scrub(s, bars, heat=1.0, shape=(1, 1)):
    s.beatbox("washboard", bars, "8..5.68..5.7 8..5.68.67.7", heat, step=S, shape=shape)


def start(s):
    s.part = "start"
    s.lead((0, 4), [("Kazoo", -1, 0), ("Banjo", 0, -4)], vel=80)
    scrub(s, (0, 1), 1.15)
    scrub(s, (1, 4), 1)
    s.beatbox("halfstomp", (0, 4), "6.....5.....", step=S)
    s.beatbox("wood", (0, 1), "....... 5.5...", .9, step=S)
    picks(s, "Tuba", 3, "- - G1", vel=74, role="bass")
    picks(s, "Tuba", 4, "- - - D2 - - G2 - - D2 - D2 | G2 - - D2 - - G2 - - D2 - - | G2 - - D2 - - D2 E2 F#2 G2 A2 B2", vel=78, to=96, role="bass")
    s.note("Tuba", 14.95, 1, 50, 100, "^", role="bass")
    s.comp(["Nylon guitar"] * 3, 2, s.ch(2, 4), 50, 66, [1, 3], 66, ".", .5)
    s.beatbox("cowbell", (3, 4), "..... . 5.5...", .8, step=S)


def tiny(s):
    s.part = "tiny"
    s.lead((4, 8), [("Kazoo", -1, 0), ("Banjo", 0, -2)], vel=82)
    s.lead((8, 12), [("Solo violin", 0, 0), ("Kazoo", -1, -2), ("Banjo", 0, -5)], vel=85)
    scrub(s, (4, 12), 1.05)
    s.beatbox("halfstomp", (4, 12), "6.....5.....", step=S)
    s.beatbox("fingersnap", (4, 12), "...5.....5..", step=S)
    bassline(s, 4, "G2 - - D2 - - G2 - - D2 - - | G2 - - D2 - - G2 - - B1 - - | C2 - - G1 - - C2 - - G1 - G#1 | A1 - - D2 - - D2 E2 F#2 G2 A2 B2>", 80)
    bassline(s, 8, "G2 - - D2 - - G2 - - F#2 - - | E2 - - B1 - - E2 - - B1 - - | A1 - - C#2 - - D2 - - A1 - - | D2 - - F#2 - - G2 D2 B1 G1 - -", 82)
    s.comp(["Nylon guitar"] * 3, 4, s.ch(4, 8), 50, 65, [1, 3], 68, ".", .5)
    s.comp(["Nylon guitar"] * 3, 8, s.ch(8, 12), 50, 65, [1, 3, (3 + L, -8)], 70, ".", .5)
    s.comp(["Violas", "Violins II"], 8, s.ch(8, 12), 55, 67, [1, 3], 60, "*", .5)
    s.beatbox("wood", (10, 12), "......5.56.. ............", .8, step=S)
    s.hit("tri", 16, 60)
    s.hit("tri", 32, 60)


def bassline(s, bar, text, vel, players=(("Tuba", 0, 0),), to=None):
    for player, octave, lift in players:
        picks(s, player, bar * 4, text, vel=vel + lift, octave=octave, role="bass", to=to, dur=.6)


def yard(s):
    s.part = "yard"
    lead = [("Clarinet", 0, 2), ("Violins I", 0, 0), ("Xylophone", 0, -8)]
    for a, b in ((12, 13), (14, 15), (16, 17), (18, 20)):
        s.lead((a, b), lead, vel=88)
    s.lead((13, 14), [("Oboe", 0, 6, "."), ("Xylophone", 0, 0), ("Violins I", 0, 0, "*")], vel=94)
    s.lead((15, 16), [("Horns", -1, 4), ("Violins I", 0, -2), ("Harmonica", 0, -4)], vel=88)
    s.lead((17, 18), [("Piccolo", 1, -2), ("Xylophone", 0, 0), ("Flute", 0, 0)], vel=90)
    scrub(s, (12, 20), .95)
    s.beatbox("bassdrum", (12, 20), "6.....5.....", .95, step=S)
    s.beatbox("kitside", (12, 20), "...5.....5.4", step=S)
    both = (("Tuba", 0, 0), ("Basses", 0, -8))
    bassline(s, 12, "G2 - - D2 - - G2 - - D2 - F#2 | G2 - - G2 - - G2 - - - - - | E2 - - B1 - - E2 - - D2 - - | C2 - - G1 - - C2 - - - - -", 84, both)
    bassline(s, 16, "G2 - - D2 - - G2 - - D2 - - | G2 - - D2 - - G2 - - B1 - - | A1 - - E2 - - D2 - - A1 - - | D2 - - F#2 - - G2 D2 B1 G1 - -", 86, both)
    for a, b in ((12, 13), (14, 15), (16, 20)):
        s.comp(["Banjo"] * 3, a, s.ch(a, b), 50, 66, [1, 3, (3 + L, -10)], 80, ".", .5)
        s.comp(["Violas", "Violins II"], a, s.ch(a, b), 55, 67, [1, 3], 66, "*", .5)
    for i, b in enumerate((52, 53, 54)):
        s.hit("bdrum", b, 88 + 5 * i)
        s.hit("kitsnare", b, 78 + 5 * i)
        s.hit("wood", b, 84 + 4 * i)
        s.stab(["Bassoon", "English horn", "Trumpets"], b, "G", 50, 64, .4, 86 + 4 * i, ".^")
    for b in (52 + S, 53 + S, 54 + S, 54 + L, 55):
        s.hit("wood", b, 70 if b < 55 else 92, rate=1.12)
    for b in (55, 55 + S):
        s.hit("guirohit", b, 70)
    moo(s, 60, "G2", 100, 1.36, less=-3)
    moo(s, 60, "G2", 88, 1.36, root=54, side=.3, less=-3)
    s.hit("cowbell", 63, 96, db=3)
    s.hit("cowbell", 63 + L, 76, db=3)
    s.pad(["Celli", "Violas"], 15, "C", 48, 60, 60)
    picks(s, "Piccolo", 64, "- - - - D7 C7 - - - D7 C7 -", vel=66, role="fill")
    picks(s, "Piccolo", 72, "- - - - E7 D7 - - - - A6 -", vel=66, role="fill")
    s.beatbox("shakup", (16, 20), "...4.4...4.4", .9, step=S)
    s.line("Bassoon", 16, "mf r/2 B3/1 G3/1 | D4/2 B3/1 G3/1 | C#4/1 E4/1 F#4/1 D4/1 | C4/1 A3/1 G3/2", vel=70)
    s.line("Trombones", 18, "mf r/2 r/1 A3/1 | C4/1 F#3/1 G3/1 r/1", vel=74, art=".")
    s.roll(79, 1, (30, 70))
    s.hit("tri", 48, 66)
    s.hit("tri", 64, 66)


def gossip(s):
    s.part = "gossip"
    s.lead((20, 27), [("Trumpets", 0, 0), ("Violins I", 0, 2), ("Horns", -1, -6)], vel=84)
    s.lead((27, 28), [("Trumpets", 0, 0), ("Violins I", 0, 2), ("Xylophone", 0, 0)], vel=96)
    low = [("Tuba", 34, -2), ("Basses", 28, 0, )]
    s.bass(low, 20, s.ch(20, 26), [(0, .7), (2, .7)], 74, ".", walk=(1,))
    s.bass(low, 26, s.ch(26, 27), [(0, .7), (2, .7)], 74, ".")
    s.comp(["Violas", "Violas", "Violins II"], 20, s.ch(20, 27), 52, 65, [1, 3], 70, "*", .5)
    s.beatbox("shakdn", (20, 27), "...5.....5..", step=S)
    s.beatbox("brush", (20, 27), "5..3.45..3.4", .9, step=S)
    s.beatbox("bassdrum", (20, 27), "4.....3.....", step=S)
    old, young = "Oboe", "Clarinet"
    picks(s, young, 80, "- - - - - G5 C6 B5 C6 - A5 -", vel=72)
    picks(s, young, 84, "C6 - C6 B5 C6 - - - - - - -", vel=74)
    picks(s, old, 84, "- - - - - - A5 G5 A5 - - -", vel=72)
    picks(s, young, 88, "- - - - - A5 C6 A5 C6 - F5 -", vel=74)
    picks(s, young, 92, "D6 - D6 C6 D6 - - - - - - -", vel=78)
    picks(s, old, 92, "- - - - - - B5 A5 B5 - - -", vel=76)
    picks(s, young, 96, "- - - - - G5 C6 B5 C6 - E6 -", vel=78)
    picks(s, old, 96, "- - - - - E5 G5 F5 G5 - G5 -", vel=74)
    picks(s, young, 100, "Eb6 - C6 Eb6 - C6 Eb6 - - - - -", vel=82)
    picks(s, old, 100, "- A5 - - A5 - A5 - - - - -", vel=80)
    picks(s, young, 104, "- D6 C6 A5 - F#5 - D6 B5 G5 - F5", vel=84, to=70)
    picks(s, old, 104, "- A5 F#5 D5 - C5 - B5 G5 F5 - D5", vel=80, to=66)
    s.line("Celli", 20, "mp E3/4 | G3/3 r/1 | F3/4 | D3/3 r/1 | E3/2 G3/2 | A3/3 r/1 | F#3/2 F3/2", vel=60)
    s.hit("clownhorn", 87, 88, db=5)
    s.hit("clownhorn", 95, 90, rate=.89, db=5)
    s.hit("clownhorn", 103, 90, length=.6, db=6)
    s.hit("clownhorn", 103 + L, 98, rate=1.19, db=7)
    for i, b in enumerate((108, 109, 110)):
        s.hit("bdrum", b, 92 + 6 * i)
        s.hit("wood", b, 88 + 5 * i, rate=.7)
        s.hit("halfstomp", b, 90 + 5 * i)
        s.stab(["Tuba", "Trombones", "Trombones", "Violas", "Violins II"], b, "D7", 36, 64, .4, 80 + 8 * i, ".^")
    s.roll(110.5, 1.5, (34, 92))
    s.hit("surge", 112, 84, 3, at_peak=True)
    s.rip("horns", 112, "G4", 92)
    s.runup([("Violins II", 0), ("Clarinet", 0), ("Flute", 0)], 112, "G A B C D E F#", 67, 78, S / 2 * 1.0, 70, 96)


def march(s, bars, vel=1.0):
    s.beatbox("snare", bars, "8.57.57.5676 8.57.57.7888", vel, step=S, crew=3)
    s.beatbox("bdrum", bars, "8.....7.....", vel, step=S)
    s.beatbox("handcymbal", bars, "6.....5.....", vel, step=S)
    s.beatbox("tamb", bars, "...5.....5..", vel, step=S)


def barn(s):
    s.part = "barn"
    s.lead((28, 32), [("Trumpets", 0, 2), ("Violins I", 0, 0), ("Flute", 1, -4), ("Glockenspiel", 1, -7)], vel=94)
    s.line("Horns", 28, "f D4/2 G4/1 E4/1 | D4/3 r/1 | E4/2 A4/1 G4/1 | F#4/3 r/1", vel=90)
    s.line("Celli", 28, "f D3/2 G3/1 E3/1 | D3/3 r/1 | E3/2 A3/1 G3/1 | F#3/3 r/1", vel=80)
    both = (("Tuba", 0, 0), ("Basses", 0, 0), ("Contrabassoon", 0, -6))
    bassline(s, 28, "G2 - - D2 - - G2 - - F#2 - - | E2 - - B1 - - E2 - - D2 - - | C2 - - G1 - - C2 - - C2 - C#2 | D2 - - A1 - - D2 - - D2 E2 F#2", 88, both)
    s.comp(["Trombones", "Trombones", "Violas"], 28, s.ch(28, 32), 47, 59, [1, 3, (3 + L, -12)], 80, ".", .5)
    s.comp(["Banjo"] * 3, 28, s.ch(28, 32), 50, 64, [1, 3], 80, ".", .5)
    picks(s, "Piccolo", 116, "- - - - - - - - - D7 E7 D7", vel=80, role="fill")
    picks(s, "Piccolo", 124, "- - - - - - A6 - A6 B6 C7 A6", vel=82, role="fill")
    picks(s, "Clarinet", 116, "- - - - - - - - - B5 C6 B5", vel=80, role="fill")
    picks(s, "Clarinet", 124, "- - - - - - F#5 - F#5 G5 A5 F#5", vel=82, role="fill")
    march(s, (28, 32))
    s.hit("crash", 112, 112)
    s.hit("boom", 112, 100)
    s.hit("crash", 120, 84)
    s.timpani(112, "G2", 100)
    s.timpani(115, "D3", 84)
    s.timpani(120, "C3", 90)
    s.timpani(124, "D3", 92)
    s.shout("hey", 123, 84)


def lost(s):
    s.part = "lost"
    s.odd.append((128, 132))
    s.lead((32, 33), [("Trumpets", 0, 0), ("Violins I", 0, 0), ("Xylophone", 0, -2)], vel=96)
    s.lead((33, 34), [("Tuba", -2, 6, "^"), ("Bassoon", -1, 4, "^"), ("Contrabassoon", -2, 2, "^")], vel=104)
    for i in range(3):
        b = 128 + i * 4 / 3
        s.hit("snare", b, 90 - 10 * i, crew=3)
        s.hit("handcymbal", b + L, 78 - 6 * i)
        s.stab(["Trombones", "Trombones", "Trombones"], b + S, ("G", "C#dim7", "F#dim7")[i], 50, 64, .4, 92 - 6 * i, ".")
    picks(s, "Clarinet", 128, "G5 Ab5 G5 F#5 F5 E5 Eb5 D5 C#5 C5 B4 Bb4", vel=84, to=58)
    picks(s, "Piccolo", 128, "- D7 - - C#7 - - - C7 - - -", vel=78, to=60)
    picks(s, "Violins II", 128, "D5 - - D5 - C#5 - C5 - - B4 -", vel=80, to=56, art="*")
    s.fall(130 + L, "C4", 108, 1.3)
    s.hit("ratchetcrank", 131, 70)
    s.hit("boiler", 131 + S, 78)
    s.hit("springhit", 130, 74)
    s.shout("ugh", 131 + L, 70)
    for i, b in enumerate((132, 133, 134, 135)):
        s.hit("bdrum", b, 104 if i % 2 == 0 else 94)
        s.hit("halfstomp", b, 100, crew=2)
        s.timpani(b, "G2" if i % 2 == 0 else "D3", 96, ring=.5)
    s.beatbox("washboard", (33.5, 34), "7..5.6", step=S)
    s.roll(135, 1, (30, 90))
    s.runup([("Violins II", 0), ("Clarinet", 0)], 136, "A B C# D E F# G", 69, 78, S / 2, 70, 96)


def found(s):
    s.part = "found"
    s.lead((34, 36), [("Trumpets", 0, 2), ("Violins I", 0, 0), ("Flute", 1, -4), ("Glockenspiel", 1, -7)], vel=96)
    s.line("Horns", 34, "ff E4/1 C#4/1 D4/2 | C4/1 A3/1 G3/1 r/1", vel=94)
    both = (("Tuba", 0, 0), ("Basses", 0, 0), ("Contrabassoon", 0, -6))
    bassline(s, 34, "A1 - - E2 - - D2 - - A1 - - | D2 - - F#2 - - G2 - - G1 - -", 94, both)
    s.comp(["Trombones", "Trombones", "Violas"], 34, s.ch(34, 36), 50, 62, [1, (2, -4)], 88, ".", .5)
    march(s, (34, 35.5))
    s.hit("crash", 136, 110)
    s.timpani(136, "A2", 96)
    s.stab(["Trombones", "Trombones", "Trombones", "Violas", "Violins II"], 143, "G", 47, 64, .4, 100, ".^")
    s.hit("choke", 143, 100)
    s.hit("bdrum", 143, 106)
    s.timpani(143, "G2", 100, ring=.5)


def bull(s):
    s.part = "bull"
    s.lead((36, 40), [("Violins I", 0, 0, "*"), ("Bassoon", -1, 0, "."), ("Harp", 0, -4)], vel=68)
    s.lead((40, 42), [("Hand chimes", 0, 0), ("Celesta", 0, 0), ("Harp", 0, -6)], vel=66)
    s.lead((42, 43), [("Violins I", 0, 0, "*"), ("Bassoon", -1, 0, "."), ("Harp", 0, -4)], vel=60)
    picks(s, "Basses", 144, "G2* - - - - - D2* - - - - - | C2* - - - - - G1* - - - - - | D2* - - - - - G2* - - - - - | C2* - - - - - G1* - - - - -", vel=62, role="bass")
    picks(s, "Celli", 144, "- - - Bb2* - - - - - Bb2* - - | - - - Eb3* - - - - - - - - | - - - C3* - - - - - Bb2* - - | - - - Eb3* - - - - - - - -", vel=56)
    s.beatbox("wood", (36, 39), "3...........", .7, step=S)
    s.hit("tri", 144, 44)
    s.note("Contrabassoon", 158.95, 1.9, 31, 44, "", role="bass", curve=[(0, 40), (.7, 88), (1, 60)])
    s.beatbox("ratchetcrank", (39.8, 40.15), "111", .9, step=S)
    s.slide("slidedown", 161, .9, 40)
    s.pad(["Celli", "Violas", "Violins II"], 40, s.ch(40, 42), 46, 62, 36)
    s.bass([("Basses", 28, 0)], 40, s.ch(40, 42), [(0, 2)], 44, "*")
    s.line("Clarinet", 41, "pp r/3 F4/1 | Eb4/1 G4/1 r/2", vel=44)


def wake(s):
    s.part = "wake"
    s.lead((43, 44), [("Horns", -1, 4), ("Trumpets", 0, 4), ("Violins I", 0, 2, "~")], vel=96)
    s.hit("clownhorn", 170, 106, db=9)
    for b, v in ((173, 84), (173 + L, 92)):
        for player, pitch in (("Contrabassoon", 28), ("Tuba", 40), ("Bassoon", 40), ("Basses", 28)):
            s.note(player, b, .3, pitch, v, ".^", role="bass")
        s.timpani(b, "E3", v)
        s.hit("bdrum", b, v)
    s.hit("boom", 174, 108)
    s.hit("taiko", 174, 104, crew=4)
    s.timpani(174, "E3", 104)
    s.stab(["Trombones", "Trombones", "Trombones"], 174, "E7", 47, 64, 1.7, 92, ">")
    s.cluster(["Violas", "Violins II"], 174, 2, 56, 64, 70, 104)
    for player in ("Tuba", "Basses", "Contrabassoon"):
        s.note(player, 174, 1.8, 40 if player == "Tuba" else 28, 84, "^", role="bass", to=108)
    s.thunder(174, 2, "E3", 70, 104)
    s.roll(174, 2, (50, 104))
    s.hit("surge", 176, 88, 2, at_peak=True)
    s.runup([("Violins II", 0), ("Clarinet", 0), ("Flute", 0)], 176, "E F# G# A B C# D", 64, 80, S / 2, 76, 104)


def rush(s, bars, vel=1.0):
    s.beatbox("taiko", bars, "9..7..8..7..", vel, step=S, crew=3)
    s.beatbox("taikostick", bars, "..5..5..5.55", vel, step=S)
    s.beatbox("snare", bars, "7.48.47.4856 7.48.47.4888", vel, step=S, crew=3)
    s.beatbox("kick", bars, "8.....8.....", vel, step=S)
    s.beatbox("handcymbal", bars, "...6.....6..", vel, step=S)
    s.beatbox("sleigh", bars, "5.35.35.35.3", vel, step=S)


def stampede(s):
    s.part = "stampede"
    lead = [("Trumpets", 0, 3), ("Violins I", 0, 1), ("Flute", 1, -2), ("Glockenspiel", 1, -9)]
    s.lead((44, 49), lead, vel=102)
    s.lead((49, 50), [("Xylophone", 0, 2), ("Trumpets", 0, 0, "."), ("Piccolo", 1, -4)], vel=102)
    s.lead((50, 52), lead, vel=104)
    horn = "ff E4/2 A4/1 F#4/1 | E4/3 r/1 | F#4/2 B4/1 A4/1 | G#4/3 r/1 | A4/2 C#5/1 B4/1 | A4/3 r/1 | F#4/1 D#4/1 E4/2 | D4/1 B3/1 A3/2"
    s.line("Horns", 44, horn, vel=98)
    s.line("Celli", 44, horn, vel=84, octave=-1)
    both = (("Tuba", 0, 0), ("Basses", 0, 0), ("Contrabassoon", 0, -6))
    bassline(s, 44, "A1 - A1 E2 - E2 A1 - A1 G#1 - G#1 | F#1 - F#1 C#2 - C#2 F#1 - F#1 E1 - E1 | D2 - D2 A1 - A1 D2 - D2 D2 - D#2 | E2 - E2 B1 - B1 E2 - E2 - - -", 96, both)
    bassline(s, 48, "A1 - A1 E2 - E2 A1 - A1 E2 - E2 | A1 - - A1 - - A1 - - A1 - - | B1 - B1 F#2 - F#2 E2 - E2 B1 - B1 | E2 - E2 G#1 - G#1 A1 - A1 E2 - A1", 98, both)
    s.comp(["Trombones", "Trombones", "Violas"], 44, s.ch(44, 47), 48, 60, [1, 3, (3 + L, -10)], 86, ".", .5)
    s.comp(["Trombones", "Trombones", "Violas"], 47, s.ch(47, 48), 48, 60, [1, 2], 90, ".", .5)
    s.comp(["Trombones", "Trombones", "Violas"], 48, s.ch(48, 51), 48, 60, [1, 3, (3 + L, -10)], 88, ".", .5)
    s.comp(["Trombones", "Trombones", "Violas"], 51, s.ch(51, 52), 48, 60, [1, 2], 90, ".", .5)
    s.drive("Violins II", 44, s.ch(44, 47), 57, [0, None, 1, 2, None, 1, 0, None, 1, 2, 1, 0], 74, step=S)
    s.choir(48, s.ch(48, 49), 86)
    s.pad(["Violas", "Violins II"], 44, s.ch(44, 47), 57, 66, 80, art="~")
    s.pad(["Violas", "Violins II"], 48, s.ch(48, 49), 57, 66, 84, art="~")
    s.pad(["Violas", "Violins II"], 50, "B E7 | E7 A", 56, 66, 84, art="~")
    for beat, top in ((186, "B D F# A"), (202, "E G# B D")):
        ladder(s, [("Xylophone", 1, 0), ("Piccolo", 1, -6)], beat + 1, scale(top, 66, 90)[:6], S, 84, 100)
    s.rip("trombones", 192, "A3", 108)
    s.rip("horns", 176, "A4", 100)
    s.choir(50, "B E7 | E7 A", 86, swell=10)
    rush(s, (44, 47.75))
    rush(s, (48, 49), 1.02)
    rush(s, (50, 51.5), 1.04)
    for b, v in ((176, 116), (192, 108)):
        s.hit("crash", b, v)
        s.hit("boom", b, v - 6)
        s.timpani(b, "A2", 104)
    for b, name in ((180, "F#2"), (184, "D3"), (188, "E3"), (200, "B2"), (202, "E3"), (206, "A2")):
        s.timpani(b, name, 96)
    s.shout("hey", 183, 92)
    s.hit("clownhorn", 191 + S, 100, length=.55, db=10)
    moo(s, 206, "E2", 108, 1.1, root=54, side=.2, less=-6)
    picks(s, "Piccolo", 180, "- - - - - - - - - E7 F#7 E7", vel=84, role="fill")
    picks(s, "Piccolo", 188, "- - - - - - B6 - B6 C#7 D7 B6", vel=86, role="fill")
    for i, b in enumerate((196, 197, 198, 199)):
        s.timpani(b, "A2" if i % 2 == 0 else "E3", 104, ring=.6)
        s.hit("taiko", b, 108, crew=4)
        s.hit("boom", b, 88)
        s.stab(["Tuba", "Trombones", "Trombones", "Horns"], b, "A", 40, 64, .35, 96, ".^")
        s.hit("cowbell", b + L, 80)
        s.beatbox("wood", (49 + i / 4, 49.25 + i / 4), ".76", step=S)


def climb(s):
    s.part = "climb"
    s.lead((52, 54), [("Xylophone", 0, 2), ("Violins I", 0, 0), ("Piccolo", 1, -4), ("Trumpets", 0, -2)], vel=102)
    s.lead((54, 55), [("Trumpets", 0, 4), ("Violins I", 0, 2), ("Xylophone", 0, 0)], vel=106)
    s.lead((55, 56), [("Trumpets", 0, 4), ("Violins I", 0, 4, "~"), ("Flute", 1, -4)], vel=106)
    both = (("Tuba", 0, 0), ("Basses", 0, 0), ("Contrabassoon", 0, -6))
    bassline(s, 52, "C#2 - C#2 A1 - A1 C#2 - C#2 A1 - A1 | E2 - E2 B1 - B1 E2 - E2 B1 - B1 | E2 - - E2 - - E2 - - - - -", 98, both)
    s.comp(["Trombones", "Trombones", "Horns", "Horns"], 52, s.ch(52, 54), 50, 66, [0, 1, 2, 3], 88, ".", .5)
    rush(s, (52, 54))
    s.hit("crash", 208, 106)
    s.timpani(208, "C#3", 96)
    s.timpani(212, "E3", 96)
    for i, b in enumerate((216, 217, 218)):
        s.stab(["Trombones", "Trombones", "Trombones", "Horns", "Violas", "Violins II"], b, "E7", 47, 68, .4, 98 + 4 * i, ".^")
        s.hit("bdrum", b, 104 + 4 * i)
        s.hit("taiko", b, 104 + 4 * i, crew=4)
        s.hit("choke", b, 92 + 6 * i)
        s.timpani(b, "E3", 100, ring=.6)
    s.roll(218.5, 1.5, (50, 104))
    s.odd.append((220, 224))
    s.hit("crash", 220, 112)
    s.hit("boom", 220, 104)
    s.pad(["Tuba", "Trombones", "Trombones", "Trombones", "Horns", "Horns"], 55, "E7", 40, 68, 92, 14)
    s.choir(55, "E7", 92, swell=16)
    s.note("Basses", 220, 4, 28, 92, role="bass", to=108)
    s.thunder(220, 4, "E3", 80, 108)
    s.roll(220, 4, (56, 98))
    trill(s, "Piccolo", 220, 3, 88, 90, 80, 96)
    trill(s, "Clarinet", 220, 3, 80, 81, 80, 96)
    s.runup([("Violins II", 0), ("Clarinet", 0), ("Flute", 0)], 224, "E F# G# A B C# D", 64, 80, S / 2, 84, 108)
    s.hit("surge", 224, 88, 3, at_peak=True)


def end(s):
    s.part = "end"
    s.lead((56, 58), [("Trumpets", 0, 4), ("Violins I", 0, 2), ("Flute", 1, 0), ("Glockenspiel", 1, -10)], vel=106)
    full = ["Tuba", "Trombones", "Trombones", "Trombones", "Horns", "Horns", "Violas", "Violins II"]
    for b, name, d, v in ((224, "A", 1.7, 104), (226, "E7", .5, 100), (227, "E7", .5, 104), (228, "A", 1.2, 112)):
        s.stab(full, b, name, 37, 66, d, v, "^" if d > 1 else ".^")
        s.shout_choir(b, name, v)
        root = 33 if name == "A" else 28
        for player in ("Basses", "Contrabassoon"):
            s.note(player, b, d, root, v, "^" if d > 1 else ".^", role="bass")
        s.hit("bdrum", b, v + 4)
        s.hit("taiko", b, v, crew=4)
        s.timpani(b, "A2" if name == "A" else "E3", v, ring=.8)
    s.hit("crash", 224, 116)
    s.hit("boom", 224, 108)
    s.hit("choke", 226, 96)
    s.hit("choke", 227, 100)
    s.hit("crash", 228, 118, length=1.6, fout=.3)
    s.hit("boom", 228, 112)
    s.hit("clownhorn", 230, 104, length=.6, db=8)
    s.hit("clownhorn", 231, 96, length=.8, rate=1.19, db=8)
