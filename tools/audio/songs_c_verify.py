import subprocess
import sys

import numpy as np
from scipy.signal import butter, resample_poly, sosfiltfilt

import songs_c_build as build
import songs_c_score as score

SR = build.OUT_RATE


def decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2)


def flux(x, size=1024, hop=44):
    pad = np.concatenate([np.zeros(size // 2), x, np.zeros(size)])
    n = (len(x)) // hop
    w = np.hanning(size)
    f = np.fft.rfftfreq(size, 1 / SR)
    keep = (f > 180) & (f < 9000)
    out = np.empty((n, keep.sum()), dtype=np.float32)
    for i in range(n):
        out[i] = np.abs(np.fft.rfft(pad[i * hop:i * hop + size] * w))[keep]
    out = np.log1p(out * 60)
    gap = 8
    d = np.zeros(n)
    d[gap // 2:n - gap // 2] = np.maximum(0, out[gap:] - out[:-gap]).sum(1)
    return d, hop / SR


def rises(x, size=.008):
    edges = [250, 500, 900, 1500, 2400, 3800, 6000, 9500]
    n = int(size * SR)
    total = None
    for a, b in zip(edges, edges[1:]):
        y = sosfiltfilt(butter(2, [a, b], "band", fs=SR, output="sos"), x) ** 2
        c = np.concatenate([[0], np.cumsum(y)])
        e = np.sqrt((c[n:] - c[:-n]) / n)
        k = (np.arange(len(x) * 1000 // SR) * SR / 1000).astype(int)
        after = e[np.minimum(k, len(e) - 1)]
        before = e[np.clip(k - n, 0, len(e) - 1)]
        floor = np.sqrt(np.mean(e ** 2)) * .1
        step = np.maximum(0, np.log((after + floor) / (before + floor))) * np.sqrt(after)
        total = step if total is None else total + step
    return total


def onsets(x, times, reach=.05):
    r = rises(x.astype(np.float64))
    out = []
    for t in times:
        a = round((t - reach) * 1000)
        w = r[a:a + round(reach * 2000) + 1]
        out.append(a + int(np.argmax(w)) - t * 1000)
    return np.array(out)


def lag(a, b, n=2 ** 20):
    a, b = a[:n].mean(1), b[:n].mean(1)
    m = min(len(a), len(b))
    c = np.fft.irfft(np.fft.rfft(a[:m], 2 * m) * np.conj(np.fft.rfft(b[:m], 2 * m)))
    k = int(np.argmax(c))
    return k if k < m else k - 2 * m


def truepeak(x):
    return 20 * np.log10(max(np.abs(resample_poly(x[:, k], 4, 1)).max() for k in (0, 1)))


def main(name):
    s = score.SONGS[name]()
    clock = score.clock(s["tempo"])
    seconds = score.seconds(s)
    band, lead = (decode(build.SOUNDS / f"song_{name}_{k}.mp3") for k in ("band", "lead"))
    print("==", name, "expected samples", round(seconds * SR), "band", len(band), "lead", len(lead))
    m = np.load(build.WORK / f"{name}_master.npy", mmap_mode="r")
    want = [resample_poly(np.asarray(m[i]), 147, 160).astype(np.float32) for i in (0, 1)]
    n = min(len(band), len(want[0]))
    print("   lag of the coded files against the mix, samples: band", lag(band, want[0]), "lead", lag(lead, want[1]))
    both = band[:n] + lead[:n]
    full = want[0][:n] + want[1][:n]
    print(f"   stems summed against the full mix: coding error {20 * np.log10(np.std(both - full) / np.std(full)):.1f} dB, loudness {build.loud(both, SR):.2f} LUFS, true peak {truepeak(both):.1f} dBTP, "
          f"band alone {build.loud(band, SR):.1f}, lead alone {build.loud(lead, SR):.1f}, lead at 40% {build.loud(band[:n] + .4 * lead[:n], SR):.1f}")
    print(f"   edges: first 5 ms {np.abs(both[:220]).max():.5f}, last 5 ms {np.abs(both[-220:]).max():.5f}")
    notes = s["lead"].notes
    times = np.array([score.LEAD_IN + clock(n["beat"]) for n in notes])
    off = onsets(lead.mean(1), times)
    order = np.argsort(-np.abs(off))
    print(f"   lead attacks {len(off)}: median {np.median(off):+.1f} ms, within 10 ms {np.sum(np.abs(off) <= 10)}, within 15 ms {np.sum(np.abs(off) <= 15)}, worst " +
          ", ".join(f"beat {notes[i]['beat']} {notes[i]['kind']} {off[i]:+.0f}" for i in order[:16]))
    control = onsets(lead.mean(1), times + .07)
    print(f"   control, times moved by 70 ms: within 15 ms {np.sum(np.abs(control) <= 15)}")


if __name__ == "__main__":
  for key in sys.argv[1:] or build.MODULES:
    main(key)
