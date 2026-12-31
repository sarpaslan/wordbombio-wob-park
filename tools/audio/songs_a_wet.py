import glob, os, sys
import numpy as np
import soundfile as sf
import songs_a_kit as kit

for nm in sys.argv[1:]:
    mix, sr = sf.read(os.path.join(kit.RENDER, nm + ".wav"), dtype="float32", always_2d=True)
    total = 0
    for f in sorted(glob.glob(os.path.join(kit.RENDER, nm + "__*.wav"))):
        x, sr = sf.read(f, dtype="float32", always_2d=True)
        m = min(len(mix), len(x))
        total = x[:m] + (total[:m] if not isinstance(total, int) else 0)
        w = sr // 50
        e = np.sqrt((x[:len(x) // w * w].reshape(-1, w, 2) ** 2).mean(axis=(1, 2)) + 1e-14)
        db = 20 * np.log10(e)
        body = 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-14)
        slopes = [db[i] - db[i + 25] for i in range(len(db) - 26) if db[i] > body - 6 and np.all(np.diff(db[i:i + 26]) < .8) and db[i] - db[i + 25] > 6]
        corr = np.corrcoef(x[:, 0], x[:, 1])[0, 1]
        print(f"{nm} {os.path.basename(f)[len(nm) + 2:-4]:16} level {body:6.1f}  L/R corr {corr:5.2f}  free decays {len(slopes):3} median {np.median(slopes) if slopes else 0:5.1f} dB per half second  written {os.path.getmtime(f) % 86400 / 3600 + 3:.2f} h")
    d = 20 * np.log10(np.sqrt(((mix[:m] - total) ** 2).mean()) / np.sqrt((mix[:m] ** 2).mean()))
    a, b = mix[:m].ravel(), total.ravel()
    print(f"{nm} sum of stems against mix: correlation {np.corrcoef(a, b)[0, 1]:.4f}, level {20 * np.log10(np.sqrt((b ** 2).mean() / (a ** 2).mean())):+.2f} dB")
