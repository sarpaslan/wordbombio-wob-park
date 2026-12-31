import songs_d_score as sd
from songs_d_band import chord

SEED = 19
LEVELS = {"Slides": 6, "Crowd": 6, "Body": 3, "Log drums": 1, "Hand drums": 1}
ROOMS = {"Vibraphone": 5, "Ocarina": 3, "Recorder": 3}
MIX = {}
CLAVE = [(0, .75), (.75, .75), (1.5, 1), (2.5, .5), (3, .5), (3.5, .5)]
GALLOP = [3, None, 0, 1, 2, None, 0, 1, 3, None, 0, 1, 2, None, 4, 2]
RACE = [3, 0, 1, 2, 0, 1, 3, 0, 1, 0, 2, 1, 3, 1, 2, 1]
SWING = [("", 3, 76), ("", .5, 74), ("", .5, 76)]


def call(t, bar, notes, kind=""):
    for (at, length), midi in zip(CLAVE, notes):
        if midi:
            t.add(bar * 4 + at, length, midi, kind)


def carry(t, bar, top, tail, kind, length=3):
    t.add(bar * 4, length, top, kind)
    t.row(bar * 4 + 3, .5, tail)


def melody():
    t = sd.Lead()
    t.row(6, .5, [76, 79])
    t.add(7, 1, 81)
    t.add(8, .75, 69)
    t.add(8.75, .75, 81)
    t.add(9.5, 1.5, 76)
    t.row(14.5, .5, [72, 74, 72])
    call(t, 4, [69, 81, 76, 72, 74, 72])
    t.add(22, 1, 69, "tile")
    call(t, 6, [69, 81, 77, 72, 74, 72])
    t.add(30, 1, 71, "tile")
    call(t, 8, [69, 81, 76, 72, 74, 72])
    t.add(38, 1, 72, "tile")
    call(t, 10, [71, 80, 76, 72, 74, 71])
    t.row(44.5, .5, [64, 65, 68, 69, 71, 72, 74], "step")
    carry(t, 12, 76, [74, 76], "ride")
    carry(t, 13, 77, [76, 79], "ride")
    t.add(56, 3.5, 81, "ride")
    call(t, 16, [69, 81, 76, 72, 74, 72])
    t.row(70.5, .5, [72, 74, 76])
    call(t, 18, [69, 81, 77, 72, 74, 72])
    t.row(78.5, .5, [72, 76, 77])
    call(t, 20, [69, 81, 77, 74, 76, 74])
    t.row(86.5, .5, [77, 79, 80])
    call(t, 22, [71, 83, 80, 76, 77, 76])
    t.row(92, 1, [76, 80, 83], "burst", .75)
    carry(t, 24, 76, [74, 76], "ride")
    carry(t, 25, 77, [76, 79], "glide")
    carry(t, 26, 81, [79, 81], "ride")
    carry(t, 27, 83, [81, 83], "glide")
    call(t, 28, [72, 84, 79, 76, 77, 76])
    t.row(116, .5, [81, 79, 77, 76, 74, 72, 70, 69], "step")
    call(t, 30, [69, 81, 77, 74, 76, 74])
    t.row(124, .5, [71, 72, 74, 76, 77, 80, 81, 83], "step")
    t.row(128, 2, [72, 75, 76, 80], "pipe")
    t.add(136, 3.5, 84, "glide")
    t.row(140, .5, [80, 77, 74, 71, 68])
    t.add(144, 1.5, 69)
    t.add(145.5, 1.5, 81)
    t.add(147, 1.5, 76)
    t.add(148.5, 1.5, 72)
    t.row(150, 1, [74, 72])
    t.add(152, 1.5, 69)
    t.add(153.5, 1.5, 81, "tile")
    t.add(155, 1.5, 77)
    t.add(156.5, 1.5, 72, "tile")
    t.row(158, 1, [74, 71])
    t.row(160.5, 1, [76, 72, 69, 72], "drum", .5)
    t.row(165, 2, [76, 79], "drum", 1)
    t.row(169, 2, [81, 79], "drum", 1)
    t.row(172.5, 1, [78, 80, 82], "drum", .5)
    call(t, 44, [71, 83, 78, 74, 76, 74])
    call(t, 45, [71, 83, 78, 74, 76, 71])
    call(t, 46, [71, 83, 79, 74, 76, 74])
    call(t, 47, [71, 83, 79, 76, 78, 76])
    call(t, 48, [73, 82, 78, 74, 76, 74])
    t.row(196, .5, [73, 74, 76, 78, 79, 82, 83, 85], "step")
    call(t, 50, [71, 83, 78, 74, 76, 74])
    t.row(204, 1, [78, 81, 85], "burst", .75)
    carry(t, 52, 78, [76, 78], "ride")
    carry(t, 53, 79, [78, 81], "glide")
    carry(t, 54, 83, [81, 83], "ride")
    carry(t, 55, 85, [82, 85], "glide")
    call(t, 56, [71, 83, 78, 74, 76, 74])
    t.add(228, .75, 71)
    t.add(228.75, .75, 71)
    t.add(229.5, .5, 69)
    t.row(230, .5, [71, 71])
    t.add(232, 3, 83)
    return t


def score():
    hits = [(b, "crash") for b in (48, 60, 64, 96, 112, 136, 176, 192, 208, 224)]
    hits += [(b, "slam") for b in (68, 70, 76, 78, 84, 86, 92, 93, 94, 128, 130, 132, 134, 168, 170, 172, 173, 174, 204, 205, 206, 232)]
    hits += [(b, "timp") for b in (160, 161, 162, 163, 164, 166, 184, 200)]
    parts = [(0, "birds"), (16, "sneak"), (48, "vines"), (64, "ball"), (96, "chasm"), (128, "collapse"), (144, "deep"), (160, "doors"), (176, "escape"), (208, "sky"), (224, "gate")]
    return sd.sheet("temple", "Temple Run", [(0, 128), (64, 146), (176, 152)], 59, 2.6, melody(), hits, parts)


