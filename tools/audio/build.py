import argparse, hashlib, html, json, os, queue, re, shutil, struct, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import credits, lib, reaper, rpp
from sounds import SOUNDS
import music, sounds_new

DEFAULT_OUT = r"D:\projects\wordbombio-gamemodes\wob-park\client\sounds"
GAINS = os.path.join(HERE, "gains.json")
MANIFEST = os.path.join(HERE, "SOURCES.json")
PREVIEW = os.path.join(HERE, "preview.html")
ORDER = ["jump_a", "jump_b", "land", "boop", "push_a", "push_b", "thud", "key", "unlock", "enter", "plate_on", "plate_off", "gate",
         "spring", "treat", "flag", "oops", "tick", "vote", "clear", "chapter", "finish"] + sounds_new.ORDER
ALL = ORDER
GROUPS = [("Moving", ["jump_a", "jump_b", "land", "boop", "spring", "oops"]), ("Crates and puzzles", ["push_a", "push_b", "thud", "plate_on", "plate_off", "gate"]),
          ("Keys, doors and pickups", ["key", "unlock", "enter", "treat", "flag"]), ("Interface", ["tick", "vote"]),
          ("Jingles", ["clear", "chapter", "finish"]), *sounds_new.GROUPS]

PROFILES = {
    "soft": dict(target=-18.0, key="M", sr=22050, enc=["-q:a", "7"], drive=5.0, release=40, label="mono 22.05 kHz, LAME VBR -q:a 7"),
    "fx": dict(target=-14.0, key="M", sr=22050, enc=["-q:a", "7"], drive=6.0, release=40, label="mono 22.05 kHz, LAME VBR -q:a 7"),
    "jingle": dict(target=-14.0, key="M", sr=32000, enc=["-q:a", "6"], drive=2.0, release=120, label="mono 32 kHz, LAME VBR -q:a 6"),
    "music": dict(target=-20.0, key="I", sr=32000, enc=["-b:a", "40k", "-abr", "1"], drive=4.0, release=200, label="mono 32 kHz, LAME ABR 40 kbps"),
}
COMMAND = ('"C:\\Program Files\\REAPER (x64)\\reaper.exe" -newinst -nosplash -noactivate -ignoreerrors '
           '-cfgfile "<tools\\audio\\work\\reaper-res-N\\reaper.ini>" -renderproject "<tools\\audio\\rpp\\NAME.rpp>"')
TP_CAP = -1.3
PROBE_GAIN = -12.0
END_FADE = 0.03
LEAD_DB = -50.0


def measure(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "aresample=48000,apad=pad_dur=0.4,ebur128=peak=true:framelog=info",
                        "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace")
    err = r.stderr
    mmax = max([float(m.group(1)) for m in re.finditer(r" M:\s*(-?[\d.]+)", err)] or [-120.0])
    summ = err[err.rfind("Summary:"):]

    def num(rx):
        m = re.search(rx, summ)
        return float(m.group(1)) if m else -120.0
    return dict(M=round(mmax, 1), I=num(r"I:\s*(-?[\d.]+)"), TP=num(r"Peak:\s*(-?[\d.]+)"))


def decode(path, sr):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(sr), "-"], capture_output=True)
    return np.frombuffer(r.stdout, dtype=np.float32)


def duration(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], capture_output=True, text=True)
    return float(r.stdout.strip())


def rms_db(x):
    return 20 * np.log10(float(np.sqrt(np.mean(np.asarray(x, dtype=np.float64) ** 2))) + 1e-12)


def edges(path, sr):
    x = decode(path, sr)
    a = np.abs(x)
    pk = float(a.max()) + 1e-12
    lead = int(np.argmax(a > pk * 10 ** (-40 / 20)))
    w = max(1, int(0.02 * sr))
    return round(lead / sr * 1000, 1), round(rms_db(x[-w:]) - 20 * np.log10(pk), 1)


