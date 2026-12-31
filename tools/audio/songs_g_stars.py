import re

import songs_d_score as sd
from songs_g_band import CHOIR, hook, rise, sing

SEED = 77
SECS = 109.091
LEVELS = {}
ROOMS = {"Sopranos": 2, "Altos": 2, "Tenors": 2, "Bass voices": 1, "Celesta": 1, "Hand chimes": 2, "Violins I": -2, "Violins II": -2, "Trombones": -1, "Trumpets": -1}
MIX = {"low": -2, "air": 1.5}
STEPS = [(0, "dream"), (16, "theme"), (48, "rise"), (80, "bridge"), (96, "triumph"), (128, "crown"), (144, "coda")]
D, E = 5, -5
WAVE = [0, 1, 2, 3, 4, 3, 2, 1]


def plain(text):
    return re.sub(r"(maj7|7sus|7|6)", lambda m: "sus" if m.group(1) == "7sus" else "", text)


def score():
    return sd.sheet("stars", "Stars", [(0, 40 * 4 * 60 / SECS)], 40, 7, sd.Lead(), [], STEPS)


def play(s):
    s.harmony(0, "D | D/F# | Gmaj7 | G6")
    s.harmony(4, "D | Bm7 | Gmaj7 | Em7 | Bm7 | Gmaj7 | A7 | A7")
    s.harmony(12, "D | D/F# | Gmaj7 | Em6 | Bm7 | Gmaj7 | A | A7")
    s.harmony(20, "Gmaj7 | A6 | B7sus | B7")
    s.harmony(24, "E | E/G# | A | F#m7 F#m6 | C#m7 | Amaj7 | B7 | B7")
    s.harmony(32, "C | D | E | E")
    s.harmony(36, "Amaj7 | E/G# | G6 | A7sus | D")
    s.trim = {"triumph": -1, "crown": -2}
    dream(s)
    theme(s)
    climb(s)
    bridge(s)
    triumph(s)
    crown(s)
    coda(s)


def dream(s):
    s.part = "dream"
    hook(s, 0, "a", [("Celesta", 0, 70), ("Harp", -1, 60)], D)
    hook(s, 1, "b", [("Celesta", 0, 68), ("Harp", -1, 58)], D)
    hook(s, 2, "a", [("Flute", 0, 68)], D)
    hook(s, 2, "a", [("Celesta", 0, 48, "", "head")], D, role="fill", main=False)
    hook(s, 3, "b", [("Flute", 0, 70)], D)
    hook(s, 3, "b", [("Harp", 0, 46, "", "last")], D, role="fill", main=False)
    s.line("Violins II", 0, "A5~/4 | F#5~/4 | B5~/4 | D6~/4", 26, role="harmony")
    s.line("Violas", 0, "pp F#4/4 | A4/4 | B4/4 | < B4/4 p", 42, role="harmony")
    s.line("Celli", 0, "pp D3/4 | F#3/4 | G3/4 | < G3/2 E3/2 p", 46, role="bass")
    s.line("Basses", 0, "pp D2/4 | F#2/4 | G1/4 | G1/2 E2/2", 42, role="bass")
    s.line("Piano", 0, "p D3/.5 A3/.5 D4/3 | F#3/.5 A3/.5 D4/3 | G2/.5 D3/.5 B3/3 | G2/.5 E3/.5 B3/1 G3/2", 54, slur=False, role="harmony")
    s.choir(1, plain(s.ch(1, 4)), 34, "u", low=48, high=71, curve=[(0, 26), (6, 36), (12, 42)])
    s.line("Hand chimes", 0, "p r/2 A5/2 | r/2 F#5/2 | r/2 D5/2 | r/2 B4/2", 40, slur=False, role="fill")
    s.hit("belltree", .5, 30)


