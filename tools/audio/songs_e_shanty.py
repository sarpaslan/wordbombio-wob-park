import songs_d_score as sd
from songs_d_band import CHAIRS, parse

T = 1 / 3
SEED = 23
LEVELS = {"Body": 6, "Crowd": 4, "Small percussion": 1}
ROOMS = {}
MIX = {"mud": 2.0, "lead": 1.0}

DECK = """
A4/1 A5/2/3 E5/1/3 C5/2/3 D5/1/3 C5/1 | B4/2/3 D5/1/3 G4/1 r/2 |
A4/1 A5/2/3 E5/1/3 C5/2/3 D5/1/3 E5/1 | G5/2/3 E5/1/3 B4/1 r/2 |
A4/1 A5/2/3 F5/1/3 C5/2/3 D5/1/3 C5/1 | G4/1 G5/2/3 E5/1/3 C5/2/3 D5/1/3 E5/1 |
D5/2/3 E5/1/3 D5/2/3 B4/1/3 G4/2/3 A4/1/3 B4/1 | C5/2/3 B4/1/3 G#4/1 A4/1 r/1
"""
CREW = """
C5/2/3 F5/1/3 A5/2 G5/2/3 F5/1/3 | E5/2/3 C5/1/3 G5/2 r/1 |
B4/2/3 D5/1/3 G5/2 F5/2/3 D5/1/3 | E5/2/3 C5/1/3 A4/1 r/2 |
C5/2/3 F5/1/3 A5/2 C6/2/3 A5/1/3 | C6/1 G5/2/3 E5/1/3 C5/2/3 D5/1/3 E5/1 |
F5/1 D5/2/3 F5/1/3 E5/1 D5/2/3 B4/1/3 | A4/2 r/2
"""
SWAGGER = [(0, 1, 0), (1, 2 / 3, 12), (5 / 3, T, 7), (2, 2 / 3, 3), (8 / 3, T, 5), (3, 1, 3)]


def say(t, bar, text, kinds=None, up=0):
    kinds = kinds or {}
    for at, d, p, _ in parse(text)[0]:
        beat = round(bar * 4 + at, 6)
        t.add(beat, d, p + up, kinds.get(beat, ""))


def barrels(t, bar, midis):
    for i, m in enumerate(midis):
        t.add(round(bar * 4 + i + T, 6), 2 / 3, m, "drum")


def stairs(t, bar, midis, top, step=T):
    for i, m in enumerate(midis):
        t.add(round(bar * 4 + i * step, 6), step, m, "step")
    for i, m in enumerate(top):
        t.add(bar * 4 + 2 + i, 1, m, "step")


def drag(t, bar, root, third):
    for i, p in enumerate((0, 12, 7, third, 5, third)):
        t.add(round(bar * 4 + i * 2 / 3, 6), 2 / 3, root + p)


def melody():
    t = sd.Lead()
    say(t, 1, "A4/1 A5/1 r/2 | B4/2/3 D5/1/3 B4/2/3 A4/1/3 G4/1 r/1 | A4/1 A5/2/3 E5/1/3 E5/1 r/1")
    say(t, 4, DECK)
    say(t, 12, CREW, {49: "ride", 53: "glide", 57: "ride", 65: "ride"})
    say(t, 20, "A4/1 A5/2/3 E5/1/3 C5/2/3 D5/1/3 C5/1")
    barrels(t, 21, (81, 76, 72, 76))
    say(t, 22, "G4/1 G5/2/3 D5/1/3 B4/2/3 C5/1/3 B4/1")
    barrels(t, 23, (79, 74, 71, 74))
    stairs(t, 24, (69, 70, 72, 74, 76, 77), (81, 77))
    stairs(t, 25, (67, 69, 71, 72, 74, 76), (79, 76))
    say(t, 26, "F5/2/3 r/1/3 A5/2/3 r/1/3 D6/2/3 r/4/3 | B4/2/3 D5/1/3 E5/3", {104: "burst", 105: "burst", 106: "burst", 109: "ride"})
    say(t, 28, "A4/2 E5/2 | F5/3 r/1", {116: "glide"})
    drag(t, 30, 69, 3)
    say(t, 31, "r/2 F5/2", {126: "ride"})
    drag(t, 32, 69, 3)
    say(t, 33, "r/2 G#5/2", {134: "ride"})
    say(t, 34, "C5/2/3 F5/1/3 A5/2 G5/2/3 F5/1/3 | E5/2/3 C5/1/3 G5/2 r/1", {137: "glide", 141: "glide"})
    say(t, 36, "D5/2/3 r/1/3 F5/2/3 r/1/3 A5/2/3 r/1/3 D5/2/3 F5/1/3 | G#5/2/3 B5/1/3 E6/1 r/2", {144: "burst", 145: "burst", 146: "burst", 149: "burst"})
    say(t, 38, "C5/4/3 C6/4/3 G5/4/3 | E5/4/3 F5/4/3 E5/4/3 | A5/8/3 G5/4/3 | D5/3 r/1 | B4/4/3 E5/4/3 G5/4/3 | r/2 F#4/2/3 A#4/1/3 C#5/2/3 E5/1/3",
        {160: "glide", 164: "glide"})
    say(t, 44, "B4/1 B5/2/3 F#5/1/3 D5/2/3 E5/1/3 D5/1 | C#5/2/3 E5/1/3 A4/1 r/2 | B4/1 B5/2/3 F#5/1/3 D5/2/3 E5/1/3 F#5/1")
    barrels(t, 47, (81, 78, 73, 78))
    say(t, 48, "B4/1 B5/2/3 G5/1/3 D5/2/3 E5/1/3 D5/1 | A4/1 A5/2/3 F#5/1/3 D5/2/3 E5/1/3 F#5/1")
    stairs(t, 50, (69, 71, 73, 74, 76, 78), (81, 76))
    say(t, 51, "D5/2/3 C#5/1/3 A#4/1 B4/1 r/1")
    say(t, 52, "D5/2/3 G5/1/3 B5/2 A5/2/3 G5/1/3 | F#5/2/3 D5/1/3 A5/2 r/1 | C#5/2/3 E5/1/3 A5/2 G5/2/3 E5/1/3", {209: "ride", 213: "glide", 217: "ride"})
    drag(t, 55, 71, 3)
    say(t, 56, "B5/2/3 r/1/3 G5/2/3 r/1/3 A5/2/3 r/1/3 C#6/2/3 r/1/3 | A#5/3 C#6/2/3 A#5/1/3", {224: "burst", 225: "burst", 226: "burst", 228: "ride"})
    say(t, 58, "B4/1 B5/2/3 F#5/1/3 D#5/2/3 E5/1/3 D#5/1 | B5/1 r/3 | B4/2 r/2", {240: "burst"})
    return t


