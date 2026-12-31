import songs_d_score as sd
from songs_d_band import CHAIRS, parse

SEED = 12
LEVELS = {"Metal": 3, "Steam": 3, "Small percussion": 1}
ROOMS = {}
MIX = {"mud": 2.0}

HERO = "G4/1.5 G5/2.5 | D5/1.5 B4/1.5 C5/.5 B4/.5"


def say(t, bar, text, kinds=None, up=0):
    kinds = kinds or {}
    for at, d, p, _ in parse(text)[0]:
        beat = round(bar * 4 + at, 6)
        t.add(beat, d, p + up, kinds.get(beat, ""))


def boil(t, bar, midis):
    t.row(bar * 4 + .5, 1, midis, "drum", .5)


def melody():
    t = sd.Lead()
    say(t, 2, "G4/1 r/1 G5/1 r/1 | D5/1 r/1 B4/.5 C5/.5 B4/.5 r/.5")
    t.theme(4, "a", 67)
    say(t, 5, "E5/1 C5/1 r/2")
    t.theme(6, "b", 67)
    say(t, 7, "F#5/1 D5/1 r/2")
    t.theme(8, "a", 67)
    say(t, 9, "E5/1.5 D5/.5 C5/2", {38: "glide"})
    t.theme(10, "c", 67)
    say(t, 11, "B4/1 A4/1 G4/1 r/1")
    t.row(48, .5, (67, 71, 69, 72, 71, 74, 72, 76), "step")
    say(t, 13, "G5/1.5 E5/1.5 C5/1")
    t.row(56, .5, (71, 74, 72, 76, 74, 78, 76, 79), "step")
    say(t, 15, "A5/1.5 F#5/1.5 D5/1")
    t.theme(16, "a", 67)
    t.row(68, 2, (76, 79), "tile", 1.5)
    t.row(72, .5, (81, 78, 79, 76, 78, 74, 76, 72), "step")
    say(t, 19, "D5/1.5 F#5/1.5 A5/1")
    t.theme(20, "a", 67)
    boil(t, 21, (79, 76, 71, 76))
    t.theme(22, "b", 67)
    boil(t, 23, (79, 74, 71, 74))
    say(t, 24, "E5/2 G5/2", {96: "glide", 98: "glide"})
    t.theme(25, "a", 72)
    t.row(104, 1, (72, 76, 81), "burst", .75)
    say(t, 27, "F#5/3 A5/.5 C6/.5", {108: "ride"})
    say(t, 28, HERO, {113.5: "ride"})
    say(t, 30, "G4/1.5 G5/2.5 | D5/1.5 B4/1.5 G4/1", {121.5: "ride"})
    say(t, 32, "A4/1.5 F#5/2.5 | D5/1.5 B4/1.5 C5/.5 B4/.5", {129.5: "ride"})
    say(t, 34, "A4/1.5 F#5/1.5 A5/1 | G5/3 r/1", {140: "glide"})
    say(t, 36, "G4/.75 G5/.75 E5/1.5 r/1 | A4/.75 A5/.75 F#5/1.5 r/1 | B4/.75 B5/.75 G5/1.5 r/1 | C#5/.75 C#6/.75 A5/1.5 r/1")
    t.row(160, 1, (75, 78, 81), "burst", .75)
    t.add(163, 1, 83)
    t.row(164, .5, (84, 83, 84, 83, 84, 83))
    t.add(167, .5, 83, "burst")
    say(t, 43, "G4/1 G5/1 D5/1 B4/1 | C5/1 B4/1 G4/1 r/1")
    say(t, 45, "C5/1 Eb5/1 C5/.5 Eb5/.5 G5/1 | A4/.5 C5/.5 Eb5/.5 F5/.5 A5/1 F5/1 | Eb5/3 F5/.5 A5/.5", {188: "ride"})
    say(t, 48, HERO, {193.5: "ride"}, 3)
    say(t, 50, "G4/1.5 G5/2.5 | D5/1.5 B4/1.5 G4/1", {201.5: "ride"}, 3)
    t.row(208, .5, (67, 70, 69, 72, 70, 74, 72, 75), "step")
    t.row(212, .5, (69, 72, 70, 74, 72, 75, 74, 77), "step")
    boil(t, 54, (82, 79, 74, 79))
    t.row(220, 1, (75, 77, 81), "burst", .75)
    t.add(223, 1, 84)
    say(t, 56, HERO, {225.5: "ride"}, 3)
    say(t, 58, "G5/1.5 Bb5/2.5 | Bb5/1.5 Gb5/1.5 Eb5/1 | F5/1.5 Bb5/1.5 D6/1 | C6/4", {233.5: "ride", 244: "glide"})
    say(t, 62, "Bb5/1.5 r/2.5 | Bb4/2 r/2", {252: "burst"})
    return t


BELLS = [224 + 2 * i for i in range(12)]
HAMMERS = [81, 83, 89, 91, 97, 99, 101, 103]


