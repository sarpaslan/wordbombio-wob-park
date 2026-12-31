import shutil
import subprocess
import sys
import time

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

import songs_d_check as check
from songs_d_build import RATE, SOUNDS, compose, glue, load, loud, render, stems, tone, work
from songs_d_build import ceiling as limit
from songs_d_score import LEAD_IN

TARGET = -20.0
KBIT = 60
AFTER = .4
SIZE = 750_000


def size(s):
    secs = s.time(s.data["beats"])
    n = round(secs * RATE)
    if abs(n / RATE - secs) > 1e-9:
        raise ValueError(f"{secs} s is not a whole number of samples")
    return n


def fold(x, n):
    a = round(LEAD_IN * RATE)
    y = x[a:a + n].copy()
    tail, early = x[a + n:], x[:a]
    y[:len(tail)] += tail
    y[-a:] += early
    return y


def master(s, y):
    n = len(y)
    three = np.concatenate([y, y, y])
    gain = 10 ** ((TARGET - loud(y)) / 20)
    squeeze = glue(three * gain, *s.mix["glue"], attack=.03, release=.25)
    move = gain * 10 ** (squeeze / 20)
    for _ in range(3):
        move = move * 10 ** ((TARGET - loud((three * move[:, None])[n:2 * n])) / 20)
    hold, shaved = limit(three * move[:, None], s.mix["ceiling"])
    out = (three * (move * hold)[:, None])[n:2 * n].astype(np.float32)
    print(f"   glue at most {squeeze.min():.1f} dB, limiter at most {shaved:.1f} dB, loudness {loud(out):.2f} LUFS")
    return out


