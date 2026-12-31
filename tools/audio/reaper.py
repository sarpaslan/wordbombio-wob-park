import os, shutil, subprocess, time

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.join(HERE, "work")
USER_RES = os.path.join(os.environ["APPDATA"], "REAPER")
RUNNER = os.path.join(HERE, "reaper-render.ps1")
MODE_FILE = r"D:\projects\wordbomb\scripts\audio\dummy_mode.txt"
CACHES = ["reaper-vstplugins64.ini", "reaper-clap-win64.ini", "reaper-fxtags.ini", "reaper-reginfo2.ini"]
JSFX = ["sstillwell/hpflpf", "utility/volume", "loser/masterLimiter", "loser/4BandEQ", "sstillwell/1175"]

SILENT_OUTS = [
    "waveout_deviceout=999", "waveout_driver_out=wb-audio-no-device",
    "ks_devout=999", "ks_driver_out=wb-audio-no-device",
    "wasapi_devout=999", "wasapi_devout2=999", "wasapi_driver_out=wb-audio-no-device",
    "dsound_deviceout_0=1", "dsound_deviceout_1=1", "dsound_deviceout_2=1", "dsound_deviceout_3=1",
    "asio_driver=999", "asio_driver_name=wb-audio-no-device",
    "waveout_devicein=999", "ks_devin=999", "wasapi_devin=999", "wasapi_devin2=999",
    "dummy_srate=48000", "dummy_blocksize=1024",
]


def dummy_mode():
    v = open(MODE_FILE).read().strip()
    if not v.isdigit():
        raise SystemExit("dummy_mode.txt does not hold a mode number")
    return int(v)


def setup(slot=0):
    res = os.path.join(WORK, f"reaper-res-{slot}")
    ini = os.path.join(res, "reaper.ini")
    mode = dummy_mode()
    for d in sorted({j.split("/")[0] for j in JSFX}):
        os.makedirs(os.path.join(res, "Effects", d), exist_ok=True)
    for j in JSFX:
        shutil.copyfile(os.path.join(USER_RES, "Effects", *j.split("/")), os.path.join(res, "Effects", *j.split("/")))
    for f in CACHES:
        src = os.path.join(USER_RES, f)
        if os.path.exists(src):
            shutil.copyfile(src, os.path.join(res, f))
    nag = [l for l in open(os.path.join(USER_RES, "REAPER.ini"), encoding="utf-8", errors="replace").read().splitlines() if l.startswith("nag=")]
    audio = [f"mode={mode}"] + SILENT_OUTS + ["audioclosestop=1", "audiocloseinactive=1"]
    lines = ["[reaper]"] + nag + audio + [
        "renderclosewhendone=20", "loadlastproj=0", "projecttabs=0", "mixwnd_vis=0", "errnowarn=12",
        "splashsplash=0", "autosaveint=0", "", "[audioconfig]"] + audio + ["", "[verchk]", f"lastt={int(time.time())}", ""]
    with open(ini, "w", newline="\r\n") as f:
        f.write("\n".join(lines))
    return ini


def render(rpp, slot=0, timeout=240):
    ini = setup(slot)
    r = subprocess.run(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", RUNNER,
                        "-Project", rpp, "-CfgFile", ini, "-TimeoutSec", str(timeout)], capture_output=True, text=True)
    return r.returncode, (r.stdout + r.stderr).strip()