def theme(s):
    s.part = "theme"
    hook(s, 4, "a", [("Clarinet", -1, 80)], D)
    hook(s, 5, "b", [("Clarinet", -1, 80, "", "head"), ("Oboe", 0, 72, "", "tail")], D)
    hook(s, 6, "a", [("Flute", 0, 76), ("Violins I", 0, 46)], D)
    hook(s, 7, "b", [("Flute", 0, 76), ("Violins I", 0, 46)], D)
    hook(s, 8, "a", [("Horns", -1, 80)], D)
    hook(s, 9, "b", [("Horns", -1, 82)], D)
    hook(s, 10, "e", [("Flute", 0, 80), ("Clarinet", -1, 72), ("Violins I", 0, 48)], D)
    hook(s, 11, "f", [("Flute", 0, 80, "", "head"), ("Oboe", 0, 74, "", "tail"), ("Clarinet", -1, 72)], D)
    s.line("Celli", 4, "pp F#3/2 A3/2 | D4/3 C#4/1 | B3/3 A3/1 | G3/2 E3/1 F#3/1 | < D3/3 E3/1 | F#3/2 B3/1 D4/1 | C#4/3 G3/1 | E4/2 C#4/2 p", 58)
    s.line("Oboe", 6, "p r/4 | r/2 G5/1 F#5/1 | F#5/3 r/1 | r/2 D5/1 E5/1", 50, role="fill")
    s.pad(["Violas", "Violins II"], 4, s.ch(4, 12), 57, 71, curve=[(0, 36), (32, 46)])
    s.arpeggio("Harp", 4, s.ch(4, 12), 50, 74, .5, WAVE, 46, shape=(0, 8))
    s.line("Basses", 4, "D2*/2.5 D2*/.5 A1*/1 | B1*/2.5 B1*/.5 F#2*/1 | G1*/2.5 G1*/.5 D2*/1 | E2*/2.5 E2*/.5 B1*/1 | B1*/2.5 B1*/.5 F#2*/1 | G1*/2.5 G1*/.5 D2*/1 | A1*/2.5 A1*/.5 E2*/1 | A1*/1 G1*/1 A1*/1 C#2*/1", 58, role="bass", slur=False)
    s.choir(8, plain(s.ch(8, 12)), 38, "u", low=48, high=71, curve=[(0, 30), (8, 38), (16, 50)])
    hook(s, 7, "b", [("Celesta", 1, 40, "", "last")], D, role="fill", main=False)
    hook(s, 9, "b", [("Celesta", 0, 46, "", "last")], D, role="fill", main=False)
    s.thunder(45, 3, "A2", 30, 54)
    s.hit("swell", 48, 44, length=3, at_peak=True)
    s.hit("tri", 16, 30)
    s.hit("tri", 32, 32)


def climb(s):
    s.part = "rise"
    chords = s.ch(12, 20)
    rise(s, 12, "Celli", -1, 82, "", D, shape=(0, 10), role="tune", main=True)
    rise(s, 12, "English horn", -1, 66, "", D, part=(0, 5), shape=(0, 8))
    rise(s, 12, "Horns", -1, 62, "", D, part=(4, 8), shape=(0, 8))
    rise(s, 12, "Violins I", 0, 42, "", D, shape=(0, 12))
    s.line("Violins II", 12, "p D5/4 | D5/1.5 F#5/2.5 | D5/4 | E5/1.5 G5/2.5 | < F#5/4 | B5/1.5 D6/2.5 | C#6/4 | C#6/3 r/1 mp", 46, role="harmony")
    s.pad(["Violas", "Violas"], 12, plain(chords), 52, 66, curve=[(0, 44), (32, 62)])
    for bar, form in ((12, "a"), (14, "a"), (16, "a"), (18, "e")):
        hook(s, bar, form, [("Celesta", 0, 50), ("Piano", 0, 44)], D, role="fill", main=False)
    for bar, form in ((13, "b"), (15, "b"), (17, "b"), (19, "f")):
        player, octave = ("Oboe", 0) if bar % 4 == 1 else ("Clarinet", -1)
        hook(s, bar, form, [(player, octave, 58, "", "tail")], D, role="fill", main=False)
    s.arpeggio("Harp", 12, chords, 50, 76, .5, WAVE, 48, shape=(0, 10))
    s.line("Basses", 12, "p D2/3 A1/1 | F#1/3 F#1/1 | G1/3 D2/1 | E2/3 B1/1 | < B1/3 F#1/1 | G1/3 G1/1 | A1/3 E2/1 | A1/2 G1/1 A1/1 mf", 62, role="bass")
    s.choir(12, plain(chords), 44, "u", low=48, high=71, curve=[(0, 34), (16, 44), (30, 64), (32, 60)])
    s.pad(["Trombones", "Trombones"], 16, plain(s.ch(16, 20)), 50, 62, curve=[(0, 36), (16, 58)])
    s.beatbox("obass", (12, 20), "4............... 3.......2.......", .85)
    for beat, n, v in ((48, "D3", 48), (64, "B2", 50), (72, "A2", 58)):
        s.timpani(beat, n, v)
    s.hit("crash", 48, 40)
    for bar in (13, 15, 17):
        s.note("Hand chimes", bar * 4, 2, {13: 78, 15: 79, 17: 83}[bar], 40, role="fill")


