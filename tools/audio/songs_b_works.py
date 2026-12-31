from rpp import eq4, hplp
from songs_b_band import Part, Song

ST, A, A2, B, DEV, R, T, END = 0, 4, 12, 20, 28, 36, 44, 46
SECTIONS = [(ST, "start"), (A, "brass"), (A2, "winds"), (B, "broad"), (DEV, "gears"), (DEV + 4, "fuse"), (R, "return"), (T, "tail")]
KEY = -5
CH_ST = "Em | Em | Am7 | Am7"
CH_A = "Em | Em/G | Am7 | Am7/C | Cmaj7 | Am7 | B7s | B7s"
CH_A2 = "Em | Cmaj7 | Am7 | Fmaj7 | Cmaj7 | Am7 | B7s | B7s"
CH_B = "Em | G/D | Cmaj7 | Am7 | Cmaj7 | Am7 | B7s | B7"
CH_R = "Em | Em/G | Am7 | Fmaj7 | Cmaj7 | Am7 | B7s | B7s"
MOTOR = [0, None, 0, 1, None, 0, 2, None, 0, None, 1, 0, None, 1, 2, 1]
MARCH = "6..34.3.6..34.44 6..34.3.6.3.5.67"


def build():
    s = Song("music_works", 112, END, [
        Part("Bass pizz", dict(pluck="meat"), db=-3, room=-22, fx=[hplp(34, 4500)], ring=.08, width=0),
        Part("Basses", dict(long="cb", short="cbspic"), db=-3, pan=.1, room=-15, fx=[hplp(32, 6000)], bite=-8, width=.4),
        Part("Celli", dict(long="vc", short="vcspic", pluck="vcpizz"), db=-3, pan=.24, room=-12, fx=[hplp(60, 10000)], ring=.3, bite=-9),
        Part("Violas", dict(long="vla", short="vlaspic", pluck="vlapizz"), db=-5, pan=.12, room=-11, fx=[hplp(120, 12000)], ring=.3, bite=-9),
        Part("Violins", dict(long="vln", short="vlnspic", pluck="vlnpizz"), db=-3, pan=-.27, room=-10, fx=[hplp(180, 14000)], ring=.3, bite=-10),
        Part("Bassoon", dict(long="bsn", short="bsnstac"), db=-3, pan=.14, room=-11, fx=[hplp(60, 9000)], width=.5, bite=-6),
        Part("Clarinet", dict(long="clar", short="clarstac"), db=-4, pan=-.1, room=-10, fx=[hplp(120, 12000)], width=.5, bite=-6),
        Part("Oboe", dict(long="oboe", short="oboestac"), db=-5, pan=.06, room=-10, fx=[hplp(200, 12000)], width=.5, bite=-6),
        Part("Flute", dict(long="flute", short="flutestac"), db=-4, pan=-.06, room=-10, fx=[hplp(220, 13000)], width=.5, bite=-6),
        Part("Horns", dict(long="hornsec"), db=-2, pan=-.24, room=-9, fx=[hplp(75, 9000)], width=.7),
        Part("Trumpets", dict(long="tpt", short="tptstac"), db=-3, pan=.16, room=-10, fx=[hplp(170, 13000)], bite=-5, width=.6),
        Part("Trombones", dict(long="tbn", short="tbnstac"), db=-1, pan=.26, room=-11, fx=[hplp(65, 10000)], bite=-5, width=.6),
        Part("Tuba", dict(long="tuba", short="tubastac"), db=-6, pan=.14, room=-15, fx=[hplp(34, 4500)], bite=-5, width=.4),
        Part("Xylophone", dict(pluck="xylo"), db=-10, pan=-.36, room=-10, fx=[hplp(300, 12000)], ring=.25),
        Part("Timpani", {}, db=-3, pan=-.04, room=-11, fx=[hplp(36, 6000)]),
        Part("Drums", {}, db=-3, pan=-.06, room=-11, fx=[hplp(34, 14000)], width=.7),
        Part("Metal", {}, db=-3, pan=.32, room=-10, fx=[hplp(120, 14000)], width=.8),
        Part("Clock", {}, db=-3, pan=-.34, room=-12, fx=[hplp(250, 14000)]),
        Part("Cymbals", {}, db=-8, pan=.1, room=-11, fx=[hplp(250, 16000)]),
    ], seed=52, swing=.5, grid=.25, hall=(1.8, 5400, 18, 240), master=[hplp(30, 17500), eq4(f1=120, highmid=1.5, f2=1800, f3=5000, high=4)])

    s.grid16("Clock", "wood", (ST, DEV + 6), "4...2...3...2...")
    s.grid16("Clock", "wood", (ST, DEV + 6), "..3...2...3...2.", rate=.78)
    s.grid16("Clock", "wood", (R, END), "4...2...3...2...")
    s.grid16("Clock", "wood", (R, END), "..3...2...3...2.", rate=.78)
    s.grid16("Clock", "latch", (ST, A), "....4.......4...")
    s.grid16("Clock", "latch", (B, DEV + 6), "....3.......3...")
    s.grid16("Clock", "latch", (T, END), "....4.......4...")

    for bar, kind in enumerate("abab"):
        s.hook(ST + bar, kind, [("Celli", -1, 90, ".")] + ([("Bassoon", -1, 84, ".")] if bar < 2 else [("Bassoon", 0, 86, ".")]), KEY, True)
        if bar > 1:
            s.hook(ST + bar, kind, [("Violas", 0, 84, "."), ("Clarinet", 0, 84, ".")], KEY, True)
    s.line("Basses", ST, "E2./.5 r/1.5 E2./.5 r/1.5 | E2./.5 r/1.5 E2./.5 r/.5 G2./.5 r/.5 | A2./.5 r/1.5 E2./.5 r/1.5 | A2./.5 r/1.5 G2./.5 F#2./.5 r/1", 84, role="bass", slur=False)
    s.hit("Metal", "anvilbig", 0, 66)
    s.grid16("Metal", "anvil", (ST, A), "............4... ....5.......4...")
    s.grid16("Metal", "chuff", (ST, A), "......3.......4. ....4.......4.3.")
    s.grid16("Drums", "obass", (ST, A), "5............... 4.......3.......")
    s.grid16("Drums", "osnare", (ST + 2, A - 1), "4..2..2.4..2..22")
    s.grid16("Drums", "osnare", (A - 1, A), "4..2..2.44445566")

    def march(a, b, v, anvils="........5....... ....5.......4...", snare=MARCH):
        s.grid16("Drums", "osnare", (a, b), snare, vel=v)
        s.grid16("Drums", "obass", (a, b), "7.......5....... 6.......5.....4.", vel=v)
        s.grid16("Metal", "anvil", (a, b), anvils, vel=v)
        s.grid16("Metal", "chuff", (a, b), "....3.......3... ....3.......3.3.", vel=v)

    march(A, A2, .8)
    for bar, kind in enumerate("ababab"):
        s.hook(A + bar, kind, [("Trombones", -1, 94, "." if bar % 2 else "")], KEY, True)
        if bar >= 4:
            s.hook(A + bar, kind, [("Horns", -1, 84, "")], KEY, True)
    s.hook(A + 6, "e", [("Trombones", -1, 98, ""), ("Horns", -1, 90, ""), ("Trumpets", 0, 88, "")], KEY, True)
    s.hook(A + 7, "f", [("Trombones", -1, 98, "."), ("Horns", -1, 90, ""), ("Trumpets", 0, 90, ".")], KEY, True)
    s.line("Trumpets", A, "r/8 | r/2.5 E4./.25 G4./.25 A4./.5 r/.5 | r/4 | r/2 G4./.5 r/.25 B4./.25 C5./.5 r/.5", 80, role="counter", slur=False)
    s.line("Oboe", A, "r/4 | r/3 G5./.25 A5./.25 B5./.5 | r/4 | r/3 E5./.25 G5./.25 A5./.5 | G5/2 E5/2 | r/4 | r/8", 74, role="counter")
    s.arp("Celli", A, CH_A, 45, 60, 3, .5, [0, 2, 1, 2, 0, 1, 2, None], 64, art=".", shape=(0, 10))
    s.comp("Violas", A + 4, "Cmaj7 | Am7 | B7s | B7s", 55, 69, 3, [(.5, 0), (1.5, -6), (2.5, 0), (3.5, 0), (3.75, -8)], 62, art=".")
    s.line("Basses", A, "E2./.5 r/.5 B1./.5 r/.5 E2./.5 r/.5 B1./.5 r/.5 | G2./.5 r/.5 E2./.5 r/.5 G2./.5 r/.5 G#2./.5 r/.5 | A2./.5 r/.5 E2./.5 r/.5 A2./.5 r/.5 B2./.5 r/.5 | C3./.5 r/.5 A2./.5 r/.5 G2./.5 r/.5 E2./.5 r/.5 |"
           "C2./.5 r/.5 G2./.5 r/.5 C2./.5 r/.5 G2./.5 r/.5 | A2./.5 r/.5 E2./.5 r/.5 A2./.5 r/.5 A#2./.5 r/.5 | B2./.5 r/.5 A2./.5 r/.5 B2./.5 r/.5 D#2./.5 r/.5 | B1./.5 r/.5 B1./.5 r/.5 D#2/1 F2/1", 88, role="bass", slur=False)
    s.line("Tuba", A + 4, "C2./.5 r/1.5 C2./.5 r/1.5 | A1./.5 r/1.5 A1./.5 r/1.5 | B1/2 A1/2 | B1./.5 r/1.5 D#2/1 F2/1", 78, role="bass", slur=False)
    for b, n, v in ((0, "E2", 80), (2, "A2", 66), (4, "C3", 72), (6, "B2", 82), (7, "B2", 72)):
        s.timp("Timpani", (A + b) * 4, "E3" if n == "E2" else n, v, ring=1.1)
    s.hit("Cymbals", "clash", A * 4, 44)

    march(A2, B, .72, "........4....... ....4...........", "4..2..2.4..2..22 4..2..2.4.2.3.23")
    for bar, kind in enumerate("ababab"):
        group = [("Flute", 1, 100, "."), ("Clarinet", 0, 102, ".")] if bar % 4 < 2 else [("Violins", 1, 98, "."), ("Oboe", 0, 98, ".")]
        s.hook(A2 + bar, kind, group, KEY, True)
    s.hook(A2 + 6, "e", [("Flute", 1, 100, "."), ("Violins", 1, 98, "."), ("Clarinet", 0, 102, ".")], KEY, True)
    s.hook(A2 + 7, "f", [("Flute", 1, 100, "."), ("Violins", 1, 98, "."), ("Clarinet", 0, 102, ".")], KEY, True)
    s.hook(A2 + 1, "b", [("Xylophone", 1, 60, "*", "last")], KEY, True)
    s.hook(A2 + 3, "b", [("Xylophone", 1, 62, "*", "last")], KEY, True)
    s.rise(A2, "Horns", -1, 62, "^", KEY, True, shape=(0, 8), role="counter")
    s.rise(A2, "Trombones", -1, 40, "", KEY, True, under=True, shape=(0, 14), role="pad")
    s.arp("Celli", A2, CH_A2, 45, 60, 3, .5, [0, 1, 2, 1, 0, 2, 1, 2], 56, art="*")
    s.comp("Violas", A2, CH_A2, 55, 69, 3, [(.5, 0), (1.5, -6), (2.5, 0), (3.5, -4)], 58, art="*")
    s.line("Bass pizz", A2, "E2/1 r/1 B1/1 r/1 | C2/1 r/1 G2/1 r/1 | A1/1 r/1 E2/1 r/1 | F2/1 r/1 C2/1 r/1 | C2/1 r/1 G1/1 C2/1 | A1/1 r/1 E2/1 A1/1 | B1/1 r/1 A1/1 r/1 | B1/1 B1/1 D#2/1 r/1", 90, role="bass", slur=False)
    s.line("Bassoon", A2 + 1, "r/2 E3./.5 G3./.5 B3./.5 r/.5 | r/4 | r/2 C3./.5 E3./.5 A3./.5 r/.5 | r/4 | r/2 E3./.5 G3./.5 A3./.5 r/.5", 72, role="counter")

    s.grid16("Drums", "obass", (B, DEV), "7............... 5.......4.......")
    s.grid16("Drums", "osnare", (B, DEV - 1), "........4..2..22 ........4...2.2.")
    s.grid16("Drums", "osnare", (DEV - 1, DEV), "4...3.3.44334456")
    s.grid16("Metal", "anvilbig", (B, DEV), "........4....... " + "." * 16)
    s.grid16("Metal", "chuff", (B, DEV), "....4.......4... ....4.....3.4.3.")
    s.grid16("Metal", "chain", (B + 3, B + 4), "........3.......")
    s.rise(B, "Violins", 0, 88, "^", KEY, True, shape=(0, 10))
    s.rise(B, "Horns", -1, 82, "", KEY, True, shape=(0, 12))
    s.rise(B, "Violas", -1, 72, "", KEY, True, under=True, shape=(0, 10), role="double")
    for bar, kind in enumerate("ababab"):
        s.hook(B + bar, kind, [("Bassoon", -2 if bar % 2 == 0 else -1, 74, ".")], KEY, True)
    s.hook(B + 6, "e", [("Bassoon", -1, 80, "."), ("Clarinet", -1, 74, ".")], KEY, True)
    s.hook(B + 7, "f", [("Bassoon", -1, 82, "."), ("Clarinet", 0, 78, ".")], KEY, True)
    s.line("Celli", B, "E3/3 D3/1 | B2/4 | C3/3 E3/1 | A2/3 B2/1 | G3/3 F#3/1 | E3/2 C3/2 | D#3/4 | F#3/3 D#3/1", 74, role="counter", shape=(0, 10))
    s.line("Basses", B, "E2/4 | D2/4 | C2/4 | A1/4 | C2/4 | A1/4 | B1/4 | B1/4", 76, role="bass", shape=(0, 10))
    s.line("Tuba", B + 4, "C2/4 | A1/4 | B1/4 | B1/4", 66, role="bass", shape=(0, 12))
    s.line("Flute", B, "r/2 B5./.25 G5./.25 E5./.25 G5./.25 B5./.5 r/.5 | r/4 | r/2 E6./.25 B5./.25 G5./.25 B5./.25 E6./.5 r/.5 | r/4 | r/2 G5./.25 C6./.25 E6./.25 C6./.25 G5./.5 r/.5 | r/4 | r/4 | r/4", 66, role="color", slur=False)
    s.line("Clarinet", B, "r/4 | r/2 D5./.25 B4./.25 G4./.25 B4./.25 D5./.5 r/.5 | r/4 | r/2 C5./.25 A4./.25 E4./.25 A4./.25 C5./.5 r/.5 | r/4 | r/2 E5./.25 C5./.25 A4./.25 C5./.25 E5./.5 r/.5 | r/8", 64, role="color", slur=False)
    s.line("Trombones", B + 4, "E3+G3/4 | E3+A3/4 | D#3+A3/4 | D#3+B3/4", 58, role="pad", shape=(0, 16))
    for b, n, v in ((0, "E3", 66), (2, "C3", 60), (4, "C3", 66), (6, "B2", 70)):
        s.timp("Timpani", (B + b) * 4, n, v)
    s.timp("Timpani", (DEV - 1) * 4 + 1, "B2", 68, roll=3)
    s.hit("Cymbals", "clash", B * 4, 40)
    s.swell("Cymbals", DEV * 4, 3, 54)

    s.hook(DEV, "a", [("Celli", -1, 92, "."), ("Bassoon", -1, 88, ".")], KEY, True)
    s.hook(DEV + 1, "a", [("Clarinet", 0, 100, "."), ("Violas", 0, 94, ".")], KEY + 3, True)
    s.hook(DEV + 2, "a", [("Trombones", -1, 94, "."), ("Horns", -1, 82, "")], KEY + 6, True)
    s.hook(DEV + 3, "a", [("Trumpets", 0, 94, "."), ("Oboe", 0, 84, "."), ("Violins", 0, 84, ".")], KEY + 9, True)
    for bar in range(4):
        for at, v in ((0, 7), (.75, 5), (1.5, 5), (2.25, 4), (3, 5), (3.5, 4)):
            s.hit("Metal", "anvil", (DEV + bar) * 4 + at, 24 + 8 * v + 2 * bar)
        s.hit("Metal", "boiler", (DEV + bar) * 4, 56 + 4 * bar)
    s.grid16("Drums", "obass", (DEV, DEV + 4), "7..5..5..5..5.5.")
    s.line("Basses", DEV, " | ".join(f"{n}./.5 r/.5 {n}./.5 {n}./.5 r/.5 {n}./.5 {n}./.5 r/.5" for n in ("E2", "G2", "Bb2", "C#2")), 80, role="bass", slur=False, shape=(0, 8))
    s.comp("Violins", DEV, "Em | Gm", 66, 79, 2, [(.5, 0), (2.5, 0)], 52, art="*")
    s.comp("Violins", DEV + 2, "Bbm", 66, 79, 3, [(.5, 0), (1.5, 0), (2.5, 0), (3.5, 0)], 58, art="*")
    s.line("Basses", DEV + 4, "B1./.5 r/.5 B1./.5 r/.5 B1./.5 r/.5 B1./.5 r/.5 | B1./.5 B1./.5 B1./.5 B1./.5 B1./.5 B1./.5 B1./.5 B1./.5 | B1/4", 82, role="bass", slur=False, shape=(0, 14))
    s.timp("Timpani", (DEV + 4) * 4, "B2", 60, roll=8)
    s.timp("Timpani", (DEV + 6) * 4, "B2", 76, roll=4)
    s.line("Celli", DEV + 4, "G2./.5 A2./.5 G2./.5 r/2.5 | A2./.5 B2./.5 A2./.5 r/.5 F#3./.5 G3./.5 F#3./.5 r/.5", 84, role="theme", slur=False)
    s.line("Bassoon", DEV + 4, "r/2 G3./.5 A3./.5 G3./.5 r/.5 | r/4", 82, role="theme", slur=False)
    s.line("Clarinet", DEV + 4, "r/4 | A4./.5 B4./.5 A4./.5 r/.5 F#4./.5 G4./.5 F#4./.5 r/.5 | A4./.25 B4./.25 A4./.25 F#4./.25 B4./.25 C5./.25 B4./.25 A4./.25 D#5./.25 E5./.25 D#5./.25 B4./.25 F#5./.25 G5./.25 F#5./.25 D#5./.25", 84, role="theme", slur=False, shape=(0, 10))
    s.line("Violins", DEV + 5, "r/2 F#5./.5 G5./.5 F#5./.5 r/.5 | A5./.25 B5./.25 A5./.25 F#5./.25 B5./.25 C6./.25 B5./.25 A5./.25 D#6./.25 E6./.25 D#6./.25 B5./.25 F#6./.25 G6./.25 F#6./.25 D#6./.25", 84, role="theme", slur=False, shape=(0, 12))
    s.line("Horns", DEV + 4, "B2+F#3/4 | B2+A3/4 | D#3+B3/4", 50, role="pad", shape=(0, 30))
    s.line("Trombones", DEV + 6, "A2+F#3/4", 62, role="pad", art="^")
    s.line("Trumpets", DEV + 6, "r/2 B3/.5 D#4/.5 F#4/.5 A4/.5", 82, shape=(0, 12))
    s.grid16("Drums", "osnare", (DEV + 4, DEV + 5), "2...2...2.2.2.2.")
    s.grid16("Drums", "osnare", (DEV + 5, DEV + 6), "3.2.3.2.3.2.3222")
    s.grid16("Drums", "osnare", (DEV + 6, DEV + 7), "4333433354445556")
    s.hit("Metal", "hiss", (DEV + 4) * 4 + 2, 46, length=6)
    for part, chord_, v in (("Celli", "B2", 96), ("Basses", "B1", 96), ("Violins", "B4+D#5", 94), ("Trombones", "B2+F#3", 94), ("Trumpets", "B4", 92), ("Tuba", "B1", 90)):
        s.line(part, DEV + 7, ("+".join(chord_.split("+"))) + "./.5 r/3.5", v, slur=False)
    s.hit("Drums", "obass", (DEV + 7) * 4, 96)
    s.hit("Cymbals", "clashtight", (DEV + 7) * 4, 74)
    s.hit("Metal", "anvilbig", (DEV + 7) * 4, 70)
    s.grid16("Clock", "wood", (DEV + 7, R), "....7...7...7...")
    s.grid16("Clock", "latch", (DEV + 7, R), "....5...5...5...")
    s.line("Bassoon", DEV + 7, "r/3 B2./.25 D#3./.25 F#3./.25 A3./.25", 84, slur=False)
    s.line("Celli", DEV + 7, "r/3 B2./.25 D#3./.25 F#3./.25 A3./.25", 84, slur=False)

    march(R, T, .96, "....5...5....... ....5.......5.4.")
    for bar, kind in enumerate("ababab"):
        s.hook(R + bar, kind, [("Trumpets", 0, 114 if bar % 2 else 104, "." if bar % 2 else ""), ("Trombones", -1, 112 if bar % 2 else 100, "." if bar % 2 else "")], KEY, True)
    s.hook(R + 6, "e", [("Trumpets", 0, 104, ""), ("Trombones", -1, 100, "")], KEY, True)
    s.hook(R + 7, "f", [("Trumpets", 0, 116, "."), ("Trombones", -1, 114, "."), ("Xylophone", 1, 70, "*")], KEY, True)
    s.hook(R + 1, "b", [("Xylophone", 1, 68, "*", "last")], KEY, True)
    s.hook(R + 3, "b", [("Xylophone", 1, 68, "*", "last")], KEY, True)
    s.hook(R + 5, "b", [("Xylophone", 1, 70, "*", "last")], KEY, True)
    s.rise(R, "Violins", 1, 80, "", KEY, True, upto=5, shape=(0, 8), role="counter")
    s.rise(R, "Violins", 0, 80, "", KEY, True, start=5, shape=(0, 8), role="counter")
    s.rise(R, "Flute", 1, 78, "", KEY, True, shape=(0, 8), role="counter")
    s.rise(R, "Horns", -1, 76, "", KEY, True, shape=(0, 8), role="counter")
    s.arp("Celli", R, CH_R, 45, 60, 3, .25, MOTOR, 78, art=".")
    s.comp("Violas", R, CH_R, 55, 71, 3, [(.5, 0), (1.5, -4), (2.5, 0), (3.5, 0)], 70, art=".")
    s.line("Basses", R, "E2./.5 r/.5 B1./.5 r/.5 E2./.5 r/.5 F#2./.5 r/.5 | G2./.5 r/.5 E2./.5 r/.5 G2./.5 r/.5 G#2./.5 r/.5 | A2./.5 r/.5 E2./.5 r/.5 A2./.5 r/.5 E2./.5 r/.5 | F2./.5 r/.5 C2./.5 r/.5 F2./.5 r/.5 D2./.5 r/.5 |"
           "C2./.5 r/.5 G2./.5 r/.5 C2./.5 r/.5 G2./.5 r/.5 | A2./.5 r/.5 E2./.5 r/.5 A2./.5 r/.5 A#2./.5 r/.5 | B2./.5 r/.5 A2./.5 r/.5 B2./.5 r/.5 A2./.5 r/.5 | B1./.5 r/.5 B1./.5 r/.5 D#2/1 B1/1", 96, role="bass", slur=False)
    s.line("Tuba", R, "E2./.5 r/1.5 E2./.5 r/1.5 | G2./.5 r/1.5 G2./.5 r/1.5 | A1./.5 r/1.5 A1./.5 r/1.5 | F2./.5 r/1.5 F2./.5 r/1.5 | C2./.5 r/1.5 C2./.5 r/1.5 | A1./.5 r/1.5 A1./.5 r/1.5 | B1/2 A1/2 | B1./.5 r/1.5 D#2/1 B1/1", 86, role="bass", slur=False)
    for b, n, v in ((0, "E3", 92), (.75, "B2", 68), (2, "A2", 80), (3, "F2", 78), (4, "C3", 84), (5, "A2", 76), (6, "B2", 90), (7, "B2", 80), (7.5, "B2", 74), (7.75, "B2", 84)):
        s.timp("Timpani", (R + b) * 4, n, v, ring=1.2)
    for b, v in ((0, 74), (4, 62), (6, 54)):
        s.hit("Cymbals", "clash", (R + b) * 4, v)

    s.hook(T, "a", [("Celli", -1, 86, "."), ("Bassoon", -1, 80, ".")], KEY, True)
    s.hook(T, "a", [("Trumpets", 0, 88, ".", "octave"), ("Trombones", -1, 88, ".", "octave")], KEY, True)
    s.line("Basses", T, "E2./.5 r/3.5 | E2./.5 r/1.5 B1./.5 r/1.5", 86, role="bass", slur=False)
    s.line("Tuba", T, "E2./.5 r/3.5 | r/4", 84, role="bass", slur=False)
    s.line("Clarinet", T + 1, "r/1 B4./.25 G4./.25 E4./.5 r/1 F#4./.25 D#4./.25 B3./.5", 72, slur=False, role="color")
    s.comp("Violas", T, "Em | Em", 55, 69, 2, [(.5, 0), (2.5, 0)], 60, art="*")
    s.timp("Timpani", T * 4, "E3", 88)
    s.hit("Drums", "obass", T * 4, 84)
    s.hit("Cymbals", "clash", T * 4, 58)
    s.hit("Metal", "hiss", T * 4 + 1, 38, length=5)
    s.grid16("Metal", "chuff", (T, END), "........4....... ....4.......3...")
    s.grid16("Drums", "osnare", (T + 1, END), "........2.2.2233")
    return s