SLAMS = [(120, "Am", "A"), (124, "Bb", "Bb"), (128, "Am", "A"), (132, "E7", "E"), (136, "F", "F"), (140, "C", "C")]


def score():
    hits = [(b, "crash") for b in (16, 48, 64, 80, 104, 105, 106, 144, 145, 146, 149, 176, 192, 208, 224, 225, 226, 232, 236)]
    hits += [(b + i, "timp") for b in (84, 92, 188) for i in range(4)]
    hits += [(b, "slam") for b, _, _ in SLAMS] + [(116, "slam"), (172, "slam"), (240, "slam")]
    parts = [(0, "harbour"), (16, "deck"), (48, "crew"), (80, "barrels"), (112, "rise"), (120, "kraken"), (152, "calm"), (176, "return"), (208, "feast"), (232, "end")]
    return sd.sheet("shanty", "Kraken Shanty", [(0, 140), (152, 112), (176, 146)], 61, 2.2, melody(), hits, parts, [(112, 116)])


def play(s):
    s.harmony(0, "Am | Am | G | Am E7")
    s.harmony(4, "Am | G | Am | Em | F | C | G | E7 Am")
    s.harmony(12, "F | C | G | Am | F | C | Dm E7 | Am")
    s.harmony(20, "Am | Am | G | G | F | C | Dm | E7")
    s.harmony(28, "Am | Bb/F")
    s.harmony(30, "Am | Bb | Am | E7 | F | C | Dm | E7")
    s.harmony(38, "C | Am F Am | F | G | Em7 | F#7")
    s.harmony(44, "Bm | A | Bm | F#m | G | D | A | F#7 Bm")
    s.harmony(52, "G | D | A | Bm | G A | F#7 | B | B | B")
    holes(s, [(22, 24), (30, 32), (62, 64), (78, 79), (182, 184), (215, 216)])
    harbour(s)
    deck(s)
    crew(s)
    kegs(s)
    rise(s)
    kraken(s)
    calm(s)
    back(s)
    feast(s)
    end(s)


def boots(s, bars, vel=1.0, clap=True):
    s.beatbox("stomp", bars, "8.....7.....", step=T, crew=4, vel=vel)
    s.beatbox("halfstomp", bars, "..3..4..3..5", step=T, vel=vel, crew=2)
    if clap:
        s.beatbox("clapcrowd", bars, "...7.....7..", step=T, vel=vel)


def bodhran(s, bars, vel=1.0):
    s.beatbox("framebig", bars, "7....46....4", step=T, vel=vel)
    s.beatbox("framesmall", bars, "..45.4..45.5", step=T, vel=vel)


def men(s, beat, chord, word="hey", vel=96, low=45, high=65):
    s.shout(word, beat, vel)
    s.stab(["Bass voices", "Tenors", "Tenors"], beat, chord, low, high, .45, vel, ("o" if word == "ho" else "") + ".^")


def oompah(s, a, b, vel=80, players=(("Upright bass", 28, 2), ("Basses", 28, -4))):
    for name, floor, lift in players:
        s.bass([(name, floor, lift)], a, s.ch(a, b), [(0, .8), (2, .8), (11 / 3, T)], vel, "*" if name == "Basses" else ".", walk=(1,))


def squeeze(s, a, b, vel=72, low=58, high=69):
    s.comp(["Accordion"] * 3, a, s.ch(a, b), low, high, [(2 / 3, -4), 1, (5 / 3, -4), (8 / 3, -4), 3, (11 / 3, -2)], vel, ".", .3)


def chop(s, a, b, vel=74, low=53, high=66):
    s.comp(["Mandolin"] * 3, a, s.ch(a, b), low, high, [(0, -8), (2 / 3, -6), (1, 4), (5 / 3, -6), (2, -8), (8 / 3, -6), (3, 4), (11 / 3, -4)], vel, ".", .3)


def saw(s, player, a, b, floor, vel, figure=(0, 0, 1, 2, 1, 0, 0, 0, 1, 2, 1, 2), lift=10):
    s.drive(player, a, s.ch(a, b), floor, list(figure), vel, step=T, accents=(0, 3, 6, 9), lift=lift)


VOICES = set(CHAIRS) | {"Crowd", "Body"}
CREWMEN = {"stomp", "clapcrowd", "hey", "ohshout", "oi", "ugh", "ey", "heycrowd", "argh", "swell"}


def holes(s, windows):
    note, hit = s.note, s.hit

    def quiet_note(player, beat, dur, pitch, vel=84, art="", **more):
        if more.get("role") != "lead" and player not in VOICES:
            if any(a - 1e-4 <= beat < b - 1e-4 for a, b in windows):
                return
            dur = min([a - beat for a, _ in windows if beat < a < beat + dur] + [dur])
        note(player, beat, dur, pitch, vel, art, **more)

    def quiet_hit(name, beat, *rest, **more):
        if name in CREWMEN or not any(a - 1e-4 <= beat < b - 1e-4 for a, b in windows):
            hit(name, beat, *rest, **more)

    s.note, s.hit = quiet_note, quiet_hit


