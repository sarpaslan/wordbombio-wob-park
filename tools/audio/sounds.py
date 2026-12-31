from lib import dl, perc, vcsl, n, note, chord
from rpp import hplp, eq4, comp

SOUNDS = {}

FLAG1 = dl("wob-park-r1/flac/bsb1787.flac")
FLAG3 = dl("wob-park-r1/flac/bsb1789.flac")
KEYS = dl("wob-park-r1/flac/bsb0445.flac")
RUSK = dl("wob-park-r1/flac/bsb0407.flac")
SOFT_WOOD = dl("booth-r1/flac/fs732813.flac")
PILLOW = dl("booth-r1/flac/fs872227.flac")
FLUMP = dl("booth-r1/flac/fs728541.flac")
BENCH = dl("booth-r1/flac/fs330523.flac")
STUMP = dl("booth-r1/flac/fs386228.flac")
SQUEAK = dl("booth-r1/flac/bsb3332.flac")
SNOW = dl("bigsoundbank-garden/flac/3363.flac")
LUGGAGE = dl("parks-r1/flac/fs434782.flac")
DOORSTOP = dl("parks-r1/flac/fs679988.flac")
SPRINGBOARD = dl("parks-r1/flac/fs119794.flac")
WHISTLE = dl("parks-r1/flac/fs517633.flac")
FINS = dl("parks-r1/flac/fs788409.flac")
SWISH = dl("avatar-dungeon-r1/flac/fs181577.flac")
SHIP = dl("parks-r1/flac/fs675785.flac")
FOOTDRAG = dl("avatar-dungeon-r1/flac/fs616305.flac")
CINDER = dl("avatar-dungeon-r1/flac/fs530989.flac")
SLAB = dl("avatar-dungeon-r1/flac/fs844329.flac")
HINGE = dl("avatar-dungeon-r1/flac/fs456816.flac")
DRAWER = dl("heist2-r1/fs_552153.mp3")
LATCH = dl("heist2-r1/fs_815493.mp3")
BOLT = dl("heist2-r1/fs_445774.mp3")
TORCH = dl("heist2-r1/fs_457463.mp3")
POOL = dl("coaster-splash-r2/flac/fs567942.flac")
WATER_JUMP = dl("coaster-splash-r2/flac/fs585744.flac")
PFFT = dl("coaster-splash-r2/flac/fs131302.flac")
WOODBLOCK = vcsl("Idiophones/Struck Idiophones/Woodblock/wood_click_pp_rr1.wav")
WOODBLOCK2 = vcsl("Idiophones/Struck Idiophones/Woodblock/wood_click_pp_rr2.wav")
COWBELL = perc("VSCO2-CE/Cowbell1_Hit_v4_rr1_Sum-PB.wav")
COWBELL_SOFT = perc("VSCO2-CE/Cowbell1_Hit_v2_rr2_Sum-PB.wav")

TIGHT = comp(-6, 4, 0, 60, 25)
PUNCH = comp(-8, 4, 0, 1500, 45)


def sound(name, kind, length, desc):
    def deco(fn):
        SOUNDS[name] = dict(kind=kind, length=length, desc=desc, fn=fn)
        return fn
    return deco


@sound("jump_a", "fx", 0.15, "a light quick hop: a short real whoosh (a swish through the air) as the fwip of the hop, the snap of a shaken nylon flag under it, the low air of a diving-fin whoosh and a faint soft wood tap as the push off")
def jump_a(p):
    s = p.track("swish", fx=[hplp(250, 7000)])
    p.add(s, SWISH, 0.088, 0.15, at=0.0, rate=1.0, fin=0.004, fout=0.06, what="whoosh, short swish")
    f = p.track("flutter", db=-9, fx=[hplp(300, 7000)])
    p.add(f, FLAG1, 0.672, 0.1, at=0.0, rate=1.1, fin=0.004, fout=0.05, what="nylon flag flutter and snap")
    w = p.track("air", db=-8, fx=[hplp(50, 1200)])
    p.add(w, FINS, 4.862, 0.12, at=0.0, rate=1.35, fin=0.004, fout=0.05, what="diving fin whoosh, low air")
    k = p.track("push", db=-16, fx=[hplp(150, 2200)])
    p.add(k, SOFT_WOOD, 0.9684, 0.08, at=0.0, rate=1.1, fin=0.001, fout=0.05, what="soft wood floor hit")
    p.master_fx = [hplp(60, 7000), TIGHT]