def play(s):
    s.harmony(0, "Am | Am | Am | Am")
    s.harmony(4, "Am | Am | F | Dm E7 | Am | Am | E7 | E7")
    s.harmony(12, "C | Dm | F | E7")
    s.harmony(16, "Am | Am | F | F | Dm | Dm | E7 | E7")
    s.harmony(24, "C | Dm | F | G | C | F | Dm | E7")
    s.harmony(32, "F F#dim7 | C/G G#dim7 | Am | G#dim7/E")
    s.harmony(36, "Am | Am | F | F E7 | Am | Am | Am C | D E F# F#7")
    s.harmony(44, "Bm | Bm/A | G | Em | F#7 | F#7 | Bm | Bm A")
    s.harmony(52, "D | Em | G | F#")
    s.harmony(56, "Bm | Bm | B")
    dark = dict(logdrum="A2", logdrumhi="E3", quinto="A3", tumba="D3", djembe="C2", agogohi="E6", agogolo="C6")
    gold = dict(logdrum="G2", logdrumhi="E3", quinto="G3", tumba="C3", djembe="C2", agogohi="G6", agogolo="C6")
    high = dict(logdrum="B2", logdrumhi="F#3", quinto="B3", tumba="B2", djembe="B1", agogohi="F#6", agogolo="B5")
    open_sky = dict(logdrum="A2", logdrumhi="D3", quinto="A3", tumba="D3", djembe="D2", agogohi="F#6", agogolo="D6")
    s.tuned = [(0, dark), (24, gold), (30, dark), (42.5, high), (52, open_sky), (55, high)]
    birds(s)
    sneak(s)
    vines(s)
    ball(s)
    chasm(s)
    collapse(s)
    deep(s)
    doors(s)
    escape(s)
    sky(s)
    gate(s)
    for beat in (71, 79, 87, 183, 191):
        hole(s, beat, beat + 1)


def riff(s, bar, name, players, vel, answer=False, art=".", only=None):
    c = chord(name)
    root = c["root"]
    steps = {q: (c["tones"][k] - root) % 12 for q, k in (("third", 1), ("fifth", 2))}
    asks = [(0, .5, 0), (.75, .5, 0), (1.5, .7, steps["third"]), (2.5, .4, steps["fifth"]), (3, .4, 5), (3.5, .4, steps["third"])]
    tells = [(0, .5, 0), (.75, .5, 0), (1.5, .4, -2), (2, .4, 0), (2.5, .5, 0)]
    for i, (at, d, up) in enumerate(tells if answer else asks):
        if only and i not in only:
            continue
        for player, floor, lift in players:
            low = floor + (root - floor) % 12
            s.note(player, bar * 4 + at, d, low + up, vel + lift + (6 if i == 0 else 0), art, role="bass")


def drums(s, bars, vel, big=0.0, hands=0.0, shake=0.0, claps=0.0, bells=0.0, logs=1.0, shape=(1, 1)):
    rows = []
    if logs:
        rows += [("logdrum", "7..5..6...5...4. 7..5..6.7.7.....", logs, 1), ("logdrumhi", "..4..4..5.4.5.43 ..4..4......5.54", logs, 1)]
    if big:
        rows += [("taiko", "8..5..7.....6.5. 8..5..7.8.8.....", big, 3), ("boom", "8............... 8.......6.......", big, 1), ("surdo", "7.....6.....5... 7.....6.7.7.....", big, 1)]
    if hands:
        rows += [("djembe", "6.33.35.6.33.353 6.33.35.6.6.3333", hands, 1), ("quinto", "....5..5....5.5. ....5..5....6.66", hands, 1), ("tumba", "6.....5...6..... 6.....5.6.6.....", hands, 1)]
    if shake:
        rows += [("bigshaker", "6343534353435343", shake, 1), ("cabasa", "..4...4...4...4.", shake, 1)]
    if claps:
        rows += [("clapcrowd", "....7.......7... ....7.......8...", claps, 1), ("clap", "....7.......7... ....7.......8.5.", claps, 3)]
    if bells:
        rows += [("agogohi", "6..5....6.5..... 6..5....6.......", bells, 1), ("agogolo", "......5.....5.5. ......5.....6.6.", bells, 1)]
    for name, pattern, share, crew in rows:
        s.beatbox(name, bars, pattern, vel=vel * share, shape=shape, crew=crew)


def until(s, beat):
    s.cut = s.time(beat) if beat is not None else None


def hole(s, a, b, keep=("Crowd", "Body", "Slides")):
    start, end = s.time(a), s.time(b)
    for player, items in s.items.items():
        if player in keep:
            continue
        left = []
        for i in items:
            if i["lead"] or i["pos"] >= end - .02 or i["pos"] + i["len"] <= start:
                left.append(i)
            elif i["pos"] < start - .02:
                left.append(dict(i, len=start + .06 - i["pos"], fout=min(.07, start + .06 - i["pos"])))
        s.items[player] = left


def slam(s, beat, name, vel, low=33, high=64, voice=True, dust=True):
    s.hit("taiko", beat, vel, crew=4)
    s.hit("boom", beat, vel)
    s.hit("anvildeep", beat, vel * .62)
    s.stab(["Tuba", "Trombones", "Trombones", "Trombones"], beat, name, low, high - 4, .55, vel - 4, "^.")
    s.stab(["Horns", "Horns", "Violas"], beat, name, 52, 69, .5, vel - 8, "^.")
    if voice:
        s.shout_choir(beat, name, vel - 4)
    if dust:
        s.hit("shakdn", beat + .25, 58)


def tweet(s, player, beat, names, vel, step=.25):
    for i, n in enumerate(names):
        if n:
            s.note(player, beat + i * step, step * .8, n, vel + (4 if i == 0 else 0), ".", role="fill")


