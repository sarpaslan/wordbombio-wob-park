import re

import songs_d_score as sd
from songs_d_band import PLAYERS
from songs_g_band import hook, rise, sing

SEED = 52
SECS = 98.571
LEVELS = {"Upright bass": -4, "Tuba": -1, "Metal": 4, "Steam": 5, "Small percussion": 3, "Xylophone": 4}
ROOMS = {name: -5 for name in PLAYERS} | {"Tenors": -1, "Bass voices": -1, "Horns": -3}
MIX = {"low": -3, "air": 2.5, "mud": -1}
STEPS = [(0, "start"), (16, "brass"), (48, "winds"), (80, "broad"), (112, "gears"), (128, "fuse"), (144, "return"), (176, "tail")]
KEY = -5
MOTOR = [0, None, 0, 1, None, 0, 2, None, 0, None, 1, 0, None, 1, 2, 1]
SNARE = "6..34.3.6..34.44 6..34.3.6.3.5.67"


def plain(text):
    return re.sub(r"(maj7|7|6)", "", text)


def score():
    return sd.sheet("works", "Bomb Works", [(0, 46 * 4 * 60 / SECS)], 46, 6, sd.Lead(), [], STEPS)


def play(s):
    s.harmony(0, "Em | Em | Am7 | Am7")
    s.harmony(4, "Em | Em/G | Am7 | Am7/C | Cmaj7 | Am7 | B7 | B7")
    s.harmony(12, "Em | Cmaj7 | Am7 | Fmaj7 | Cmaj7 | Am7 | B7 | B7")
    s.harmony(20, "Em | G/D | Cmaj7 | Am7 | Cmaj7 | Am7 | B7 | B7")
    s.harmony(28, "Em | Gm | Bbm | C#m | B7 | B7 | B7 | B7")
    s.harmony(36, "Em | Em/G | Am7 | Fmaj7 | Cmaj7 | Am7 | B7 | B7")
    s.harmony(44, "Em | Em | Em")
    clockwork(s)
    start(s)
    brass(s)
    winds(s)
    broad(s)
    gears(s)
    fuse(s)
    back(s)
    tail(s)


def clockwork(s):
    s.part = "start"
    for a, b in ((0, 34), (36, 46)):
        s.beatbox("wood", (a, b), "4...2...3...2...", .8)
        s.beatbox("wood", (a, b), "..3...2...3...2.", .75, rate=.78)
    for a, b in ((0, 4), (20, 34), (44, 46)):
        s.beatbox("ratchetcrank", (a, b), "....3.......3...", .8, db=-5)


def march(s, a, b, v, anvils="........4....... ....4.......3...", snare=SNARE):
    s.beatbox("snare", (a, b), snare, v)
    s.beatbox("bdrum", (a, b), "7.......5....... 6.......5.....4.", v)
    s.beatbox("anvil", (a, b), anvils, v, db=-3)
    s.beatbox("chuff", (a, b), "....3.......3... ....3.......3.3.", v, db=-3)


def start(s):
    s.part = "start"
    for bar, form in enumerate("abab"):
        hook(s, bar, form, [("Bassoon", -1, 88, "."), ("Celli", -1, 80, ".")], KEY, True)
        if bar > 1:
            hook(s, bar, form, [("Clarinet", 0, 80, "."), ("Violas", 0, 70, ".")], KEY, True, main=False)
    for player, octave, v in (("Basses", 0, 72), ("Contrabassoon", -1, 60)):
        s.line(player, 0, "E2./.5 r/1.5 E2./.5 r/1.5 | E2./.5 r/1.5 E2./.5 r/.5 G2./.5 r/.5 | A2./.5 r/1.5 E2./.5 r/1.5 | A2./.5 r/1.5 G2./.5 F#2./.5 r/1", v, octave, role="bass", slur=False)
    s.line("Trombones", 1, "p r/3 E3./.5 r/.5 | r/4 | r/2 E3./.5 D#3./.5 r/1", 60, role="fill", slur=False)
    s.hit("anvildeep", 0, 48, db=-6)
    s.beatbox("anvil", (0, 4), "............3... ....4.......3...", .85, db=-3)
    s.beatbox("chuff", (0, 4), "......3.......4. ....4.......4.3.", .8, db=-3)
    s.beatbox("bdrum", (0, 4), "5............... 4.......3.......", .9)
    s.beatbox("snare", (2, 3), "4..2..2.4..2..22", .7)
    s.beatbox("snare", (3, 4), "4..2..2.44445566", .75, shape=(.8, 1.1))


