import base64
import json
import subprocess
import sys
import tempfile
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import numpy as np

import build as effects
import songs_c_build as build
import songs_c_score as score
from songs_c_verify import SR, decode

CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
PAGE = """<!doctype html><script>
const F=%s;const bytes=(s)=>Uint8Array.from(atob(s),(c)=>c.charCodeAt(0)).buffer;
(async()=>{const out=[];for(const [name,data,mark] of F)for(const rate of [44100,48000,32000]){
const b=await new OfflineAudioContext(2,1,rate).decodeAudioData(bytes(data));const x=b.getChannelData(0);
const a=Math.round(mark*rate);out.push({name,rate,length:b.length,seconds:b.duration,cut:Array.from(x.subarray(a,a+Math.round(rate*.25)))});}
await fetch('/done',{method:'POST',body:JSON.stringify(out)});})();</script>"""


def main():
    rows, marks = [], {}
    for name in build.MODULES:
        s = score.SONGS[name]()
        clock = score.clock(s["tempo"])
        for part in ("band", "lead"):
            path = build.SOUNDS / f"song_{name}_{part}.mp3"
            print(path.name, effects.lame_tag(str(path)))
            marks[path.stem] = (score.LEAD_IN + clock(s["beats"] * .75), path, score.seconds(s))
            rows.append([path.stem, base64.b64encode(path.read_bytes()).decode(), marks[path.stem][0]])
    page = (PAGE % json.dumps(rows)).encode()
    box, ready = [], threading.Event()

    class Desk(BaseHTTPRequestHandler):
        def do_GET(self):
            self.send_response(200)
            self.send_header("Content-Type", "text/html")
            self.end_headers()
            self.wfile.write(page)

        def do_POST(self):
            box.append(self.rfile.read(int(self.headers["Content-Length"])).decode())
            self.send_response(204)
            self.end_headers()
            ready.set()

        def log_message(self, *a):
            pass

    desk = ThreadingHTTPServer(("127.0.0.1", 0), Desk)
    threading.Thread(target=desk.serve_forever, daemon=True).start()
    with tempfile.TemporaryDirectory(dir=sys.argv[1], ignore_cleanup_errors=True) as folder:
        browser = subprocess.Popen([CHROME, "--headless=new", "--mute-audio", "--disable-gpu", "--no-first-run", f"--user-data-dir={folder}/profile", f"http://127.0.0.1:{desk.server_port}/"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        ready.wait(90)
        browser.terminate()
        browser.wait(10)
    desk.shutdown()
    text = box[0]
    for r in json.loads(text):
        mark, path, seconds = marks[r["name"]]
        x = decode(path)[:, 0]
        y = np.array(r["cut"])
        t = np.arange(len(y)) / r["rate"]
        best = None
        for k in np.arange(-1500, 1501):
            a = x[np.clip(np.round((mark + t) * SR + k).astype(int), 0, len(x) - 1)]
            c = float(np.dot(a, y) / (np.linalg.norm(a) * np.linalg.norm(y) + 1e-12))
            if best is None or c > best[0]:
                best = (c, int(k))
        print(f"{r['name']} at {r['rate']}: {r['seconds']:.4f} s, songs.js says {seconds:.4f}, shift against the exact decode {best[1]} samples ({best[1] / SR * 1000:+.2f} ms), match {best[0]:.4f}")


main()