def bridge(s):
    s.part = "bridge"
    hook(s, 20, "a", [("Horns", -1, 88, "", "head"), ("Flute", 0, 84, "", "tail")], D)
    hook(s, 21, "a", [("Horns", -1, 90, "", "head"), ("Flute", 0, 86, "", "tail"), ("Clarinet", 0, 76, "", "tail")], D + 2)
    hook(s, 22, "a", [("Trumpets", 0, 90, "", "head")], E)
    s.line("Violins I", 20, "pp < D5/3 E5/1 | F#5/3 A5/1 | B5/2 C#6/1 B5/1 | D#6/1 B5/1 F#5/.5 A5/.5 B5/.5 D#6/.5 mp", 54)
    s.line("Violins II", 20, "pp < B4/4 | C#5/4 | E5/4 | F#5/2 D#5/1 F#5/1 mp", 54, role="harmony")
    s.line("Violas", 20, "p < F#4/4 | A4/4 | F#4/2 A4/2 | A4/4 mf", 56, role="harmony")
    s.line("Celli", 20, "p < G3/2 D3/2 | A3/2 F#3/2 | B2/1 F#3/1 B3/2 | B3/1 A3/1 F#3/1 D#3/1 mf", 66)
    s.line("Basses", 20, "p < G1/4 | A1/4 | B1/4 | B1/4 mf", 66, role="bass")
    s.pad(["Trombones", "Trombones", "Horns"], 22, plain(s.ch(22, 24)), 50, 66, curve=[(0, 52), (8, 78)])
    s.choir(20, plain(s.ch(20, 24)), 54, "o", low=47, high=74, curve=[(0, 42), (8, 54), (16, 76)])
    s.line("Trumpets", 23, "mp < r/2 B3/.5 D#4/.5 F#4/.5 A4/.5 f", 78, role="tune")
    s.arpeggio("Harp", 20, s.ch(20, 22), 55, 79, .5, WAVE, 54)
    s.gliss("Harp", 94, 2, "B D# F# A", 59, 95, 56, shape=(0, 18))
    s.thunder(88, 8, "B2", 34, 76)
    s.hit("swell", 96, 66, length=4, at_peak=True)


