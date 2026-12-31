import songs_d_score as sd
from songs_g_band import CHOIR, gap, sing, tune

SEED = 33
LEVELS = {"Upright bass": -2, "Basses": -7, "Ocarina": 7, "Tin whistle": 6, "Nylon guitar": 3, "Hand drums": 4, "Small percussion": 1, "Log drums": 1, "Balafon": 2, "Vibraphone": 1, "Flute": 1}
ROOMS = {"Ocarina": 5, "Horns": 2, "Marimba": 1, "Balafon": 2, "English horn": 2}
MIX = {"air": 1.5, "low": -3}
STEPS = [(0, "wake"), (32, "clarinet"), (64, "flute"), (96, "ruins"), (128, "dance"), (160, "evening")]
LOW = [0, None, 2, None, 1, None, 3, 2, None, 1, None, 3, 2, None, 1, None]
HIGH = [None, 3, None, None, 4, None, None, 5, None, 3, None, None, 4, None, 5, None]


def score():
    return sd.sheet("vines", "Vine Valley", [(0, 112.5)], 48, 7, sd.Lead(), [], STEPS)


def play(s):
    s.harmony(0, "D | D | C/D | C/D | D | D | C/D | A7sus")
    s.harmony(8, "D | D7/C D7/C C D7/C | G/B | D/A | A/C# | Bm7 Bm7 G/B Bm7 | A7 | D")
    s.harmony(16, "G | G7/F G7/F F G7/F | C/E | G/D | D/F# | Em7 Em7 C/E Em7 | D7 | G")
    s.harmony(24, "Bm | G | Em7 Em7 Em7 D/F# | Bm/D | F#/A# | Bm | F#7 | D/A D/A A7sus D/A")
    s.harmony(32, "Gmaj7 | A/G | F#m7 | Bm7 | Em7 | A7sus | D | D7/C")
    s.harmony(40, "G/B | Gm6/Bb | D/A | Bm7 Bm7 G/B Bm7 | Em7 | D/A D/A A7sus D/A | D | C/D | D")
    groove(s)
    wake(s)
    clarinet(s)
    flute(s)
    ruins(s)
    dance(s)
    evening(s)


def birds(s, bar, text, player="Ocarina", vel=52):
    s.line(player, bar, text, vel, role="fill", slur=False)


def groove(s):
    for a, b, v, top in ((0, 8, 57, 0), (8, 16, 48, 1), (16, 24, 48, 1), (32, 40, 54, 1), (40, 48, 50, 0)):
        s.part = {0: "wake", 8: "clarinet", 16: "flute", 32: "dance", 40: "evening"}[a]
        chords = s.ch(a, b)
        s.drive("Marimba", a, chords, 50, LOW, v, lift=7, accents=(0, 6, 12), role="harmony")
        if top:
            s.drive("Balafon", a, chords, 50, HIGH, v - 8, lift=4, accents=(1, 7, 14))
        s.bass([("Upright bass", 28, 0), ("Basses", 28, -8)], a, chords, [(0, 1.3), (1.5, .9), (3, .9)], 72 if a else 68, "*", walk=(1,))
        s.beatbox("logdrum", (a, b), "4.....3...4..... 4.....3...4..2..", .9)
        s.beatbox("logdrumhi", (a, b), "...2....3....2.. ...2....3.2..2.3", .85)
        s.beatbox("shakdn", (a or 4, b), "3.1.2.1.3.1.2.1.", .8)
        s.beatbox("cabasa", (a or 4, b), "....2.......2...", .9)


def wake(s):
    s.part = "wake"
    s.pad(["Celli", "Violas", "Violins II"], 0, s.ch(0, 8), 45, 67, curve=[(0, 44), (16, 44), (32, 50)])
    s.choir(4, s.ch(4, 8), 40, "u", low=48, high=69, curve=[(0, 34), (10, 46), (16, 40)])
    birds(s, 1, "p r/2 G5./.25 F#5./.25 D5./.5 r/1 | r/4 | r/3 G5./.25 F#5./.25 A5./.5", "Tin whistle", 46)
    birds(s, 2, "p r/1 D6./.25 B5./.25 D6./.5 r/2")
    sing(s, "Horns", 4, "mp D4/1.5 D5/1.5 A4/1 | A4/3 r/1", 62)
    sing(s, "Clarinet", 6, "p r/1.5 G4/1 E4/1 D4/.5 | D4/2 r/2", 58)
    s.line("Harp", 3, "p r/2 G4/.5 C5/.5 E5/.5 G5/.5 | r/4", 46, role="fill", slur=False)
    s.line("Harp", 7, "p A3/.5 D4/.5 E4/.5 G4/.5 A4/.5 D5/.5 E5/.5 G5/.5", 46, role="fill", slur=False)
    s.hit("tri", 0, 34)
    s.hit("windchimes", 16, 34, length=6)


