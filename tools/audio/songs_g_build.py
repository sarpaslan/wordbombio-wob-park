import sys
import time

import numpy as np

import songs_d_build as build


def buses(s):
    frames = round(s.end * build.RATE)
    out, hot = {}, []
    for path in build.stems(s):
        for left in range(30, -1, -1):
            try:
                x = build.load(path, frames)
                break
            except MemoryError:
                if not left:
                    raise
                time.sleep(2)
        top = max(x.max(), -x.min())
        if top > .97 * 10 ** (build.ROOM / 20):
            hot.append((path.stem, round(float(20 * np.log10(top)), 1)))
        bus = path.stem.split("_")[0]
        if bus in out:
            out[bus] += x
        else:
            out[bus] = x
    if hot:
        print("   STEMS AT THE CEILING, turn the player down in LEVELS:", hot)
    return {k: build.tone(v, s.mix) for k, v in out.items()}


build.buses = buses

if __name__ == "__main__":
    build.main(sys.argv[1:])