def score():
    hits = [(b, "crash") for b in (48, 80, 104, 105, 106, 112, 128, 160, 161, 162, 192, 208, 220, 221, 222, 224, 248)]
    hits += [(b + i, "timp") for b in (84, 92, 216) for i in range(4)]
    hits += [(b, "slam") for b in HAMMERS + [145, 149, 153, 157, 167, 184, 252]]
    parts = [(0, "tick"), (16, "pizz"), (48, "keys"), (80, "hammers"), (112, "hero"), (144, "heat"), (168, "stop"), (180, "restart"), (192, "engine"), (224, "bells"), (248, "end")]
    return sd.sheet("clock", "Clockwork Symphony", [(0, 150), (192, 156)], 64, 2.4, melody(), hits, parts, [(180, 184)])


def play(s):
    s.harmony(0, "G5 | G5 | G5 | G5")
    s.harmony(4, "Em | C | G | D | Em | C | D | G")
    s.harmony(12, "Em | C | G | D | Em | C | Am7 | D7")
    s.harmony(20, "Em | Em | G | G | C | C | Am7 | D7")
    s.harmony(28, "G | Em7 Em7 Em7 C | G/B | Em7 Em7 Em7 C | D | G G G C | Bm7 | C D7sus")
    s.harmony(36, "Em | D/F# | G | A | B7 | B7 | B7 | G | Cmaj7 G | Cm7 | F7 | F7")
    s.harmony(48, "Bb | Gm7 Gm7 Gm7 Eb | Bb/D | Gm7 Gm7 Gm7 Eb | Eb | F | Gm | F7")
    s.harmony(56, "Bb | Gm7 Gm7 Gm7 Eb | Eb | Ebm | Bb/F | F7sus | Bb | Bb")
    holes(s, [(62, 64), (103.2, 104), (143, 144), (215, 216)])
    tick(s)
    pizz(s)
    keys(s)
    hammers(s)
    hero(s)
    heat(s)
    stop(s)
    restart(s)
    engine(s)
    bells(s)
    end(s)


TICKERS = {"wood", "claves", "ratchet", "ratchetcrank", "swell", "castanets"}


def holes(s, windows):
    note, hit = s.note, s.hit

    def quiet_note(player, beat, dur, pitch, vel=84, art="", **more):
        if more.get("role") != "lead":
            if any(a - 1e-4 <= beat < b - 1e-4 for a, b in windows):
                return
            dur = min([a - beat for a, _ in windows if beat < a < beat + dur] + [dur])
        note(player, beat, dur, pitch, vel, art, **more)

    def quiet_hit(name, beat, *rest, **more):
        if name in TICKERS or not any(a - 1e-4 <= beat < b - 1e-4 for a, b in windows):
            hit(name, beat, *rest, **more)

    s.note, s.hit = quiet_note, quiet_hit


def ticking(s, bars, vel=1.0, fine=True):
    s.beatbox("wood", bars, "8.......7.......", vel=vel, rate=1.12)
    s.beatbox("wood", bars, "....6.......6...", vel=vel, rate=.86)
    if fine:
        s.beatbox("claves", bars, "..3...3...3...35", vel=vel)
        s.beatbox("trimute", bars, "3.2.3.2.3.2.3.23", vel=vel)


def cog(s, player, a, b, low, high, pattern, vel, art="", step=.25, count=3, shape=(0, 0)):
    s.arpeggio(player, a, s.ch(a, b), low, high, step, pattern, vel, art, count=count, shape=shape)


def hammer(s, beat, vel=1.0, deep=True):
    s.hit("anvil", beat, 96 * vel)
    if deep:
        s.hit("anvildeep", beat, 84 * vel)
        s.hit("bdrum", beat, 92 * vel)
    s.hit("tomsticklo", beat, 78 * vel)


def engine_kit(s, bars, vel=1.0):
    s.kit(bars, vel=vel, kick="8..4..7.8..4..6.", snare="....8.......8..3", hat="6354635463546356")
    s.beatbox("taikostick", bars, "6..5..5.6..5..55", vel=vel, crew=2)


def tick(s):
    s.part = "tick"
    s.lead((2, 4), [("Xylophone", 0, 0), ("Violins I", 0, 0, "*"), ("Celesta", 1, -4)], vel=86)
    s.hit("ratchetcrank", 0, 96)
    s.hit("ratchetcrank", 1, 92, rate=1.06)
    s.hit("ratchet", 2, 86)
    s.beatbox("wood", (0, 1), "............9.8.", rate=1.12, crew=2)
    s.beatbox("wood", (1, 4), "9.......8.......", rate=1.12, crew=2)
    s.beatbox("wood", (1, 4), "....8.......8...", rate=.86, crew=2)
    s.beatbox("claves", (2, 4), "..5...5...5...56")
    s.beatbox("castanets", (3, 4), "4.4.4.4.4.4.4.44")
    s.beatbox("trimute", (2, 4), "5.4.5.4.5.4.5.45")
    for beat in (8, 10, 12, 14):
        s.note("Basses", beat, .5, 43 if beat % 4 == 0 else 38, 76, "*")
    s.note("Celli", 12, .5, 55, 72, "*")
    s.note("Celli", 14, .5, 50, 72, "*")
    s.hit("ratchetcrank", 15, 84, rate=1.1)


