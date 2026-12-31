from rpp import eq4, hplp
from songs_b_band import Part, Song

ST, A, W, D, R, T, END = 0, 4, 12, 24, 28, 36, 38
SECTIONS = [(ST, "state"), (A, "A"), (W, "waltz1"), (W + 6, "waltz2"), (D, "mist"), (R, "return"), (T, "tail")]
KEY = 3
CH_ST = "Cm | Cm | Fm7 | Fm7"
CH_A = "Cm | Cm/B | Cm7/Bb | F/A | Abmaj7 | Fm7 | G7s | G7s"
CH_W1 = "Cm | Cm | Fm | Fm6 | Abmaj7 | Fm7 | G7 | G7"
CH_W2 = "Abmaj7 | Abmaj7 | Dbmaj7 | Dbmaj7 | Am7b5 | D7 | G7b9 | G7b9"
CH_R = "Cm | Cm/Eb | Fm7 | Dbmaj7 | Abmaj7 | Fm7 | G7s | G7s"
WALTZ = "Eb5/4 G5/2 | Ab5/4 Bb5/2 | C6/3 D6/1.5 Eb6/1.5 | D6/5 r/1"
HOOKW = "C5/1 C6/1 G5/1 Eb5/1 F5/.5 Eb5/.5 C5/1"