def lame_tag(path):
    b = open(path, "rb").read(8192)
    i = max(b.find(b"Xing"), b.find(b"Info"))
    if i < 0:
        return None
    flags = struct.unpack(">I", b[i + 4:i + 8])[0]
    j = i + 8 + (4 if flags & 1 else 0) + (4 if flags & 2 else 0) + (100 if flags & 4 else 0) + (4 if flags & 8 else 0)
    v = b[j + 21:j + 24]
    delay = (v[0] << 4) | (v[1] >> 4)
    pad = ((v[1] & 0x0F) << 8) | v[2]
    return dict(encoder=b[j:j + 9].decode("latin-1").strip("\x00 "), delay=delay, padding=pad, decoder_skip=delay + 529)


def load_json(path):
    return json.load(open(path)) if os.path.exists(path) else {}


def save_json(path, data):
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(data, f, indent=1, ensure_ascii=True)
        f.write("\n")


def make(name):
    lib.reset_rr()
    s = SOUNDS[name]
    p = rpp.Proj(name, s["kind"], s["desc"], s["length"])
    p.release = PROFILES[s["kind"]]["release"]
    s["fn"](p)
    return p


def signature(p):
    return hashlib.sha1(p.text(p.name, 0.0, -1.5).encode()).hexdigest()[:16]


def lead_trim(wav):
    x, sr = sf.read(wav, dtype="float32", always_2d=True)
    a = np.abs(x).max(axis=1)
    idx = int(np.argmax(a > a.max() * 10 ** (LEAD_DB / 20)))
    keep = int(0.001 * sr)
    return max(0, idx - keep) if idx > int(0.002 * sr) else 0


def encode(p, wav, out):
    prof = PROFILES[p.kind]
    mp3 = os.path.join(out, p.name + ".mp3")
    af = []
    if p.loop:
        af.append(f"atrim=start_sample={round(p.loop[0] * 48000)}:end_sample={round(p.loop[1] * 48000)},asetpts=PTS-STARTPTS")
        p.trimmed_ms = 0.0
    else:
        s0 = lead_trim(wav)
        p.trimmed_ms = round(s0 / 48, 1)
        if s0:
            af.append(f"atrim=start_sample={s0},asetpts=PTS-STARTPTS")
        dur = (sf.info(wav).frames - s0) / 48000
        fade = round(min(END_FADE, dur * 0.25), 4)
        af.append(f"afade=t=out:st={dur - fade:.4f}:d={fade:.4f}:curve=qsin")
    af.append(f"aresample={prof['sr']}:resampler=soxr:precision=28")
    tmp = os.path.join(rpp.WORK, "enc", p.name + ".mp3")
    os.makedirs(os.path.dirname(tmp), exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-af", ",".join(af), "-ac", str(prof.get("ac", 1)), "-ar", str(prof["sr"]), "-c:a", "libmp3lame", *prof["enc"],
                    "-map_metadata", "-1", "-id3v2_version", "0", "-write_id3v1", "0", "-write_xing", "1", tmp], check=True)
    shutil.copyfile(tmp, mp3)
    os.remove(tmp)
    return mp3


def render_one(p, gain, ceiling, slots, nocomp=False):
    slot = slots.get()
    try:
        os.makedirs(rpp.RENDER, exist_ok=True)
        os.makedirs(rpp.RPP_DIR, exist_ok=True)
        path = os.path.join(rpp.RPP_DIR, p.name + ".rpp")
        with open(path, "w", newline="\r\n", encoding="utf-8") as f:
            f.write(p.text(p.name, gain, ceiling, nocomp=nocomp))
        wav = os.path.join(rpp.RENDER, p.name + ".wav")
        if os.path.exists(wav):
            os.remove(wav)
        for attempt in range(2):
            code, log = reaper.render(path, slot=slot, timeout=420 if p.loop else 150)
            if "refusing to start REAPER" in log:
                raise SystemExit(f"runner refused {p.name}: {log}")
            if os.path.exists(wav) and os.path.getsize(wav) > 1000:
                return wav
        raise RuntimeError(f"no render for {p.name} (exit {code}): {log}")
    finally:
        slots.put(slot)


