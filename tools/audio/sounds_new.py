import credits
from lib import dl, perc, vcsl, n, note, chord
from rpp import hplp
from sounds import (sound, FLAG1, SOFT_WOOD, PILLOW, FLUMP, BENCH, STUMP, SQUEAK, SHIP, FOOTDRAG, CINDER, HINGE, DRAWER,
                    WOODBLOCK, COWBELL_SOFT, SWISH, TIGHT, PUNCH)


def r2(num):
    return dl(f"wob-park-r2/flac/fs{num}.flac")


DARTS = dl("booth-r1/flac/fs792080.flac")
POPGUN = dl("booth-r1/flac/fs814305.flac")
BALLOON = dl("booth-r1/flac/fs82121.flac")
HEATER = dl("booth-r1/flac/fs636878.flac")
COBBLE = dl("avatar-dungeon-r1/flac/fs268055.flac")
STONE_THUMP = dl("avatar-dungeon-r1/flac/fs669719.flac")
STONE_SLIDE = dl("avatar-dungeon-r1/flac/fs424169.flac")
CHAINS = dl("avatar-dungeon-r1/flac/fs675456.flac")
TORCH_LIT = dl("avatar-dungeon-r1/flac/fs491178.flac")
BARRIER = dl("parks-r1/flac/bsb2360.flac")
ANVIL = dl("booth-r1/flac/fs675479.flac")
HOOD = dl("heist2-r1/fs_329516.mp3")
TNT = dl("heist2-r1/fs_165808.mp3")
PEBBLES = dl("heist2-r1/fs_550342.mp3")
TWIGS = dl("bigsoundbank-garden/flac/1299.flac")
WIND = dl("bigsoundbank-garden-r2/flac/1452.flac")
FLOOR_CREAK = r2(572645)
RAIL_CREAK = r2(618083)
WOOD_CRACK = r2(183450)
WOOD_BREAK = r2(183453)
GUST = r2(381853)
ROCKS = r2(488660)
WALL_CLOCK = r2(534094)
CLOCK = r2(412751)
FUSE = r2(675770)
SPARKLER = r2(316682)
BOULDER = r2(807186)
BOWLING = r2(125744)
GRUNT = r2(818150)
UGH = r2(801011)
OH = r2(242675)
WHINE = r2(343882)
SAD_GHOST = r2(516445)
MATCH = r2(256799)
LANTERN = r2(411530)
BELLTREE = perc("VSCO2-CE/BellTree_Stroke2_v1_Sum-PB.wav")
BASS_DRUM = perc("VSCO2-CE/BDrumNewhit_v5_rr1_Sum-PB.wav")
LOG_HI = vcsl("Idiophones/Struck Idiophones/Slit Drum/LogDrumHi_MedM_v1_rr1_Sum.wav")
LOG_LO = vcsl("Idiophones/Struck Idiophones/Slit Drum/LogDrumLo_MedM_v1_rr1_Sum.wav")
EDGE = 0.25

ORDER = ["latch_a", "latch_b", "heave", "strain_a", "strain_b", "creak", "crack_a", "crack_b", "crumble", "gust", "stomp_a", "stomp_b",
         "fuse", "tock", "pass", "plant", "blast", "letter_ok", "letter_bad", "word", "flip_a", "flip_b", "portal",
         "ghost_wake_a", "ghost_wake_b", "ghost_shy_a", "ghost_shy_b", "ghost_big", "lamp", "rumble"]
GROUPS = [("Pushing and hazards", ORDER[:13]), ("Bombs", ORDER[13:18]), ("Letters, flips and portals", ORDER[18:24]), ("Ghosts, lamps and the big roll", ORDER[24:])]


def bed(p, t, path, offset, length, cross, at=0.0, rate=1.0, db=0.0, what=""):
    for k in range(-1, 4):
        pos = k * length + at
        if pos < 0:
            if pos + length + cross <= 0:
                continue
            p.add(t, path, offset - pos * rate, (length + cross + pos) * rate, at=0.0, rate=rate, db=db, fin=0.001, fout=cross, what=what)
        else:
            p.add(t, path, offset, (length + cross) * rate, at=pos, rate=rate, db=db, fin=cross, fout=cross, what=what)


def looping(p, length):
    p.cutoff = 2 * length + EDGE + 0.02
    p.loop = (length - EDGE, 2 * length + EDGE)
    p.loop_len = length
    p.loop_edge = EDGE


def echoed(p, name, fx, taps, cut):
    for i, (at, db) in enumerate([(0.0, 0.0)] + taps):
        t = p.track(name if not i else f"{name} echo {i}", db=db, fx=fx if not i else fx + [hplp(200, 1800)])
        cut(t, at)


@sound("latch_a", "fx", 0.17, "two paws grabbing a wooden crate: two dry knocks of a dart landing in a wooden board 45 ms apart, sped up so they are small, a pillow hit as the pads a short scuff for the claws and a quiet cello pizzicato A3")
def latch_a(p):
    k = p.track("paws", fx=[hplp(180, 4500)])
    p.add(k, DARTS, 2.201, 0.12, at=0.0, rate=1.3, fin=0.0005, fout=0.06, what="dart landing in a wooden board")
    p.add(k, DARTS, 4.8115, 0.12, at=0.045, rate=1.45, db=-2, fin=0.0005, fout=0.06, what="dart landing in a wooden board")
    s = p.track("pads", db=-7, fx=[hplp(120, 1800)])
    p.add(s, PILLOW, 0.0898, 0.1, at=0.0, rate=1.2, fin=0.001, fout=0.06, what="pillow hit")
    c = p.track("claws", db=-13, fx=[hplp(1000, 6500)])
    p.add(c, FOOTDRAG, 1.545, 0.12, at=0.03, rate=1.3, fin=0.01, fout=0.06, what="foot drag")
    z = p.track("pizz", db=-5, fx=[hplp(150, 3500)])
    note(p, z, "cellopizz", n("A3"), 0.045, 0.05, layer=1, fout=0.07)
    p.master_fx = [TIGHT]