def build():
    s = Song("music_night", 88, END, [
        Part("Bass pizz", dict(pluck="upright"), db=2, room=-18, fx=[hplp(32, 5000)], ring=.16, width=0),
        Part("Basses", dict(long="cb"), db=-6, pan=.1, room=-14, fx=[hplp(30, 5000)], width=.4),
        Part("Celli", dict(long="vc", short="vcspic", pluck="vcpizz"), db=-3, pan=.25, room=-11, fx=[hplp(60, 9000)], ring=.35, bite=-12),
        Part("Violas", dict(long="vla", short="vlaspic", pluck="vlapizz"), db=-4, pan=.14, room=-10, fx=[hplp(120, 11000)], ring=.3),
        Part("Violins", dict(long="vln", short="vlnspic", pluck="vlnpizz"), db=-3, pan=-.26, room=-9, fx=[hplp(180, 13000)], ring=.3, bite=-12),
        Part("Tremolo", dict(long="vlntrem"), db=-12, pan=-.1, room=-6, fx=[hplp(250, 10000)], width=1),
        Part("Low tremolo", dict(long="vctrem"), db=-12, pan=.2, room=-8, fx=[hplp(60, 6000)]),
        Part("Bassoon", dict(long="bsn", short="bsnstac"), db=0, pan=.12, room=-10, fx=[hplp(65, 9500)], width=.5),
        Part("Clarinet", dict(long="clar", short="clarstac"), db=0, pan=-.12, room=-10, fx=[hplp(120, 12000)], width=.5),
        Part("Oboe", dict(long="oboe", short="oboestac"), db=-2, pan=.05, room=-10, fx=[hplp(200, 12000)], width=.5),
        Part("Flute", dict(long="flute", short="flutestac"), db=-1, pan=-.05, room=-9, fx=[hplp(220, 13000)], width=.5),
        Part("Muted trumpet", dict(long="tptmute"), db=0, pan=.2, room=-10, fx=[hplp(230, 10000)], width=.4),
        Part("Horn", dict(long="hornsec"), db=-7, pan=-.22, room=-8, fx=[hplp(80, 7000)], width=.6),
        Part("Celesta", dict(pluck="celesta"), db=-6, pan=-.34, room=-7, fx=[hplp(250, 13000)], ring=.9),
        Part("Harp", dict(pluck="harp"), db=-6, pan=-.4, room=-8, fx=[hplp(65, 12000)], ring=1.1),
        Part("Timpani", {}, db=-8, pan=.05, room=-10, fx=[hplp(35, 5000)]),
        Part("Percussion", {}, db=-8, pan=-.2, room=-9, fx=[hplp(60, 15000)]),
    ], seed=31, swing=.5, grid=.25, hall=(2.3, 4800, 26, 220), master=[hplp(30, 17500), eq4(low=-1, f1=90, highmid=2, f2=1800, f3=5000, high=4)])

    s.hook(ST, "a", [("Bassoon", -2, 90, "")], KEY, True)
    s.hook(ST + 1, "b", [("Bassoon", -2, 86, "")], KEY, True)
    s.hook(ST + 2, "a", [("Clarinet", -1, 86, "")], KEY, True)
    s.hook(ST + 3, "b", [("Clarinet", -1, 84, "", "head"), ("Bassoon", -2, 84, "", "tail")], KEY, True)
    s.hook(ST + 1, "b", [("Celesta", 0, 54, "*", "last")], KEY, True)
    s.hook(ST + 3, "b", [("Celesta", 0, 56, "*", "last")], KEY, True)
    s.line("Bass pizz", ST, "C2/1 Db2/.5 C2/1.5 Db2/1 | C2/.5 Db2/.5 C2/1 Db2/.5 C2./.5 G1/1 | F1/1 C2/.5 F1/1.5 F2./1 | F1/1 r/.5 F2./.5 Ab1/1 G1/1", 80, role="bass", slur=False)
    s.comp("Violas", ST, CH_ST, 55, 69, 2, [(.5, 0), (2.5, 0), (4.5, 0), (6.5, -4), (7.0, -8)], 54, art="*")
    s.grid16("Percussion", "wood", (ST, ST + 4), "....2.......3... ....2.....2.3...")
    s.line("Tremolo", ST + 2, "C6/4 | C6/4", 42, role="pad", shape=(-4, 8))
    s.hit("Percussion", "tri", 0, 40)

    s.hook(A, "a", [("Clarinet", -1, 86, "")], KEY, True)
    s.hook(A + 1, "b", [("Clarinet", -1, 86, "")], KEY, True)
    s.hook(A + 2, "a", [("Violins", 0, 98, "*"), ("Celli", -1, 88, "*")], KEY, True)
    s.hook(A + 3, "b", [("Violins", 0, 98, "*", "head"), ("Celli", -1, 86, "*", "head"), ("Oboe", 0, 86, "", "tail")], KEY, True)
    s.hook(A + 4, "a", [("Oboe", 0, 84, "")], KEY, True)
    s.hook(A + 5, "b", [("Oboe", 0, 84, "", "head"), ("Bassoon", -1, 82, "", "tail")], KEY, True)
    s.hook(A + 6, "e", [("Flute", 0, 88, ""), ("Clarinet", -1, 82, "")], KEY, True)
    s.hook(A + 7, "f", [("Flute", 0, 86, "", "head"), ("Clarinet", -1, 82, "", "all")], KEY, True)
    s.hook(A + 7, "f", [("Celesta", 0, 62, "*", "last")], KEY, True)
    s.line("Bassoon", A, "C3/3 G2/1 | B2/3 G2/1 | Bb2/3 G2/1 | A2/2 C3/1 r/1", 58, role="counter")
    s.line("Celli", A + 4, "Eb3/2 G3/1 Ab3/1 | C4/2 Ab3/1 F3/1 | G3/1.5 F3/.5 B3/2 | D4/1.5 F3/.5 G3/2", 72, role="counter", shape=(0, 8))
    s.line("Bass pizz", A, "C2/1.5 C2./.5 G1/1.5 G1./.5 | B1/1.5 B1./.5 G1/2 | Bb1/1.5 Bb1./.5 G1/1.5 G1./.5 | A1/1.5 A1./.5 C2/1 A1/1 | Ab1/1.5 Ab1./.5 Eb2/1.5 C2./.5 | F1/1.5 F1./.5 C2/1 F#1/1 | G1/1.5 G1./.5 B1/1.5 G1./.5 | G1/1 F2./1 G2./1 B1/1",
           84, role="bass", slur=False)
    s.comp("Violas", A, CH_A, 55, 69, 3, [(.5, 0), (1.5, -6), (2.5, 0), (4.5, 0), (6.5, 0), (7.5, -6)], 56, art="*")
    s.comp("Violins", A, "Cm | Cm/B", 65, 77, 2, [(1.0, 0), (3.0, 0)], 50, art="*")
    s.arp("Harp", A + 4, "Abmaj7 | Fm7 | G7s | G7s", 56, 75, 4, .5, [0, None, 2, 1, 3, None, 2, None], 56)
    s.pad(["Tremolo"], A + 6, "G7s | G7s", 79, 84, 46, shape=(0, 14))
    s.grid16("Percussion", "wood", (A, A + 8), "....3.......3... ....3.....2.3..2")
    s.grid16("Percussion", "trimute", (A + 4, A + 8), "......3......... ......3.......2.")
    s.timp("Timpani", (A + 6) * 4, "G2", 52)
    s.timp("Timpani", (A + 7) * 4 + 2, "G2", 48, roll=2)
    s.swell("Percussion", W * 4, 3, 50)

    s.meter = 3
    s.line("Flute", W, WALTZ, 82)
    s.line("Clarinet", W, "C5/4 Eb5/2 | F5/4 G5/2 | Ab5/3 G5/1.5 C5/1.5 | B4/5 r/1", 62, role="counter")
    s.line("Bass pizz", W, "C2/3 G1/3 | F1/3 C2/3 | Ab1/3 F1/3 | G1/3 D2/2 G1/1 | Ab1/3 Eb2/3 | Db2/3 Ab1/3 | A1/3 D2/3 | G1/3 D2/2 B1/1", 82, role="bass", slur=False)
    s.comp("Violas", W, CH_W1, 57, 71, 3, [(.97, 0), (1.98, -7)], 56, art="*")
    s.comp("Violas", W + 6, CH_W2, 57, 71, 3, [(.97, 0), (1.98, -7)], 62, art="*")
    s.line("Celesta", W, f"r/6 | r/6 | r/12 | r/3 r/3 | {HOOKW}", 58, role="theme", slur=False)
    s.line("Bassoon", W + 1.5, "C3./1 C4./1 G3./1 Eb3./1 F3./.5 Eb3./.5 C3./1", 74, role="theme", slur=False)
    s.line("Bassoon", W + 4.5, "D3./1 B3./1 G3./1 Eb3./1 F3./.5 Eb3./.5 D3./1", 74, role="theme", slur=False)
    s.line("Violins", W + 6, WALTZ, 86, shape=(0, 10))
    s.line("Oboe", W + 6, WALTZ, 72, up=-1, role="double", shape=(0, 10))
    s.line("Celli", W + 6, "C4/3 G3/1.5 C4/1.5 | F4/3 Eb4/1 Db4/2 | C4/3 A3/1.5 F#3/1.5 | F3/2 B3/2 D4/2", 76, role="counter", shape=(0, 10))
    s.line("Horn", W + 6, "Eb3/6 | F3/6 | Eb3/3 F#3/3 | G3/6", 56, role="pad", shape=(0, 12))
    s.arp("Harp", W + 6, CH_W2, 58, 80, 4, .5, [0, 1, 2, 3, 2, 1], 56, shape=(0, 10))
    s.themes += [(W, "Flute", "rise", "waltz"), (W + 6, "Violins", "rise", "waltz")]
    for b in range(16):
        s.hit("Percussion", "trimute" if b % 2 else "tri", W * 4 + b * 3 + (2 if b % 2 else 0), 26 if b % 2 else 20)
        if b >= 8:
            s.hit("Percussion", "tamb", W * 4 + b * 3 + 1, 34)
    s.timp("Timpani", (W + 6) * 4, "Ab2", 58)
    s.timp("Timpani", (W + 7.5) * 4, "Db3", 58)
    s.timp("Timpani", (W + 10.5) * 4, "G2", 62, roll=5)
    s.swell("Percussion", (W + 6) * 4, 3, 56)
    s.meter = 4

    s.line("Low tremolo", D, "C3/4 | Db3/4 | B2/4 | G2/2 r/2", 60, role="pad", shape=(0, 6))
    s.line("Basses", D, "C2/4 | Db2/4 | B1/4 | r/4", 58, role="bass")
    s.line("Tremolo", D, "r/2 G5/2 | r/2 Ab5/2 | D6/4 | B5/2 r/2", 50, role="pad", shape=(0, 12))
    s.hook(D, "a", [("Bassoon", -2, 78, "", "tail")], KEY, True)
    s.hook(D + .5, "a", [("Clarinet", -1, 70, "", "last")], KEY, True)
    s.hook(D + 1, "a", [("Bassoon", -2, 80, "", "tail")], KEY, True)
    s.hook(D + 1.5, "a", [("Oboe", 0, 70, "", "last")], KEY, True)
    s.line("Celesta", D, "r/1 G5/.5 Ab5/.5 G5/2 | r/1 F5/.5 Ab5/.5 F5/2 | r/4 | r/4", 54, role="color", slur=False)
    s.line("Clarinet", D + 2, "r/1 F4/.5 Ab4/.5 B4/1 D5/1 | F5./.5 D5./.5 B4./.5 Ab4./.5 r/2", 74, role="counter", shape=(0, 8))
    s.line("Celli", D + 3, "r/2 G2*/.5 Ab2*/.5 B2*/.5 r/.5", 76, slur=False)
    s.line("Bass pizz", D + 3, "G1/1 r/3", 78, role="bass")
    s.hit("Percussion", "gong", D * 4, 34)
    s.timp("Timpani", D * 4, "C3", 44, roll=4)
    s.hit("Percussion", "wood", D * 4 + 14.5, 46)
    s.hit("Percussion", "wood", D * 4 + 15, 52)

    for bar, kind in enumerate("ababab"):
        s.hook(R + bar, kind, [("Muted trumpet", -1, 92 + bar, "")], KEY, True)
    s.hook(R + 6, "e", [("Muted trumpet", -1, 98, ""), ("Flute", 0, 82, "")], KEY, True)
    s.hook(R + 7, "f", [("Muted trumpet", -1, 96, ""), ("Flute", 0, 80, "")], KEY, True)
    for bar in (0, 2, 4, 6):
        s.hook(R + bar, "e" if bar == 6 else "a", [("Violins", 0, 74, "*", "head")], KEY, True)
    s.hook(R + 1.5, "a", [("Clarinet", 0, 68, "", "head")], KEY, True)
    s.hook(R + 3.5, "a", [("Clarinet", 0, 70, "", "head")], KEY, True)
    s.rise(R, "Celli", -2, 72, "^", KEY, True, shape=(0, 8), role="counter")
    s.rise(R, "Horn", -2, 60, "", KEY, True, under=True, shape=(0, 10), role="counter")
    s.line("Bass pizz", R, "C2/1 G1/.5 C2./.5 Eb2/1 C2/1 | Eb2/1 C2/.5 Eb2./.5 G2/1 Eb2/1 | F2/1 C2/.5 F2./.5 Ab1/1 A1/1 | Db2/1 Ab1/.5 Db2./.5 F2/1 G1/1 | Ab1/1 Eb2/.5 Ab1./.5 C2/1 Ab1/1 | F1/1 C2/.5 F1./.5 Ab1/1 F#1/1 | G1/1 B1/.5 G1./.5 B1/1 G2/1 | G1/1 F2/1 G2/1 B1/1",
           92, role="bass", slur=False)
    s.comp("Violas", R, CH_R, 55, 69, 3, [(.5, 0), (2.5, 0), (3.5, -6)], 64, art="*")
    s.line("Bassoon", R, "C3./.5 r/1 G2./.5 r/2 | Eb3./.5 r/1 C3./.5 r/2 | F3./.5 r/1 C3./.5 r/1 Eb3./.5 r/.5 | Db3./.5 r/1 Ab2./.5 r/2 | Ab2./.5 r/1 Eb3./.5 r/2 | F3./.5 r/1 Ab3./.5 r/1 F#3./.5 r/.5 | G3./.5 r/1 F3./.5 r/2 | r/1 F3./.5 G3./.5 B2/1 r/1",
           74, role="bass", slur=False)
    s.arp("Harp", R + 4, "Abmaj7 | Fm7 | G7s | G7s", 56, 80, 4, .5, [0, 1, 2, 3, 4, 3, 2, 1], 60, shape=(0, 10))
    s.grid16("Percussion", "wood", (R, R + 8), "....4.......4... ....4.....3.4..3")
    s.grid16("Percussion", "tamb", (R, R + 8), "................ ............3...")
    s.grid16("Percussion", "osnare", (R + 4, R + 8), "....1.1.....1.1. ....1.1...1.2.11", vel=.8)
    for b, n, v in ((0, "C3", 68), (2, "F2", 60), (3, "Db3", 62), (4, "Ab2", 66), (6, "G2", 72)):
        s.timp("Timpani", (R + b) * 4, n, v)
    s.hit("Percussion", "clash", R * 4, 34)
    s.timp("Timpani", (R + 7) * 4 + 1, "G2", 62, roll=3)

    s.line("Bass pizz", T, "C2/1 Db2/.5 C2/1.5 Db2/1 | C2/.5 Db2/.5 C2/1 r/.5 G1./.5 B1/1", 80, role="bass", slur=False)
    s.hook(T, "a", [("Celesta", 0, 56, "*", "last")], KEY, True)
    s.line("Clarinet", T, "G4/2 r/2 | r/2 G4/.5 Ab4/.5 B4/1", 62, role="counter")
    s.line("Bassoon", T, "C3/3 r/1 | r/4", 62)
    s.comp("Violas", T, "Cm | Cm", 55, 69, 2, [(.5, 0), (2.5, -4)], 52, art="*")
    s.grid16("Percussion", "wood", (T, T + 2), "....3.......3... ....2...2...2.2.")
    s.line("Harp", T + 1, "r/2 D4/.25 F4/.25 Ab4/.25 B4/.25 D5/.25 F5/.25 Ab5/.25 B5/.25", 54, slur=False, role="color", shape=(0, 8))
    return s