OOM = ("E2./.5 r/.5 B1./.5 r/.5 E2./.5 r/.5 B1./.5 r/.5 | G2./.5 r/.5 E2./.5 r/.5 G2./.5 r/.5 G#2./.5 r/.5 | A2./.5 r/.5 E2./.5 r/.5 A2./.5 r/.5 B2./.5 r/.5 | C3./.5 r/.5 A2./.5 r/.5 G2./.5 r/.5 E2./.5 r/.5 |"
       "C2./.5 r/.5 G2./.5 r/.5 C2./.5 r/.5 G2./.5 r/.5 | A2./.5 r/.5 E2./.5 r/.5 A2./.5 r/.5 A#2./.5 r/.5 | B2./.5 r/.5 A2./.5 r/.5 B2./.5 r/.5 D#2./.5 r/.5 | B1./.5 r/.5 B1./.5 r/.5 D#2/1 F#2/1")


def brass(s):
    s.part = "brass"
    march(s, 4, 12, .72)
    for bar, form in enumerate("ababab"):
        parts = [("Trombones", -1, 90, "." if bar % 2 else "")]
        if bar >= 4:
            parts.append(("Horns", -1, 84))
        hook(s, 4 + bar, form, parts, KEY, True)
    hook(s, 10, "e", [("Trombones", -1, 88), ("Horns", -1, 82), ("Trumpets", 0, 76)], KEY, True)
    hook(s, 11, "f", [("Trombones", -1, 88, "."), ("Horns", -1, 82), ("Trumpets", 0, 78, ".")], KEY, True)
    s.line("Trumpets", 5, "mp r/2.5 E4./.25 G4./.25 A4./.5 r/.5 | r/4 | r/2 G4./.5 r/.25 B4./.25 C5./.5 r/.5", 72, art="+", role="fill", slur=False)
    s.line("Oboe", 5, "mp r/3 G5./.25 A5./.25 B5./.5 | r/4 | r/3 E5./.25 G5./.25 A5./.5 | G5/2 E5/2", 66, role="fill")
    s.arpeggio("Celli", 4, plain(s.ch(4, 12)), 45, 60, .5, [0, 2, 1, 2, 0, 1, 2, None], 60, ".", count=3, shape=(0, 10))
    s.comp(["Violas"] * 3, 8, s.ch(8, 12), 55, 69, [(.5, 0), (1.5, -6), (2.5, 0), (3.5, 0)], 56, ".", .4)
    s.comp(["Clarinet", "Clarinet"], 4, plain(s.ch(4, 8)), 57, 69, [(.5, 0), (2.5, 0)], 50, ".", .4)
    s.line("Basses", 4, OOM, 74, role="bass", slur=False)
    s.line("Tuba", 4, OOM, 66, role="bass", slur=False)
    for beat, n, v in ((16, "E3", 74), (24, "A2", 60), (32, "C3", 66), (40, "B2", 76), (44, "B2", 66)):
        s.timpani(beat, n, v, ring=.9)
    s.hit("choke", 16, 50)