def pizz(s):
    s.part = "pizz"
    s.lead((4, 12), [("Xylophone", 0, -2), ("Clarinet", 0, 2), ("Violins I", 0, 0, "*")], vel=88)
    ticking(s, (4, 12))
    cog(s, "Violas", 4, 12, 52, 64, [0, None, 1, None, 2, None, 1, None], 70, "*")
    cog(s, "Violins II", 4, 12, 55, 66, [None, 2, None, 1, None, 0], 66, "*")
    s.bass([("Basses", 28, 0), ("Celli", 40, -2)], 4, s.ch(4, 12), [(0, .5), (1.5, .5), (2, .5), (3, .5)], 80, "*", walk=(2,))
    for bar, text in ((5, "mf r/2 G4./.25 C5./.25 E5./.25 C5./.25 G5./.5 E5./.5"), (7, "mf r/2 A4./.25 D5./.25 F#5./.25 D5./.25 A5./.5 F#5./.5")):
        s.line("Flute", bar, text, vel=82)
        s.line("Bassoon", bar, "mf r/2 C3./.5 G3./.5 C4./1" if bar == 5 else "mf r/2 D3./.5 A3./.5 D4./1", vel=84)
        s.hit("tri", bar * 4 + 3, 60)
        s.hit("ratchetcrank", bar * 4 + 2, 74, rate=1.1)
    cog(s, "Harp", 8, 12, 50, 65, [2, None, None, 1, None, None, 0, None], 62)
    s.line("Bass clarinet", 8, "mp E3/2 G3/2 | E3/2 G3/2 | F#3/2 A3/2 | < B3/1 A3/1 G3/2 mf", vel=68)
    s.line("Horns", 10, "p < D4/2 F#4/2 | G4/2 D4/2 mf", vel=60)
    s.beatbox("bongohi", (8, 12), "..4...4...4..44.")
    s.beatbox("shakdn", (8, 12), "3323332333233323")
    s.hit("ratchet", 46, 66)
    s.hit("swell", 48, 66, 3, at_peak=True)
    s.gliss("Harp", 47, 1, "G A B C D E F#", 55, 84, 62)


def keys(s):
    s.part = "keys"
    s.lead((12, 20), [("Piano", 0, 2), ("Xylophone", 0, 0), ("Violins I", 0, 0)], vel=92, kinds={"step"})
    s.lead((12, 20), [("Trumpets", 0, -4), ("Clarinet", 0, 0), ("Violins I", 0, 0)], vel=90, kinds={"", "tile"})
    ticking(s, (12, 20), 1.05)
    s.hit("crash", 48, 78)
    s.hit("boom", 48, 84)
    cog(s, "Marimba", 12, 20, 48, 65, [0, 1, None, 2, 0, None, 1, 2, None, 0, 1, None], 80)
    cog(s, "Piano", 12, 20, 84, 97, [0, None, 1, None, None, 2, None, 1], 56)
    cog(s, "Violas", 12, 20, 52, 64, [None, 0, 2, None, 1, None], 68, "*")
    s.drive("Celli", 12, s.ch(12, 20), 40, [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 1], 68, shape=(0, 16))
    s.bass([("Basses", 28, -4), ("Upright bass", 28, -2)], 12, s.ch(12, 20), [(0, .6), (1.5, .4), (2, .6), (3.5, .4)], 84, walk=(1, 3))
    s.hit("ratchetcrank", 62, 92, rate=1.1)
    s.hit("ratchetcrank", 63, 96, rate=1.18)
    s.pad(["Horns", "Horns"], 16, s.ch(16, 20), 52, 64, 60, swell=22)
    s.pad(["Violins II", "Violas"], 16, s.ch(16, 20), 55, 66, 60, swell=20)
    s.beatbox("bongohi", (12, 20), "..5...4...5..44.")
    s.beatbox("congamute", (16, 20), "5..4..4.5..4..4.")
    s.beatbox("shakdn", (12, 20), "4324432443244325")
    s.kit((12, 16), kick="7.......6.......", side="....6.......6...")
    s.kit((16, 20), kick="7..4..6.7..4..5.", side="....7.......7..4", hat="4.3.4.3.4.3.4.35")
    s.line("Oboe", 13, "mf r/2 C5./.25 E5./.25 G5./.25 E5./.25 C6./1 | r/4 | r/2 D5./.25 F#5./.25 A5./.25 F#5./.25 D6./1", vel=78)
    s.line("Horns", 13, "mf r/3 G3>/1 | r/4 | r/3 A3>/1", vel=82)
    for beat, name in ((48, "E2"), (56, "G2"), (64, "E2"), (68, "C3"), (72, "A2"), (76, "D3")):
        s.timpani(beat, name, 80)
    s.thunder(76, 4, "D3", 44, 92)
    s.roll(78, 2, (34, 90))
    s.hit("ratchet", 79, 84)
    s.hit("swell", 80, 84, 4, at_peak=True)
    s.runup([("Violins II", 0), ("Flute", 0)], 80, "D E F# G A B C", 67, 83, vel=62, to=94)


