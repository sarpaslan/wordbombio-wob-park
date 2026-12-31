import songs_c_score as plan
import songs_d_score as sd
from songs_g_band import BEAT, CHICKA, CHOIR, FULL, GALLOP, HOOK, chuck, gap, march, pound, skins, woo

SEED = 144
LEVELS = {"Violas": 2, "Celli": 2, "Horns": 1, "Trombones": 1.5, "Tenors": 1, "Altos": 1, "Basses": -2, "Bass guitar": -2.5, "Tuba": -1, "Big drums": -1, "Banjo": -1, "Steam": 1, "Snare": 5, "Small percussion": 2, "Metal": 3}
ROOMS = {}
MIX = {"lead": -.8, "low": -1.5, "mud": 1.2}
A = "A B C# D E F# G#"
B = "B C# D# E F# G# A#"


def score():
    old = plan.express()
    return sd.sheet("express", "Night Express", old["tempo"], old["bars"], old["tail"], old["lead"], old["hits"], old["parts"], old["shoves"])


def play(s):
    s.harmony(0, "A6 | A6 | A6 | E7sus")
    s.harmony(4, "A | A7/G | D/F# | A/E | F#m7 | Bm7 | E | E7")
    s.harmony(12, "A | A | D | Bm7 | F#m7 | D | E | E7")
    s.harmony(20, "F#m7 | C#m7 | D A/C# | F#m7 | E/G# | C#m7 | D A/C# | Bm7 E7")
    s.harmony(28, "A | Bm | C#m | D | D D#dim7 E7 Fdim7 | F#7 | F#7/A# | F#7")
    s.harmony(36, "B | B7/A | E/G# | C#m7 | G#m | E | F# | F#7")
    s.harmony(44, "B | B/D# | E | F# | G#m7 | F#7 | B G | A B | B | B")
    start(s)
    theme(s)
    drums(s)
    tunnel(s)
    build(s)
    tutti(s)
    keys(s)
    end(s)


def rails(s, bars, vel=1.0, sleigh=True, tamb=False):
    if sleigh:
        s.beatbox("sleigh", bars, "5.3.4.3.", vel)
    s.beatbox("kitside", bars, "3.2.....3.2.....", vel)
    if tamb:
        s.beatbox("tamb", bars, "....6.......6...", vel)


def boomchicka(s, bar, chords, vel, deep=True):
    s.bass([("Bass guitar", 28, -4), ("Basses", 28, 0, )], bar, chords, [(0, .7), (1, .5), (2, .7), (3, .5)], vel, "*", walk=(2,))
    chuck(s, "Steel guitar", bar, chords, 52, 67, CHICKA, vel - 14)
    if deep:
        s.bass([("Tuba", 34, -14)], bar, chords, [(0, .5), (2, .5)], vel, ".", walk=(1,))


