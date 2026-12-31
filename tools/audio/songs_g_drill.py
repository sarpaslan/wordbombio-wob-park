import songs_c_score as plan
import songs_d_score as sd
from songs_g_band import BEAT, CHOIR, FULL, GALLOP, HOOK, march, pound, skins

SEED = 108
LEVELS = {"Violas": 2, "Celli": 2, "Horns": 1, "Trombones": 1.5, "Tenors": 1, "Altos": 1, "Basses": -2, "Bass guitar": -2.5, "Tuba": -1, "Big drums": -1, "Snare": 5, "Small percussion": 2, "Metal": 3}
ROOMS = {}
MIX = {"lead": 0, "low": -1.5, "mud": 1.2, "air": 1.5}
DARK = "A B C D E F G#"
SUN = "A B C# D E F# G#"
WAVE = [0, 2, 3, 4, 5, 4, 3, 2, 0, 2, 3, 4, 5, 4, 3, 2]
STOMP = (0, 1.5, 3)
TROLL = "ff A2>/1.5 C3>/1.5 B2./.5 G#2./.5 | A2>/1.5 E3>/1.5 D#3./.5 E3./.5 | f A2>/1.5 C3>/1.5 B2./.5 G#2./.5 | F2>/1.5 A2>/1.5 G#2./.5 A2./.5 | D3>/1.5 F3>/1.5 E3./.5 C#3./.5 | F2>/.75 F2./.75 F2>/.75 F2./.75 A2>/.5 F2>/.5 | E2>/1.5 G#2>/1.5 B2./.5 D3./.5 | E2>/1.5 E3>/1.5 D3./.5 B2./.5"


def score():
    old = plan.drill()
    return sd.sheet("drill", "The Big Drill", old["tempo"], old["bars"], old["tail"], old["lead"], old["hits"], old["parts"], old["shoves"])


def play(s):
    s.harmony(0, "Am | Am E7 | Am | Am/G | F | Am | E7 | E7")
    s.harmony(8, "Am | F | Dm | C | E7 | Am | F Dm7 | E7")
    s.harmony(16, "Am | Am | Am | F | Dm | Dm/F | E | E7")
    s.harmony(24, "Am | F | Dm Dm Dm Am/C | C | E/G# | Am | F | E7")
    s.harmony(32, "Am | F | Dm | Bm7b5/D | E | Am | C C#dim7 Dm D#dim7 | E7")
    s.harmony(40, "A | F#m7 | D | Bm7 | E/G# | E7 | D E | A A D/A E7sus | A")
    tiptoe(s)
    crystals(s)
    chase(s)
    organ(s)
    gallop(s)
    sunrise(s)
    end(s)


def picks(s, bars, vel=1.0, pattern="......2.....2..."):
    s.beatbox("anvil", bars, pattern, vel, rate=1.26, db=-2)