def yoho(s, bars, vel):
    for bar in bars:
        for at, d, lift in ((5 / 3, .3, -4), (2, .62, 4), (8 / 3, .3, -2)):
            s.stab(["Bass voices", "Tenors", "Tenors"], bar * 4 + at, s.chord_at(bar * 4 + at + .01)["name"], 45, 67, d, vel + lift, "o>")


def harbour(s):
    s.part = "harbour"
    s.lead((1, 4), [("Solo violin", 0, 1), ("Tin whistle", 1, -4), ("Mandolin", 0, -3)], vel=88)
    boots(s, (0, 4), .84, clap=False)
    s.beatbox("clapcrowd", (1, 4), "...6.....6..", step=T)
    s.beatbox("framebig", (1, 4), "6....45....4", step=T)
    s.beatbox("framesmall", (2, 4), "..34.3..34.4", step=T)
    s.hit("gull", .5, 60)
    s.hit("gull", 2.5, 48, rate=1.12)
    s.note("Tubular bells", 0, 1, 76, 62)
    s.note("Tubular bells", 2 / 3, 2, 76, 54)
    s.pad(["Celli", "Violas"], 0, s.ch(0, 4), 45, 59, 46, swell=14)
    oompah(s, 1, 4, 76)
    squeeze(s, 2, 4, 66)
    chop(s, 1, 4, 66)
    men(s, 6, "Am", "hey", 84)
    men(s, 7, "Am", "ho", 86)
    men(s, 11, "G", "hey", 88)
    men(s, 15, "E7", "hey", 98)
    s.runup([("Violins I", 0), ("Flute", 1)], 16, "A B C D E F G", 64, 81, step=T / 2, vel=66, to=92)
    s.hit("swell", 16, 72, 3, at_peak=True)


def deck(s):
    s.part = "deck"
    s.lead((4, 12), [("Solo violin", 0, 2), ("Tin whistle", 1, -3), ("Mandolin", 0, 0), ("Violins I", 0, -8)], vel=93)
    boots(s, (4, 12))
    bodhran(s, (4, 12), .95)
    s.beatbox("shakdn", (4, 12), "5.35.35.35.3", step=T)
    s.beatbox("tamb", (8, 12), "...5.....5.3", step=T)
    s.hit("crash", 16, 92)
    s.hit("boom", 16, 90)
    oompah(s, 4, 12, 84)
    squeeze(s, 4, 12, 72)
    chop(s, 4, 12, 72)
    s.line("Horns", 5, "mf r/2 D4>/2/3 B3/1/3 G3/1 | r/4 | r/2 E4>/2/3 D4/1/3 B3/1", vel=80)
    s.line("Bassoon", 4, "mf A2/2/3 E3/1/3 A3/1 C4/2/3 B3/1/3 A3/1 | G2/1 B2/2/3 D3/1/3 G3/1 B3/1 | A2/2/3 E3/1/3 A3/1 C4/2/3 B3/1/3 A3/1 | E3/1 G3/2/3 B3/1/3 E3/1 G3/1", vel=70)
    s.pad(["Celli", "Violas", "Violins II"], 8, s.ch(8, 12), 48, 65, 64, swell=14)
    saw(s, "Violas", 8, 12, 53, 62)
    s.line("Horns", 8, "mf r/1 F3/2/3 G3/1/3 A3/1 C4/1 | r/1 G3/2/3 A3/1/3 C4/1 G3/1 | r/1 G3/2/3 A3/1/3 B3/1 D4/1 | < E4/2 C4>/1 r/1", vel=78)
    for beat, name in ((16, "A2"), (24, "A2"), (32, "F2"), (36, "C3"), (40, "G2"), (44, "E2"), (46, "A2")):
        s.timpani(beat, name, 86)
    for bar in (5, 7):
        men(s, bar * 4 + 2, s.chart[bar], "hey", 96)
        men(s, bar * 4 + 3, s.chart[bar], "ho", 94)
    men(s, 47, "Am", "hey", 104)
    s.rip("horns", 48, "A4", 88)
    s.runup([("Violins I", 0), ("Violins II", 0)], 48, "A Bb C D E F G", 65, 81, step=T / 2, vel=64, to=94)
    s.hit("swell", 48, 80, 3, at_peak=True)


