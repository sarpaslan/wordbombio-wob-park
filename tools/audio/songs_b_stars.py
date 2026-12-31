from rpp import eq4, hplp
from songs_b_band import Part, Song

ST, A, B, BR, C, TAG, CODA, END = 0, 4, 12, 20, 24, 32, 36, 40
SECTIONS = [(ST, "dream"), (A, "A"), (B, "rise"), (BR, "bridge"), (C, "triumph"), (TAG, "crown"), (CODA, "coda")]
D, E = 5, -5
CH_ST = "Dadd9 | D/F# | Gmaj7 | G6"
CH_A = "D | Bm7 | Gmaj7 | Em7 | Bm7 | Gmaj7 | A7s | A7s"
CH_B = "D | D/F# | Gmaj7 | Em6 | Bm7 | Gmaj7 | A | A7s"
CH_BR = "Gmaj7 | A6 | B7sus | B7"
CH_C = "E | E/G# | A | F#m6 | C#m7 | Amaj7 | B7s | B7s"
CH_CODA = "Amaj7 | E/G# | G6 | A7sus"


def build():
    s = Song("music_stars", 88, END, [
        Part("Piano", dict(pluck="grand"), db=-5, pan=-.05, room=-10, fx=[hplp(45, 13000)], ring=.7, width=.8),
        Part("Harp", dict(pluck="harp"), db=-3, pan=-.36, room=-8, fx=[hplp(60, 14000)], ring=1.4),
        Part("Celesta", dict(pluck="celesta"), db=-5, pan=.3, room=-7, fx=[hplp(250, 14000)], ring=1.1),
        Part("Flute", dict(long="flute", short="flutestac"), db=-2, pan=-.08, room=-8, fx=[hplp(220, 13000)], width=.5),
        Part("Oboe", dict(long="oboe"), db=-1, pan=.06, room=-9, fx=[hplp(200, 12000)], width=.5),
        Part("Clarinet", dict(long="clar"), db=-1, pan=.14, room=-9, fx=[hplp(120, 12000)], width=.5),
        Part("Horns", dict(long="hornsec"), db=-1, pan=-.24, room=-8, fx=[hplp(70, 9500)], width=.7),
        Part("Trumpets", dict(long="tpt", short="tptstac"), db=-1.5, pan=.16, room=-9, fx=[hplp(170, 14000)], bite=-7, width=.6),
        Part("Trombones", dict(long="tbn", short="tbnstac"), db=-4, pan=.26, room=-10, fx=[hplp(60, 9000)], bite=-9, width=.6),
        Part("Tuba", dict(long="tuba"), db=-8, pan=.14, room=-13, fx=[hplp(32, 4000)], width=.4),
        Part("Violins I", dict(long="vln", short="vlnspic"), db=-2, pan=-.27, room=-8, fx=[hplp(180, 15000)], bite=-12, width=.9),
        Part("Violins II", dict(long="vln", short="vlnspic"), db=-6, pan=-.12, room=-8, fx=[hplp(180, 14000)], width=.9),
        Part("Violas", dict(long="vla", short="vlaspic"), db=-5, pan=.12, room=-8, fx=[hplp(120, 12000)], width=.9),
        Part("Celli", dict(long="vc", short="vcspic", pluck="vcpizz"), db=-3, pan=.25, room=-9, fx=[hplp(55, 10000)], ring=.4, bite=-12, width=.9),
        Part("Basses", dict(long="cb", pluck="cbpizz"), db=-3, pan=.05, room=-14, fx=[hplp(30, 5500)], ring=.4, width=.4),
        Part("Shimmer", dict(long="vlntrem"), db=-13, pan=-.05, room=-6, fx=[hplp(300, 13000)], width=1),
        Part("Timpani", {}, db=-4, pan=-.05, room=-9, fx=[hplp(34, 6000)]),
        Part("Drums", {}, db=-6, pan=-.05, room=-9, fx=[hplp(32, 14000)], width=.7),
        Part("Cymbals", {}, db=-7, pan=.1, room=-9, fx=[hplp(250, 17000)]),
    ], seed=77, swing=.5, grid=.25, hall=(3.0, 6200, 32, 190), master=[hplp(28, 18000), eq4(f1=120, highmid=1, f2=1800, f3=5000, high=3.5)])

    s.hook(ST, "a", [("Celesta", 0, 94, "*"), ("Harp", -1, 88, "*")], D)
    s.hook(ST + 1, "b", [("Celesta", 0, 92, "*"), ("Harp", -1, 86, "*")], D)
    s.hook(ST + 2, "a", [("Flute", 0, 86, ""), ("Celesta", 0, 70, "*", "head")], D)
    s.hook(ST + 3, "b", [("Flute", 0, 88, ""), ("Harp", 0, 68, "*", "last")], D)
    s.line("Shimmer", ST, "A5/4 | F#5/4 | B5/4 | D6/4", 52, role="pad", shape=(0, 6))
    s.line("Violas", ST, "F#4/4 | A4/4 | B4/4 | B4/4", 52, role="pad", shape=(0, 10), art="<")
    s.line("Celli", ST, "D3/4 | F#3/4 | G3/4 | G3/2 E3/2", 58, role="bass", shape=(0, 10))
    s.line("Piano", ST, "D3/.5 A3/.5 E4/3 | F#3/.5 A3/.5 D4/3 | G2/.5 D3/.5 B3/3 | G2/.5 E3/.5 B3/1 G3/2", 64, slur=False, role="arp")
    s.hit("Cymbals", "belltree", .5, 36)

    s.hook(A, "a", [("Clarinet", -1, 90, "")], D)
    s.hook(A + 1, "b", [("Clarinet", -1, 90, "", "head"), ("Oboe", 0, 86, "", "tail")], D)
    s.hook(A + 2, "a", [("Violins I", 0, 78, "")], D)
    s.hook(A + 3, "b", [("Violins I", 0, 78, "")], D)
    s.hook(A + 4, "a", [("Horns", -1, 80, "")], D)
    s.hook(A + 5, "b", [("Horns", -1, 82, "")], D)
    s.hook(A + 6, "e", [("Flute", 0, 84, ""), ("Violins I", 0, 76, "")], D)
    s.hook(A + 7, "f", [("Flute", 0, 84, "", "head"), ("Oboe", 0, 78, "", "tail"), ("Violins I", 0, 76, "")], D)
    s.line("Celli", A, "F#3/2 A3/2 | D4/3 C#4/1 | B3/3 A3/1 | G3/2 E3/1 F#3/1 | D3/3 E3/1 | F#3/2 B3/1 D4/1 | C#4/3 G3/1 | E4/2 C#4/2", 58, role="counter", shape=(0, 10))
    s.line("Flute", A + 2, "r/4 | r/2 G5/1 F#5/1 | F#5/4 | r/2 D5/1 E5/1", 60, role="counter")
    s.pad(["Violas", "Violins II"], A, CH_A, 57, 71, 48, shape=(0, 12))
    s.arp("Harp", A, CH_A, 50, 74, 4, .5, [0, 1, 2, 3, 4, 3, 2, 1], 58, shape=(0, 8))
    s.line("Basses", A, "D2*/2.5 D2*/.5 A1*/1 | B1*/2.5 B1*/.5 F#2*/1 | G1*/2.5 G1*/.5 D2*/1 | E2*/2.5 E2*/.5 B1*/1 | B1*/2.5 B1*/.5 F#2*/1 | G1*/2.5 G1*/.5 D2*/1 | A1*/2.5 A1*/.5 C#2*/1 | A1*/1 G1*/1 A1*/1 C#2*/1", 76, role="bass", slur=False)
    s.hook(A + 3, "b", [("Celesta", 1, 50, "*", "last")], D)
    s.hook(A + 5, "b", [("Celesta", 0, 54, "*", "last")], D)
    s.timp("Timpani", (A + 7) * 4 + 1, "A2", 52, roll=3)
    s.swell("Cymbals", B * 4, 3, 54)
    s.hit("Cymbals", "tri", A * 4, 34)
    s.hit("Cymbals", "tri", (A + 4) * 4, 36)

    s.rise(B, "Violins I", 0, 86, "^", D, shape=(0, 10))
    s.rise(B, "Celli", -1, 82, "", D, shape=(0, 10))
    s.rise(B, "Violins II", 0, 66, "", D, under=True, shape=(0, 12), role="double")
    s.pad(["Violas", "Horns"], B, CH_B, 50, 66, 54, shape=(0, 16))
    for bar, kind in ((0, "a"), (2, "a"), (4, "a"), (6, "e")):
        s.hook(B + bar, kind, [("Celesta", 0, 62, "*"), ("Piano", 0, 60, "*")], D)
    for bar, kind in ((1, "b"), (3, "b"), (5, "b"), (7, "f")):
        s.hook(B + bar, kind, [("Oboe" if bar % 4 == 1 else "Clarinet", 0 if bar % 4 == 1 else -1, 70, "", "tail")], D)
    s.arp("Harp", B, CH_B, 50, 76, 4, .5, [0, 1, 2, 3, 4, 3, 2, 1], 62, shape=(0, 10))
    s.line("Basses", B, "D2/3 A1/1 | F#1/3 F#1/1 | G1/3 D2/1 | E2/3 B1/1 | B1/3 F#1/1 | G1/3 G1/1 | A1/3 E2/1 | A1/2 G1/1 A1/1", 74, role="bass", shape=(0, 10))
    s.line("Trombones", B + 4, "D3+F#3/4 | D3+G3/4 | C#3+E3/4 | C#3+G3/4", 52, role="pad", shape=(0, 16))
    s.grid16("Drums", "obass", (B, BR), "5............... 3.......3.......")
    for b, n, v in ((0, "D3", 62), (4, "B2", 62), (6, "A2", 68)):
        s.timp("Timpani", (B + b) * 4, n, v)
    s.hit("Cymbals", "clash", B * 4, 36)

    s.hook(BR, "a", [("Horns", -1, 94, "", "head"), ("Flute", 0, 90, "", "tail")], D)
    s.hook(BR + 1, "a", [("Horns", -1, 98, "", "head"), ("Flute", 0, 94, "", "tail"), ("Clarinet", 0, 84, "", "tail")], D + 2)
    s.hook(BR + 2, "a", [("Trumpets", 0, 100, "", "head")], E)
    s.line("Violins I", BR, "D5/3 E5/1 | F#5/3 A5/1 | B5/2 C#6/1 B5/1 | D#6/1 B5/1 F#5/.5 A5/.5 B5/.5 D#6/.5", 66, role="counter", shape=(0, 16))
    s.line("Violins II", BR, "B4/4 | C#5/4 | E5/4 | F#5/2 D#5/1 F#5/1", 70, role="pad", shape=(0, 16))
    s.line("Violas", BR, "F#4/4 | A4/4 | F#4/2 A4/2 | A4/4", 66, role="pad", shape=(0, 16))
    s.line("Celli", BR, "G3/2 D3/2 | A3/2 F#3/2 | B2/1 F#3/1 B3/2 | B3/1 A3/1 F#3/1 D#3/1", 74, role="counter", shape=(0, 16))
    s.line("Basses", BR, "G1/4 | A1/4 | B1/4 | B1/4", 76, role="bass", shape=(0, 16))
    s.line("Trombones", BR + 2, "E3+F#3/4 | D#3+F#3/4", 70, role="pad", shape=(0, 18))
    s.line("Horns", BR + 2, "B3/2 E4/2 | D#4/4", 76, role="pad", shape=(0, 14))
    s.line("Trumpets", BR + 3, "r/2 B3./.5 D#4./.5 F#4./.5 A4./.5", 98, shape=(0, 10))
    s.arp("Harp", BR, "Gmaj7 | A6", 55, 79, 4, .5, [0, 1, 2, 3, 4, 3, 2, 1], 66)
    s.line("Harp", BR + 3, "r/2 B3/.125 D#4/.125 F#4/.125 A4/.125 B4/.125 D#5/.125 F#5/.125 A5/.125 B5/.125 D#6/.125 F#6/.125 A6/.125 B6/.5", 68, slur=False, role="color", shape=(0, 16))
    s.timp("Timpani", (BR + 2) * 4, "B2", 60, roll=4)
    s.timp("Timpani", (BR + 3) * 4, "B2", 80, roll=4)
    s.grid16("Drums", "osnare", (BR + 2, BR + 3), "........2.2.2222")
    s.grid16("Drums", "osnare", (BR + 3, C), "2232323233434556")
    s.swell("Cymbals", C * 4, 4, 68)

    for bar, kind in enumerate("ababab"):
        s.hook(C + bar, kind, [("Trumpets", 0, 98, ""), ("Horns", -1, 92, "")], E)
    s.hook(C + 6, "e", [("Trumpets", 0, 102, ""), ("Horns", -1, 94, "")], E)
    s.hook(C + 7, "f", [("Trumpets", 0, 102, ""), ("Horns", -1, 94, "")], E)
    s.rise(C, "Violins I", 1, 80, "", E, upto=5, shape=(0, 6), role="counter")
    s.line("Violins I", C + 5, "C#6/1.5 E6/2.5 | D#6/4 | D#6/2 F#6/1 D#6/1", 86, role="counter")
    s.rise(C, "Violins II", 0, 86, "", E, shape=(0, 8), role="double")
    s.rise(C, "Flute", 1, 82, "", E, shape=(0, 6), role="double")
    s.rise(C, "Celli", -1, 84, "", E, shape=(0, 8), role="double")
    s.pad(["Violas", "Trombones"], C, CH_C, 50, 64, 74, shape=(0, 8))
    s.arp("Harp", C, CH_C, 56, 80, 4, .5, [0, 1, 2, 3, 4, 3, 2, 1], 74)
    s.comp("Piano", C, CH_C, 52, 71, 4, [(0.0, 6, .9), (1.5, 0, .9), (3.0, 0, .9)], 74, art="*", ring=.3)
    bass = "E2/2 E2/1 B1/1 | G#1/2 G#1/1 B1/1 | A1/2 A1/1 E2/1 | F#1/2 F#1/1 A1/1 | C#2/2 C#2/1 G#1/1 | A1/2 A1/1 E2/1 | B1/2 A1/2 | B1/1 A1/1 B1/2"
    s.line("Basses", C, bass, 92, role="bass", slur=False)
    s.line("Tuba", C, "E2/4 | G#1/4 | A1/4 | F#1/4 | C#2/4 | A1/4 | B1/2 A1/2 | B1/1 A1/1 B1/2", 80, role="bass", slur=False)
    s.grid16("Drums", "obass", (C, TAG), "8.......6..4.... 7.......6.....5.")
    s.grid16("Drums", "osnare", (C, TAG), "....6..3....6.33 ....6..3..3.6.45")
    for b, n, v in ((0, "E3", 96), (.625, "B2", 70), (.75, "E3", 78), (1, "G#2", 80), (2, "A2", 88), (3, "F#2", 80), (4, "C#3", 88), (5, "A2", 82), (6, "B2", 92), (7, "B2", 80)):
        s.timp("Timpani", (C + b) * 4, n, v)
    s.timp("Timpani", (C + 7) * 4 + 2, "B2", 82, roll=2)
    for b, v in ((0, 88), (2, 56), (4, 72), (6, 62)):
        s.hit("Cymbals", "clash", (C + b) * 4, v)
    s.grid16("Cymbals", "tamb", (C, TAG), "....4.......4...")
    s.hit("Cymbals", "belltree", C * 4, 60)

    s.hook(TAG, "a", [("Trumpets", 0, 102, ""), ("Horns", -1, 96, ""), ("Violins II", 0, 90, "")], -9)
    s.hook(TAG + 1, "a", [("Trumpets", 0, 104, ""), ("Horns", -1, 98, ""), ("Violins II", 0, 92, "")], -7)
    s.hook(TAG + 2, "a", [("Trumpets", 0, 106, ""), ("Horns", -1, 100, ""), ("Violins II", 0, 94, ""), ("Flute", 1, 86, "")], E, stretch=2.0)
    s.line("Violins I", TAG, "G5/2 C6/2 | A5/2 D6/2 | B5/3 E6/3 | B5/2", 84, role="counter")
    s.line("Celli", TAG, "C3/2 E3/2 | D3/2 F#3/2 | E3/1.5 G#3/1.5 B3/2 | G#3/1 E3/2", 88, role="counter")
    s.pad(["Violas", "Trombones"], TAG, "C | D | E | E5", 50, 64, 80)
    s.line("Basses", TAG, "C2/2 G1/2 | D2/2 A1/2 | E2/3 B1/1 | E2/4", 94, role="bass", slur=False)
    s.line("Tuba", TAG, "C2/4 | D2/4 | E2/4 | E2/4", 84, role="bass", slur=False)
    s.arp("Harp", TAG, "C | D | E | E", 56, 80, 3, .25, [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 2, 3, 4, 3, 2, 1], 70, shape=(4, -8))
    s.comp("Piano", TAG, "C | D | E", 52, 71, 4, [(0.0, 6, 1.8), (2.0, 0, 1.8)], 78, art="*", ring=.4)
    for b, n, v in ((0, "C3", 96), (.5, "C3", 78), (1, "D3", 98), (1.5, "D3", 80), (2, "E3", 104)):
        s.timp("Timpani", (TAG + b) * 4, n, v)
    s.timp("Timpani", (TAG + 1) * 4 + 3, "A2", 84, roll=1)
    for b, v in ((0, 84), (1, 84), (2, 100)):
        s.hit("Cymbals", "clash", (TAG + b) * 4, v)
        s.hit("Drums", "obass", (TAG + b) * 4, v)
    s.grid16("Drums", "osnare", (TAG, TAG + 2), "5..35.3.5..3.334 5..35.3.55455667")
    s.timp("Timpani", (TAG + 3) * 4, "E3", 56, roll=3)

    s.hook(CODA, "a", [("Horns", -1, 84, "")], E)
    s.hook(CODA + 1, "b", [("Clarinet", 0, 84, "")], E)
    s.hook(CODA + 2, "a", [("Celesta", 0, 92, "*", "tail"), ("Harp", 0, 80, "*", "tail")], D)
    s.line("Violins I", CODA, "C#5/4 | B4/3 r/1 | D5/3 E5/1 | D5/3 r/1", 48, role="counter", shape=(4, -6))
    s.line("Oboe", CODA + 2, "r/1 B4/1.5 D5/1.5 | E5/2 r/2", 60, role="counter")
    s.pad(["Celli", "Violas", "Violins II"], CODA, CH_CODA, 52, 70, 58, shape=(4, -12))
    s.line("Basses", CODA, "A1/4 | G#1/4 | G1/4 | A1/3 r/1", 68, role="bass", shape=(4, -14))
    s.arp("Harp", CODA, CH_CODA, 55, 76, 4, .5, [0, 1, 2, 3, 4, 3, 2, 1], 56, shape=(2, -8))
    s.line("Shimmer", CODA + 2, "D6/4 | E6/4", 48, role="pad")
    s.line("Piano", CODA, "A2/.5 E3/.5 C#4/3 | G#2/.5 E3/.5 B3/3 | G2/.5 D3/.5 B3/3 | A2/.5 E3/.5 D4/1 G3/2", 54, slur=False, role="arp")
    s.hit("Cymbals", "tri", (CODA + 2) * 4, 34)
    return s
