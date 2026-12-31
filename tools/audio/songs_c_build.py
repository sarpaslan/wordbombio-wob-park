import importlib
import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.ndimage import minimum_filter1d
from scipy.signal import lfilter

import reaper
import rpp
import songs_c_band as band
import songs_c_score as score
from rpp import amp, fxchain, hplp, limiter, volume
from songs_b_samples import weigh

HERE = Path(__file__).resolve().parent
WORK = HERE / "work" / "c"
RPP = HERE / "rpp"
SOUNDS = Path(r"D:\projects\wordbombio-gamemodes\wob-park\client\sounds")
PREVIEW = HERE / "preview"
MODULES = dict(express="songs_c_express", drill="songs_c_drill")
SLOTS = dict(express=81, drill=82)
RATE = 48000
OUT_RATE = 44100
TARGET = -19.8
HALL = dict(band=(2.1, 5200, 24, 220), lead=(1.5, 6000, 14, 260))
_setup = reaper.setup


def setup(slot=0):
    ini = _setup(slot)
    folder = Path(ini).parent / "Effects" / "wob"
    folder.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(HERE / "songs_b_verb.jsfx", folder / "hall")
    return ini


reaper.setup = setup


def compose(name):
    s = importlib.import_module(MODULES[name]).build()
    band.remember()
    return s


def text(s, folder, keep=None):
    end = s.end
    out = ['<REAPER_PROJECT 0.1 "7.0/win64" 0', "  SAMPLERATE 48000 1 0", "  PANLAW 1", "  PANMODE 3", f'  RENDER_FILE "{folder}"', "  RENDER_PATTERN $track",
           f"  RENDER_FMT 0 2 {RATE}", "  RENDER_1X 0", f"  RENDER_RANGE 0 0.000000 {end:.6f} 0 0", "  RENDER_RESAMPLE 3 0 1", "  RENDER_ADDTOPROJ 0", "  RENDER_STEMS 3", "  RENDER_DITHER 0",
           "  <RENDER_CFG", "    ZXZhdyAAAA==", "  >", "  MASTER_NCH 2 2", "  MASTER_VOLUME 1.000000 0 -1 -1 1"]
    out += fxchain("MASTERFXLIST", [volume(0), limiter(-.1)], 2)
    index = 0
    for bus in ("band", "lead"):
        sends = []
        for player, p in band.PLAYERS.items():
            items = [i for i in s.items.get(player, []) if i["lead"] == (bus == "lead") and (keep is None or keep(i))]
            if not items:
                continue
            out += ["  <TRACK", f'    NAME "{bus}_{player.replace(" ", "")}"', f"    VOLPAN {amp(s.levels.get(player, 0)):.6f} {p['pan']:.3f} -1 -1 1", "    SEL 1", "    NCHAN 2", "    MAINSEND 1 0"]
            out += fxchain("FXCHAIN", [hplp(p["hp"], 16000)], 4)
            for it in sorted(items, key=lambda i: i["pos"]):
                kind = {".wav": "WAVE", ".flac": "FLAC"}[Path(it["path"]).suffix.lower()]
                out += ["    <ITEM", f"      POSITION {score.LEAD_IN + it['pos']:.6f}", f"      LENGTH {it['len']:.6f}", "      LOOP 0", f"      FADEIN 1 {it['fin']:.6f} 0 1 0 0 0",
                        f"      FADEOUT 1 {it['fout']:.6f} 0 1 0 0 0", "      MUTE 0 0", f"      VOLPAN {amp(it['db']):.6f} {it['side']:.4f} 1 -1", f"      SOFFS {it['soffs']:.6f}",
                        f"      PLAYRATE {it['rate']:.8f} 0 0 -1 0 0.0025", "      CHANMODE 0", f"      <SOURCE {kind}", f'        FILE "{it["path"]}"', "      >", "    >"]
            out.append("  >")
            sends.append((index, p["room"]))
            index += 1
        if not sends:
            continue
        out += ["  <TRACK", f'    NAME "{bus}_Hall"', "    VOLPAN 1 0 -1 -1 1", "    SEL 1", "    NCHAN 2", "    MAINSEND 1 0"]
        for i, room in sends:
            out.append(f"    AUXRECV {i} 0 {amp(room - (3 if bus == 'lead' else 0)):.6f} 0 0 0 0 0 0 -1:U 0 -1 ''")
        out += fxchain("FXCHAIN", [("wob/hall", list(HALL[bus]))], 4)
        out.append("  >")
        index += 1
    out.append(">")
    return "\n".join(out) + "\n"