def start(s):
    s.part = "start"
    s.hit("hiss", 0, 62, length=5, fout=1.6)
    s.hit("boiler", 0, 50, db=-6)
    steps = [(0, 78), (2, 70), (4, 82), (5, 62), (6, 78), (7, 64)] + [(8 + i / 2, 78 if i % 2 == 0 else 62) for i in range(8)] + [(12 + i / 4, (78, 52, 64, 56)[i % 4]) for i in range(15)]
    for beat, v in steps:
        s.hit("chuff", beat, v, length=.9 if beat < 8 else .45, rate=.82 + beat / 90)
    for beat, v in ((0, 78), (2, 64), (4, 80), (6, 68), (8, 82), (10, 70), (12, 84), (14, 76)):
        s.hit("boom", beat, v - 6)
        s.note("Contrabassoon", beat, .5, 33, v - 8, ".", role="bass")
        s.note("Tuba", beat, .5, 33, v - 12, ".", role="bass")
    for beat, pitch, v in ((1, 76, 58), (1.75, 73, 54), (2.5, 69, 56)):
        s.note("Vibraphone", beat, 1.5, pitch, v)
        s.note("Hand chimes", beat, 1.5, pitch, v - 6)
    s.hit("whistleball", 3.25, 56)
    s.lead((0, 4), [("Trumpets", 0, 0), ("Horns", -1, -2), ("Violins I", 0, 0, "*"), ("Vibraphone", 0, -8)], vel=88, shape=(0, 6))
    s.hit("toot", 5.5, 62, length=1.6, rate=2 ** (-9 / 12))
    s.hit("tootshort", 9.5, 60, length=.5, rate=2 ** (-9 / 12))
    s.hit("whistle", 10, 66, length=1.8, rate=2 ** (-9 / 12))
    woo(s, 5, "A6", 66, short=0, long=2, soft=True)
    woo(s, 9.5, "A6", 74, long=1.7, soft=True)
    s.line("Celli", 0, "pp A2/4 | A2/2 E3/2 <", role="bass")
    s.line("Basses", 0, "A1*/2 E1*/2 | A1*/1 A1*/1 E2*/1 E1*/1 | A1*/1 E2*/1 A1*/1 E2*/1 | E1*/1 B1*/1 E1*/.5 F#1*/.5 G#1*/.5 E1*/.5", 84, role="bass", slur=False)
    s.drive("Celli", 2, s.ch(2, 4), 40, GALLOP, 58, shape=(0, 16))
    s.drive("Violas", 2, s.ch(2, 4), 52, GALLOP, 50, shape=(0, 20))
    chuck(s, "Steel guitar", 2, s.ch(2, 4), 52, 67, CHICKA, 58)
    s.pad(["Violins II", "Violins I"], 2, "A6 | E7sus", 64, 76, curve=[(0, 36), (4, 48), (8, 82)], art="~")
    s.beatbox("brush", (2, 4), "3363336333633363", .75, shape=(.6, 1.15))
    s.beatbox("sleigh", (2, 4), "4.3.4.3.", .85, shape=(.7, 1.1))
    s.kit((3, 4), kick="7...7...7...7.7.", vel=.9)
    s.thunder(13.5, 2.5, "E3", 44, 92)
    s.runup([("Violins I", 0), ("Flute", 0), ("Clarinet", 0)], 16, A, 71, 88, vel=60, to=98)
    s.rip("horns", 16, "A4", 88)
    s.hit("swell", 16, 82, length=4, at_peak=True)


def theme(s):
    s.part = "theme"
    s.lead((4, 8), [("Violins I", 0, 4), ("Violins II", 0, 0), ("Clarinet", 0, 0), ("Trumpets", 0, -8), ("Xylophone", 0, -14)], vel=88, shape=(0, 3))
    s.lead((8, 12), [("Trumpets", 0, 2), ("Violins I", 0, 2), ("Horns", -1, -4), ("Flute", 1, -8), ("Xylophone", 0, -14)], vel=92, shape=(0, 6))
    boomchicka(s, 4, s.ch(4, 12), 76)
    s.drive("Celli", 4, s.ch(4, 12), 40, GALLOP, 50, shape=(0, 10))
    s.drive("Violas", 8, s.ch(8, 12), 52, GALLOP, 50, shape=(0, 12))
    s.kit((4, 8), kick="7...5...7...5...", vel=.85)
    s.beatbox("brush", (4, 8), "2262226222622263", .9)
    s.kit((8, 12), kick="7...6...7...6...", vel=.95)
    s.beatbox("snare", (8, 12), "2162216221622163", .8, shape=(.85, 1.1))
    rails(s, (4, 8), .8)
    rails(s, (8, 12), .9, tamb=True)
    s.beatbox("chuff", (4, 12), "3...2...3...2...", .85, db=-4)
    s.line("Bassoon", 4, "mf r/2 A3./.5 B3./.5 C#4/1 | r/2 A3./.5 B3./.5 C#4/1 | r/2 A3./.5 F#3./.5 D3/1 | r/2 E3./.5 F#3./.5 A3/1", slur=False)
    s.line("Flute", 5, "r/4 | mf r/2.75 F#6./.25 E6./.25 D6./.25 A5./.5 | r/4", role="fill", slur=False)
    s.line("Clarinet", 6, "r/3 F#4/1 | E4/2 C#4/2", 70)
    woo(s, 22.5, "A7/G", 76)
    s.line("Horns", 8, "mf C#4/1.5 E4/.5 F#4/2 | D4/1.5 F#4/.5 B4/2 | < G#4/1.5 B4/.5 E4/1 G#4/1 | B4/2 G#4/1 E4/1 f")
    s.line("Celli", 8, "mp A3/2 F#3/2 | F#3/2 D3/2 | < E3/2 B3/2 | G#3/2 B3/2 f", role="harmony")
    s.pad(["Violas", "Violins II"], 8, s.ch(8, 12), 55, 67, 54, 14)
    s.arpeggio("Banjo", 8, s.ch(8, 12), 55, 71, .25, [0, 2, 3, 1, 2, 3, 0, 2, 3, 1, 2, 3, 0, 2, 1, 3], 58)
    woo(s, 38.5, "Bm7", 82)
    for bar, n, v in ((4, "A2", 76), (5, "G2", 68), (6, "F#2", 70), (7, "E3", 68), (8, "F#2", 80), (9, "B2", 78), (10, "E3", 82)):
        s.timpani(bar * 4, n, v)
    for b, v in ((44, 74), (45.5, 74), (46.25, 78), (47, 84), (47.5, 90)):
        s.timpani(b, "E3", v)
    s.comp(["Trombones"] * 3, 10, "E | E7", 50, 65, [0, 1.5, 3], 74, ".", .6)
    gap(s, 30.1, 32)
    woo(s, 30.5, "A/E", 82, long=.9)
    s.hit("tootshort", 30.5, 50, length=.4, rate=2 ** (-9 / 12))
    s.roll(31, .95, (30, 78))
    s.rip("horns", 32, "A4", 88)
    s.hit("crash", 16, 90)
    s.hit("crash", 32, 92)
    s.hit("boom", 16, 88)
    s.hit("boom", 32, 84)
    s.fill(46, "h . h h l l f f", .85)
    s.runup([("Violins II", 0), ("Clarinet", 0), ("Flute", 0)], 48, A, 74, 88, vel=66, to=92)
    s.hit("swell", 48, 84, length=3, at_peak=True)


