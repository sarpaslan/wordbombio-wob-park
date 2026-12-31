import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, sosfiltfilt

HERE = Path(__file__).resolve().parent
WORK = HERE / "work" / "d"
SRC = Path(r"D:\projects\sound-libraries\_downloads\wob-park-r3\detmold")
RATE = 48000
SEATS = 8
PLACE = 126
LEAN = {1: 3, 2: 1.5, 3: -1.5, 4: -3, 5: 2, 6: .7, 7: -.7, 8: -2}
HALLS = dict(hall=dict(time=1.75, keep=96000), wide=dict(time=2.3, keep=120000))


def natural(x):
    e = x ** 2
    k = int(np.argmax(np.abs(x)))
    edc = 10 * np.log10(np.cumsum(e[k:][::-1])[::-1] / e[k:].sum() + 1e-15)
    a, b = np.argmax(edc < -5), np.argmax(edc < -30)
    return 60 / 25 * (b - a) / RATE


def prepare(seat, time, keep):
    mid, sr = sf.read(SRC / "Omni" / f"S{seat}R{PLACE}.wav")
    side, _ = sf.read(SRC / "Fig8" / f"S{seat}R{PLACE}.wav")
    if sr != RATE:
        raise ValueError(sr)
    k = int(np.argmax(np.abs(mid)))
    grow = np.exp(np.log(1000) * (1 / natural(mid) - 1 / time) * np.maximum(0, np.arange(len(mid)) - k) / RATE)
    mid, side = mid * grow, side * grow
    side = side * 1.45
    side = side - sosfiltfilt(butter(2, 220, "low", fs=RATE, output="sos"), side)
    x = np.stack([mid + side, mid - side], 1)[k:]
    late = np.sqrt((x[int(.08 * RATE):int(1.2 * RATE)] ** 2).sum(0))
    x = x * (np.sqrt(late[0] * late[1]) / late)
    early = x[int(.004 * RATE):int(.08 * RATE)]
    miss = LEAN[seat] - 10 * np.log10((early[:, 0] ** 2).sum() / (early[:, 1] ** 2).sum())
    ease = np.clip((.11 * RATE - np.arange(len(x))) / (.06 * RATE), 0, 1)
    x = x * 10 ** (ease[:, None] * np.array([miss / 40, -miss / 40]))
    gate = np.zeros(len(x))
    a, b = int(.0035 * RATE), int(.0075 * RATE)
    gate[b:] = 1
    gate[a:b] = .5 - .5 * np.cos(np.linspace(0, np.pi, b - a))
    x = x * gate[:, None]
    x = sosfilt(butter(2, 130, "high", fs=RATE, output="sos"), x, axis=0)
    x = sosfilt(butter(1, 9000, "low", fs=RATE, output="sos"), x, axis=0)
    y = np.zeros((keep, 2))
    n = min(keep, len(x))
    y[:n] = x[:n]
    fade = int(.35 * RATE)
    y[n - fade:n] *= (np.cos(np.linspace(0, np.pi, fade)) * .5 + .5)[:, None]
    return y


def level(y):
    f = np.fft.rfftfreq(2 ** 18, 1 / RATE)
    p = (np.abs(np.fft.rfft(y, 2 ** 18, axis=0)) ** 2).mean(1)
    keep = (f > 300) & (f < 5000)
    return 10 * np.log10((p[keep] / f[keep]).sum() / (1 / f[keep]).sum())


def build():
    out = {}
    for name, how in HALLS.items():
        rows = [prepare(s, how["time"], how["keep"]) for s in range(1, SEATS + 1)]
        for s, y in enumerate(rows, 1):
            y = y * 10 ** (-level(y) / 20)
            path = WORK / "hall" / f"{name}_{s}.wav"
            path.parent.mkdir(parents=True, exist_ok=True)
            sf.write(path, y.astype(np.float32), RATE, subtype="FLOAT")
            out[name, s] = path
    return out


def paths():
    want = {(n, s): WORK / "hall" / f"{n}_{s}.wav" for n in HALLS for s in range(1, SEATS + 1)}
    return want if all(p.exists() for p in want.values()) else build()


def report():
    for (name, s), p in paths().items():
        y, _ = sf.read(p)
        e = (y ** 2).sum(1)
        edc = 10 * np.log10(np.cumsum(e[::-1])[::-1] / e.sum() + 1e-15)
        t = np.arange(len(e)) / RATE
        rt = 60 / 25 * (t[np.argmax(edc < -30)] - t[np.argmax(edc < -5)])
        early = 10 * np.log10(e[:int(.08 * RATE)].sum() / e[int(.08 * RATE):].sum())
        lr = [np.corrcoef(y[a:b].T)[0, 1] for a, b in ((0, 3840), (3840, 48000))]
        balance = 10 * np.log10((y[:3840, 0] ** 2).sum() / (y[:3840, 1] ** 2).sum())
        tail = 20 * np.log10(np.abs(y[-24000:-20000]).max() / np.abs(y).max() + 1e-12)
        f = np.fft.rfftfreq(len(y), 1 / RATE)
        m = 10 * np.log10((np.abs(np.fft.rfft(y, axis=0)) ** 2).mean(1) + 1e-15)
        bands = [round(float(10 * np.log10(np.mean(10 ** (m[(f >= a) & (f < a * 2)] / 10)))), 1) for a in (62, 125, 250, 500, 1000, 2000, 4000, 8000)]
        print(f"{name} {s} decay {rt:.2f} s, early minus late {early:+.1f} dB, left minus right early {balance:+.1f}, likeness early {lr[0]:+.2f} late {lr[1]:+.2f}, late edge {tail:.0f} dB, octaves from 62 Hz {bands}")


if __name__ == "__main__":
    if "build" in sys.argv:
        build()
    report()