def winds(s):
    s.part = "winds"
    s.beatbox("brush", (12, 20), "4..2..3.4..2..32 4..2..3.4.2.3.33", .85)
    s.beatbox("bdrum", (12, 20), "4............... 3.......3.......", .8)
    s.beatbox("anvil", (12, 20), "........3....... ....3...........", .75, db=-3, rate=1.12)
    s.beatbox("chuff", (12, 20), "....2.......2... ....2.......2.2.", .75, db=-3)
    for bar, form in enumerate("ababab"):
        group = [("Clarinet", 0, 90, "."), ("Flute", 1, 74, ".")] if bar % 4 < 2 else [("Oboe", 0, 88, "."), ("Bassoon", -1, 82, ".")]
        hook(s, 12 + bar, form, group, KEY, True)
    for bar, form in ((18, "e"), (19, "f")):
        hook(s, bar, form, [("Clarinet", 0, 92, "."), ("Flute", 1, 76, "."), ("Oboe", 0, 86, ".")], KEY, True)
    for bar in (13, 15, 17):
        hook(s, bar, "b", [("Xylophone", 1, 50, "", "last")], KEY, True, role="fill", main=False)
    rise(s, 12, "Horns", -1, 50, "", KEY, True, shape=(0, 10))
    s.pad(["Trombones", "Trombones"], 12, plain(s.ch(12, 20)), 47, 57, curve=[(0, 36), (32, 52)])
    s.arpeggio("Celli", 12, plain(s.ch(12, 20)), 45, 60, .5, [0, 1, 2, 1, 0, 2, 1, 2], 48, "*", count=3)
    s.comp(["Violas"] * 3, 12, s.ch(12, 20), 55, 67, [(.5, 0), (1.5, -6), (2.5, 0), (3.5, -4)], 46, "*", .4)
    walk = "E2/1 r/1 B1/1 r/1 | C2/1 r/1 G2/1 r/1 | A1/1 r/1 E2/1 r/1 | F2/1 r/1 C2/1 r/1 | C2/1 r/1 G1/1 C2/1 | A1/1 r/1 E2/1 A1/1 | B1/1 r/1 A1/1 r/1 | B1/1 B1/1 D#2/1 r/1"
    s.line("Upright bass", 12, walk, 78, role="bass", slur=False)
    s.line("Tuba", 12, re.sub(r"(\w+#?\d)/1", r"\1./.5 r/.5", walk), 54, role="bass", slur=False)
    s.line("Bassoon", 13, "mp r/2 E3./.5 G3./.5 B3./.5 r/.5", 66, role="fill")
    s.line("Bass clarinet", 15, "mp r/2 C3./.5 F3./.5 A3./.5 r/.5 | r/4 | r/2 E3./.5 G3./.5 A3./.5 r/.5", 66, role="fill")


def broad(s):
    s.part = "broad"
    chords = s.ch(20, 28)
    rise(s, 20, "Horns", -1, 88, "", KEY, True, shape=(0, 10), role="tune", main=True)
    rise(s, 20, "Tenors", -1, 66, "o", KEY, True, shape=(0, 12))
    s.line("Bass voices", 20, "mp E3/4 | D3/4 | C3/4 | A2/4 | < C3/4 | A2/4 | B2/4 | B2/3 r/1 mf", 64, art="o", role="harmony")
    rise(s, 20, "Violins I", 0, 42, "", KEY, True, shape=(0, 10))
    rise(s, 20, "Oboe", 0, 58, "", KEY, True, shape=(0, 8))
    for bar, form in enumerate("ababab"):
        hook(s, 20 + bar, form, [("Bassoon", -2 if bar % 2 == 0 else -1, 66, ".")], KEY, True, role="fill", main=False)
    hook(s, 26, "e", [("Bassoon", -1, 70, "."), ("Clarinet", -1, 62, ".")], KEY, True, role="fill", main=False)
    hook(s, 27, "f", [("Bassoon", -1, 72, "."), ("Clarinet", 0, 66, ".")], KEY, True, role="fill", main=False)
    s.line("Celli", 20, "mp E3/3 D3/1 | B2/4 | C3/3 E3/1 | A2/3 B2/1 | < G3/3 F#3/1 | E3/2 C3/2 | D#3/4 | F#3/3 D#3/1 mf", 64)
    s.line("Basses", 20, "mp E2/4 | D2/4 | C2/4 | A1/4 | < C2/4 | A1/4 | B1/4 | B1/4 mf", 66, role="bass")
    s.line("Tuba", 20, "mp E2/3 r/1 | D2/3 r/1 | C2/3 r/1 | A1/3 r/1 | < C2/3 r/1 | A1/3 r/1 | B1/3 r/1 | B1/3 r/1 mf", 62, role="bass")
    s.line("Flute", 20, "mp r/2 B5./.25 G5./.25 E5./.25 G5./.25 B5./.5 r/.5 | r/4 | r/2 E6./.25 B5./.25 G5./.25 B5./.25 E6./.5 r/.5 | r/4 | r/2 G5./.25 C6./.25 E6./.25 C6./.25 G5./.5 r/.5", 58, role="fill", slur=False)
    s.line("Clarinet", 21, "mp r/2 D5./.25 B4./.25 G4./.25 B4./.25 D5./.5 r/.5 | r/4 | r/2 C5./.25 A4./.25 E4./.25 A4./.25 C5./.5 r/.5 | r/4 | r/2 E5./.25 C5./.25 A4./.25 C5./.25 E5./.5 r/.5", 58, role="fill", slur=False)
    s.pad(["Trombones", "Trombones", "Violas"], 20, plain(chords), 47, 62, curve=[(0, 44), (32, 66)])
    s.beatbox("bdrum", (20, 28), "6............... 4.......3.......", .9)
    s.beatbox("snare", (20, 27), "........3..2..22 ........3...2.2.", .7)
    s.beatbox("snare", (27, 28), "4...3.3.44334456", .75, shape=(.8, 1.1))
    s.beatbox("anvildeep", (20, 28), "........3....... ................", .8)
    s.beatbox("chuff", (20, 28), "....4.......4... ....4.....3.4.3.", .75, db=-3)
    for beat, n, v in ((80, "E3", 60), (88, "C3", 54), (96, "C3", 60), (104, "B2", 64)):
        s.timpani(beat, n, v, ring=1.2)
    s.thunder(109, 3, "B2", 40, 66)
    s.hit("swell", 112, 50, length=3, at_peak=True)


