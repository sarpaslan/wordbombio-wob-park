import os
import shutil
import subprocess
import sys

import numpy as np
import soundfile as sf

import build

HERE = os.path.dirname(os.path.abspath(__file__))
SOUNDS = r"D:\projects\wordbombio-gamemodes\wob-park\client\sounds"
SCRATCH = r"D:\temp\wobpark\sfx1\loops"
OLD = r"D:\temp\wobpark\trash\mp3"
A = os.path.join(HERE, "work", "songs_a", "render")
B = os.path.join(HERE, "work", "b", "render")
EDGE = 0.4
SR = 48000
LAME_SCALE = 0.95
LEAN = 2.0
BLEND = 0.25
KEEP = 0.05
LOOPS = {
    "meadow": (A, 10.0, 100.4, 100.0, "56k"),
    "pier": (A, 10.0, 104.7467, 104.346666667, "55k"),
    "night": (B, 8.0, 104.036, 152 * 60 / 88, "55k"),
    "peaks": (A, 10.0, 102.2167, 101.816666667, "56k"),
    "works": (B, 8.0, 98.971, 184 * 60 / 112, "56k"),
    "stars": (B, 8.0, 109.491, 160 * 60 / 88, "52k"),
}


def read(x, at, taps=32):
    whole = np.floor(at).astype(np.int64)
    part = at - whole
    out = np.zeros((len(at), x.shape[1]))
    for k in range(1 - taps, taps + 1):
        d = k - part
        out += x[whole + k] * (np.sinc(d) * np.cos(np.pi * np.clip(d / (taps + 1), -1, 1) / 2) ** 2)[:, None]
    return out


def fitted(name):
    folder, lead, end, length, _ = LOOPS[name]
    x, sr = sf.read(os.path.join(folder, f"music_{name}.wav"), dtype="float64", always_2d=True)
    assert sr == SR
    x = np.concatenate([x, np.zeros((64, 2))])
    first, start = round((lead - EDGE) * SR), round(lead * SR)
    stop = start + round((end - EDGE) * SR)
    size = stop + round(EDGE * SR) - first
    shift = length * SR - (stop - start)
    y = x[first:first + size].copy()
    a = stop - first - round((LEAN + BLEND + KEEP) * SR)
    n = np.arange(a, size)
    ease = np.clip((n - a) / (LEAN * SR), 0, 1)
    y[a:] = read(x, np.minimum(first + n + shift * ease * ease * (3 - 2 * ease), len(x) - 40))
    b = stop - first - round((BLEND + KEEP) * SR)
    n = np.arange(b, size)
    mix = np.clip((n - b) / (BLEND * SR), 0, 1)[:, None]
    y[b:] = y[b:] * (1 - mix) + x[start - (stop - first) + n] * mix
    return y * LAME_SCALE, shift


def encode(name):
    os.makedirs(SCRATCH, exist_ok=True)
    wav, out = (os.path.join(SCRATCH, f"music_{name}.{kind}") for kind in ("wav", "ogg"))
    y, shift = fitted(name)
    sf.write(wav, y, SR, subtype="FLOAT")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", "-ac", "2", "-ar", str(SR), "-c:a", "libopus",
                    "-application", "audio", "-vbr", "constrained", "-compression_level", "10", "-b:a", LOOPS[name][4], out], check=True)
    print(f"{name}: the music is {LOOPS[name][3]:.6f} s long, {shift:+.2f} samples against the loop points")
    return out


def decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, "<f4").reshape(-1, 2).astype(np.float64)


def lag(a, b, at, secs=1.5, reach=400):
    s, n = round(at * SR), round(secs * SR)
    x, y = a[s:s + n].mean(1), b[s:s + n].mean(1)
    size = 1 << int(np.ceil(np.log2(2 * n)))
    c = np.fft.irfft(np.fft.rfft(y, size) * np.conj(np.fft.rfft(x, size)))
    c = np.concatenate([c[-reach:], c[:reach + 1]])
    k = int(np.argmax(c))
    p = 0.0 if k in (0, len(c) - 1) else (c[k - 1] - c[k + 1]) / (2 * (c[k - 1] - 2 * c[k] + c[k + 1]))
    return k + p - reach, c[k] / np.sqrt((x ** 2).sum() * (y ** 2).sum())