def run(names, out, passes, jobs, slot_base=0):
    gains = load_json(GAINS)
    projs = {nm: make(nm) for nm in names}
    for nm, p in projs.items():
        g = gains.setdefault(nm, dict(gain_db=0.0, ceiling=-1.5))
        sig = signature(p)
        if g.get("sig") != sig:
            g.pop("clean_gain", None)
            g.pop("peak_capped", None)
            g["gain_db"] = 0.0
            g["ceiling"] = -1.5
            g["sig"] = sig
    slots = queue.Queue()
    for i in range(jobs):
        slots.put(slot_base + i)
    probe = [nm for nm in names if projs[nm].has_comp() and "clean_gain" not in gains[nm]]
    if probe:
        print(f"probe: rendering {len(probe)} without compressors at {PROBE_GAIN:g} dB to find the clean gain", flush=True)
        with ThreadPoolExecutor(jobs) as ex:
            futs = {nm: ex.submit(render_one, projs[nm], PROBE_GAIN, -0.1, slots, True) for nm in probe}
            wavs = {nm: f.result() for nm, f in futs.items()}
        for nm in probe:
            tp = measure(wavs[nm])["TP"]
            gains[nm]["clean_gain"] = round(PROBE_GAIN + TP_CAP - tp, 2)
            gains[nm]["gain_db"] = gains[nm]["clean_gain"]
            print(f"   {nm:13s} raw TP {tp:6.1f} at {PROBE_GAIN:g} dB, clean gain {gains[nm]['clean_gain']:+6.2f}", flush=True)
    pending = list(names)
    for k in range(1, passes + 1):
        if not pending:
            break
        t0 = time.time()
        print(f"pass {k}: rendering {len(pending)}", flush=True)
        with ThreadPoolExecutor(jobs) as ex:
            futs = {nm: ex.submit(render_one, projs[nm], gains[nm]["gain_db"], gains[nm]["ceiling"], slots) for nm in pending}
            wavs = {nm: f.result() for nm, f in futs.items()}
        nxt = []
        for nm in pending:
            p = projs[nm]
            prof = PROFILES[p.kind]
            mp3 = encode(p, wavs[nm], out)
            m = measure(mp3)
            g = gains[nm]
            g["trimmed_ms"] = p.trimmed_ms
            delta = prof["target"] - m[prof["key"]]
            if not p.has_comp() and m["TP"] < TP_CAP - 0.3:
                g["clean_gain"] = round(g["gain_db"] + TP_CAP - m["TP"], 2)
            elif "clean_gain" not in g:
                delta = min(delta, -8.0)
            top = g.get("clean_gain", 99.0) + prof["drive"]
            new = round(max(-40.0, min(50.0, g["gain_db"] + delta, top)), 2)
            g["peak_capped"] = new >= top - 0.01 and delta > 0.3
            retry = abs(new - g["gain_db"]) > 0.3
            g["gain_db"] = new
            if m["TP"] > -1.0:
                g["ceiling"] = round(g["ceiling"] - (m["TP"] + 1.0) - 0.3, 2)
                retry = True
            if retry and k < passes:
                nxt.append(nm)
            print(f"   {nm:13s} {prof['key']}={m[prof['key']]:6.1f} (target {prof['target']}) TP {m['TP']:5.1f}  gain {g['gain_db']:+6.2f} ceiling {g['ceiling']}  {'again' if retry else 'ok'}", flush=True)
        cur = load_json(GAINS)
        cur.update({nm: gains[nm] for nm in names})
        save_json(GAINS, dict(sorted(cur.items())))
        print(f"   pass took {time.time() - t0:.0f} s", flush=True)
        pending = nxt
    return projs


def fx_text(f):
    name, params = f
    if name == "sstillwell/hpflpf":
        hp, lp = params[0], params[1]
        parts = ([f"high pass {hp:g} Hz"] if hp else []) + ([f"low pass {lp:g} Hz"] if lp < 22000 else [])
        return "JS sstillwell/hpflpf (" + ", ".join(parts) + ")"
    if name == "utility/volume":
        return f"JS utility/volume ({params[0]:+g} dB loudness trim)"
    if name == "loser/masterLimiter":
        return f"JS loser/masterLimiter (threshold {params[0]:g} dB, limit {params[5]:g} dB, release {params[4]:g} ms)"
    if name == "sstillwell/1175":
        ratio = {5: "4:1", 6: "8:1", 7: "12:1", 8: "20:1"}.get(int(params[1]), str(params[1]))
        return f"JS sstillwell/1175 (threshold {params[0]:g} dB, ratio {ratio}, attack {params[3]:g} us, release {params[4]:g} ms)"
    if name == "loser/4BandEQ":
        return "JS loser/4BandEQ (" + ", ".join(f"{v:g}" for v in params) + ")"
    return f"JS {name} (" + ", ".join(f"{v:g}" for v in params) + ")"