def tiptoe(s):
    s.part = "tiptoe"
    s.lead((0, 8), [("Bassoon", -1, 6, "."), ("Clarinet", 0, 4, "."), ("Violins I", 0, 2, "*"), ("Celli", -1, 2, "*"), ("Marimba", 0, -6)], vel=74, shape=(0, 8))
    s.line("Basses", 0, "A1*/2 E2*/2 | A1*/2 E1*/1 G#1*/1 | A1*/2 E2*/2 | G1*/2 G2*/1 G1*/1 | F1*/2 C2*/2 | A1*./.5 r/3.5 | E2*/2 B1*/2 | E2*/1 B1*/1 G#1*/1 E1*/1", 76, role="bass", slur=False)
    s.line("Bass clarinet", 0, "A2./.5 r/3.5 | r/4 | A2./.5 r/1 E3./.5 r/2 | G2./.5 r/1 E3./.5 r/2 | F2./.5 r/1 C3./.5 r/2 | r/4 | E2./.5 r/1 B2./.5 r/2 | E3./.5 r/1 D3./.5 r/1 B2./.5 r/.5", 64, role="bass", slur=False)
    s.comp(["Violas", "Violas", "Violins II"], 0, "Am | Am E7 | Am | Am/G | F", 52, 69, [1, 3], 54, "*", .4)
    s.comp(["Violas", "Violas", "Violins II"], 6, "E7 | E7", 52, 69, [1, 3, (3.5, -8)], 60, "*", .4)
    s.line("Flute", 2, "r/4 | mp r/3 E5./.25 C5./.25 A4./.5 | r/4 | r/4 | r/4 | r/3 B5./.25 G#5./.25 E5./.5", slur=False, role="fill")
    s.line("Clarinet", 0, "r/4 | mp r/1 E4./.5 D#4./.5 E4./.5 r/1.5", slur=False)
    picks(s, (0, 5))
    picks(s, (6, 8))
    s.beatbox("logdrumhi", (0, 5), "....2.......2.1. ....2.....1.2...", .85)
    s.beatbox("logdrumhi", (6, 8), "....2.......2.1. ....2...2.1.2.12", .9)
    s.beatbox("tri", (0, 5), "................ ....3...........", .7)
    s.beatbox("shakdn", (3, 5), "..2...2...2...2.", .8)
    s.beatbox("shakdn", (6, 8), "..2...2...2...2.", .9)
    s.odd.append((20, 24))
    s.rip("trombones", 21.75, "A3", 88, before=1.4, after=.12)
    s.fall(22, "A3", 82, length=1.6)
    s.note("Contrabassoon", 21, 1.2, 33, 62, role="bass", to=80)
    s.note("Contrabassoon", 22.25, 1.25, 28, 76, role="bass", to=44)
    s.line("Flute", 5, "p r/3 E6./.25 r/.75", slur=False, role="fill")
    s.timpani(28, "E3", 50)
    s.timpani(30, "E3", 56)
    s.runup([("Harp", 0)], 32, "E F# G# B D", 64, 88, vel=40, to=62)


def crystals(s):
    s.part = "crystals"
    chords = s.ch(8, 15)
    s.lead((8, 15), [("Celesta", 0, 6), ("Celesta", 1, 0), ("Harp", 0, 2), ("Vibraphone", 0, 0), ("Violins I", 0, -4, "*")], vel=70, kinds=("step",), shape=(0, 8))
    s.lead((8, 16), [("Hand chimes", 0, 4), ("Vibraphone", 0, 2), ("Celesta", 1, 2), ("Harp", 0, 2)], vel=74, kinds=("tile",), shape=(0, 4))
    s.lead((14, 15), [("Flute", 0, 6), ("Violins I", 0, 2), ("Celesta", 0, 4), ("Harp", 0, 2)], vel=80, kinds=("glide",))
    s.pad(["Celli", "Violas", "Violins II"], 8, chords, 45, 67, curve=[(0, 34), (16, 42), (24, 56), (28, 44)])
    s.choir(10, s.ch(10, 15), 40, "u", low=48, high=71, curve=[(0, 32), (14, 52), (18, 64), (20, 44)])
    s.arpeggio("Harp", 8, chords, 45, 64, .5, [0, 2, 1, 3, 2, 1, 3, 2], 40, shape=(0, 8))
    s.bass([("Basses", 28, 0)], 8, chords, [(0, 1.4), (1.5, 1.4), (3, .8)], 60, "*", walk=(2,))
    s.line("Bassoon", 9, "p r/1 C4/1 A3/1 F3/1 | D3/3 r/1 | r/1 E3/1 G3/1 C4/1 | B3/3 r/1 | r/1 C4/1 E4/1 A3/1 | < A3/2 F3/2 mf")
    s.line("English horn", 11, "pp r/2 G4/2 | G#4/3 r/1 | r/2 A4/2 | < C5/2 D5/2 mf")
    s.line("Oboe", 9, "p r/3 A4./.5 C5./.5 | r/4 | r/3 G4./.5 E5./.5 | r/4 | r/3 E5./.5 D5./.5", role="fill", slur=False)
    picks(s, (8, 15), .85)
    s.beatbox("tri", (8, 15), "3...............", .8)
    s.beatbox("shakdn", (8, 14), "2.1.2.1.2.1.2.1.", .75)
    for bar in range(8, 14):
        s.hit("boom", bar * 4, 44)
    s.hit("windchimes", 57.5, 48, length=4)
    s.hit("swell", 57.5, 56, length=2, at_peak=True)
    s.runup([("Harp", 0), ("Celesta", 0)], 57.5, "F G A C", 72, 88, vel=44, to=62)
    s.line("Basses", 15, "pp E1/2.75 r/1.25", role="bass")
    s.pad(["Celli", "Celli"], 15, "E7", 44, 56, art="~", curve=[(0, 34), (2.8, 56), (4, 30)])
    s.hit("ratchetcrank", 61, 40)
    s.hit("ratchetcrank", 61.5, 46)
    s.hit("ratchetcrank", 62.5, 52)
    s.hit("ratchetcrank", 62.75, 56)
    s.hit("ratchetcrank", 63, 62)


