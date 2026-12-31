import hashlib
import io
import json
import re
import struct
import sys
import time
import urllib.parse
import urllib.request
import wave
import zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(r"D:\projects\sound-libraries\_downloads\wob-park-r3")
BROWSER = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36"
PHIL = "https://philharmonia-assets.s3-eu-west-1.amazonaws.com/uploads/2020/02/12112005/"
FLUID = "https://github.com/pianobooster/fluid-soundfont/releases/download/v3.1/FluidR3_GM.sf2"
HALL = "https://zenodo.org/records/4116247/files/DetmoldSRIR_v01.zip?download=1"
CHOIR = "https://github.com/thepok/epic-choir/releases/download/v1.0/epic-choir-v1.0-"
SOURCES = {
    "epic-choir": dict(title="epic-choir by thepok, made from VocalSet by Wilkins, Seetharaman, Wahl and Pardo", url="https://github.com/thepok/epic-choir", more="https://doi.org/10.5281/zenodo.1442513", licence="CC BY 4.0"),
    "detmold": dict(title="Open Database of Spatial Room Impulse Responses at Detmold University of Music (Konzerthaus), by Amengual Gari, Sahin, Eddy and Kob", url="https://zenodo.org/records/4116247", licence="CC BY 4.0"),
    "philharmonia": dict(title="Philharmonia Orchestra sound samples", url="https://philharmonia.co.uk/resources/sound-samples/", licence="free to use as you wish, also in commercial work, not to be sold as samples"),
    "vcsl": dict(title="VCSL, by Versilian Studios", url="https://github.com/sgossner/VCSL", licence="CC0 1.0"),
    "body": dict(title="Body Percussion, by Karoryfer Samples", url="https://github.com/sfzinstruments/body_percussion", licence="CC0 1.0"),
    "ganjo": dict(title="Ganjo", url="https://github.com/sfzinstruments/ganjo", licence="CC0 1.0"),
    "orks": dict(title="Karoryfer 272 Merry Orks", url="https://github.com/sfzinstruments/karoryfer.272-merry-orks", licence="CC0 1.0"),
    "fluid": dict(title="Fluid (R3) General MIDI SoundFont, by Frank Wen", url="https://github.com/pianobooster/fluid-soundfont", licence="MIT"),
    "freesound": dict(title="Freesound", url="https://freesound.org", licence="CC0 1.0, every page checked"),
}
VCSL = ["Aerophones/Edge-blown Aerophones/Baroque Soprano Recorder/Staccato", "Aerophones/Edge-blown Aerophones/Baroque Soprano Recorder/Sustain", "Aerophones/Edge-blown Aerophones/Baroque Alto Recorder/Staccato",
        "Aerophones/Edge-blown Aerophones/Baroque Alto Recorder/SusVib", "Aerophones/Edge-blown Aerophones/Ocarina, Small/Staccato", "Aerophones/Edge-blown Aerophones/Ball Whistle",
        "Aerophones/Free Aerophones/Harmonica-Hohner-Special20-C/Sustains/Vib", "Idiophones/Struck Idiophones/Balafon/Hard Mallet", "Idiophones/Struck Idiophones/Claps", "Idiophones/Struck Idiophones/Cowbells",
        "Idiophones/Struck Idiophones/Flexatone", "Idiophones/Struck Idiophones/Guiro", "Idiophones/Struck Idiophones/Slapstick", "Idiophones/Struck Idiophones/Slit Drum", "Idiophones/Struck Idiophones/Vibraslap/Legacy",
        "Idiophones/Struck Idiophones/Shaker, Large", "Idiophones/Struck Idiophones/Cabasa", "Idiophones/Struck Idiophones/Agogo Bells", "Idiophones/Struck Idiophones/Ratchet", "Membranophones/Struck Membranophones/Bongos",
        "Membranophones/Struck Membranophones/Conga", "Membranophones/Struck Membranophones/Darbuka", "Membranophones/Struck Membranophones/Frame Drum", "Membranophones/Struck Membranophones/Tom 1/Mallet",
        "Membranophones/Struck Membranophones/Tom 1/Stick", "Membranophones/Struck Membranophones/Tom 2/Mallet", "Membranophones/Struck Membranophones/Tom 2/Stick"]