def clarinet(s):
    s.part = "clarinet"
    tune(s, [("Clarinet", 0, 0)], 8, "abcd", "D4", stretch=2, vel=74)
    s.arpeggio("Nylon guitar", 8, s.ch(8, 16), 50, 67, .5, [0, 2, 1, 3, 2, 1, 3, 1], 48)
    s.pad(["Celli", "Violas", "Violins II"], 8, s.ch(8, 16), 48, 66, 40, 10)
    s.line("Bassoon", 11, "p r/2 A3/1 B3/1 | C#4/2 E3/2 | F#3/2 B3/2 | G3/2 E3/2 | F#3/3 r/1")
    birds(s, 9, "p r/3 D6./.25 B5./.25 A5./.5 | r/4 | r/4 | r/3 E6./.25 C#6./.25 A5./.5 | r/4 | r/4 | r/2 A5./.25 B5./.25 D6./.5 r/1")
    s.line("Flute", 12, "p r/3 E5/.5 G5/.5 | F#5/2 r/2 | r/2.5 E5/.5 C#5/.5 E5/.5 | D5/2 r/2", 52, role="fill")
    s.beatbox("congamute", (12, 16), "....2...3.......", .8)


def flute(s):
    s.part = "flute"
    tune(s, [("Flute", 0, 0), ("Recorder", 0, -10)], 16, "abcd", "G4", stretch=2, vel=74)
    s.pad(["Violas", "Violins II", "Violins I"], 16, s.ch(16, 24), 52, 71, 42, 10)
    s.line("Celli", 16, "mp B3/3 G3/1 | G3/3 F3/1 | G3/2 C4/2 | B3/3 G3/1 | A3/2 F#3/2 | G3/2 C4/1 B3/1 | A3/2 C4/2 | B3/2 D4/2", 58)
    s.arpeggio("Nylon guitar", 16, s.ch(16, 24), 50, 67, .5, [0, 2, 1, 3, 2, 1, 3, 1], 44)
    s.line("Clarinet", 17, "p r/3 F4/.5 D4/.5 | E4/2 r/2 | r/2 D4/.5 E4/.5 G4/1 | A4/2 r/2 | r/2 G4/.5 E4/.5 D4/1 | F#4/2 A4/2", 54)
    birds(s, 18, "p r/3 G5./.25 F5./.25 D5./.5 | r/4 | r/4 | r/3 D6./.25 B5./.25 G5./.5", "Tin whistle", 44)
    s.beatbox("congamute", (16, 24), "....3...3....... ....3...3.....2.", .85)
    s.beatbox("conga", (16, 24), "..........3.3... ..........3.3...", .85)
    s.beatbox("guirohit", (16, 24), "................ ............2...", .8)
    s.comp(["Violins II", "Violas"], 20, s.ch(20, 23), 57, 69, [1.5, 3.5], 48, "*", .4)


def ruins(s):
    s.part = "ruins"
    chords = s.ch(24, 32)
    tune(s, [("English horn", 0, 0)], 24, "abcd", "B3", minor=True, stretch=2, vel=72)
    s.choir(24, chords, 50, "u", low=47, high=69, curve=[(0, 40), (10, 56), (16, 44), (26, 60), (32, 44)])
    s.line("Basses", 24, "p B1/4 | G1/4 | E1/3 F#1/1 | D2/4 | A#1/4 | B1/4 | F#1/4 | A1/4", 52, role="bass")
    s.pad(["Celli", "Violas"], 24, chords, 47, 62, art="~", curve=[(0, 34), (16, 42), (32, 38)])
    s.arpeggio("Harp", 24, chords, 54, 76, 1, [0, 1, 2, 3, 4, 3, 2, 1], 46)
    s.line("Hand chimes", 24, "p r/3 F#5/1 | r/3 D5/1 | r/3 G5/1 | r/3 F#5/1 | r/3 C#5/1 | r/3 D5/1 | r/3 A#4/1 | r/3 E5/1", 48, role="fill", slur=False)
    s.line("Vibraphone", 25, "p r/1 F#4/.5 B4/.5 D5/2 | r/4 | r/1 F#4/.5 A4/.5 D5/2 | r/4 | r/1 F#4/.5 B4/.5 D5/2 | r/4 | r/1 E4/.5 G4/.5 A4/2", 44, role="fill", slur=False)
    s.beatbox("framebig", (24, 32), "4.....2.........", .95)
    s.beatbox("framesmall", (24, 32), "............2.2. ..........2...2.", .85)
    s.beatbox("logdrum", (24, 32), "................ ........3.....2.", .85)
    s.beatbox("bigshaker", (28, 32), "2...1...2...1...", .8)
    s.hit("tamtam", 96, 34, length=10)
    s.hit("belltree", 112, 26)
    s.drive("Marimba", 30, s.ch(30, 32), 50, LOW, 38, shape=(0, 12))


