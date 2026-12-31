import argparse
import importlib
import json
import os
import queue
import shutil
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import build
import reaper
import rpp

WORK = HERE / "work" / "b"
SONGS = {"music_night": "songs_b_night", "music_works": "songs_b_works", "music_stars": "songs_b_stars"}
SLOTS = {"music_night": 71, "music_works": 73, "music_stars": 75}
EXTRA = ["loser/Saturation", "sstillwell/chorus_stereo"]

rpp.WORK, rpp.SRC, rpp.RENDER, rpp.RPP_DIR = str(WORK), str(WORK / "src"), str(WORK / "render"), str(WORK / "rpp")
build.PROFILES["loopb"] = dict(target=-20.0, key="I", sr=44100, enc=["-b:a", "64k", "-abr", "1"], drive=6.0, release=200, ac=2, label="stereo 44.1 kHz, LAME ABR 64 kbps")
_setup = reaper.setup


def setup(slot=0):
    ini = _setup(slot)
    fx = os.path.join(os.path.dirname(ini), "Effects")
    os.makedirs(os.path.join(fx, "wob"), exist_ok=True)
    shutil.copyfile(HERE / "songs_b_verb.jsfx", os.path.join(fx, "wob", "hall"))
    for j in EXTRA:
        src = os.path.join(reaper.USER_RES, "Effects", *j.split("/"))
        if os.path.exists(src):
            os.makedirs(os.path.join(fx, j.split("/")[0]), exist_ok=True)
            shutil.copyfile(src, os.path.join(fx, *j.split("/")))
    return ini


reaper.setup = setup


def song(name):
    return importlib.import_module(SONGS[name]).build()


def final(name, out, passes):
    os.makedirs(out, exist_ok=True)
    build.GAINS = str(WORK / f"gains_{name}.json")
    build.make = lambda nm: song(nm).project()
    return build.run([name], out, passes, 1, SLOTS[name])


def stems(name):
    p = song(name).project()
    folder = WORK / "stems" / name
    shutil.rmtree(folder, ignore_errors=True)
    folder.mkdir(parents=True)
    path = WORK / "rpp" / f"{name}_stems.rpp"
    path.parent.mkdir(parents=True, exist_ok=True)
    keep = rpp.RENDER
    rpp.RENDER = str(folder)
    path.write_text(p.text("$track", 0, -.1, stems=True), newline="\r\n", encoding="utf-8")
    rpp.RENDER = keep
    t = time.time()
    code, log = reaper.render(str(path), slot=SLOTS[name] + 1, timeout=420)
    print(name, "stems", code, log[:300], f"{time.time() - t:.0f}s", len(list(folder.glob("*.wav"))), "files")
    return p


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("what", choices=["stems", "final"])
    a.add_argument("name", choices=list(SONGS))
    a.add_argument("--out", default=str(WORK / "out"))
    a.add_argument("--passes", type=int, default=4)
    o = a.parse_args()
    if o.what == "stems":
        stems(o.name)
    else:
        final(o.name, o.out, o.passes)