WANT = {
    "Brass/french horn": r"_(025|05|1|15)_\w+_normal\.|_glissando\.",
    "Brass/trombone": r"_(025|05|1|15)_[\w-]+_normal\.|_glissando\.",
    "Brass/trumpet": r"_(025|05|1|15)_[\w-]+_normal\.|_glissando\.",
    "Brass/tuba": r"_(025|05|1|15)_[\w-]+_normal\.|_glissando\.",
    "Woodwind/bass clarinet": r"_(025|1|15)_[\w-]+_normal\.",
    "Woodwind/contrabassoon": r"_(025|1|15)_[\w-]+_normal\.",
    "Woodwind/cor anglais": r"cor-anglais_\w+_(025|1|15)_[\w-]+_normal\.",
    "Strings/banjo": r"_normal\.", "Strings/mandolin": r"_(normal|tremolo)\.", "Strings/guitar": r"_normal\.",
    "Strings/violin": r"_(025|05|1|15)_[\w-]+_arco-normal\.|snap-pizz|_molto-vibrato\.",
    "Strings/viola": r"snap-pizz", "Percussion/": r"\.mp3$",
}
SOUNDS = dict(slideup=497092, slidedown=497093, slidewhistle=672965, kazoo=174751, kazooshort=506308, hey=527740, heymen=57204, clownhorn=588570, honk=468441, boing=161122, cheer=618203, gull=861350)


def ask(url, first=None, last=None):
    head = {"User-Agent": BROWSER if "philharmonia" in url or "freesound" in url else "curl/8.4.0"}
    if "philharmonia" in url:
        head["Referer"] = SOURCES["philharmonia"]["url"]
    if first is not None:
        head["Range"] = f"bytes={first}-{last}"
    for turn in range(5):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers=head), timeout=120)
            return r.read(), r.headers
        except OSError:
            if turn == 4:
                raise
            time.sleep(2 + 4 * turn)


class Remote(io.RawIOBase):
    def __init__(self, url):
        self.url, self.pos = url, 0
        self.size = int(ask(url, 0, 0)[1]["Content-Range"].split("/")[1])

    def seekable(self):
        return True

    def readable(self):
        return True

    def tell(self):
        return self.pos

    def seek(self, off, how=0):
        self.pos = off if how == 0 else self.pos + off if how == 1 else self.size + off
        return self.pos

    def readinto(self, b):
        n = min(len(b), self.size - self.pos)
        if n <= 0:
            return 0
        d = ask(self.url, self.pos, self.pos + n - 1)[0]
        b[:len(d)] = d
        self.pos += len(d)
        return len(d)


def unzip(url, folder, rx, chunk=1 << 20, rename=lambda n: n):
    z = zipfile.ZipFile(io.BufferedReader(Remote(url), chunk))
    names = [i for i in z.infolist() if not i.is_dir() and re.search(rx, i.filename)]
    got = 0
    for i in sorted(names, key=lambda i: i.header_offset):
        p = ROOT / folder / rename(i.filename)
        if p.exists() and p.stat().st_size == i.file_size:
            continue
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(z.read(i))
        got += i.file_size
    print(folder, len(names), "files,", round(got / 1e6, 1), "MB new", flush=True)


def tree(repo):
    return [e for e in json.loads(ask(f"https://api.github.com/repos/{repo}/git/trees/HEAD?recursive=1")[0])["tree"] if e["type"] == "blob"]