def dance(s):
    s.part = "dance"
    chords = s.ch(32, 40)
    sing(s, "Horns", 32, "mf B3/1.5 D4/1.5 F#4/1 | E4/3 r/1 | C#4/1.5 E4/1.5 A4/1 | F#4/3 D4/1 | G4/1.5 B4/1.5 A4/1 | G4/2 E4/2 | F#4/2.5 E4/.5 D4/1 | D4/3 r/1", 72)
    sing(s, "Violins I", 32, "mf B4/1.5 D5/1.5 F#5/1 | E5/3 r/1 | C#5/1.5 E5/1.5 A5/1 | F#5/3 D5/1 | G5/1.5 B5/1.5 A5/1 | G5/2 E5/2 | F#5/2.5 E5/.5 D5/1 | D5/3 r/1", 66)
    s.pad(["Celli", "Violas", "Violins II"], 32, chords, 48, 66, 48, 6)
    s.choir(32, chords, 50, "o", low=48, high=69, curve=[(0, 46), (18, 58), (32, 44)])
    s.line("Flute", 33, "mp r/2 G5/.5 F#5/.5 D5/1 | r/4 | r/2 G5/.5 F#5/.5 D5/1 | r/4 | r/2 G5/.5 F#5/.5 D5/1 | r/4 | r/2 G5/.5 F#5/.5 D5/1", 60, role="fill")
    s.line("Marimba", 32, "r/4 | mp A4/.75 A5/.75 E5/.75 C#5/.75 D5/.5 C#5/.5 | r/4 | A4/.75 A5/.75 F#5/.75 D5/.75 E5/.5 D5/.5 | r/4 | A4/.75 A5/.75 E5/.75 D5/.75 E5/.5 D5/.5 | r/4 | D4/.75 D5/.75 A4/.75 F#4/.75 G4/.5 F#4/.5", 62, role="counter", slur=False)
    s.arpeggio("Harp", 32, chords, 55, 76, .5, [0, 1, 2, 3, 4, 3, 2, 1], 46)
    s.beatbox("congamute", (32, 40), "....3...3....... ....3...3.....2.", .95)
    s.beatbox("conga", (32, 40), "..........4.3... ..........4.3.3.", .95)
    s.beatbox("surdo", (32, 40), "4...............", .9)
    s.beatbox("agogohi", (32, 40), "............2.2. ................", .7)
    s.beatbox("tamb", (32, 40), "....2.......2...", .85)
    s.hit("swell", 128, 44, length=4, at_peak=True)


def evening(s):
    s.part = "evening"
    s.line("Celli", 40, "mp B3/3 G3/1 | A#3/3 G3/1 | A3/2 F#3/2 | F#3/2 D3/2 | E3/2 G3/2 | > A3/2 E3/2 | F#3/4 | E3/4 pp", 54)
    s.pad(["Violas", "Violins II"], 40, s.ch(40, 48), 52, 67, curve=[(0, 46), (22, 42), (32, 34)])
    tune(s, [("Nylon guitar", 0, 6), ("Vibraphone", 0, -10)], 42, "ab", "D4", stretch=2, vel=76, slur=False)
    s.line("Clarinet", 40, "p D4/3 B3/1 | D4/2 E4/1 G4/1 | F#4/3 r/1", 58)
    s.line("Flute", 44, "p r/2 G5/.5 F#5/.5 D5/1 | r/2 E5/.5 D5/.5 A4/1", 52, role="fill")
    birds(s, 46, "p r/2 D6./.25 B5./.25 A5./.5 r/1 | r/3 G5./.25 A5./.25 D6./.5")
    s.beatbox("congamute", (40, 44), "....2...3....... ....2...3.....2.", .85)
    s.hit("tri", 184, 30)