@sound("jump_b", "fx", 0.15, "a light quick hop, second take: the bigger whoosh of the same recording sped up 1.3x so it is light, a flap of a second nylon flag, the low air of a different diving-fin whoosh and a faint pillow push off")
def jump_b(p):
    s = p.track("swish", fx=[hplp(250, 7000)])
    p.add(s, SWISH, 1.79, 0.18, at=0.0, rate=1.3, fin=0.004, fout=0.06, what="whoosh, bigger swish")
    f = p.track("flutter", db=-10, fx=[hplp(300, 7000)])
    p.add(f, FLAG3, 2.16, 0.1, at=0.0, rate=1.15, fin=0.004, fout=0.05, what="nylon flag flap")
    w = p.track("air", db=-8, fx=[hplp(50, 1200)])
    p.add(w, FINS, 11.412, 0.12, at=0.0, rate=1.45, fin=0.004, fout=0.05, what="diving fin whoosh, low air")
    k = p.track("push", db=-15, fx=[hplp(120, 1800)])
    p.add(k, PILLOW, 0.0898, 0.08, at=0.0, rate=1.15, fin=0.001, fout=0.05, what="pillow hit")
    p.master_fx = [hplp(60, 7000), TIGHT]


@sound("land", "fx", 0.17, "a soft paw thump on grass: a soft wood-floor hit slowed down, a pillow hit under it and a few grains of a step in snow as the grass")
def land(p):
    th = p.track("thump", db=-4, fx=[hplp(110, 2600)])
    p.add(th, SOFT_WOOD, 0.9684, 0.15, at=0.0, rate=0.85, fin=0.001, fout=0.09, what="soft wood floor hit")
    pl = p.track("pillow", fx=[hplp(100, 2200)])
    p.add(pl, PILLOW, 0.0898, 0.16, at=0.0, rate=0.95, fin=0.002, fout=0.1, what="pillow hit")
    gr = p.track("grass", db=-10, fx=[hplp(1200, 6500)])
    p.add(gr, SNOW, 6.755, 0.13, at=0.004, rate=1.0, fin=0.005, fout=0.07, what="step in snow, crunch grains")
    p.master_fx = [TIGHT]


@sound("boop", "fx", 0.25, "a tiny cute squeak: the squeeze of a rubber squeaky toy, slowed a little and low passed so it stays round, over a faint pillow bump")
def boop(p):
    sq = p.track("squeak", fx=[hplp(400, 3800), hplp(0, 5500)])
    p.add(sq, SQUEAK, 0.0284, 0.19, at=0.0, rate=0.86, fin=0.003, fout=0.09, what="squeaky toy squeeze")
    bp = p.track("bump", db=-12, fx=[hplp(80, 1500)])
    p.add(bp, PILLOW, 0.0898, 0.12, at=0.0, rate=1.0, fin=0.002, fout=0.07, what="pillow hit")


@sound("push_a", "fx", 0.3, "a wooden crate scraped a little way over dirt: a slice of a wooden drawer sliding, slowed to 0.85x for weight, with the grit of a cinderblock dragged on the ground low passed under it")
def push_a(p):
    s = p.track("wood", fx=[hplp(140, 4500)])
    p.add(s, DRAWER, 0.68, 0.24, at=0.0, rate=0.85, fin=0.012, fout=0.17, fshape=0, what="wooden drawer sliding open")
    g = p.track("grit", db=-7, fx=[hplp(250, 3500)])
    p.add(g, CINDER, 6.2, 0.25, at=0.0, rate=0.9, fin=0.012, fout=0.17, fshape=0, what="cinderblock scrape on the ground")
    p.master_fx = [hplp(120, 5000), TIGHT]