def hammers(s):
    s.part = "hammers"
    s.lead((20, 24), [("Trumpets", 0, 0, "."), ("Horns", 0, -2), ("Xylophone", 0, -3)], vel=97, kinds={""})
    s.lead((25, 26), [("Trumpets", 0, 2), ("Violins I", 0, 0), ("Xylophone", 0, -3)], vel=97)
    s.lead((20, 26), [("Xylophone", 0, 2), ("Trumpets", 0, 0, "."), ("Piano", 0, 0)], vel=97, kinds={"drum"})
    s.lead((24, 25), [("Trumpets", 0, 0), ("Violins I", 0, 0)], vel=96, kinds={"glide"})
    s.lead((26, 28), [("Trumpets", 0, 2), ("Violins I", 0, 0)], vel=98, shape=(0, 8))
    s.hit("crash", 80, 100)
    s.hit("boom", 80, 104)
    s.hit("taiko", 80, 100, crew=3)
    for beat in HAMMERS:
        hammer(s, beat)
    for bar in range(20, 26):
        s.hit("boiler", bar * 4, 84)
        s.hit("hiss", bar * 4 + 3.5, 58)
    engine_kit(s, (20, 21), .92)
    engine_kit(s, (22, 23), .92)
    engine_kit(s, (24, 26), .95)
    ticking(s, (20, 26), .95, fine=False)
    s.line("Tuba", 20, "f E2^/.5 r/.25 E2/.5 r/.25 G2/.5 A2/.5 B2/.5 G2/.5 E2/.5 | r/4 | G2^/.5 r/.25 G2/.5 r/.25 B2/.5 C3/.5 D3/.5 B2/.5 G2/.5 | r/4", vel=92, role="fill")
    s.line("Trombones", 20, "f E3^/.5 r/.25 E3/.5 r/.25 G3/.5 A3/.5 B3/.5 G3/.5 E3/.5 | r/4 | G3^/.5 r/.25 G3/.5 r/.25 B3/.5 C4/.5 D4/.5 B3/.5 G3/.5 | r/4", vel=88, role="fill")
    s.bass([("Basses", 28, 0)], 20, s.ch(20, 26), [(0, .5), (.75, .5), (1.5, .4), (2, .5), (2.75, .5), (3.5, .4)], 90)
    s.bass([("Tuba", 34, 0), ("Trombones", 46, -2)], 24, s.ch(24, 26), [(0, .5), (.75, .5), (1.5, .4), (2, .5), (2.75, .5), (3.5, .4)], 90, walk=(2, 5))
    s.drive("Celli", 20, s.ch(20, 26), 40, [0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 2, 1], 82)
    cog(s, "Marimba", 20, 26, 48, 65, [0, 1, None, 2, 0, None, 1, 2, None, 0, 1, None], 82)
    cog(s, "Violas", 20, 26, 52, 65, [0, 2, 1, 0, 1, 2], 80, ".")
    cog(s, "Piano", 20, 26, 84, 97, [0, None, 1, None, None, 2, None, 1], 58)
    for bar, notes in ((21, ("E2", "B2", "E2", "B2")), (23, ("G2", "D3", "G2", "D3"))):
        for i, n in enumerate(notes):
            beat = bar * 4 + i
            s.timpani(beat, n, 100 + 2 * i)
            s.hit("boiler", beat, 104)
            s.hit("tomsticklo", beat, 100)
            s.hit("taiko", beat, 90, crew=2)
            s.stab(["Tuba", "Trombones", "Trombones"], beat, s.chart[bar], 38, 60, .4, 92, ".^")
        s.beatbox("tomstickhi", (bar, bar + 1), "..4...4...4..456")
    s.pad(["Celli", "Horns", "Horns"], 24, s.ch(24, 26), 48, 65, 70, swell=16)
    s.gliss("Harp", 97, 1, "C D E F# G A B", 60, 84, 70)
    s.timpani(96, "C3", 98)
    s.timpani(100, "C3", 100)
    for beat, low in ((104, 45), (105, 48), (106, 52)):
        s.stab(["Tuba", "Trombones", "Trombones", "Horns", "Horns"], beat, "Am7", low - 12, 67, .45, 102, ".^")
        s.stab(["Celli", "Violas", "Violins II"], beat, "Am7", 50, 67, .4, 98, ".^")
        s.shout_choir(beat, "Am7", 98, low=50, high=74)
        s.hit("crash", beat, 100)
        s.hit("anvil", beat, 100)
        s.hit("taiko", beat, 104, crew=3)
        s.timpani(beat, "A2", 104)
        s.hit("hiss", beat + .5, 62)
    s.pad(["Celli", "Violas", "Violins II"], 27, s.ch(27, 28), 48, 66, art="~", curve=[(0, 60), (4, 106)])
    s.pad(["Trombones", "Trombones", "Horns", "Horns"], 27, s.ch(27, 28), 45, 66, curve=[(0, 54), (4, 102)])
    s.choir(27, s.ch(27, 28), low=48, high=70, curve=[(0, 50), (4, 104)])
    s.bass([("Basses", 28, 0), ("Tuba", 34, -2)], 27, s.ch(27, 28), [(0, 3.8)], 86, "")
    s.thunder(108, 4, "D3", 56, 108)
    s.roll(109, 3, (32, 100))
    s.beatbox("anvil", (27, 28), "....5...6...7.7.")
    s.hit("ratchet", 111, 92)
    s.hit("swell", 112, 98, 4, at_peak=True)
    s.runup([("Violins I", 0), ("Flute", 1), ("Violins II", 0)], 112, "D E F# G A B C", 62, 84, vel=60, to=102)
    s.rip("horns", 112, "D5", 98)