def riff(s, bars, vel=0, low=True):
    cut = " | ".join(x.strip() for x in TROLL.split("|")[bars[0] - 16:bars[1] - 16])
    for player, octave, lift in (("Trombones", 0, 0), ("Celli", 0, -2), ("Bassoon", 0, 0), ("Tuba", 0, -4), ("Basses", -1, 0), ("Contrabassoon", -1, 0)):
        s.line(player, bars[0], cut, 96 + vel + lift, octave, role="bass", slur=False)


def chase(s):
    s.part = "chase"
    riff(s, (16, 18), 7)
    s.hit("crash", 64, 116)
    s.hit("tamtam", 64, 96)
    s.hit("boiler", 64, 90)
    s.hit("anvildeep", 64, 96)
    pound(s, 64, 116, "A2", metal=90)
    s.stab(["Horns", "Horns", "Trumpets", "Violas", "Violins II"], 64, "Am", 52, 77, 1.4, 104, "^")
    s.stab(CHOIR, 64, "Am", 45, 69, 2.8, 104, "o")
    s.beatbox("ratchet", (16, 17), "........5.......", 1, db=0)
    pound(s, 65.5, 96)
    pound(s, 67, 96)
    chords = s.ch(17, 24)
    for i, (low, up) in enumerate((("A2", "A2"), ("A2", "E3"), ("F2", "C3"), ("D3", "A2"), (None, None), ("E3", "B2"), ("E3", "B2"))):
        bar = 17 + i
        if low:
            for k in STOMP:
                pound(s, bar * 4 + k, 98 + i if k == 0 else 90 + i, low if k < 3 else up, crew=3, ring=1.1)
                s.hit("stomp", bar * 4 + k, 96, crew=3)
        s.hit("anvil", bar * 4 + 1, 74, length=.7)
        s.hit("anvil", bar * 4 + 2.5, 82, length=.7)
    s.stab(CHOIR[:2] + CHOIR[:2], 68, "Am", 45, 64, .6, 88, "o.")
    s.shout("ho", 71, 92)
    s.rip("trombones", 72, "A3", 92)
    riff(s, (18, 21), -8)
    riff(s, (22, 24), -4)
    s.lead((18, 22), [("Horns", -1, 6), ("Trumpets", 0, 0), ("Clarinet", 0, 0), ("Violins I", 0, 0), ("Xylophone", 0, -10)], vel=92, shape=(0, 6))
    s.lead((22, 24), [("Trumpets", 0, 4), ("Horns", -1, 6), ("Violins I", 0, 4), ("Flute", 1, -6), ("Xylophone", 0, -10)], vel=95, shape=(0, 4))
    s.drive("Violas", 17, s.ch(17, 21), 52, WAVE, 62, shape=(0, 10), accents=(0, 6, 12))
    s.drive("Violas", 22, s.ch(22, 24), 52, WAVE, 74, shape=(0, 10), accents=(0, 6, 12))
    s.comp(["Violins II", "Violins II"], 18, s.ch(18, 21), 60, 72, [1, 2.5], 64, "*", .4)
    for i, name in enumerate(s.ch(18, 21).split(" | ")):
        for at in (0, 1.5):
            s.stab(CHOIR, 72 + 4 * i + at, name, 45, 67, 1.3, 78 + 6 * i, "o")
    s.choir(22, s.ch(22, 24), 80, "", low=47, high=71, curve=[(0, 80), (8, 104)])
    s.line("Flute", 18, "mf r/3 E6./.25 C6./.25 A5./.5 | r/4 | r/3 F6./.25 D6./.25 A5./.5", role="fill", slur=False)
    s.line("Oboe", 18, "mf r/3 C6./.25 A5./.25 E5./.5 | r/4 | r/3 D6./.25 A5./.25 F5./.5", 62, role="fill", slur=False)
    s.beatbox("snare", (18, 21), "3112212131122121", .85, shape=(.85, 1.05))
    s.beatbox("snare", (22, 24), "3112312231223234", .9, shape=(1, 1.15))
    s.beatbox("shakdn", (17, 24), "4.2.4.2.4.2.4.2.", .85)
    s.beatbox("clapcrowd", (18, 21), "....5.......6...", .95)
    s.kit((18, 21), kick="8.....7.....7...", hat="4.3.4.3.4.3.4.3.", vel=.95)
    s.kit((22, 24), kick="8.....7.....7...", snare="....7.......7.23", hat="5.3.5.3.5.3.5.3.")
    for i, beat in enumerate((0, .75, 1.5, 2.25, 3, 3.5)):
        pound(s, 84 + beat, 104 + 2 * i, ("D3", "A2")[i % 2], metal=84, ring=.8)
        s.stab(["Trombones", "Trombones", "Trombones", "Horns", "Violas"], 84 + beat, "Dm/F", 50, 66, .4, 94 + 2 * i, ".^")
        s.bass([("Tuba", 34, 0), ("Basses", 28, 0), ("Celli", 40, 0)], 21, "Dm/F", [(beat, .4)], 98, ".")
        s.stab(CHOIR[:3], 84 + beat, "Dm/F", 45, 65, .35, 96 + 2 * i, "o.^")
        s.hit("stomp", 84 + beat, 100, crew=3)
    s.timpani(94.25, "B2", 88, ring=.8)
    s.timpani(95.5, "E3", 104, ring=1)
    s.hit("stomp", 95.5, 96, crew=3)
    s.runup([("Violins II", 0), ("Clarinet", 0), ("Violins I", 0)], 96, DARK, 69, 88, vel=64, to=100)
    s.thunder(94, 2, "E3", 60, 104)
    s.hit("swell", 96, 96, length=3, at_peak=True)


