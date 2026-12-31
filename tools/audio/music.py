from lib import n, note, chord, humanize, perc, reset_rr
from rpp import hplp
from sounds import sound

TRIANGLE = perc("VSCO2-CE/Triangle3-Hit_v1_rr1_Sum-PB.wav")
TAMB = perc("VSCO2-CE/Tamb1-Hit_v1_rr1_Sum-PB.wav")
EDGE = 0.4


def looped(p, length, seed, cycle):
    p.cutoff = 2 * length + EDGE + 0.02
    for cyc in range(3):
        reset_rr()
        cycle(cyc * length, humanize(seed))
    p.loop = (length - EDGE, 2 * length + EDGE)
    p.loop_len = length
    p.loop_edge = EDGE


@sound("clear", "jingle", 2.4, "level cleared: an original four-note run up the C major chord and a playful turn (G4 C5 E5 G5, A5 G5) on real marimba doubled by soft glockenspiel, landing on a C6 and E6 with violin pizzicato chord, cello pizzicato bass and a glockenspiel sparkle")
def clear(p):
    m = p.track("marimba", fx=[hplp(100, 12000)])
    g = p.track("glock", db=-13, fx=[hplp(500, 12000)])
    v = p.track("pizz", db=-6, fx=[hplp(150, 10000)])
    c = p.track("cello", db=-4, fx=[hplp(50, 5000)])
    run = [(0.00, "G4"), (0.10, "C5"), (0.20, "E5"), (0.30, "G5"), (0.45, "A5"), (0.55, "G5")]
    for at, nm in run:
        note(p, m, "marimba", n(nm), at, 0.12, layer=2, fout=0.1)
        note(p, g, "glock", n(nm) + 12, at, 0.1, layer=1, fout=0.1)
    note(p, m, "marimba", n("C6"), 0.75, 1.2, layer=4, fout=0.45)
    note(p, m, "marimba", n("E6"), 0.75, 1.2, layer=2, db=-3, fout=0.45)
    note(p, m, "marimba", n("G5"), 0.75, 1.2, layer=2, db=-5, fout=0.45)
    chord(p, v, "vlnpizz", [n("C5"), n("E5"), n("G5")], 0.75, 0.9, layer=4, fout=0.4, spread=0.012)
    note(p, c, "cellopizz", n("C3"), 0.0, 0.4, layer=1, fout=0.2)
    note(p, c, "cellopizz", n("G2"), 0.45, 0.25, layer=1, fout=0.15)
    note(p, c, "cellopizz", n("C2"), 0.75, 1.2, layer=2, fout=0.5)
    note(p, g, "glock", n("C7"), 0.75, 1.2, layer=2, db=4, fout=0.6)
    note(p, g, "glock", n("E7"), 0.95, 1.0, layer=1, db=2, fout=0.6)


@sound("chapter", "jingle", 3.9, "chapter cleared: the clear run grown into a warm I-IV-V-I cadence in C (G4 C5 E5 G5, A5 G5, F5 A5 C6, D6 B5, C6), marimba with glockenspiel, violin and cello pizzicato, a harp roll and a soft flute holding the last note, a triangle on the landing")
def chapter(p):
    e = 0.114
    m = p.track("marimba", fx=[hplp(100, 12000)])
    g = p.track("glock", db=-14, fx=[hplp(500, 12000)])
    v = p.track("pizz", db=-7, fx=[hplp(150, 10000)])
    c = p.track("cello", db=-3, fx=[hplp(45, 5000)])
    h = p.track("harp", db=-6, fx=[hplp(80, 12000)])
    f = p.track("flute", db=-6, fx=[hplp(200, 9000)])
    tr = p.track("triangle", db=-6, fx=[hplp(1500, 12000)])
    mel = [(0, "G4", 1), (1, "C5", 1), (2, "E5", 1), (3, "G5", 2), (5, "A5", 1), (6, "G5", 2),
           (8, "F5", 1), (9, "A5", 1), (10, "C6", 2), (12, "D6", 2), (14, "B5", 2)]
    for s, nm, d in mel:
        note(p, m, "marimba", n(nm), s * e, d * e, layer=2, fout=0.12)
        note(p, g, "glock", n(nm) + 12, s * e, d * e, layer=1, fout=0.1)
    land = 16 * e
    for nm, db in (("C6", 0), ("E6", -3), ("G5", -5), ("C5", -6)):
        note(p, m, "marimba", n(nm), land, 1.7, layer=4 if db == 0 else 2, db=db, fout=0.7)
    note(p, g, "glock", n("C7"), land, 1.6, layer=2, db=4, fout=0.8)
    note(p, g, "glock", n("E7"), land + 0.2, 1.4, layer=1, db=2, fout=0.8)
    note(p, g, "glock", n("G7"), land + 0.4, 1.2, layer=1, db=0, fout=0.8)
    for s, nms in ((0, ("E4", "G4", "C5")), (8, ("F4", "A4", "C5")), (12, ("G4", "B4", "D5")), (16, ("C5", "E5", "G5"))):
        chord(p, v, "vlnpizz", [n(x) for x in nms], s * e, 0.5 if s < 16 else 1.4, layer=4 if s == 16 else 1, fout=0.3, spread=0.012)
    for s, nm, d in ((0, "C3", 4), (4, "G2", 4), (8, "F2", 4), (12, "G2", 4), (16, "C2", 10)):
        note(p, c, "cellopizz", n(nm), s * e, d * e, layer=2 if s == 16 else 1, fout=0.4 if s < 16 else 0.8)
    chord(p, h, "harp", [n(x) for x in ("C4", "E4", "G4", "C5", "E5", "G5", "C6")], land - 0.12, 1.9, fout=0.8, spread=0.035)
    note(p, f, "flute", n("C6"), land, 1.9, fin=0.06, fout=0.7)
    p.add(tr, TRIANGLE, 0.0, 2.0, at=land, rate=1.0, fin=0.001, fout=1.0, what="triangle hit, soft")