def big(s, beat, name, vel=1.0):
    s.hit("crash", beat, 110 * vel)
    s.hit("clashbig", beat, 86 * vel)
    s.hit("boom", beat, 110 * vel)
    s.hit("taiko", beat, 106 * vel, crew=4)
    s.timpani(beat, name, 106 * vel)


def racing(s, a, b, vel=80, floor=55):
    s.drive("Violas", a, s.ch(a, b), floor, [0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1], vel)
    s.drive("Celli", a, s.ch(a, b), 40, [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 1], vel)
    cog(s, "Violins II", a, b, 55, 66, [0, 1, 2, 1, 2, 0], vel - 6, ".")


def hero(s):
    s.part = "hero"
    s.lead((28, 34), [("Trumpets", 0, 2), ("Horns", 0, 0), ("Violins I", 1, -2)], vel=98, hold=.96)
    s.lead((34, 36), [("Trumpets", 0, 2), ("Horns", -1, 0), ("Violins I", 1, -2)], vel=99, hold=.96)
    big(s, 112, "G2")
    big(s, 128, "D3", .97)
    s.choir(28, s.ch(28, 36), 88, low=46, high=70, swell=10)
    racing(s, 28, 36, 80)
    cog(s, "Marimba", 28, 36, 48, 65, [0, 1, None, 2, 0, None, 1, 2, None, 0, 1, None], 82)
    cog(s, "Piano", 28, 36, 84, 98, [0, 1, None, 2, None, 1, None, 0], 62)
    s.pad(["Trombones", "Trombones"], 28, s.ch(28, 36), 46, 59, 80, swell=8)
    s.bass([("Basses", 28, 0), ("Tuba", 34, 0), ("Bass guitar", 28, -5)], 28, s.ch(28, 36), [(0, .7), (.75, .5), (1.5, .5), (2, .7), (2.75, .5), (3.5, .5)], 92)
    engine_kit(s, (28, 35), .95)
    ticking(s, (28, 36), .9, fine=False)
    for bar in range(28, 36):
        hammer(s, bar * 4 + 1, .84, deep=False)
        hammer(s, bar * 4 + 3, .88, deep=False)
        if bar % 2:
            s.hit("hiss", bar * 4 + 3.5, 56)
    for beat, name in ((116, "E2"), (119, "C3"), (120, "B2"), (124, "E2"), (127, "C3"), (132, "G2"), (135, "C3"), (136, "B2"), (140, "C3"), (142, "D3")):
        s.timpani(beat, name, 92)
    s.line("Flute", 29, "f r/2 G5./.25 B5./.25 E6./.25 B5./.25 G6./1 | r/4 | r/2 G5./.25 C6./.25 E6./.25 C6./.25 G6./1", vel=80)
    s.line("Piccolo", 33, "f r/2 G6./.25 E6./.25 C6./.25 E6./.25 B6./1", vel=80)
    s.gliss("Harp", 113, .5, "G A B C D E F#", 60, 84, 74)
    s.gliss("Harp", 121, .5, "G A B C D E F#", 60, 84, 74)
    s.gliss("Harp", 129, .5, "D E F# G A B C", 60, 84, 74)
    s.rip("horns", 128, "A4", 94)
    s.fill(142, "s . s h h l l f", vel=.95)
    s.hit("ratchet", 143, 104)
    s.hit("wood", 143, 96, rate=1.12)
    s.hit("wood", 143.5, 88, rate=.86)


