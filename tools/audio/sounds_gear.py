import json
import os
import shutil
import sys

import soundfile as sf

import build
import credits
import rpp
from lib import dl, n, note
from rpp import hplp
from sounds import BENCH, FLUMP, PILLOW, SLAB, SOFT_WOOD, TIGHT, sound
from sounds_new import BASS_DRUM, COBBLE, LOG_HI, LOG_LO, POPGUN, bed, looping
from songs_c_sounds import CORK, VSCO

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = r"D:\projects\wordbombio-gamemodes\wob-park\client\sounds"
SCRATCH = r"D:\temp\wobpark\sfx1\out"
GAINS = os.path.join(HERE, "sounds_gear_gains.json")
SOURCES = os.path.join(HERE, "sounds_gear_sources.json")
SLOT = 9750
ROPE = dl("wob-park-r2/flac/fs624488.flac")
LEAVES = dl("crush-course-r1/flac/fs842187.flac")
BARREL = dl("skillcheck-r6/flac/fs520144.flac")
MARBLES = dl("skillcheck-r6/flac/fs628994.flac")
BRICKS = dl("skillcheck-r6/flac/fs717371.flac")
BAMBOO = dl("wob-wilds-r1/flac/fs855844.flac")
WHOOSH = dl("wob-wilds-r1/flac/fs427823.flac")
DEBRIS = dl("wob-wilds-r1/flac/fs576108.flac")
BONES = dl("wob-wilds-r1/flac/fs621977.flac")
TOMB = dl("avatar-dungeon-r1/flac/fs457529.flac")
KNOCK = dl("avatar-dungeon-r1/flac/fs530354.flac")
BAND = dl("crush-course-r1/flac/fs708182.flac")
BOING = dl("wob-park-r3/freesound/boing.mp3")
SWANEE = dl("wob-park-r3/freesound/slidewhistle.mp3")
TROMBONE = dl("wob-park-r3/philharmonia/Brass/trombone/trombone_E5_phrase_forte_glissando.mp3")
BURNER = dl("parks-r1/flac/fs778358.flac")
RUB = os.path.join(VSCO, "bassdrum_rub1_v1.wav")
GONG = os.path.join(VSCO, "gongHit_p.wav")
ORDER = ["vine", "shoot", "load", "stare", "stone", "swish", "trip", "hic", "bone", "gold", "grow", "shrink", "turn", "burner"]


def backwards(p, t, path, offset, length, what="", **k):
    it = p.add(t, path, offset, length, what=what + ", played backwards", **k)
    out = it["file"][:-4] + "_back.wav"
    if not os.path.exists(out):
        x, sr = sf.read(it["file"], dtype="float32", always_2d=True)
        sf.write(out, x[::-1], sr, subtype="FLOAT")
    it["file"] = out
    return it


@sound("vine", "fx", 0.28, "a dog grabs a vine: a leash sliding through a hand as the rope, one step in dry leaves, and a pillow with a soft wood tap as the paws that catch it")
def vine(p):
    r = p.track("rope", db=-1, fx=[hplp(450, 4200)])
    p.add(r, ROPE, 12.36, 0.2, at=0.0, rate=1.0, fin=0.03, fout=0.15, what="leash sliding through a hand")
    v = p.track("leaves", db=22, fx=[hplp(700, 5500)])
    p.add(v, LEAVES, 0.0535, 0.24, at=0.04, rate=1.0, fin=0.012, fout=0.17, what="step in leaves")
    c = p.track("catch", db=5, fx=[hplp(110, 1200)])
    p.add(c, PILLOW, 0.0898, 0.14, at=0.045, rate=1.0, fin=0.001, fout=0.08, what="pillow hit")
    p.add(c, SOFT_WOOD, 0.1522, 0.1, at=0.047, rate=1.1, db=-7, fin=0.001, fout=0.06, what="soft wood floor hit")
    p.master_fx = [hplp(100, 6000), TIGHT]