def crew(s):
    s.part = "crew"
    s.lead((12, 20), [("Trumpets", 0, 2), ("Violins I", 0, -2), ("Mandolin", 0, 0)], vel=95)
    s.pad(["Celli", "Violas", "Violins II"], 12, s.ch(12, 20), 48, 67, 74)
    s.choir(12, s.ch(12, 20), 70, "o", low=55, high=70, swell=8, chairs=("Sopranos", "Altos"))
    yoho(s, (12, 14, 16, 18), 98)
    s.bass([("Basses", 28, 0), ("Tuba", 34, -4)], 12, s.ch(12, 20), [(0, .9), (2, .9), (11 / 3, T)], 88, walk=(1,))
    s.bass([("Upright bass", 28, 0)], 12, s.ch(12, 20), [(0, .9), (2, .9), (11 / 3, T)], 84, walk=(1,))
    boots(s, (12, 20), 1.04)
    bodhran(s, (12, 20))
    s.kit((12, 20), step=T, kick="7....47.....", hat="6.36.36.36.3")
    s.kit((19, 20), step=T, snare=".........667")
    s.beatbox("tamb", (12, 20), "...6.....6.4", step=T)
    squeeze(s, 12, 20, 66)
    chop(s, 12, 20, 70)
    saw(s, "Celli", 12, 20, 43, 74, (0, 0, 0, 1, 0, 0, 2, 0, 0, 1, 0, 2))
    s.line("Horns", 12, """f r/1 C4/2/3 D4/1/3 F4/1 C4/1 | r/1 E4/2/3 D4/1/3 C4/1 G4>/1 | r/1 B3/2/3 C4/1/3 D4/1 G3/1 | A3/1 C4/2/3 D4/1/3 E4>/1 A3>/1 |
           r/1 C4/2/3 D4/1/3 F4/1 C4/1 | E4/1 G4/2/3 E4/1/3 G4/1 C4/1 | < D4/1 F4/2/3 D4/1/3 G#3/1 B3/1 | A3>/2 r/2 ff""", vel=84)
    s.line("Flute", 13, "mf r/3 C6/1/3 D6/1/3 E6/1/3 | D6./1/3 r/11/3 | r/2 E6/1/3 D6/1/3 C6/1/3 A5./1/3 r/2/3", vel=78, octave=0)
    s.line("Tin whistle", 19, "f r/2 E6/1/3 D6/1/3 C6/1/3 B5/1/3 G5/1/3 E5/1/3", vel=80)
    for beat, name in ((48, "F2"), (52, "C3"), (56, "G2"), (60, "A2"), (64, "F2"), (68, "C3"), (72, "D3"), (74, "E2"), (76, "A2")):
        s.timpani(beat, name, 94)
    for beat, vel in ((48, 104), (64, 108)):
        s.hit("crash", beat, vel)
        s.hit("boom", beat, 100)
        s.hit("taiko", beat, 96, crew=3)
    men(s, 55, "C", "hey", 100, 48, 67)
    men(s, 62, "Am", "hey", 102, 48, 67)
    men(s, 63, "Am", "ho", 102, 48, 67)
    men(s, 78, "Am", "hey", 104, 48, 67)
    men(s, 79, "Am", "ho", 104, 48, 67)
    s.fill(78, "f . l h s sk", step=T, vel=.9)


def kegs(s):
    s.part = "barrels"
    s.lead((20, 24), [("Solo violin", 0, 2), ("Mandolin", 0, 0), ("Xylophone", 0, -6)], vel=94, kinds={""})
    s.lead((20, 24), [("Xylophone", 0, 0), ("Trumpets", 0, -4, "."), ("Marimba", 0, -2)], vel=96, kinds={"drum"})
    s.lead((24, 26), [("Xylophone", 0, 0), ("Solo violin", 0, 0), ("Piccolo", 1, -8)], vel=94)
    s.lead((26, 27), [("Trumpets", 0, 2), ("Violins I", 0, 0), ("Xylophone", 0, -4)], vel=100)
    s.lead((27, 28), [("Trumpets", 0, 0), ("Violins I", 0, 0)], vel=94, shape=(0, 10))
    s.hit("crash", 80, 98)
    for bar in (20, 22):
        s.beatbox("stomp", (bar, bar + 1), "8.....7.....", step=T, crew=4)
        s.beatbox("clapcrowd", (bar, bar + 1), "...7.....7.7", step=T)
        s.beatbox("tomstickhi", (bar, bar + 1), "..4..5..4.56", step=T)
        s.beatbox("framebig", (bar, bar + 1), "7....46....4", step=T)
        oompah(s, bar, bar + 1, 82)
        squeeze(s, bar, bar + 1, 70)
        chop(s, bar, bar + 1, 72)
    for bar, notes in ((21, ("A2", "E3", "A2", "E3")), (23, ("G2", "D3", "G2", "D3"))):
        for i, n in enumerate(notes):
            beat = bar * 4 + i
            s.timpani(beat, n, 100 + 2 * i)
            s.hit("tomsticklo", beat, 98, crew=2)
            s.hit("logdrum", beat, 100)
            s.hit("djembe", beat + T, 60)
            s.hit("logdrumhi", beat + 2 / 3, 72)
        s.bass([("Tuba", 34, 0), ("Basses", 28, 0)], bar, s.ch(bar, bar + 1), [(0, .5), (1, .5), (2, .5), (3, .5)], 92, walk=(1, 3))
        s.comp(["Trombones", "Trombones", "Horns"], bar, s.ch(bar, bar + 1), 45, 62, [0, 1, 2, 3], 88, ".", .4)
        men(s, bar * 4 + 3, s.chart[bar], "hey", 98)
    for beat, chord in ((96, "F"), (100, "C")):
        s.hit("taiko", beat, 88, crew=2)
        s.hit("choke", beat + 2, 88)
        s.stab(["Trombones", "Trombones", "Horns", "Horns"], beat + 2, chord, 45, 65, .5, 96)
        s.stab(["Trombones", "Trombones", "Horns", "Horns"], beat + 3, chord, 45, 65, .5, 92)
        s.shout("hey", beat + 3, 92)
    saw(s, "Violas", 24, 26, 53, 74)
    saw(s, "Celli", 24, 26, 41, 78, (0, None, 0, 1, None, 0, 2, None, 1, 2, None, 1))
    s.bass([("Upright bass", 28, 0), ("Basses", 28, -2)], 24, s.ch(24, 26), [(0, .8), (1, .5), (2, .8), (3, .8)], 86, walk=(1, 3))
    s.beatbox("washboard", (24, 26), "6.36.36.36.3", step=T)
    s.kit((24, 26), step=T, kick="7.....7..7..", snare="......7..7.4")
    s.arpeggio("Harp", 24, s.ch(24, 26), 48, 64, T, [0, 1, 2, 3, 2, 1], 66)
    for beat, low in ((104, 38), (105, 41), (106, 45)):
        s.stab(["Tuba", "Trombones", "Trombones", "Horns", "Horns"], beat, "Dm", low, 67, .45, 102, ".^")
        s.stab(["Celli", "Violas", "Violins II"], beat, "Dm", 50, 69, .4, 98, ".^")
        s.shout_choir(beat, "Dm", 98, low=50, high=74)
        s.hit("crash", beat, 100)
        s.hit("taiko", beat, 104, crew=3)
        s.timpani(beat, "D3", 104)
        s.hit("tomstickhi", beat, 90)
    men(s, 107, "Dm", "hey", 106)
    s.pad(["Celli", "Violas", "Violins II"], 27, s.ch(27, 28), 47, 68, art="~", curve=[(0, 62), (4, 104)])
    s.pad(["Trombones", "Trombones", "Horns", "Horns"], 27, s.ch(27, 28), 44, 68, curve=[(0, 56), (4, 100)])
    s.bass([("Basses", 28, 0), ("Tuba", 34, -2)], 27, s.ch(27, 28), [(0, 3.8)], 86, "")
    s.beatbox("tomsticklo", (27, 28), "7..5..6.6777", step=T, shape=(.8, 1.1))
    s.beatbox("clapcrowd", (27, 28), "6..6..7..7..", step=T, shape=(.8, 1.1))
    s.roll(109, 3, (32, 98))
    s.hit("swell", 112, 84, 4, at_peak=True)


