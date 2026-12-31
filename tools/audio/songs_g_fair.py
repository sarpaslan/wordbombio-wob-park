import songs_d_score as sd
from songs_g_band import CHOIR, gap, sing, waltz

SEED = 48
LEVELS = {"Small percussion": 1, "Celesta": 1, "Upright bass": 1}
ROOMS = {"Accordion": 3, "Solo violin": 3, "Glockenspiel": 2}
MIX = {"air": 1.5, "low": -3}
STEPS = [(0, "music box"), (8, "carousel"), (24, "bassoon"), (40, "sunset"), (48, "violins"), (64, "tuba"), (72, "lamps")]
OOM = [(0, .27), (1, .27), (2, .27), (3, .27)]
PAH = [(k + a, lift) for k in range(4) for a, lift in ((1 / 3, 0), (2 / 3, -5))]


def hook(key, forms, minor=False):
    names = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"]
    n = lambda up: f"{names[(key + up) % 12]}{(key + up) // 12 - 1}"
    third = 3 if minor else 4
    out = []
    for f in forms:
        a, b, c = (0, 12, 7) if f in "ab" else (2, 11, 7)
        out.append(f"{n(a)}/1 {n(b)}/1 {n(c)}/1")
        out.append(f"{n(third)}/1 {n(5)}/1 {n(third)}/1" if f in "ac" else f"{n(third)}/1 {n(5)}/.5 {n(third)}/.5 {n(0)}/1")
    return " | ".join(out)


def score():
    return sd.sheet("fair", "Wob Fair", [(0, 48)], 20, 7, sd.Lead(), [], STEPS)


def play(s):
    s.harmony(0, "F F F F | Bb Bb C7 C7")
    s.harmony(2, "F F F/A Dm7 | Bb Bb F/C F | C7 F C7/E Dm7 | Bb F/A C7 F")
    s.harmony(6, "Bb Bb/D Cm7 F7 | Bb F7/A C7/G F7 | Gm D7/F# Gm Gm/F | Eb Edim7 Bb/F F7")
    s.harmony(10, "Db Bbm7 Fm7 Bbm7 | Gb Db/Ab Am7b5 D7")
    s.harmony(12, "G G G/B Em7 | C C G/D G | D7 G D7/F# Em7 | C G/B D7 G")
    s.harmony(16, "C C C/E C7 | F F#dim7 C/G C7")
    s.harmony(18, "F F Dm7 Dm7 | Bb Gm7 C7sus C7 | F")
    box(s)
    carousel(s)
    bassoon(s)
    sunset(s)
    violins(s)
    tuba(s)
    lamps(s)


def oompah(s, bar, bars, v, low=("Tuba",), up=("Clarinet", "Clarinet", "Horns"), pah=-10, art=".", first=56, high=71, walk=(1, 3)):
    chords = s.ch(bar, bar + bars)
    s.bass([(p, {"Tuba": 34, "Upright bass": 28, "Basses": 28, "Bassoon": 34}[p], 0 if i == 0 else -5) for i, p in enumerate(low)], bar, chords, OOM, v, ".", walk=walk)
    s.comp(list(up), bar, chords, first, high, PAH, v + pah, art, .2)


def fairdrums(s, bar, bars, v=1.0, bell=True):
    s.beatbox("bdrum", (bar, bar + bars), "3.. 2.. 3.. 2..", v, step=1 / 3)
    s.beatbox("brush", (bar, bar + bars), ".43 .43 .43 .44", v * .9, step=1 / 3)
    s.beatbox("shakdn", (bar, bar + bars), "3 1 2 1 2 1 3 1 2 1 2 1 3 1 2 1 2 1 3 1 2 1 2 1", v * .7, step=1 / 6)
    if bell:
        s.beatbox("tri", (bar, bar + bars), "... ... ... 3..", v * .8, step=1 / 3)