def heat(s):
    s.part = "heat"
    s.lead((36, 40), [("Trumpets", 0, 2, "."), ("Violins I", 0, 0), ("Xylophone", 0, -2)], vel=96, shape=(-4, 8))
    s.lead((40, 42), [("Trumpets", 0, 3), ("Violins I", 0, 2), ("Xylophone", 0, 0)], vel=104)
    s.hit("crash", 144, 90)
    s.hit("tamtam", 144, 70)
    for k, bar in enumerate(range(36, 40)):
        warm = .86 + .05 * k
        hammer(s, bar * 4 + 1, warm)
        hammer(s, bar * 4 + 3, warm)
        s.hit("boiler", bar * 4, 84 + 6 * k)
        s.hit("hiss", bar * 4 + 2.5, 52 + 6 * k)
        s.timpani(bar * 4, ("E2", "F#2", "G2", "A2")[k], 90 + 5 * k)
    engine_kit(s, (36, 40), .96)
    s.drive("Celli", 36, s.ch(36, 42), 40, [0] * 16, 84, shape=(-6, 16))
    s.drive("Violas", 36, s.ch(36, 42), 52, [0, 1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 2], 82, shape=(-6, 16))
    cog(s, "Violins II", 36, 42, 55, 67, [0, 1, 2, 1, 2, 0], 76, ".", shape=(-6, 18))
    cog(s, "Piano", 36, 41, 84, 98, [0, 1, 0, 2, 0, 1], 60, shape=(0, 14))
    s.bass([("Basses", 28, 0), ("Tuba", 34, 0), ("Contrabassoon", 28, -4)], 36, s.ch(36, 41), [(0, .6), (1.5, .4), (2, .6), (3, .5), (3.5, .4)], 92)
    s.pad(["Trombones", "Trombones", "Horns", "Horns"], 36, s.ch(36, 40), 46, 66, curve=[(0, 60), (16, 100)])
    s.choir(36, s.ch(36, 40), low=46, high=70, vowel="o", curve=[(0, 54), (16, 102)])
    s.hit("trainwhistle", 151, 62)
    s.hit("trainwhistle", 159, 78, rate=1.12)
    for i, beat in enumerate((160, 161, 162, 163)):
        low = (40, 43, 47, 51)[i]
        s.stab(["Tuba", "Trombones", "Trombones", "Horns", "Horns"], beat, "B7", low - 5, 67, .45, 104, ".^")
        s.shout_choir(beat, "B7", 104, low=50, high=74)
        s.hit("crash" if i < 3 else "choke", beat, 104)
        s.hit("anvil", beat, 104)
        s.hit("taiko", beat, 108, crew=3)
        s.timpani(beat, "B2", 104)
    s.beatbox("anvil", (41, 42), "6.6.7.7.8.8.....")
    s.beatbox("boiler", (41, 42), "8...8...8.......")
    s.kit((41, 42), kick="8.8.8.8.8.8.....", snare="5566667777889...")
    s.thunder(164, 3, "B2", 80, 112)
    for player, p in zip(("Trombones", "Trombones", "Horns", "Horns"), (47, 54, 57, 63)):
        s.note(player, 164, 2.8, p, 74, to=110)
    for player, p in zip(CHAIRS[::-1], (47, 54, 63, 69)):
        s.note(player, 164, 2.8, p, 74, "", to=110)
    s.hit("ratchet", 166, 96)
    big(s, 167, "B2", 1.06)
    hammer(s, 167, 1.15)
    s.hit("choke", 167, 106)
    s.stab(["Tuba", "Trombones", "Trombones", "Horns", "Horns"], 167, "B", 35, 66, .4, 112, ".^")
    s.stab(["Celli", "Violas", "Violins II"], 167, "B", 47, 67, .4, 110, ".^")
    s.shout_choir(167, "B", 110, .4, low=50, high=76)


def stop(s):
    s.part = "stop"
    s.lead((43, 45), [("Celesta", 0, 2), ("Celesta", 1, -8), ("Hand chimes", 0, -14)], vel=74)
    s.hit("springhit", 168.5, 68)
    s.hit("wood", 170, 72, rate=1.12)
    for i in range(8):
        s.hit("wood", 172 + i, 46 if i % 2 else 54, rate=.86 if i % 2 else 1.12)
    s.note("Celli", 172, 4, 43, 38)
    s.note("Celli", 176, 2, 48, 38)
    s.note("Celli", 178, 2, 43, 38)
    s.note("Basses", 172, .5, 43, 54, "*")
    s.note("Basses", 176, .5, 36, 52, "*")
    s.hit("squeaker", 179, 62)
    s.hit("tri", 179.5, 44)


def restart(s):
    s.part = "restart"
    s.lead((45, 46), [("Clarinet", 0, 0), ("Xylophone", 0, -4), ("Celesta", 1, -6)], vel=80)
    s.lead((46, 48), [("Xylophone", 0, 0), ("Violins I", 0, 0), ("Clarinet", 0, 0), ("Trumpets", 0, -4)], vel=88, shape=(-4, 12))
    ticking(s, (45, 48), .9)
    cog(s, "Violas", 45, 48, 51, 65, [0, None, 1, None, 2, None, 1, None], 58, "*", shape=(0, 34))
    cog(s, "Violins II", 45, 48, 55, 67, [None, 2, None, 1, None, 0], 54, "*", shape=(0, 34))
    cog(s, "Marimba", 46, 48, 48, 65, [0, 1, None, 2, 0, None, 1, 2, None, 0, 1, None], 70, shape=(0, 26))
    s.drive("Celli", 46, s.ch(46, 48), 40, [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 1], 66, shape=(0, 34))
    s.bass([("Basses", 28, 0)], 45, s.ch(45, 47), [(0, .5), (1.5, .4), (2, .5), (3.5, .4)], 74, "*", walk=(1, 3))
    s.hit("ratchetcrank", 180, 66)
    s.hit("ratchetcrank", 182, 72, rate=1.06)
    s.hit("ratchetcrank", 184, 78, rate=1.12)
    s.hit("anvildeep", 184, 84)
    s.hit("boom", 184, 86)
    s.hit("tomsticklo", 184, 84)
    s.hit("ratchet", 186, 74)
    s.hit("squeaker", 183.5, 46, rate=1.1)
    s.kit((46, 47), kick="6...6...6...6...", side="....5.......5.5.")
    s.pad(["Trombones", "Trombones", "Horns", "Horns"], 47, s.ch(47, 48), 45, 65, curve=[(0, 50), (4, 106)])
    s.choir(47, s.ch(47, 48), low=48, high=70, curve=[(0, 48), (4, 108)])
    s.bass([("Basses", 28, 0), ("Tuba", 34, -2)], 47, s.ch(47, 48), [(0, 3.8)], 88, "")
    s.thunder(188, 4, "F2", 56, 112)
    s.roll(188, 4, (30, 104))
    s.beatbox("anvil", (47, 48), "5...6...7...8.8.")
    s.hit("ratchet", 191, 100)
    s.hit("swell", 192, 104, 4, at_peak=True)
    s.runup([("Violins I", 0), ("Violins II", 0), ("Flute", 1)], 192, "F G A Bb C D Eb", 62, 87, vel=58, to=106)
    s.rip("horns", 192, "F4", 100)
    s.rip("trombones", 192, "Bb3", 96)