def rise(s):
    s.part = "rise"
    s.lead((28, 30), [("English horn", 0, 2), ("Horns", 0, -2), ("Violins I", 0, -4)], vel=88)
    s.hit("tamtam", 112, 62)
    s.hit("boom", 112, 104)
    s.hit("bdrum", 112, 96)
    s.thunder(112, 8, "A2", 48, 104)
    s.cluster(["Violins II", "Violas"], 112, 8, 57, 60, 44, 92)
    s.line("Tuba", 28, "pp < A1/1 Bb1/1 B1/1 C2/1 | C#2/2/3 D2/2/3 Eb2/2/3 E2/2/3 F2/2/3 G2/2/3 ff", vel=60, role="fill")
    s.line("Trombones", 28, "pp < A2/1 Bb2/1 B2/1 C3/1 | C#3/2/3 D3/2/3 Eb3/2/3 E3/2/3 F3/2/3 G3/2/3 ff", vel=60, role="fill")
    s.line("Contrabassoon", 28, "p < A1/1 Bb1/1 B1/1 C2/1 | C#2/2/3 D2/2/3 Eb2/2/3 E2/2/3 F2/2/3 G2/2/3 ff", vel=70, role="fill")
    s.hit("guiro", 113, 62, rate=.42)
    s.hit("stomp", 114, 60, crew=2)
    s.shout("ugh", 113, 78)
    s.shout("ugh", 115, 84)
    s.hit("stomp", 116, 84, crew=3)
    s.hit("taiko", 116, 88, crew=2)
    s.hit("tomsticklo", 116, 92)
    s.hit("stomp", 118, 74, crew=3)
    s.hit("gull", 115, 56, rate=.8)
    s.shout("argh", 119, 100)
    s.hit("surge", 120, 74, 4, at_peak=True)
    s.rip("trombones", 120, "A3", 96)
    s.rip("tuba", 120, "A2", 96)


def slam(s, beat, chord, name, vel=1.0):
    s.hit("taiko", beat, 112 * vel, crew=4)
    s.hit("boom", beat, 110 * vel)
    s.hit("obass", beat, 104 * vel)
    s.hit("crash", beat, 96 * vel)
    s.hit("clashbig", beat, 78 * vel)
    s.timpani(beat, name + "2", 108 * vel)
    s.stab(["Tuba", "Trombones", "Trombones", "Horns", "Horns"], beat, chord, 33, 62, .7, 106 * vel, "^")
    s.stab(["Celli", "Violas"], beat, chord, 45, 60, .6, 98 * vel, "^")