def box(s):
    s.part = "music box"
    sing(s, "Celesta", 0, waltz(hook(77, "ab")), 62, slur=False)
    sing(s, "Glockenspiel", 0, waltz(hook(77, "ab")), 36, slur=False)
    s.arpeggio("Harp", 0, s.ch(0, 2), 53, 72, 1 / 3, [0, 2, 3, 1, 2, 3], 44)
    sing(s, "Celesta", 1, waltz("D6/1 Bb5/1 F5/1 | D5/1 F5/1 Bb5/1 | G5/1 E5/1 C5/1 | E5/2 r/1"), 54, slur=False)
    s.pad(["Celli", "Violas", "Violins II"], 1, s.ch(1, 2), 48, 67, curve=[(0, 34), (4, 54)])
    s.bass([("Upright bass", 28, 0)], 1, s.ch(1, 2), OOM, 64, "*", walk=(1,))
    s.line("Clarinet", 1, waltz("r/3 | r/3 | mp r/1 G4/.5 A4/.5 Bb4/.5 B4/.5 | C5/1.5 r/1.5"), 58, role="fill")
    s.hit("windchimes", 0, 30, length=3)


def carousel(s):
    s.part = "carousel"
    sing(s, "Clarinet", 2, waltz(hook(65, "ab")), 72)
    sing(s, "Clarinet", 3, waltz(hook(65, "ab")), 74)
    sing(s, "Clarinet", 4, waltz(hook(65, "cd")), 74)
    sing(s, "Clarinet", 5, waltz("F4/1 F5/1 D5/1 | C5/1 A4/1 F4/1 | G4/1 Bb4/.5 A4/.5 G4/.5 E4/.5 | F4/2 r/1"), 74)
    sing(s, "Accordion", 2, waltz(hook(65, "abab") + " | " + hook(65, "cd") + " | F4/1 F5/1 D5/1 | C5/1 A4/1 F4/1 | G4/1 Bb4/.5 A4/.5 G4/.5 E4/.5 | F4/2 r/1"), 62)
    oompah(s, 2, 4, 74, ("Tuba", "Upright bass"), ("Nylon guitar", "Nylon guitar", "Nylon guitar"), -14, "")
    s.comp(["Violas", "Violins II"], 2, s.ch(2, 6), 55, 67, PAH, 48, "*", .2)
    fairdrums(s, 2, 4, .85)
    s.line("Flute", 2, waltz("r/3 | r/3 | r/3 | mp r/1 F5/.5 G5/.5 A5/.5 C6/.5 | D6/1.5 Bb5/.5 F5/1 | D5/2 r/1 | r/3 | r/1 C5/.5 E5/.5 G5/.5 Bb5/.5"), 54, role="fill")
    s.line("Flute", 4, waltz("mp G5/3 | A5/2 r/1 | G5/3 | F5/2 r/1 | D5/3 | F5/2 r/1 | E5/3 | F5/.5 A5/.5 C6/1 r/1"), 54, role="fill")
    s.line("Celli", 4, waltz("mp E3/2 G3/1 | C4/2 A3/1 | Bb3/2 G3/1 | A3/2 F3/1 | F3/2 Bb3/1 | A3/2 C4/1 | Bb3/2 C4/1 | A3/2 r/1"), 56)
    s.line("Glockenspiel", 3, waltz("r/3 | r/3 | r/3 | r/1 A5/1 C6/1"), 34, role="fill", slur=False)


def bassoon(s):
    s.part = "bassoon"
    tune = "D4/1 F4/1 Bb4/1 | A4/1.5 G4/.5 F4/1 | G4/1 Eb4/1 C4/1 | F4/2 r/1 | D4/1 F4/1 Bb4/1 | C5/1.5 Bb4/.5 A4/1 | G4/1 A4/.5 G4/.5 E4/1 | F4/2 r/1"
    rest = "Bb4/1 G4/1 D4/1 | A4/1.5 F#4/.5 D4/1 | G4/1 Bb4/1 D5/1 | D5/2 r/1 | Eb5/1 C5/1 G4/1 | Db5/1 Bb4/1 G4/1 | F4/1 Bb4/1 D5/1 | C5/2 r/1"
    sing(s, "Bassoon", 6, waltz(tune), 80, -1)
    sing(s, "Clarinet", 6, waltz(tune), 62)
    sing(s, "Oboe", 8, waltz(rest), 72)
    sing(s, "Bassoon", 8, waltz(rest), 72, -1)
    oompah(s, 6, 4, 72, ("Upright bass",), ("Violas", "Violas", "Violins II"), -14, "*", 55, 69, ())
    s.comp(["Banjo", "Banjo"], 6, s.ch(6, 10), 57, 69, [(k + 1 / 3, 0) for k in range(4)], 50, "", .2)
    fairdrums(s, 6, 4, .75, bell=False)
    s.beatbox("wood", (6, 8), "... ... ... .32", .85, step=1 / 3)
    s.line("Tuba", 6, waltz("r/3 | r/3 | r/3 | mp r/1 F2./1 A2./1 | r/3 | r/3 | r/3 | r/1 C3./.5 A2./.5 F2./1"), 66, slur=False)
    s.line("Trumpets", 7, waltz("r/3 | r/3 | r/3 | p r/1 A4/1 C5/1"), 48, art="+", role="fill", slur=False)
    s.line("Horns", 8, waltz("p D4/3 | C4/3 | Bb3/3 | D4/3 | < G4/3 | G4/3 | F4/3 | Eb4/2 r/1 mf"), 52)
    s.line("Flute", 8, waltz("r/3 | r/3 | r/3 | mp r/1 F5/.5 D5/.5 Bb4/1 | r/3 | r/3 | r/3 | r/1 A5/.5 F5/.5 C5/1"), 54, role="fill")
    s.pad(["Celli", "Violins I"], 8, s.ch(8, 10), 50, 72, 42, 10)