def gears(s):
    s.part = "gears"
    hook(s, 28, "a", [("Bassoon", -1, 92, "."), ("Celli", -1, 88, "."), ("Bass clarinet", -1, 80, ".")], KEY, True)
    hook(s, 29, "a", [("Clarinet", 0, 94, "."), ("Violas", 0, 84, ".")], KEY + 3, True)
    hook(s, 30, "a", [("Trombones", -1, 92, "."), ("Horns", -1, 86)], KEY + 6, True)
    hook(s, 31, "a", [("Trumpets", 0, 92, "."), ("Oboe", 0, 90, "."), ("Violins I", 0, 56, ".")], KEY + 9, True)
    for bar in range(4):
        for at, v in ((0, 7), (.75, 5), (1.5, 5), (2.25, 4), (3, 5), (3.5, 4)):
            s.hit("anvil", (28 + bar) * 4 + at, 14 + 7 * v + 3 * bar, db=-3, rate=(1, 1.06, 1.12, 1.19)[bar])
        s.hit("boiler", (28 + bar) * 4, 50 + 5 * bar, db=-2)
    s.beatbox("bdrum", (28, 32), "7..5..5..5..5.5.", .8, shape=(.85, 1.05))
    text = " | ".join(f"{n}./.5 r/.5 {n}./.5 {n}./.5 r/.5 {n}./.5 {n}./.5 r/.5" for n in ("E2", "G2", "Bb2", "C#2"))
    s.line("Basses", 28, text, 66, role="bass", slur=False, shape=(0, 8))
    s.line("Tuba", 28, " | ".join(f"{n}./.5 r/1 {n}./.5 r/1 {n}./.5 r/.5" for n in ("E2", "G2", "Bb1", "C#2")), 68, role="bass", slur=False, shape=(0, 10))
    s.comp(["Violins II", "Violins II"], 28, "Em | Gm", 66, 76, [(.5, 0), (2.5, 0)], 46, "*", .4)
    s.comp(["Violins II", "Violins II", "Violas"], 30, "Bbm | C#m", 62, 77, [(.5, 0), (1.5, 0), (2.5, 0), (3.5, 0)], 50, "*", .4)
    s.stab(["Tenors", "Bass voices"], 120, "Bbm", 46, 58, .5, 62, "o.")
    s.stab(["Tenors", "Bass voices"], 124, "C#m", 48, 61, .5, 68, "o.")