def birds(s):
    s.part = "birds"
    s.lead((0, 2), [("Ocarina", 1, 4, "."), ("Flute", 0, 0), ("Marimba", 0, 0)], vel=80)
    s.lead((2, 4), [("Flute", 0, 2), ("Recorder", 0, -2), ("Marimba", 0, 3), ("Harp", 0, 0)], vel=82)
    s.beatbox("logdrum", (0, 4), "8..6..7...6...5. 8..6..7.8.8.....", vel=1, shape=(1.05, 1))
    s.beatbox("logdrumhi", (0, 4), "..4..4..5.4.5.43 ..4..4......5.54", vel=1, shape=(1.05, 1))
    s.beatbox("tumba", (0, 4), "7.....6...7..... 7.....6.7.7.....", vel=.95)
    s.beatbox("framebig", (0, 4), "7............... 7.......5.......", vel=.85)
    s.beatbox("clap", (0, 4), "................ ............7.5.", vel=.95, crew=4)
    s.beatbox("bigshaker", (1, 4), "5242424252424242", vel=.62, shape=(.8, 1.1))
    s.beatbox("wood", (2, 4), "5..4..4...4.4...", vel=.7)
    s.pad(["Violins II", "Violins I"], 0, s.ch(0, 4), 76, 89, art="~", curve=[(0, 26), (8, 38), (16, 30)])
    s.note("Basses", 0, 8, 33, 44, curve=[(0, 34), (.5, 52), (1, 40)], role="bass")
    s.note("Basses", 8, 8, 33, 44, curve=[(0, 38), (.6, 58), (1, 50)], role="bass")
    for bar, name, answer in ((2, "Am", False), (3, "Am", True)):
        riff(s, bar, name, [("Marimba", 43, 0), ("Celli", 36, -6)], 62, answer, "*")
    tweet(s, "Ocarina", 5, [88, 91, 93], 56)
    tweet(s, "Piccolo", 10.5, [93, 95, 93, None, 88], 48, .25)
    tweet(s, "Ocarina", 11.25, [84, 88, None, 91], 58)
    tweet(s, "Flute", 13.5, [88, 91, 88, 91], 50, .125)
    for player, octave, vel in (("Contrabassoon", 0, 70), ("Tuba", 0, 60), ("Bass clarinet", 1, 58)):
        s.line(player, 3, "A1/1.5 Bb1/.5 A1/1.25 r/.75", vel, octave, role="bass")
    s.hit("gong", 0, 38, length=8, fout=4)


def sneak(s):
    s.part = "sneak"
    s.lead((4, 8), [("Violins I", 0, 2, "*"), ("Clarinet", 0, 0), ("Xylophone", 0, -10)], vel=86)
    s.lead((8, 11), [("Violins I", 0, 4, "*"), ("Clarinet", 0, 2), ("Oboe", 0, -2), ("Xylophone", 0, -8)], vel=90)
    s.lead((11, 12), [("Marimba", 0, 4), ("Xylophone", 0, 0), ("Clarinet", 0, 0), ("Violins I", 0, 0, "*")], vel=88, shape=(0, 10))
    drums(s, (4, 8), .76, hands=.72, shake=.6)
    drums(s, (8, 11), .84, big=.62, hands=.9, shake=.8, claps=.7)
    s.beatbox("wood", (4, 11), "6..5..5...5.5...", vel=.7)
    s.beatbox("clap", (4, 8), "................ ............7.5.", vel=.95, crew=4)
    low = [("Marimba", 43, 0), ("Celli", 36, 0), ("Basses", 28, 2)]
    for bar, name, answer in ((4, "Am", False), (5, "Am", True), (6, "F", False), (8, "Am", False), (9, "Am", True), (10, "E7", False)):
        riff(s, bar, name, low, 74 if bar < 8 else 80, answer, "*")
    s.line("Celli", 7, "D3*/.75 D3*/.75 F3*/.5 E3*/.5 E3*/.5 r/1", 78, role="bass", slur=False)
    s.line("Basses", 7, "D2*/.75 D2*/.75 F2*/.5 E2*/.5 E2*/.5 r/1", 80, role="bass", slur=False)
    s.line("Marimba", 7, "D3/.75 D3/.75 F3/.5 E3/.5 E3/.5 r/1", 74, role="bass", slur=False)
    for bar, text in ((5, "r/1.5 G2>./.5 A2^/.5 A2^/.75 r/.75"), (7, "r/1.5 F2>./.5 E2^/.5 E2^/.75 r/.75"), (9, "A2>./.75 A2>./.75 G2>./.5 A2^/.5 A2^/.75 r/.75")):
        loud = 82 if bar < 9 else 92
        s.line("Trombones", bar, text, loud, 0, role="bass", slur=False)
        s.line("Tuba", bar, text, loud - 4, -1 if bar == 9 else 0, role="bass", slur=False)
        s.line("Contrabassoon", bar, text, loud, -1, role="bass", slur=False)
        s.fall(bar * 4 + 3, "A2" if bar != 7 else "E3", loud - 12, .8)
    s.shout("ho", 39, 66)
    s.comp(["Violas", "Violas", "Violins II"], 4, s.ch(4, 11), 57, 72, [1, 2.25, 3.25], 58, "*", .4, bars=(0, 2, 4, 6))
    tweet(s, "Flute", 23.25, [88, 91, 93], 62)
    tweet(s, "Ocarina", 27.25, [None, 93, 89], 60)
    tweet(s, "Flute", 31.25, [92, 88, 83], 62)
    tweet(s, "Piccolo", 39.25, [93, 96, 100], 58)
    s.choir(8, s.ch(8, 11), vowel="u", low=45, high=72, curve=[(0, 44), (8, 58), (12, 70)])
    s.pad(["Horns", "Horns"], 8, s.ch(8, 11), 52, 65, curve=[(0, 44), (12, 72)])
    s.pad(["Violas", "Violins II", "Violins I"], 10, s.ch(10, 12), 62, 80, art="~", curve=[(0, 40), (8, 92)])
    s.bass([("Basses", 28, 2), ("Tuba", 32, -8), ("Bassoon", 40, -4)], 11, "E7", [(0, .5), (.75, .5), (1.5, .5), (2, .5), (2.5, .5), (3, .5), (3.5, .5)], 82, ".")
    s.beatbox("logdrum", (11, 12), "8..5..6.7.6.7.77", vel=.95)
    s.beatbox("taiko", (11, 12), "7.....5.6...6.7.", vel=.85, crew=2)
    s.beatbox("djembe", (11, 12), "5.44.45.5.555666", vel=.95, shape=(.8, 1.2))
    s.beatbox("bigshaker", (11, 12), "6464656466666777", vel=.85)
    s.thunder(44, 4, "E3", 34, 82)
    s.hit("swell", 48, 76, 4, at_peak=True)
    s.runup([("Flute", 0), ("Violins I", 0)], 48, "E F G# A B C D", 76, 95, vel=60, to=92)