@sound("shoot", "fx", 0.52, "a barrel cannon fires a dog: a real wooden barrel hit slowed to 0.62x, a log drum and a soft concert bass drum as the hollow boom, a cork pop on top and a bamboo stick whooshing after it")
def shoot(p):
    b = p.track("barrel", fx=[hplp(80, 3000)])
    p.add(b, BARREL, 0.0985, 0.072, at=0.0, rate=0.62, fin=0.0005, fout=0.07, what="wooden barrel hit")
    g = p.track("log", db=17, fx=[hplp(80, 2500)])
    p.add(g, LOG_LO, 0.0, 0.42, at=0.0, rate=0.95, fin=0.0005, fout=0.3, what="log drum, low, v1")
    d = p.track("drum", db=1, fx=[hplp(50, 900)])
    p.add(d, BASS_DRUM, 0.0, 0.5, at=0.0, rate=1.2, fin=0.001, fout=0.3, what="concert bass drum hit")
    c = p.track("cork", db=0, fx=[hplp(250, 5000)])
    p.add(c, CORK, 0.898, 0.13, at=0.012, rate=1.05, fin=0.0005, fout=0.07, what="cork pop")
    p.add(c, POPGUN, 0.0, 0.05, at=0.012, rate=0.85, db=-12, fin=0.0005, fout=0.03, what="toy pop gun")
    w = p.track("whoosh", db=8, fx=[hplp(900, 4500)])
    p.add(w, BAMBOO, 0.05, 0.44, at=0.05, rate=0.85, fin=0.03, fout=0.24, what="bamboo stick whoosh")
    p.add(w, WHOOSH, 0.14, 0.4, at=0.13, rate=0.95, db=-6, fin=0.05, fout=0.25, what="whoosh")
    p.master_fx = [hplp(50, 5500), TIGHT]


@sound("load", "fx", 0.32, "a dog tumbles into a barrel: two hits on a real wooden barrel, the second lower, each with a log drum tap under it, and three small bounces of a marble on a wooden floor as the rattle")
def load(p):
    b = p.track("barrel", fx=[hplp(120, 3500)])
    g = p.track("log", db=10, fx=[hplp(120, 3000)])
    for at, rate, log, db in ((0.0, 1.0, LOG_HI, 0), (0.105, 0.8, LOG_LO, -1.5)):
        p.add(b, BARREL, 0.0985, 0.072, at=at, rate=rate, db=db, fin=0.0005, fout=0.05, what="wooden barrel hit")
        p.add(g, log, 0.0, 0.14, at=at, rate=1.1, db=db, fin=0.0005, fout=0.09, what="log drum, v1")
    m = p.track("rattle", db=6, fx=[hplp(300, 5000)])
    p.add(m, MARBLES, 3.274, 0.185, at=0.175, rate=1.45, fin=0.001, fout=0.11, fshape=0, what="marble bouncing on a wooden floor")
    p.master_fx = [hplp(100, 5500), TIGHT]


@sound("stare", "fx", 0.92, "a stone face opens its eyes: the lid of a sarcophagus and a stone slab grinding, slowed down, a rubbed bass drum and a gong played backwards swelling under them, and at 0.6 s two cobblestones on a low log drum with a cello pizzicato A2 and Eb3")
def stare(p):
    s = p.track("lid", db=3, fx=[hplp(250, 4200)])
    p.add(s, TOMB, 5.8, 0.36, at=0.0, rate=0.563, fin=0.02, fout=0.03, what="stone lid of a sarcophagus sliding")
    b = p.track("slab", db=-2, fx=[hplp(120, 2600)])
    p.add(b, SLAB, 5.62, 0.45, at=0.0, rate=0.75, fin=0.3, fout=0.03, what="stone slab door grinding")
    r = p.track("rub", db=9, fx=[hplp(80, 1800)])
    p.add(r, RUB, 0.27, 1.3, at=0.0, rate=1.733, fin=0.02, fout=0.12, what="bass drum rubbed")
    g = p.track("gong", db=6, fx=[hplp(120, 2600)])
    backwards(p, g, GONG, 0.0, 0.75, at=0.0, rate=1.25, fin=0.4, fout=0.004, what="gong hit, soft")
    a = p.track("eyes", db=2, fx=[hplp(110, 4500)])
    p.add(a, COBBLE, 12.8655, 0.12, at=0.6, rate=0.8, db=-2.5, fin=0.0005, fout=0.08, what="cobblestones knocked together")
    p.add(a, LOG_LO, 0.0, 0.25, at=0.6, rate=0.7, db=10, fin=0.0005, fout=0.2, what="log drum, low, v1")
    c = p.track("cello", db=2, fx=[hplp(90, 3000)])
    note(p, c, "cellopizz", n("A2"), 0.6, 0.1, layer=2, fout=0.2)
    note(p, c, "cellopizz", n("Eb3"), 0.6, 0.1, db=-2, layer=2, fout=0.2)
    p.master_fx = [hplp(80, 5000), TIGHT]


