import importlib
import json
import msvcrt
import os
import shutil
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, lfilter, resample_poly, sosfiltfilt

import reaper
import songs_d_band as band
import songs_d_hall as hall
import songs_d_score as score
from rpp import amp, fxchain, hplp, limiter, volume
from songs_b_samples import weigh
from songs_c_build import ceiling, glue, loud, peak, shelf

HERE = Path(__file__).resolve().parent
WORK = HERE / "work" / "d"
SOUNDS = Path(r"D:\projects\wordbombio-gamemodes\wob-park\client\sounds")
RATE = 48000
LANES = (9700, 9701, 9702, 9703)
MIX = dict(target=-19.8, ceiling=-2.0, duck=3.5, over=2.5, lead=0.0, harsh=4.0, glue=(-17, 1.5), air=0.0, low=0.0, mud=0.0, size=1_200_000, rates=(64, 40))
TONE = [(shelf, (130, 1.5, False)), (peak, (155, 2.0, .8)), (peak, (340, -1.5, .9)), (peak, (2000, 1.8, .6)), (shelf, (6500, 2.5, True))]
ROOM = 9.0
FLAC = "Y2FsZhgAAAAFAAAA"
PATIENCE = (130, 200, 400)


def work(name):
    folder = WORK / name
    folder.mkdir(parents=True, exist_ok=True)
    return folder


def compose(module):
    m = importlib.import_module(module)
    data = m.score()
    s = band.Song(data, getattr(m, "SEED", 1), getattr(m, "LEVELS", None), getattr(m, "ROOMS", None))
    s.mix = dict(MIX, **getattr(m, "MIX", {}))
    m.play(s)
    band.remember(data["id"])
    unknown = set(s.levels) | set(s.rooms)
    unknown -= set(band.PLAYERS)
    if unknown:
        raise ValueError(f"no such player: {sorted(unknown)}")
    return s


class Lane:
    def __enter__(self):
        folder = WORK / "lanes"
        folder.mkdir(parents=True, exist_ok=True)
        while True:
            for slot in LANES:
                f = open(folder / f"{slot}.lock", "a+b")
                try:
                    f.seek(0)
                    msvcrt.locking(f.fileno(), msvcrt.LK_NBLCK, 1)
                except OSError:
                    f.close()
                    continue
                self.file, self.slot = f, slot
                return slot
            time.sleep(.4)

    def __exit__(self, *_):
        self.file.seek(0)
        msvcrt.locking(self.file.fileno(), msvcrt.LK_UNLCK, 1)
        self.file.close()


def equip(slot):
    ini = reaper.setup(slot)
    folder = Path(ini).parent / "Effects" / "wob"
    folder.mkdir(parents=True, exist_ok=True)
    for i, path in enumerate(hall.paths().values(), 1):
        target = folder / f"ir{i}.wav"
        if not target.exists() or target.stat().st_size != path.stat().st_size or target.stat().st_mtime < path.stat().st_mtime:
            shutil.copyfile(path, target)
    shutil.copyfile(HERE / "songs_d_hall.jsfx", folder / "convolve")