@sound("latch_b", "fx", 0.17, "two paws grabbing a wooden crate, second take: two other dart landings, the second one lower, a soft wood floor hit under them a later scuff and a quiet cello pizzicato E3")
def latch_b(p):
    k = p.track("paws", fx=[hplp(180, 4500)])
    p.add(k, DARTS, 3.516, 0.12, at=0.0, rate=1.4, fin=0.0005, fout=0.06, what="dart landing in a wooden board")
    p.add(k, DARTS, 5.8886, 0.12, at=0.052, rate=1.2, db=-1, fin=0.0005, fout=0.06, what="dart landing in a wooden board")
    s = p.track("wood", db=-8, fx=[hplp(120, 2500)])
    p.add(s, SOFT_WOOD, 0.1522, 0.1, at=0.0, rate=1.25, fin=0.001, fout=0.06, what="soft wood floor hit")
    c = p.track("claws", db=-13, fx=[hplp(1000, 6500)])
    p.add(c, FOOTDRAG, 1.62, 0.12, at=0.03, rate=1.4, fin=0.01, fout=0.06, what="foot drag")
    z = p.track("pizz", db=-5, fx=[hplp(150, 3500)])
    note(p, z, "cellopizz", n("E3"), 0.052, 0.05, layer=1, fout=0.07)
    p.master_fx = [TIGHT]


@sound("heave", "fx", 1.0, "a heavy crate shudders, strains and starts to roll: three soft wood knocks closing up as the shudder, a wooden floor creak and a wooden rail creaking upward as the strain, then from 0.5 s a wooden drawer slide with cinderblock grit as the first roll")
def heave(p):
    k = p.track("shudder", db=2, fx=[hplp(80, 2600)])
    for at, off, db in ((0.0, 1.8239, 0), (0.13, 0.1522, -2), (0.23, 0.9684, -4)):
        p.add(k, SOFT_WOOD, off, 0.12, at=at, rate=0.8, db=db, fin=0.001, fout=0.08, what="soft wood floor hit")
    s = p.track("strain", db=-7, fx=[hplp(200, 4500)])
    p.add(s, FLOOR_CREAK, 0.055, 0.235, at=0.03, rate=0.75, fin=0.02, fout=0.08, what="wooden floor creak")
    p.add(s, RAIL_CREAK, 0.28, 0.24, at=0.28, rate=0.72, db=4, fin=0.03, fout=0.1, what="wooden rail creak, rising")
    r = p.track("roll", db=11, fx=[hplp(110, 3800)])
    p.add(r, DRAWER, 0.55, 0.42, at=0.48, rate=0.8, fin=0.1, fout=0.22, fshape=0, what="wooden drawer sliding open")
    g = p.track("grit", db=0, fx=[hplp(250, 3200)])
    p.add(g, CINDER, 6.2, 0.4, at=0.5, rate=0.85, fin=0.08, fout=0.22, fshape=0, what="cinderblock scrape on the ground")
    b = p.track("lurch", db=-3, fx=[hplp(60, 1500)])
    p.add(b, BENCH, 0.0076, 0.2, at=0.5, rate=0.7, fin=0.001, fout=0.14, what="softball on a wooden bench")
    p.master_fx = [hplp(60, 5000), TIGHT]


@sound("strain_a", "fx", 0.34, "too few dogs push: one small creak of a wooden rail, going up and giving up")
def strain_a(p):
    s = p.track("creak", fx=[hplp(300, 4500)])
    p.add(s, RAIL_CREAK, 0.285, 0.235, at=0.0, rate=0.85, fin=0.015, fout=0.1, what="wooden rail creak, rising")
    w = p.track("wood", db=-6, fx=[hplp(200, 2500)])
    p.add(w, SHIP, 2.68, 0.3, at=0.0, rate=1.1, fin=0.03, fout=0.15, what="old sailing boat creak, wood stressing")
    p.master_fx = [TIGHT]


@sound("strain_b", "fx", 0.34, "too few dogs push, second take: the dry crackling creak of a wooden floor board")
def strain_b(p):
    s = p.track("creak", fx=[hplp(300, 4200)])
    p.add(s, FLOOR_CREAK, 0.06, 0.235, at=0.0, rate=0.8, fin=0.015, fout=0.1, what="wooden floor creak")
    w = p.track("wood", db=-6, fx=[hplp(200, 2500)])
    p.add(w, SHIP, 3.52, 0.3, at=0.0, rate=1.15, fin=0.03, fout=0.15, what="old sailing boat creak, wood stressing")
    p.master_fx = [TIGHT]


@sound("creak", "fx", 0.85, "a scale or a raft shifting: a slow swell of an old sailing boat's timbers, slowed to 0.85x, with the glide of a wooden door hinge over it")
def creak(p):
    s = p.track("timbers", fx=[hplp(120, 3200)])
    p.add(s, SHIP, 2.67, 0.74, at=0.0, rate=0.85, fin=0.05, fout=0.4, what="old sailing boat creak, wood stressing")
    h = p.track("hinge", db=3, fx=[hplp(250, 3500)])
    p.add(h, HINGE, 3.1, 0.95, at=0.05, rate=1.25, fin=0.12, fout=0.35, what="creaky wood door hinge")
    p.master_fx = [hplp(120, 4500), TIGHT]


