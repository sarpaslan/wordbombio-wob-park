import json
import sys

import numpy as np
import soundfile as sf

import songs_d_band as band
import songs_d_build as build
import songs_d_score as score
from songs_b_samples import partials, pitches, weigh

GAP = .9
STYLES = [("", 100, .8), ("", 48, .8), (".", 90, .3), ("*", 90, .4), ("~", 80, .8), ("+", 90, .8), ("o", 90, .8), ("u", 60, .8)]


def reach(bank):
    roots = [r["root"] for r in band.CAT[bank] if not r.get("skip")]
    return min(roots), max(roots)


def plan(which):
    rows = {}
    for player, p in band.PLAYERS.items():
        if "long" not in p or which and player not in which:
            continue
        rows[player], t = [], 0
        for art, vel, dur in STYLES:
            key = {"": "long", ".": "short", "*": "pizz", "~": "trem", "+": "mute", "o": "oh", "u": "oo"}[art]
            if key not in p or key == "short" and p["short"] == p["long"]:
                continue
            low, high = reach(p[key][0])
            for pitch in range(low - 2, high + 3):
                rows[player].append((t, dur, pitch, vel, art, p[key][0]))
                t += GAP
    return rows


def song(rows):
    end = max(r[-1][0] for r in rows.values()) + 2
    lead = score.Lead()
    data = dict(id="audit", title="audit", tempo=[(0, 60)], bars=int(end // 4) + 1, beats=(int(end // 4) + 1) * 4, tail=1, lead=lead, hits=[], parts=[(0, "all")], shoves=[])
    s = band.Song(data, 3)
    s.mix = dict(build.MIX)
    for player, notes in rows.items():
        for t, dur, pitch, vel, art, bank in notes:
            s.note(player, t, dur, pitch, vel, art, loose=0)
    band.remember("audit")
    return s


def judge(job):
    path, notes, player = job
    x, sr = sf.read(path, dtype="float64", always_2d=True)
    x = x.mean(1)
    y = weigh(x, sr) ** 2
    out = []
    for t, dur, pitch, vel, art, bank in notes:
        a = int((score.LEAD_IN + t) * sr)
        w = int(.1 * sr)
        c = np.concatenate([[0], np.cumsum(y[a:a + int(.7 * sr)])])
        level = 10 * np.log10(np.max(c[w:] - c[:-w]) / w + 1e-12)
        heard = pitches(x[a:a + int(.75 * sr)], sr, .06, min(.6, dur + .1), max(25, 440 * 2 ** ((pitch - 69 - 14) / 12)), 440 * 2 ** ((pitch - 69 + 14) / 12))
        comb = partials(x, sr, a / sr, pitch, 1 if bank in ("glock", "xylo", "marimba", "vibes", "balafon", "celesta", "chimes") else 6)
        off = float(np.median(heard)) - pitch if len(heard) > 2 else None
        out.append((art, vel, pitch, level, off, comb, bank))
    return player, out


def holds():
    who = [p for p, v in band.PLAYERS.items() if "long" in v and v["long"][0] not in band.PLUCK and p not in ("Ocarina",)]
    lead = score.Lead()
    data = dict(id="audit", title="audit", tempo=[(0, 60)], bars=11, beats=44, tail=1, lead=lead, hits=[], parts=[(0, "all")], shoves=[])
    s = band.Song(data, 5)
    s.mix = dict(build.MIX)
    for p in who:
        low, high = reach(band.PLAYERS[p]["long"][0])
        mid = 48 if p == "Kazoo" else (low + high) // 2
        s.note(p, 0, 9, mid, 78, loose=0)
        s.note(p, 11, 8, mid, 40, to=112, loose=0)
        s.note(p, 21, 8, mid, 108, to=44, loose=0)
        s.line(p, 8, "mf A4/1 B4/1 C5/1 D5/1 | E5/1 D5/1 C5/1 A4/1" if mid > 66 else "mf A3/1 B3/1 C4/1 D4/1 | E4/1 D4/1 C4/1 A3/1" if mid > 52 else "mf A2/1 B2/1 C3/1 D3/1 | E3/1 D3/1 C3/1 A2/1", vel=80)
    build.render(s)
    for path in build.stems(s):
        name = path.stem.split("_")[1]
        if name == "Hall":
            continue
        x = build.load(path, round(s.end * build.RATE))
        e = weigh(x.mean(1).astype(np.float64), build.RATE) ** 2
        w = int(.15 * build.RATE)
        c = np.concatenate([[0], np.cumsum(e)])
        def at(t):
            i = int((score.LEAD_IN + t) * build.RATE)
            return 10 * np.log10((c[i + w] - c[i]) / w + 1e-12)
        flat = [at(t) for t in np.arange(.5, 8.6, .15)]
        up = [at(t) for t in np.arange(11.3, 18.8, .5)]
        down = [at(t) for t in np.arange(21.3, 28.8, .5)]
        line = [at(t) for t in np.arange(32.2, 39.7, .05)]
        print(f"{name:16s} held 9 s: ripple {max(flat) - min(flat):4.1f} dB, worst step {np.abs(np.diff(flat)).max():4.1f}   swell {up[0]:6.1f} to {up[-1]:6.1f}, worst step back {max(0, -np.diff(up).min()):4.1f}   fade {down[0]:6.1f} to {down[-1]:6.1f}, worst step up {max(0, np.diff(down).max()):4.1f}   line dips {np.median(line) - min(line):4.1f}", flush=True)


def drums():
    import songs_d_check as check
    names = [n for n in band.CAT if "root" not in band.CAT[n][0] or n in ()] + list(band.old.TAKES)
    names = [n for n in names if n not in ("timp", "timproll")]
    step = 5
    lead = score.Lead()
    beats = len(names) * step * 2 + 4
    data = dict(id="audit", title="audit", tempo=[(0, 60)], bars=beats // 4 + 1, beats=beats, tail=1, lead=lead, hits=[], parts=[(0, "all")], shoves=[])
    s = band.Song(data, 5)
    s.mix = dict(build.MIX)
    for i, n in enumerate(names):
        s.hit(n, i * step * 2, 100)
        s.hit(n, i * step * 2 + step, 45)
    build.render(s)
    sums = 0
    for p in build.stems(s):
        if "_Hall_" not in p.stem:
            sums = sums + build.load(p, round(s.end * build.RATE))
    r = check.rises(sums.mean(1).astype(np.float64))
    for i, n in enumerate(names):
        out = []
        for at in (i * step * 2, i * step * 2 + step):
            a = int((score.LEAD_IN + at) * build.RATE)
            off = check.onsets(r, [score.LEAD_IN + at], .06)[0]
            piece = sums[a - 2000:a + int(4.4 * build.RATE)]
            e = (weigh(piece.mean(1).astype(np.float64), build.RATE) ** 2)
            c = np.concatenate([[0], np.cumsum(e)])
            w = int(.09 * build.RATE)
            m = (c[w:] - c[:-w]) / w
            out.append(f"{off:+4.0f} ms {10 * np.log10(m.max() + 1e-12):6.1f} dB peak {20 * np.log10(np.abs(piece).max() + 1e-9):6.1f} loudest at {np.argmax(m) / build.RATE - .04:5.2f} s")
        print(f"{n:16s} {band.SEAT.get(n, 'Small percussion'):17s} {out[0]}   soft {out[1]}", flush=True)


def main(which):
    rows = plan(which)
    s = song(rows)
    build.render(s)
    from concurrent.futures import ProcessPoolExecutor
    files = {p.stem.split("_")[1]: p for p in build.stems(s)}
    jobs = [(files[player.replace(" ", "")], notes, player) for player, notes in rows.items()]
    span = {}
    with ProcessPoolExecutor(12) as ex:
        for player, got in ex.map(judge, jobs):
            for art, vel in dict.fromkeys((g[0], g[1]) for g in got):
                part = [g for g in got if g[:2] == (art, vel)]
                mid = np.median([g[3] for g in part])
                flat = []
                for g in part:
                    near = g[4] is not None and abs(g[4]) < .3
                    if not near and abs(g[5]) > .3:
                        flat.append(f"{g[2]}({'?' if g[4] is None else format(g[4], '+.1f')},{g[5]:+.1f})")
                loud = [f"{g[2]}{g[3] - mid:+.0f}" for g in part if abs(g[3] - mid) > 5]
                span.setdefault(player, {})[art or "long"] = (part[0][2], part[-1][2])
                print(f"{player:16s} {art or 'long':5s} {vel:4d} {part[0][6]:12s} {part[0][2]}-{part[-1][2]} level {mid:6.1f}" + (f"  pitch? {' '.join(flat[:14])}{' +' + str(len(flat) - 14) if len(flat) > 14 else ''}" if flat else "") + (f"  uneven {' '.join(loud[:12])}" if loud else ""), flush=True)
    if not which:
        (build.WORK / "reach.json").write_text(json.dumps(span))


if __name__ == "__main__":
    drums() if sys.argv[1:] == ["drums"] else holds() if sys.argv[1:] == ["holds"] else main(sys.argv[1:])