def vines(s):
    s.part = "vines"
    s.lead((12, 15), [("Horns", -1, 6), ("Violins I", 0, 4), ("Flute", 0, -2), ("Trumpets", 0, -14)], vel=92, shape=(0, 8))
    s.choir(12, s.ch(12, 15), low=48, high=76, curve=[(0, 74), (4, 70), (12, 94)])
    s.pad(["Celli", "Violas", "Violins II"], 12, s.ch(12, 15), 48, 72, curve=[(0, 72), (12, 88)])
    s.arpeggio("Harp", 12, s.ch(12, 15), 55, 86, .5, [0, 1, 2, 3, 4, 3, 2, 1], 74)
    s.arpeggio("Marimba", 12, s.ch(12, 15), 52, 72, .25, [0, 2, 1, 3, 2, 1, 3, 2], 56)
    s.bass([("Basses", 28, 0), ("Tuba", 34, -8)], 12, s.ch(12, 15), [(0, 1.4), (1.5, 1.4), (3, .9)], 80, "")
    s.line("English horn", 12, "r/2 G4/.5 A4/.5 C5/1 | r/2 A4/.5 C5/.5 D5/1 | r/2 C5/.5 D5/.5 F5/1", 74)
    drums(s, (12, 15), .74, big=.7, hands=.9, shake=.8)
    s.hit("crash", 48, 82)
    s.hit("windchimes", 48, 50, length=5, fout=2)
    s.hit("crash", 56, 74)
    for beat, note in ((48, "C3"), (52, "D3"), (56, "F2")):
        s.timpani(beat, note, 82)
        s.hit("boom", beat, 74)
    s.gliss("Harp", 55, 1, "F G A C D E", 60, 96, 66)
    s.hit("choke", 59.5, 70)
    s.hit("taiko", 60, 118, crew=4)
    s.hit("boom", 60, 116)
    s.hit("whip", 60, 92)
    s.hit("anvildeep", 60, 84)
    s.hit("tamtam", 60, 62)
    s.stab(["Tuba", "Trombones", "Trombones", "Horns"], 60, "E7", 28, 56, .5, 108, "^.")
    s.note("Piano", 60, .5, 28, 112)
    s.note("Piano", 60, .5, 40, 112)
    for beat, vel, rate in ((61, 70, 1.1), (61.25, 56, 1.2), (61.5, 74, .95), (61.75, 50, 1.25), (62, 66, 1.05), (62.25, 74, .9), (62.5, 66, 1.1), (62.75, 80, .85), (63, 84, .95), (63.25, 78, .8), (63.5, 92, .9), (63.75, 96, .75)):
        s.hit("logdrum", beat, vel, rate=rate)
    s.hit("quake", 64, 86, 3.5, at_peak=True, db=-10)
    s.hit("surge", 64, 88, 3, at_peak=True)
    s.thunder(61, 3, "E3", 40, 108)
    s.cluster(["Basses", "Celli", "Violas", "Violins II", "Violins I"], 61, 3, 40, 76, 36, 106)
    s.shout("go", 63, 96)
    s.rip("trombones", 64, "A3", 96, before=1.2, after=.3)


def ball(s):
    s.part = "ball"
    s.lead((16, 24), [("Trumpets", 0, 2), ("Violins I", 0, 0), ("Horns", -1, -2), ("Piccolo", 1, -12)], vel=100)
    plan = s.ch(16, 24)
    for i, name in enumerate(plan.split(" | ")):
        asks = i % 2 == 0
        s.drive("Celli", 16 + i, name, 45, GALLOP if asks else RACE, 72 if asks else 88)
        s.drive("Violas", 16 + i, name, 57, GALLOP if asks else RACE, 68 if asks else 84)
        if not asks:
            s.drive("Violins II", 16 + i, name, 57, RACE, 82)
    low = [("Basses", 28, 2), ("Tuba", 32, 0), ("Contrabassoon", 28, -4)]
    names = ["Am", "Am", "F", "F", "Dm", "Dm", "E7", "E7"]
    for i in range(7):
        riff(s, 16 + i, names[i], low, 100 if i % 2 else 86, i % 2 == 1)
        if i % 2:
            riff(s, 16 + i, names[i], [("Trombones", 40, 0)], 100, True)
    for bar in range(16, 23):
        loud = bar % 2
        s.beatbox("taiko", (bar, bar + 1), "8..6..8.8.8..... " if loud else "7..4..6.....5.4.", vel=1.05 if loud else .8, crew=4 if loud else 2)
        s.beatbox("surdo", (bar, bar + 1), "8.....7.8.8....." if loud else "7.....5.....5...", vel=1 if loud else .85)
        s.beatbox("clapcrowd", (bar, bar + 1), "....7.......8..." if loud else "....5.......5...", vel=1)
    s.beatbox("logdrum", (16, 23), "7..5..6...5...4. 7..5..6.7.7.....")
    s.beatbox("logdrumhi", (16, 23), "..4..4..5.4.5.43 ..4..4......5.54")
    s.beatbox("djembe", (16, 23), "6.33.35.6.33.353 7.44.46.7.7.4455")
    s.beatbox("quinto", (16, 23), "....5..5....5.5. ....5..5....6.66", vel=.9)
    s.beatbox("bigshaker", (16, 23), "6343534353435343", vel=.9)
    s.beatbox("snare", (16, 23), "................ 7..5..7.8.8..444", vel=.9)
    for bar in (16, 18, 20):
        s.hit("quake", bar * 4 + 4, 74, 4, at_peak=True, db=-15)
    s.beatbox("tamb", (16, 23), "....5.......5...", vel=.9)
    for i, (bar, name, top) in enumerate(((17, "Am", "E4"), (19, "F", "F4"), (21, "Dm", "D4"))):
        for beat in (0, 2):
            slam(s, bar * 4 + beat, name, 104 + 2 * i, voice=beat == 2)
        for at in (0, .75, 1.5, 2.5):
            s.shout_choir(bar * 4 + at, name, 98)
        s.shout("hey", bar * 4 + 3, 104)
        s.fall(bar * 4 + 3, top, 96, .9)
        s.note("Piano", bar * 4, .5, 24 + (chord(name)["root"]) + (12 if chord(name)["root"] < 9 else 0), 108)
    for bar, note in ((16, "A4"), (18, "A4"), (20, "A4"), (22, "B4")):
        s.rip("horns", bar * 4 + .75, note, 106, before=.75, after=.7)
    for bar, a, b in ((16, "A2", "E3"), (18, "F2", "C3"), (20, "D3", "A2"), (22, "E3", "E3")):
        for beat, n in ((0, a), (1.5, b), (3, a)):
            s.timpani(bar * 4 + beat, n, 94)
    for player, text in (("Clarinet", "r/2 E5/.25 D5/.25 C5/.25 B4/.25 A4/1"), ("Flute", "r/2 E6/.25 D6/.25 C6/.25 B5/.25 A5/1")):
        s.line(player, 17, text, 80, art=".")
        s.line(player, 19, text.replace("E", "F").replace("D", "E").replace("C", "D").replace("B", "C"), 82, art=".")
    s.hit("crash", 64, 108)
    s.hit("crash", 80, 96)
    s.hit("tamtam", 64, 74)
    s.pad(["Horns", "Horns", "Violas"], 22, "E7 | E7", 52, 68, curve=[(0, 78), (8, 104)])
    s.choir(22, "E7", 88, low=47, high=77, swell=14)
    for i, beat in enumerate((92, 93, 94)):
        slam(s, beat, "E7", 104 + 4 * i, dust=False)
        s.hit("crash", beat, 78 + 8 * i, length=.9 if i < 2 else 2)
        s.timpani(beat, "E3", 98 + 4 * i, ring=.8)
        s.hit("whip", beat, 80)
    s.beatbox("taikostick", (23, 24), "..66..66..667777", vel=1, crew=2)
    s.runup([("Violins I", 0), ("Violins II", 0), ("Flute", 0), ("Piccolo", 0)], 96, "E F G# A B D", 76, 95, vel=80, to=108)
    s.hit("swell", 96, 92, 2, at_peak=True)