def drums(s):
    s.part = "drums"
    big = [("Trumpets", 0, 4), ("Horns", -1, 2), ("Violins I", 0, 4), ("Flute", 1, -8), ("Xylophone", 0, -14)]
    for b in (12, 14, 16, 18):
        s.lead((b, b + 1), big, vel=96)
        name = s.ch(b, b + 1)
        s.drive("Celli", b, name, 40, FULL, 70)
        s.drive("Violas", b, name, 52, FULL, 66)
        s.bass([("Basses", 28, 0), ("Tuba", 34, -4), ("Bass guitar", 28, -6)], b, name, BEAT, 88, ".", walk=(4,))
        s.comp(["Trombones"] * 3, b, name, 50, 65, [0, 1.5, 3], 82, ".", .6)
        s.runs("Violins II", b, name, A, 64, 81, 66, start=69)
        s.runs("Clarinet", b, name, A, 64, 81, 60, start=73)
        s.choir(b, name, 80, low=47, high=67)
        s.kit((b, b + 1), kick="8...7...8...7.7.", snare="2282228222822384", vel=.95)
        rails(s, (b, b + 1), .95, tamb=True)
        skins(s, (b, b + 1), 84, fill=0)
        s.hit("crash", b * 4, 96)
        s.timpani(b * 4, {"A": "A2", "D": "D3", "F#m7": "F#2", "E": "E3"}[name], 92)
    s.lead((13, 18), [("Xylophone", 0, 2), ("Marimba", 0, 0), ("Violins I", 0, 4, "*"), ("Piccolo", 1, -10, "."), ("Clarinet", 0, 0, ".")], vel=98, kinds=("drum",))
    for i, b in enumerate((13, 15, 17)):
        low = (("A2", "E3"), ("B2", "F#2"), ("D3", "A2"))[i]
        march(s, b, s.ch(b, b + 1), low, 102 + 3 * i)
        s.beatbox("quinto", (b, b + 1), "...6..7..6.6..7.")
        s.rip("horns", b * 4 + 4, ("A4", "A4", "G#4")[i], 88 + 3 * i)
        s.runup([("Violins II", 0), ("Flute", 0)], b * 4 + 4, A, 74, 85, vel=60, to=88)
    s.lead((19, 20), [("Trumpets", 0, 6), ("Horns", -1, 6), ("Violins I", 0, 6), ("Flute", 1, -4), ("Xylophone", 0, -8)], vel=99)
    for i, beat in enumerate((76, 77, 78)):
        s.stab(["Trombones", "Trombones", "Trombones", "Violas", "Violins II"], beat, "E7", 50, 71, .5, 96 + 3 * i, ".^")
        s.bass([("Basses", 28, 0), ("Tuba", 34, 0), ("Celli", 40, 0)], 19, "E7", [(i, .5)], 98, ".")
        s.shout_choir(beat, "E7", 94 + 4 * i)
        pound(s, beat, 98 + 4 * i, "E3", ring=.8)
        s.hit("crash", beat, 92 + 6 * i, length=.8 if i < 2 else None)
    s.gliss("Harp", 78.75, 1.25, "E F# G# B D", 57, 90, 70, down=True, shape=(4, -24))
    s.thunder(78.5, 1.5, "E3", 90, 34)


