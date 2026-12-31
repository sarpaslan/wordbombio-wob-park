const TINY = "T2dnUwACAAAAAAAAAAAAAAAAAAAAAAIotXIBE09wdXNIZWFkAQE4AYC7AAAAAABPZ2dTAAAAAAAAAAAAAAAAAAABAAAASZW+VAEuT3B1c1RhZ3MGAAAAZmZtcGVnAQAAABQAAABlbmNvZGVyPUxhdmMgbGlib3B1c09nZ1MABPgEAAAAAAAAAAAAAAIAAADbWnPVAgcGCAvmOyOrYAgIrLMOxg==";
const RATE = 48000;
const FRAME = 960;
let asked = null;

export function playsOgg(audio) {
  if (!asked) {
    const raw = Uint8Array.from(atob(TINY), (c) => c.charCodeAt(0));
    asked = new Promise((done) => {
      const turned = audio.decodeAudioData(raw.buffer, () => done(true), () => done(false));
      if (turned) turned.then(() => done(true), () => done(false));
    });
  }
  return asked;
}

function packets(raw) {
  const view = new DataView(raw.buffer, raw.byteOffset, raw.byteLength);
  const list = [];
  let open = null;
  let end = 0;
  for (let p = 0; p + 27 <= raw.length && view.getUint32(p) === 0x4f676753;) {
    const count = raw[p + 26];
    const granule = view.getUint32(p + 6, true) + view.getUint32(p + 10, true) * 2 ** 32;
    if (view.getInt32(p + 10, true) >= 0) end = granule;
    let at = p + 27 + count;
    for (let i = 0; i < count; i++) {
      const lace = raw[p + 27 + i];
      if (!open) open = [];
      open.push(raw.subarray(at, at + lace));
      at += lace;
      if (lace < 255) {
        list.push(open);
        open = null;
      }
    }
    p = at;
  }
  return { list, end };
}

export function toCaf(bytes) {
  const { list, end } = packets(new Uint8Array(bytes));
  const head = list[0][0];
  const about = new DataView(head.buffer, head.byteOffset, head.byteLength);
  const channels = head[9];
  const skip = about.getUint16(10, true);
  const body = list.slice(2);
  const sizes = body.map((parts) => parts.reduce((sum, part) => sum + part.length, 0));
  const table = [];
  for (const n of sizes) {
    if (n > 127) table.push((n >> 7) | 128);
    table.push(n & 127);
  }
  const total = sizes.reduce((sum, n) => sum + n, 0);
  const out = new Uint8Array(104 + table.length + total);
  const view = new DataView(out.buffer);
  let p = 0;
  const word = (text) => {
    for (const c of text) out[p++] = c.charCodeAt(0);
  };
  const u32 = (n) => {
    view.setUint32(p, n);
    p += 4;
  };
  const u64 = (n) => {
    u32(Math.floor(n / 2 ** 32));
    u32(n >>> 0);
  };
  word("caff");
  u32(0x10000);
  word("desc");
  u64(32);
  view.setFloat64(p, RATE);
  p += 8;
  word("opus");
  for (const n of [0, 0, FRAME, channels, 0]) u32(n);
  word("pakt");
  u64(24 + table.length);
  u64(body.length);
  u64(end - skip);
  u32(skip);
  u32(body.length * FRAME - end);
  out.set(table, p);
  p += table.length;
  word("data");
  u64(4 + total);
  u32(0);
  for (const parts of body) {
    for (const part of parts) {
      out.set(part, p);
      p += part.length;
    }
  }
  return out.buffer;
}
