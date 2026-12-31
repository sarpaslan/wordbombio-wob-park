import hashlib, math, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.join(HERE, "work")
SRC = os.path.join(WORK, "src")
RENDER = os.path.join(WORK, "render")
RPP_DIR = os.path.join(HERE, "rpp")
LIBS = r"D:\projects\sound-libraries"

LIMITER = "loser/masterLimiter"


def amp(db):
    return 10 ** (db / 20)


def hplp(hp=0, lp=22000, gain=0.0):
    return ("sstillwell/hpflpf", [max(0, min(1000, round(hp / 10) * 10)), max(1000, min(22000, round(lp / 100) * 100)), gain])


def eq4(low=0, f1=200, lowmid=0, f2=2000, highmid=0, f3=5000, high=0, out=0):
    return ("loser/4BandEQ", [low, f1, lowmid, f2, highmid, f3, high, out])


def comp(thresh=-18, ratio=4, gain=0, attack=500, release=150, mix=100):
    return ("sstillwell/1175", [thresh, {4: 5, 8: 6, 12: 7, 20: 8}[ratio], gain, attack, release, mix])


def volume(db):
    return ("utility/volume", [round(db, 2), 24])


def limiter(ceiling=-1.5, release=200):
    return (LIMITER, [ceiling, 100, 100, 0, release, ceiling])


def rel(path):
    p = os.path.abspath(path)
    if p.lower().startswith(LIBS.lower()):
        return p[len(LIBS) + 1:].replace("\\", "/")
    return p.replace("\\", "/")


_info = {}


def probe(path):
    if path not in _info:
        r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries", "stream=sample_rate,channels:format=duration",
                            "-of", "default=nw=1", path], capture_output=True, text=True)
        d = dict(l.split("=", 1) for l in r.stdout.split() if "=" in l)
        _info[path] = dict(sr=int(d["sample_rate"]), ch=int(d["channels"]), dur=float(d["duration"]))
    return _info[path]


def stage(path, offset, length):
    if not os.path.exists(path):
        raise FileNotFoundError(path)
    info = probe(path)
    length = min(length, info["dur"] - offset)
    if length <= 0:
        raise ValueError(f"{path} offset {offset} is past the end")
    key = hashlib.sha1(f"{os.path.abspath(path)}|{offset:.6f}|{length:.6f}".encode()).hexdigest()[:12]
    out = os.path.join(SRC, f"{os.path.splitext(os.path.basename(path))[0]}_{key}.wav")
    if not os.path.exists(out):
        os.makedirs(SRC, exist_ok=True)
        mix = "pan=mono|c0=0.5*c0+0.5*c1" if info["ch"] == 2 else "pan=mono|c0=c0"
        s0 = round(offset * info["sr"])
        s1 = s0 + round(length * info["sr"])
        tmp = out + ".part.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-af", f"atrim=start_sample={s0}:end_sample={s1},asetpts=PTS-STARTPTS,{mix}",
                        "-c:a", "pcm_f32le", tmp], check=True)
        os.replace(tmp, out)
    return out, length


