import subprocess
import sys

import numpy as np
from scipy.ndimage import uniform_filter1d
from scipy.signal import butter, resample_poly, sosfiltfilt

import songs_d_build as build
import songs_d_score as score
from songs_b_samples import weigh

RATE = build.RATE
NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"]
EDGES = [31, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000]
GOAL = [-13, -7, -5, -3, -5, -7.5, -11, -16.5, -23]
SLACK = [9, 6, 5, 4, 4, 4, 5, 6, 8]
RUBS = {"xylo", "glock", "tubular"}


def name(p):
    p = round(p)
    return f"{NAMES[p % 12]}{p // 12 - 1}"


def clashes(s):
    rows = []
    live = sorted((n for n in s.ink if n["bank"] not in RUBS and n["role"] != "fill"), key=lambda n: n["beat"])
    for i, a in enumerate(live):
        for b in live[i + 1:]:
            if b["beat"] >= a["beat"] + a["dur"] - 1e-6:
                break
            gap = abs(a["pitch"] - b["pitch"])
            if gap % 12 not in (1, 11) or gap > 25:
                continue
            start, end = b["beat"], min(a["beat"] + a["dur"], b["beat"] + b["dur"])
            if any(x < end and y > start for x, y in s.odd):
                continue
            secs = s.span(start, end - start)
            c = s.chord_at(start + 1e-3)
            low, high = sorted((round(a["pitch"]), round(b["pitch"])))
            if c and low % 12 in c["tones"] and high % 12 in c["tones"] and (gap % 12 == 11 or gap == 1 and "lead" not in (a["role"], b["role"])):
                continue
            if secs > .24:
                rows.append((start, secs, a, b))
    return rows


def strays(s):
    rows = []
    for n in s.ink:
        c = s.chord_at(n["beat"] + 1e-3)
        if c is None or n["role"] == "fill" or n["bank"] in RUBS or any(x <= n["beat"] < y for x, y in s.odd):
            continue
        end = n["beat"] + n["dur"]
        secs = 0
        t = n["beat"]
        while t < end - 1e-6:
            c = s.chord_at(t + 1e-3)
            step = min(.25, end - t)
            if c and round(n["pitch"]) % 12 not in set(c["tones"]) | {c["bass"]}:
                secs += s.span(t, step)
            t += step
        limit = .25 if n["role"] in ("bass", "harmony") else .7
        if secs > limit:
            rows.append((n["beat"], secs, n, s.chord_at(n["beat"] + 1e-3)["name"]))
    return rows