def render(name, s, tag="", keep=None):
    folder = WORK / "stems" / (name + tag)
    shutil.rmtree(folder, ignore_errors=True)
    folder.mkdir(parents=True)
    path = (RPP if not tag else WORK) / f"song_{name}{tag}.rpp"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text(s, folder, keep), newline="\r\n", encoding="utf-8")
    t = time.time()
    code, log = reaper.render(str(path), slot=SLOTS[name], timeout=500)
    files = sorted(folder.glob("*.wav"))
    print(name + tag, "REAPER exit", code, log[:300], f"{time.time() - t:.0f} s", len(files), "stems")
    return folder


def load(path, frames):
    x, sr = sf.read(str(path), dtype="float32", always_2d=True)
    y = np.zeros((frames, 2), dtype=np.float32)
    y[:min(frames, len(x))] = x[:frames]
    return y


def shelf(f, gain, high, sr=RATE):
    a = 10 ** (gain / 40)
    w = 2 * np.pi * f / sr
    c, r = np.cos(w), np.sin(w) * np.sqrt(2 * a)
    k = -1 if high else 1
    b = np.array([a * (a + 1 - k * (a - 1) * c + r), k * 2 * a * (a - 1 - k * (a + 1) * c), a * (a + 1 - k * (a - 1) * c - r)])
    d = np.array([a + 1 + k * (a - 1) * c + r, -k * 2 * (a - 1 + k * (a + 1) * c), a + 1 + k * (a - 1) * c - r])
    return b / d[0], d / d[0]


def peak(f, gain, q, sr=RATE):
    a = 10 ** (gain / 40)
    w = 2 * np.pi * f / sr
    s = np.sin(w) / 2 / q
    b = np.array([1 + s * a, -2 * np.cos(w), 1 - s * a])
    d = np.array([1 + s / a, -2 * np.cos(w), 1 - s / a])
    return b / d[0], d / d[0]


TONE = [shelf(110, -1.6, False), peak(320, -1.6, .9), peak(2800, 2.2, .7), shelf(5500, 3, True)]


def tone(x):
    for b, a in TONE:
        x = lfilter(b, a, x, axis=0)
    return x.astype(np.float32)


def buses(name, s):
    frames = round(s.end * RATE)
    folder = WORK / "stems" / name
    out = {}
    for bus in ("band", "lead"):
        total = np.zeros((frames, 2), dtype=np.float32)
        for path in folder.glob(f"{bus}_*.wav"):
            total += load(path, frames)
        out[bus] = tone(total)
    return out