def github(repo, folder, rx):
    want = [e for e in tree(repo) if re.search(rx, e["path"])]

    def grab(e):
        p = ROOT / folder / e["path"]
        if p.exists() and p.stat().st_size == e["size"]:
            return 0
        p.parent.mkdir(parents=True, exist_ok=True)
        data = ask(f"https://raw.githubusercontent.com/{repo}/HEAD/{urllib.parse.quote(e['path'])}")[0]
        if len(data) != e["size"]:
            raise ValueError(e["path"])
        p.write_bytes(data)
        return len(data)

    with ThreadPoolExecutor(8) as pool:
        got = sum(pool.map(grab, want))
    print(folder, len(want), "files,", round(got / 1e6, 1), "MB new", flush=True)


def soundfont(presets):
    src = Remote(FLUID)
    head = ask(FLUID, 0, 4095)[0]
    at = head.index(b"sdta") + 4
    if head[at:at + 4] != b"smpl":
        raise ValueError("smpl")
    size = struct.unpack("<I", head[at + 4:at + 8])[0]
    base = at + 8
    tail = ask(FLUID, base + size, src.size - 1)[0]
    chunks = {}
    for tag in (b"phdr", b"pbag", b"pgen", b"inst", b"ibag", b"igen", b"shdr"):
        k = tail.index(tag)
        n = struct.unpack("<I", tail[k + 4:k + 8])[0]
        chunks[tag] = tail[k + 8:k + 8 + n]
    phdr = [struct.unpack("<20sHHHIII", chunks[b"phdr"][i:i + 38]) for i in range(0, len(chunks[b"phdr"]), 38)]
    inst = [struct.unpack("<20sH", chunks[b"inst"][i:i + 22]) for i in range(0, len(chunks[b"inst"]), 22)]
    shdr = [struct.unpack("<20sIIIIIBbHH", chunks[b"shdr"][i:i + 46]) for i in range(0, len(chunks[b"shdr"]), 46)]
    bag = lambda t: [struct.unpack("<HH", chunks[t][i:i + 4])[0] for i in range(0, len(chunks[t]), 4)]
    gen = lambda t: [struct.unpack("<Hh", chunks[t][i:i + 4]) for i in range(0, len(chunks[t]), 4)]
    pbag, ibag, pgen, igen = bag(b"pbag"), bag(b"ibag"), gen(b"pgen"), gen(b"igen")
    for k, row in enumerate(phdr[:-1]):
        name = row[0].split(b"\0")[0].decode("latin1").strip()
        if row[2] or row[1] not in presets:
            continue
        ids = {v & 0xffff for z in range(row[3], phdr[k + 1][3]) for g, v in pgen[pbag[z]:pbag[z + 1]] if g == 41}
        rows = []
        for n in ids:
            for z in range(inst[n][1], inst[n + 1][1]):
                g = dict(igen[ibag[z]:ibag[z + 1]])
                if 53 not in g:
                    continue
                s = shdr[g[53] & 0xffff]
                key = g.get(43, 0x7f00) & 0xffff
                rows.append(dict(sample=s[0].split(b"\0")[0].decode("latin1"), start=s[1], end=s[2], loop=[s[3] - s[1], s[4] - s[1]], rate=s[5], root=g.get(58, s[6]) if g.get(58, -1) >= 0 else s[6],
                                 cents=s[7] + g.get(52, 0), coarse=g.get(51, 0), keys=[key & 255, key >> 8], pan=g.get(17, 0), link=s[8]))
        folder = ROOT / "fluid" / presets[row[1]]
        folder.mkdir(parents=True, exist_ok=True)
        for r in rows:
            safe = re.sub(r"[^A-Za-z0-9#-]+", "_", r["sample"])
            r["file"] = safe + ".wav"
            p = folder / r["file"]
            if not p.exists():
                data = ask(FLUID, base + r["start"] * 2, base + r["end"] * 2 - 1)[0]
                with wave.open(str(p), "wb") as w:
                    w.setnchannels(1)
                    w.setsampwidth(2)
                    w.setframerate(r["rate"])
                    w.writeframes(data)
        (folder / "zones.json").write_text(json.dumps(rows, indent=1))
        print("fluid", name, len(rows), "zones", sorted({(r["root"], tuple(r["keys"])) for r in rows}), flush=True)