def notes(s, most=40):
    bad = clashes(s)
    print(f"   semitone rubs held longer than .24 s: {len(bad)}")
    seen = {}
    for beat, secs, a, b in bad:
        seen.setdefault((int(beat // 4), round(beat % 4, 2)), []).append(f"{a['role']} {a['player']} {name(a['pitch'])} / {b['role']} {b['player']} {name(b['pitch'])} {secs:.2f} s")
    for (bar, at), rows in sorted(seen.items())[:most]:
        print(f"      bar {bar} beat {at}: " + "; ".join(rows[:3]) + (f" +{len(rows) - 3}" if len(rows) > 3 else ""))
    odd = strays(s)
    print(f"   notes that are not in the written chord: {len(odd)}")
    seen = {}
    for beat, secs, n, c in odd:
        seen.setdefault((int(beat // 4), c), []).append(f"{n['role']} {n['player']} {name(n['pitch'])} at {beat % 4:.2f} for {secs:.2f} s")
    for (bar, c), rows in sorted(seen.items())[:most]:
        print(f"      bar {bar} over {c}: " + "; ".join(rows[:4]) + (f" +{len(rows) - 4}" if len(rows) > 4 else ""))
    low = [n for n in s.ink if n["bank"] in ("vln", "vlnspic") and n["pitch"] < 55 or n["bank"].startswith("sop") and n["bank"] != "soprec" and not 58 <= n["pitch"] <= 82 or n["bank"].startswith("bas") and not 38 <= n["pitch"] <= 66
           or n["bank"] in ("tpt", "tptstac") and not 52 <= n["pitch"] <= 86 or n["bank"] == "horn" and not 34 <= n["pitch"] <= 79 or n["bank"] in ("flute",) and not 59 <= n["pitch"] <= 98]
    if low:
        print("   out of range:", [(int(n["beat"] // 4), n["player"], name(n["pitch"])) for n in low[:14]], len(low))
    return len(bad), len(odd)


def decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2", "-ar", str(RATE), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2)


def level(x):
    if len(x) < 100:
        return -99
    y = np.stack([weigh(x[:, k].astype(np.float64), RATE) for k in (0, 1)], 1)
    return -.7 + 10 * np.log10(np.mean(np.sum(y ** 2, 1)) + 1e-12)


def octaves(x):
    size = 8192
    m = x.mean(1)
    n = max(1, len(m) // size)
    m = np.pad(m, (0, max(0, n * size - len(m))))
    p = (np.abs(np.fft.rfft(m[:n * size].reshape(n, size) * np.hanning(size))) ** 2).mean(0)
    f = np.fft.rfftfreq(size, 1 / RATE)
    e = np.array([p[(f >= a) & (f < b)].sum() for a, b in zip(EDGES, EDGES[1:])])
    e = 10 * np.log10(e / e.sum() + 1e-9)
    return e


def lag(a, b):
    m = min(len(a), len(b), 2 ** 21)
    a, b = a[:m].mean(1), b[:m].mean(1)
    c = np.fft.irfft(np.fft.rfft(a, 2 * m) * np.conj(np.fft.rfft(b, 2 * m)))
    k = int(np.argmax(c))
    return k if k < m else k - 2 * m


def truepeak(x):
    return 20 * np.log10(max(np.abs(resample_poly(x[:, k], 4, 1)).max() for k in (0, 1)) + 1e-9)


def rises(x, size=.008):
    edges = [50, 120, 250, 500, 900, 1500, 2400, 3800, 6000, 9500]
    n = int(size * RATE)
    total = None
    for a, b in zip(edges, edges[1:]):
        y = sosfiltfilt(butter(2, [a, b], "band", fs=RATE, output="sos"), x) ** 2
        c = np.concatenate([[0], np.cumsum(y)])
        e = np.sqrt((c[n:] - c[:-n]) / n)
        k = (np.arange(len(x) * 1000 // RATE) * RATE / 1000).astype(int)
        after, before = e[np.minimum(k, len(e) - 1)], e[np.clip(k - n, 0, len(e) - 1)]
        floor = np.sqrt(np.mean(e ** 2)) * .1
        step = np.maximum(0, np.log((after + floor) / (before + floor))) * np.sqrt(after)
        total = step if total is None else total + step
    return total


def onsets(r, times, reach=.05):
    out = []
    for t in times:
        a = max(0, round((t - reach) * 1000))
        w = r[a:a + round(reach * 2000) + 1]
        out.append(a + int(np.argmax(w)) - t * 1000 if len(w) else 99)
    return np.array(out)


def cuts(s):
    parts = s.data["parts"] + [(s.data["beats"], "tail")]
    rows = [(n, a, b) for (a, n), (b, _) in zip(parts, parts[1:])]
    return [(n, round((score.LEAD_IN + s.time(a)) * RATE), round((score.LEAD_IN + s.time(b)) * RATE)) for n, a, b in rows]


def sections(s, band, lead):
    rows = cuts(s)
    full = band + lead
    print("   " + f"{'part':14s}{'LUFS':>7s}{'band':>7s}{'lead':>7s}   octaves from 31 Hz")
    out = []
    for n, a, b in rows:
        e = octaves(full[a:b])
        far = [f"{EDGES[i]} Hz {'+' if e[i] > GOAL[i] else ''}{e[i] - GOAL[i]:.0f}" for i in range(len(GOAL)) if abs(e[i] - GOAL[i]) > SLACK[i]]
        out.append((n, level(full[a:b])))
        print("   " + f"{n[:13]:14s}{out[-1][1]:7.1f}{level(band[a:b]):7.1f}{level(lead[a:b]):7.1f}   " + " ".join(f"{v:5.0f}" for v in e) + ("   away from the goal: " + ", ".join(far) if far else ""))
    e = octaves(full)
    print("   " + f"{'whole':14s}{build.loud(full):7.1f}{build.loud(band):7.1f}{build.loud(lead):7.1f}   " + " ".join(f"{v:5.0f}" for v in e))
    print("   " + f"{'goal':35s}   " + " ".join(f"{v:5.0f}" for v in GOAL))
    bars = [round(level(full[round((score.LEAD_IN + s.time(b * 4)) * RATE):round((score.LEAD_IN + s.time(b * 4 + 4)) * RATE)])) for b in range(s.bars)]
    print("   bar by bar", bars)
    side, mid = (full[:, 0] - full[:, 1]) / 2, full.mean(1)
    low = [np.sqrt(np.mean(sosfiltfilt(butter(4, 100, "low", fs=RATE, output="sos"), v) ** 2)) + 1e-9 for v in (side, mid)]
    print(f"   below 100 Hz the sides are {20 * np.log10(low[0] / low[1]):.0f} dB against the middle, sides against middle overall {20 * np.log10(np.std(side) / np.std(mid)):.1f} dB")
    return out


def readable(s, band, lead):
    size, f = 8192, np.fft.rfftfreq(8192, 1 / RATE)
    edges = 110 * 2 ** (np.arange(0, 20) / 3)
    index = [(f >= a) & (f < b) for a, b in zip(edges, edges[1:])]
    rows = []
    for n in s.score:
        a = round((score.LEAD_IN + s.time(n["beat"]) + .01) * RATE)
        b = min(a + size, round((score.LEAD_IN + s.time(n["beat"] + n["len"])) * RATE), len(lead))
        if b - a < 1500:
            continue
        w = np.hanning(b - a)
        pl, pb = (sum(np.abs(np.fft.rfft(x[a:b, k] * w, size)) ** 2 for k in (0, 1)) for x in (lead, band))
        el, eb = (np.array([p[i].sum() for i in index]) + 1e-9 for p in (pl, pb))
        share = el / el.sum()
        rows.append((n, float(np.sum(share * np.clip(10 * np.log10(el / eb), -20, 20)))))
    v = np.array([r[1] for r in rows])
    weak = sorted((r for r in rows if r[1] < -1), key=lambda r: r[1])
    print(f"   lead over the band inside its own thirds: median {np.median(v):+.1f} dB, lowest tenth {np.percentile(v, 10):+.1f} dB, {len(weak)} of {len(rows)} notes under -1 dB" +
          (": " + ", ".join(f"bar {n['beat'] / 4:.2f} {name(n['midi'])} {x:+.0f}" for n, x in weak[:14]) if weak else ""))
    return weak


def clear(r, times, floor):
    rows = []
    for t in times:
        a = max(0, round(t * 1000) - 50)
        w = r[a:a + 101]
        near = w[38:63]
        rows.append((int(np.argmax(near)) - 12, float(near.max() / (w.max() + 1e-12)), float(near.max() / floor)))
    return rows


def timing(s, band, lead):
    for title, x, beats in (("lead notes", lead, [n["beat"] for n in s.score]), ("hits in the music", band + lead, sorted({b for b, _ in s.data["hits"]}))):
        if not beats:
            continue
        r = rises(x.mean(1).astype(np.float64))
        floor = np.percentile(r, 95)
        times = np.array([score.LEAD_IN + s.time(b) for b in beats])
        good = [q >= .6 and f >= 1 for _, q, f in clear(r, times, floor)]
        off = [o for o, q, f in clear(r, times, floor)]
        control = [q >= .6 and f >= 1 for _, q, f in clear(r, times + .07, floor)]
        bad = [f"{b:g}" for b, g in zip(beats, good) if not g]
        print(f"   {title}: {sum(good)} of {len(good)} have a clear attack within 12 ms, median {np.median(off):+.0f} ms (70 ms beside the beat the same test finds {sum(control)})" + (", not at beat " + " ".join(bad[:24]) if bad else ""))


def attacks(s):
    frames = round(s.end * RATE)
    print("   attacks of every player against the written beat, from the dry stems")
    for path in build.stems(s):
        bus, player = path.stem.split("_")[:2]
        if player == "Hall":
            continue
        want = {round(n["beat"], 4) for n in s.ink + s.beats if n["player"].replace(" ", "") == player and (n.get("role") == "lead") == (bus == "lead") and "~" not in n.get("art", "") and not n.get("peak")}
        want = sorted(b for b in want if not any(0 < b - o < .2 for o in want))
        if len(want) < 4:
            continue
        r = rises(build.load(path, frames).mean(1).astype(np.float64))
        times = np.array([score.LEAD_IN + s.time(b) for b in want])
        off = onsets(r, times, .06)
        print(f"   {path.stem:24s} {len(off):4d} median {np.median(off):+5.0f} ms, middle half {np.percentile(off, 25):+4.0f} to {np.percentile(off, 75):+4.0f}, within 15 ms {np.mean(np.abs(off) <= 15) * 100:3.0f} %", flush=True)


def players(s):
    frames = round(s.end * RATE)
    rows = cuts(s)
    print("   " + f"{'player':26s}" + "".join(f"{n[:7]:>8s}" for n, _, _ in rows))
    for path in build.stems(s):
        x = build.load(path, frames)
        print("   " + f"{path.stem:26s}" + "".join(f"{v:8.0f}" if (v := level(x[a:b])) > -70 else "       ." for _, a, b in rows), flush=True)


def draw(home, title, rows, band, lead):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    full = band + lead
    fig, ax = plt.subplots(3, 1, figsize=(20, 11), gridspec_kw=dict(height_ratios=[3, 2, 1]), sharex=True)
    for k, x in ((0, full), (1, lead)):
        m = x.mean(1)
        hop, size = 960, 4096
        n = (len(m) - size) // hop
        w = np.hanning(size)
        spec = np.stack([np.abs(np.fft.rfft(m[i * hop:i * hop + size] * w)) for i in range(n)], 1)
        f = np.geomspace(35, 17000, 260)
        grid = np.stack([np.interp(f, np.fft.rfftfreq(size, 1 / RATE), spec[:, i]) for i in range(n)], 1)
        ax[k].imshow(20 * np.log10(grid + 1e-4), origin="lower", aspect="auto", cmap="magma", vmin=-35, vmax=45, extent=[0, len(m) / RATE, 0, len(f)])
        ticks = [50, 100, 200, 500, 1000, 2000, 5000, 10000]
        ax[k].set_yticks([np.interp(t, f, np.arange(len(f))) for t in ticks], [str(t) for t in ticks])
        ax[k].set_ylabel(("everything", "lead")[k])
    hop = RATE // 10
    for x, c in ((full, "black"), (band, "tab:blue"), (lead, "tab:red")):
        y = np.stack([weigh(x[:, k].astype(np.float64), RATE) for k in (0, 1)], 1) ** 2
        e = uniform_filter1d(y.sum(1), hop * 4)[::hop]
        ax[2].plot(np.arange(len(e)) / 10, 10 * np.log10(e + 1e-8), c=c, lw=1)
    ax[2].set_ylim(-50, -8)
    ax[2].grid(alpha=.3)
    for n, a, _ in rows:
        for k in range(3):
            ax[k].axvline(a / RATE, c="cyan" if k < 2 else "gray", lw=.8)
        ax[2].text(a / RATE + .1, -11.5, n, fontsize=9)
    fig.tight_layout()
    path = home / f"{title}.png"
    fig.savefig(path, dpi=70)
    plt.close(fig)
    print("   picture", path)


def everything(s):
    print("==", s.name)
    notes(s)
    home = build.work(s.name)
    band, lead = (decode(home / f"song_{s.name}_{k}.ogg") for k in ("band", "lead"))
    m = np.load(home / "master.npy")
    want = round(s.end * RATE)
    n = min(len(band), len(lead), want)
    ok = len(band) == want == len(lead)
    print(f"   length wanted {want}, decoded band {len(band)}, lead {len(lead)}{'' if ok else '  WRONG LENGTH'}; lag against the mix in samples: band {lag(band, m[0])}, lead {lag(lead, m[1])}")
    both, full = band[:n] + lead[:n], m[0][:n] + m[1][:n]
    print(f"   coding error {20 * np.log10(np.std(both - full) / np.std(full)):.1f} dB, loudness {build.loud(both):.1f} LUFS, true peak {truepeak(both):.1f} dBTP, first 5 ms {np.abs(both[:240]).max():.4f}, last 5 ms {np.abs(both[-240:]).max():.4f}")
    sections(s, band[:n], lead[:n])
    readable(s, band[:n], lead[:n])
    timing(s, band[:n], lead[:n])
    draw(home, s.name, cuts(s), band[:n], lead[:n])


if __name__ == "__main__":
    song = build.compose(sys.argv[1])
    if "players" in sys.argv:
        players(song)
    elif "attacks" in sys.argv:
        attacks(song)
    elif "notes" in sys.argv:
        notes(song)
    else:
        everything(song)