def chasm(s):
    s.part = "chasm"
    s.lead((24, 28), [("Trumpets", 0, 2), ("Horns", -1, 2), ("Violins I", 0, 2), ("Flute", 1, -10)], vel=100, shape=(0, 4))
    s.lead((28, 29), [("Trumpets", 0, 2), ("Violins I", 0, 2), ("Horns", -1, 0), ("Glockenspiel", 0, -10)], vel=104)
    s.lead((29, 30), [("Xylophone", 0, 4), ("Marimba", 0, 2), ("Piccolo", 0, -6), ("Violins I", 0, 0, "*")], vel=98)
    s.lead((30, 31), [("Trumpets", 0, 2), ("Violins I", 0, 0), ("Horns", -1, 0)], vel=100)
    s.lead((31, 32), [("Xylophone", 0, 4), ("Marimba", 0, 2), ("Trumpets", 0, -4, "."), ("Piccolo", 0, -4)], vel=100, shape=(0, 8))
    plan = s.ch(24, 28)
    until(s, 111)
    s.choir(24, plan, 86, low=48, high=74, swell=12)
    s.pad(["Trombones", "Trombones", "Horns", "Horns"], 24, plan, 48, 67, 82, 12)
    s.drive("Celli", 24, plan, 45, RACE, 76)
    s.drive("Violas", 24, plan, 57, GALLOP, 74)
    s.runs("Violins II", 24, plan, "C D E F G A B", 64, 86, 72)
    s.runs("Clarinet", 24, plan, "C D E F G A B", 64, 86, 70)
    s.bass([("Basses", 28, 2), ("Tuba", 34, 0), ("Contrabassoon", 28, -6)], 24, plan, [(0, .7), (.75, .7), (1.5, .9), (2.5, .5), (3, .9)], 92, walk=(3,))
    drums(s, (24, 28), .96, big=.95, hands=.85, shake=.9, claps=.8, bells=.75)
    s.beatbox("snare", (24, 28), "6..3..5..3..5.3.", vel=.82)
    until(s, None)
    s.shout("go", 111, 104)
    s.hit("swell", 112, 84, 1, at_peak=True)
    for beat, note in ((96, "C3"), (100, "D3"), (104, "F2"), (108, "G2"), (112, "C3"), (120, "D3"), (124, "E3")):
        s.timpani(beat, note, 100)
        s.timpani(beat + 1.5, note, 84)
    s.hit("crash", 96, 112)
    s.hit("crash", 104, 98)
    s.hit("crash", 112, 112)
    s.gliss("Harp", 103, 1, "F G A C D E", 60, 96, 84)
    s.gliss("Harp", 111, 1, "G A B C D E F", 60, 98, 88)
    s.choir(28, "C", 102, low=48, high=77)
    s.pad(["Trombones", "Trombones", "Horns", "Horns"], 28, "C", 48, 67, 96)
    s.drive("Celli", 28, "C", 45, RACE, 86)
    s.drive("Violas", 28, "C", 57, RACE, 82)
    s.runs("Violins II", 28, "C", "C D E F G A B", 67, 88, 82)
    s.bass([("Basses", 28, 2), ("Tuba", 34, 2)], 28, "C", [(0, .7), (.75, .7), (1.5, .9), (2.5, .5), (3, .5), (3.5, .5)], 100, walk=(3,))
    s.note("Tubular bells", 112, 3, 72, 86)
    drums(s, (28, 29), 1.05, big=1, hands=.9, shake=.9, claps=.9, bells=.9)
    s.beatbox("snare", (28, 29), "7..4..6..4..6.44", vel=.95)
    s.comp(["Celli", "Violas", "Violins II"], 29, "F", 53, 69, [0, 1, 2, 3], 76, "*", .4)
    s.bass([("Basses", 28, 2), ("Marimba", 41, 0)], 29, "F", [(0, .5), (1.5, .5), (2.5, .5)], 82, "*")
    drums(s, (29, 30), .72, hands=.9, shake=.8)
    s.beatbox("wood", (29, 30), "6.5.6.5.6.5.6.5.", vel=.8)
    s.drive("Celli", 30, s.ch(30, 32), 45, RACE, 80, shape=(0, 10))
    s.drive("Violas", 30, s.ch(30, 32), 57, GALLOP, 76, shape=(0, 10))
    riff(s, 30, "Dm", [("Basses", 28, 2), ("Tuba", 32, 2), ("Contrabassoon", 28, 0), ("Trombones", 40, 0)], 96)
    s.bass([("Basses", 28, 2), ("Tuba", 32, 0)], 31, "E7", [(0, .5), (.5, .4), (1, .5), (1.5, .4), (2, .5), (2.5, .4), (3, .5), (3.5, .4)], 94, ".")
    drums(s, (30, 32), 1, big=.95, hands=.95, shake=.9, claps=.9, shape=(.9, 1.1))
    s.beatbox("snare", (31, 32), "5454545455555566", vel=.9, shape=(.7, 1.2))
    s.line("Horns", 30, "r/1.5 A4>/.5 F4/.5 D4/.5 E4/.5 F4/.5", 96)
    s.rip("horns", 120.75, "A4", 104, before=.75, after=.6)
    s.choir(31, "E7", low=47, high=77, curve=[(0, 74), (4, 106)])
    s.comp(["Horns", "Horns", "Trombones", "Trombones"], 31, "E7", 50, 68, [(0, 0), (1, 3), (2, 6), (3, 9)], 90, ".", .5)
    s.fall(119.5, "F4", 84, .5)
    s.hit("swell", 128, 90, 4, at_peak=True)
    s.roll(126, 2, (40, 92))