def text(s, folder, tracks, tag):
    out = ['<REAPER_PROJECT 0.1 "7.0/win64" 0', "  SAMPLERATE 48000 1 0", "  PANLAW 1", "  PANMODE 3", f'  RENDER_FILE "{folder}"', "  RENDER_PATTERN $track",
           f"  RENDER_FMT 0 2 {RATE}", "  RENDER_1X 0", f"  RENDER_RANGE 0 0.000000 {s.end:.6f} 0 0", "  RENDER_RESAMPLE 3 0 1", "  RENDER_ADDTOPROJ 0", "  RENDER_STEMS 3", "  RENDER_DITHER 0",
           "  <RENDER_CFG", f"    {FLAC}", "  >", "  MASTER_NCH 2 2", "  MASTER_VOLUME 1.000000 0 -1 -1 1"]
    out += fxchain("MASTERFXLIST", [volume(0), limiter(-.1)], 2)
    sends, index = {}, 0
    for bus, player, items in tracks:
        p = band.PLAYERS[player]
        out += ["  <TRACK", f'    NAME "{bus}_{player.replace(" ", "")}"', f"    VOLPAN {amp(p.get('base', 0) + s.levels.get(player, 0) - ROOM):.6f} {p['pan']:.3f} -1 -1 1", "    SEL 1", "    NCHAN 2", "    MAINSEND 1 0"]
        out += fxchain("FXCHAIN", [hplp(p["hp"], 17000)], 4)
        for it in sorted(items, key=lambda i: i["pos"]):
            kind = {".wav": "WAVE", ".flac": "FLAC"}[Path(it["path"]).suffix.lower()]
            out += ["    <ITEM", f"      POSITION {score.LEAD_IN + it['pos']:.6f}", f"      LENGTH {it['len']:.6f}", "      LOOP 0", f"      FADEIN 1 {it['fin']:.6f} 0 1 0 0 0",
                    f"      FADEOUT 1 {it['fout']:.6f} 0 1 0 0 0", "      MUTE 0 0", f"      VOLPAN {amp(it['db']):.6f} {it['side']:.4f} 1 -1", f"      SOFFS {it['soffs']:.6f}",
                    f"      PLAYRATE {it['rate']:.8f} 0 0 -1 0 0.0025", "      CHANMODE 0", f"      <SOURCE {kind}", f'        FILE "{it["path"]}"', "      >"]
            if it["env"]:
                out += ["      <VOLENV", "        ACT 1 -1", "        VIS 0 1 1", "        LANEHEIGHT 0 0", "        ARM 0", "        DEFSHAPE 0 -1 -1"]
                out += [f"        PT {t * it['rate']:.5f} {v:.5f} 0" for t, v in it["env"]] + ["      >"]
            out.append("    >")
        out.append("  >")
        sends.setdefault((bus, p["seat"]), []).append((index, p["room"] + s.rooms.get(player, 0)))
        index += 1
    for (bus, seat), rows in sorted(sends.items()):
        out += ["  <TRACK", f'    NAME "{bus}_Hall_{seat}_{tag}"', "    VOLPAN 1 0 -1 -1 1", "    SEL 1", "    NCHAN 2", "    MAINSEND 1 0"]
        out += [f"    AUXRECV {i} 0 {amp(room):.6f} 0 0 0 0 0 0 -1:U 0 -1 ''" for i, room in rows]
        out += fxchain("FXCHAIN", [("wob/convolve", [seat + (8 if s.hall == "wide" else 0), 0])], 4) + ["  >"]
    out.append(">")
    return "\n".join(out) + "\n"


def render(s, parts=None, only=None):
    home = work(s.name)
    folder = home / "stems"
    folder.mkdir(exist_ok=True)
    tracks = []
    for bus in ("band", "lead"):
        for player in band.PLAYERS:
            items = [i for i in s.items.get(player, []) if i["lead"] == (bus == "lead")]
            if items and (only is None or player in only):
                tracks.append((bus, player, items))
    total = sum(len(t[2]) for t in tracks)
    count = parts or max(1, min(4, round(total / 1500)))
    groups = [[] for _ in range(min(count, len(tracks)))]
    for t in sorted(tracks, key=lambda t: -len(t[2])):
        min(groups, key=lambda g: sum(len(x[2]) for x in g)).append(t)
    started = time.time()
    def one(k):
        room = folder / f"part{k}"
        path = home / f"part{k}.rpp"
        want = len(groups[k]) + len({(b, band.PLAYERS[p]["seat"]) for b, p, _ in groups[k]})
        for patience in PATIENCE:
            shutil.rmtree(room, ignore_errors=True)
            room.mkdir(parents=True, exist_ok=True)
            path.write_text(text(s, room, groups[k], k), newline="\r\n", encoding="utf-8")
            with Lane() as slot:
                equip(slot)
                code, log = reaper.render(str(path), slot=slot, timeout=patience)
            files = list(room.glob("*.flac"))
            if not code and len(files) == want:
                return len(files)
            print(f"   part {k}: REAPER exit {code} in slot {slot}, {len(files)} stems of {want}, once more", flush=True)
        raise RuntimeError(f"part {k}: REAPER exit {code}, {len(files)} stems of {want}: {log[:400]}")
    for k in range(len(groups), 8):
        shutil.rmtree(folder / f"part{k}", ignore_errors=True)
    with ThreadPoolExecutor(4) as ex:
        done = list(ex.map(one, range(len(groups))))
    print(f"{s.name}: {total} items, {len(groups)} REAPERs, {sum(done)} stems, {time.time() - started:.0f} s", flush=True)