def triumph(s):
    s.part = "triumph"
    chords = s.ch(24, 32)
    for bar, form in enumerate("ababab"):
        lift = (0, 0, 8, 8, 6, 6)[bar]
        hook(s, 24 + bar, form, [("Horns", -1, 90 + lift), ("Trumpets", 0, 84 + lift)], E)
    hook(s, 30, "e", [("Trumpets", 0, 94), ("Horns", -1, 96)], E)
    hook(s, 31, "f", [("Trumpets", 0, 96), ("Horns", -1, 98)], E)
    rise(s, 24, "Sopranos", 0, 60, "", E, shape=(0, 14))
    s.line("Altos", 24, "p E4/4 | E4/1.5 G#4/2.5 | E4/4 | E4/4 | < G#4/4 | A4/1.5 C#5/2.5 | B4/4 | B4/3 r/1 mf", 66, role="harmony")
    s.pad(["Bass voices", "Tenors"], 24, plain(chords), 46, 61, art="", curve=[(0, 48), (8, 42), (16, 48), (32, 68)])
    rise(s, 24, "Violins II", 0, 48, "", E, shape=(0, 12))
    rise(s, 24, "Violins I", 1, 42, "", E, part=(0, 5), shape=(0, 10))
    s.line("Violins I", 29, "p C#6/1.5 E6/2.5 | D#6/4 | < D#6/2 F#6/1 D#6/1 mp", 56)
    rise(s, 24, "Flute", 1, 56, "", E, shape=(0, 10))
    rise(s, 24, "Celli", -1, 58, "", E, shape=(0, 10))
    s.pad(["Trombones", "Trombones", "Violas"], 24, plain(chords), 47, 64, curve=[(0, 46), (8, 40), (16, 46), (32, 64)])
    s.arpeggio("Harp", 24, chords, 56, 80, .5, WAVE, 58)
    s.comp(["Piano"] * 4, 24, plain(chords), 52, 71, [(0, 4), (1.5, -4)], 54, "", 1.2)
    bass = "E2/2 E2/1 B1/1 | G#1/2 G#1/1 B1/1 | A1/2 A1/1 E2/1 | F#1/2 F#1/1 A1/1 | C#2/2 C#2/1 G#1/1 | A1/2 A1/1 E2/1 | B1/2 A1/2 | B1/1 A1/1 B1/2"
    s.line("Basses", 24, bass, 70, role="bass", slur=False, shape=(0, 8))
    s.line("Tuba", 24, "E2/4 | G#1/4 | A1/4 | F#1/4 | C#2/4 | A1/4 | B1/2 A1/2 | B1/1 A1/1 B1/2", 58, role="bass", shape=(0, 8))
    s.beatbox("obass", (24, 32), "6.......4..3.... 5.......4.....3.", .95)
    s.beatbox("snare", (28, 32), "....3..1....3.11 ....3..1..1.3.12", .7, shape=(.7, 1.1))
    for beat, n, v in ((96, "E3", 78), (98.5, "B2", 52), (99, "E3", 60), (100, "G#2", 62), (104, "A2", 70), (108, "F#2", 62), (112, "C#3", 74), (116, "A2", 68), (120, "B2", 78), (124, "B2", 70)):
        s.timpani(beat, n, v)
    s.thunder(126, 2, "B2", 50, 84)
    for beat, v in ((96, 72), (112, 56)):
        s.hit("crash", beat, v)
    s.hit("belltree", 96, 40)
    for beat, n in ((96, 76), (104, 73), (112, 76), (120, 78)):
        s.note("Tubular bells", beat, 3, n, 54, role="fill")
    s.hit("swell", 128, 78, length=4, at_peak=True)