def sunset(s):
    s.part = "sunset"
    chords = s.ch(10, 12)
    s.pad(["Celli", "Violas", "Violins II", "Violins I"], 10, chords, 46, 72, curve=[(0, 44), (4, 58), (8, 46)])
    s.line("Basses", 10, waltz("p Db2/3 | Bb1/3 | F1/3 | Bb1/3 | Gb1/3 | Ab1/3 | A1/3 | D2/3"), 50, role="bass")
    sing(s, "Solo violin", 10, waltz("mp Db4/3 | Db5/3 | Ab4/3 | F4/3 | Gb4/3 | F4/2 Ab4/1 | C5/1.5 Bb4/.5 A4/1 | A4/2 r/1"), 68)
    s.arpeggio("Harp", 10, chords, 49, 68, 1 / 3, [0, 1, 2, 3, 2, 1], 46)
    s.line("Celesta", 10, waltz("p r/1 Ab5/1 F5/1 | r/3 | r/1 C6/1 Ab5/1 | r/3 | r/1 Db6/1 Bb5/1 | r/3 | r/1 C6/1 A5/1 | r/1 F#5/1 A5/1"), 46, role="fill", slur=False)
    s.line("Horns", 11, waltz("p Bb3/3 | Ab3/3 | < C4/3 | C4/2 r/1 mp"), 52)
    s.choir(10, chords, 38, "u", low=49, high=70, curve=[(0, 32), (4, 46), (8, 36)])
    s.hit("windchimes", 40, 32, length=3)


def violins(s):
    s.part = "violins"
    text = hook(67, "abab") + " | " + hook(67, "cd") + " | G4/1 G5/1 E5/1 | D5/1 B4/1 G4/1 | A4/1 C5/.5 B4/.5 A4/.5 F#4/.5 | G4/2 r/1"
    sing(s, "Violins I", 12, waltz(text), 72)
    sing(s, "Accordion", 12, waltz(text), 58)
    sing(s, "Clarinet", 14, waltz(hook(67, "cd") + " | G4/1 G5/1 E5/1 | D5/1 B4/1 G4/1 | A4/1 C5/.5 B4/.5 A4/.5 F#4/.5 | G4/2 r/1"), 64)
    s.line("Horns", 12, waltz("mf B3/3 | D4/3 | G4/2 D4/1 | E4/3 | E4/3 | G4/3 | D4/3 | B3/2 D4/1 | < F#4/3 | G4/3 | A4/3 | G4/3 f | E4/3 | D4/3 | C4/3 | B3/2 r/1 mp"), 56)
    s.line("Celli", 12, waltz("mf G3/2 D3/1 | G3/2 B3/1 | D4/2 B3/1 | G3/2 B3/1 | C4/2 G3/1 | E3/2 G3/1 | B3/2 A3/1 | G3/3 | A3/2 C4/1 | D4/2 B3/1 | C4/2 A3/1 | G3/2 B3/1 | C4/2 E3/1 | D3/2 G3/1 | F#3/2 A3/1 | G3/2 r/1"), 50)
    oompah(s, 12, 4, 72, ("Upright bass", "Tuba"), ("Violas", "Violas", "Violins II"), -20, ".", 55, 69)
    s.comp(["Nylon guitar"] * 3, 12, s.ch(12, 16), 55, 69, PAH, 54, "", .2)
    fairdrums(s, 12, 4, 1)
    s.beatbox("tamb", (12, 16), "... ..3 ... ..3", .8, step=1 / 3)
    s.beatbox("sleigh", (14, 16), ".22 .22 .22 .22", .8, step=1 / 3)
    s.line("Flute", 12, waltz("r/3 | r/3 | r/3 | mf r/1 G5/.5 A5/.5 B5/.5 D6/.5 | E6/1.5 C6/.5 G5/1 | E5/2 r/1 | r/3 | r/1 D5/.5 F#5/.5 A5/.5 C6/.5 | A5/3 | B5/2 r/1 | A5/3 | G5/2 r/1 | E5/3 | G5/2 r/1 | F#5/3 | G5/.5 B5/.5 D6/1 r/1"), 58, role="fill")
    s.line("Glockenspiel", 14, waltz("D6/3 | B5/3 | C6/3 | B5/3 | r/3 | r/3 | r/3 | r/1 B5/1 D6/1"), 36, role="fill", slur=False)
    for beat, n in ((48, "G2"), (52, "C3"), (56, "D3"), (60, "C3")):
        s.timpani(beat, n, 52)
    s.hit("swell", 48, 44, length=1.5, at_peak=True)