def load(path, frames):
    x, sr = sf.read(str(path), dtype="float32", always_2d=True)
    if sr != RATE:
        raise ValueError((path, sr))
    y = np.zeros((frames, 2), dtype=np.float32)
    y[:min(frames, len(x))] = x[:frames] * 10 ** (ROOM / 20)
    return y


def stems(s):
    return sorted((work(s.name) / "stems").glob("part*/*.flac"))


def tone(x, mix):
    chain = [f(*a) for f, a in TONE] + [shelf(6500, mix["air"], True), shelf(105, mix["low"], False), peak(300, mix["mud"], .8)]
    for b, a in chain:
        x = lfilter(b, a, x, axis=0)
    side = (x[:, 0] - x[:, 1]) / 2
    side = side - sosfiltfilt(butter(2, 120, "low", fs=RATE, output="sos"), side)
    mid = (x[:, 0] + x[:, 1]) / 2
    return np.stack([mid + side, mid - side], 1).astype(np.float32)


def buses(s):
    frames = round(s.end * RATE)
    out = {}
    hot = []
    with ThreadPoolExecutor(6) as ex:
        for path, x in zip(stems(s), ex.map(lambda p: load(p, frames), stems(s))):
            bus = path.stem.split("_")[0]
            top = np.abs(x).max()
            if top > .97 * 10 ** (ROOM / 20):
                hot.append((path.stem, round(float(20 * np.log10(top)), 1)))
            out[bus] = out.get(bus, 0) + x
    if hot:
        print("   STEMS AT THE CEILING, turn the player down in LEVELS:", hot)
    return {k: tone(v, s.mix) for k, v in out.items()}


def heat(x, seconds):
    e = (x.astype(np.float64) ** 2).sum(1)
    return 10 * np.log10(uniform_filter1d(e, int(seconds * RATE)) + 1e-10)


def smooth(x, seconds):
    return uniform_filter1d(uniform_filter1d(x, int(seconds * RATE)), int(seconds * RATE))


def split(x, a, b):
    return sosfiltfilt(butter(2, [a, b], "band", fs=RATE, output="sos"), x, axis=0).astype(np.float32)