@sound("push_b", "fx", 0.3, "a wooden crate scraped a little way, second take: a foot dragged on the ground slowed to 0.75x as the dirt, with a later slice of the wooden drawer slide for the wood")
def push_b(p):
    d = p.track("drag", fx=[hplp(150, 3800)])
    p.add(d, FOOTDRAG, 1.545, 0.17, at=0.0, rate=0.75, fin=0.012, fout=0.12, what="foot drag")
    s = p.track("wood", db=-4, fx=[hplp(140, 4500)])
    p.add(s, DRAWER, 0.84, 0.24, at=0.0, rate=0.9, fin=0.015, fout=0.15, what="wooden drawer sliding open")
    p.master_fx = [hplp(120, 5000), TIGHT]


@sound("thud", "fx", 0.5, "a heavy wooden crate dropping into a pit: a softball on a wooden bench slowed to 0.75x as the body, a mallet on a tree stump for the wood, a dropped bag for the low end and the thud of a cinderblock as the earth, with a small settling knock")
def thud(p):
    b = p.track("body", fx=[hplp(45, 3000)])
    p.add(b, BENCH, 0.0076, 0.34, at=0.0, rate=0.75, fin=0.001, fout=0.2, what="softball on a wooden bench")
    s = p.track("wood", db=-7, fx=[hplp(120, 4500)])
    p.add(s, STUMP, 0.0034, 0.2, at=0.0, rate=0.8, fin=0.001, fout=0.12, what="wooden mallet on a tree stump")
    l = p.track("drop", db=-6, fx=[hplp(40, 1400)])
    p.add(l, LUGGAGE, 0.1799, 0.14, at=0.0, rate=0.9, fin=0.001, fout=0.08, what="dropped luggage, first hit")
    e = p.track("earth", db=-7, fx=[hplp(60, 2200)])
    p.add(e, CINDER, 34.055, 0.16, at=0.0, rate=0.85, fin=0.001, fout=0.1, what="cinderblock thud")
    k = p.track("settle", db=-14, fx=[hplp(120, 3000)])
    p.add(k, SOFT_WOOD, 1.8239, 0.1, at=0.16, rate=0.8, fin=0.001, fout=0.07, what="soft wood floor hit")
    p.master_fx = [hplp(40, 5000), PUNCH]


@sound("key", "fx", 0.55, "picking up the golden key: one real shake of a bunch of keys in a hand, slowed to 0.75x so its jingle survives the 22 kHz encode, with a two-note soft glockenspiel sparkle (B6, E7)")
def key(p):
    k = p.track("keys", fx=[hplp(700, 10500)])
    p.add(k, KEYS, 3.7245, 0.3, at=0.0, rate=0.75, fin=0.002, fout=0.18, what="keys shaken in a hand")
    g = p.track("glock", db=-8, fx=[hplp(500, 11000)])
    note(p, g, "glock", n("B6"), 0.06, 0.1, layer=1, fout=0.08)
    note(p, g, "glock", n("E7"), 0.13, 0.3, layer=1, fout=0.25)


@sound("unlock", "fx", 0.72, "the doghouse door unlocking: a wooden playhouse bolt slid and clacked, then a short creak of a wooden door on its hinge (a creaky door slowed to 0.85x) over the wood stress of an old sailing boat")
def unlock(p):
    b = p.track("bolt", fx=[hplp(200, 9000)])
    p.add(b, BOLT, 10.058, 0.27, at=0.0, rate=1.0, fin=0.002, fout=0.07, what="wendy house bolt lock, slide and clack")
    c = p.track("creak", db=-5, fx=[hplp(350, 5500)])
    p.add(c, HINGE, 3.33, 0.38, at=0.24, rate=0.85, fin=0.05, fout=0.16, what="creaky wood door hinge")
    w = p.track("wood", db=-7, fx=[hplp(150, 3000)])
    p.add(w, SHIP, 2.68, 0.36, at=0.25, rate=1.0, fin=0.04, fout=0.16, what="old sailing boat creak, wood stressing")
    p.master_fx = [hplp(120, 8000), TIGHT]


