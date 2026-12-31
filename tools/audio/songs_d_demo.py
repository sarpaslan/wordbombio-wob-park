import songs_d_score as sd

SEED = 7
LEVELS = {}


def melody():
    t = sd.Lead()
    t.theme(0, "abac")
    t.theme(4, "a", minor=True)
    t.row(20.5, 1, [84, 81, 77, 81], "drum", .5)
    t.theme(6, "a", minor=True)
    t.add(28, 2, 80, "ride")
    t.add(30, 1.5, 76, "tile")
    t.theme(8, "abacab")
    t.add(56, 2, 81, "glide")
    t.add(58, 2, 78, "glide")
    t.theme(15, "d")
    t.row(64, 1, [69, 72, 76, 81], "burst", .5)
    t.row(72, .5, [76, 78, 80, 81, 83, 85, 86, 88], "step")
    t.theme(20, "abab")
    t.theme(24, "ab", 71)
    t.add(104, 1.5, 83)
    t.add(106, 1.5, 82)
    t.add(108, 3, 83)
    return t


def score():
    hits = [(b, "crash") for b in (32, 48, 80, 96, 108)] + [(b, "slam") for b in (64, 66, 68, 70)] + [(b, "timp") for b in (60, 61, 62, 63, 76, 77, 78, 79)]
    return sd.sheet("demo", "Kit demo", [(0, 96), (16, 120), (32, 138)], 28, 3.4, melody(), hits, [(0, "stars"), (16, "sneak"), (32, "tutti"), (64, "drums"), (80, "circus"), (96, "end")])


def play(s):
    s.harmony(0, "A | F#m7 | Dmaj7 | E")
    s.harmony(4, "Am | Fmaj7 | Dm7 | E7")
    s.harmony(8, "A | F#m7 | D | E | A/C# | F#m7 | Bm7 | E7")
    s.harmony(16, "Am | Am | F | E7")
    s.harmony(20, "A | A | E7 | A")
    s.harmony(24, "B | G#m7 | E F# | B")
    stars(s)
    sneak(s)
    tutti(s)
    drums(s)
    circus(s)
    end(s)


def stars(s):
    s.part = "stars"
    s.lead((0, 2), [("Celesta", 0, 0), ("Harp", 0, -8)], vel=74)
    s.lead((2, 4), [("Celesta", 0, 0), ("Flute", 0, -10)], vel=78)
    s.pad(["Celli", "Violas", "Violins II", "Violins I"], 0, s.ch(0, 4), 45, 74, curve=[(0, 36), (8, 48), (16, 74)])
    s.choir(2, s.ch(2, 4), 46, "u", swell=22)
    s.line("Horns", 2, "p r/2 A3/1 C#4/1 | < E4/2 G#4/2 f")
    s.bass([("Basses", 28, 0)], 0, s.ch(0, 4), [(0, 4)], 50, "")
    s.arpeggio("Harp", 0, s.ch(0, 4), 50, 78, .5, [0, 1, 2, 3, 4, 3, 2, 1], 46)
    s.thunder(12, 4, "E3", 40, 84)
    s.hit("swell", 16, 70, 4, at_peak=True)


def sneak(s):
    s.part = "sneak"
    s.lead((4, 8), [("Clarinet", 0, 0), ("Xylophone", 0, -8)], vel=84)
    s.bass([("Upright bass", 28, 2), ("Bass clarinet", 40, -6)], 4, s.ch(4, 8), [(0, .5), (1.5, .5), (2, .5), (3.5, .5)], 82, walk=(1, 3))
    s.comp(["Celli", "Violas", "Violins II"], 4, s.ch(4, 8), 50, 70, [1, (3, 4)], 72, "*", .5)
    s.comp(["Banjo", "Banjo", "Banjo"], 4, s.ch(4, 8), 55, 74, [.5, 1.5, 2.5, (3.5, 5)], 62, ".", .4)
    s.line("Accordion", 6, "mp A4/1 F4/.5 A4/.5 D5/1.5 r/.5 | > G#4/1 B4/1 D5/1 r/1", vel=60)
    s.beatbox("logdrum", (4, 8), "6...4...5..4....")
    s.beatbox("logdrumhi", (4, 8), "..4...3...4..53.")
    s.beatbox("fingersnap", (4, 8), "....6.......6...")
    s.beatbox("shakdn", (4, 8), "4.2.")
    s.slide("slideup", 31, 1, 78)