def crown(s):
    s.part = "crown"
    for bar, key, v in ((32, -9, 106), (33, -7, 108)):
        hook(s, bar, "a", [("Trumpets", 0, v), ("Horns", -1, v - 4), ("Violins II", 0, v - 28)], key)
        hook(s, bar, "a", [("Flute", 1, v - 16), ("Oboe", 0, v - 12)], key, role="counter", main=False)
    for cut, v in (("head", 106), ("tail", 84)):
        hook(s, 34, "a", [("Trumpets", 0, v, "", cut), ("Horns", -1, v, "", cut), ("Violins II", 0, v - 26, "", cut)], E, stretch=2)
        hook(s, 34, "a", [("Flute", 1, v - 16, "", cut), ("Piccolo", 1, v - 34, "", cut), ("Oboe", 0, v - 16, "", cut)], E, stretch=2, role="counter", main=False)
    s.line("Violins I", 32, "f G5/2 C6/2 | A5/2 D6/2", 66)
    s.line("Celli", 32, "f C3/2 E3/2 | D3/2 F#3/2", 84)
    for player, notes in (("Violins I", ((136, 3, 83, 70, 72), (139, 3, 88, 72, 58), (142, 2, 83, 56, 42))), ("Celli", ((136, 1.5, 52, 88, 88), (137.5, 1.5, 56, 86, 84), (139, 2, 59, 82, 72), (141, 1, 56, 68, 62), (142, 2, 52, 60, 48)))):
        for beat, dur, pitch, v, to in notes:
            s.note(player, beat, dur, pitch, v, role="counter", to=to, tie=beat > 136)
    s.choir(32, "C | D | E | E", 80, low=47, high=78, curve=[(0, 72), (8, 88), (11, 78), (16, 46)])
    s.pad(["Trombones", "Trombones", "Trombones", "Violas"], 32, "C | D | E | E", 47, 64, curve=[(0, 56), (8, 72), (11, 64), (16, 42)])
    s.line("Basses", 32, "f C2/2 G1/2 | D2/2 A1/2 | E2/3 B1/1 | > E1/4 mp", 90, role="bass", slur=False)
    s.line("Tuba", 32, "f C2/4 | D2/4 | E2/4 | > E1/4 mp", 84, role="bass", slur=False)
    s.arpeggio("Harp", 32, "C | D | E | E", 56, 80, .25, [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 2, 3, 4, 3, 2, 1], 56, shape=(4, -16))
    for beat, n, v in ((128, "C3", 96), (130, "G2", 80), (132, "D3", 100), (134, "A2", 84), (136, "E3", 106)):
        s.timpani(beat, n, v)
    s.thunder(135, 1, "B2", 70, 100)
    s.thunder(137, 5, "E3", 74, 26)
    for beat, n, v in ((128, 72, 78), (132, 74, 80), (136, 76, 88)):
        s.hit("crash", beat, v + 12)
        s.hit("boom", beat, v)
        s.hit("bdrum", beat, v)
        s.note("Tubular bells", beat, 4, n, v, role="fill")
    s.hit("tamtam", 136, 56)
    s.roll(134, 2, (24, 66))
    s.hit("swell", 136, 84, length=2, at_peak=True)


def coda(s):
    s.part = "coda"
    chords = s.ch(36, 40)
    hook(s, 36, "a", [("Horns", -1, 88)], E)
    hook(s, 37, "b", [("Clarinet", 0, 72)], E)
    hook(s, 38, "a", [("Celesta", 0, 74, "", "tail"), ("Harp", 0, 60, "", "tail")], D)
    s.line("Violins I", 36, "p C#5/4 | B4/3 r/1 | D5/3 E5/1 | > D5/3 r/1 pp", 40)
    s.line("Oboe", 38, "p r/1 B4/1.5 D5/1.5 | > E5/2 r/2 pp", 66, role="tune")
    s.pad(["Celli", "Violas", "Violins II"], 36, chords, 52, 70, curve=[(0, 46), (8, 40), (16, 34)])
    s.line("Basses", 36, "p A1/4 | G#1/4 | G1/4 | > A1/3 r/1 pp", 54, role="bass")
    s.choir(36, plain(chords), 40, "u", low=48, high=71, curve=[(0, 50), (6, 40), (16, 26)])
    s.arpeggio("Harp", 36, chords, 55, 76, .5, WAVE, 46, shape=(2, -10))
    s.line("Piano", 36, "p A2/.5 E3/.5 C#4/3 | G#2/.5 E3/.5 B3/3 | G2/.5 D3/.5 B3/3 | A2/.5 E3/.5 D4/1 G3/2", 48, slur=False, role="harmony")
    s.line("Hand chimes", 37, "p r/2 G#5/2 | r/4 | r/2 A5/2", 38, slur=False, role="fill")
    s.hit("tri", 152, 28)
