import subprocess
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import importlib


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2", "-ar", "44100", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def main(folder):
    for name in ("night", "works", "stars"):
        path = Path(folder) / f"music_{name}.mp3"
        if not path.exists():
            continue
        s = importlib.import_module("songs_b_" + name).build()
        x = load(path)
        a, b = int(.4 * 44100), int(round((.4 + s.length) * 44100))
        m = x.mean(axis=1)
        w = int(.35 * 44100)
        one, two = m[a - w:a + w // 4], m[b - w:b + w // 4]
        n = min(len(one), len(two))
        same = np.corrcoef(one[:n], two[:n])[0, 1]
        jump = abs(m[a] - m[b - 1])
        usual = np.percentile(np.abs(np.diff(m)), 99)
        loop = np.concatenate([m[b - 22050:b], m[a:a + 22050]])
        r = np.sqrt((loop.reshape(-1, 441) ** 2).mean(axis=1))
        print(f"{name}: {path.stat().st_size / 1000:.0f} KB, {len(x) / 44100:.3f}s, loop 0.4 to {.4 + s.length:.3f}, seam likeness {same:.3f}, sample step at seam {jump:.4f} (usual 99th pct {usual:.4f}), rms around seam " + " ".join(f"{20 * np.log10(v + 1e-9):.0f}" for v in r[40:60:2]), f"clipped {(np.abs(x) >= 1).sum()}")


main(sys.argv[1] if len(sys.argv) > 1 else HERE / "work/b/out")
