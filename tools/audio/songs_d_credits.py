import collections
import json
import re
import sys
from pathlib import Path

import songs_d_build as build
import songs_d_samples as samples

GAME = Path(r"D:\projects\wordbombio-gamemodes\wob-park\client\sounds\CREDITS.md")
CC0 = "CC0 1.0 (public domain dedication)"
BY4 = "CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/), edited and mixed"
FREE = json.loads((samples.SOUND / "manifest.json").read_text())
BOOK = [
    (r"/epic-choir/", "Choir made from VocalSet (Wilkins, Seetharaman, Wahl, Pardo 2018, https://doi.org/10.5281/zenodo.1442513), epic-choir by thepok", "https://github.com/thepok/epic-choir", BY4),
    (r"/philharmonia/|/d/bank/(hornphil|tbn|tpt|tuba|bcl|cbsn|corang|fiddle|snap|banjo|mando|steelguitar|hornrip|surdo|djembe|djun|castanets|castroll|tamtam|whip|washboard|motorhorn|squeaker|spring|windchimes|trainwhistle|handcymbal|tamroll|tamshake|clashbig|sizzle|chinaroll)", "Philharmonia Orchestra sound samples", "https://philharmonia.co.uk/resources/sound-samples/", "free to use in any work, also commercial, not to be sold as samples"),
    (r"/wob-park-r3/body/", "Body Percussion, by Karoryfer Samples", "https://github.com/sfzinstruments/body_percussion", CC0),
    (r"/wob-park-r3/ganjo/", "Ganjo", "https://github.com/sfzinstruments/ganjo", CC0),
    (r"/wob-park-r3/orks/", "Karoryfer 272 Merry Orks", "https://github.com/sfzinstruments/karoryfer.272-merry-orks", CC0),
    (r"/d/bank/accordion|/fluid/", "Fluid (R3) General MIDI SoundFont, by Frank Wen", "https://github.com/pianobooster/fluid-soundfont", "MIT"),
    (r"/wob-park-r3/vcsl/|/work/c/vcsl/|/VCSL/", "VCSL, by Versilian Studios", "https://github.com/sgossner/VCSL", CC0),
    (r"/work/b/vsco/|/VSCO-2-CE/|Percussion/VSCO2-CE", "VSCO 2 Community Edition, by Versilian Studios", "https://github.com/sgossner/VSCO-2-CE", CC0),
    (r"/SalamanderGrandPiano/", "Salamander Grand Piano V3, by Alexander Holm", "https://sfzinstruments.github.io/pianos/salamander", "CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/), edited and mixed"),
    (r"/libs/Iowa/", "University of Iowa Electronic Music Studios instrument samples", "https://theremin.music.uiowa.edu/MIS.html", "free to use in any project, without restrictions"),
    (r"/stamperadam/", "celesta samples by stamperadam (Freesound pack 6166)", "https://freesound.org/people/stamperadam/packs/6166/", CC0),
    (r"/FreePats-ElectricGuitarDirect/", "FreePats EGuitar FSBS direct", "https://freepats.zenvoid.org/ElectricGuitar/clean-electric-guitar.html", CC0),
    (r"/FreePats-SpanishClassicalGuitar/", "FreePats Spanish Classical Guitar", "https://freepats.zenvoid.org/Guitar/acoustic-guitar.html", CC0),
    (r"/KaroryferMeatbass/", "Karoryfer Meatbass", "https://github.com/sfzinstruments/karoryfer.meatbass", CC0),
    (r"/KaroryferSneakybass/", "Karoryfer Sneakybass", "https://github.com/sfzinstruments/karoryfer.sneakybass", CC0),
    (r"/KaroryferBigRustyDrums/", "Karoryfer Big Rusty Drums", "https://github.com/sfzinstruments/karoryfer.big-rusty-drums", CC0),
    (r"/KaroryferSwirlyDrums/", "Karoryfer Swirly Drums", "https://github.com/sfzinstruments/karoryfer.swirly-drums", CC0),
    (r"fs623817", "Freesound #623817 single steam train chuff, by birdOfTheNorth", "https://freesound.org/people/birdOfTheNorth/sounds/623817/", CC0),
    (r"bsb0227", "BigSoundBank #0227 Hiss of steam train #1, by Joseph Sardin", "https://bigsoundbank.com/hiss-of-steam-train-1-s0227.html", CC0),
    (r"fs636878", "Freesound #636878 Deep Metal Hit 1b, by MathewHenry", "https://freesound.org/people/MathewHenry/sounds/636878/", CC0),
]
HALL = ("Room impulse responses of the Detmold Konzerthaus, by Amengual Gari, Sahin, Eddy and Kob", "https://zenodo.org/records/4116247", BY4)


def origin(path):
    path = path.replace("\\", "/")
    m = re.search(r"/(?:freesound|d/bank/\w+)/(\w+)\.(?:mp3|flac)$", path)
    if m and m.group(1) in FREE:
        f = FREE[m.group(1)]
        return f"Freesound #{f['id']} {f['title']}", f["url"], CC0
    for rx, title, url, terms in BOOK:
        if re.search(rx, path):
            return title, url, terms
    raise ValueError(f"no source written down for {path}")


def used(s):
    got = collections.defaultdict(set)
    for player, items in s.items.items():
        for i in items:
            got[origin(i["path"])].add(player)
    got[HALL].add("the hall")
    return got


def everything():
    from songs_d_band import CAT
    names = collections.Counter(origin(r[k])[0] for rows in CAT.values() for r in rows for k in ("file", "room") if r.get(k))
    print("every sample has a source:", dict(names))


if __name__ == "__main__":
    if len(sys.argv) == 1:
        everything()
    now = GAME.read_text(encoding="utf-8")
    for module in sys.argv[1:]:
        s = build.compose(module)
        print(f"== song_{s.name}, lines for {GAME.name}")
        for (title, url, terms), who in sorted(used(s).items()):
            known = url in now
            print(f"{'add the song to' if known else 'new line'}: - {title} - {url} - {terms} - used in song_{s.name}")