def kraken(s):
    s.part = "kraken"
    s.lead((30, 34), [("Trumpets", 0, 2), ("Violins I", 1, -3), ("Xylophone", 0, -8)], vel=99)
    s.lead((34, 36), [("Trumpets", 0, 0), ("Violins I", 0, 0), ("Accordion", 0, -6)], vel=99)
    s.lead((36, 38), [("Trumpets", 0, 3), ("Violins I", 0, 2), ("Xylophone", 0, -4)], vel=102)
    for beat, chord, name in SLAMS:
        slam(s, beat, chord, name, 1.0 if beat < 136 else .94)
    s.line("Tuba", 30, """ff r/1 E2/2/3 G2/1/3 A2/2/3 G2/1/3 E2/1 | r/1 D2/2/3 F2/1/3 Bb2>/2/3 F2/1/3 D2/1 |
           r/1 E2/2/3 G2/1/3 A2/2/3 G2/1/3 E2/1 | r/1 G#2/2/3 B2/1/3 D3>/2/3 B2/1/3 G#2/1""", vel=100, role="harmony")
    s.line("Trombones", 30, """ff r/1 E3/2/3 G3/1/3 A3/2/3 G3/1/3 E3/1 | r/1 D3/2/3 F3/1/3 Bb3>/2/3 F3/1/3 D3/1 |
           r/1 E3/2/3 G3/1/3 A3/2/3 G3/1/3 E3/1 | r/1 G#3/2/3 B3/1/3 D4>/2/3 B3/1/3 G#3/1""", vel=96, role="harmony")
    s.bass([("Basses", 28, 0), ("Contrabassoon", 28, -4)], 30, s.ch(30, 34), [(0, 1), (2, .6), (3, .6)], 92)
    s.bass([("Basses", 28, 0), ("Tuba", 34, 0)], 34, s.ch(34, 36), [(0, 1), (2, .6), (3, .6), (11 / 3, T)], 94, walk=(1,))
    saw(s, "Violas", 30, 36, 53, 82)
    saw(s, "Celli", 30, 36, 41, 84, (0, 0, 0, 0, 0, 0, 1, 1, 1, 2, 2, 1))
    s.beatbox("taikostick", (30, 36), "..4..57..5.6", step=T, crew=3)
    s.beatbox("stomp", (30, 36), "...7..7..7..", step=T, crew=4)
    s.beatbox("clapcrowd", (30, 36), "...6.....7.5", step=T)
    s.beatbox("tamb", (30, 36), "..4..4..4..5", step=T)
    s.choir(34, s.ch(34, 36), 100, low=48, high=74)
    s.pad(["Horns", "Horns"], 34, s.ch(34, 36), 53, 65, 88)
    for bar in (31, 33):
        men(s, bar * 4 + 1, s.chart[bar], "ho", 100, 48, 67)
    s.rip("horns", 126, "F4", 96)
    s.rip("horns", 134, "G#4", 96)
    s.fall(131, "E4", 96)
    s.gliss("Harp", 125, 1, "Bb C D Eb F G A", 58, 82, 78)
    s.gliss("Harp", 133, 1, "E F# G# A B C# D", 58, 82, 78)
    s.line("Piccolo", 32, "ff r/3 A6/1/6 B6/1/6 A6/1/6 G6/1/6 F6/1/6 E6/1/6", vel=84)
    s.thunder(130, 2, "A2", 60, 92)
    men(s, 143, "C", "hey", 108, 48, 67)
    for beat, chord, low in ((144, "Dm", 38), (145, "Dm", 41), (146, "Dm", 45), (148, "E7", 40), (149, "E7", 44)):
        s.stab(["Tuba", "Trombones", "Trombones", "Horns", "Horns"], beat, chord, low, 67, .5, 106, ".^")
        s.stab(["Celli", "Violas", "Violins II"], beat, chord, 50, 69, .45, 102, ".^")
        s.shout_choir(beat, chord, 104, low=50, high=74)
        s.hit("taiko", beat, 110, crew=3)
        s.hit("crash", beat, 104)
        s.hit("whip", beat, 92)
        s.hit("tomstickhi", beat + 1 / 6, 70)
        s.hit("tomsticklo", beat + 1 / 3, 78)
    s.timpani(144, "D3", 108)
    s.timpani(145, "D3", 104)
    s.timpani(146, "A2", 108)
    s.timpani(148, "E2", 108)
    s.timpani(149, "E3", 112)
    s.bass([("Basses", 28, 0)], 36, s.ch(36, 37), [(0, .5), (1, .5), (2, .5), (3, .8)], 98)
    s.bass([("Basses", 28, 0)], 37, s.ch(37, 38), [(0, .5), (1, .7)], 102)
    s.roll(147, 1, (60, 104))
    s.hit("boom", 149, 116)
    s.hit("tamtam", 149, 96)
    s.hit("quake", 149, 92)
    s.thunder(149, 4, "E2", 100, 30)


def calm(s):
    s.part = "calm"
    s.lead((38, 43), [("Tin whistle", 0, 0), ("Harp", 0, 0)], vel=76)
    s.lead((43, 44), [("Solo violin", 0, 0), ("Horns", 0, -2), ("Mandolin", 0, 0), ("Violins I", 0, 0)], vel=90, shape=(-8, 14))
    s.pad(["Celli", "Violas", "Violins II"], 38, s.ch(38, 43), 48, 66, curve=[(0, 38), (12, 46), (20, 36)])
    s.pad(["Bass voices", "Tenors"], 40, s.ch(40, 43), 45, 62, art="u", curve=[(0, 36), (6, 50), (12, 34)])
    s.note("Basses", 152, 8, 36, 40)
    s.note("Mandolin", 159, 1, 72, 60)
    s.note("Mandolin", 159 + 2 / 3, T, 76, 54)
    s.line("Mandolin", 41, "mp r/1 G4/2/3 B4/2/3 D5/2/3 G5/1", vel=62)
    s.note("Tubular bells", 154, 4, 76, 40)
    s.note("Tubular bells", 165, 4, 74, 40)
    s.note("Harp", 160, 3, 53, 50)
    s.note("Harp", 160 + 2 / 3, 3, 60, 46)
    s.note("Harp", 164, 3, 55, 48)
    for beat, vel, rate in ((153, 52, .38), (157.5, 44, .5), (162.7, 50, .34), (167.3, 46, .45), (170.5, 56, .32)):
        s.hit("guiro", beat, vel, rate=rate)
    for beat in (156, 164, 171):
        s.hit("surge", beat, 34, 3.5, at_peak=True)
    s.hit("gull", 161, 40, rate=.9)
    s.hit("halfstomp", 169, 42)
    s.note("Tuba", 172, 3.6, 30 + 12, 70, to=104)
    s.note("Contrabassoon", 172, 3.6, 30, 84, to=104)
    s.note("Basses", 172, 3.6, 30, 84, to=104)
    s.hit("boom", 172, 112)
    s.hit("quake", 172, 88)
    s.timpani(172, "F#2", 100)
    s.hit("taiko", 172, 92, crew=3)
    s.thunder(173, 3, "F#2", 46, 108)
    s.pad(["Violas", "Violins II"], 43, s.ch(43, 44), 52, 64, art="~", curve=[(0, 30), (1.4, 40), (4, 104)])
    s.pad(["Trombones", "Horns", "Horns"], 43, s.ch(43, 44), 46, 64, curve=[(0, 26), (1.6, 40), (4, 102)])
    s.choir(43, s.ch(43, 44), low=46, high=66, curve=[(0, 26), (1.6, 40), (4, 104)])
    s.beatbox("stomp", (43, 44), "......7..7.7", step=T, crew=4)
    s.beatbox("clapcrowd", (43, 44), ".........7.7", step=T)
    s.hit("swell", 176, 100, 4, at_peak=True)
    s.runup([("Violins I", 0), ("Flute", 1)], 176, "B C# D E F# G A#", 64, 83, step=1 / 8, vel=60, to=104)
    s.rip("horns", 176, "F#4", 98)
    s.rip("trombones", 176, "B3", 94)


