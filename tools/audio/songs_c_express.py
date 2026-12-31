from songs_c_band import Song

HOOK = (0, .75, 1.5, 2.25, 3, 3.5)
BEAT = [(0, .75), (.75, .75), (1.5, .75), (2.25, .75), (3, .5), (3.5, .5)]
BOUNCE = [(0, .6), (1.5, .5), (2, .6), (3.5, .5)]
GALLOP = [3, None, 0, 2, 3, None, 0, 2, 3, None, 0, 2, 3, None, 4, 2]
FULL = [3, 0, 0, 2, 0, 0, 3, 0, 0, 2, 0, 0, 3, 0, 2, 0]
SCALE_A = "A B C# D E F# G#"
SCALE_B = "B C# D# E F# G# A#"
LEVELS = {"Violins I": 1.5, "Violins II": -1, "Violas": -2.5, "Celli": -2, "Basses": -1, "Flute": -2, "Piccolo": -8, "Oboe": -2, "Clarinet": -2, "Bassoon": -2, "Horns": .5, "Trumpets": 1, "Trombones": -3.5,
          "Tuba": -4, "Harp": 0, "Piano": 0, "Celesta": -2, "Hand chimes": 0, "Tubular bells": 0, "Marimba": 3, "Glockenspiel": -7, "Xylophone": 3, "Timpani": 3, "Snare": 1, "Cymbals": -3, "Big drums": 4,
          "Bass drum": 7, "Small percussion": 0, "Metal": -6, "Steam": 1, "Organ": -2, "Quiet organ": -3}


def train(s, a, b, vel, snare=True, tamb=True):
    s.beatbox("sleigh", (a, b), "5.3.4.3.", vel)
    s.beatbox("wood", (a, b), "4..3....4..3....", vel * .9)
    if snare:
        s.beatbox("snare", (a, b), "2116211621162162", vel)
    if tamb:
        s.beatbox("tamb", (a, b), "....5.......5...", vel)


def oompah(s, bar, plan, vel, up=("Violas", "Violas", "Violins II"), low=55, high=71, art="*"):
    s.bass([("Basses", 28, 0)], bar, plan, [(0, .6), (2, .6)], vel + 10, "*", walk=(1,))
    s.bass([("Tuba", 34, -14)], bar, plan, [(0, .5), (2, .5)], vel + 6, ".", walk=(1,))
    s.comp(list(up), bar, plan, low, high, [1, 3, (3.5, -9)], vel, art=art, dur=.4)


def skins(s, bars, vel, fill=True):
    for b in range(*bars):
        t = b * 4
        last = fill and (b + 1 - bars[0]) % 4 == 0
        s.hit("boom", t, vel + 6)
        s.hit("boom", t + 2, vel - 8)
        for at, v in ((0, 4), (1.5, -10), (2, 0), (3, -8), (3.5, -4)) if not last else ((0, 4), (1.5, -8), (2, 0), (2.75, -10), (3, -5), (3.25, -8), (3.5, -2), (3.75, -4)):
            s.hit("taiko" if at in (0, 2) else "taikostick", t + at, vel + v)