@sound("stone", "fx", 0.36, "a dog turns to stone: small rocks and cracking joints crackling closer together, then one dry knock of stone with two cobblestones")
def stone(p):
    d = p.track("rocks", db=8, fx=[hplp(400, 7000)])
    p.add(d, DEBRIS, 0.8265, 0.11, at=0.0, rate=1.0, fin=0.0005, fout=0.03, what="small rocks falling")
    p.add(d, DEBRIS, 1.0625, 0.05, at=0.115, rate=1.0, db=1, fin=0.0005, fout=0.02, what="small rocks falling")
    p.add(d, DEBRIS, 1.326, 0.05, at=0.165, rate=1.1, db=5, fin=0.0005, fout=0.02, what="small rocks falling")
    b = p.track("joints", db=1, fx=[hplp(900, 7000)])
    for at, off, db in ((0.02, 0.048, -4), (0.09, 0.222, -4), (0.145, 0.492, -2), (0.185, 0.866, 0)):
        p.add(b, BONES, off, 0.05, at=at, rate=1.15, db=db, fin=0.0005, fout=0.03, what="joints cracking")
    k = p.track("clack", db=3, fx=[hplp(250, 4500)])
    p.add(k, KNOCK, 0.031, 0.13, at=0.215, rate=1.0, fin=0.0005, fout=0.09, what="knock on stone")
    p.add(k, COBBLE, 12.8655, 0.09, at=0.215, rate=1.05, db=-2, fin=0.0005, fout=0.06, what="cobblestones knocked together")
    p.master_fx = [hplp(180, 7000), TIGHT]


@sound("swish", "soft", 0.32, "a big skipping rope passes: a long bamboo stick and a second whoosh through the air, filtered to the airy middle, and a light tap on wood as the rope touches the ground")
def swish(p):
    b = p.track("bamboo", fx=[hplp(800, 2600)])
    p.add(b, BAMBOO, 0.085, 0.33, at=0.0, rate=0.9, fin=0.05, fout=0.24, what="bamboo stick whoosh")
    a = p.track("air", db=-4, fx=[hplp(900, 3000)])
    p.add(a, WHOOSH, 0.13, 0.32, at=0.02, rate=0.9, fin=0.05, fout=0.22, what="whoosh")
    t = p.track("tick", db=-3, fx=[hplp(350, 3000)])
    p.add(t, SOFT_WOOD, 0.9684, 0.07, at=0.02, rate=1.6, fin=0.0005, fout=0.04, what="soft wood floor hit")
    p.master_fx = [hplp(500, 3200), TIGHT]


@sound("trip", "fx", 0.44, "the rope catches the paws: a cartoon boing and a plucked elastic band, then the dog sits down on a pillow over a wooden bench")
def trip(p):
    j = p.track("boing", db=14, fx=[hplp(150, 4200)])
    p.add(j, BOING, 0.128, 0.46, at=0.0, rate=1.2, fin=0.001, fout=0.2, what="cartoon boing")
    e = p.track("band", db=-1, fx=[hplp(120, 3000)])
    p.add(e, BAND, 0.0, 0.42, at=0.0, rate=1.5, fin=0.0005, fout=0.2, what="elastic band plucked")
    t = p.track("sit", db=2, fx=[hplp(80, 2000)])
    p.add(t, PILLOW, 0.0898, 0.16, at=0.21, rate=0.9, fin=0.001, fout=0.1, what="pillow hit")
    p.add(t, BENCH, 0.0076, 0.16, at=0.212, rate=0.85, db=-5, fin=0.001, fout=0.11, what="softball on a wooden bench")
    p.master_fx = [hplp(90, 5000), TIGHT]