def big(s, beat, chord, name, vel=1.0):
    s.hit("crash", beat, 112 * vel)
    s.hit("clashbig", beat, 88 * vel)
    s.hit("boom", beat, 110 * vel)
    s.hit("taiko", beat, 108 * vel, crew=4)
    s.timpani(beat, name, 106 * vel)


def storm(s, a, b, vel=1.0):
    boots(s, (a, b), 1.08 * vel)
    s.kit((a, b), step=T, vel=vel, kick="8....58....4", snare="...8..3..8.3", hat="6.46.46.46.4")
    s.beatbox("tamb", (a, b), "..4..5..4..6", step=T, vel=vel)
    s.beatbox("taikostick", (a, b), "6.46.46.4666", step=T, crew=2, vel=vel)


def back(s):
    s.part = "return"
    s.lead((44, 50), [("Trumpets", 0, 2), ("Violins I", 1, -2), ("Tin whistle", 1, -5)], vel=99, kinds={""})
    s.lead((47, 48), [("Xylophone", 0, 2), ("Trumpets", 0, 0, "."), ("Marimba", 0, 0), ("Piccolo", 0, -8)], vel=101)
    s.lead((50, 52), [("Xylophone", 0, 0), ("Violins I", 0, 0), ("Trumpets", 0, 0)], vel=100)
    storm(s, 44, 47, .95)
    storm(s, 48, 51, .97)
    boots(s, (51, 52), 1.08)
    s.choir(44, s.ch(44, 52), 90, low=47, high=74, swell=8)
    s.pad(["Celli", "Violas", "Violins II"], 44, s.ch(44, 52), 48, 68, 80)
    s.pad(["Trombones", "Trombones"], 44, s.ch(44, 52), 47, 60, 86)
    saw(s, "Violas", 44, 52, 54, 84)
    s.line("Horns", 44, """ff r/1 F#4/2/3 E4/1/3 D4/1 F#4/1 | E4/1 C#4/1 E4>/2/3 F#4/1/3 A4>/1 | r/1 F#4/2/3 E4/1/3 D4/1 B3/1 | C#4/1 A3/1 F#4/1 C#4/1 |
           r/1 D4/2/3 E4/1/3 G4/1 D4/1 | r/1 F#4/2/3 E4/1/3 D4/1 A3/1 | C#4/1 E4/1 A4>/1 E4>/1 | < C#4/1 A#3/1 D4>/1 F#4>/1 fff""", vel=98)
    s.bass([("Basses", 28, 0), ("Tuba", 34, 0), ("Bass guitar", 28, -5)], 44, s.ch(44, 52), [(0, .9), (5 / 3, T), (2, .9), (3, .6), (11 / 3, T)], 98, walk=(2,))
    big(s, 176, "Bm", "B2")
    big(s, 192, "G", "G2", .97)
    for beat, name in ((180, "A2"), (184, "B2"), (196, "D3"), (200, "A2"), (204, "F#2"), (206, "B2")):
        s.timpani(beat, name, 100)
        s.hit("taiko", beat, 96, crew=2)
    for i, n in enumerate(("F#2", "C#3", "F#2", "C#3")):
        beat = 188 + i
        s.timpani(beat, n, 106 + 2 * i)
        s.hit("tomsticklo", beat, 104, crew=2)
        s.hit("logdrum", beat, 106)
        s.hit("taiko", beat, 92, crew=2)
        s.hit("logdrumhi", beat + 2 / 3, 78)
        s.stab(["Tuba", "Trombones", "Trombones", "Horns"], beat, "F#m", 42, 62, .45, 98, ".^")
    for beat, word in ((182, "hey"), (183, "ho"), (191, "hey"), (207, "hey")):
        s.shout(word, beat, 106)
        s.shout_choir(beat, s.chord_at(beat + .01)["name"], 106, vowel="o" if word == "ho" else "", low=48, high=72)
    s.hit("choke", 202, 100)
    s.hit("choke", 203, 100)
    s.line("Piccolo", 45, "f r/2 E6./1/3 F#6./1/3 G6./1/3 A6./1 | r/4 | r/4 | r/3 D6./1/3 E6./1/3 F#6./1/3 | G6./1/3 r/8/3 A6./1/3 G6./1/3 E6./1/3", vel=84)
    s.fill(206, "f . l h s sk", step=T, vel=1.0)
    s.hit("swell", 208, 96, 3, at_peak=True)
    s.rip("horns", 208, "D5", 98)
    s.runup([("Violins I", 0), ("Violins II", 0)], 208, "B C# D E F# G A", 67, 86, step=T / 2, vel=70, to=104)