def build():
    s = Song("express", 11, LEVELS, "Word Bomb theme as a joyful night train ride in A major: chuffing steam, sleigh bells and an oom-pah gallop under brass and violins, kettle drum cars, "
             "a tunnel of bells and harp, a climb and a lift to B major with xylophone and piano cars")

    s.trim = {"start": .5, "theme": .5, "tunnel": -3.5, "tutti": .5, "end": -2.5}
    s.leadtrim = {"start": 1, "theme": -3, "drums": -.5, "build": 1.3, "tutti": -1.2, "keys": -.5, "end": -2.5}
    s.part = "start"
    for beat, v in [(0, 74), (2, 66), (4, 76), (5, 60), (6, 72), (7, 62)] + [(8 + i / 2, 74 if i % 2 == 0 else 58) for i in range(8)] + [(12 + i / 4, (76, 50, 62, 54)[i % 4]) for i in range(15)]:
        s.hit("chuff", beat, v, length=.9 if beat < 8 else .45, rate=.82 + beat / 90)
    s.hit("hiss", 0, 60, length=5, fout=1.6)
    for beat, v in ((0, 70), (2, 58), (4, 70), (6, 60), (8, 72), (10, 62), (12, 74), (14, 66)):
        s.hit("boom", beat, v)
    s.hit("toot", 5.5, 62, length=1.6, rate=2 ** (-9 / 12))
    s.hit("tootshort", 9.5, 60, length=.5, rate=2 ** (-9 / 12))
    s.hit("whistle", 10.25, 66, length=1.6, rate=2 ** (-9 / 12))
    for player, note, v in (("Clarinet", "F#4", 58), ("Oboe", "A4", 54), ("Flute", "C#5", 54)):
        s.line(player, 1, f"r/1.5 {note}/1.6 r/.9 | r/1.5 {note}./.5 r/.25 {note}/1.6 r/.15", v)
    s.line("Celli", 0, "A2/4 | A2/2 E3/2", 62, role="bass", shape=(0, 10))
    s.line("Basses", 0, "A1*/2 E1*/2 | A1*/1 A1*/1 E2*/1 E1*/1 | A1*/1 E2*/1 A1*/1 E2*/1 | A1*/1 E2*/1 E1*/.5 F#1*/.5 G#1*/.5 E1*/.5", 82, role="bass", slur=False)
    s.drive("Celli", 2, "A | E7sus", 40, GALLOP, 58, shape=(0, 12))
    s.drive("Violas", 2, "A | E7sus", 52, GALLOP, 52, shape=(0, 14))
    s.beatbox("sleigh", (2, 4), "4.3.4.3.", .8, shape=(.7, 1.1))
    s.beatbox("snare", (3, 4), "2114211421143445", .8, shape=(.8, 1.2))
    s.pad(["Horns", "Violins II"], 2, "A | E7sus", 57, 69, 50, 14)
    s.runs("Violins II", 3, "E7", SCALE_A, 62, 76, 60, start=64, only=(3,))
    s.lead((0, 4), [("Trumpets", 0, 2), ("Horns", -1, 0), ("Violins I", 0, 0, "*"), ("Glockenspiel", 0, -16)], 86)
    s.hit("swell", 16, 72, length=3, at_peak=True)

    s.part = "theme"
    plan = "A | A/C# | D | D/F# | F#m | F#m/E | E | E7"
    s.lead((4, 12), [("Violins I", 0, 5), ("Violins II", 0, 0), ("Trumpets", 0, 0), ("Horns", -1, -4), ("Marimba", 0, -8), ("Xylophone", 0, -40), ("Violins II", 0, 0, "*")], 92, shape=(0, 4))
    oompah(s, 4, plan, 62)
    s.drive("Celli", 4, plan, 40, GALLOP, 50)
    s.line("Clarinet", 4, "E4/2 C#4/2 | E4/2 A4/2 | D4/2 F#4/2 | F#4/2 A4/2 | A4/2 C#5/1 A4/1 | B4/1 A4/1 F#4/2 | G#4/2 B4/2 | E4/1 F#4/1 G#4/1 B4/1", 72)
    s.line("Bassoon", 4, "C#4/2 A3/2 | C#4/2 E4/2 | A3/2 F#3/2 | D4/2 F#4/2 | F#4/2 A4/2 | F#4/1 E4/1 C#4/2 | E4/2 G#4/2 | B3/1 D4/1 E4/2", 66, role="harmony")
    s.line("Flute", 4, "r/4 | r/3 E6./.25 C#6./.25 A5./.5 | r/4 | r/3 F#6./.25 D6./.25 A5./.5 | r/4 | r/3 C#6./.25 A5./.25 F#5./.5 | r/4 | r/3 B5./.25 G#5./.25 E5./.5", 66, role="fill", slur=False)
    train(s, 4, 12, .82)
    s.beatbox("bdrum", (4, 12), "5.......4.......", .9)
    for bar, n in ((4, "A2"), (6, "D3"), (8, "F#2"), (10, "E3")):
        s.timpani(bar * 4, n, 64)
    for b, v in ((44, 62), (45.5, 58), (47, 66), (47.5, 72)):
        s.timpani(b, "E3", v)
    s.hit("crash", 16, 74)
    s.hit("crash", 32, 60)
    s.hit("swell", 48, 74, length=3, at_peak=True)

    s.part = "drums"
    plan = "A | A | D | Bm7 | F#m | D | E | E7"
    theme = [("Trumpets", 0, 6), ("Horns", -1, 4), ("Violins I", 0, 5), ("Flute", 1, -14), ("Xylophone", 0, -26)]
    for b in (12, 14, 16, 18):
        s.lead((b, b + 1), theme, 96)
    s.lead((13, 18), [("Xylophone", 0, 4), ("Violins I", 0, 6, "*"), ("Flute", 0, 2, "."), ("Clarinet", 0, 0, ".")], 98, kinds=("drum",))
    s.lead((19, 20), [("Trumpets", 0, 6), ("Horns", -1, 6), ("Violins I", 0, 6), ("Xylophone", 0, -6)], 98)
    for i, name in enumerate(plan.split(" | ")[:7]):
        b = 12 + i
        if i % 2 == 0:
            s.drive("Celli", b, name, 40, FULL, 64)
            s.drive("Violas", b, name, 52, FULL, 58)
            s.bass([("Basses", 28, 0), ("Tuba", 34, -6)], b, name, BEAT, 82, walk=(4,))
            s.comp(["Trombones"] * 3, b, name, 50, 65, [0, 1.5, 3], 70, dur=.6)
            s.runs("Violins II", b, name, SCALE_A, 64, 81, 60, start=69)
            s.runs("Clarinet", b, name, SCALE_A, 64, 81, 56, start=73)
            skins(s, (b, b + 1), 74, False)
            s.hit("crash", b * 4, 74 if i else 82)
            train(s, b, b + 1, .85)
        else:
            low = {"A": ("A2", "E3"), "Bm7": ("B2", "F#2"), "D": ("D3", "A2")}[name]
            for k in range(4):
                s.timpani(b * 4 + k, low[k % 2], 88 if k % 2 == 0 else 80, ring=1)
                s.hit("taiko", b * 4 + k, 74 - 6 * (k % 2))
            s.bass([("Basses", 28, 0)], b, name, [(0, .6), (1, .6), (2, .6), (3, .6)], 78, "*", walk=(1, 3))
            s.comp(["Violas", "Violas", "Violins II"], b, name, 52, 69, [.5, 1.5, 2.5, 3.5], 60, art="*", dur=.4)
            s.beatbox("tamb", (b, b + 1), "..5...5...5...5.", .8)
            s.beatbox("sleigh", (b, b + 1), "4.3.4.3.", .8)
            s.pad(["Horns", "Bassoon", "Clarinet"], b, name, 54, 67, 54, 6)
    s.line("Horns", 13, "r/4 | A3/2 F#3/1 A3/1 | r/4 | A3/2 C#4/1 A3/1 | r/4 | B3/2 G#3/1 B3/1", 72)
    for beat, name in ((76, "E7"), (77, "E7"), (78, "E7")):
        s.stab(["Trombones", "Trombones", "Trombones", "Violas", "Violins II"], beat, name, 50, 71, .5, 86, ".>")
        s.bass([("Basses", 28, 0), ("Tuba", 34, -2), ("Celli", 40, 0)], int(beat // 4), "E7", [(beat % 4, .5)], 90, ".")
        s.timpani(beat, "E3", 88, ring=.8)
        s.hit("taiko", beat, 84)
        s.hit("boom", beat, 80)
        s.hit("crash", beat, 72 + 5 * (beat - 76), length=.9 if beat < 78 else None)
    s.gliss("Harp", 78.6, 1.4, "E F# G# B D", 57, 88, 60, down=True, shape=(6, -14))

    s.part = "tunnel"
    plan = "A | F#m7 | D | A/C# | E | C#m7 | Bm7 | E7sus E7"
    s.lead((20, 28), [("Tubular bells", 0, -4), ("Hand chimes", 0, 2), ("Celesta", 1, -4), ("Harp", 0, 0)], 84, kinds=("tile",))
    s.lead((20, 28), [("Flute", 0, 6), ("Clarinet", 0, 0), ("Violins I", 0, -4), ("Harp", 0, -2), ("Celesta", 0, -14)], 82, kinds=("glide",))
    s.arpeggio("Harp", 20, plan, 52, 71, .5, [0, 1, 2, 3, 4, 3, 2, 1], 58)
    s.pad(["Celli", "Violas", "Violins II"], 20, plan, 45, 64, 50, 6)
    s.pad(["Violins I", "Violins I"], 20, "A | F#m7 | F#m | A/C# | E | C#m7 | F#m7 | E", 64, 78, 34, 6, art="~")
    s.bass([("Basses", 28, 0)], 20, plan, [(0, 1.5), (2.5, .5), (3, 1)], 72, "*")
    s.line("Celli", 20, "A2*/1 E3*/1 A3*/1 E3*/1 | F#2*/1 C#3*/1 E3*/1 C#3*/1 | D3*/1 A3*/1 F#3*/1 A3*/1 | C#3*/1 E3*/1 A3*/1 E3*/1 | E3*/1 B3*/1 G#3*/1 B3*/1 | C#3*/1 G#3*/1 E3*/1 G#3*/1 | B2*/1 F#3*/1 A3*/1 F#3*/1 | E3*/1 B3*/1 E3*/1 G#3*/1", 60, slur=False, role="bass")
    for n in [n for n in s.score if 80 <= n["beat"] < 112 and n["kind"] == "tile"]:
        s.note("Celesta", n["beat"] + 1, .75, n["midi"], 50, role="fill")
        s.note("Violins II", n["beat"] + 1, .5, n["midi"], 48, "*", role="fill")
    s.line("Oboe", 23, "r/2 A4/.5 B4/.5 C#5/.5 E5/.5 | B4/3 r/1 | r/4 | r/4 | r/2 B4/.5 C#5/.5 D5/.5 E5/.5", 58, role="fill")
    s.line("Horns", 22, "F#3/4 | E3/4 | G#3/4 | G#3/4 | A3/4 | A3/2 G#3/2", 50, role="harmony")
    s.beatbox("wood", (20, 28), "3..2....3..2....", .72)
    s.beatbox("sleigh", (20, 28), "3...2...3...2...", .66)
    s.beatbox("tri", (20, 28), "4............... ................", .7)
    s.beatbox("shakdn", (20, 28), "2.1.2.1.2.1.2.1.", .6)
    s.beatbox("chuff", (20, 28), "2...1...2...1...", .7, db=-4)
    for b in (80, 88, 96, 104):
        s.hit("boom", b, 48)
    s.beatbox("snare", (27, 28), "1112112211231234", .7, shape=(.8, 1.2))
    s.thunder(108, 4, "E3", 52)
    s.hit("swell", 112, 66, length=3, at_peak=True)

    s.part = "build"
    plan = "A | Bm | C#m | D"
    s.lead((28, 32), [("Trumpets", -1, 2), ("Horns", -1, 6), ("Violins I", 0, 6), ("Clarinet", 0, 2), ("Marimba", 0, -20)], 86, shape=(0, 14))
    s.lead((33, 35), [("Trumpets", 0, 2), ("Horns", -1, 4), ("Violins I", 0, 6), ("Flute", 0, 2), ("Xylophone", 0, -24)], 94, shape=(0, 10))
    s.lead((35, 36), [("Trumpets", 0, 6), ("Horns", -1, 6), ("Violins I", 0, 6), ("Flute", 0, 2), ("Xylophone", 0, -36)], 102)
    s.drive("Celli", 28, plan, 40, GALLOP, 58, shape=(0, 12))
    s.drive("Violas", 28, plan, 52, GALLOP, 54, shape=(0, 12))
    s.bass([("Basses", 28, 0), ("Tuba", 34, -4)], 28, plan, [(0, .8), (2, .8), (3.5, .5)], 82)
    s.comp(["Trombones"] * 3, 28, plan, 50, 66, [0, 2], 74, dur=.9, art=">")
    s.runs("Violins II", 28, plan, SCALE_A, 62, 83, 62, start=64, only=(2, 3))
    s.runs("Oboe", 28, plan, SCALE_A, 62, 83, 60, start=64, only=(2, 3))
    s.beatbox("snare", (28, 32), "2112112211211233", .85, shape=(.7, 1.1))
    s.beatbox("sleigh", (28, 32), "4.3.4.3.", .85)
    for i, b in enumerate(range(112, 128, 2)):
        s.hit("taiko", b, 68 + 2 * i)
        s.hit("boom", b, 64 + 2 * i)
        s.hit("anvil", b, 52 + 2 * i, length=.7)
        s.timpani(b, ("A2", "E3", "B2", "F#2", "C#3", "G#2", "D3", "A2")[i], 68 + 2 * i, ring=.9)
    for k, (name, low, tone) in enumerate((("D", "D2", "D3"), ("D#dim7", "D#2", "D#3"), ("E7", "E2", "E3"), ("E#dim7".replace("E#", "F"), "F2", "F3"))):
        b = 128 + k
        s.stab(["Trombones", "Trombones", "Trombones", "Horns", "Violas", "Violins II"], b, name, 50, 73, .8, 78 + 4 * k, ">")
        for player, octave in (("Tuba", 0), ("Basses", 0), ("Celli", 0), ("Bassoon", 12)):
            s.note(player, b, .8, {"D2": 38, "D#2": 39, "E2": 40, "F2": 41}[low] + octave, 86 + 3 * k, ">", role="bass")
        s.timpani(b, tone.replace("D#", "Eb"), 80 + 4 * k, ring=.8)
        s.hit("taiko", b, 76 + 4 * k)
        s.hit("ratchetcrank", b + .5, 46)
    s.roll(128, 4, (24, 62))
    plan = "F#7 | F#7/A#"
    s.stab(["Trombones", "Trombones", "Trombones", "Horns"], 132, "F#7", 49, 68, .9, 92, ">")
    s.hit("crash", 132, 72)
    for i, b in enumerate((132, 134, 136, 138)):
        s.hit("taiko", b, 88 - (6 if i else 0) + 2 * i)
        s.hit("boom", b, 86 - (8 if i else 0) + 2 * i)
        s.timpani(b, "F#2" if i % 2 == 0 else "C#3", 80 + 3 * i)
    s.drive("Celli", 33, plan, 42, FULL, 66, shape=(0, 10))
    s.drive("Violas", 33, plan, 54, FULL, 62, shape=(0, 10))
    s.bass([("Basses", 28, 0), ("Tuba", 34, -4)], 33, plan, [(0, .8), (1, .6), (2, .8), (3, .6)], 84)
    s.pad(["Trombones", "Trombones", "Horns"], 33, plan, 52, 66, 66, 12)
    s.beatbox("snare", (33, 35), "3223223332233445", .85, shape=(.85, 1.1))
    s.beatbox("sleigh", (33, 35), "5.4.5.4.", .85)
    for i, b in enumerate((140, 140.75, 141.5)):
        s.stab(["Trombones", "Trombones", "Trombones", "Violas", "Violas", "Violins II"], b, "F#7", 49, 73, .5, 92 + 3 * i, ".>")
        s.bass([("Basses", 28, 0), ("Tuba", 34, 0), ("Celli", 40, 0)], 35, "F#7", [(b - 140, .5)], 94, ".")
        s.hit("taiko", b, 88 + 3 * i)
        s.hit("boom", b, 84 + 3 * i)
        s.hit("crash", b, 66 + 5 * i, length=.7 if i < 2 else 2.4, fout=.3 if i < 2 else 1)
        s.timpani(b, "F#2", 88, ring=.7)
    s.gliss("Harp", 142.2, 1.8, SCALE_B, 59, 95, 56, shape=(0, 22))
    s.roll(142.25, 1.7, (30, 74))
    s.thunder(142, 1.9, "F#2", 74)
    s.hit("surge", 144, 84, length=4, at_peak=True)

    s.part = "tutti"
    plan = "B | B/D# | E | C#m7 | G#m | E | F# | F#7"
    s.lead((36, 44), [("Trumpets", 0, 6), ("Violins I", 0, 8), ("Violins II", 0, 2), ("Flute", 1, -8), ("Piccolo", 1, -14), ("Oboe", 0, 0), ("Glockenspiel", 0, -16), ("Xylophone", 0, -26)], 98, shape=(0, 4))
    s.line("Horns", 36, "F#4/2 D#4/2 | F#4/2 B4/2 | E4/2 G#4/2 | G#4/2 B4/2 | B4/2 D#5/1 B4/1 | C#5/1 B4/1 G#4/2 | A#4/2 C#5/2 | F#4/1 G#4/1 A#4/1 C#5/1", 82)
    s.comp(["Trombones"] * 3, 36, plan, 51, 66, HOOK, 74, dur=.55)
    s.drive("Celli", 36, plan, 40, FULL, 68)
    s.drive("Violas", 36, plan, 52, FULL, 66)
    s.runs("Clarinet", 36, plan, SCALE_B, 64, 83, 64, start=71)
    s.bass([("Basses", 28, 0), ("Tuba", 34, -2)], 36, plan, BEAT, 86, walk=(4,))
    skins(s, (36, 44), 80)
    train(s, 36, 44, .95)
    for bar, a, b in ((36, "B2", "F#2"), (37, "Eb3", None), (38, "E3", "B2"), (39, "C#3", None), (40, "G#2", "Eb3"), (41, "E3", None), (42, "F#2", "C#3"), (43, "F#2", None)):
        s.timpani(bar * 4, a, 82)
        if b:
            s.timpani(bar * 4 + 2, b, 74)
    for b in (173.5, 175, 175.5):
        s.timpani(b, "F#2", 80)
    s.hit("crash", 144, 88)
    s.hit("crash", 160, 80)

    s.part = "keys"
    plan = "B | B/D# | E | F# | G#m | F#7"
    s.lead((44, 45), [("Xylophone", 0, 6), ("Xylophone", 1, -2), ("Marimba", 0, 4), ("Piccolo", 1, -14, ".")], 100, shape=(0, 6))
    s.lead((46, 47), [("Piano", 0, 8), ("Piano", 1, 4), ("Harp", 0, 2)], 100)
    s.lead((45, 46), [("Trumpets", 0, 6), ("Violins I", 0, 8), ("Xylophone", 0, -26), ("Flute", 1, -8)], 98)
    s.lead((47, 48), [("Trumpets", 0, 6), ("Violins I", 0, 8), ("Piano", 1, -2), ("Flute", 1, -8)], 98)
    s.lead((48, 50), [("Trumpets", 0, 8), ("Violins I", 0, 8), ("Violins II", 0, 2), ("Flute", 1, -6), ("Piccolo", 1, -12), ("Oboe", 0, 0), ("Xylophone", 0, -24)], 101, shape=(0, 5))
    s.theme([("Horns", -1, 2), ("Trombones", -2, -4)], 44, "aa", "B4", stretch=2, vel=86, slur=True)
    s.line("Horns", 48, "B4/2 D#5/1 B4/1 | C#5/2 A#4/1 C#5/1", 90)
    s.line("Trombones", 48, "D#4/2 G#3/2 | A#3/2 E4/1 A#3/1", 80, role="harmony")
    oompah(s, 44, "B | B/D# | E | F#", 68)
    s.comp(["Piano"] * 4, 44, plan, 54, 71, [.5, 1.5, 2.5, 3.5], 60, art=".", dur=.35, bars=(0, 1, 4, 5))
    s.drive("Celli", 44, plan, 40, GALLOP, 62)
    s.drive("Violas", 48, "G#m | F#7", 52, FULL, 70)
    s.runs("Clarinet", 48, "G#m | F#7", SCALE_B, 64, 83, 68, start=71)
    s.bass([("Basses", 28, 0), ("Tuba", 34, 0)], 48, "G#m | F#7", BEAT, 90, walk=(4,))
    s.comp(["Trumpets", "Violas", "Violins II"], 44, plan, 59, 74, [1, 3], 56, art=".", dur=.4, bars=(0, 1, 2, 3))
    train(s, 44, 50, .95)
    skins(s, (44, 48), 68, False)
    skins(s, (48, 50), 86)
    for b, n, v in ((176, "B2", 78), (180, "Eb3", 74), (184, "E3", 78), (188, "F#2", 78), (192, "G#2", 84), (194, "Eb3", 78), (196, "F#2", 86), (197.5, "F#2", 78), (199, "F#2", 84), (199.5, "F#2", 88)):
        s.timpani(b, n, v)
    s.hit("crash", 176, 74)
    s.hit("crash", 184, 74)
    s.hit("crash", 192, 84)
    s.hit("swell", 200, 76, length=3, at_peak=True)

    s.part = "end"
    s.lead((50, 52), [("Trumpets", 0, 8), ("Violins I", 0, 10), ("Violins II", 0, 4), ("Flute", 1, -6), ("Oboe", 0, 0), ("Horns", -1, 4), ("Xylophone", 0, -36)], 102)
    for player, text, v in (("Horns", "F#4/2 G4/2 | A4/1.9 r/.1 F#4>./1 r/1", 94), ("Trombones", "D#4/2 D4/2 | C#4/1.9 r/.1 D#4>./1 r/1", 88), ("Violas", "F#4/2 G4/2 | A4/1.9 r/.1 F#4>./1 r/1", 86),
                            ("Clarinet", "D#5/2 D5/2 | E5/1.9 r/.1 D#5>./1 r/1", 82), ("Celli", "B2/2 G2/2 | A2/1.9 r/.1 B2>./1 r/1", 92), ("Basses", "B1/2 G1/2 | A1/1.9 r/.1 B1>./1 r/1", 96),
                            ("Tuba", "B1/2 G2/2 | A1/1.9 r/.1 B1>./1 r/1", 88), ("Bassoon", "B2/2 G3/2 | A3/1.9 r/.1 B2>./1 r/1", 80), ("Violins II", "r/4 | C#5/1.9 r/.1 D#5>./1 r/1", 84), ("Trumpets", "r/4 | E5/1.9 r/.1 D#5>./1 r/1", 78)):
        s.line(player, 50, text, v, role="bass" if player in ("Celli", "Basses", "Tuba") else "harmony")
    s.gliss("Harp", 200, 2, "B D# F#", 59, 95, 66, shape=(0, 14))
    s.gliss("Harp", 202, 2, "G B D", 55, 95, 66, shape=(0, 14))
    s.gliss("Harp", 204, 1.8, "A C# E", 57, 97, 68, shape=(0, 14))
    s.timpani(202, "G2", 84)
    s.thunder(204, 1.85, "A2", 66)
    s.timpani(200, "B2", 94)
    s.timpani(206, "B2", 96)
    for b, v in ((200, 90), (202, 78), (204, 82), (206, 94)):
        s.hit("boom", b, v)
        s.hit("taiko", b, v)
    s.hit("crash", 200, 90)
    s.hit("choke", 206, 86)
    s.roll(204, 1.9, (30, 78))
    s.beatbox("sleigh", (50, 51.5), "5.4.5.4.", .9)
    for i, b in enumerate((200, 201, 202, 203, 204, 205)):
        s.hit("chuff", b, 66 - 3 * i, length=.8, rate=1 - .03 * i)
    s.hit("tootshort", 206.75, 60, length=.42, rate=2 ** (-7 / 12))
    s.hit("toot", 207.5, 62, length=1.7, rate=2 ** (-7 / 12))
    for player, note, v in (("Clarinet", "G#4", 56), ("Oboe", "B4", 52), ("Flute", "D#5", 52)):
        s.note(player, 206.75, .45, {"G#4": 68, "B4": 71, "D#5": 75}[note], v, role="harmony")
        s.note(player, 207.5, 1.6, {"G#4": 68, "B4": 71, "D#5": 75}[note], v, role="harmony")
    s.hit("hiss", 206.2, 50, length=5, fout=2)
    return s