@sound("crack_a", "fx", 0.24, "a block starting to crumble: two quick cracks of breaking wood with a tap of two cobblestones and a dry twig on top")
def crack_a(p):
    w = p.track("wood", fx=[hplp(200, 6500)])
    p.add(w, WOOD_CRACK, 1.3549, 0.21, at=0.0, rate=1.0, fin=0.0005, fout=0.1, what="wood cracking")
    c = p.track("stone", db=-6, fx=[hplp(150, 4000)])
    p.add(c, COBBLE, 8.3929, 0.1, at=0.0, rate=0.95, fin=0.0005, fout=0.06, what="cobblestones knocked together")
    t = p.track("twig", db=-14, fx=[hplp(800, 7500)])
    p.add(t, TWIGS, 2.7757, 0.06, at=0.12, rate=0.9, fin=0.0005, fout=0.03, what="twig broken")
    p.master_fx = [hplp(150, 6500), TIGHT]


@sound("crack_b", "fx", 0.24, "a block starting to crumble, second take: another pair of wood cracks, lower, with a different cobblestone tap")
def crack_b(p):
    w = p.track("wood", fx=[hplp(180, 6000)])
    p.add(w, WOOD_CRACK, 0.8102, 0.2, at=0.0, rate=0.9, fin=0.0005, fout=0.09, what="wood cracking")
    c = p.track("stone", db=-6, fx=[hplp(150, 4000)])
    p.add(c, COBBLE, 1.6283, 0.1, at=0.0, rate=0.95, fin=0.0005, fout=0.06, what="cobblestones knocked together")
    p.add(c, COBBLE, 6.8844, 0.08, at=0.09, rate=1.1, db=-7, fin=0.0005, fout=0.05, what="cobblestones knocked together")
    p.master_fx = [hplp(150, 6000), TIGHT]


@sound("crumble", "fx", 0.8, "a block falling apart: wood breaking, slowed a little, rocks tumbling down stone stairs behind it, a trickle of small stones and a soft earth thud in the middle")
def crumble(p):
    w = p.track("break", fx=[hplp(150, 5000)])
    p.add(w, WOOD_BREAK, 0.0678, 0.42, at=0.0, rate=0.85, fin=0.001, fout=0.2, what="wood breaking")
    r = p.track("rocks", db=4, fx=[hplp(120, 5000)])
    p.add(r, ROCKS, 2.646, 0.75, at=0.1, rate=1.15, fin=0.001, fout=0.25, what="rocks rolling down stone stairs")
    s = p.track("pebbles", db=1, fx=[hplp(500, 7000)])
    p.add(s, PEBBLES, 5.1, 0.75, at=0.06, rate=1.0, fin=0.03, fout=0.45, what="stones falling, debris")
    e = p.track("earth", db=-8, fx=[hplp(60, 1800)])
    p.add(e, CINDER, 34.055, 0.16, at=0.24, rate=0.85, fin=0.001, fout=0.1, what="cinderblock thud")
    p.master_fx = [hplp(80, 6500), PUNCH]


@sound("gust", "fx", 1.45, "a gust of wind arriving: a short whistling gust at a window that swells and passes, a gust through trees under it and a flap of nylon as it hits")
def gust(p):
    g = p.track("whistle", fx=[hplp(250, 5000)])
    p.add(g, GUST, 0.45, 1.4, at=0.0, rate=1.0, fin=0.05, fout=0.35, what="short gust of wind")
    w = p.track("trees", db=-30, fx=[hplp(250, 5500)])
    p.add(w, WIND, 90.6, 1.45, at=0.0, rate=1.0, fin=0.5, fout=0.75, what="strong wind in trees")
    f = p.track("flap", db=-46, fx=[hplp(300, 5000)])
    p.add(f, FLAG1, 0.6585, 0.2, at=0.5, rate=0.9, fin=0.01, fout=0.1, what="nylon flag flap")


@sound("stomp_a", "fx", 0.5, "an iron stomper hitting the floor: a metal heater struck with a wooden mallet, damped short, on the thud of a cinderblock, a car hood slam low passed for the weight, a metal barrier and a slowed anvil for the iron clang and a small chain rattle after it")
def stomp_a(p):
    m = p.track("iron", db=-3, fx=[hplp(120, 3500)])
    p.add(m, HEATER, 0.0, 0.7, at=0.0, rate=2.6, db=2, fin=0.001, fout=0.2, what="metal heater hit with a mallet")
    p.add(m, HEATER, 0.0, 0.5, at=0.0, rate=1.3, fin=0.001, fout=0.32, what="metal heater hit with a mallet")
    e = p.track("floor", db=-2, fx=[hplp(60, 2600)])
    p.add(e, CINDER, 34.055, 0.16, at=0.0, rate=0.85, fin=0.001, fout=0.1, what="cinderblock thud")
    h = p.track("weight", db=-3, fx=[hplp(220, 3500)])
    p.add(h, HOOD, 0.288, 0.3, at=0.0, rate=1.0, fin=0.002, fout=0.24, what="car hood slam")
    c = p.track("chain", db=-14, fx=[hplp(1000, 6000)])
    p.add(c, CHAINS, 1.0, 0.2, at=0.08, rate=1.0, fin=0.01, fout=0.14, what="chains rattling")
    k = p.track("clang", db=2, fx=[hplp(250, 3200)])
    p.add(k, BARRIER, 0.291, 0.32, at=0.0, rate=0.9, fin=0.001, fout=0.26, what="metal barrier closing")
    a = p.track("anvil", db=-9, fx=[hplp(400, 3000)])
    p.add(a, ANVIL, 5.837, 0.2, at=0.0, rate=0.55, fin=0.001, fout=0.3, what="anvil hit")
    p.master_fx = [hplp(60, 4500), PUNCH]