def collapse(s):
    s.part = "collapse"
    s.lead((32, 34), [("Trumpets", 0, 4), ("Horns", -1, 2), ("Trombones", -1, -2), ("Violins I", 0, 0, "~"), ("Organ", 0, -8)], vel=102, shape=(0, 6))
    s.lead((34, 35), [("Violins I", 0, 6), ("Flute", 0, 2), ("Trumpets", 0, 0), ("Oboe", 0, -4)], vel=102)
    s.lead((35, 36), [("Clarinet", 0, 0), ("Marimba", 0, 2), ("Violins I", 0, 0, "*")], vel=92, shape=(0, -30))
    plan = s.ch(32, 34)
    for i, (beat, name, bass) in enumerate(((128, "F", 29), (130, "F#dim7", 30), (132, "C", 31), (134, "G#dim7", 32))):
        slam(s, beat, name, 104 + 4 * i, dust=False)
        s.note("Basses", beat, 1.8, bass, 98 + 2 * i, ">", role="bass")
        s.note("Tuba", beat, 1.8, bass, 94 + 2 * i, ">", role="bass")
        s.note("Piano", beat, 1, bass, 108)
        s.note("Piano", beat, 1, bass + 12, 104)
        s.timpani(beat, ("F2", "F#2", "G2", "G#2")[i], 102)
        s.hit("crash", beat, 84 + 6 * i, length=1.6)
        s.hit("quake", beat + 1.9, 74 + 4 * i, 1.8, at_peak=True, db=-13)
    s.choir(32, plan, 90, low=48, high=78, swell=18)
    s.drive("Celli", 32, plan, 45, RACE, 82, shape=(0, 10))
    s.drive("Violas", 32, plan, 57, RACE, 80, shape=(0, 10))
    s.drive("Violins II", 32, plan, 65, RACE, 76, shape=(0, 10))
    s.beatbox("taikostick", (32, 34), "7.66.66.7.66.666", vel=.98, crew=3)
    s.beatbox("djembe", (32, 34), "6.55.55.6.55.555", vel=.95)
    s.beatbox("snare", (32, 34), "4433443344334455", vel=.8, shape=(.7, 1.25))
    s.fill(135, "Tt Tt Bt Bt", 1.05)
    s.hit("crash", 136, 116)
    s.hit("tamtam", 136, 96)
    s.hit("boom", 136, 114)
    s.hit("taiko", 136, 116, crew=4)
    s.timpani(136, "A2", 110)
    s.stab(["Tuba", "Trombones", "Trombones", "Horns", "Horns"], 136, "Am", 33, 69, 1.5, 106)
    s.choir(34, "Am", low=50, high=81, curve=[(0, 108), (2, 96), (4, 58)])
    s.pad(["Celli", "Violas", "Violins II"], 34, "Am", 45, 72, curve=[(0, 100), (4, 58)], art="~")
    s.fall(137.5, "A3", 100, 1.4)
    s.fall(139, "E3", 86, 1.4)
    for i in range(18):
        s.hit("logdrumhi" if i < 7 else "logdrum", 137 + i * (.25 + .008 * i), 92 - 2.6 * i, rate=1.35 - .035 * i)
    for i, (beat, vel) in enumerate(((138, 86), (139, 78), (140.25, 68), (141.25, 58), (142.5, 48))):
        s.hit("taiko", beat, vel, crew=2)
        s.hit("tomtomlo", beat + .5, vel - 8)
    s.thunder(136, 4, "A2", 100, 40)
    s.line("Celli", 35, "D3./.5 B2./.5 G#2./.5 F2./.5 E2/1.5 r/.5", 72, shape=(0, -24), slur=False)
    s.line("Bassoon", 35, "D3./.5 B2./.5 G#2./.5 F2./.5 E2/1.5 r/.5", 72, shape=(0, -24), slur=False)


def deep(s):
    s.part = "deep"
    s.lead((36, 40), [("Recorder", 0, 2), ("Vibraphone", 0, 4), ("Ocarina", 1, 0, "."), ("Harp", 0, 2)], vel=74)
    for beat, note, vel in ((144, 93, 62), (146.25, 88, 46), (148, 96, 54), (151.25, 91, 44), (152, 100, 50), (155.75, 88, 42)):
        s.note("Vibraphone", beat, .5, note - 7 if note > 90 else note, vel, role="fill")
        s.note("Marimba", beat, .3, note - 7 if note > 90 else note, vel - 6, role="fill")
    s.beatbox("logdrum", (36, 38), "5..............4 ....4.......5...", vel=.8)
    s.beatbox("logdrum", (38, 40), "7..5..6...5...4. 7..5..6.7.7.....", vel=.8, shape=(.85, 1.05))
    s.beatbox("logdrumhi", (38, 40), "..4..4..5.4.5.43 ..4..4......5.54", vel=.74, shape=(.8, 1.05))
    s.beatbox("clap", (37, 40), "............6...", vel=.8, crew=4)
    s.beatbox("clap", (39, 40), "....6.......6.5.", vel=.8, crew=4)
    s.note("Bass voices", 144, 7.5, 45, 40, "u", curve=[(0, 30), (.5, 46), (1, 30)])
    s.note("Bass voices", 152, 6, 41, 40, "u", curve=[(0, 32), (1, 50)])
    s.note("Tenors", 152, 6, 53, 40, "u", curve=[(0, 30), (1, 48)])
    s.note("Bass voices", 158, 1.8, 40, 48, "u", tie=True)
    s.note("Tenors", 158, 1.8, 52, 46, "u", tie=True)
    s.hit("shakdn", 147, 40)
    s.hit("shakdn", 159.5, 52)