def fuse(s):
    s.part = "fuse"
    s.line("Basses", 32, "B1./.5 r/.5 B1./.5 r/.5 B1./.5 r/.5 B1./.5 r/.5 | B1./.5 B1./.5 B1./.5 B1./.5 B1./.5 B1./.5 B1./.5 B1./.5 | B1/4", 72, role="bass", slur=False, shape=(0, 14))
    s.thunder(128, 12, "B2", 34, 84)
    sing(s, "Bassoon", 32, "mp G2./.5 A2./.5 G2./.5 r/.5 G3./.5 A3./.5 G3./.5 r/.5", 74, slur=False)
    s.line("Celli", 32, "mp G2./.5 A2./.5 G2./.5 r/2.5 | A2./.5 B2./.5 A2./.5 r/.5 F#3./.5 G3./.5 F#3./.5 r/.5", 72, slur=False)
    sing(s, "Clarinet", 33, "mp < A4./.5 B4./.5 A4./.5 r/.5 F#4./.5 G4./.5 F#4./.5 r/.5 | A4./.25 B4./.25 A4./.25 F#4./.25 B4./.25 C5./.25 B4./.25 A4./.25 D#5./.25 E5./.25 D#5./.25 B4./.25 F#5./.25 G5./.25 F#5./.25 D#5./.25 f", 80, slur=False)
    s.line("Oboe", 33, "mp < r/2 F#5./.5 G5./.5 F#5./.5 r/.5 | A4./.25 B4./.25 A4./.25 F#4./.25 B4./.25 C5./.25 B4./.25 A4./.25 D#5./.25 E5./.25 D#5./.25 B4./.25 F#5./.25 G5./.25 F#5./.25 D#5./.25 f", 72, slur=False)
    s.line("Flute", 34, "mp < A5./.25 B5./.25 A5./.25 F#5./.25 B5./.25 C6./.25 B5./.25 A5./.25 D#6./.25 E6./.25 D#6./.25 B5./.25 F#6./.25 G6./.25 F#6./.25 D#6./.25 f", 68, slur=False)
    s.pad(["Horns", "Horns"], 32, "B | B | B", 47, 60, curve=[(0, 40), (12, 78)])
    s.pad(["Trombones", "Trombones"], 34, "B7", 50, 63, curve=[(0, 54), (4, 82)])
    s.pad(["Bass voices", "Tenors"], 33, "B | B", 47, 59, art="o", curve=[(0, 34), (8, 74)])
    s.line("Trumpets", 34, "mp < r/2 B3/.5 D#4/.5 F#4/.5 A4/.5 f", 78, slur=False, role="fill")
    s.beatbox("snare", (32, 33), "2...2...2.2.2.2.", .7)
    s.beatbox("snare", (33, 34), "3.2.3.2.3.2.3222", .7)
    s.beatbox("snare", (34, 35), "4333433354445556", .75, shape=(.85, 1.1))
    s.hit("hiss", 130, 38, length=6, fout=2)
    s.stab(["Trombones", "Horns", "Violas", "Violins II", "Trumpets"], 140, "B", 47, 75, .5, 88, ".^")
    for player, pitch, v in (("Celli", 47, 90), ("Basses", 35, 92), ("Tuba", 35, 88)):
        s.note(player, 140, .5, pitch, v, ".", role="bass")
    s.hit("bdrum", 140, 92)
    s.hit("choke", 140, 74)
    s.hit("anvildeep", 140, 70)
    s.hit("chuff", 140, 60)
    s.beatbox("wood", (35, 36), "....7...7...7...", .9)
    s.beatbox("ratchetcrank", (35, 36), "....4...4...4...", .85, db=-4)
    sing(s, "Bassoon", 35, "r/3 B2./.25 D#3./.25 F#3./.25 A3./.25", 78, slur=False)
    s.line("Celli", 35, "r/3 B2./.25 D#3./.25 F#3./.25 A3./.25", 78, slur=False)