def engine(s):
    s.part = "engine"
    s.lead((48, 52), [("Trumpets", 0, 3), ("Horns", -1, 0), ("Violins I", 1, -1), ("Glockenspiel", 1, -14)], vel=103, hold=.96)
    s.lead((52, 54), [("Xylophone", 0, 1), ("Piano", 0, 2), ("Violins I", 0, 1), ("Trumpets", 0, -2, ".")], vel=100)
    s.lead((54, 56), [("Trumpets", 0, 3), ("Violins I", 0, 1), ("Xylophone", 0, 0)], vel=103)
    big(s, 192, "Bb2", 1.05)
    big(s, 208, "Eb3", .96)
    s.choir(48, s.ch(48, 52), 102, low=48, high=74, swell=4)
    s.choir(52, s.ch(52, 54), 92, low=48, high=66, swell=10)
    s.stab(["Organ"] * 4, 192, "Bb", 46, 66, 3.8, 84, "")
    s.pad(["Organ"] * 4, 49, s.ch(49, 52), 46, 66, 82)
    racing(s, 48, 54, 88, 55)
    cog(s, "Marimba", 48, 54, 48, 65, [0, 1, None, 2, 0, None, 1, 2, None, 0, 1, None], 88)
    cog(s, "Piano", 48, 52, 84, 98, [0, 1, None, 2, None, 1, None, 0], 68)
    s.pad(["Trombones", "Trombones"], 48, s.ch(48, 54), 46, 60, 90)
    s.bass([("Basses", 28, 0), ("Tuba", 34, 0), ("Bass guitar", 28, -4)], 48, s.ch(48, 54), [(0, .7), (.75, .5), (1.5, .5), (2, .7), (2.75, .5), (3.5, .5)], 98)
    engine_kit(s, (48, 54), 1.04)
    s.beatbox("tamb", (48, 54), "4.5.4.5.4.5.4.55")
    for bar in range(48, 54):
        hammer(s, bar * 4 + 1, .98)
        hammer(s, bar * 4 + 3, 1.0)
        s.hit("hiss", bar * 4 + 3.5, 60)
    for beat, name in ((196, "G2"), (199, "Eb3"), (200, "D3"), (204, "G2"), (207, "Eb3"), (212, "F2")):
        s.timpani(beat, name, 100)
        s.hit("taiko", beat, 94, crew=2)
    s.line("Piccolo", 49, "f r/2 Bb6./.25 G6./.25 Eb6./.25 G6./.25 G6./1 | r/4 | r/2 G6./.25 Eb6./.25 Bb5./.25 Eb6./.25 G6./1", vel=88)
    s.rip("horns", 200, "F5", 96)
    s.gliss("Harp", 193, .5, "Bb C D Eb F G A", 60, 86, 80)
    s.gliss("Harp", 201, .5, "Bb C D Eb F G A", 60, 86, 80)
    for i, n in enumerate(("G2", "D3", "G2", "D3")):
        beat = 216 + i
        s.timpani(beat, n, 106 + 2 * i)
        s.hit("boiler", beat, 104)
        s.hit("taiko", beat, 102, crew=3)
        s.hit("tomsticklo", beat, 100)
        s.stab(["Tuba", "Trombones", "Trombones", "Horns"], beat, "Gm", 43, 62, .4, 100, ".^")
    s.beatbox("tomstickhi", (54, 55), "..5...5...5..567")
    s.drive("Celli", 54, s.ch(54, 55), 43, [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 1], 92)
    for i, beat in enumerate((220, 221, 222)):
        s.stab(["Tuba", "Trombones", "Trombones", "Horns", "Horns"], beat, "F7", (41, 41, 41)[i], 65, .45, 108, ".^")
        s.stab(["Celli", "Violas", "Violins II"], beat, "F7", 48, 68, .4, 104, ".^")
        s.shout_choir(beat, "F7", 108, low=50, high=75)
        s.hit("crash", beat, 106)
        s.hit("anvil", beat, 104)
        s.hit("taiko", beat, 110, crew=3)
        s.timpani(beat, "F2", 108)
    s.bass([("Basses", 28, 0)], 54, s.ch(54, 56), [(0, .5), (1, .5), (2, .5), (3, .5)], 100)
    s.stab(["Trombones", "Trombones", "Horns", "Horns"], 223, "F7", 48, 68, .95, 104)
    s.roll(222.5, 1.5, (60, 106))
    s.thunder(223, 1, "F2", 90, 112)
    s.hit("swell", 224, 104, 3, at_peak=True)
    s.runup([("Violins II", 0), ("Flute", 1)], 224, "F G A Bb C D Eb", 65, 82, step=1 / 12, vel=70, to=108)