def doors(s):
    s.part = "doors"
    s.lead((40, 44), [("Marimba", 0, 4), ("Balafon", 0, 2), ("Xylophone", 0, 0)], vel=94, shape=(0, 12))
    for beat, note, vel in ((160, "A2", 78), (161, "E3", 74), (162, "A2", 82), (163, "E3", 78), (164, "A2", 90), (166, "A2", 94)):
        s.timpani(beat, note, vel)
        s.hit("taiko", beat, vel + 6, crew=3)
    drums(s, (40, 42), .86, hands=.95, shake=.7, claps=.9, shape=(.9, 1.1))
    s.beatbox("bongohi", (41, 42), "..55..55..55..66", vel=.9)
    s.beatbox("bongolo", (41, 42), "5...5...5...5...", vel=.9)
    s.beatbox("stomp", (40, 42), "8...8...8...8...", vel=.9)
    s.shout("hey", 165, 84)
    s.shout("hey", 167, 90)
    for i, (beat, name, note) in enumerate(((168, "Am", "A2"), (170, "C", "C3"), (172, "D", "D3"), (173, "E", "E3"), (174, "F#", "F#2"))):
        slam(s, beat, name, 104 + 3 * i, low=33 + i, high=65 + i, voice=True, dust=False)
        s.timpani(beat, note, 100 + 2 * i)
        s.hit("tamtam", beat, 50 + 8 * i, length=2, fout=1)
        s.hit("crash", beat, 72 + 8 * i, length=1.5)
        s.note("Piano", beat, .5, 33 + (chord(name)["root"] - 9) % 12, 108)
        s.note("Piano", beat, .5, 45 + (chord(name)["root"] - 9) % 12, 104)
    s.beatbox("djembe", (42, 43), "..55.55...55.555", vel=.95)
    s.beatbox("logdrum", (42, 43), "..5..5....5..5.6", vel=.95)
    s.beatbox("bigshaker", (42, 43.5), "6464656466666666", vel=.85)
    s.beatbox("taikostick", (43, 43.75), "..77..77..77", vel=1, crew=2)
    s.pad(["Violas", "Violins II", "Violins I"], 42, "Am C | D E F# F#", 60, 80, art="~", curve=[(0, 44), (7, 104), (8, 60)])
    s.roll(174.25, 1.75, (50, 108))
    s.thunder(174.25, 1.75, "F#2", 60, 112)
    s.rip("horns", 176, "B4", 104, before=1.4, after=.5)
    s.hit("surge", 176, 100, 3, at_peak=True)
    s.runup([("Violins I", 0), ("Violins II", 0), ("Flute", 0), ("Piccolo", 0)], 176, "F# G A# B C# E", 75, 95, vel=84, to=112)


def escape(s):
    s.part = "escape"
    s.lead((44, 49), [("Trumpets", 0, 4), ("Violins I", 0, 2), ("Horns", -1, 0), ("Piccolo", 1, -8), ("Xylophone", 0, -10)], vel=104)
    s.lead((49, 50), [("Xylophone", 0, 4), ("Marimba", 0, 2), ("Trumpets", 0, 0, "."), ("Piccolo", 0, 0), ("Piano", 1, -4)], vel=104)
    s.lead((50, 52), [("Trumpets", 0, 4), ("Violins I", 0, 2), ("Horns", -1, 0), ("Piccolo", 1, -8), ("Xylophone", 0, -10)], vel=106)
    plan = s.ch(44, 52)
    s.choir(44, s.ch(44, 49), 96, low=47, high=76, swell=8)
    s.choir(50, "Bm | Bm A", 102, low=47, high=78, swell=8)
    s.shout_choir(196, "F#7", 104)
    s.shout_choir(198, "F#7", 108)
    s.drive("Celli", 44, s.ch(44, 49), 45, RACE, 84)
    s.drive("Violas", 44, s.ch(44, 49), 57, RACE, 82)
    s.drive("Violins II", 44, s.ch(44, 49), 57, GALLOP, 80)
    s.drive("Celli", 50, s.ch(50, 52), 45, RACE, 88)
    s.drive("Violas", 50, s.ch(50, 52), 57, RACE, 86)
    names = ["Bm", "Bm", "G", "Em", "F#7", "F#7", "Bm", "Bm"]
    low = [("Basses", 28, 2), ("Tuba", 32, 0), ("Contrabassoon", 28, -4)]
    for i, name in enumerate(names):
        riff(s, 44 + i, name, low, 100, i in (5,))
        riff(s, 44 + i, name, [("Trombones", 40, 0)], 94, i in (5,), only=(0, 1, 2))
    s.line("Horns", 44, "F#4/1.5 B4/1.5 A4/1 | F#4/1.5 D4/1.5 E4/1 | G4/1.5 B4/1.5 A4/1 | G4/2 B4/1 G4/1 | A#4/1.5 C#5/1.5 A#4/1", 92)
    s.line("Clarinet", 44, "r/2 F#5./.25 E5./.25 D5./.25 C#5./.25 B4./1 | r/4 | r/2 G5./.25 F#5./.25 E5./.25 D5./.25 B4./1 | r/4", 86)
    drums(s, (44, 49), 1.04, big=1, hands=.9, shake=.95, claps=.9, bells=.85)
    drums(s, (49, 50), .85, hands=1, shake=.95, claps=.95, bells=.95)
    s.beatbox("taiko", (49, 50), "8.......8.......", vel=1.08, crew=4)
    drums(s, (50, 51), 1.04, big=1, hands=.9, shake=.95, claps=.9, bells=.85)
    s.beatbox("snare", (44, 49), "6..4..6..3..5.33", vel=.95)
    s.beatbox("snare", (50, 51), "6..4..6..3..5.33", vel=.95)
    s.beatbox("tamb", (44, 51), "....6.......6...", vel=.95)
    s.beatbox("kick", (44, 49), "8.....7.....6...", vel=.9)
    s.beatbox("kick", (50, 51), "8.....7.....6...", vel=.9)
    for beat, note in ((176, "B2"), (180, "A2"), (184, "G2"), (188, "E3"), (192, "F#2"), (196, "F#2"), (200, "B2")):
        s.timpani(beat, note, 108)
        s.timpani(beat + 1.5, note, 92)
        s.timpani(beat + 3, note, 96)
    s.hit("crash", 176, 118)
    s.hit("tamtam", 176, 84)
    s.hit("crash", 184, 104)
    s.hit("crash", 192, 112)
    s.hit("crash", 200, 114)
    for beat, note in ((176.75, "B4"), (184.75, "B4"), (200.75, "B4")):
        s.rip("horns", beat, note, 98, before=.7, after=.6)
    s.shout("hey", 183, 102)
    s.shout("hey", 191, 104)
    s.shout("hey", 199, 106)
    for i, (beat, name) in enumerate(((204, "Bm"), (205, "Bm"), (206, "A"))):
        slam(s, beat, name, 108 + 3 * i, dust=False)
        s.hit("crash", beat, 92 + 8 * i, length=.9 if i < 2 else 2)
        s.hit("whip", beat, 84)
        s.timpani(beat, "B2" if i < 2 else "A2", 106)
    s.beatbox("taikostick", (51, 52), "..77..77..777777", vel=1.02, crew=3)
    s.roll(206.5, 1.5, (60, 108))
    s.gliss("Harp", 206.5, 1.5, "A B C# D E F# G", 57, 98, 92)
    s.runup([("Violins I", 0), ("Flute", 0), ("Piccolo", 0)], 208, "A B C# D E F# G", 74, 95, vel=88, to=112)