def tunnel(s):
    s.part = "tunnel"
    s.lead((20, 28), [("Hand chimes", 0, 2), ("Vibraphone", 0, 0), ("Celesta", 1, -2), ("Harp", 0, 0)], vel=68, kinds=("tile",), shape=(0, 4))
    s.lead((20, 28), [("Harmonica", 0, 0), ("Flute", 0, 2), ("Celesta", 0, 2), ("Harp", 0, 0)], vel=68, kinds=("glide",), shape=(0, 4))
    s.arpeggio("Harp", 20, s.ch(20, 28), 50, 68, .5, [0, 2, 1, 3, 2, 1, 3, 2], 40, shape=(0, 6))
    s.pad(["Celli", "Violas", "Violins II"], 20, s.ch(20, 28), 45, 64, curve=[(0, 36), (16, 40), (26, 46), (32, 68)])
    s.choir(24, s.ch(24, 28), 36, "u", low=48, high=71, curve=[(0, 30), (10, 40), (16, 62)])
    s.bass([("Basses", 28, 0)], 20, s.ch(20, 28), [(0, 1.5), (2.5, .5)], 58, "*", walk=(1,))
    for n in [n for n in s.score if 80 <= n["beat"] < 112 and n["kind"] == "tile"]:
        s.note("Celesta", n["beat"] + 1, .75, n["midi"], 40, role="fill")
        s.note("Violins II", n["beat"] + 1, .5, n["midi"], 42, "*", role="fill")
    for beat, v in ((80, 58), (84, 40), (88, 44), (92, 40), (96, 50), (100, 42), (104, 48)):
        s.hit("boom", beat, v)
    s.beatbox("kitside", (20, 28), "2.1.....2.1.....", .8)
    s.beatbox("shakdn", (24, 28), "2...1...2...1...", .8)
    s.beatbox("chuff", (20, 28), "1.......1.......", .8, db=-5)
    s.hit("tri", 80, 40)
    s.hit("tri", 96, 42)
    woo(s, 94.25, "F#m7", 48, long=1.2, winds=False)
    s.line("English horn", 23, "p r/2 r/.25 E4./.5 E4/1.25 | r/4", slur=False)
    s.line("Solo violin", 25, "pp G#5/3 E5/1 | < F#5/2 A5/2 | B5/2 D6/2 mf")
    s.beatbox("brush", (27, 28), "2223222422252336", .75, shape=(.6, 1.2))
    s.thunder(108, 4, "E3", 30, 84)
    s.runup([("Violins I", 0), ("Clarinet", 0)], 112, A, 71, 81, vel=50, to=84)
    s.hit("swell", 112, 78, length=4, at_peak=True)