@sound("hic", "soft", 0.18, "a tiny hiccup: a tenth of a second of a slide whistle hopping up an octave, slowed to 0.55x so it stays soft, choked at the top by a muted violin pluck and a small wood tap")
def hic(p):
    w = p.track("whistle", fx=[hplp(350, 3600)])
    p.add(w, SWANEE, 0.526, 0.06, at=0.0, rate=0.55, fin=0.012, fout=0.014, what="slide whistle, up")
    z = p.track("pluck", db=-6, fx=[hplp(300, 4500)])
    note(p, z, "vlnpizz", n("G5"), 0.1, 0.015, layer=1, fout=0.045)
    k = p.track("choke", db=-10, fx=[hplp(300, 2500)])
    p.add(k, SOFT_WOOD, 0.9684, 0.05, at=0.101, rate=1.4, fin=0.0005, fout=0.03, what="soft wood floor hit")
    p.master_fx = [hplp(300, 4500), TIGHT]


@sound("bone", "fx", 0.26, "a bone picked up: two wooden bricks clapped, small, with a marimba A5, then a xylophone E6 a moment later with a faint glockenspiel for the ring")
def bone(p):
    c = p.track("clack", db=-6, fx=[hplp(600, 7000)])
    p.add(c, BRICKS, 1.1325, 0.05, at=0.0, rate=1.25, fin=0.0005, fout=0.03, what="wooden bricks clapped")
    m = p.track("marimba", db=2, fx=[hplp(300, 9000)])
    note(p, m, "marimba", n("A5"), 0.0, 0.05, layer=3, fout=0.16)
    x = p.track("xylophone", fx=[hplp(400, 9000)])
    note(p, x, "xylo", n("E6"), 0.048, 0.05, layer=2, fout=0.15)
    g = p.track("glock", db=-13, fx=[hplp(800, 10000)])
    note(p, g, "glock", n("E7"), 0.048, 0.06, layer=1, fout=0.14)
    p.master_fx = [TIGHT]


@sound("gold", "fx", 1.0, "a hidden golden bone: harp and glockenspiel climb A5 C#6 E6 A6 over a low harp A4 and E5, and the last note rings out")
def gold(p):
    h = p.track("harp", fx=[hplp(180, 9000)])
    g = p.track("glock", db=-4, fx=[hplp(500, 10500)])
    note(p, h, "harp", n("A4"), 0.0, 0.5, db=-4, fout=0.4)
    note(p, h, "harp", n("E5"), 0.2, 0.4, db=-6, fout=0.35)
    for i, (key, db) in enumerate((("A5", -2), ("C#6", -1), ("E6", -1), ("A6", 0))):
        at = 0.1 * i
        last = i == 3
        note(p, h, "harp", n(key), at, 0.3 if last else 0.16, db=db, fout=0.38 if last else 0.25)
        note(p, g, "glock", n(key) + (0 if last else 12), at + 0.004, 0.28 if last else 0.1, db=db - (0 if last else 4), layer=1, fout=0.4 if last else 0.16)


@sound("grow", "fx", 0.42, "a dog becomes big: one real trombone slide going up from E4 to Bb4, swelling, with a pillow puffing up under it")
def grow(p):
    t = p.track("trombone", fx=[hplp(150, 5000)])
    p.add(t, TROMBONE, 0.455, 0.4, at=0.0, rate=1.0, fin=0.12, fout=0.05, what="trombone glissando, up")
    f = p.track("puff", db=-21, fx=[hplp(150, 2200)])
    p.add(f, FLUMP, 0.06, 0.3, at=0.05, rate=1.0, fin=0.06, fout=0.18, what="pillow flump")
    p.master_fx = [hplp(120, 6000), TIGHT]