def credit_fields(path):
    c = credits.lookup(path)
    return dict(origin=c["origin"], url=c["url"], license=c["license"], kind="instrument samples" if "library" in c else "recording")


def summarize_uses(uses):
    if len(uses) <= 40:
        return [dict(u, **credit_fields(u["path"])) for u in uses]
    groups = {}
    for u in uses:
        c = credits.lookup(u["path"])
        k = (u["track"], c.get("library", u["path"]))
        g = groups.setdefault(k, dict(track=u["track"], source=c.get("library", u["path"]), **credit_fields(u["path"]),
                                      what=set(), files=set(), count=0, rate=[], gain_db=[]))
        g["count"] += 1
        g["files"].add(os.path.basename(u["path"]))
        g["rate"].append(u["rate"])
        g["gain_db"].append(u["gain_db"])
        if u.get("what"):
            g["what"].add(u["what"].split(" ")[0])
    out = []
    for g in groups.values():
        for key in ("rate", "gain_db"):
            v = g[key]
            g[key] = round(v[0], 4) if min(v) == max(v) else [round(min(v), 4), round(max(v), 4)]
        g["files"] = len(g["files"])
        g["what"] = sorted(g["what"])
        out.append(g)
    return out


def periodic(x, sr, s, e):
    w = int(0.1 * sr)
    h = int(0.005 * sr)
    q = int(0.25 * sr)
    a, b = x[s - w:s + w], x[e - w:e + w]
    splice = np.concatenate([x[e - h:e], x[s:s + h]])
    natural = x[e - h:e + h]
    return dict(edge_match_db=round(rms_db(b - a) - rms_db(a), 1),
                splice_max_step=round(float(np.abs(np.diff(splice)).max()), 5),
                natural_max_step=round(float(np.abs(np.diff(natural)).max()), 5),
                seam_jump=round(float(abs(x[e - 1] - x[s])), 5),
                p99_step=round(float(np.percentile(np.abs(np.diff(x)), 99)), 5),
                level_step_db=round(rms_db(x[s:s + q]) - rms_db(x[e - q:e]), 2),
                natural_level_step_db=round(rms_db(x[e:e + q]) - rms_db(x[e - q:e]), 2))


def loop_info(p, mp3):
    prof = PROFILES[p.kind]
    sr = prof["sr"]
    x = decode(mp3, sr).astype(np.float64)
    s = round(p.loop_edge * sr)
    e = s + round(p.loop_len * sr)
    tag = lame_tag(mp3)
    d = tag["decoder_skip"] if tag else 1105
    wav = os.path.join(rpp.RENDER, p.name + ".wav")
    y, wsr = sf.read(wav, dtype="float64", always_2d=True)
    y = y.mean(axis=1)
    ws, we = round(p.loop_len * wsr), round(2 * p.loop_len * wsr)
    checks = dict(render_wav_48k=periodic(y, wsr, ws, we), mp3=periodic(x, sr, s, e), mp3_if_delay_kept=periodic(x, sr, s - d, e - d))
    ok = all(c["edge_match_db"] < -12 and c["splice_max_step"] <= 1.5 * c["natural_max_step"] + 1e-4
             and abs(c["level_step_db"] - c["natural_level_step_db"]) < 1.0 for c in checks.values())
    info = dict(start=round(s / sr, 6), end=round(e / sr, 6), loop_seconds=round(p.loop_len, 6), sample_rate=sr, start_sample=s, end_sample=e,
                decoded_samples=int(len(x)), expected_samples=round((p.loop_len + 2 * p.loop_edge) * sr),
                lame=tag, start_if_delay_kept=round((s + d) / sr, 6), end_if_delay_kept=round((e + d) / sr, 6))
    return info, dict(passed=bool(ok), **checks)