@sound("enter", "fx", 0.38, "a dog hopping into the doghouse: a soft wood floor hit and the closing thump of a wooden drawer as the knock, then one happy pluck of a harp C6 doubled by a violin pizzicato")
def enter(p):
    w = p.track("knock", fx=[hplp(70, 3200)])
    p.add(w, SOFT_WOOD, 1.8239, 0.14, at=0.0, rate=0.85, fin=0.001, fout=0.08, what="soft wood floor hit")
    p.add(w, DRAWER, 2.9916, 0.16, at=0.0, rate=1.0, db=-5, fin=0.002, fout=0.09, what="wooden drawer closing thump")
    h = p.track("harp", db=-1, fx=[hplp(150, 10000)])
    note(p, h, "harp", n("C6"), 0.055, 0.2, fout=0.18)
    z = p.track("pizz", db=-5, fx=[hplp(200, 10000)])
    note(p, z, "vlnpizz", n("C6"), 0.057, 0.15, layer=4, fout=0.12)


@sound("plate_on", "fx", 0.2, "a pressure plate pressed: a small flashlight switch click, then the clunk of a softball on a wooden bench and a soft wood hit for the plate frame")
def plate_on(p):
    k = p.track("click", db=-2, fx=[hplp(1200, 9000)])
    p.add(k, TORCH, 0.0, 0.025, at=0.0, rate=1.0, fin=0.0005, fout=0.012, what="small flashlight click")
    c = p.track("clunk", fx=[hplp(90, 3200)])
    p.add(c, BENCH, 0.0076, 0.18, at=0.014, rate=1.0, fin=0.001, fout=0.1, what="softball on a wooden bench")
    w = p.track("wood", db=-6, fx=[hplp(150, 4000)])
    p.add(w, SOFT_WOOD, 1.8239, 0.1, at=0.014, rate=1.0, fin=0.001, fout=0.06, what="soft wood floor hit")
    p.master_fx = [TIGHT]


@sound("plate_off", "fx", 0.18, "a pressure plate released: the same parts lighter and higher, a softball on a bench sped up 1.35x as the plate springing back and a flashlight click sped up after it")
def plate_off(p):
    c = p.track("clunk", db=-3, fx=[hplp(200, 4500)])
    p.add(c, BENCH, 0.0076, 0.14, at=0.0, rate=1.35, fin=0.001, fout=0.07, what="softball on a wooden bench")
    w = p.track("wood", db=-9, fx=[hplp(250, 5000)])
    p.add(w, SOFT_WOOD, 0.1522, 0.08, at=0.0, rate=1.3, fin=0.001, fout=0.05, what="soft wood floor hit")
    k = p.track("click", db=-4, fx=[hplp(1500, 9500)])
    p.add(k, TORCH, 0.0, 0.025, at=0.03, rate=1.15, fin=0.0005, fout=0.012, what="small flashlight click")
    p.master_fx = [TIGHT]


@sound("gate", "fx", 0.52, "a stone gate sliding: the grind of a heavy stone slab door sped up 1.1x, the grit of a cinderblock scrape on top, a wooden knock as it starts and the thud of a cinderblock as it stops")
def gate(p):
    s = p.track("slab", db=6, fx=[hplp(70, 3000)])
    p.add(s, SLAB, 0.14, 0.44, at=0.0, rate=1.1, fin=0.004, fout=0.08, what="stone slab door grinding")
    g = p.track("grit", db=-9, fx=[hplp(500, 5000)])
    p.add(g, CINDER, 6.2, 0.4, at=0.0, rate=1.0, fin=0.01, fout=0.08, what="cinderblock scrape on the ground")
    k = p.track("knock", db=-8, fx=[hplp(100, 3000)])
    p.add(k, STUMP, 0.0034, 0.12, at=0.0, rate=0.9, fin=0.001, fout=0.07, what="wooden mallet on a tree stump")
    e = p.track("stop", db=-3, fx=[hplp(60, 2500)])
    p.add(e, CINDER, 34.055, 0.16, at=0.37, rate=0.9, fin=0.001, fout=0.12, what="cinderblock thud")
    p.master_fx = [hplp(50, 6000), PUNCH]