@sound("stomp_b", "fx", 0.5, "an iron stomper hitting the floor, second take: the same heater a little lower with a heavy thump on stone and the car hood, barrier and anvil lower")
def stomp_b(p):
    m = p.track("iron", db=-3, fx=[hplp(120, 3500)])
    p.add(m, HEATER, 0.0, 0.7, at=0.0, rate=2.35, db=2, fin=0.001, fout=0.2, what="metal heater hit with a mallet")
    p.add(m, HEATER, 0.0, 0.45, at=0.0, rate=1.17, fin=0.001, fout=0.3, what="metal heater hit with a mallet")
    e = p.track("floor", db=-1, fx=[hplp(90, 3000)])
    p.add(e, STONE_THUMP, 4.553, 0.25, at=0.0, rate=1.0, fin=0.001, fout=0.18, what="heavy thump on stone")
    k = p.track("knock", db=-3, fx=[hplp(150, 3000)])
    p.add(k, COBBLE, 4.2144, 0.1, at=0.0, rate=0.8, fin=0.001, fout=0.06, what="cobblestones knocked together")
    c = p.track("chain", db=-14, fx=[hplp(1000, 6000)])
    p.add(c, CHAINS, 1.5, 0.2, at=0.08, rate=1.0, fin=0.01, fout=0.14, what="chains rattling")
    h = p.track("weight", db=-5, fx=[hplp(220, 3500)])
    p.add(h, HOOD, 0.288, 0.3, at=0.0, rate=0.95, fin=0.002, fout=0.24, what="car hood slam")
    k = p.track("clang", db=1, fx=[hplp(250, 3200)])
    p.add(k, BARRIER, 0.289, 0.32, at=0.0, rate=0.8, fin=0.001, fout=0.26, what="metal barrier closing")
    a = p.track("anvil", db=-9, fx=[hplp(400, 3000)])
    p.add(a, ANVIL, 3.868, 0.2, at=0.0, rate=0.5, fin=0.001, fout=0.3, what="anvil hit")
    p.master_fx = [hplp(60, 4500), PUNCH]


@sound("fuse", "fx", 2.6, "a burning fuse, seamless loop: a real fuse burning close up, two takes a half loop apart so the joins never meet, with a little sparkler crackle on top")
def fuse(p):
    looping(p, 2.6)
    f = p.track("fuse", fx=[hplp(500, 7500)])
    bed(p, f, FUSE, 5.0, 2.6, 0.4, what="fuse burning")
    g = p.track("fuse 2", db=-3, fx=[hplp(500, 7500)])
    bed(p, g, FUSE, 6.9, 2.6, 0.4, at=1.3, what="fuse burning")
    s = p.track("sparks", db=-14, fx=[hplp(1000, 8000)])
    bed(p, s, SPARKLER, 5.0, 2.6, 0.3, at=0.7, what="sparkler burning")


@sound("tock", "fx", 0.11, "one tick of a running fuse: a wall clock tick over a second clock's drier tick and a pianissimo woodblock for the wood")
def tock(p):
    w = p.track("clock", fx=[hplp(250, 6000)])
    p.add(w, WALL_CLOCK, 0.0425, 0.09, at=0.0, rate=0.95, fin=0.001, fout=0.05, what="wall clock tick")
    c = p.track("clock 2", db=-6, fx=[hplp(700, 6500)])
    p.add(c, CLOCK, 1.858, 0.05, at=0.0, rate=0.9, fin=0.001, fout=0.03, what="clock tick")
    b = p.track("block", db=-4, fx=[hplp(400, 4500)])
    p.add(b, WOODBLOCK, 0.0065, 0.1, at=0.002, rate=0.85, fin=0.001, fout=0.05, what="woodblock, pp")


@sound("pass", "fx", 0.22, "a bomb changing paws: a small swish, then a pat on a pillow and a short muted tonk of a low cowbell as the iron shell")
def pass_(p):
    s = p.track("swish", db=-3, fx=[hplp(300, 6000)])
    p.add(s, SWISH, 0.088, 0.13, at=0.0, rate=1.2, fin=0.004, fout=0.06, what="whoosh, short swish")
    k = p.track("pat", fx=[hplp(110, 2600)])
    p.add(k, PILLOW, 0.0898, 0.14, at=0.055, rate=1.05, fin=0.001, fout=0.08, what="pillow hit")
    c = p.track("shell", db=-9, fx=[hplp(200, 2600)])
    p.add(c, COWBELL_SOFT, 0.0, 0.1, at=0.058, rate=0.72, fin=0.001, fout=0.08, what="cowbell hit, v2")
    p.master_fx = [TIGHT]


@sound("plant", "fx", 0.42, "a bomb thumping onto a stone wall: a softball on a wooden bench slowed for the body, two cobblestones for the wall, a short ring of a struck metal heater as the iron shell and a pillow for the squash")
def plant(p):
    b = p.track("body", fx=[hplp(70, 2800)])
    p.add(b, BENCH, 0.0076, 0.28, at=0.0, rate=0.82, fin=0.001, fout=0.18, what="softball on a wooden bench")
    c = p.track("wall", db=-1, fx=[hplp(150, 4500)])
    p.add(c, COBBLE, 2.9693, 0.12, at=0.0, rate=0.85, fin=0.001, fout=0.07, what="cobblestones knocked together")
    m = p.track("shell", db=-7, fx=[hplp(180, 2400)])
    p.add(m, HEATER, 0.0, 0.5, at=0.0, rate=1.8, fin=0.001, fout=0.24, what="metal heater hit with a mallet")
    s = p.track("squash", db=-5, fx=[hplp(90, 1600)])
    p.add(s, PILLOW, 0.0898, 0.16, at=0.012, rate=0.85, fin=0.002, fout=0.1, what="pillow hit")
    p.master_fx = [hplp(60, 5000), PUNCH]


