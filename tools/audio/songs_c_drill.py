from songs_c_band import Song
from songs_c_express import BEAT, FULL, GALLOP, HOOK, LEVELS, SCALE_A, oompah, skins

DARK = "A B C D E F G#"
WAVE = [0, 2, 3, 4, 5, 4, 3, 2, 0, 2, 3, 4, 5, 4, 3, 2]
STOMP = (0, 1.5, 3)


def build():
    s = Song("drill", 29, dict(LEVELS, **{"Harp": 1, "Steam": -3}), "Word Bomb theme in the owner's minor version as a playful sneak past a grumpy troll: bassoon and pizzicato on tiptoe, celesta and harp crystals, a stomping kettle drum chase, "
             "a pipe organ, a bouncing gallop, and the sunrise in A major with bells and the whole orchestra")
    s.trim = {"tiptoe": 3.5, "crystals": -1, "chase": -.3, "organ": -.8, "end": -2}
    s.leadtrim = {"tiptoe": 1, "crystals": -.5, "chase": 2, "organ": .7, "gallop": .3, "sunrise": -.3, "end": -2.3}

    s.part = "tiptoe"
    s.lead((0, 8), [("Bassoon", -1, 8, "."), ("Clarinet", 0, 4, "."), ("Celli", -1, 6, "*"), ("Marimba", 0, -22)], 88, shape=(0, 6))
    s.line("Basses", 0, "A1*/2 E2*/2 | A1*/2 E1*/2 | A1*/2 E2*/2 | C2*/2 E2*/2 | D2*/2 A1*/2 | D2*/1 r/3 | E2*/2 B1*/2 | E2*/1 B1*/1 E1*/1 G#1*/1", 78, role="bass", slur=False)
    s.comp(["Violas", "Violas", "Violins II"], 0, "Am | Am | Am | Am/C | Dm", 52, 69, [1, 3], 56, art="*", dur=.4)
    s.comp(["Violas", "Violas", "Violins II"], 6, "E | E7", 52, 69, [1, 3, (3.5, -8)], 60, art="*", dur=.4)
    s.line("Bassoon", 5, "r/.5 A3./.5 G#3./.5 G3./.5 F#3./.5 F3./.5 E3./.5 r/.5", 78, slur=False)
    s.line("Oboe", 5, "r/3.5 E5./.5", 66, slur=False)
    s.line("Clarinet", 0, "r/4 | r/1 E4./.5 D#4./.5 E4./.5 r/1.5", 58, slur=False)
    s.line("Flute", 2, "r/4 | r/3 E5./.25 C5./.25 A4./.5 | r/4 | r/4 | r/4 | r/3 B5./.25 G#5./.25 E5./.5", 60, slur=False, role="fill")
    s.beatbox("wood", (0, 5), "4.......3.......", .75, rate=.8)
    s.beatbox("wood", (0, 5), "....3.......3.2.", .75)
    s.beatbox("wood", (6, 8), "4...3...4...3.2.", .8)
    s.beatbox("tri", (0, 5), "................ ....3...........", .8)
    s.beatbox("taikostick", (2, 5), "2.......1...1...", .8)
    s.beatbox("shakdn", (3, 5), "..2...2...2...2.", .7)
    s.beatbox("shakdn", (6, 8), "..2...2...2...2.", .8)
    s.beatbox("ratchetcrank", (5, 6), "............4...", .7, db=-4)
    s.timpani(28, "E3", 48)
    s.timpani(30, "E3", 52)
    s.hit("belltree", 31, 44, db=-4)

    s.part = "crystals"
    plan = "Am | F | Dm | Am/C | E/B | Am | F Dm7 | E7"
    s.lead((8, 15), [("Celesta", 0, 6), ("Celesta", 1, 0), ("Harp", 0, 4), ("Hand chimes", 0, 0), ("Violins I", 0, -4, "*")], 80, kinds=("step",))
    s.lead((8, 16), [("Tubular bells", 0, -6), ("Hand chimes", 0, 4), ("Celesta", 1, 2), ("Harp", 0, 4)], 88, kinds=("tile",))
    s.lead((14, 15), [("Flute", 0, 6), ("Violins I", 0, 0), ("Celesta", 0, 4)], 84, kinds=("glide",))
    s.pad(["Clarinet", "Clarinet", "Quiet organ"], 8, plan, 57, 71, 54, 6)
    s.pad(["Violas", "Violins II", "Violins I"], 8, plan, 57, 77, 40, 8, art="~")
    s.arpeggio("Harp", 8, plan, 45, 64, .5, [0, 1, 2, 3, 4, 3, 2, 1], 46)
    s.bass([("Basses", 28, 0), ("Celli", 40, -8)], 8, "Am | F | Dm | Am/C | E/B | Am | F Dm7", [(0, 1), (2, .6), (3, .6)], 72, "*", walk=(1,))
    s.line("Bassoon", 9, "r/1 C4/1 A3/1 F3/1 | D3/3 r/1 | r/1 E3/1 A3/1 C4/1 | B3/3 r/1 | r/1 C4/1 E4/1 A3/1 | A3/2 F3/2", 62)
    s.line("Oboe", 9, "r/3 A4./.5 C5./.5 | r/4 | r/3 A4./.5 E5./.5 | r/4 | r/3 E5./.5 D5./.5", 56, role="fill", slur=False)
    s.beatbox("tri", (8, 15), "4.......2.......", .75)
    s.beatbox("sleigh", (8, 15), "3...2...3...2...", .6)
    s.beatbox("shakdn", (8, 15), "2.1.2.1.2.1.2.1.", .7)
    s.beatbox("boom", (8, 15), "2...............", .9)
    s.line("Basses", 15, "E2*/1 r/1 E1*/1 r/1", 74, role="bass", slur=False)
    s.line("Clarinet", 15, "r/1 D4./.5 r/.5 r/1 E4./.5 r/.5", 54, slur=False)
    s.beatbox("wood", (15, 15.75), "4...3...4...", .8)

    s.part = "chase"
    s.stab(["Trombones", "Trombones", "Trombones", "Horns", "Horns", "Violas", "Violins II"], 64, "Am", 52, 77, 1.6, 90)
    s.line("Tuba", 16, "A1>/1.5 r/.5 r/1 E2./.5 G#2./.5 | A1./.75 r/.75 A1./.75 r/.75 E2./.5 G#2./.5", 90, role="bass", slur=False)
    s.line("Bassoon", 16, "A2>/1.5 r/.5 r/1 E3./.5 G#3./.5 | A2./.75 r/.75 A2./.75 r/.75 E3./.5 G#3./.5", 88, role="bass", slur=False)
    s.line("Trombones", 17, "r/2 A3./.25 Bb3./.25 A3./.5 r/1", 80, slur=False)
    s.hit("crash", 64, 88)
    s.hit("gong", 64, 60)
    s.hit("boiler", 64, 70)
    s.hit("boom", 64, 96)
    s.hit("taiko", 64, 92)
    s.beatbox("ratchet", (16, 17), "........4.......", .8, db=-2)
    s.beatbox("ratchetcrank", (17, 24), "............4...", .75, db=-3)
    plan = "Am | Am | F | Dm | Dm/F | E | E7"
    for i, (low, up) in enumerate((("A2", "E3"), ("A2", "E3"), ("F2", "C3"), ("D3", "A2"), (None, None), ("E3", "B2"), ("E3", "B2"))):
        b = 17 + i
        if low:
            for k in STOMP:
                s.timpani(b * 4 + k, low if k < 3 else up, 92 if k == 0 else 84, ring=1.1)
                s.hit("taiko", b * 4 + k, 80 if k == 0 else 72)
                s.hit("boom", b * 4 + k, 78 if k == 0 else 66)
        s.hit("anvil", b * 4 + 3, 50, length=.6)
    for b, d in ((0, 0), (.75, 1), (1.5, 0), (2.25, 1), (3, 0), (3.5, 1)):
        s.timpani(84 + b, ("D3", "A2")[d], 94, ring=1)
        s.hit("taiko", 84 + b, 84)
        s.stab(["Trombones", "Trombones", "Violas"], 84 + b, "Dm", 50, 66, .4, 62 + 2 * b, ".")
    s.timpani(95.5, "E3", 90)
    s.lead((18, 22), [("Trombones", -1, 6), ("Horns", -1, 8), ("Bassoon", -1, 6), ("Clarinet", 0, -2), ("Marimba", 0, -8)], 92, shape=(0, 6))
    s.lead((22, 24), [("Trumpets", 0, 0), ("Horns", -1, 8), ("Trombones", -1, 4), ("Clarinet", 0, 0), ("Xylophone", 0, -28)], 96)
    s.drive("Celli", 17, plan, 40, GALLOP, 58, shape=(0, 12))
    s.drive("Violas", 17, plan, 52, WAVE, 50, shape=(0, 14), accents=(0, 4, 8, 12))
    s.bass([("Basses", 28, 0)], 17, plan, [(0, 1.2), (1.5, 1.2), (3, .8)], 84, ".", walk=(2,))
    s.comp(["Violins II", "Violins I"], 17, plan, 64, 77, [1, 2.5], 56, art="*", dur=.4)
    s.line("Flute", 18, "r/3 E5./.25 A5./.25 C6./.5 | r/4 | r/3 D5./.25 F5./.25 A5./.5 | r/4 | r/3 B5./.25 G#5./.25 B5./.5 | r/2 E5./.5 G#5./.5 B5./.5 D6./.5", 68, role="fill", slur=False)
    s.line("Oboe", 18, "r/3 C5./.25 E5./.25 A5./.5 | r/4 | r/3 A4./.25 D5./.25 F5./.5 | r/4 | r/3 G#5./.25 E5./.25 G#5./.5 | r/2 B4./.5 E5./.5 G#5./.5 B5./.5", 62, role="fill", slur=False)
    s.line("Violins I", 18, "A5/4 | A5/2 C6/2 | A5/4 | F5/2 A5/2 | B5/4 | G#5/2 B5/2", 44, role="harmony", shape=(0, 12))
    s.beatbox("snare", (18, 23), "3112212131122121", .8)
    s.beatbox("snare", (23, 24), "3122312232334445", .85)
    s.beatbox("tamb", (18, 24), "....5.......5...", .85)
    s.beatbox("shakdn", (17, 24), "3.2.3.2.3.2.3.2.", .85)
    s.hit("swell", 96, 72, length=3, at_peak=True)

    s.part = "organ"
    plan = "Am | F | Dm | Am/C | E | Am/E | F | E7"
    s.lead((24, 32), [("Organ", 0, 4), ("Organ", -1, 2), ("Horns", -1, 2), ("Violins I", 0, -2), ("Piano", 0, 6)], 92, kinds=("pipe",), shape=(0, 4))
    s.lead((30, 32), [("Trumpets", 0, 2), ("Organ", 0, 4), ("Organ", -1, 0), ("Horns", -1, 4), ("Violins I", 0, 2), ("Xylophone", 0, -28)], 96, kinds=("", "burst"))
    s.pad(["Organ", "Organ", "Organ"], 24, plan, 45, 62, 58, 8)
    s.pad(["Violas", "Violins II", "Violins II", "Violins I"], 24, "Am | Am | Dm | Am/C | E | Am/E | Am | E7", 57, 77, 60, 10, art="~")
    s.bass([("Basses", 28, 0), ("Organ", 33, -10)], 24, plan, [(0, 4)], 74, "~")
    s.bass([("Tuba", 34, 0), ("Trombones", 40, -6)], 24, "Am | F | Dm | Am/C | E | Am/E | F", [(0, 1.2), (1.5, 1.2), (3, .8)], 76, "")
    s.drive("Celli", 24, plan, 40, WAVE, 64, accents=(0, 4, 8, 12), shape=(0, 8))
    s.runs("Flute", 24, "Am | F | Dm | Am/C | E | Am/E", DARK, 72, 91, 58, start=76, only=(3,))
    s.runs("Clarinet", 24, plan, DARK, 64, 83, 58, start=69, only=(2, 3))
    skins(s, (24, 31), 72)
    s.beatbox("snare", (24, 31), "3112311231123121", .8)
    s.beatbox("tamb", (24, 31), "....5.......5...", .9)
    for b, n in ((96, "A2"), (100, "F2"), (104, "D3"), (108, "C3"), (112, "E3"), (116, "E3"), (120, "F2")):
        s.timpani(b, n, 80)
        s.timpani(b + 3, n, 66)
    for b, v in ((96, 80), (104, 70), (112, 74), (120, 74)):
        s.hit("crash", b, v)
    for i, b in enumerate((124, 125.5, 127)):
        s.stab(["Trombones", "Trombones", "Trombones", "Violas", "Violas", "Violins II"], b, "E7", 50, 74, .6, 86 + 3 * i, ".>")
        s.bass([("Tuba", 34, 0), ("Celli", 40, 0)], 31, "E7", [(b - 124, .5)], 88, ".")
        s.timpani(b, "E3", 88, ring=.8)
        s.hit("taiko", b, 86)
        s.hit("boom", b, 82)
        s.hit("crash", b, 70 + 4 * i, length=1.2, fout=.4)
    s.roll(127, .95, (40, 66))

    s.part = "gallop"
    plan = "Am | F | Dm | Bm7b5/D | E | Am"
    theme = [("Violins I", 0, 6), ("Violins II", 0, 2), ("Trumpets", 0, 4), ("Oboe", 0, 0), ("Horns", -1, 2), ("Xylophone", 0, -28)]
    s.lead((32, 33), theme, 96)
    s.lead((34, 35), theme, 98)
    s.lead((33, 36), [("Violins I", 0, 6), ("Violins II", 0, 0), ("Flute", 0, 4), ("Horns", -1, 6), ("Celli", -1, 4), ("Marimba", 0, -12), ("Xylophone", 0, -36)], 96, kinds=("glide",))
    s.lead((36, 38), [("Xylophone", 0, 4), ("Violins I", 0, 6, "*"), ("Flute", 0, 4, "."), ("Clarinet", 0, 2, ".")], 100, kinds=("drum",))
    s.lead((39, 40), [("Trumpets", 0, 4), ("Violins I", 0, 6), ("Horns", -1, 6), ("Flute", 0, 2), ("Xylophone", 0, -34)], 98)
    s.drive("Celli", 32, "Am | F | Dm | Bm7b5/D", 40, FULL, 66)
    s.drive("Violas", 32, "Am | F | Dm | Bm7b5/D", 52, GALLOP, 62)
    s.bass([("Basses", 28, 0), ("Tuba", 34, -5)], 32, "Am | F | Dm | Bm7b5/D", BEAT, 84, walk=(4,))
    s.comp(["Trombones"] * 3, 32, "Am | F | Dm | Bm7b5/D", 50, 66, [0, 1.5, 3], 70, dur=.6)
    s.line("Horns", 32, "E4/2 C4/2 | r/4 | D4/2 F4/2 | r/4 | G#3/2 B3/2 | A3/2 C4/2", 74)
    s.line("Clarinet", 32, "C4/2 E4/2 | A4/1 G4/1 F4/1 C4/1 | D4/2 F4/2 | F4/1 E4/1 D4/1 B3/1 | r/4 | r/4", 70)
    s.runs("Flute", 33, "F", DARK, 76, 91, 58, start=84, only=(1, 3))
    s.runs("Flute", 35, "Bm7b5/D", DARK, 74, 91, 58, start=81, only=(1, 3))
    skins(s, (32, 36), 78)
    s.beatbox("snare", (32, 36), "3116211631162166", .85)
    s.beatbox("sleigh", (32, 38), "5.3.4.3.", .85)
    s.beatbox("tamb", (32, 36), "....5.......5...", 1)
    for b, n in ((128, "A2"), (132, "F2"), (136, "D3"), (140, "D3"), (142, "B2")):
        s.timpani(b, n, 82)
    s.hit("crash", 128, 80)
    s.hit("crash", 136, 72)
    for b, pair in ((36, ("E3", "B2")), (37, ("A2", "E3"))):
        name = "E" if b == 36 else "Am"
        for k in range(4):
            s.timpani(b * 4 + k, pair[k % 2], 88 if k % 2 == 0 else 80, ring=1)
            s.hit("taiko", b * 4 + k, 76 - 6 * (k % 2))
        s.bass([("Basses", 28, 0)], b, name, [(0, .6), (1, .6), (2, .6), (3, .6)], 80, "*", walk=(1, 3))
        s.comp(["Violas", "Violas", "Violins II"], b, name, 52, 69, [.5, 1.5, 2.5, 3.5], 62, art="*", dur=.4)
        s.beatbox("tamb", (b, b + 1), "..5...5...5...5.", .85)
        s.pad(["Bassoon", "Clarinet"], b, name, 55, 67, 54, 6)
    for k, (name, low, tone) in enumerate((("C", 36, "C3"), ("C#dim7", 37, "C#3"), ("Dm", 38, "D3"), ("D#dim7", 39, "Eb3"))):
        b = 152 + k
        s.stab(["Trombones", "Trombones", "Trombones", "Horns", "Violas", "Violins II"], b, name, 50, 73, .8, 78 + 4 * k)
        for player, octave in (("Tuba", 0), ("Basses", 0), ("Celli", 0), ("Bassoon", 12)):
            s.note(player, b, .8, low + octave, 86 + 3 * k, ">", role="bass")
        s.timpani(b, tone, 80 + 4 * k, ring=.8)
        s.hit("taiko", b, 76 + 4 * k)
        s.hit("ratchetcrank", b + .5, 46)
    s.roll(152, 4, (24, 62))
    s.stab(["Trombones", "Trombones", "Trombones", "Horns", "Violas"], 156, "E7", 50, 69, .9, 92)
    s.hit("crash", 156, 70, length=1.6, fout=.5)
    for b, v in ((156, 90), (157, 74), (158, 80), (159, 86)):
        s.hit("taiko", b, v)
        s.hit("boom", b, v - 4)
        s.timpani(b, "E3", v - 2, ring=.9)
        s.bass([("Basses", 28, 0), ("Tuba", 34, -2)], 39, "E", [(b - 156, .7)], v, ".")
    s.comp(["Trombones", "Trombones", "Violas"], 39, "E7", 52, 68, [1, 2, 3], 80, dur=.7)
    s.runs("Violins II", 39, "E7", SCALE_A, 64, 83, 66, start=64)
    s.runs("Clarinet", 39, "E7", SCALE_A, 64, 83, 62, start=64)
    s.roll(157, 2.9, (34, 78))
    s.hit("surge", 160, 84, length=4, at_peak=True)

    s.part = "sunrise"
    plan = "A | A/C# | D | Bm7 | E | E7 | D E"
    s.lead((40, 46), [("Trumpets", 0, 6), ("Violins I", 0, 8), ("Violins II", 0, 2), ("Flute", 1, -6), ("Piccolo", 1, -12), ("Oboe", 0, 0), ("Glockenspiel", 0, -14), ("Xylophone", 0, -28)], 99, shape=(0, 4))
    s.lead((46, 47), [("Trumpets", 0, 4), ("Violins I", 0, 8), ("Violins II", 0, 2), ("Flute", 1, -6), ("Xylophone", 0, -14), ("Oboe", 0, 2)], 101, shape=(0, 5))
    s.line("Horns", 40, "E4/2 C#4/2 | E4/2 A4/2 | D4/2 F#4/2 | F#4/2 A4/2 | G#4/2 B4/2 | E4/1 F#4/1 G#4/1 B4/1 | A4/2 B4/2", 84)
    s.line("Bassoon", 40, "C#4/2 A3/2 | C#4/2 E4/2 | A3/2 F#3/2 | D4/2 F#4/2 | E4/2 G#4/2 | B3/1 D4/1 E4/2 | F#4/2 G#4/2", 76, role="harmony")
    s.comp(["Trombones"] * 3, 40, plan, 50, 65, HOOK, 74, dur=.55)
    s.drive("Celli", 40, plan, 40, FULL, 68)
    s.drive("Violas", 40, plan, 52, FULL, 66)
    s.runs("Clarinet", 40, "A | A/C# | D | Bm7 | E | E7", SCALE_A, 64, 83, 64, start=69)
    s.arpeggio("Harp", 40, plan, 57, 76, .25, [0, 1, 2, 3, 4, 5, 6, 7, 7, 6, 5, 4, 3, 2, 1, 0], 50)
    s.bass([("Basses", 28, 0), ("Tuba", 34, -2)], 40, plan, BEAT, 86, walk=(4,))
    for b, p in ((160, 69), (164, 64), (168, 69), (172, 66), (176, 71), (180, 68), (184, 69), (186, 71), (188, 69)):
        s.note("Tubular bells", b, 2, p, 66)
    skins(s, (40, 47), 80)
    s.beatbox("snare", (40, 47), "3116211631162166", .9)
    s.beatbox("sleigh", (40, 47), "5.3.4.3.", .95)
    s.beatbox("tamb", (40, 47), "....5.......5...", 1)
    for b, n, v in ((160, "A2", 86), (162, "E3", 76), (164, "C#3", 80), (168, "D3", 84), (170, "A2", 76), (172, "B2", 80), (176, "E3", 84), (178, "B2", 76), (180, "E3", 82), (181.5, "E3", 76), (183, "E3", 82), (183.5, "E3", 86), (184, "D3", 86), (186, "E3", 86), (187, "E3", 84), (187.5, "E3", 88)):
        s.timpani(b, n, v)
    for b, v in ((160, 88), (168, 74), (176, 80), (184, 76)):
        s.hit("crash", b, v)
    s.roll(186, 1.9, (36, 80))

    s.part = "end"
    s.lead((47, 48), [("Trumpets", 0, 8), ("Violins I", 0, 10), ("Violins II", 0, 4), ("Flute", 1, -6), ("Oboe", 0, 0), ("Horns", -1, 4), ("Xylophone", 0, -36)], 102)
    for player, p, v in (("Horns", 64, 94), ("Trombones", 61, 88), ("Trombones", 57, 88), ("Violas", 64, 86), ("Clarinet", 73, 82), ("Celli", 45, 92), ("Basses", 33, 96), ("Tuba", 33, 88), ("Bassoon", 57, 80), ("Violins II", 73, 86), ("Organ", 45, 76), ("Organ", 57, 76), ("Organ", 61, 74), ("Organ", 64, 74)):
        s.note(player, 188, 3.5, p, v, ">", role="bass" if p < 46 else "harmony")
    s.gliss("Harp", 188, 2.4, "A C# E", 57, 97, 70, shape=(0, 16))
    s.thunder(188.5, 3, "A2", 72)
    s.timpani(188, "A2", 96)
    s.timpani(191.5, "A2", 90)
    s.hit("boom", 188, 94)
    s.hit("boom", 191.5, 80)
    s.hit("taiko", 188, 92)
    s.hit("crash", 188, 92)
    s.hit("belltree", 189, 56)
    return s