def build(s):
    s.part = "build"
    s.lead((28, 32), [("Trumpets", 0, 2), ("Horns", -1, 2), ("Violins I", 0, 2), ("Clarinet", 0, -2), ("Xylophone", 0, -14)], vel=86, shape=(0, 14))
    chords = s.ch(28, 32)
    boomchicka(s, 28, chords, 78, deep=False)
    s.drive("Celli", 28, chords, 40, GALLOP, 58, shape=(0, 18))
    s.drive("Violas", 28, chords, 52, GALLOP, 54, shape=(0, 18))
    s.runs("Violins II", 30, s.ch(30, 32), A, 62, 81, 60, start=64, only=(2, 3))
    s.beatbox("snare", (28, 32), "2162216221622163", .8, shape=(.75, 1.2))
    s.kit((28, 32), kick="7...6...7...6...", vel=.95)
    rails(s, (28, 32), .9)
    notes = ("A2", "E3", "B2", "F#2", "C#3", "G#2", "D3", "A2")
    for i, beat in enumerate(range(112, 128, 2)):
        name = s.ch(28 + i // 2, 29 + i // 2)
        pound(s, beat, 88 + 3 * i, notes[i], metal=70 + 4 * i)
        s.stab(["Tuba", "Trombones", "Trombones", "Trombones"], beat, name, 33, 60, .5, 82 + 3 * i, ".>")
    for i, name in enumerate(chords.split(" | ")):
        woo(s, 114.5 + 4 * i, name, 78 + 6 * i, long=.95, low=57 + 2 * i, high=74 + 2 * i)
        s.stab(["Horns", "Horns", "Trumpets"], 114.5 + 4 * i, name, 55, 72, .35, 68 + 7 * i, ".")
        s.stab(["Horns", "Horns", "Trumpets"], 115 + 4 * i, name, 55, 72, .8, 72 + 7 * i)
    s.hit("tootshort", 126.5, 58, length=.5, rate=2 ** (-7 / 12))
    for k, (name, low, tone) in enumerate((("D", 38, "D3"), ("D#dim7", 39, "Eb3"), ("E7", 40, "E3"), ("Fdim7", 41, "F3"))):
        beat = 128 + k
        s.stab(["Trombones", "Trombones", "Trombones", "Horns", "Horns", "Violas", "Violins II"], beat, name, 50, 76, .7, 88 + 5 * k, ">")
        for player, octave in (("Tuba", 0), ("Basses", 0), ("Celli", 0), ("Bassoon", 12)):
            s.note(player, beat, .7, low + octave, 92 + 4 * k, ">", role="bass")
        pound(s, beat, 92 + 5 * k, tone, ring=.8)
        s.shout("ho", beat, 84 + 5 * k)
        s.shout_choir(beat, name, 84 + 6 * k)
        s.hit("ratchetcrank", beat + .5, 56)
        s.hit("ratchetcrank", beat + .75, 50)
    s.roll(128, 4, (24, 74))
    s.lead((33, 35), [("Trumpets", 0, 2), ("Horns", -1, 4), ("Violins I", 0, 4), ("Flute", 1, -6), ("Xylophone", 0, -12)], vel=94, shape=(0, 10))
    chords = s.ch(33, 35)
    s.stab(["Trombones", "Trombones", "Trombones", "Horns"], 132, "F#7", 49, 68, .9, 100, "^")
    s.hit("crash", 132, 96)
    for i, beat in enumerate((132, 134, 136, 138)):
        pound(s, beat, (108, 100, 103, 107)[i], ("F#2", "C#3")[i % 2], metal=84 + 3 * i)
        s.stab(["Tuba", "Trombones", "Trombones"], beat, "F#7", 34, 58, .5, 94 + 3 * i, ".>")
    s.drive("Celli", 33, chords, 42, FULL, 72, shape=(0, 14))
    s.drive("Violas", 33, chords, 54, FULL, 68, shape=(0, 14))
    s.bass([("Basses", 28, 0), ("Bass guitar", 28, -6)], 33, chords, [(0, .8), (1, .6), (2, .8), (3, .6)], 90)
    s.pad(["Trombones", "Horns", "Horns"], 33, chords, 52, 66, curve=[(0, 66), (8, 96)])
    s.choir(33, chords, 80, low=49, high=73, curve=[(0, 70), (8, 102)])
    s.runs("Violins II", 34, "F#7/A#", B, 66, 90, 78, start=66)
    s.runs("Clarinet", 34, "F#7/A#", B, 66, 88, 74, start=66)
    s.beatbox("snare", (33, 35), "3263326333633466", .9, shape=(.85, 1.2))
    s.kit((33, 35), kick="7...7...7...7...")
    rails(s, (33, 35))
    s.lead((35, 36), [("Trumpets", 0, 6), ("Horns", -1, 6), ("Violins I", 0, 6), ("Flute", 1, -4), ("Xylophone", 0, -8)], vel=102)
    for i, beat in enumerate((140, 140.75, 141.5)):
        s.stab(["Trombones", "Trombones", "Trombones", "Violas", "Violas", "Violins II"], beat, "F#7", 49, 73, .5, 100 + 4 * i, ".^")
        s.bass([("Basses", 28, 0), ("Tuba", 34, 0), ("Celli", 40, 0)], 35, "F#7", [(beat - 140, .5)], 100, ".")
        s.shout_choir(beat, "F#7", 98 + 4 * i, low=49)
        pound(s, beat, 104 + 4 * i, "F#2", ring=.7)
        s.hit("crash", beat, 94 + 6 * i, length=.6 if i < 2 else 1, fout=.3 if i < 2 else .3)
    s.hit("tootshort", 142.5, 74, length=.45, rate=2 ** (-7 / 12))
    s.hit("toot", 143, 78, length=.95, rate=2 ** (-7 / 12))
    s.odd.append((142.4, 144))
    woo(s, 142.5, "G#m7", 86, long=.85)
    s.hit("swell", 144, 96, length=1.25, at_peak=True)


def tutti(s):
    s.part = "tutti"
    chords = s.ch(36, 44)
    s.lead((36, 40), [("Trumpets", 0, 4), ("Violins I", 0, 6), ("Violins II", 0, 2), ("Horns", -1, 0), ("Flute", 1, -4), ("Piccolo", 1, -8), ("Xylophone", 0, -12)], vel=100, shape=(0, 2))
    s.lead((40, 44), [("Trumpets", 0, 6), ("Violins I", 0, 6), ("Violins II", 0, 4), ("Oboe", 0, 0), ("Flute", 1, -2), ("Piccolo", 1, -6), ("Glockenspiel", 0, -12), ("Xylophone", 0, -14)], vel=101, shape=(0, 4))
    s.rip("horns", 144, "B4", 104)
    s.rip("trombones", 144, "B3", 96)
    s.choir(36, chords, 92, low=47, high=71, curve=[(0, 92), (14, 86), (16, 96), (32, 108)])
    s.line("Horns", 38, "f G#4/2 B4/2 | E4/2 G#4/2 | ff D#4/1.5 F#4/.5 G#4/2 | E4/1.5 G#4/.5 B4/2 | < A#4/1.5 C#5/.5 F#4/1 A#4/1 | C#5/2 A#4/1 F#4/1 fff")
    s.line("Celli", 40, "f B3/2 G#3/2 | G#3/2 E3/2 | < F#3/2 C#4/2 | A#3/2 C#4/2 ff", role="harmony")
    s.comp(["Trombones"] * 3, 36, chords, 51, 66, HOOK, 88, ".", .55)
    s.drive("Celli", 36, s.ch(36, 40), 40, FULL, 76)
    s.drive("Violas", 36, chords, 52, FULL, 76)
    s.runs("Clarinet", 36, chords, B, 64, 83, 72, start=71)
    s.bass([("Basses", 28, 0), ("Tuba", 34, -2), ("Bass guitar", 28, -4)], 36, chords, BEAT, 94, ".", walk=(4,))
    chuck(s, "Steel guitar", 36, chords, 54, 69, CHICKA, 74)
    s.arpeggio("Banjo", 40, s.ch(40, 44), 57, 73, .25, [0, 2, 3, 1, 2, 3, 0, 2, 3, 1, 2, 3, 0, 2, 1, 3], 70)
    s.kit((36, 40), kick="8...7...8...7...", snare="2282228222822283", crash="8...............................................................")
    s.kit((40, 44), kick="8...8...8...8.8.", snare="2282228222822384", bell="7...6...7...6...")
    skins(s, (36, 44), 88)
    rails(s, (36, 44), 1, tamb=True)
    for bar, a, b in ((36, "B2", "F#2"), (37, "A2", None), (38, "G#2", "E3"), (39, "C#3", None), (40, "G#2", "Eb3"), (41, "E3", "B2"), (42, "F#2", "C#3"), (43, "F#2", None)):
        s.timpani(bar * 4, a, 98)
        if b:
            s.timpani(bar * 4 + 2, b, 86)
    for beat, v in ((173.5, 90), (174.25, 92), (175, 96), (175.5, 100)):
        s.timpani(beat, "F#2", v)
    gap(s, 158.1, 160)
    woo(s, 158.5, "C#m7", 104, long=.9, low=59, high=78)
    s.hit("tootshort", 158.5, 66, length=.4, rate=2 ** (-7 / 12))
    s.roll(159, .95, (44, 100))
    s.rip("horns", 160, "G#4", 104)
    s.runup([("Violins II", 0), ("Clarinet", 0)], 160, B, 74, 83, vel=66, to=98)
    s.hit("crash", 144, 116)
    s.hit("tamtam", 144, 80)
    s.hit("boom", 144, 110)
    s.hit("crash", 160, 110)
    s.note("Tubular bells", 144, 3, 71, 88)
    s.note("Tubular bells", 160, 3, 68, 84)
    woo(s, 150.5, "B7/A", 100, low=59, high=78, winds=False)
    woo(s, 166.5, "E", 102, low=59, high=78, winds=False)
    s.fill(174, "h . h h l l f f", 1)
    s.hit("swell", 176, 90, length=3, at_peak=True)


def keys(s):
    s.part = "keys"
    big = [("Trumpets", 0, 6), ("Violins I", 0, 6), ("Violins II", 0, 2), ("Horns", -1, 2), ("Flute", 1, -4), ("Piccolo", 1, -8), ("Xylophone", 0, -12)]
    s.lead((44, 45), [("Xylophone", 0, 4), ("Xylophone", 1, -2), ("Marimba", 0, 4), ("Piccolo", 1, -10, ".")], vel=98, shape=(0, 6))
    s.lead((45, 46), big, vel=99)
    s.lead((46, 47), [("Piano", 0, 6), ("Piano", 1, 2), ("Piano", -1, 0), ("Harp", 0, 0)], vel=100)
    s.lead((47, 48), big, vel=100)
    s.lead((48, 50), big, vel=103, shape=(0, 4))
    for bar, name in ((44, "B"), (46, "E")):
        beat = bar * 4
        s.stab(["Trombones", "Trombones", "Trombones", "Violas", "Violins II"], beat, name, 47, 64, .5, 98, ".^")
        s.stab(CHOIR[:3], beat, name, 47, 64, .5, 96, ".^")
        s.bass([("Basses", 28, 0), ("Tuba", 34, 0), ("Celli", 40, 0)], bar, name, [(0, .5)], 98, ".")
        pound(s, beat, 102, {"B": "B2", "E": "E3"}[name])
        s.hit("crash", beat, 104, length=1.5, fout=.6)
        s.bass([("Upright bass", 28, 0), ("Basses", 28, -4)], bar, name, [(1, .5), (2, .5), (3, .5)], 82, "*", walk=(0, 2))
        s.beatbox("clap", (bar, bar + 1), "....7.......7...", crew=3)
        s.beatbox("kitside", (bar, bar + 1), "..5.4.5...5.4.55")
        s.beatbox("wood", (bar, bar + 1), "....5.5...5.5...")
        s.rip("trombones", beat + 4, ("D#4", "C#4")[bar == 46], 92)
        s.roll(beat + 3, .95, (30, 84))
    for bar in (45, 47):
        name = s.ch(bar, bar + 1)
        s.drive("Violas", bar, name, 52, FULL, 76)
        s.drive("Celli", bar, name, 40, FULL, 76)
        s.bass([("Basses", 28, 0), ("Tuba", 34, -2), ("Bass guitar", 28, -4)], bar, name, BEAT, 94, ".", walk=(4,))
        s.comp(["Trombones"] * 3, bar, name, 51, 66, HOOK, 88, ".", .55)
        s.choir(bar, name, 96, low=47, high=71)
        s.kit((bar, bar + 1), kick="8...8...8...8...", snare="2282228222822284", bell="7...6...7...6...")
        skins(s, (bar, bar + 1), 90, fill=0)
        rails(s, (bar, bar + 1), 1, tamb=True)
        s.timpani(bar * 4, {45: "Eb3", 47: "F#2"}[bar], 98)
        s.timpani(bar * 4 + 2, {45: "B2", 47: "C#3"}[bar], 92)
    chords = s.ch(48, 50)
    s.choir(48, chords, 104, low=47, high=73, curve=[(0, 98), (8, 114)])
    s.comp(["Trombones"] * 3, 48, chords, 51, 66, HOOK, 94, ".", .55)
    s.drive("Celli", 48, chords, 40, FULL, 82)
    s.drive("Violas", 48, chords, 52, FULL, 82)
    s.runs("Clarinet", 48, chords, B, 64, 86, 78, start=71)
    s.bass([("Basses", 28, 0), ("Tuba", 34, 0), ("Bass guitar", 28, -4)], 48, chords, BEAT, 98, ".", walk=(4,))
    s.kit((48, 49), kick="8...8...8...8.8.", snare="2282228222822384", bell="7...6...7...6...")
    s.fill(196, "ksc . s s kh h l l kf f l l kf f s s", 1)
    skins(s, (48, 50), 94, fill=0)
    rails(s, (48, 50), 1.05, tamb=True)
    for beat, n, v in ((192, "G#2", 104), (194, "Eb3", 92), (196, "F#2", 104), (197.5, "F#2", 92), (198.25, "F#2", 94), (199, "F#2", 100), (199.5, "F#2", 104)):
        s.timpani(beat, n, v)
    s.hit("crash", 192, 112)
    s.hit("boom", 192, 106)
    s.runup([("Violins II", 0), ("Piccolo", 0), ("Clarinet", 0)], 200, B, 73, 88, vel=74, to=104)
    s.hit("swell", 200, 96, length=3, at_peak=True)


def end(s):
    s.part = "end"
    s.lead((50, 52), [("Trumpets", 0, 6), ("Violins I", 0, 8), ("Violins II", 0, 4), ("Flute", 1, -4), ("Piccolo", 0, -10), ("Oboe", 0, 0), ("Xylophone", 0, -12)], vel=104)
    for player, text in (("Horns", "ff F#4/2 G4/2 | < A4/1 C#5/.9 r/.1 F#4^/2 fff"), ("Trombones", "ff D#4/2 D4/2 | < C#4/1.9 r/.1 D#4^/2 fff"), ("Trombones", "ff B3/2 B3/2 | < A3/1.9 r/.1 B3^/2 fff"), ("Violas", "ff F#4/2 G4/2 | < A4/1.9 r/.1 F#4^/2 fff"),
                         ("Clarinet", "ff D#5/2 D5/2 | < E5/1.9 r/.1 D#5^/2 fff"), ("Celli", "ff B2/2 G2/2 | < A2/1.9 r/.1 B2^/2 fff"), ("Basses", "ff B1/2 G1/2 | < A1/1.9 r/.1 B1^/2 fff"), ("Tuba", "f B1/2 G2/2 | < A1/1.9 r/.1 B1^/2 ff"),
                         ("Contrabassoon", "ff B1/2 G1/2 | < A1/1.9 r/.1 B1^/2 fff"), ("Violins II", "r/4 | f < C#5/1.9 r/.1 F#5^/2 fff"), ("Trumpets", "r/4 | f < E5/1.9 r/.1 D#5^/2 fff"), ("Violins I", "r/4 | f < E5/1 A5/.9 r/.1 B5^/2 fff")):
        s.line(player, 50, text, role="bass" if player in ("Celli", "Basses", "Tuba", "Contrabassoon") else "harmony")
    s.choir(50, "B G | A B", 108, low=47, high=78)
    s.gliss("Harp", 200, 2, "B D# F#", 59, 95, 60, shape=(0, 12))
    s.gliss("Harp", 202, 2, "G B D", 55, 95, 60, shape=(0, 12))
    s.gliss("Harp", 204, 1.8, "A C# E", 57, 97, 62, shape=(0, 14))
    s.kit((50, 51.5), kick="8.....6.8.6.....", snare="....8.......8...", bell="7...7...")
    s.beatbox("sleigh", (50, 51.5), "5.4.5.4.", 1)
    for beat, n, v in ((200, "B2", 106), (202, "G2", 100), (206, "B2", 112)):
        pound(s, beat, v, n, ring=1.8)
    s.thunder(204, 1.9, "A2", 76, 108)
    s.roll(204, 1.9, (44, 100))
    s.hit("crash", 200, 114)
    s.hit("crash", 202, 96)
    s.hit("crash", 204, 90)
    s.hit("tamtam", 200, 80)
    s.hit("swell", 206, 98, length=2, at_peak=True)
    s.hit("crash", 206, 118)
    s.hit("tamtam", 206, 92)
    s.hit("anvildeep", 206, 90)
    s.note("Tubular bells", 200, 2, 71, 94)
    s.note("Tubular bells", 206, 4, 71, 100)
    s.note("Piano", 206, 2, 35, 100, role="bass")
    s.note("Piano", 206, 2, 47, 100, role="bass")
    s.hit("tootshort", 209, 58, length=.45, rate=2 ** (-7 / 12))
    s.hit("toot", 209.75, 60, length=1.8, rate=2 ** (-7 / 12))
    s.stab(["Clarinet", "Oboe", "Flute"], 209, "G#m7", 66, 78, .4, 54, ".")
    s.stab(["Clarinet", "Oboe", "Flute"], 209.75, "G#m7", 66, 78, 1.6, 54, "")
    s.hit("hiss", 208.3, 48, length=5, fout=2)