def organ(s):
    s.part = "organ"
    chords = s.ch(24, 32)
    s.lead((24, 30), [("Organ", 0, 4), ("Organ", -1, 0), ("Trumpets", 0, -2), ("Violins I", 0, 0), ("Horns", -1, 0), ("Piano", 0, 0)], vel=94, kinds=("pipe",), shape=(0, 6))
    s.lead((30, 32), [("Trumpets", 0, 4), ("Organ", 0, 0), ("Horns", -1, 4), ("Violins I", 0, 4), ("Flute", 1, -6), ("Xylophone", 0, -10)], vel=98, kinds=("", "burst"))
    s.pad(["Organ", "Organ", "Organ"], 24, chords, 45, 62, 62, 14)
    s.note("Organ", 96, 3.8, 33, 84, role="bass")
    s.bass([("Organ", 28, 0), ("Basses", 28, 2)], 25, s.ch(25, 31), [(0, 2.95), (3, .95)], 80, "")
    s.choir(24, s.ch(24, 31), 90, low=45, high=69, curve=[(0, 100), (3, 80), (16, 88), (28, 106)])
    s.drive("Celli", 24, s.ch(24, 31), 40, WAVE, 72, accents=(0, 6, 12), shape=(0, 12))
    s.drive("Violas", 28, s.ch(28, 31), 52, WAVE, 70, accents=(0, 6, 12), shape=(0, 10))
    s.pad(["Violins II", "Violins II"], 24, s.ch(24, 31), 57, 69, art="~", curve=[(0, 50), (28, 80)])
    s.line("Trombones", 24, "f A3/3 E3/1 | F3/3 A3/1 | D3/3 E3/1 | C3/2 E3/2 | < E3/2 G#3/2 | A3/3 E3/1 | F3/4 ff", role="harmony")
    s.bass([("Tuba", 34, 0), ("Celli", 40, -8)], 24, s.ch(24, 31), [(0, 1.2), (1.5, 1.2), (3, .8)], 84, "")
    s.line("Flute", 24, "r/4 | f r/3 C6./.25 D6./.25 E6./.25 F6./.25 | E6./.5 r/3.5 | r/3 G5./.25 A5./.25 B5./.25 C6./.25 | B5./.5 r/3.5 | r/3 A5./.25 B5./.25 C6./.25 D6./.25 | C6./.5 r/3.5", role="fill", slur=False)
    s.line("Clarinet", 24, "r/4 | f r/3 A5./.25 B5./.25 C6./.25 D6./.25 | A5./.5 r/3.5 | r/3 E5./.25 F5./.25 G5./.25 A5./.25 | G#5./.5 r/3.5 | r/3 E5./.25 G#5./.25 A5./.25 B5./.25 | A5./.5 r/3.5", role="fill", slur=False)
    for bar, n, up in ((24, "A2", "E3"), (25, "F2", "C3"), (26, "D3", "A2"), (27, "C3", "G2"), (28, "G#2", "E3"), (29, "A2", "E3"), (30, "F2", "C3")):
        s.timpani(bar * 4, n, 96)
        s.timpani(bar * 4 + 1.5, n, 78)
        s.timpani(bar * 4 + 3, up, 84)
        s.hit("boom", bar * 4, 92)
        s.hit("taiko", bar * 4, 92, crew=3)
        s.hit("anvil", bar * 4 + 2.5, 70, length=.8)
    skins(s, (28, 31), 84, rhythm=(0, 1.5, 3), fill=0)
    s.kit((28, 31), kick="8.....7.....7...", snare="....7.......7...", vel=.95)
    s.beatbox("snare", (28, 31), "3112311231123121", .9, shape=(.9, 1.1))
    s.beatbox("tamb", (24, 31), "....5.......5...", .9)
    for beat, v in ((96, 116), (104, 102), (112, 108), (120, 108)):
        s.hit("crash", beat, v)
    s.hit("tamtam", 96, 84)
    for i, beat in enumerate((124, 125.5, 127)):
        s.stab(["Trombones", "Trombones", "Trombones", "Violas", "Violas", "Violins II"], beat, "E7", 50, 71, .6, 98 + 4 * i, ".^")
        s.bass([("Tuba", 34, 0), ("Basses", 28, 0), ("Celli", 40, 0)], 31, "E7", [(beat - 124, .5)], 98, ".")
        s.shout_choir(beat, "E7", 98 + 4 * i, low=47, high=71)
        pound(s, beat, 102 + 3 * i, "E3", ring=.8)
        s.hit("crash", beat, 94 + 6 * i, length=1, fout=.4)
        if i < 2:
            s.beatbox("taikostick", (beat / 4 + .1875, beat / 4 + .3125), "56", crew=2)
    s.roll(127.25, .7, (50, 92))