@sound("shrink", "fx", 0.42, "a dog becomes small: the same trombone player sliding back down from Bb4 to E4 and dying away, with the pillow let go at the start")
def shrink(p):
    t = p.track("trombone", fx=[hplp(150, 5000)])
    p.add(t, TROMBONE, 1.04, 0.4, at=0.0, rate=1.0, fin=0.012, fout=0.2, what="trombone glissando, down")
    f = p.track("puff", db=-22, fx=[hplp(150, 2200)])
    p.add(f, FLUMP, 0.06, 0.24, at=0.0, rate=1.15, fin=0.01, fout=0.16, what="pillow flump")
    p.master_fx = [hplp(120, 6000), TIGHT]


@sound("turn", "fx", 0.37, "gravity flips: a whoosh played backwards, low and swelling, that rolls over into a bamboo stick whooshing forwards, higher and falling away")
def turn(p):
    a = p.track("under", fx=[hplp(250, 1500)])
    backwards(p, a, WHOOSH, 0.2, 0.2, at=0.0, rate=1.1, fin=0.03, fout=0.03, what="whoosh")
    b = p.track("over", db=8, fx=[hplp(1000, 5000)])
    p.add(b, BAMBOO, 0.11, 0.26, at=0.125, rate=0.62, fin=0.05, fout=0.2, what="bamboo stick whoosh")
    p.master_fx = [hplp(200, 5500), TIGHT]


@sound("burner", "fx", 3.0, "the gas burner of a hot air balloon, seamless loop: a real balloon burner, two parts of the recording half a loop apart so the joins never meet, low passed so it is a round, soft roar")
def burner(p):
    looping(p, 3.0)
    a = p.track("flame", fx=[hplp(90, 2200)])
    bed(p, a, BURNER, 13.4, 3.0, 0.5, what="hot air balloon burner")
    b = p.track("flame 2", db=9, fx=[hplp(120, 2600)])
    bed(p, b, BURNER, 28.6, 3.0, 0.5, at=1.5, what="hot air balloon burner")


FS = "https://freesound.org/people/"
credits.RECORDINGS.update({f"_downloads/{path}": (f"Freesound #{num} {title}, by {user}", f"{FS}{user}/sounds/{num}/", credits.CC0) for path, num, title, user in [
    ("wob-park-r2/flac/fs624488.flac", 624488, "Rope - leash - slide - tie - swoosh - movement - handle.wav", "ValentinPetiteau"),
    ("crush-course-r1/flac/fs842187.flac", 842187, "Footstep Leaves 2", "AardsReal"),
    ("skillcheck-r6/flac/fs520144.flac", 520144, "Wooden-Barrel_One-Hit_7", "cwmcnutt"),
    ("skillcheck-r6/flac/fs628994.flac", 628994, "Marbles_Bouncing on wooden floor 1.wav", "KaleidacousticsAudio"),
    ("skillcheck-r6/flac/fs717371.flac", 717371, "Wooden bricks clap", "bergentroll"),
    ("wob-wilds-r1/flac/fs855844.flac", 855844, "Whoosh - Long Bamboo stick - OS ST 13", "Sadiquecat"),
    ("wob-wilds-r1/flac/fs427823.flac", 427823, "Whoosh #1", "Kinoton"),
    ("wob-wilds-r1/flac/fs576108.flac", 576108, "S_O_1_Rocks_Falling_05.wav", "Tim_Verberne"),
    ("wob-wilds-r1/flac/fs621977.flac", 621977, "Multiple Bones Cracking", "rydra_wong"),
    ("avatar-dungeon-r1/flac/fs457529.flac", 457529, "Opening the sarcophagus", "Breviceps"),
    ("avatar-dungeon-r1/flac/fs530354.flac", 530354, "Stone.wav", "danielpodlovics"),
    ("crush-course-r1/flac/fs708182.flac", 708182, "Elastic band c note", "mudflea2"),
    ("wob-park-r3/freesound/boing.mp3", 161122, "Cartoon Boing.wav", "reelworldstudio"),
    ("wob-park-r3/freesound/slidewhistle.mp3", 672965, "Slide Whistle.wav", "WalliumVA"),
    ("parks-r1/flac/fs778358.flac", 778358, "Hot air balloon burner", "YannSauvin"),
]})
for name, title in (("bassdrum_rub1", "rubbed bass drum"), ("gongHit", "gong")):
    credits.LIBRARIES.insert(0, ("VSCO-2-CE/Percussion/" + name, f"VSCO 2 Community Edition percussion {title} samples", "https://github.com/sgossner/VSCO-2-CE", credits.CC0))