def finish(s):
    home = work(s.name)
    n = size(s)
    frames = round(s.end * RATE)
    total = 0
    for path in stems(s):
        total = total + load(path, frames)
    left = 20 * np.log10(np.abs(total[-RATE // 5:]).max() + 1e-9)
    y = fold(total, n)
    y = tone(np.concatenate([y, y, y]), s.mix)[n:2 * n]
    y = master(s, y)
    np.save(home / "loop.npy", y)
    a, b = round(LEAD_IN * RATE), round(AFTER * RATE)
    whole = np.concatenate([y[-a:], y, y[:b]])
    sf.write(home / "loop.wav", whole, RATE, subtype="FLOAT")
    best = min(tries(s, home, n), key=lambda t: t[0])
    shutil.copyfile(best[1], home / f"music_{s.name}.ogg")
    print(f"   Opus at {best[2]} kbit/s, {best[3]}, {best[4]}: {best[1].stat().st_size / 1000:.0f} KB; the last fifth of a second of the tail peaks at {left:.0f} dB before the fold")


def tries(s, home, n):
    a, w = round(LEAD_IN * RATE), round(.05 * RATE)
    for vbr in ("constrained", "on"):
        for use in ("audio", "lowdelay"):
            done = 0
            for rate in range(KBIT, 40, -1):
                out = home / f"try_{use}_{vbr}.ogg"
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(home / "loop.wav"), "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", "-c:a", "libopus", "-application", use, "-vbr", vbr, "-compression_level", "10",
                                "-frame_duration", "20", "-b:a", f"{rate}k", str(out)], check=True)
                if out.stat().st_size > SIZE:
                    continue
                x = check.decode(out)
                if check.truepeak(x) < -3.1:
                    kept = home / f"try_{use}_{vbr}_{rate}.ogg"
                    out.replace(kept)
                    p, q = x[a - w:a + w], x[a + n - w:a + n + w]
                    jump = np.abs(np.diff(np.concatenate([x[a + n - 24:a + n], x[a:a + 24]]), axis=0)).max()
                    yield float(np.sqrt(np.mean((p - q) ** 2)) + .2 * jump), kept, rate, vbr, use
                done += 1
                if done == 3:
                    break


def seam(s):
    home = work(s.name)
    n = size(s)
    x = check.decode(home / f"music_{s.name}.ogg")
    a, b = round(LEAD_IN * RATE), round(LEAD_IN * RATE) + n
    want = b + round(AFTER * RATE)
    y = np.load(home / "loop.npy")
    off = check.lag(x[a:b], y)
    print(f"   file {len(x) / RATE:.4f} s ({'right' if len(x) == want else 'WRONG'} length), lag against the mix {off} samples, start {a / RATE:.4f}, end {b / RATE:.4f}, length {n / RATE:.4f} s = {n} samples at 48 kHz, {n / RATE * 44100:.2f} at 44.1 kHz")
    db = lambda v: 20 * np.log10(np.sqrt(np.mean(np.square(v))) + 1e-9)
    w = round(.35 * RATE)
    p, q = x[a - w:a + w], x[b - w:b + w]
    print(f"   0.35 s before and after both ends: correlation {np.corrcoef(p.ravel(), q.ravel())[0, 1]:.4f}, difference {db(p - q) - db(p):.1f} dB (coding error of the whole file {db(x[a:b] - y) - db(y):.1f} dB)")
    ring = np.concatenate([x[a:b], x[a:b]])
    step = np.abs(np.diff(ring, axis=0)).max(1)
    near = step[n - 48:n + 48]
    here = step[n - 1]
    plain = np.abs(np.diff(np.concatenate([y[-50:], y[:50]]), axis=0)).max(1)[1:-2]
    print(f"   the same step in the mix before Opus {np.abs(y[0] - y[-1]).max():.5f}, largest within 1 ms {plain.max():.5f}")
    print(f"   sample step at the seam {here:.5f}, largest within 1 ms of it {near.max():.5f}, usual steps: median {np.median(step):.5f}, 99 % {np.percentile(step, 99):.5f}")
    r = check.rises(ring.mean(1).astype(np.float64)[n - 4 * RATE:n + 4 * RATE])
    at = 4000
    print("   rise in the picture of attacks: seam", " ".join(f"{v:.2f}" for v in r[at - 30:at + 31:10]), "| strongest within 4 s", f"{r.max():.2f}")
    e = [db(ring[n + k * 2400:n + (k + 1) * 2400]) for k in range(-10, 10)]
    print("   level in steps of 50 ms around the seam", " ".join(f"{v:.0f}" for v in e))
    z = resample_poly(x, 147, 160, axis=0)
    first, after = round(LEAD_IN * 44100), round((LEAD_IN + n / RATE) * 44100)
    print(f"   at 44.1 kHz the sample that follows the end and the first of the start differ by {np.abs(z[first] - z[after]).max():.5f}")
    return x[a:b]


def shape(s, x):
    print(f"   loudness of the loop {loud(x):.2f} LUFS, true peak {check.truepeak(x):.1f} dBTP, sides against middle {20 * np.log10(np.std(x[:, 0] - x[:, 1]) / np.std(x[:, 0] + x[:, 1])):.1f} dB")
    parts = s.data["parts"] + [(s.data["beats"], "")]
    print("   " + f"{'part':14s}{'LUFS':>7s}   octaves from 31 Hz")
    for (a, name), (b, _) in zip(parts, parts[1:]):
        cut = x[round(s.time(a) * RATE):round(s.time(b) * RATE)]
        print("   " + f"{name[:13]:14s}{check.level(cut):7.1f}   " + " ".join(f"{v:5.0f}" for v in check.octaves(cut)))
    print("   " + f"{'whole':14s}{loud(x):7.1f}   " + " ".join(f"{v:5.0f}" for v in check.octaves(x)))
    print("   " + f"{'goal':21s}   " + " ".join(f"{v:5.0f}" for v in check.GOAL))
    size = RATE * 2
    print("   every 2 s", [round(check.level(x[i:i + size])) for i in range(0, len(x) - size + 1, size)])


def tune(s, x):
    good = total = 0
    m = x.mean(1).astype(np.float64)
    second, bad = [], []
    for n in s.ink:
        if n["role"] != "tune":
            continue
        a = round(s.time(n["beat"] % s.data["beats"]) * RATE) + 700
        w = m[a:a + round(min(.4, max(.14, s.span(n["beat"], n["dur"]))) * RATE)]
        if len(w) < 4000:
            continue
        spec = np.abs(np.fft.rfft(w * np.hanning(len(w)), 1 << 17))
        f = np.fft.rfftfreq(1 << 17, 1 / RATE)
        rows = []
        for p in range(n["pitch"] - 6, n["pitch"] + 7):
            h = 440 * 2 ** ((p - 69) / 12)
            rows.append(sum(spec[(f > h * k * .985) & (f < h * k * 1.015)].max() * g for k, g in ((1, 1), (2, .5), (3, .3))))
        rank = 1 + sum(v > rows[6] for v in rows)
        total += 1
        good += rank == 1
        second.append(rank <= 2)
        if rank > 2:
            bad.append((round(n["beat"] / 4, 2), check.name(n["pitch"]), rank))
    if total:
        print(f"   melody notes that are the strongest pitch within a tritone: {good} of {total}, in the first two {sum(second)}; not:", bad[:24])


def draw(s, x):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    n = len(x)
    m = np.concatenate([x[-4 * RATE:], x, x[:4 * RATE]]).mean(1)
    hop, width = 960, 4096
    k = (len(m) - width) // hop
    w = np.hanning(width)
    spec = np.stack([np.abs(np.fft.rfft(m[i * hop:i * hop + width] * w)) for i in range(k)], 1)
    f = np.geomspace(35, 17000, 260)
    grid = np.stack([np.interp(f, np.fft.rfftfreq(width, 1 / RATE), spec[:, i]) for i in range(k)], 1)
    fig, ax = plt.subplots(2, 1, figsize=(20, 9), gridspec_kw=dict(height_ratios=[3, 1]), sharex=True)
    ax[0].imshow(20 * np.log10(grid + 1e-4), origin="lower", aspect="auto", cmap="magma", vmin=-35, vmax=45, extent=[-4, len(m) / RATE - 4, 0, len(f)])
    ticks = [50, 100, 200, 500, 1000, 2000, 5000, 10000]
    ax[0].set_yticks([np.interp(t, f, np.arange(len(f))) for t in ticks], [str(t) for t in ticks])
    e = [check.level(x[max(0, i - RATE // 5):i + RATE // 5]) for i in range(0, n, RATE // 10)]
    ax[1].plot(np.arange(len(e)) / 10, e, c="black", lw=1)
    ax[1].set_ylim(-45, -8)
    ax[1].grid(alpha=.3)
    for beat, name in s.data["parts"]:
        for q in ax:
            q.axvline(s.time(beat), c="cyan", lw=.8)
        ax[1].text(s.time(beat) + .1, -11.5, name)
    for q in ax:
        q.axvline(n / RATE, c="lime", lw=1.2)
    fig.tight_layout()
    path = work(s.name) / f"{s.name}.png"
    fig.savefig(path, dpi=70)
    plt.close(fig)
    print("   picture", path)


def publish(s):
    target = SOUNDS / f"music_{s.name}.ogg"
    shutil.copyfile(work(s.name) / f"music_{s.name}.ogg", target)
    print(f"   {target}\n   {s.name}: {{ volume: 0.2, start: {LEAD_IN:g}, end: {round(LEAD_IN + size(s) / RATE, 4):g} }},")


def main(args):
    module, steps = args[0], args[1:] or ["notes", "render", "finish", "check"]
    began = time.time()
    s = compose(module)
    print(f"{s.name}: {sum(len(v) for v in s.items.values())} items from {len(s.items)} players, loop of {size(s) / RATE:.4f} s")
    if "notes" in steps:
        check.notes(s)
    if "render" in steps:
        render(s)
    if "finish" in steps:
        finish(s)
    if "check" in steps:
        x = seam(s)
        shape(s, x)
        tune(s, x)
        draw(s, x)
    if "publish" in steps:
        publish(s)
    print(f"{s.name}: done in {time.time() - began:.0f} s")


if __name__ == "__main__":
    main(sys.argv[1:])