def tuba(s):
    s.part = "tuba"
    sing(s, "Tuba", 16, waltz(hook(48, "ab") + " | F3/1 F3/.5 E3/.5 F3/.5 A3/.5 | F#3/1 F#3/.5 E3/.5 F#3/.5 A3/.5 | G3/1.5 E3/.5 C3/1 | C3/2 r/1"), 66)
    sing(s, "Bassoon", 16, waltz(hook(48, "ab") + " | F3/1 F3/.5 E3/.5 F3/.5 A3/.5 | F#3/1 F#3/.5 E3/.5 F#3/.5 A3/.5 | G3/1.5 E3/.5 C3/1 | C3/2 r/1"), 62)
    s.comp(["Violas", "Violins II", "Violins I"], 16, s.ch(16, 18), 60, 74, PAH, 56, "*", .2)
    s.comp(["Banjo", "Banjo"], 16, s.ch(16, 18), 60, 72, [(k + 2 / 3, 0) for k in range(4)], 50, "", .2)
    s.bass([("Upright bass", 28, 0)], 16, s.ch(16, 18), OOM, 68, "*", walk=(3,))
    s.beatbox("brush", (16, 18), ".43 .43 .43 .44", .75, step=1 / 3)
    s.beatbox("wood", (16, 18), "... ..2 ... .22", .85, step=1 / 3)
    s.line("Piccolo", 16, waltz("r/3 | r/3 | r/3 | p r/1 C6./.5 E6./.5 G6./1 | r/3 | r/3 | r/3 | r/1 G6./.5 E6./.5 C6./1"), 44, role="fill", slur=False)
    s.line("Clarinet", 16, waltz("r/3 | r/3 | r/3 | r/3 | mp A4/3 | A4/3 | G4/3 | Bb4/2 r/1"), 54)
    s.fall(71 + 1 / 3, "E3", 58, length=.5)


def lamps(s):
    s.part = "lamps"
    chords = s.ch(18, 20)
    sing(s, "Flute", 18, waltz(hook(77, "a") + " | F5/1 A5/1 F5/1 | D5/3"), 62)
    sing(s, "Clarinet", 19, waltz("D4/1 D5/1 Bb4/1 | A4/1 Bb4/1 G4/1 | F4/3 | E4/2 r/1"), 62)
    s.pad(["Celli", "Violas", "Violins II"], 18, chords, 48, 67, curve=[(0, 50), (8, 38)])
    s.bass([("Upright bass", 28, 0)], 18, chords, OOM, 66, "*", walk=(1,))
    s.comp(["Nylon guitar"] * 3, 18, chords, 55, 69, PAH, 50, "", .2)
    s.arpeggio("Harp", 19, s.ch(19, 20), 53, 72, 1 / 3, [0, 2, 3, 1, 2, 3], 42)
    s.beatbox("brush", (18, 19.5), ".32 .32 .32 .32", .8, step=1 / 3)
    s.beatbox("tri", (18, 20), "3.. ... ... ...", .8, step=1 / 3)
    s.line("Celesta", 18, waltz("r/3 | r/3 | r/3 | p r/1 D6/1 F6/1 | r/3 | r/3 | r/3 | r/1 Bb5/1 G5/1"), 44, role="fill", slur=False)