@sound("blast", "fx", 1.15, "a cartoon explosion: a toy pop gun and a balloon burst slowed down as the pop, a concert bass drum and a real explosion low passed so it is round instead of harsh, a pillow flump and small stones raining down after it")
def blast(p):
    g = p.track("pop", db=-4, fx=[hplp(200, 5000)])
    p.add(g, POPGUN, 0.0, 0.25, at=0.0, rate=0.78, fin=0.0005, fout=0.15, what="toy pop gun")
    b = p.track("balloon", db=-3, fx=[hplp(80, 3500)])
    p.add(b, BALLOON, 0.0, 0.25, at=0.0, rate=0.62, fin=0.0005, fout=0.2, what="balloon burst")
    d = p.track("drum", db=2, fx=[hplp(45, 1500)])
    p.add(d, BASS_DRUM, 0.0, 0.8, at=0.0, rate=1.15, fin=0.001, fout=0.5, what="concert bass drum hit")
    t = p.track("boom", db=-7, fx=[hplp(90, 1600)])
    p.add(t, TNT, 2.18, 0.95, at=0.004, rate=1.0, fin=0.003, fout=0.75, what="explosion")
    f = p.track("flump", db=-8, fx=[hplp(120, 2500)])
    p.add(f, FLUMP, 0.06, 0.3, at=0.06, rate=0.85, fin=0.02, fout=0.2, what="pillow flump")
    s = p.track("stones", db=-1, fx=[hplp(400, 5500)])
    p.add(s, PEBBLES, 5.6, 0.9, at=0.27, rate=1.0, fin=0.05, fout=0.55, what="stones falling, debris")
    p.master_fx = [hplp(45, 5500), PUNCH]


@sound("letter_ok", "fx", 0.5, "a letter block bumped in the right order: a violin pizzicato A4 with a marimba under it, a celesta an octave up and a small wood knock as the bump. The game raises its pitch letter by letter")
def letter_ok(p):
    k = p.track("bump", db=-10, fx=[hplp(150, 2500)])
    p.add(k, SOFT_WOOD, 1.8239, 0.1, at=0.0, rate=1.2, fin=0.001, fout=0.06, what="soft wood floor hit")
    v = p.track("pizz", fx=[hplp(180, 9000)])
    note(p, v, "vlnpizz", n("A4"), 0.0, 0.2, layer=4, fout=0.28)
    m = p.track("marimba", db=-5, fx=[hplp(150, 9000)])
    note(p, m, "marimba", n("A4"), 0.0, 0.2, layer=2, fout=0.28)
    c = p.track("celesta", db=-8, fx=[hplp(400, 10000)])
    note(p, c, "celesta", n("A5"), 0.0, 0.2, layer=1, fout=0.28)


@sound("letter_bad", "fx", 0.42, "a wrong letter block: a dull knock on a tree stump and the A# to A wiggle from the theme's bass line, two cello plucks doubled by a short muted trumpet")
def letter_bad(p):
    k = p.track("knock", db=-3, fx=[hplp(120, 1800)])
    p.add(k, STUMP, 0.0034, 0.14, at=0.0, rate=0.8, fin=0.001, fout=0.08, what="wooden mallet on a tree stump")
    c = p.track("cello", fx=[hplp(110, 3500)])
    t = p.track("trumpet", db=-9, fx=[hplp(200, 3000)])
    for at, nm, d, fo in ((0.0, "Bb3", 0.08, 0.05), (0.13, "A3", 0.13, 0.15)):
        note(p, c, "cellopizz", n(nm), at, d, layer=2, fout=fo)
        note(p, t, "trumpetm", n(nm), at, d, layer=1, fin=0.01, fout=fo)
    p.master_fx = [TIGHT]


@sound("word", "fx", 1.4, "the word is spelled: the one-bar hook of the Word Bomb theme played as a quick flourish (A4 A5 E5 C#5 D5 C#5 in the theme's own 3-3-3-3-2-2 rhythm) on celesta, violin pizzicato and glockenspiel, landing on a rolled harp A major chord with a cello pluck")
def word(p):
    e = 0.048
    c = p.track("celesta", fx=[hplp(200, 10000)])
    v = p.track("pizz", db=-1, fx=[hplp(180, 9000)])
    g = p.track("glock", db=-13, fx=[hplp(500, 10500)])
    h = p.track("harp", db=-7, fx=[hplp(100, 10000)])
    b = p.track("cello", db=-6, fx=[hplp(80, 4000)])
    for s, nm, d in ((0, "A4", 3), (3, "A5", 3), (6, "E5", 3), (9, "C#5", 3), (12, "D5", 2), (14, "C#5", 2)):
        note(p, c, "celesta", n(nm), s * e, d * e, layer=1, fout=0.12)
        note(p, v, "vlnpizz", n(nm), s * e, d * e, layer=4, fout=0.1)
        note(p, g, "glock", n(nm) + 12, s * e, d * e, layer=1, fout=0.1)
    land = 16 * e
    chord(p, h, "harp", [n(x) for x in ("A3", "E4", "A4", "C#5", "E5", "A5")], land - 0.05, 0.3, fout=0.35, spread=0.014)
    note(p, c, "celesta", n("A5"), land, 0.25, layer=1, fout=0.36)
    note(p, v, "vlnpizz", n("A4"), land, 0.25, layer=4, fout=0.3)
    note(p, g, "glock", n("A6"), land, 0.25, layer=1, fout=0.36)
    note(p, b, "cellopizz", n("A2"), land, 0.25, layer=1, fout=0.3)