@sound("spring", "fx", 0.45, "a spring pad launching a dog: the thunk of a gymnastics springboard, a real spring doorstop flicked and slowed to 0.62x so its wobble becomes a boing, and a rising slide whistle under it for the lift")
def spring(p):
    t = p.track("board", db=-5, fx=[hplp(120, 5000)])
    p.add(t, SPRINGBOARD, 0.035, 0.2, at=0.0, rate=1.0, fin=0.001, fout=0.1, what="springboard thunk")
    b = p.track("boing", fx=[hplp(150, 5000)])
    p.add(b, DOORSTOP, 0.545, 0.27, at=0.004, rate=0.62, fin=0.002, fout=0.26, what="spring doorstop flicked")
    w = p.track("whistle", db=-11, fx=[hplp(400, 5000)])
    p.add(w, WHISTLE, 1.55, 0.36, at=0.03, rate=1.25, fin=0.05, fout=0.16, what="slide whistle, rising")
    p.master_fx = [hplp(100, 7000), TIGHT]


@sound("treat", "fx", 0.36, "grabbing a dog biscuit: the crunch of a bite of a dry rusk slowed to 0.85x and its crumbs, with one tiny kalimba A5 and a soft glockenspiel A6 on top")
def treat(p):
    c = p.track("crunch", fx=[hplp(400, 9500)])
    p.add(c, RUSK, 9.838, 0.1, at=0.0, rate=0.85, fin=0.001, fout=0.05, what="rusk bite, crunch")
    p.add(c, RUSK, 9.706, 0.075, at=0.1, rate=0.9, db=-8, fin=0.002, fout=0.04, what="rusk bite, crumbs")
    k = p.track("kalimba", db=-3, fx=[hplp(150, 11000)])
    note(p, k, "kalimba", n("A5"), 0.035, 0.18, fout=0.16)
    g = p.track("glock", db=-14, fx=[hplp(500, 11000)])
    note(p, g, "glock", n("A6"), 0.035, 0.18, layer=1, fout=0.16)
    p.master_fx = [TIGHT]


@sound("flag", "fx", 0.62, "touching a checkpoint flag: one flap of a shaken nylon flag and a soft rising glockenspiel chime (G6, C7)")
def flag(p):
    f = p.track("flap", db=-5, fx=[hplp(250, 8000)])
    p.add(f, FLAG1, 0.6585, 0.2, at=0.0, rate=1.0, fin=0.002, fout=0.09, what="nylon flag flap")
    p.add(f, FLAG3, 1.845, 0.18, at=0.12, rate=1.0, db=-6, fin=0.01, fout=0.09, what="nylon flag flap")
    g = p.track("glock", db=-3, fx=[hplp(400, 11000)])
    note(p, g, "glock", n("G6"), 0.07, 0.12, layer=1, fout=0.09)
    note(p, g, "glock", n("C7"), 0.16, 0.36, layer=1, fout=0.3)


@sound("oops", "fx", 0.64, "a dog pops back to the checkpoint: a real slide whistle gliding down (1600 to 860 Hz after a 1.5x varispeed), a cello pizzicato plonk at the bottom and a pillow flump with a little air puff as the poof")
def oops(p):
    w = p.track("whistle", fx=[hplp(350, 5000)])
    p.add(w, WHISTLE, 3.82, 0.66, at=0.0, rate=1.5, fin=0.006, fout=0.1, what="slide whistle, falling")
    c = p.track("cello", db=-9, fx=[hplp(60, 3000)])
    note(p, c, "cellopizz", n("G2"), 0.4, 0.2, layer=1, fout=0.16)
    f = p.track("poof", db=-6, fx=[hplp(150, 3000)])
    p.add(f, FLUMP, 0.06, 0.26, at=0.38, rate=1.0, fin=0.02, fout=0.16, what="pillow flump")
    a = p.track("air", db=-17, fx=[hplp(300, 3500)])
    p.add(a, PFFT, 0.42, 0.24, at=0.4, rate=1.0, fin=0.03, fout=0.16, what="air release pffft")
    p.master_fx = [hplp(80, 6500), TIGHT]


@sound("tick", "soft", 0.08, "a soft UI tick: one pianissimo woodblock tap sped up 1.25x so it is small, high passed so it stays a tick")
def tick(p):
    w = p.track("tick", fx=[hplp(450, 7000)])
    p.add(w, WOODBLOCK2, 0.0, 0.09, at=0.0, rate=1.25, fin=0.0005, fout=0.04, what="woodblock, pp")