class Proj:
    def __init__(self, name, kind, desc, length):
        self.name, self.kind, self.desc, self.length = name, kind, desc, length
        self.tracks = []
        self.master_fx = []
        self.uses = []
        self.loop = None
        self.loop_len = None
        self.loop_edge = None
        self.cutoff = None
        self.release = 200
        self.channels = 1

    def track(self, name, db=0.0, fx=(), pan=0.0):
        t = dict(name=name, db=db, fx=list(fx), items=[], pan=pan)
        self.tracks.append(t)
        return t

    def add(self, t, path, offset, length, at=0.0, rate=1.0, db=0.0, fin=0.002, fout=0.05, fshape=1, what=""):
        if self.cutoff is not None and at > self.cutoff:
            return None
        staged, length = stage(path, offset, length)
        tl = length / rate
        it = dict(file=staged, pos=at, len=tl, rate=rate, db=db, fin=min(fin, tl * 0.5), fout=min(fout, tl * 0.95), fshape=fshape)
        t["items"].append(it)
        self.uses.append(dict(track=t["name"], path=rel(path), offset=round(offset, 4), length=round(length, 4), rate=round(rate, 5),
                              gain_db=round(db + t["db"], 2), at=round(at, 4), fade_in=round(it["fin"], 4), fade_out=round(it["fout"], 4),
                              **({"what": what} if what else {})))
        return it

    def end(self):
        return max(it["pos"] + it["len"] for t in self.tracks for it in t["items"])

    def has_comp(self):
        return any(f[0] == "sstillwell/1175" for f in self.master_fx)

    def chains(self, gain_db, ceiling, nocomp=False):
        fx = [f for f in self.master_fx if not (nocomp and f[0] == "sstillwell/1175")]
        return [volume(gain_db), *fx, limiter(ceiling, self.release)]

    def text(self, pattern, gain_db, ceiling, sr=48000, nocomp=False):
        a, b = (0.0, min(self.length, self.end())) if not self.loop else (0.0, self.loop[1])
        out = ['<REAPER_PROJECT 0.1 "7.0/win64" 0',
               "  SAMPLERATE 48000 1 0",
               "  PANLAW 1",
               "  PANMODE 3",
               f'  RENDER_FILE "{RENDER}"',
               f"  RENDER_PATTERN {pattern}",
               f"  RENDER_FMT 0 {self.channels} {sr}",
               "  RENDER_1X 0",
               f"  RENDER_RANGE 0 {a:.6f} {b:.6f} 0 0",
               "  RENDER_RESAMPLE 3 0 1",
               "  RENDER_ADDTOPROJ 0",
               "  RENDER_STEMS 0",
               "  RENDER_DITHER 0",
               "  <RENDER_CFG",
               "    ZXZhdxgAAA==",
               "  >",
               "  MASTER_NCH 2 2",
               "  MASTER_VOLUME 1.000000 0 -1 -1 1"]
        out += fxchain("MASTERFXLIST", self.chains(gain_db, ceiling, nocomp), 2)
        for t in self.tracks:
            out += ["  <TRACK", f'    NAME "{t["name"]}"', f"    VOLPAN {amp(t['db']):.6f} {t['pan']:.3f} -1 -1 1", "    NCHAN 2", "    MAINSEND 1 0"]
            out += fxchain("FXCHAIN", t["fx"], 4)
            for it in t["items"]:
                ln, fo = it["len"], it["fout"]
                if not self.loop and it["pos"] + ln > b:
                    ln = b - it["pos"]
                    fo = min(max(fo, 0.05), ln * 0.9)
                if ln <= 0.002:
                    continue
                out += ["    <ITEM",
                        f"      POSITION {it['pos']:.6f}",
                        f"      LENGTH {ln:.6f}",
                        "      LOOP 0",
                        f"      FADEIN 0 {min(it['fin'], ln * 0.5):.6f} 0 0 0 0 0",
                        f"      FADEOUT {it['fshape']} {fo:.6f} 0 {it['fshape']} 0 0 0",
                        "      MUTE 0 0",
                        f"      VOLPAN {amp(it['db']):.6f} 0 1 -1",
                        "      SOFFS 0.000000",
                        f"      PLAYRATE {it['rate']:.8f} 0 0 -1 0 0.0025",
                        "      CHANMODE 0",
                        "      <SOURCE WAVE",
                        f'        FILE "{it["file"]}"',
                        "      >",
                        "    >"]
            out.append("  >")
        out.append(">")
        return "\n".join(out) + "\n"


def fxchain(tag, fx, indent):
    if not fx:
        return []
    p = " " * indent
    out = [p + "<" + tag, p + "  SHOW 0", p + "  LASTSEL 0", p + "  DOCKED 0"]
    for name, params in fx:
        vals = " ".join(f"{v:g}" for v in params) + " -" * (64 - len(params))
        out += [p + "  BYPASS 0 0 0", p + f'  <JS {name} ""', p + "    " + vals, p + "  >", p + "  FLOATPOS 0 0 0 0", p + "  WAK 0 0"]
    out.append(p + ">")
    return out