def write_loops(projs, out, loops):
    data = dict(
        about="Loop points for the Wob Park music. Each file holds the kept cycle with " + f"{music.EDGE:g} s of the same music on both sides "
              "(three identical cycles were rendered and the middle one kept with its neighbours' edges), so the audio just before start equals "
              "the audio just before end. start and end are in seconds of the decoded audio when the player honours the mp3's LAME header "
              "and strips the encoder delay (ffmpeg, Chrome and Firefox do). A player that keeps the delay sees everything later by "
              "lame.decoder_skip samples: use start_if_delay_kept and end_if_delay_kept there; either pair loops seamlessly because the "
              "edges repeat the music. Set AudioBufferSourceNode.loopStart/loopEnd (or a Howler sprite [start*1000, (end-start)*1000, true]) and start playback at start.",
        loops={nm: loops[nm] for nm in ALL if nm in loops},
    )
    save_json(os.path.join(out, "LOOPS.json"), data)


CC0 = "CC0 1.0 (public domain dedication)"
FREE = "free to use in any project, without restrictions"
EVERY = "every track"
MUSIC = [
    ("Salamander Grand Piano V3, by Alexander Holm", "https://sfzinstruments.github.io/pianos/salamander", "CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/), edited and mixed", "music_stars"),
    ("VSCO 2 Community Edition, by Versilian Studios (some of it as packaged in Virtual Playing Orchestra 3)", "https://github.com/sgossner/VSCO-2-CE", CC0, EVERY),
    ("VCSL, by Versilian Studios", "https://github.com/sgossner/VCSL", CC0, EVERY),
    ("University of Iowa Electronic Music Studios instrument samples", "https://theremin.music.uiowa.edu/MIS.html", FREE, "music_pier, music_night, music_works, music_stars"),
    ("FreePats Spanish Classical Guitar", "https://freepats.zenvoid.org/Guitar/acoustic-guitar.html", CC0, "music_meadow, music_pier"),
    ("FreePats EGuitar FSBS direct", "https://freepats.zenvoid.org/ElectricGuitar/clean-electric-guitar.html", CC0, "music_pier"),
    ("Karoryfer Meatbass", "https://github.com/sfzinstruments/karoryfer.meatbass", CC0, "music_meadow, music_pier, music_peaks, music_works"),
    ("Karoryfer Sneakybass", "https://github.com/sfzinstruments/karoryfer.sneakybass", CC0, "music_night"),
    ("Karoryfer Big Rusty Drums", "https://github.com/sfzinstruments/karoryfer.big-rusty-drums", CC0, "music_meadow, music_pier, music_peaks"),
    ("Karoryfer Swirly Drums", "https://github.com/sfzinstruments/karoryfer.swirly-drums", CC0, "music_meadow"),
    ("celesta samples by stamperadam (Freesound pack 6166)", "https://freesound.org/people/stamperadam/packs/6166/", CC0, "music_night, music_stars"),
    ("Freesound #675479 S31-35 Shooting gallery or anvil.wav, by craigsmith", "https://freesound.org/people/craigsmith/sounds/675479/", CC0, "music_works"),
    ("Freesound #636878 Deep Metal Hit 1b, by MathewHenry", "https://freesound.org/people/MathewHenry/sounds/636878/", CC0, "music_works"),
    ("Freesound #623817 single steam train chuff, by birdOfTheNorth", "https://freesound.org/people/birdOfTheNorth/sounds/623817/", CC0, "music_works"),
    ("Freesound #391794 Metal slide, clunk and clink (door bolt), by Alexbuk", "https://freesound.org/people/Alexbuk/sounds/391794/", CC0, "music_works"),
    ("Freesound #235960 Chains Rattling.wav, by mffm", "https://freesound.org/people/mffm/sounds/235960/", CC0, "music_works"),
    ("BigSoundBank #0227 Hiss of steam train #1, by Joseph Sardin", "https://bigsoundbank.com/hiss-of-steam-train-1-s0227.html", CC0, "music_works"),
]