def gallop(s):
    s.part = "gallop"
    theme = [("Trumpets", 0, 4), ("Violins I", 0, 4), ("Violins II", 0, 0), ("Oboe", 0, 0), ("Horns", -1, 0), ("Xylophone", 0, -12)]
    for bar in (32, 34):
        name = s.ch(bar, bar + 1)
        s.lead((bar, bar + 1), theme, vel=96)
        s.drive("Celli", bar, name, 40, FULL, 76)
        s.drive("Violas", bar, name, 52, GALLOP, 72)
        s.bass([("Basses", 28, 0), ("Tuba", 34, -4), ("Bass guitar", 28, -4)], bar, name, BEAT, 92, ".", walk=(4,))
        s.comp(["Trombones"] * 3, bar, name, 50, 66, [0, 1.5, 3], 84, ".", .6)
        s.choir(bar, name, 84, low=48, high=71)
        s.kit((bar, bar + 1), kick="8...7...8...7.7.", snare="2262227222622374", vel=.95)
        skins(s, (bar, bar + 1), 88, fill=0)
        s.beatbox("sleigh", (bar, bar + 1), "5.3.4.3.", .9)
        s.beatbox("tamb", (bar, bar + 1), "....6.......6...", 1)
        s.timpani(bar * 4, ("A2", "D3")[bar == 34], 98)
        s.hit("crash", bar * 4, 106 if bar == 32 else 98)
    s.lead((33, 36), [("Violins I", 0, 4), ("Violins II", 0, 0), ("Flute", 0, 2), ("Trumpets", 0, -4), ("Celli", -1, 2), ("Harp", 0, -4)], vel=92, kinds=("glide",))
    for bar in (33, 35):
        name = s.ch(bar, bar + 1)
        s.pad(["Violas", "Horns", "Horns"], bar, name, 50, 65, 64, 10)
        s.choir(bar, name, 62, "u", low=48, high=69, curve=[(0, 60), (4, 76)])
        s.arpeggio("Harp", bar, name, 53, 72, .25, [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 4, 3, 2, 1], 56)
        s.runs("Clarinet", bar, name, DARK, 64, 83, 58, start=69, only=(1, 3))
        s.bass([("Basses", 28, 0), ("Upright bass", 28, 0)], bar, name, [(0, 1.4), (1.5, 1.4), (3, .8)], 80, "*", walk=(2,) if bar == 33 else ())
        s.beatbox("anvil", (bar, bar + 1), "......4.....4...", rate=1.26)
        s.beatbox("shakdn", (bar, bar + 1), "4.3.4.3.4.3.4.3.")
        s.beatbox("taikostick", (bar, bar + 1), "6..4..6..4..6.56", .95)
        s.roll(bar * 4 + 3, .95, (30, 78))
    for i, (bar, pair) in enumerate(((36, ("E3", "B2")), (37, ("A2", "E3")))):
        name = s.ch(bar, bar + 1)
        march(s, bar, name, pair, 104 + 4 * i)
        s.beatbox("anvil", (bar, bar + 1), "..4...4...4...4.", rate=1.26)
    s.lead((36, 38), [("Xylophone", 0, 2), ("Marimba", 0, 0), ("Violins I", 0, 4, "*"), ("Piccolo", 1, -10, "."), ("Clarinet", 0, 0, ".")], vel=98, kinds=("drum",))
    for k, (name, low, tone) in enumerate((("C", 36, "C3"), ("C#dim7", 37, "C#3"), ("Dm", 38, "D3"), ("D#dim7", 39, "Eb3"))):
        beat = 152 + k
        s.stab(["Trombones", "Trombones", "Trombones", "Horns", "Horns", "Violas", "Violins II"], beat, name, 50, 76, .7, 90 + 5 * k, ">")
        for player, octave in (("Tuba", 0), ("Basses", 0), ("Celli", 0), ("Contrabassoon", 0)):
            s.note(player, beat, .7, low + octave, 94 + 4 * k, ">", role="bass")
        pound(s, beat, 94 + 5 * k, tone, metal=76 + 5 * k, ring=.8)
        s.shout("ho", beat, 86 + 5 * k)
        s.stab(CHOIR, beat, name, 48, 72, .5, 88 + 6 * k, "o.^")
        s.hit("ratchetcrank", beat + .5, 58)
        s.hit("ratchetcrank", beat + .75, 52)
    s.roll(152, 4, (28, 84))
    s.stab(["Trombones", "Trombones", "Trombones", "Horns", "Horns", "Violas"], 156, "E7", 50, 70, .5, 108, ".^")
    s.shout_choir(156, "E7", 108, low=47, high=71)
    s.bass([("Tuba", 34, 0), ("Basses", 28, 0), ("Celli", 40, 0), ("Contrabassoon", 28, 0)], 39, "E7", [(0, .5)], 104, ".")
    pound(s, 156, 112, "E3", metal=96, ring=.8)
    s.hit("crash", 156, 104, length=1, fout=.6)
    s.lead((39, 40), [("Horns", -1, 2), ("Trumpets", 0, 0), ("Violins I", 0, 2), ("Oboe", 0, 0), ("Glockenspiel", 0, -14)], vel=74, shape=(0, 34))
    s.pad(["Violas", "Violins II"], 39, "E7", 55, 68, art="~", curve=[(0, 30), (1, 34), (4, 96)])
    s.choir(39, "E7", 40, low=47, high=71, curve=[(0, 26), (1, 30), (4, 100)])
    s.line("Basses", 39, "r/1 ppp < E1/3 ff", role="bass")
    s.thunder(157, 3, "E3", 30, 112)
    s.runup([("Harp", 0), ("Clarinet", 0), ("Violins II", 0)], 160, "E F# G# B D", 64, 92, vel=54, to=100)
    s.hit("swell", 160, 104, length=4, at_peak=True)


