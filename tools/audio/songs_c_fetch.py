import json
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

COMMIT = "c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e"
REPO = "sgossner/VCSL"
ROOT = Path(__file__).resolve().parent / "work" / "c" / "vcsl"
FOLDERS = ["Idiophones/Struck Idiophones/Tubular Bells 1", "Idiophones/Struck Idiophones/Sleigh Bells", "Idiophones/Struck Idiophones/Anvil", "Aerophones/Edge-blown Aerophones/Train Whistle, Toy"]


def grab(entry):
    target = ROOT / entry["path"]
    if target.exists() and target.stat().st_size == entry["size"]:
        return 0
    target.parent.mkdir(parents=True, exist_ok=True)
    data = urllib.request.urlopen(f"https://raw.githubusercontent.com/{REPO}/master/{urllib.parse.quote(entry['path'])}", timeout=120).read()
    if len(data) != entry["size"]:
        raise ValueError(entry["path"])
    target.write_bytes(data)
    return len(data)


if __name__ == "__main__":
    tree = json.load(urllib.request.urlopen(f"https://api.github.com/repos/{REPO}/git/trees/{COMMIT}?recursive=1", timeout=60))["tree"]
    want = [e for e in tree if e["type"] == "blob" and any(e["path"].startswith(f + "/") for f in FOLDERS)]
    with ThreadPoolExecutor(8) as pool:
        got = sum(pool.map(grab, want))
    print(len(want), "files,", round(got / 1e6, 1), "MB")