def tutti(s):
    s.part = "tutti"
    s.lead((8, 16), [("Trumpets", 0, 0), ("Violins I", 1, -4), ("Horns", -1, -4)], vel=98)
    s.pad(["Celli", "Violas", "Violins II"], 8, s.ch(8, 16), 48, 71, 82)
    s.drive("Violas", 8, s.ch(8, 16), 57, [0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 3], 74)
    s.choir(8, s.ch(8, 16), 84, swell=12)
    s.comp(["Trombones", "Trombones", "Horns"], 8, s.ch(8, 16), 45, 64, [(0, 6), 1.5, 3], 86, ".", .5)
    s.bass([("Basses", 28, 0), ("Tuba", 34, -2), ("Bass guitar", 28, -4)], 8, s.ch(8, 16), [(0, 1), (1.5, .5), (2, 1), (3, .5), (3.5, .5)], 88, walk=(3,))
    s.kit((8, 15), kick="8.....6.8.6.....", snare="....8..2.2..8..3", hat="6353635363536353", vel=.95)
    s.kit((8, 9), crash="8...............")
    s.kit((12, 13), crash="8...............")
    s.fill(60, "s . s s h h l l f f k ksc")
    for beat, name in ((32, "A2"), (36, "F#2"), (40, "D3"), (44, "E3"), (48, "C#3"), (52, "F#2"), (56, "B2"), (60, "E3")):
        s.timpani(beat, name, 96)
        s.timpani(beat + 3, name, 80)
    s.hit("crash", 32, 104)
    s.hit("crash", 48, 100)
    s.rip("horns", 48, "A4", 96)
    s.runup([("Violins I", 0), ("Flute", 0)], 48, "A B C# D E F# G#", 69, 88)


def drums(s):
    s.part = "drums"
    s.lead((16, 18), [("Marimba", 0, 0), ("Xylophone", 0, 0)], vel=96)
    s.lead((18, 20), [("Xylophone", 0, 0), ("Piccolo", 0, -6), ("Violins I", 0, -4, "*")], vel=96)
    for i, beat in enumerate((64, 66, 68, 70)):
        s.hit("taiko", beat, 112, crew=4)
        s.hit("boom", beat, 100)
        s.shout("hey", beat + 1, 92)
        s.shout_choir(beat, "Am", 104)
        s.stab(["Tuba", "Trombones", "Trombones"], beat, "Am", 33, 57, .5, 100)
    s.beatbox("taikostick", (16, 20), "7.33 7.33 7.33 7373", crew=3)
    s.beatbox("quinto", (16, 20), "..6..6.7..6..67.")
    s.beatbox("tumba", (16, 20), "6.....6.6..6....")
    s.beatbox("clapcrowd", (18, 20), "....8.......8...")
    s.beatbox("stomp", (18, 20), "8.......8.......")
    for beat in (76, 77, 78, 79):
        s.timpani(beat, "E3", 80 + 6 * (beat - 76))
    s.roll(78, 2, (40, 96))
    s.cluster(["Violins I", "Violins II", "Violas"], 76, 4, 64, 71, 50, 100)
    s.hit("swell", 80, 88, 4, at_peak=True)


def circus(s):
    s.part = "circus"
    s.lead((20, 22), [("Tin whistle", 0, 0), ("Accordion", 0, -6)], vel=88)
    s.lead((22, 24), [("Kazoo", -1, 0), ("Xylophone", 0, -4), ("Mandolin", 0, -4, "~")], vel=90)
    s.bass([("Tuba", 34, 0), ("Bassoon", 46, -6)], 20, s.ch(20, 24), [(0, .6), (2, .6)], 88, walk=(1,))
    s.comp(["Banjo", "Banjo", "Banjo"], 20, s.ch(20, 24), 55, 74, [1, 3], 84, ".", .5)
    s.comp(["Accordion", "Accordion", "Accordion"], 20, s.ch(20, 24), 60, 76, [1, 1.5, 3, 3.5], 60, ".", .4)
    s.kit((20, 24), kick="8.......8.......", side="....7.......7...", hat="..5...5...5...5.")
    s.beatbox("clap", (20, 24), "....7.......7...", crew=3)
    s.line("Solo violin", 22, "mp r/2 E5./.5 G#5./.5 B5/1 | < A5/1 C#6/1 E6>/1.5 r/.5 ff")
    s.slide("slidedown", 86, 1.5, 84)
    s.hit("clownhorn", 88, 84)
    s.fall(94, "E4", 96)
    s.hit("boing", 95, 80)
    s.runup([("Violins I", 0), ("Clarinet", 0)], 96, "B C# D# E F# G# A#", 71, 90)


def end(s):
    s.part = "end"
    s.lead((24, 28), [("Trumpets", 0, 2), ("Violins I", 1, -2), ("Glockenspiel", 1, -12)], vel=100)
    s.choir(24, s.ch(24, 28), 98, swell=8)
    s.pad(["Celli", "Violas", "Violins II"], 24, s.ch(24, 28), 48, 74, 90)
    s.pad(["Trombones", "Trombones", "Horns", "Horns"], 24, s.ch(24, 28), 46, 68, 88)
    s.bass([("Basses", 28, 0), ("Tuba", 34, 0)], 24, s.ch(24, 27), [(0, 2), (2, 2)], 92, "")
    s.bass([("Basses", 28, 0), ("Tuba", 34, 0)], 27, s.ch(27, 28), [(0, 3)], 98, "")
    s.kit((24, 27), kick="8...8...8...8...", snare="....8.......8...", ride="7.5.7.5.7.5.7.5.")
    for beat, name in ((96, "B2"), (100, "G#2"), (104, "E3"), (106, "F#2"), (108, "B2")):
        s.timpani(beat, name, 100)
    s.hit("crash", 96, 110)
    s.hit("crash", 108, 116)
    s.hit("tamtam", 108, 84)
    s.hit("boom", 108, 110)
    s.thunder(108, 3, "B2", 92, 60)
    s.note("Tubular bells", 96, 2, 71, 92)
    s.note("Tubular bells", 108, 4, 71, 96)