PHIL = "free to use in any work, also commercial, not to be sold as samples"
credits.LIBRARIES.append(("_downloads/wob-park-r3/philharmonia/", "Philharmonia Orchestra trombone samples (a glissando)", "https://philharmonia.co.uk/resources/sound-samples/", PHIL))


def make(names, out):
    os.makedirs(out, exist_ok=True)
    build.GAINS = GAINS
    projs = build.run(names, out, 4, 1, SLOT)
    book = json.load(open(SOURCES)) if os.path.exists(SOURCES) else {}
    for name, p in projs.items():
        path = os.path.join(out, name + ".mp3")
        lead, tail = build.edges(path, 22050)
        m = build.measure(path)
        book[name] = dict(description=p.desc, bytes=os.path.getsize(path), seconds=round(build.duration(path), 3), momentary_lufs=m["M"], true_peak=m["TP"], first_sound_ms=lead,
                          sources=[dict(u, **build.credit_fields(u["path"])) for u in p.uses])
        if p.loop:
            info, check = build.loop_info(p, path)
            book[name]["loop"] = dict(start=info["start"], end=info["end"], passed=check["passed"])
            print(name, "loop", info["start"], "to", info["end"], "seam", "ok" if check["passed"] else "FAIL", check["mp3"])
        print(name, os.path.getsize(path), "bytes", book[name]["seconds"], "s, M", m["M"], "TP", m["TP"], "starts at", lead, "ms, tail", tail)
    build.save_json(SOURCES, {k: book[k] for k in ORDER if k in book})


def credit():
    book = json.load(open(SOURCES))
    uses = {}
    for name, b in book.items():
        for u in b["sources"]:
            u.update(build.credit_fields(u["path"]))
            uses.setdefault((u["kind"], u["origin"], u["url"], u["license"]), set()).add(name)
    build.save_json(SOURCES, book)
    path = os.path.join(OUT, "CREDITS.md")
    lines = open(path, encoding="utf-8").read().split("\n")
    old = list(lines)
    whole = "The effects are all CC0 1.0 (public domain dedication); "
    lines = [v.replace(whole, whole[:-2] + ", only the trombone in grow and shrink has its own free terms; ") for v in lines]
    for i, v in enumerate(lines):
        if v.startswith("- ") and " - used in " in v:
            head, used = v.rsplit(" - used in ", 1)
            kept = [u for u in used.split(", ") if u not in ORDER]
            lines[i] = f"{head} - used in {', '.join(kept)}"
    for (kind, origin, url, terms), names in sorted(uses.items()):
        a = lines.index("## Instrument samples" if kind == "instrument samples" else "## Recordings")
        b = next((i for i in range(a + 1, len(lines)) if lines[i].startswith("## ")), len(lines))
        names = [k for k in ORDER if k in names]
        k = next((i for i in range(a, b) if lines[i].startswith(f"- {origin} - {url} - ")), None)
        if k is not None:
            lines[k] += ("" if lines[k].endswith("used in ") else ", ") + ", ".join(names)
            continue
        row = f"- {origin} - {url} - {terms} - used in {', '.join(names)}"
        rows = [i for i in range(a, b) if lines[i].startswith("- ")]
        lines.insert(next((i for i in rows if lines[i] > row), rows[-1] + 1), row)
    lines = [v for v in lines if not (v.startswith("- ") and v.endswith(" - used in "))]
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines))
    gone = [v for v in old if v.startswith("- ") and v.split(" - used in ")[0] not in "\n".join(lines)]
    print(f"credits: {len(old)} lines before, {len(lines)} now, {len(gone)} dropped", *gone, sep="\n")


if __name__ == "__main__":
    if sys.argv[1:] == ["credits"]:
        credit()
    elif sys.argv[1:2] == ["publish"]:
        for name in sys.argv[2:] or ORDER:
            shutil.copyfile(os.path.join(SCRATCH, name + ".mp3"), os.path.join(OUT, name + ".mp3"))
    else:
        make(sys.argv[1:] or ORDER, SCRATCH)
