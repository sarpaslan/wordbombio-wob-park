import collections
import json
import re
from pathlib import Path

import build
import songs_c_build as songs
from songs_c_sounds import OUT, SOURCES

FILE = Path(OUT) / "CREDITS.md"
VCSL = "https://github.com/sgossner/VCSL"
MUSIC = [
    (r"/work/c/vcsl/|/VCSL/", "VCSL, by Versilian Studios", VCSL),
    (r"/work/b/vsco/|/VSCO-2-CE/|Percussion/VSCO2-CE", "VSCO 2 Community Edition, by Versilian Studios", "https://github.com/sgossner/VSCO-2-CE"),
    (r"/SalamanderGrandPiano/", "Salamander Grand Piano V3, by Alexander Holm", "https://sfzinstruments.github.io/pianos/salamander"),
    (r"/libs/Iowa/", "University of Iowa Electronic Music Studios instrument samples", "https://theremin.music.uiowa.edu/MIS.html"),
    (r"/stamperadam/", "celesta samples by stamperadam", "https://freesound.org/people/stamperadam/packs/6166/"),
    (r"fs623817", "Freesound #623817 single steam train chuff", "https://freesound.org/people/birdOfTheNorth/sounds/623817/"),
    (r"bsb0227", "BigSoundBank #0227 Hiss of steam train #1", "https://bigsoundbank.com/hiss-of-steam-train-1-s0227.html"),
    (r"fs636878", "Freesound #636878 Deep Metal Hit 1b", "https://freesound.org/people/MathewHenry/sounds/636878/"),
]


def add(line, names):
    head, used = line.rsplit(" - used in ", 1)
    if used == "every track":
        return line
    now = [u for u in used.split(", ") if u]
    return f"{head} - used in {', '.join(now + [n for n in names if n not in now])}"


def main():
    book = json.loads(Path(SOURCES).read_text())
    lines = FILE.read_text(encoding="utf-8").split("\n")
    lines = ["The six chapter tracks and the two runner songs (song_express, song_drill) are arrangements of Word Bomb's own theme." if v.startswith("The six chapter tracks are") else v for v in lines]
    for name in songs.MODULES:
        s = songs.compose(name)
        got = collections.defaultdict(set)
        for player, items in s.items.items():
            for i in items:
                path = i["path"].replace("\\", "/")
                title, url = next((t, u) for rx, t, u in MUSIC if re.search(rx, path))
                got[(title, url)].add((player, "/".join(path.split("/")[-3:])))
        book[f"song_{name}"] = dict(description=s.notes, files={p: (Path(OUT) / f"song_{name}_{p}.mp3").stat().st_size for p in ("band", "lead")}, seconds=round(s.end, 4),
                                    sources=[dict(origin=t, url=u, players=sorted({p for p, _ in v}), files=sorted({f for _, f in v})) for (t, u), v in sorted(got.items())])
        for title, url in got:
            k = next(i for i, v in enumerate(lines) if v.startswith("- " + title))
            lines[k] = add(lines[k], [f"song_{name}"])
    uses = collections.defaultdict(set)
    for name, b in book.items():
        if name.startswith("song_"):
            continue
        for u in b["sources"]:
            uses[(u["kind"], u["origin"], u["url"], u["license"])].add(name)
    for (kind, origin, url, terms), names in sorted(uses.items()):
        title = "## Instrument samples" if kind == "instrument samples" else "## Recordings"
        a = lines.index(title)
        b = next((i for i in range(a + 1, len(lines)) if lines[i].startswith("## ")), len(lines))
        k = next((i for i in range(a, b) if lines[i].startswith(f"- {origin} - ")), None)
        if k is not None:
            lines[k] = add(lines[k], sorted(names))
            continue
        row = f"- {origin} - {url} - {terms} - used in {', '.join(sorted(names))}"
        rows = [i for i in range(a, b) if lines[i].startswith("- ")]
        lines.insert(next((i for i in rows if lines[i] > row), rows[-1] + 1), row)
    FILE.write_text("\n".join(lines), encoding="utf-8", newline="\n")
    build.save_json(SOURCES, book)


main()
