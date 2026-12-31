import json
import os
import sys

import build
import credits
import rpp
from lib import CAT, dl, n, note, vcsl
from rpp import hplp
from sounds import BENCH, PILLOW, SNOW, SOFT_WOOD, STUMP, TIGHT, DRAWER, sound
from sounds_new import LOG_LO, WOOD_BREAK, WOOD_CRACK, r2

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = r"D:\projects\wordbombio-gamemodes\wob-park\client\sounds"
SOURCES = os.path.join(HERE, "songs_c_sources.json")
CRACKS = r2(183451)
GLASS = dl("heist2-r1/fs_221528.mp3")
DROP = dl("avatar-dungeon-r1/flac/fs174718.flac")
DROP2 = dl("avatar-dungeon-r1/flac/fs533146.flac")
CORK = dl("booth-r1/flac/fs575527.flac")
VSCO = os.path.join(rpp.LIBS, "VSCO-2-CE", "Percussion")
KETTLE = os.path.join(VSCO, "Timpani", "Timpani4_Hit_v3_rr1_Sum.wav")
KETTLE_TUNE = 52.05
ORDER = ["drum", "burst", "bubble", "pop", "freeze", "chip", "thaw", "shove"]


@sound("drum", "fx", 0.5, "a dog bouncing on a kettle drum: a real timpani tuned to E3, short, a pillow hit for the paws and a cello pizzicato E3 on top so it jumps back up")
def drum(p):
    k = p.track("kettle", db=12, fx=[hplp(60, 7000)])
    p.add(k, KETTLE, ONSET[KETTLE], 0.5, at=0.0, rate=2 ** ((52 - KETTLE_TUNE) / 12), fin=0.0005, fout=0.32, what="timpani E3")
    s = p.track("paws", db=-10, fx=[hplp(150, 2500)])
    p.add(s, PILLOW, 0.0898, 0.1, at=0.0, rate=1.1, fin=0.001, fout=0.06, what="pillow hit")
    z = p.track("pizz", db=-7, fx=[hplp(150, 5000)])
    note(p, z, "cellopizz", n("E3"), 0.0, 0.1, layer=2, fout=0.14)
    note(p, z, "cellopizz", n("E4"), 0.07, 0.1, db=-7, layer=1, fout=0.14)
    p.master_fx = [TIGHT]


@sound("burst", "fx", 0.75, "a wooden crate bursts: two real wood cracks on one hit, a low log drum for its body, then planks landing one after the other")
def burst(p):
    c = p.track("crack", fx=[hplp(120, 7500)])
    p.add(c, WOOD_CRACK, 0.114, 0.3, at=0.0, rate=0.9, fin=0.0005, fout=0.14, what="wood crack")
    p.add(c, WOOD_BREAK, 0.062, 0.25, at=0.004, rate=0.85, db=1, fin=0.0005, fout=0.14, what="wood break")
    b = p.track("body", db=-4, fx=[hplp(70, 3000)])
    p.add(b, LOG_LO, 0.0, 0.3, at=0.0, rate=0.8, fin=0.0005, fout=0.2, what="log drum")
    k = p.track("planks", db=1, fx=[hplp(150, 5000)])
    for at, path, off, rate, db in ((0.13, STUMP, 0.0, 1.5, -2), (0.21, SOFT_WOOD, 0.1522, 1.25, -1), (0.29, BENCH, 0.0076, 1.35, -4), (0.385, SOFT_WOOD, 0.9684, 1.45, -4), (0.47, STUMP, 0.0, 1.9, -9)):
        p.add(k, path, off + ONSET.get(path, 0), 0.16, at=at, rate=rate, db=db, fin=0.001, fout=0.09, what="plank landing")
    s = p.track("splinters", db=-10, fx=[hplp(900, 8000)])
    p.add(s, CRACKS, 0.62, 0.45, at=0.05, rate=1.1, fin=0.004, fout=0.25, what="small wood cracks")
    p.master_fx = [TIGHT]