@sound("flip_a", "fx", 0.18, "blocks swapping up: a soft wood hit, then a violin pizzicato E5 on a high log drum tap, over a flick of nylon")
def flip_a(p):
    w = p.track("wood", db=4, fx=[hplp(200, 3500)])
    p.add(w, SOFT_WOOD, 0.9684, 0.08, at=0.0, rate=1.25, fin=0.001, fout=0.04, what="soft wood floor hit")
    z = p.track("pizz", db=-7, fx=[hplp(200, 6000)])
    note(p, z, "vlnpizz", n("E5"), 0.04, 0.05, layer=1, fout=0.09)
    l = p.track("log", db=1, fx=[hplp(200, 5000)])
    p.add(l, LOG_HI, 0.0, 0.16, at=0.04, rate=1.5, fin=0.001, fout=0.08, what="log drum, high, v1")
    f = p.track("flick", db=-14, fx=[hplp(800, 6500)])
    p.add(f, FLAG1, 0.672, 0.09, at=0.0, rate=1.2, fin=0.004, fout=0.05, what="nylon flag flutter and snap")
    p.master_fx = [TIGHT]


@sound("flip_b", "fx", 0.18, "blocks swapping back, down: a soft wood hit, then a violin pizzicato C#5 on a low log drum tap, over a flick of nylon")
def flip_b(p):
    w = p.track("wood", db=4, fx=[hplp(200, 3500)])
    p.add(w, SOFT_WOOD, 0.1522, 0.08, at=0.0, rate=1.25, fin=0.001, fout=0.04, what="soft wood floor hit")
    z = p.track("pizz", db=-7, fx=[hplp(200, 6000)])
    note(p, z, "vlnpizz", n("C#5"), 0.04, 0.05, layer=1, fout=0.09)
    l = p.track("log", db=1, fx=[hplp(200, 5000)])
    p.add(l, LOG_LO, 0.0, 0.16, at=0.04, rate=1.5, fin=0.001, fout=0.08, what="log drum, low, v1")
    f = p.track("flick", db=-14, fx=[hplp(800, 6500)])
    p.add(f, FLAG1, 0.6585, 0.09, at=0.0, rate=1.2, fin=0.004, fout=0.05, what="nylon flag flap")
    p.master_fx = [TIGHT]


@sound("portal", "fx", 0.8, "stepping through a portal: a big whoosh slowed to 0.7x, a quick harp glide up A major that lands on a celesta A5 and E6, and a brush of a bell tree fading behind it")
def portal(p):
    s = p.track("whoosh", db=-2, fx=[hplp(200, 5000)])
    p.add(s, SWISH, 1.75, 0.26, at=0.0, rate=0.7, fin=0.03, fout=0.18, what="whoosh, bigger swish")
    h = p.track("harp", fx=[hplp(180, 9000)])
    for i, nm in enumerate(("A4", "B4", "C#5", "E5", "F#5", "A5", "B5", "C#6")):
        note(p, h, "harp", n(nm), 0.02 + i * 0.034, 0.12 + i * 0.012, db=-3 + i * 0.4, fout=0.25)
    c = p.track("celesta", db=-6, fx=[hplp(400, 10000)])
    note(p, c, "celesta", n("A5"), 0.25, 0.15, layer=1, fout=0.35)
    note(p, c, "celesta", n("E6"), 0.29, 0.15, layer=1, fout=0.35)
    b = p.track("bells", db=-10, fx=[hplp(1000, 9000)])
    p.add(b, BELLTREE, 0.1, 0.7, at=0.08, rate=1.0, fin=0.05, fout=0.45, what="bell tree stroke")


@sound("ghost_wake_a", "fx", 0.62, "a grumpy ghost notices you, with a muted trumpet growling the theme's A# to A wiggle: a man's grumpy grunt sped up 1.15x so it is smaller, with a thin airy ooh behind it and two soft echoes")
def ghost_wake_a(p):
    def cut(t, at):
        p.add(t, GRUNT, 0.04, 0.47, at=at, rate=1.15, fin=0.01, fout=0.12, what="a man's grumpy grunt")
    echoed(p, "grunt", [hplp(170, 3500)], [(0.1, -13), (0.19, -19)], cut)
    o = p.track("ooh", db=-10, fx=[hplp(250, 3000)])
    p.add(o, SAD_GHOST, 1.0, 0.45, at=0.03, rate=0.8, fin=0.06, fout=0.25, what="a voice as a sad ghost, ooh")
    t = p.track("trumpet", db=-5, fx=[hplp(180, 2800)])
    note(p, t, "trumpetm", n("Bb3"), 0.0, 0.1, layer=3, fin=0.015, fout=0.05)
    note(p, t, "trumpetm", n("A3"), 0.14, 0.16, layer=3, fin=0.015, fout=0.16)
    p.master_fx = [hplp(160, 4000), TIGHT]


@sound("ghost_wake_b", "fx", 0.62, "a grumpy ghost notices you, with a muted trumpet growling the theme's A# to A wiggle, second take: an annoyed ugh from the same voice actor, sped up 1.25x")
def ghost_wake_b(p):
    def cut(t, at):
        p.add(t, UGH, 0.0, 0.42, at=at, rate=1.2, fin=0.015, fout=0.14, what="a man's annoyed ugh")
    echoed(p, "ugh", [hplp(170, 3500)], [(0.1, -13), (0.19, -19)], cut)
    o = p.track("ooh", db=-10, fx=[hplp(250, 3000)])
    p.add(o, SAD_GHOST, 1.6, 0.42, at=0.03, rate=0.8, fin=0.06, fout=0.25, what="a voice as a sad ghost, ooh")
    t = p.track("trumpet", db=-5, fx=[hplp(180, 2800)])
    note(p, t, "trumpetm", n("Bb4"), 0.0, 0.1, layer=3, fin=0.015, fout=0.05)
    note(p, t, "trumpetm", n("A4"), 0.14, 0.16, layer=3, fin=0.015, fout=0.16)
    p.master_fx = [hplp(160, 4000), TIGHT]