def sunrise(s):
    s.part = "sunrise"
    chords = s.ch(40, 47)
    s.lead((40, 46), [("Trumpets", 0, 6), ("Violins I", 0, 6), ("Violins II", 0, 2), ("Oboe", 0, 0), ("Flute", 1, -2), ("Piccolo", 1, -6), ("Glockenspiel", 0, -12), ("Xylophone", 0, -14)], vel=100, shape=(0, 4))
    s.lead((46, 47), [("Trumpets", 0, 6), ("Violins I", 0, 6), ("Violins II", 0, 2), ("Flute", 1, -4), ("Oboe", 0, 0), ("Xylophone", 0, -8)], vel=103, shape=(0, 6))
    s.rip("horns", 160, "A4", 108)
    s.rip("trombones", 160, "A3", 98)
    s.line("Horns", 40, "ff E4>/1.5 C#4/1.5 B3/.5 C#4/.5 | A3>/1.5 F#4/1.5 E4/.5 C#4/.5 | F#4>/1.5 D4/1.5 C#4/.5 D4/.5 | B3>/1.5 F#4/1.5 E4/.5 D4/.5 | G#4>/1.5 E4/1.5 D#4/.5 E4/.5 | B3>/1.5 G#4/1.5 F#4/.5 E4/.5 | < A4/2 B4/2 fff")
    s.line("Celli", 40, "f C#4/2 A3/2 | A3/2 C#4/2 | A3/2 F#3/2 | D3/2 F#3/2 | B3/2 G#3/2 | B3/2 D4/2 | < F#3/2 G#3/2 ff", role="harmony")
    s.choir(40, chords, 100, low=49, high=73, curve=[(0, 106), (3, 94), (16, 98), (28, 112)])
    s.comp(["Trombones"] * 3, 40, chords, 50, 65, HOOK, 88, ".", .55)
    s.drive("Violas", 40, chords, 52, FULL, 78)
    s.runs("Clarinet", 40, s.ch(40, 46), SUN, 64, 83, 74, start=69)
    s.arpeggio("Harp", 40, chords, 57, 76, .25, [0, 1, 2, 3, 4, 5, 6, 7, 7, 6, 5, 4, 3, 2, 1, 0], 56)
    s.bass([("Basses", 28, 0), ("Tuba", 34, -2), ("Bass guitar", 28, -4)], 40, chords, BEAT, 94, ".", walk=(4,))
    s.bass([("Organ", 28, 0)], 40, s.ch(40, 46), [(0, 3.9)], 74, "")
    s.pad(["Organ", "Organ", "Organ"], 40, chords, 52, 66, 62, 10)
    for beat, p in ((160, 69), (164, 66), (168, 66), (172, 71), (176, 68), (180, 71), (184, 69), (186, 71)):
        s.note("Tubular bells", beat, 2, p, 84)
    s.kit((40, 43), kick="8...7...8...7...", snare="2282228222822284")
    s.kit((43, 47), kick="8...8...8...8.8.", snare="2282228222822384", bell="7...6...7...6...")
    skins(s, (40, 47), 90)
    s.beatbox("sleigh", (40, 47), "5.3.4.3.", 1)
    s.beatbox("tamb", (40, 47), "....6.......6...", 1)
    s.beatbox("anvil", (40, 46), "......4.....4...", rate=1.26)
    for beat, n, v in ((160, "A2", 108), (162, "E3", 90), (164, "F#2", 96), (166, "C#3", 88), (168, "D3", 100), (170, "A2", 88), (172, "B2", 96), (174, "F#2", 88), (176, "G#2", 100), (178, "E3", 90), (180, "E3", 98), (181.5, "E3", 90), (183, "E3", 96), (183.5, "E3", 100), (184, "D3", 104), (185, "A2", 92), (186, "E3", 104), (187, "E3", 100), (187.5, "E3", 106)):
        s.timpani(beat, n, v)
    s.hit("tamtam", 160, 94)
    s.hit("boom", 160, 110)
    for beat, v in ((160, 118), (168, 104), (176, 108), (184, 106)):
        s.hit("crash", beat, v)
    s.roll(186, 1.9, (44, 98))
    s.runup([("Violins II", 0), ("Piccolo", 0), ("Clarinet", 0)], 188, SUN, 71, 88, vel=74, to=104)
    s.hit("swell", 188, 98, length=3, at_peak=True)