def feast(s):
    s.part = "feast"
    s.lead((52, 58), [("Trumpets", 0, 3), ("Violins I", 1, -1), ("Accordion", 0, -6), ("Glockenspiel", 1, -12)], vel=105)
    big(s, 208, "G", "G2", 1.03)
    storm(s, 52, 56, 1.08)
    s.choir(52, s.ch(52, 56), 106, low=50, high=77)
    s.pad(["Celli", "Violas", "Violins II"], 52, s.ch(52, 56), 48, 69, 92)
    s.pad(["Trombones", "Trombones"], 52, s.ch(52, 56), 47, 62, 92)
    saw(s, "Violas", 52, 56, 54, 88)
    s.line("Horns", 52, "ff r/1 D4/2/3 E4/1/3 G4/1 D4/1 | r/1 F#4/2/3 E4/1/3 D4/1 A4>/1 | r/1 C#4/2/3 D4/1/3 E4/1 A3/1 | B3/2/3 D4/2/3 F#4/2/3 B4>/1 r/1", vel=102)
    s.bass([("Basses", 28, 0), ("Tuba", 34, 0), ("Bass guitar", 28, -5)], 52, s.ch(52, 56), [(0, .9), (5 / 3, T), (2, .9), (3, .6), (11 / 3, T)], 100, walk=(2,))
    for beat, name in ((212, "D3"), (216, "A2"), (220, "B2")):
        s.timpani(beat, name, 104)
        s.hit("taiko", beat, 100, crew=2)
    s.shout("hey", 215, 108)
    s.shout("ho", 219, 100)
    s.shout("hey", 223, 108)
    s.hit("crash", 216, 100)
    for i, (chord, low, name) in enumerate((("G", 43, "G2"), ("G", 47, "D3"), ("A", 45, "A2"), ("A", 49, "E3"))):
        beat = 224 + i
        s.stab(["Tuba", "Trombones", "Trombones", "Horns", "Horns"], beat, chord, low - (12 if i % 2 == 0 else 0), 69, .45, 106, ".^")
        s.stab(["Celli", "Violas", "Violins II"], beat, chord, 50, 71, .4, 102, ".^")
        s.shout_choir(beat, chord, 106, low=52, high=77)
        s.hit("taiko", beat, 108, crew=3)
        s.timpani(beat, name, 108)
        if i < 3:
            s.hit("crash", beat, 106)
        s.hit("clapcrowd", beat + 2 / 3, 86)
        s.hit("stomp", beat + 2 / 3, 86, crew=3)
    s.bass([("Basses", 28, 0)], 56, s.ch(56, 57), [(0, .5), (1, .5), (2, .5), (3, .5)], 100)
    s.bass([("Basses", 28, 0), ("Tuba", 34, 0)], 57, s.ch(57, 58), [(0, 3.9)], 96, "")
    s.pad(["Celli", "Violas", "Violins II"], 57, s.ch(57, 58), 48, 69, art="~", curve=[(0, 80), (4, 110)])
    s.pad(["Trombones", "Trombones", "Horns", "Horns"], 57, s.ch(57, 58), 46, 68, curve=[(0, 76), (4, 108)])
    s.choir(57, s.ch(57, 58), low=50, high=74, curve=[(0, 80), (4, 112)])
    s.thunder(228, 4, "F#2", 66, 110)
    s.roll(229, 3, (44, 104))
    s.beatbox("stomp", (57, 58), "7..7..7..888", step=T, crew=4)
    s.beatbox("clapcrowd", (57, 58), "7..7..7..888", step=T)
    s.hit("swell", 232, 104, 4, at_peak=True)
    s.runup([("Violins II", 0), ("Flute", 1)], 232, "B C# D# E F# G# A#", 63, 83, step=1 / 6, vel=70, to=108)


def end(s):
    s.part = "end"
    s.lead((58, 60), [("Trumpets", 0, 4), ("Violins I", 1, 0), ("Tin whistle", 1, -4), ("Xylophone", 0, -4)], vel=104)
    s.lead((60, 61), [("Trumpets", 0, 4), ("Violins I", 1, 0), ("Glockenspiel", 1, -8)], vel=106)
    big(s, 232, "B", "B2", 1.04)
    for name, octave, lift in (("Horns", -1, 0), ("Trombones", -1, 0), ("Tuba", -2, 0), ("Celli", -1, 0), ("Violas", 0, -4), ("Basses", -2, 0)):
        for at, d, p in SWAGGER:
            p = p + 1 if p == 3 else p
            s.note(name, 232 + at, d, 71 + p + 12 * octave, 100 + lift, ">" if at in (0, 1) else "")
    for at, d, p in SWAGGER:
        s.hit("taiko", 232 + at, 100, crew=2)
        s.hit("tomstickhi", 232 + at, 88)
        if at in (0, 1, 2, 3):
            s.hit("stomp", 232 + at, 108, crew=4)
            s.hit("clapcrowd", 232 + at, 96)
    s.timpani(233, "B3", 100)
    s.timpani(234, "F#2", 100)
    s.timpani(235, "F#2", 100)
    for beat, vel in ((236, 1.05), (240, 1.12)):
        big(s, beat, "B", "B2", vel)
        s.stab(["Tuba", "Trombones", "Trombones", "Horns", "Horns"], beat, "B", 35, 66, .5 if beat == 236 else 2.6, 110, ".^" if beat == 236 else "^")
        s.stab(["Celli", "Violas", "Violins II"], beat, "B", 47, 69, .5 if beat == 236 else 2.6, 106, ".^" if beat == 236 else "^")
        s.note("Basses", beat, .5 if beat == 236 else 2.6, 35, 106, "^")
        s.shout("hey", beat, 112)
    s.shout_choir(236, "B", 112, low=54, high=78)
    s.stab(["Organ"] * 4, 240, "B", 47, 71, 2.4, 92, "")
    s.hit("bdrum", 240, 112)
    s.hit("obass", 240, 108)
    s.hit("clapcrowd", 240, 108)
    s.hit("stomp", 240, 112, crew=4)
    s.stab(list(CHAIRS)[::-1], 240, "B", 54, 78, 2.4, 110, "^")
    s.note("Contrabassoon", 237 + 2 / 3, T, 30, 104, ".")
    s.note("Tuba", 237 + 2 / 3, T, 42, 96, ".")
    s.note("Contrabassoon", 238, .8, 35, 108, "^")
    s.note("Tuba", 238, .8, 35, 100, "^")
    s.hit("squeaker", 239, 90)
    s.hit("swell", 240, 90, 1.6, at_peak=True)
    s.thunder(240, 3, "B2", 104, 50)
    s.note("Tubular bells", 240, 3, 71, 100)
    s.note("Tubular bells", 240 + 2 / 3, 3, 71, 84)
    s.gliss("Harp", 240, 1.5, "B D# F#", 47, 95, 86)