def seam(x, end):
    s, e, w, h = round(EDGE * SR), round(end * SR), round(0.1 * SR), 240
    a, b = x[s - w:s + w], x[e - w:e + w]
    looped = np.concatenate([x[e - 24000:e], x[s:s + 24000]])
    going = x[e - 24000:min(len(x), e + 19000)]
    step = lambda v, at: np.abs(np.diff(v[at - h:at + h], axis=0)).max()
    curve = lambda v, at: np.abs(np.diff(v[at - 3:at + 3], n=2, axis=0)).max()
    usual = np.percentile(np.abs(np.diff(looped, n=2, axis=0)), 99.9)
    return dict(like=np.corrcoef(a.mean(1), b.mean(1))[0, 1], miss=build.rms_db(b - a) - build.rms_db(a), jump=float(np.abs(x[e] - x[s]).max()),
                step=step(looped, 24000), natural=step(going, 24000), bend=curve(looped, 24000), usual=usual,
                level=build.rms_db(x[s:s + 12000]) - build.rms_db(x[e:e + 12000]))


def compare(name, old, new):
    end = LOOPS[name][2]
    x, y = decode(old), decode(new)
    m, o = build.measure(old), build.measure(new)
    n = min(len(x), len(y))
    lags = [lag(x[:n], y[:n], t) for t in np.linspace(0.4, end - 4.2, 9)]
    last = lag(x[:n], y[:n], end - 0.3, 0.6)
    bars = [build.rms_db(y[a:a + SR]) - build.rms_db(x[a:a + SR]) for a in range(0, n - SR, SR)]
    q = seam(y, end)
    p = seam(x, end)
    secs = len(y) / SR
    print(f"  {os.path.getsize(old)} -> {os.path.getsize(new)} B, {os.path.getsize(new) * 8 / secs / 1000:.1f} kbit/s, {len(y)} samples (wanted {round((end + EDGE) * SR)}), {secs:.4f} s")
    print(f"  loudness {m['I']} -> {o['I']} LUFS, loudest {m['M']} -> {o['M']}, peak {m['TP']} -> {o['TP']} dBTP, level {build.rms_db(y[:n]) - build.rms_db(x[:n]):+.2f} dB, per second worst {max(bars, key=abs):+.2f} dB")
    print(f"  offset to the mp3 in samples: {min(v for v, _ in lags):+.2f} to {max(v for v, _ in lags):+.2f}, likeness {min(c for _, c in lags):.4f}; at the end {last[0]:+.2f}, {last[1]:.4f}")
    for tag, v in (("mp3", p), ("ogg", q)):
        print(f"  seam {tag}: likeness {v['like']:.4f}, mismatch {v['miss']:.1f} dB, value jump {v['jump']:.4f}, biggest step {v['step']:.4f} (going on {v['natural']:.4f}), bend {v['bend']:.4f} (usual top {v['usual']:.4f}), level step {v['level']:+.2f} dB")


def publish(name):
    os.makedirs(OLD, exist_ok=True)
    shutil.copyfile(os.path.join(SCRATCH, f"music_{name}.ogg"), os.path.join(SOUNDS, f"music_{name}.ogg"))
    old = os.path.join(SOUNDS, f"music_{name}.mp3")
    if os.path.exists(old):
        shutil.move(old, os.path.join(OLD, f"music_{name}.mp3"))


def main():
    names = [a for a in sys.argv[1:] if a in LOOPS] or list(LOOPS)
    for name in names:
        old = next(p for p in (os.path.join(SOUNDS, f"music_{name}.mp3"), os.path.join(OLD, f"music_{name}.mp3")) if os.path.exists(p))
        compare(name, old, encode(name))
        if "publish" in sys.argv:
            publish(name)


if __name__ == "__main__":
    main()