def freesound():
    folder = ROOT / "freesound"
    folder.mkdir(parents=True, exist_ok=True)
    book = folder / "manifest.json"
    man = json.loads(book.read_text(encoding="utf8")) if book.exists() else {}
    for name, sid in SOUNDS.items():
        if name in man:
            continue
        page = ask(f"https://freesound.org/s/{sid}/")[0].decode("utf8", "replace")
        if "creativecommons.org/publicdomain/zero/1.0" not in page:
            print("NOT CC0", name, sid)
            continue
        link = re.search(r'data-mp3="([^"]+)"', page)[1].replace("-lq.mp3", "-hq.mp3")
        (folder / f"{name}.mp3").write_bytes(ask(link)[0])
        who = re.search(r'<meta property="og:audio:artist" content="([^"]*)"', page)
        title = re.search(r'<meta property="og:title" content="([^"]*)"', page)
        man[name] = dict(id=sid, title=title[1] if title else "", author=who[1] if who else "", url=f"https://freesound.org/s/{sid}/", licence="CC0 1.0")
        book.write_text(json.dumps(man, indent=1), encoding="utf8")
        time.sleep(1)
    print("freesound", len(man), flush=True)


def main(only):
    ROOT.mkdir(parents=True, exist_ok=True)
    (ROOT / "SOURCES.json").write_text(json.dumps(SOURCES, indent=1))
    jobs = {f"choir-{p}": lambda p=p: unzip(f"{CHOIR}{p}.zip", "epic-choir", r"(_ah|_oh|_oo)[^/]*\.sfz$|samples/.*(ah|oh|oo).*\.wav$|ATTRIB|SOURCE", 4 << 20) for p in "SATB"}
    jobs["detmold"] = lambda: unzip(HALL, "detmold", r"SetC.*/(Omni|Fig8)/S\dR(57|62|126|163|211)\.wav$", 1 << 18, lambda n: "/".join(n.split("/")[-2:]))
    for part in ("Brass", "Woodwind", "Strings", "Percussion"):
        rx = "|".join(f"(?:^{re.escape(k)}.*(?:{v}))" for k, v in WANT.items() if k.startswith(part))
        jobs["phil-" + part] = lambda part=part, rx=rx: unzip(f"{PHIL}{part}.zip", "philharmonia", rx, 1 << 18)
    jobs["vcsl"] = lambda: github("sgossner/VCSL", "vcsl", "^(?:" + "|".join(re.escape(f) for f in VCSL) + r")/[^/]+\.wav$")
    jobs["body"] = lambda: github("sfzinstruments/body_percussion", "body", r"/(handclap|stomp_[lr]|halfstomp_[lr]|snap_[lr]|chestthump_l)_[^/]*\.wav$")
    jobs["ganjo"] = lambda: github("sfzinstruments/ganjo", "ganjo", r"\.wav$")
    jobs["orks"] = lambda: github("sfzinstruments/karoryfer.272-merry-orks", "orks", r"misc/(hey|oi|oh|go|ugh|ey|argh)_[^/]*\.wav$")
    jobs["fluid"] = lambda: soundfont({21: "accordion", 23: "bandoneon", 78: "whistle", 74: "recorder", 110: "fiddle"})
    jobs["freesound"] = freesound
    picked = {k: v for k, v in jobs.items() if not only or any(k.startswith(o) for o in only)}
    with ThreadPoolExecutor(8) as pool:
        for name, f in [(k, pool.submit(v)) for k, v in picked.items()]:
            try:
                f.result()
            except Exception as e:
                print("FAILED", name, type(e).__name__, e, flush=True)
    files = [p for p in ROOT.rglob("*") if p.is_file()]
    print(len(files), "files", round(sum(p.stat().st_size for p in files) / 1e6), "MB in", ROOT)


if __name__ == "__main__":
    main(sys.argv[1:])