@sound("ghost_shy_a", "fx", 0.4, "a shy ghost caught peeking, with two tiny violin plucks dropping behind it: the start of a startled little oh, sped up 1.28x so it sits on an A, with two soft echoes")
def ghost_shy_a(p):
    def cut(t, at):
        p.add(t, OH, 0.045, 0.27, at=at, rate=1.28, fin=0.006, fout=0.12, what="a startled oh")
    echoed(p, "oh", [hplp(350, 3500)], [(0.085, -13), (0.16, -19)], cut)
    z = p.track("pizz", db=-6, fx=[hplp(300, 7000)])
    note(p, z, "vlnpizz", n("A5"), 0.0, 0.05, layer=1, fout=0.06)
    note(p, z, "vlnpizz", n("E5"), 0.08, 0.08, layer=1, fout=0.12)
    p.master_fx = [TIGHT]


@sound("ghost_shy_b", "fx", 0.4, "a shy ghost caught peeking, with two tiny violin plucks dropping behind it, second take: a short high whine with a tiny squeaky toy squeeze, two soft echoes")
def ghost_shy_b(p):
    def cut(t, at):
        p.add(t, WHINE, 0.08, 0.2, at=at, rate=0.9, fin=0.008, fout=0.11, what="a short whine")
    echoed(p, "eep", [hplp(350, 3000)], [(0.085, -13), (0.16, -19)], cut)
    s = p.track("squeak", db=-10, fx=[hplp(400, 3500)])
    p.add(s, SQUEAK, 0.0284, 0.12, at=0.0, rate=0.95, fin=0.003, fout=0.06, what="squeaky toy squeeze")
    z = p.track("pizz", db=-6, fx=[hplp(300, 7000)])
    note(p, z, "vlnpizz", n("C#6"), 0.0, 0.05, layer=1, fout=0.06)
    note(p, z, "vlnpizz", n("A5"), 0.08, 0.08, layer=1, fout=0.12)
    p.master_fx = [TIGHT]


@sound("ghost_big", "fx", 2.0, "the giant ghost moans: the sad ghost voice at less than half speed, sunk to an A, so it is a big wobbly ooh, with a grumpy grunt slowed to 0.6x under its start, a soft French horn A2 and E3 swelling with it and two echoes")
def ghost_big(p):
    def cut(t, at):
        p.add(t, SAD_GHOST, 0.45, 0.86, at=at, rate=0.443, fin=0.1, fout=0.7, what="a voice as a sad ghost, ooh")
    echoed(p, "ooh", [hplp(90, 2600)], [(0.17, -11), (0.33, -17)], cut)
    g = p.track("grunt", db=-7, fx=[hplp(90, 1600)])
    p.add(g, GRUNT, 0.04, 0.47, at=0.02, rate=0.6, fin=0.04, fout=0.4, what="a man's grumpy grunt")
    r = p.track("horn", db=-9, fx=[hplp(80, 2200)])
    note(p, r, "horn", n("A2"), 0.05, 0.9, layer=1, fin=0.3, fout=0.8)
    note(p, r, "horn", n("E3"), 0.12, 0.8, layer=1, db=-3, fin=0.3, fout=0.8)
    p.master_fx = [hplp(80, 3000), TIGHT]


@sound("lamp", "fx", 0.75, "a lantern lighting: a match catching, a small swing of a metal lantern and two celesta notes rising a fifth (A5, E6) over a soft harp A4")
def lamp(p):
    f = p.track("flame", db=-1, fx=[hplp(250, 6500)])
    p.add(f, MATCH, 0.055, 0.5, at=0.0, rate=0.9, fin=0.002, fout=0.38, what="match catching fire")
    l = p.track("lantern", db=8, fx=[hplp(700, 7000)])
    p.add(l, LANTERN, 2.36, 0.12, at=0.02, rate=1.0, fin=0.002, fout=0.07, what="metal lantern swinging")
    c = p.track("celesta", db=0, fx=[hplp(300, 9000)])
    note(p, c, "celesta", n("A5"), 0.06, 0.2, layer=1, fout=0.4)
    note(p, c, "celesta", n("E6"), 0.15, 0.2, layer=1, fout=0.38)
    h = p.track("harp", db=-4, fx=[hplp(150, 8000)])
    note(p, h, "harp", n("A4"), 0.06, 0.25, fout=0.4)
    p.master_fx = [TIGHT]


@sound("rumble", "fx", 3.6, "something huge rolling after you, seamless loop: a boulder roll that turns over four times in the loop, a bowling ball on a lane slowed down for the body, stone sliding on sand for the grit and one soft uneven thump each turn")
def rumble(p):
    turn = 0.9
    looping(p, 4 * turn)
    b = p.track("boulder", db=-8, fx=[hplp(90, 1800)])
    k = 0
    while k * turn < 12:
        if p.add(b, BOULDER, 0.0, 0.8065, at=k * turn, rate=0.8, fin=0.1, fout=0.108, what="boulder rolling") is None:
            break
        k += 1
    w = p.track("lane", db=-3, fx=[hplp(150, 1800)])
    bed(p, w, BOWLING, 0.55, 3.6, 0.3, rate=0.53, what="bowling ball rolling on a lane")
    s = p.track("grit", db=5, fx=[hplp(250, 1400), hplp(0, 1600)])
    bed(p, s, STONE_SLIDE, 2.4, 3.6, 0.5, at=1.7, rate=0.9, what="stone slab sliding on sand")
    t = p.track("thump", db=4, fx=[hplp(90, 1600)])
    hits = [(0.12, 0.6685, 0), (1.05, 3.1888, -3), (1.9, 1.8678, 2), (2.83, 0.6685, -4)]
    for c in range(3):
        for at, off, db in hits:
            p.add(t, STONE_THUMP, off, 0.3, at=c * 3.6 + at, rate=0.9, db=db, fin=0.004, fout=0.22, what="heavy thump on stone")