def back(s):
    s.part = "return"
    chords = s.ch(36, 44)
    march(s, 36, 44, .84, "....4...4....... ....4.......4.3.")
    for bar, form in enumerate("ababab"):
        art = "." if bar % 2 else ""
        hook(s, 36 + bar, form, [("Trumpets", 0, 92, art), ("Trombones", -1, 88, art), ("Clarinet", 0, 80, art)], KEY, True)
    hook(s, 42, "e", [("Trumpets", 0, 94), ("Trombones", -1, 90), ("Clarinet", 0, 82)], KEY, True)
    hook(s, 43, "f", [("Trumpets", 0, 96, "."), ("Trombones", -1, 92, "."), ("Clarinet", 0, 82, ".")], KEY, True)
    hook(s, 43, "f", [("Xylophone", 1, 62)], KEY, True, role="fill", main=False)
    for bar in (37, 39, 41):
        hook(s, bar, "b", [("Xylophone", 1, 58, "", "last")], KEY, True, role="fill", main=False)
    rise(s, 36, "Horns", -1, 74, "", KEY, True, shape=(0, 10))
    rise(s, 36, "Tenors", -1, 64, "o", KEY, True, shape=(0, 12))
    s.line("Bass voices", 36, "mp E3/4 | E3/4 | E3/4 | F3/4 | < E3/4 | E3/4 | D#3/4 | D#3/3 r/1 mf", 68, art="o", role="harmony")
    rise(s, 36, "Flute", 1, 60, "", KEY, True, shape=(0, 8))
    rise(s, 36, "Violins I", 1, 42, "", KEY, True, part=(0, 5), shape=(0, 8))
    rise(s, 36, "Violins I", 0, 46, "", KEY, True, part=(5, 8), shape=(0, 8))
    s.drive("Celli", 36, plain(chords), 45, MOTOR, 70, accents=(0, 6, 12))
    s.comp(["Violas"] * 3, 36, plain(chords), 55, 71, [(.5, 0), (1.5, -4), (2.5, 0), (3.5, 0)], 62, ".", .4)
    bass = ("E2./.5 r/.5 B1./.5 r/.5 E2./.5 r/.5 F#2./.5 r/.5 | G2./.5 r/.5 E2./.5 r/.5 G2./.5 r/.5 G#2./.5 r/.5 | A2./.5 r/.5 E2./.5 r/.5 A2./.5 r/.5 E2./.5 r/.5 | F2./.5 r/.5 C2./.5 r/.5 F2./.5 r/.5 D2./.5 r/.5 |"
            "C2./.5 r/.5 G2./.5 r/.5 C2./.5 r/.5 G2./.5 r/.5 | A2./.5 r/.5 E2./.5 r/.5 A2./.5 r/.5 A#2./.5 r/.5 | B2./.5 r/.5 A2./.5 r/.5 B2./.5 r/.5 A2./.5 r/.5 | B1./.5 r/.5 B1./.5 r/.5 D#2/1 B1/1")
    s.line("Basses", 36, bass, 86, role="bass", slur=False)
    s.line("Tuba", 36, bass, 80, role="bass", slur=False)
    s.line("Contrabassoon", 36, bass, 70, -1, role="bass", slur=False)
    for beat, n, v in ((144, "E3", 86), (147, "B2", 62), (152, "A2", 72), (156, "F2", 70), (160, "C3", 78), (164, "A2", 70), (168, "B2", 84), (172, "B2", 74), (174, "B2", 70), (175, "B2", 80)):
        s.timpani(beat, n, v, ring=.9)
    for beat, v in ((144, 72), (160, 60)):
        s.hit("crash", beat, v, length=3, fout=1)
    s.hit("choke", 168, 52)


def tail(s):
    s.part = "tail"
    hook(s, 44, "a", [("Bassoon", -1, 86, "."), ("Celli", -1, 80, ".")], KEY, True)
    hook(s, 44, "a", [("Trumpets", 0, 78, ".", "octave"), ("Trombones", -1, 78, ".", "octave")], KEY, True, main=False)
    s.line("Basses", 44, "E2./.5 r/3.5 | E2./.5 r/1.5 B1./.5 r/1.5", 76, role="bass", slur=False)
    s.line("Tuba", 44, "E2./.5 r/3.5 | r/4", 74, role="bass", slur=False)
    s.line("Contrabassoon", 44, "E2./.5 r/3.5 | E2./.5 r/1.5 B1./.5 r/1.5", 62, -1, role="bass", slur=False)
    sing(s, "Clarinet", 45, "mp r/1 B4./.25 G4./.25 E4./.5 r/1 F#4./.25 D#4./.25 B3./.5", 70, slur=False)
    s.comp(["Violas", "Violas"], 44, "Em | Em B", 55, 67, [(.5, 0), (2.5, 0)], 50, "*", .4)
    s.timpani(176, "E3", 78, ring=.9)
    s.hit("bdrum", 176, 72)
    s.hit("choke", 176, 46)
    s.hit("hiss", 177, 34, length=5, fout=1.6)
    s.beatbox("chuff", (44, 46), "........4....... ....4.......3...", .8, db=-3)
    s.beatbox("snare", (45, 46), "........2.2.2233", .75)