@sound("vote", "fx", 0.42, "a soft two-note notification: a vibraphone with soft mallets rising a fifth (A5, E6) with a pianissimo marimba under each note")
def vote(p):
    v = p.track("vibes", fx=[hplp(200, 9000)])
    note(p, v, "vibes", n("A5"), 0.0, 0.12, layer=1, fout=0.08)
    note(p, v, "vibes", n("E6"), 0.13, 0.26, layer=1, fout=0.22)
    m = p.track("marimba", db=-10, fx=[hplp(250, 8000)])
    note(p, m, "marimba", n("A5"), 0.0, 0.1, layer=1, fout=0.07)
    note(p, m, "marimba", n("E6"), 0.13, 0.2, layer=1, fout=0.16)


@sound("splash", "fx", 0.9, "a small dog dropping into a pond: the plunge of a jump into a pool sped up 1.2x so it is smaller, with the spray of a natural water jump under it")
def splash(p):
    pl = p.track("plunge", fx=[hplp(120, 9000)])
    p.add(pl, POOL, 10.7, 1.0, at=0.0, rate=1.2, fin=0.004, fout=0.35, what="jump into a pool, plunge")
    sp = p.track("spray", db=-7, fx=[hplp(400, 9000)])
    p.add(sp, WATER_JUMP, 9.86, 0.8, at=0.0, rate=1.15, fin=0.01, fout=0.35, what="natural water jump, spray")


@sound("lever", "fx", 0.4, "a wooden lever thrown: a real wooden door latch toggled, slowed to 0.9x, with a soft wood knock on its clack")
def lever(p):
    l = p.track("latch", fx=[hplp(120, 7000)])
    p.add(l, LATCH, 0.079, 0.3, at=0.0, rate=0.9, fin=0.001, fout=0.12, what="wooden door latch")
    k = p.track("knock", db=-8, fx=[hplp(100, 3000)])
    p.add(k, SOFT_WOOD, 1.8239, 0.12, at=0.088, rate=0.9, fin=0.001, fout=0.07, what="soft wood floor hit")


@sound("click", "soft", 0.15, "a small floor switch: one small flashlight click over a soft wood hit sped up so it is small, and a tiny high woodblock tock")
def click(p):
    k = p.track("click", db=-9, fx=[hplp(600, 5000)])
    p.add(k, TORCH, 0.0, 0.025, at=0.0, rate=1.0, fin=0.0005, fout=0.012, what="small flashlight click")
    s = p.track("body", db=0, fx=[hplp(200, 3500)])
    p.add(s, SOFT_WOOD, 0.9684, 0.1, at=0.002, rate=1.3, fin=0.001, fout=0.05, what="soft wood floor hit")
    w = p.track("tock", db=-10, fx=[hplp(600, 6000)])
    p.add(w, WOODBLOCK, 0.0065, 0.12, at=0.004, rate=1.4, fin=0.001, fout=0.05, what="woodblock, pp")


@sound("bell", "fx", 0.8, "a sheep's neck bell: one soft tonk of a real orchestral cowbell, played 1.12x so it is a small bell, low passed and left to ring")
def bell(p):
    b = p.track("cowbell", fx=[hplp(250, 3800)])
    p.add(b, COWBELL, 0.002, 0.85, at=0.0, rate=1.12, fin=0.002, fout=0.45, what="cowbell hit, v4, from just after the stick click")


@sound("pen", "fx", 0.8, "a sheep trotting into its pen: a smaller cowbell tonk and a happy kalimba pluck rising a fourth (G5, C6)")
def pen(p):
    b = p.track("cowbell", db=-3, fx=[hplp(300, 5000)])
    p.add(b, COWBELL_SOFT, 0.0, 0.8, at=0.0, rate=1.26, fin=0.001, fout=0.4, what="cowbell hit, v2")
    k = p.track("kalimba", fx=[hplp(150, 12000)])
    note(p, k, "kalimba", n("G5"), 0.09, 0.12, fout=0.08)
    note(p, k, "kalimba", n("C6"), 0.18, 0.4, fout=0.35)