def write_credits(man, out):
    rec, libs = {}, {}
    for nm, f in man["files"].items():
        if not os.path.exists(os.path.join(out, nm + ".mp3")):
            continue
        for u in f["sources"]:
            (libs if u["kind"] == "instrument samples" else rec).setdefault(u["origin"], (u, set()))[1].add(nm)
    lines = ["# Wob Park sound credits", "",
             "Everything here was made in REAPER from the real recordings and real instrument samples below. The effects are all CC0 1.0 "
             "(public domain dedication); the music also uses a piano that needs a credit and a few samples with their own free terms.", "", "## Music", "",
             "The six chapter tracks are arrangements of Word Bomb's own theme.", ""]
    for origin, url, terms, used in MUSIC:
        lines.append(f"- {origin} - {url} - {terms} - used in {used}")
    lines += ["", "## Recordings", ""]
    for key, (c, used) in sorted(rec.items(), key=lambda kv: kv[1][0]["origin"]):
        lines.append(f"- {c['origin']} - {c['url']} - {c['license']} - used in {', '.join(sorted(used))}")
    lines += ["", "## Instrument samples", ""]
    for key, (c, used) in sorted(libs.items(), key=lambda kv: kv[1][0]["origin"]):
        lines.append(f"- {c['origin']} - {c['url']} - {c['license']} - used in {', '.join(sorted(used))}")
    with open(os.path.join(out, "CREDITS.md"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(lines) + "\n")


def write_manifest(projs, out, extras=True):
    gains = load_json(GAINS)
    man = load_json(MANIFEST)
    files = {k: v for k, v in man.get("files", {}).items() if k in ALL and all("url" in u for u in v.get("sources", []))}
    loops = {}
    for nm, p in projs.items():
        prof = PROFILES[p.kind]
        mp3 = os.path.join(out, nm + ".mp3")
        if not os.path.exists(mp3):
            continue
        m = measure(mp3)
        lead, tail = edges(mp3, prof["sr"])
        g = gains.get(nm, dict(gain_db=0.0, ceiling=-1.5))
        notes = []
        entry = dict(
            description=p.desc,
            kind=p.kind,
            file=os.path.abspath(mp3).replace("\\", "/"),
            duration_s=round(duration(mp3), 3),
            bytes=os.path.getsize(mp3),
            loudness=dict(momentary_max_lufs=m["M"], integrated_lufs=m["I"], true_peak_dbtp=m["TP"],
                          target=f"{'momentary max' if prof['key'] == 'M' else 'integrated'} {prof['target']} LUFS"),
            edges=dict(lead_in_ms=lead, last_20ms_db_below_peak=tail, leading_silence_trimmed_ms=g.get("trimmed_ms", 0.0)),
            render=dict(reaper_project=f"rpp/{nm}.rpp", project_samplerate=48000, render_channels=1,
                        range_s=[0.0, round(p.loop[1] if p.loop else min(p.length, p.end()), 4)],
                        loop_kept_s=[round(p.loop[0], 4), round(p.loop[1], 4)] if p.loop else None,
                        master_gain_db=g["gain_db"], limiter_ceiling_db=g["ceiling"], encode=prof["label"] + ", no ID3, Xing/LAME header kept"),
            processing={**{t["name"]: dict(track_gain_db=t["db"], fx=[fx_text(f) for f in t["fx"]]) for t in p.tracks},
                        "master": [fx_text(f) for f in p.chains(g["gain_db"], g["ceiling"])]},
            sources=summarize_uses(p.uses),
        )
        short = prof["target"] - m[prof["key"]]
        if short > 0.5:
            entry["loudness"]["under_target"] = round(short, 1)
            if g.get("peak_capped"):
                notes.append(f"{short:.1f} dB under the loudness target on purpose: the gain stops {prof['drive']:g} dB past the point where the true peak "
                             "reaches -1.3 dBTP, so the limiter only shaves the first transient instead of flattening the sound")
        if p.loop:
            info, check = loop_info(p, mp3)
            loops[nm] = info
            entry["loop"] = info
            entry["seam_check"] = check
            notes.append("loop: three identical cycles rendered, the middle one kept with " f"{p.loop_edge:g} s of its neighbours on each side; loop points in LOOPS.json")
        if notes:
            entry["notes"] = notes
        files[nm] = entry
    files = {k: files[k] for k in ALL if k in files}
    for f in os.listdir(out):
        if f.endswith(".mp3") and f[:-4] not in ALL:
            print("not in the set, left alone:", f)
    used = {}
    for f in files.values():
        for u in f["sources"]:
            used[u["origin"]] = dict(url=u["url"], license=u["license"], kind=u["kind"])
    man = dict(
        about="Wob Park sound set, rendered with REAPER (silent Dummy Audio config, -renderproject on a hidden desktop, master chain ending in "
              "loser/masterLimiter) from real recordings (CC0, D:/projects/sound-libraries/_downloads) and real instrument samples (VCSL, "
              "VSCO-2-CE, all CC0). No synthesis. Paths are relative to "
              "D:/projects/sound-libraries; offset and length are in seconds of the source file, rate is the REAPER playrate (pitch follows), "
              "gain_db includes the track gain. Built by tools/audio/build.py; checked only by measuring the files with ffmpeg.",
        reaper_command=COMMAND,
        profiles={k: dict(target=f"{'momentary max' if v['key'] == 'M' else 'integrated'} {v['target']} LUFS, true peak under -1 dBTP", encode=v["label"],
                          limiter_drive_db=v["drive"]) for k, v in PROFILES.items()},
        total_bytes=sum(f["bytes"] for f in files.values()),
        credits=[dict(origin=k, **v) for k, v in sorted(used.items())],
        files=files,
    )
    save_json(MANIFEST, man)
    if extras:
        if loops:
            old = load_json(os.path.join(out, "LOOPS.json")).get("loops", {})
            write_loops(projs, out, {**old, **loops})
        write_credits(man, out)
    return man


def preview(man, out):
    try:
        base = os.path.relpath(out, HERE).replace("\\", "/") + "/"
    except ValueError:
        base = "file:///" + os.path.abspath(out).replace("\\", "/") + "/"
    parts = []
    for title, names in GROUPS:
        items = []
        for nm in names:
            f = man["files"].get(nm)
            if not f:
                continue
            lv = f["loudness"]
            meas = (f"{lv['integrated_lufs']:.1f} LUFS int" if f["kind"] == "music" else f"{lv['momentary_max_lufs']:.1f} LUFS M max") + f", {lv['true_peak_dbtp']:.1f} dBTP"
            src = os.path.relpath(f["file"], HERE).replace("\\", "/") if f.get("file") else base + nm + ".mp3"
            items.append(f'<li><div class="row"><span class="name">{nm}</span><span class="meta">{f["duration_s"]:.2f} s, {f["bytes"] / 1024:.1f} KiB, {meas}</span></div>'
                         f'<p>{html.escape(f["description"])}</p>'
                         f'<audio controls preload="none"{" loop" if f.get("loop") else ""} src="{html.escape(src)}"></audio>'
                         + ('<div class="pitch"><button type="button" data-r="0.94">low</button><button type="button" data-r="1">1x</button><button type="button" data-r="1.06">high</button></div>' if f["kind"] in ("fx", "soft") else "")
                         + "</li>")
        parts.append(f"<section><h2>{html.escape(title)}</h2><ul>{''.join(items)}</ul></section>")
    doc = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Wob Park sounds</title>
<style>
:root {{ --bg: #f6f1e7; --fg: #2b261f; --muted: #6f6556; --line: #e1d7c4; --tile: #fffaf1; }}
@media (prefers-color-scheme: dark) {{ :root {{ --bg: #1b1814; --fg: #efe7da; --muted: #a99d8b; --line: #3a342b; --tile: #24201a; }} }}
body {{ margin: 0; background: var(--bg); color: var(--fg); font: 15px/1.45 system-ui, sans-serif; }}
main {{ max-width: 980px; margin: 0 auto; padding: 24px 16px 64px; }}
h1 {{ margin: 0 0 4px; font-size: 24px; }}
.lead {{ color: var(--muted); margin: 0 0 20px; }}
h2 {{ font-size: 17px; margin: 26px 0 10px; border-bottom: 1px solid var(--line); padding-bottom: 6px; }}
ul {{ list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 10px; }}
li {{ background: var(--tile); border: 1px solid var(--line); border-radius: 6px; padding: 10px 12px; }}
.row {{ display: flex; justify-content: space-between; gap: 8px; align-items: baseline; }}
.name {{ font-weight: 600; font-family: ui-monospace, monospace; }}
.meta {{ color: var(--muted); font-size: 12px; white-space: nowrap; }}
li p {{ color: var(--muted); font-size: 12.5px; margin: 4px 0 8px; }}
audio {{ width: 100%; height: 34px; }}
.pitch {{ display: flex; gap: 6px; margin-top: 6px; }}
.pitch button {{ border: 1px solid var(--line); background: var(--bg); color: var(--fg); border-radius: 4px; padding: 2px 9px; cursor: pointer; font: inherit; font-size: 12px; }}
</style>
</head>
<body>
<main>
<h1>Wob Park sounds</h1>
<p class="lead">{len(man['files'])} files, {man['total_bytes'] / 1024:.0f} KiB in total, from {html.escape(os.path.abspath(out))}. The low and high buttons replay a sound slightly lower or higher, like the game's pitch spread. The music players loop the whole file, edges included; the game loops the exact points in LOOPS.json.</p>
{''.join(parts)}
</main>
<script>
document.querySelectorAll(".pitch button").forEach((b) => b.addEventListener("click", () => {{
  const a = b.closest("li").querySelector("audio");
  a.preservesPitch = false;
  a.playbackRate = parseFloat(b.dataset.r);
  a.currentTime = 0;
  a.play();
}}));
</script>
</body>
</html>
"""
    with open(PREVIEW, "w", encoding="utf-8", newline="\n") as f:
        f.write(doc)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=DEFAULT_OUT)
    ap.add_argument("--only", default="")
    ap.add_argument("--passes", type=int, default=5)
    ap.add_argument("--jobs", type=int, default=2)
    ap.add_argument("--slot-base", type=int, default=0)
    ap.add_argument("--no-render", action="store_true")
    ap.add_argument("--reencode", action="store_true")
    ap.add_argument("--no-extras", action="store_true")
    a = ap.parse_args()
    names = [x.strip() for x in a.only.split(",") if x.strip()] or ORDER
    bad = [x for x in names if x not in SOUNDS]
    if bad:
        raise SystemExit(f"unknown sounds: {', '.join(bad)}")
    os.makedirs(a.out, exist_ok=True)
    if a.reencode:
        projs = {nm: make(nm) for nm in names}
        gains = load_json(GAINS)
        for nm, p in projs.items():
            mp3 = encode(p, os.path.join(rpp.RENDER, nm + ".wav"), a.out)
            gains.setdefault(nm, {})["trimmed_ms"] = p.trimmed_ms
            m = measure(mp3)
            print(f"   {nm:13s} re-encoded  M {m['M']:6.1f}  I {m['I']:6.1f}  TP {m['TP']:5.1f}", flush=True)
        save_json(GAINS, dict(sorted(gains.items())))
    elif a.no_render:
        projs = {nm: make(nm) for nm in names}
    else:
        projs = run(names, a.out, a.passes, a.jobs, a.slot_base)
    man = write_manifest(projs, a.out, extras=not a.no_extras)
    preview(man, a.out)
    for nm in names:
        f = man["files"].get(nm)
        if f:
            lv = f["loudness"]
            print(f"{nm:13s} {f['duration_s']:6.2f} s {f['bytes']:7d} B  M {lv['momentary_max_lufs']:6.1f}  I {lv['integrated_lufs']:6.1f}  TP {lv['true_peak_dbtp']:5.1f}  lead {f['edges']['lead_in_ms']} ms  tail {f['edges']['last_20ms_db_below_peak']} dB"
                  + (f"  seam {'ok' if f['seam_check']['passed'] else 'FAIL'}" if f.get("seam_check") else ""))
    print("total", man["total_bytes"], "bytes")


if __name__ == "__main__":
    main()