def bells(s):
    s.part = "bells"
    s.lead((56, 62), [("Trumpets", 0, 4), ("Horns", -1, 0), ("Violins I", 1, 0), ("Glockenspiel", 1, -12)], vel=105, hold=.97)
    big(s, 224, "Bb2", 1.08)
    big(s, 232, "Eb3", 1.0)
    for i, beat in enumerate(BELLS):
        s.note("Tubular bells", beat, 2, 70, 104)
        s.note("Tubular bells", beat, 2, 58, 96)
        s.hit("anvildeep", beat, 88)
        s.hit("boom", beat, 88)
        s.hit("gong", beat, 50)
    s.choir(56, s.ch(56, 62), 106, low=50, high=77, swell=6)
    s.pad(["Organ"] * 4, 56, s.ch(56, 62), 46, 66, 86)
    racing(s, 56, 62, 90, 55)
    cog(s, "Marimba", 56, 62, 48, 65, [0, 1, None, 2, 0, None, 1, 2, None, 0, 1, None], 88)
    cog(s, "Piano", 56, 62, 86, 100, [0, 1, None, 2, None, 1, None, 0], 70)
    s.pad(["Trombones", "Trombones"], 56, s.ch(56, 62), 46, 60, 96)
    s.bass([("Basses", 28, 0), ("Tuba", 34, 0), ("Bass guitar", 28, -4)], 56, s.ch(56, 61), [(0, .7), (.75, .5), (1.5, .5), (2, .7), (2.75, .5), (3.5, .5)], 100)
    s.bass([("Basses", 28, 0), ("Tuba", 34, 0)], 61, s.ch(61, 62), [(0, 3.9)], 100, "")
    engine_kit(s, (56, 61), 1.06)
    s.beatbox("tamb", (56, 61), "4.5.4.5.4.5.4.55")
    for bar in range(56, 62):
        hammer(s, bar * 4 + 1, 1.0, deep=False)
        hammer(s, bar * 4 + 3, 1.02, deep=False)
    for beat, name in ((228, "G2"), (231, "Eb3"), (236, "Eb3"), (238, "Bb2"), (240, "F2"), (242, "Bb2")):
        s.timpani(beat, name, 102)
        s.hit("taiko", beat, 96, crew=2)
    s.hit("crash", 240, 104)
    s.thunder(244, 4, "F2", 70, 114)
    s.roll(244, 4, (40, 108))
    s.beatbox("anvil", (61, 62), "6...6...7...8.8.")
    s.hit("swell", 248, 108, 4, at_peak=True)
    s.gliss("Harp", 225, .5, "Bb C D Eb F G A", 60, 86, 82)
    s.rip("horns", 232, "Bb4", 98)
    s.runup([("Violins II", 0), ("Flute", 1), ("Piccolo", 1)], 248, "F G A Bb C D Eb", 65, 82, vel=66, to=108)


def end(s):
    s.part = "end"
    s.lead((62, 63), [("Trumpets", 0, 4), ("Violins I", 1, 0), ("Glockenspiel", 1, -8)], vel=106)
    s.lead((63, 64), [("Trumpets", 0, 4), ("Violins I", 1, 0), ("Xylophone", 0, 2), ("Piano", 0, 2)], vel=108)
    big(s, 248, "Bb2", 1.1)
    s.stab(["Tuba", "Trombones", "Trombones", "Horns", "Horns"], 248, "Bb", 34, 65, 1.4, 110, "^")
    s.stab(["Celli", "Violas", "Violins II"], 248, "Bb", 46, 68, 1.4, 106, "^")
    s.stab(list(CHAIRS)[::-1], 248, "Bb", 50, 78, 1.4, 110, "^")
    s.note("Basses", 248, 1.4, 34, 106)
    s.note("Tubular bells", 248, 1.4, 70, 96)
    hammer(s, 248, 1.05)
    s.hit("choke", 249.5, 88)
    s.note("Ocarina", 250, .4, 86, 94, ".")
    s.note("Ocarina", 250.5, .5, 82, 90, ".")
    s.hit("wood", 251, 70, rate=1.12)
    s.hit("wood", 251.5, 58, rate=.86)
    big(s, 252, "Bb2", 1.12)
    hammer(s, 252, 1.18)
    s.hit("tamtam", 252, 84)
    s.stab(["Tuba", "Trombones", "Trombones", "Horns", "Horns"], 252, "Bb", 34, 65, .6, 112, "^")
    s.stab(["Celli", "Violas", "Violins II"], 252, "Bb", 46, 68, .6, 110, "^")
    s.stab(list(CHAIRS)[::-1], 252, "Bb", 50, 78, .6, 112, "^")
    s.note("Basses", 252, .8, 34, 110, "^")
    s.note("Piano", 252, 2, 34, 110)
    s.note("Piano", 252, 2, 22, 110)