def loud(x, sr=RATE, gate=True):
    y = np.stack([weigh(x[:, 0].astype(np.float64), sr), weigh(x[:, 1].astype(np.float64), sr)], 1)
    e = np.sum(y ** 2, 1)
    w, h = int(.4 * sr), int(.1 * sr)
    c = np.concatenate([[0], np.cumsum(e)])
    blocks = (c[w::h][:max(0, (len(e) - w) // h + 1)] - c[:-w:h][:max(0, (len(e) - w) // h + 1)]) / w
    if not gate or not len(blocks):
        return -.7 + 10 * np.log10(e.mean() + 1e-12)
    keep = blocks[-.691 + 10 * np.log10(blocks + 1e-12) > -70]
    keep = keep[keep > keep.mean() * .1]
    return -.7 + 10 * np.log10(keep.mean() + 1e-12)


def glue(full, threshold=-17, ratio=1.6, attack=.03, release=.22):
    hop = 48
    n = len(full) // hop
    p = np.maximum(np.abs(full[:, 0]), np.abs(full[:, 1]))[:n * hop].reshape(-1, hop)
    level = np.sqrt((p ** 2).mean(1))
    gain = np.zeros(n)
    g = 0
    up, down = np.exp(-hop / RATE / attack), np.exp(-hop / RATE / release)
    for i, v in enumerate(level):
        want = min(0, (threshold - 20 * np.log10(v + 1e-9)) * (1 - 1 / ratio))
        k = up if want < g else down
        g = want + (g - want) * k
        gain[i] = g
    return np.interp(np.arange(len(full)), np.arange(n) * hop + hop / 2, gain)


def ceiling(full, limit=-1.8):
    top = 10 ** (limit / 20)
    p = np.maximum(np.abs(full[:, 0]), np.abs(full[:, 1]))
    need = np.minimum(1, top / np.maximum(p, 1e-9))
    w = int(.006 * RATE)
    low = minimum_filter1d(need, 2 * w + 1)
    kernel = np.hanning(2 * w + 1)
    return np.convolve(low, kernel / kernel.sum(), "same"), float(20 * np.log10(need.min()))


def master(parts):
    full = parts["band"] + parts["lead"]
    start = 10 ** ((TARGET - loud(full)) / 20)
    squeeze = 10 ** (glue(full * start) / 20)
    gain = start * squeeze
    for _ in range(3):
        gain = gain * 10 ** ((TARGET - loud(full * gain[:, None])) / 20)
    hold, cut = ceiling(full * gain[:, None])
    gain = (gain * hold).astype(np.float32)
    n = int(.02 * RATE)
    gain[-n:] *= np.linspace(1, 0, n)
    print(f"   glue at most {20 * np.log10(squeeze.min()):.1f} dB, limiter at most {cut:.1f} dB, loudness {loud(full * gain[:, None]):.1f}")
    return {k: v * gain[:, None] for k, v in parts.items()}


def encode(x, out, rate, frames):
    raw = WORK / f"enc_{out.stem}.wav"
    sf.write(raw, x, RATE, subtype="FLOAT")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", f"aresample={OUT_RATE}:resampler=soxr:precision=28,atrim=end_sample={frames}", "-ac", "2", "-ar", str(OUT_RATE), "-c:a", "libmp3lame",
                    "-b:a", rate, "-abr", "1", "-map_metadata", "-1", "-id3v2_version", "0", "-write_id3v1", "0", "-write_xing", "1", str(out)], check=True)
    raw.unlink()


def finish(name, s):
    got = master(buses(name, s))
    frames = round(s.end * OUT_RATE)
    PREVIEW.mkdir(exist_ok=True)
    encode(got["band"], SOUNDS / f"song_{name}_band.mp3", "64k", frames)
    encode(got["lead"], SOUNDS / f"song_{name}_lead.mp3", "48k", frames)
    encode(got["band"] + got["lead"], PREVIEW / f"{name}_full.mp3", "192k", frames)
    encode(got["band"], PREVIEW / f"{name}_band_only.mp3", "128k", frames)
    for f in (SOUNDS / f"song_{name}_band.mp3", SOUNDS / f"song_{name}_lead.mp3", PREVIEW / f"{name}_full.mp3", PREVIEW / f"{name}_band_only.mp3"):
        print("  ", f, f"{f.stat().st_size / 1000:.0f} KB")
    np.save(WORK / f"{name}_master.npy", np.stack([got["band"], got["lead"]]).astype(np.float32))


if __name__ == "__main__":
    what, name = sys.argv[1:3]
    song = compose(name)
    if what in ("render", "all"):
        render(name, song)
    if what in ("finish", "all"):
        finish(name, song)