FS = "https://freesound.org/people/"
credits.RECORDINGS.update({f"_downloads/{path}": (f"Freesound #{num} {title}, by {user}", f"{FS}{user}/sounds/{num}/", credits.CC0) for path, num, title, user in [
    ("booth-r1/flac/fs792080.flac", 792080, "Dartsboard", "Ultra-Edward"),
    ("booth-r1/flac/fs814305.flac", 814305, "Pop Gun", "qubodup"),
    ("booth-r1/flac/fs82121.flac", 82121, "Balloon-Burst-07.wav", "Gniffelbaf"),
    ("booth-r1/flac/fs675479.flac", 675479, "S31-35 Shooting gallery or anvil.wav", "craigsmith"),
    ("booth-r1/flac/fs636878.flac", 636878, "Deep Metal Hit 1b (a metal heater hit with a wooden mallet)", "MathewHenry"),
    ("avatar-dungeon-r1/flac/fs268055.flac", 268055, "two large cobblestone blocks", "jobel0092"),
    ("avatar-dungeon-r1/flac/fs669719.flac", 669719, "heavy thumps on stone.wav", "vestibule-door"),
    ("avatar-dungeon-r1/flac/fs424169.flac", 424169, "stone_sliding.wav", "Rooms_Boxes"),
    ("avatar-dungeon-r1/flac/fs675456.flac", 675456, "S09-03 Rattling chains or spurs", "craigsmith"),
    ("heist2-r1/fs_329516.mp3", 329516, "Hood Impact", "LPA134"),
    ("heist2-r1/fs_165808.mp3", 165808, "Explosion with debris - authentic", "sidohzen"),
    ("heist2-r1/fs_550342.mp3", 550342, "Foley_Stones_Falls_Debris_Stereo_DR05.wav", "Nox_Sound"),
    ("wob-park-r2/flac/fs572645.flac", 572645, "Wood Floor Creak", "sthran"),
    ("wob-park-r2/flac/fs618083.flac", 618083, "2022-02-06 wood creak 3.wav", "sit_walk"),
    ("wob-park-r2/flac/fs183450.flac", 183450, "Wood Crack 5", "utsuru"),
    ("wob-park-r2/flac/fs183453.flac", 183453, "Wood Crack 1", "utsuru"),
    ("wob-park-r2/flac/fs381853.flac", 381853, "wind_gust_short_sqeeeek.wav", "sqeeeek"),
    ("wob-park-r2/flac/fs488660.flac", 488660, "Tumbling Rocks", "Fission9"),
    ("wob-park-r2/flac/fs534094.flac", 534094, "clock-tick-01.flac", "pbimal"),
    ("wob-park-r2/flac/fs412751.flac", 412751, "ticking of the clock 01.wav", "blukotek"),
    ("wob-park-r2/flac/fs675770.flac", 675770, "S31-06 Fuse burning.wav", "craigsmith"),
    ("wob-park-r2/flac/fs316682.flac", 316682, "sparkler_fuse_nm.wav", "Alex_hears_things"),
    ("wob-park-r2/flac/fs807186.flac", 807186, "Boulder Roll", "sound368"),
    ("wob-park-r2/flac/fs125744.flac", 125744, "bowling_roll-nofadeout.ogg", "qubodup"),
    ("wob-park-r2/flac/fs818150.flac", 818150, "Sadiquecat MKE600 - Grumpy - Ughaann", "Sadiquecat"),
    ("wob-park-r2/flac/fs801011.flac", 801011, "Annoyed - Ughh 2", "Sadiquecat"),
    ("wob-park-r2/flac/fs242675.flac", 242675, "startled oh.wav", "Reitanna"),
    ("wob-park-r2/flac/fs343882.flac", 343882, "weird whine.wav", "Reitanna"),
    ("wob-park-r2/flac/fs516445.flac", 516445, "Sad ghost", "moogsy"),
    ("wob-park-r2/flac/fs256799.flac", 256799, "Match Ignition 8", "HunteR4708"),
    ("wob-park-r2/flac/fs411530.flac", 411530, "Lantern swinging.wav", "happy_boozer"),
]})
credits.RECORDINGS.update({
    "_downloads/parks-r1/flac/bsb2360.flac": ("BigSoundBank #2360 Metal barrier: Closure #3, by Joseph Sardin", "https://bigsoundbank.com/grinding-metal-barrier-closure-3-s2360.html", credits.CC0),
    "_downloads/bigsoundbank-garden/flac/1299.flac": ("BigSoundBank #1299 Broken twigs #1, by Joseph Sardin", "https://bigsoundbank.com/broken-twigs-1-s1299.html", credits.CC0),
    "_downloads/bigsoundbank-garden-r2/flac/1452.flac": ("BigSoundBank #1452 Strong wind and trees #3, by Joseph Sardin", "https://bigsoundbank.com/strong-wind-and-trees-3-s1452.html", credits.CC0),
})
credits.LIBRARIES.append(("VCSL/Idiophones/Struck Idiophones/Slit Drum/", "VCSL slit drum (log drum) samples", "https://github.com/sgossner/VCSL", credits.CC0))