@sound("bubble", "soft", 0.62, "a bubble closes round a dog and lifts it: three real water drops, each higher, and a soft harp E5 B5 E6 going up with them")
def bubble(p):
    w = p.track("drops", fx=[hplp(200, 6000)])
    for at, rate, db in ((0.0, 0.75, 0), (0.11, 1.0, -1), (0.21, 1.33, -3)):
        p.add(w, DROP, 0.028, 0.2, at=at, rate=rate, db=db, fin=0.001, fout=0.09, what="single water drop")
    h = p.track("harp", db=-5, fx=[hplp(250, 7000)])
    for at, key, db in ((0.0, "E5", 0), (0.11, "B5", -1), (0.21, "E6", -2)):
        note(p, h, "harp", n(key), at, 0.14, db=db, layer=1, fout=0.28)
    p.master_fx = [TIGHT]


@sound("pop", "fx", 0.3, "the bubble pops: a real cork pop sped up so it is small, one bright water drop and a violin pizzicato E6")
def pop(p):
    c = p.track("cork", fx=[hplp(300, 7000)])
    p.add(c, CORK, 0.898, 0.12, at=0.0, rate=1.5, fin=0.0005, fout=0.07, what="cork pop")
    w = p.track("drop", db=-5, fx=[hplp(300, 7000)])
    p.add(w, DROP, 0.03, 0.2, at=0.02, rate=1.6, fin=0.001, fout=0.09, what="single water drop")
    v = p.track("pizz", db=-7, fx=[hplp(300, 7000)])
    note(p, v, "vlnpizz", n("E6"), 0.012, 0.08, layer=1, fout=0.14)
    p.master_fx = [TIGHT]


@sound("freeze", "fx", 0.95, "water or a dog freezes over: steps in crisp snow tightening, fine shards of broken glass creeping in, and a celesta falling E7 B6 A6 E6")
def freeze(p):
    s = p.track("crunch", fx=[hplp(500, 8000)])
    p.add(s, SNOW, 1.04, 0.5, at=0.0, rate=1.25, fin=0.03, fout=0.12, what="steps in crisp snow")
    p.add(s, SNOW, 1.94, 0.3, at=0.3, rate=1.5, db=1, fin=0.02, fout=0.14, what="steps in crisp snow")
    g = p.track("shards", db=-10, fx=[hplp(2000, 11000)])
    p.add(g, GLASS, 0.42, 0.75, at=0.05, rate=1.15, db=6, fin=0.12, fout=0.3, what="glass shards settling")
    c = p.track("celesta", db=-9, fx=[hplp(400, 10000)])
    for i, key in enumerate(("E7", "B6", "A6", "E6")):
        note(p, c, "celesta", n(key), 0.05 + 0.1 * i, 0.12, db=-i, layer=1, fout=0.4)
    p.master_fx = [TIGHT]


@sound("chip", "fx", 0.28, "one chip knocked off the ice: a snap from a glass pane, small and quiet, a dry twig-like wood crack under it and a xylophone E6")
def chip(p):
    g = p.track("glass", db=-5, fx=[hplp(1200, 10000)])
    p.add(g, GLASS, 0.36, 0.2, at=0.0, rate=1.35, db=9, fin=0.001, fout=0.12, what="glass shard")
    c = p.track("crack", db=-3, fx=[hplp(500, 8000)])
    p.add(c, CRACKS, 1.055, 0.1, at=0.0, rate=1.0, fin=0.0005, fout=0.06, what="small crack")
    x = p.track("xylophone", db=-5, fx=[hplp(400, 9000)])
    note(p, x, "xylo", n("E6"), 0.0, 0.08, layer=1, fout=0.12)
    p.master_fx = [TIGHT]


@sound("thaw", "fx", 1.05, "the ice lets go: a pane of glass breaks, softened, water drops fall, and harp and celesta climb A5 B5 E6 A6")
def thaw(p):
    g = p.track("ice", db=-3, fx=[hplp(500, 7500)])
    p.add(g, GLASS, 0.3, 0.8, at=0.0, rate=1.0, fin=0.0005, fout=0.45, what="glass pane breaking")
    w = p.track("drops", db=-3, fx=[hplp(200, 6000)])
    for at, path, off, rate, db in ((0.2, DROP, 0.028, 1.1, 0), (0.34, DROP2, 0.315, 1.1, -2), (0.5, DROP, 0.028, 1.45, -3)):
        p.add(w, path, off, 0.2, at=at, rate=rate, db=db, fin=0.001, fout=0.1, what="water drop")
    h = p.track("harp", db=-1, fx=[hplp(250, 9000)])
    c = p.track("celesta", db=-5, fx=[hplp(400, 10000)])
    for i, key in enumerate(("A5", "B5", "E6", "A6")):
        note(p, h, "harp", n(key), 0.08 + 0.085 * i, 0.2, layer=2, fout=0.45)
        note(p, c, "celesta", n(key), 0.08 + 0.085 * i, 0.2, layer=1, fout=0.45)
    p.master_fx = [TIGHT]