@sound("finish", "jingle", 5.6, "the whole park finished: an original fanfare in C over I-IV-V-I in sixteenths (G4 C5 E5 G5, C6 E6, D6 C6 A5, B5 C6 D6) on marimba with glockenspiel and violin pizzicato, cello and double bass pizzicato walking under it, then a full landing on C: a harp sweep up three octaves, a soft French horn chord swelling, a flute holding C6, a glockenspiel cascade (C7 E7 G7 C8), a tambourine tap and a triangle")
def finish(p):
    e = 0.11
    m = p.track("marimba", fx=[hplp(100, 12000)])
    g = p.track("glock", db=-13, fx=[hplp(500, 12000)])
    v = p.track("pizz", db=-7, fx=[hplp(150, 10000)])
    c = p.track("cello", db=-4, fx=[hplp(45, 5000)])
    b = p.track("bass", db=-6, fx=[hplp(35, 3000)])
    h = p.track("harp", db=-5, fx=[hplp(80, 12000)])
    hn = p.track("horn", db=-12, fx=[hplp(80, 6000)])
    f = p.track("flute", db=-7, fx=[hplp(200, 9000)])
    pc = p.track("perc", db=-9, fx=[hplp(1200, 12000)])
    mel = [(0, "G4", 1), (1, "C5", 1), (2, "E5", 1), (3, "G5", 1), (4, "C6", 2), (6, "E6", 2),
           (8, "D6", 1), (9, "C6", 1), (10, "A5", 2), (12, "B5", 1), (13, "C6", 1), (14, "D6", 2)]
    for s, nm, d in mel:
        note(p, m, "marimba", n(nm), s * e, d * e, layer=2 if s % 4 else 4, fout=0.12)
        note(p, g, "glock", n(nm) + 12, s * e, d * e, layer=1, fout=0.1)
    for s, nms in ((0, ("E4", "G4", "C5")), (4, ("G4", "C5", "E5")), (8, ("F4", "A4", "C5")), (12, ("G4", "B4", "D5"))):
        chord(p, v, "vlnpizz", [n(x) for x in nms], s * e, 0.4, layer=1, fout=0.25, spread=0.01)
    for s, nm in ((0, "C3"), (4, "E3"), (8, "F2"), (10, "A2"), (12, "G2"), (14, "B2")):
        note(p, c, "cellopizz", n(nm), s * e, 2 * e, layer=1, fout=0.2)
    for s, nm in ((0, "C2"), (8, "F2"), (12, "G2")):
        note(p, b, "basspizz", n(nm), s * e, 4 * e, layer=1, fout=0.3)
    land = 16 * e
    sweep = ["C3", "E3", "G3", "C4", "E4", "G4", "C5", "E5", "G5", "C6"]
    for i, nm in enumerate(sweep):
        note(p, h, "harp", n(nm), land - 0.32 + i * 0.032, 3.2 - i * 0.03, fout=1.2)
    for nm, db in (("C6", 0), ("E6", -3), ("G5", -4), ("C5", -6)):
        note(p, m, "marimba", n(nm), land, 2.4, layer=4 if db == 0 else 2, db=db, fout=1.2)
    for i, nm in enumerate(("C7", "E7", "G7", "C8")):
        note(p, g, "glock", n(nm), land + i * 0.16, 2.6 - i * 0.16, layer=2 if i == 0 else 1, db=4 - i, fout=1.2)
    chord(p, v, "vlnpizz", [n(x) for x in ("C5", "E5", "G5", "C6")], land, 1.4, layer=4, fout=0.6, spread=0.012)
    note(p, c, "cellopizz", n("C2"), land, 2.0, layer=2, fout=1.0)
    note(p, b, "basspizz", n("C2"), land, 2.0, layer=3, fout=1.0)
    for nm in ("G3", "C4", "E4"):
        note(p, hn, "horn", n(nm), land, 3.1, layer=2, fin=0.12, fout=1.3)
    note(p, f, "flute", n("C6"), land + 0.02, 3.0, fin=0.08, fout=1.2)
    p.add(pc, TAMB, 0.0, 0.6, at=land, rate=1.0, db=-4, fin=0.001, fout=0.4, what="tambourine hit, soft")
    p.add(pc, TRIANGLE, 0.0, 3.2, at=land + 0.02, rate=1.0, fin=0.001, fout=1.6, what="triangle hit, soft")