def end(s):
    s.part = "end"
    s.lead((47, 48), [("Trumpets", 0, 6), ("Violins I", 0, 8), ("Violins II", 0, 4), ("Flute", 1, -4), ("Piccolo", 1, -18), ("Oboe", 0, 0), ("Xylophone", 0, -12)], vel=104)
    for player, text in (("Horns", "ff E4>/2 F#4/1 A4/.9 r/.1 | A4^/3 r/1"), ("Trombones", "ff C#4>/2 D4/1 D4/.9 r/.1 | C#4^/3 r/1"), ("Trombones", "ff A3>/2 A3/1 B3/.9 r/.1 | A3^/3 r/1"), ("Violas", "ff E4>/2 F#4/1 E4/.9 r/.1 | E4^/3 r/1"),
                         ("Clarinet", "ff C#5>/2 D5/1 D5/.9 r/.1 | C#5^/3 r/1"), ("Celli", "ff A2>/2 A2/1 E3/.9 r/.1 | A2^/3 r/1"), ("Basses", "ff A1>/2 A1/1 E1/.9 r/.1 | A1^/3 r/1"), ("Tuba", "f A1>/2 A1/1 E2/.9 r/.1 | A1^/3 r/1"),
                         ("Contrabassoon", "ff A1>/2 A1/1 E1/.9 r/.1 | A1^/3 r/1"), ("Violins II", "r/4 | ff C#6^/3 r/1"), ("Violins I", "r/4 | ff E6^/3 r/1"), ("Trumpets", "r/4 | ff A5^/3 r/1")):
        s.line(player, 47, text, role="bass" if player in ("Celli", "Basses", "Tuba", "Contrabassoon") else "harmony")
    s.choir(47, "A A D/A E7sus | A", 108, low=49, high=74, curve=[(0, 110), (2, 96), (4, 116), (7, 112), (8, 70)])
    s.pad(["Organ", "Organ", "Organ", "Organ"], 47, "A A D/A E7sus | A", 45, 66, 82, 8)
    s.note("Organ", 188, 3.9, 33, 84, role="bass")
    s.note("Organ", 192, 3, 33, 92, role="bass")
    s.gliss("Harp", 188, 2, "A C# E", 57, 97, 62, shape=(0, 12))
    s.gliss("Harp", 192, 1.5, "A C# E", 57, 97, 62, shape=(0, 12))
    s.thunder(189.5, 2.4, "A2", 60, 112)
    s.roll(190, 1.9, (40, 102))
    pound(s, 188, 112, "A2", ring=1.8)
    pound(s, 191, 98, "E3", ring=.8)
    pound(s, 192, 118, "A2", ring=2)
    s.hit("crash", 188, 116)
    s.hit("tamtam", 188, 80)
    s.hit("crash", 192, 120)
    s.hit("tamtam", 192, 96)
    s.hit("anvildeep", 192, 96)
    s.hit("swell", 192, 104, length=3, at_peak=True)
    s.note("Tubular bells", 188, 2, 69, 94)
    s.note("Tubular bells", 192, 4, 69, 102)
    s.note("Piano", 192, 2.5, 33, 104, role="bass")
    s.note("Piano", 192, 2.5, 45, 104, role="bass")
    s.hit("anvil", 196.75, 38, rate=1.26, length=2)