def sky(s):
    s.part = "sky"
    s.lead((52, 56), [("Trumpets", 0, 6), ("Violins I", 0, 4), ("Horns", -1, 4), ("Flute", 1, -8), ("Glockenspiel", 0, -10)], vel=106, shape=(0, 4))
    plan = s.ch(52, 56)
    s.choir(52, plan, 102, low=48, high=76, swell=6)
    s.pad(["Trombones", "Trombones", "Trombones", "Horns"], 52, plan, 45, 66, 94, 10)
    for bar, notes in ((52, "F#4 F#5 D5 A4 B4 A4"), (53, "G4 G5 E5 B4 C#5 B4"), (54, "G4 G5 D5 B4 C#5 B4"), (55, "F#4 F#5 C#5 A#4 B4 A#4")):
        text = " ".join(f"{n}/{d}" for n, (_, d) in zip(notes.split(), CLAVE))
        s.line("Clarinet", bar, text, 94, slur=False)
        s.line("Violas", bar, text, 98, -1, slur=False)
        s.line("Violins II", bar, text, 94, 0, slur=False)
    s.drive("Celli", 52, plan, 45, RACE, 88)
    s.bass([("Basses", 28, 2), ("Tuba", 34, 0), ("Contrabassoon", 28, -4)], 52, plan, [(0, .7), (.75, .7), (1.5, .9), (2.5, .5), (3, .9)], 100, walk=(3,))
    drums(s, (52, 56), 1.05, big=1, hands=.9, shake=.95, claps=.9, bells=.85)
    s.beatbox("snare", (52, 56), "6..4..6..3..5.33", vel=.98)
    s.beatbox("kick", (52, 56), "8.....7.....6...", vel=.9)
    s.beatbox("tamb", (52, 56), "..5...5...5...5.", vel=.9)
    for beat, note, bell in ((208, "D3", 74), (212, "E3", 71), (216, "G2", 74), (220, "F#2", 73)):
        s.timpani(beat, note, 110)
        s.timpani(beat + 1.5, note, 94)
        s.timpani(beat + 3, note, 98)
        s.note("Tubular bells", beat, 3, bell, 90)
        s.hit("crash", beat, 112 if beat in (208, 216) else 92)
        s.gliss("Harp", beat + 3, 1, "D E F# G A B C#", 62, 98, 90)
    s.hit("tamtam", 208, 84)
    s.roll(221, 3, (50, 112))
    s.thunder(221, 3, "F#2", 70, 114)
    s.hit("surge", 224, 104, 4, at_peak=True)


def gate(s):
    s.part = "gate"
    everyone = [("Trumpets", 0, 6), ("Violins I", 0, 6), ("Horns", -1, 4), ("Piccolo", 1, -4), ("Xylophone", 0, -4), ("Trombones", -1, 0)]
    s.lead((56, 58), everyone, vel=108)
    low = [("Basses", 28, 4), ("Tuba", 32, 2), ("Contrabassoon", 28, 0), ("Trombones", 40, 0), ("Celli", 40, 2), ("Bassoon", 40, 0)]
    riff(s, 56, "Bm", low, 106)
    riff(s, 57, "Bm", low, 110, True)
    s.line("Violas", 56, "B3/.75 B4/.75 F#4/1 D4/.5 E4/.5 D4/.5 | B3./.75 B3./.75 A3./.5 B3./.5 B3./.5 r/1", 104, slur=False)
    s.line("Violins II", 56, "B4/.75 B5/.75 F#5/1 D5/.5 E5/.5 D5/.5 | B4./.75 B4./.75 A4./.5 B4./.5 B4./.5 r/1", 104, slur=False)
    drums(s, (56, 58), 1.1, big=1, hands=.9, claps=.9)
    s.beatbox("snare", (56, 58), "8..6..8...6.6.6. 8..6..8.8.8.....", vel=1)
    s.beatbox("kick", (56, 58), "8..6..8...6.6.6. 8..6..8.8.8.....", vel=.95)
    for beat in (224, 224.75, 225.5, 228, 228.75, 229.5, 230, 230.5):
        s.timpani(beat, "B2", 104)
    for beat in (228, 228.75, 230, 230.5):
        s.shout_choir(beat, "Bm", 108)
    s.hit("crash", 224, 116)
    s.hit("crash", 228, 104, length=1.4)
    s.hit("choke", 230.5, 104)
    s.shout("hey", 231, 104)
    s.lead((58, 59), [("Trumpets", 0, 4), ("Violins I", 0, 6), ("Horns", -1, 4), ("Flute", 1, -6)], vel=108)
    s.stab(["Tuba", "Trombones", "Trombones", "Trombones", "Horns", "Horns"], 232, "B", 35, 69, 3, 108, "^")
    s.stab(["Celli", "Violas", "Violins II"], 232, "B", 47, 76, 3, 104, ">")
    s.choir(58, "B", low=47, high=78, curve=[(0, 114), (2, 100), (3, 84), (4, 40)])
    s.note("Basses", 232, 3, 35, 112, "^", role="bass")
    s.note("Contrabassoon", 232, 3, 35, 104, "^", role="bass")
    for p in (23, 35, 47):
        s.note("Piano", 232, 3, p, 112)
    s.note("Tubular bells", 232, 4, 71, 96)
    s.hit("taiko", 232, 118, crew=4)
    s.hit("boom", 232, 118)
    s.hit("bassdrum", 232, 112)
    s.hit("anvildeep", 232, 92)
    s.hit("tamtam", 232, 104)
    s.hit("crash", 232, 118)
    s.timpani(232, "B2", 114)
    s.thunder(232.1, 3, "B2", 96, 44)
    s.hit("logdrum", 236.5, 58, rate=.8)
    tweet(s, "Ocarina", 237.5, [90, 95], 52, .3)