@sound("shove", "fx", 0.45, "one heavy shove on the beat: a ball dropped on a wooden bench and a tree stump hit with a mallet, both slowed, a pillow hit for the shoulder and a wooden drawer sliding a hand's width")
def shove(p):
    b = p.track("body", fx=[hplp(70, 2600)])
    p.add(b, BENCH, 0.0076, 0.25, at=0.0, rate=0.75, fin=0.0005, fout=0.14, what="softball on a wooden bench")
    p.add(b, STUMP, ONSET.get(STUMP, 0), 0.2, at=0.004, rate=0.7, db=-4, fin=0.0005, fout=0.12, what="tree stump hit with a wooden mallet")
    s = p.track("shoulder", db=-5, fx=[hplp(80, 1800)])
    p.add(s, PILLOW, 0.0898, 0.14, at=0.0, rate=0.9, fin=0.001, fout=0.08, what="pillow hit")
    d = p.track("slide", db=5, fx=[hplp(150, 3800)])
    p.add(d, DRAWER, 0.62, 0.32, at=0.03, rate=0.95, fin=0.03, fout=0.18, what="wooden drawer sliding")
    p.master_fx = [TIGHT]


def onset(path):
    import numpy as np
    import soundfile as sf
    x, sr = sf.read(path, dtype="float32", always_2d=True)
    a = np.abs(x).max(1)
    return max(0, round(float(np.argmax(a > a.max() * .06)) / sr - .001, 4))


ONSET = {p: onset(p) for p in (KETTLE, STUMP)}
credits.RECORDINGS.update({
    "_downloads/heist2-r1/fs_221528.mp3": ("Freesound #221528 Glass Break, by unfa", "https://freesound.org/people/unfa/sounds/221528/", credits.CC0),
    "_downloads/wob-park-r2/flac/fs183451.flac": ("Freesound #183451 Wood Crack 4, by utsuru", "https://freesound.org/people/utsuru/sounds/183451/", credits.CC0),
    "_downloads/avatar-dungeon-r1/flac/fs174718.flac": ("Freesound #174718 Single Water Drop, by paespedro", "https://freesound.org/people/paespedro/sounds/174718/", credits.CC0),
    "_downloads/avatar-dungeon-r1/flac/fs533146.flac": ("Freesound #533146 Drop - Water, by mattfinarelli", "https://freesound.org/people/mattfinarelli/sounds/533146/", credits.CC0),
    "_downloads/booth-r1/flac/fs575527.flac": ("Freesound #575527 Cork pop, by dr19", "https://freesound.org/people/dr19/sounds/575527/", credits.CC0),
})
credits.LIBRARIES.append(("VSCO-2-CE/Percussion/", "VSCO 2 Community Edition percussion timpani samples", "https://github.com/sgossner/VSCO-2-CE", credits.CC0))

if __name__ == "__main__":
    build.GAINS = os.path.join(HERE, "songs_c_gains.json")
    names = sys.argv[1:] or ORDER
    projs = build.run(names, OUT, 4, 3, 83)
    book = json.load(open(SOURCES)) if os.path.exists(SOURCES) else {}
    book.pop("burst_rock", None)
    for name, p in projs.items():
        path = os.path.join(OUT, name + ".mp3")
        lead, tail = build.edges(path, 22050)
        m = build.measure(path)
        book[name] = dict(description=p.desc, bytes=os.path.getsize(path), seconds=round(build.duration(path), 3), momentary_lufs=m["M"], true_peak=m["TP"], first_sound_ms=lead,
                          sources=[dict(u, **build.credit_fields(u["path"])) for u in p.uses])
        print(name, os.path.getsize(path), "bytes", book[name]["seconds"], "s, M", m["M"], "TP", m["TP"], "starts at", lead, "ms, tail", tail)
    build.save_json(SOURCES, book)
