from pathlib import Path

from songs_c_score import FORMS, LEAD_IN, Lead, clock, num, seconds, wrap

GAME = Path(r"D:\projects\wordbombio-gamemodes\wob-park\client\levels\songs")
KINDS = {"", "glide", "tile", "drum", "burst", "pipe", "step", "ride", "flip"}


def sheet(id, title, tempo, bars, tail, lead, hits, parts, shoves=(), **more):
    lead.done()
    beats = bars * 4
    for n in lead.notes:
        if n["kind"] not in KINDS:
            raise ValueError(("unknown kind", n))
        if n["beat"] + n["len"] > beats + 8:
            raise ValueError(("past the end", n))
    return dict(id=id, title=title, tempo=list(tempo), bars=bars, beats=beats, tail=tail, lead=lead, hits=sorted(set(hits)), parts=list(parts), shoves=list(shoves), **more)


def entry(s):
    rows = [f"[{num(round(n['beat'], 4))}, {num(round(n['len'], 4))}, {n['midi']}" + (f', "{n["kind"]}"' if n["kind"] else "") + "]" for n in s["lead"].notes]
    out = ["export default {", "  tempo: [" + ", ".join(f"[{num(b)}, {num(v)}]" for b, v in s["tempo"]) + "],", f"  beats: {s['beats']},", f"  lead_in: {LEAD_IN},", f"  seconds: {seconds(s):.4f},",
           "  parts: [" + ", ".join(f'[{num(b)}, "{n}"]' for b, n in s["parts"]) + "],", "  shoves: [" + ", ".join(f"[{num(a)}, {num(b)}]" for a, b in s["shoves"]) + "],", "  lead: [", wrap(rows, 4), "  ],",
           "  hits: [", wrap([f'[{num(round(b, 4))}, "{k}"]' for b, k in s["hits"]], 4), "  ],", "};"]
    return "\n".join(out) + "\n"


def write(s, folder=GAME):
    folder = Path(folder)
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / f"{s['id']}.js"
    path.write_text(entry(s), encoding="utf-8", newline="\n")
    return path