def master(parts, mix):
    parts = dict(parts, lead=parts["lead"] * 10 ** (mix["lead"] / 20))
    start = 10 ** ((mix["target"] - loud(parts["band"] + parts["lead"])) / 20)
    b, l = parts["band"] * start, parts["lead"] * start
    lb, ll = split(b, 450, 3400), split(l, 450, 3400)
    here = heat(ll, .12)
    want = mix["over"] - (here - heat(lb, .12))
    push = np.clip(want, 0, mix["duck"]) * np.clip((here + 52) / 10, 0, 1)
    duck = smooth(maximum_filter1d(push, int(.06 * RATE)), .07)
    b = b - lb * (1 - 10 ** (-duck / 20))[:, None].astype(np.float32)
    full = b + l
    sb, sl = split(b, 2100, 5200), split(l, 2100, 5200)
    over = heat(sb + sl, .05) - np.maximum(heat(full, .12) - 9.5, -31)
    tame = smooth(np.clip(over * .7, 0, mix["harsh"]), .02)
    cut = (1 - 10 ** (-tame / 20))[:, None].astype(np.float32)
    b, l = b - sb * cut, l - sl * cut
    full = b + l
    squeeze = glue(full, *mix["glue"], attack=.03, release=.25)
    gain = 10 ** (squeeze / 20)
    for _ in range(3):
        gain = gain * 10 ** ((mix["target"] - loud(full * gain[:, None])) / 20)
    hold, shaved = ceiling(full * gain[:, None], mix["ceiling"])
    gain = (gain * hold).astype(np.float32)
    n = int(.02 * RATE)
    gain[-n:] *= np.linspace(1, 0, n)
    busy = duck[here > -45]
    print(f"   lead makes room: mean {busy.mean() if len(busy) else 0:.1f} dB, harsh band held {np.mean(tame > .5) * 100:.0f} % of the time (most {tame.max():.1f} dB), glue at most {squeeze.min():.1f} dB, limiter at most {shaved:.1f} dB, "
          f"loudness {loud(full * gain[:, None]):.1f} LUFS")
    return b * gain[:, None], l * gain[:, None]


def encode(raw, out, rate):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", "-c:a", "libopus", "-application", "audio", "-vbr", "constrained", "-compression_level", "10",
                    "-frame_duration", "20", "-b:a", f"{rate}k", str(out)], check=True)


def finish(s):
    home = work(s.name)
    b, l = master(buses(s), s.mix)
    np.save(home / "master.npy", np.stack([b, l]).astype(np.float32))
    sf.write(home / "band.wav", b, RATE, subtype="FLOAT")
    sf.write(home / "lead.wav", l, RATE, subtype="FLOAT")
    sf.write(home / f"{s.name}_full.flac", np.clip(b + l, -1, 1), RATE, subtype="PCM_16")
    for shrink in np.arange(1, .55, -.03):
        rate = [round(r * shrink, 1) for r in s.mix["rates"]]
        for k, name in enumerate(("band", "lead")):
            encode(home / f"{name}.wav", home / f"song_{s.name}_{name}.ogg", rate[k])
        sizes = [(home / f"song_{s.name}_{name}.ogg").stat().st_size for name in ("band", "lead")]
        if sum(sizes) <= s.mix["size"]:
            break
    else:
        raise RuntimeError(f"band and lead stay at {sum(sizes) / 1000:.0f} KB together")
    for name in ("band", "lead"):
        (home / f"{name}.wav").unlink()
    print(f"   Opus at {rate[0]} and {rate[1]} kbit/s: band {sizes[0] / 1000:.0f} KB, lead {sizes[1] / 1000:.0f} KB, together {sum(sizes) / 1000:.0f} KB", flush=True)
    score.write(s.data, home)


def publish(s):
    for name in ("band", "lead"):
        shutil.copyfile(work(s.name) / f"song_{s.name}_{name}.ogg", SOUNDS / f"song_{s.name}_{name}.ogg")
        print("  ", SOUNDS / f"song_{s.name}_{name}.ogg")
    print("  ", score.write(s.data))


def main(args):
    import songs_d_check as check
    module, steps = args[0], args[1:] or ["render", "finish", "check"]
    began = time.time()
    s = compose(module)
    print(f"{s.name}: {sum(len(v) for v in s.items.values())} items from {len(s.items)} players, {s.end:.2f} s of music, composed in {time.time() - began:.0f} s", flush=True)
    if "notes" in steps:
        check.notes(s)
    if "render" in steps:
        render(s)
    if "finish" in steps:
        finish(s)
    if "check" in steps:
        check.everything(s)
    if "publish" in steps:
        publish(s)
    print(f"{s.name}: done in {time.time() - began:.0f} s")


if __name__ == "__main__":
    main(sys.argv[1:])
