import argparse, json, os, shutil, struct, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import soundfile as sf
import songs_a_kit as kit
from songs_a_songs import SONGS
from build import measure, lame_tag

HERE = os.path.dirname(os.path.abspath(__file__))
GAINS = os.path.join(HERE, "songs_a_gains.json")
OUT = r"D:\projects\wordbombio-gamemodes\wob-park\client\sounds"
SR = 44100


RATE = dict(music_meadow="72k", music_pier="70k", music_peaks="71k")


def encode(s, wav, out):
    a = round((kit.LEAD - kit.EDGE) * 48000)
    b = round((kit.LEAD + s.length + kit.EDGE) * 48000)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-af", f"atrim=start_sample={a}:end_sample={b},asetpts=PTS-STARTPTS,aresample={SR}:resampler=soxr:precision=28",
                    "-ac", "2", "-ar", str(SR), "-c:a", "libmp3lame", "-b:a", RATE[s.name], "-abr", "1", "-map_metadata", "-1", "-id3v2_version", "0", "-write_id3v1", "0", "-write_xing", "1", out], check=True)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", default="")
    ap.add_argument("--out", default=os.path.join(kit.WORK, "out"))
    ap.add_argument("--publish", action="store_true")
    ap.add_argument("--passes", type=int, default=2)
    ap.add_argument("--stems", action="store_true")
    ap.add_argument("--tracks", default="")
    a = ap.parse_args()
    names = [x for x in SONGS if not a.only or any(k in x for k in a.only.split(","))]
    out = OUT if a.publish else a.out
    os.makedirs(out, exist_ok=True)
    gains = json.load(open(GAINS)) if os.path.exists(GAINS) else {}

    def one(nm):
        s = SONGS[nm]()
        g = gains.setdefault(nm, dict(gain=0.0, ceiling=-1.5))
        t0 = time.time()
        jobs = {}
        if a.stems:
            with ThreadPoolExecutor(12) as ex:
                for tr in s.order:
                    if s.tracks[tr]["items"] and (not a.tracks or tr in a.tracks.split(",")):
                        key = f"{nm}__{tr.replace(' ', '_')}"
                        jobs[tr] = ex.submit(kit.render, s.text(0, -1.5, solo=[tr], out=key), key)
            for j in jobs.values():
                j.result()
        log = []
        if a.stems and a.passes == 0:
            json.dump(s.ink, open(os.path.join(kit.WORK, nm + ".ink.json"), "w"))
            return f"{nm} stems {len(jobs)}, {time.time() - t0:.0f} s"
        for k in range(a.passes):
            wav = kit.render(s.text(g["gain"], g["ceiling"]), nm, keep=os.path.join(kit.RPP, nm + ".rpp"))
            mp3 = encode(s, wav, os.path.join(out, nm + ".mp3"))
            m = measure(mp3)
            log.append(f"I {m['I']} TP {m['TP']} at {g['gain']:+.1f}")
            if abs(m["I"] + 20) <= .3 and m["TP"] <= -1:
                break
            if k + 1 < a.passes:
                g["gain"] = round(g["gain"] - 20 - m["I"], 2)
                if m["TP"] > -1:
                    g["ceiling"] = round(g["ceiling"] - (m["TP"] + 1) - .2, 2)
        json.dump([dict(x) for x in s.ink], open(os.path.join(kit.WORK, nm + ".ink.json"), "w"))
        return f"{nm} {s.length:.4f} s, items {sum(len(t['items']) for t in s.tracks.values())}, {os.path.getsize(mp3)} B, {'; '.join(log)}, {time.time() - t0:.0f} s"

    with ThreadPoolExecutor(3) as ex:
        for line in ex.map(one, names):
            print(line, flush=True)
    json.dump(gains, open(GAINS, "w"), indent=1)


if __name__ == "__main__":
    main()
