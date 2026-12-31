(() => {
  const F = window.FILM;
  const real = { wait: window.setTimeout.bind(window), now: performance.now.bind(performance), fetch: window.fetch.bind(window) };
  const timers = new Map();
  let frames = new Map();
  let seq = 1;
  let t = 0;
  const born = Date.now();
  const add = (f, ms, every, args) => {
    const id = seq++;
    const wait = Math.max(every ? 1 : 0, Number(ms) || 0);
    timers.set(id, { at: t + wait, every: every ? wait : 0, f: () => (typeof f === "function" ? f(...args) : 0) });
    return id;
  };
  window.setTimeout = (f, ms, ...args) => add(f, ms, false, args);
  window.setInterval = (f, ms, ...args) => add(f, ms, true, args);
  window.clearTimeout = window.clearInterval = (id) => void timers.delete(id);
  window.requestAnimationFrame = (f) => {
    const id = seq++;
    frames.set(id, f);
    return id;
  };
  window.cancelAnimationFrame = (id) => void frames.delete(id);
  performance.now = () => t;
  Date.now = () => Math.floor(born + t);

  const advance = (ms) => {
    const to = t + ms;
    for (;;) {
      let id = 0;
      let at = Infinity;
      for (const [k, q] of timers) if (q.at <= to && q.at < at) [id, at] = [k, q.at];
      if (!id) break;
      const q = timers.get(id);
      t = Math.max(t, at);
      if (q.every) q.at = Math.max(at + q.every, t);
      else timers.delete(id);
      try {
        q.f();
      } catch (e) {
        console.error(e);
      }
    }
    t = to;
    const list = frames;
    frames = new Map();
    for (const f of list.values()) {
      try {
        f(t);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const RATE = 48000;
  const off = new OfflineAudioContext(2, Math.ceil((F.secs + 40) * RATE), RATE);
  const now = () => t / 1000;
  const param = (p) =>
    new Proxy(p, {
      set(q, k, v) {
        if (k === "value") q.setValueAtTime(v, now());
        else q[k] = v;
        return true;
      },
      get(q, k) {
        const v = q[k];
        return typeof v === "function" ? v.bind(q) : v;
      },
    });
  const own = (node, key) => Object.defineProperty(node, key, { value: param(node[key]) });
  const gain = () => own(off.createGain(), "gain");
  const source = () => {
    const s = own(off.createBufferSource(), "playbackRate");
    const { start, stop } = AudioBufferSourceNode.prototype;
    s.start = (at = 0, from = 0) => {
      starts++;
      start.call(s, Math.max(at, now()), from);
    };
    s.stop = (at = 0) => stop.call(s, Math.max(at, now()));
    return s;
  };
  const context = {
    createGain: gain,
    createBufferSource: source,
    createBuffer: off.createBuffer.bind(off),
    decodeAudioData(raw, ...rest) {
      decoding++;
      const done = off.decodeAudioData(raw, ...rest);
      done.catch(() => {}).then(() => decoding--);
      return done;
    },
    destination: off.destination,
    get currentTime() {
      return now();
    },
    state: "running",
    sampleRate: RATE,
    baseLatency: 0,
    outputLatency: 0,
    resume: async () => {},
    suspend: async () => {},
    addEventListener() {},
  };
  window.AudioContext = function AudioContext() {
    return context;
  };
  window.webkitAudioContext = window.AudioContext;

  const loops = new Map();
  let loading = 0;
  let starts = 0;
  let decoding = 0;
  const loop = async (url, { volume = 1, fade = 0, start = 0, end = 0 } = {}) => {
    let q = loops.get(url);
    if (q) q.goal = volume;
    else {
      q = { g: gain(), src: null, goal: volume };
      q.g.gain.value = 0;
      q.g.connect(off.destination);
      loops.set(url, q);
      loading++;
      const raw = await real.fetch(url).then((r) => r.arrayBuffer());
      const buffer = await off.decodeAudioData(raw);
      loading--;
      q.src = source();
      q.src.buffer = buffer;
      q.src.loop = true;
      q.src.loopStart = start;
      q.src.loopEnd = end || buffer.duration;
      q.src.connect(q.g);
      q.src.start(0, start);
    }
    q.g.gain.setTargetAtTime(q.goal, now(), Math.max(0.01, fade / 3000));
  };

  function tapeWorld(tape, wb) {
    const on = new Map();
    const tell = (name, v) => (on.get(name) || []).forEach((f) => f(v));
    const ents = new Map();
    const make = (q) => {
      const e = { id: q.id, kind: q.kind, owner: q.owner, mine: q.mine, parent: q.parent, x: q.x, y: q.y, z: 0, yaw: 0, speed: 0, tick: q.tick, fields: { ...q.fields } };
      ents.set(q.id, e);
      return e;
    };
    let at = -1;
    const states = [];
    const say = wb.on.bind(wb);
    wb.on = (name, f) => (name === "state" ? void states.push(f) : say(name, f));
    let state = null;
    let clock = 0;
    Object.defineProperty(wb, "state", { configurable: true, get: () => state });
    wb.now = () => clock;
    const world = {
      ready: true,
      mismatch: null,
      reconnecting: false,
      tick: 0,
      data: undefined,
      entities: [],
      stats: {},
      margin: 0,
      input: { bind() {}, set() {}, get: () => 0 },
      on(name, f) {
        if (!on.has(name)) on.set(name, []);
        on.get(name).push(f);
        return () => {};
      },
      get: (id) => ents.get(id) ?? null,
      player: () => null,
      get mine() {
        return world.entities.find((e) => e.mine) ?? null;
      },
      update() {
        if (at < 0) for (const q of tape.first) tell("add", make(q));
        const want = Math.min(tape.frames.length - 1, Math.floor(window.film.time() / 16));
        while (at < want) step(tape.frames[++at]);
      },
    };
    const step = (f) => {
      clock = f.n;
      world.tick = f.k;
      if (f.d) world.data = f.d;
      const later = [];
      for (const v of f.v || []) {
        if (v[0] === "add") tell("add", make(v[1]));
        else later.push(v);
      }
      for (const [id, x, y, tick, parent, diff] of f.e) {
        const e = ents.get(id);
        if (!e) continue;
        e.x = x;
        e.y = y;
        e.tick = tick;
        e.parent = parent;
        if (diff) Object.assign(e.fields, diff);
      }
      if (f.o) world.entities = f.o.map((id) => ents.get(id)).filter(Boolean);
      if (f.s) {
        state = f.s;
        for (const g of states) g(state);
      }
      for (const [kind, id, name, mine] of later) {
        const e = ents.get(id);
        if (!e) continue;
        if (kind === "remove") {
          tell("remove", e);
          ents.delete(id);
        } else tell(kind, { entity: e, name, mine });
      }
    };
    return world;
  }

  let wb;
  Object.defineProperty(window, "wb", {
    configurable: true,
    get: () => wb,
    set(v) {
      wb = v;
      wb.playLoop = (url, how) => void loop(url, how);
      wb.stopLoop = () => {};
      wb.playSound = () => {};
      const join = wb.world.bind(wb);
      wb.world = async (def) => {
        if (F.tape) return tapeWorld(await real.fetch("/tape.json").then((r) => r.json()), wb);
        const world = await join(def);
        const { beatAt, clockOf, levelOf } = await import("/world.js");
        window.film.beat = () => (world.data ? beatAt(levelOf(world.data), clockOf(world.data, world.tick)) : -99);
        window.setInterval(() => {
          if (!world.data) return;
          const b = window.film.beat();
          world.input.set("jump", levelOf(world.data).way.some(([at, hold]) => b >= at && b < at + hold));
        }, 4);
        return world;
      };
    },
  });

  let free = true;
  let last = 0;
  let from = Infinity;
  const pump = () => {
    if (!free) return;
    const here = real.now();
    advance(Math.min(50, here - last));
    last = here;
    real.wait(pump, 4);
  };
  real.wait(() => {
    last = real.now();
    pump();
  }, 0);

  window.film = {
    time: () => Math.max(0, t - from),
    beat: () => -99,
    ready: () => loading === 0 && loops.size + (F.tape ? 0 : 1) > 0,
    loaded: () => loading === 0 && decoding === 0,
    tick: advance,
    async shoot(count, fps, url) {
      free = false;
      await new Promise((ok) => real.wait(ok, 30));
      from = t;
      for (let i = 0; i < F.skip * fps; i++) {
        advance(1000 / fps);
        if (i % 20 === 0) await new Promise((ok) => real.wait(ok, 0));
      }
      const cut = t / 1000;
      const view = document.getElementById("park");
      const chunks = [];
      const { P } = await import("/picture.js");
      const astray = new Map();
      const codec = { codec: "avc1.640028", width: view.width & ~1, height: view.height & ~1, bitrate: F.rate, framerate: fps, avc: { format: "annexb" } };
      if (!(await VideoEncoder.isConfigSupported(codec)).supported) throw new Error("no H.264 encoder here");
      let bad = null;
      const coder = new VideoEncoder({
        output(c) {
          const b = new Uint8Array(c.byteLength);
          c.copyTo(b);
          chunks.push(b);
        },
        error: (e) => (bad = e),
      });
      coder.configure(codec);
      for (let i = 0; i < count; i++) {
        advance(1000 / fps);
        for (const r of P.dogs) {
          if (!r || !F.tape || r.f.hg) continue;
          const far = Math.hypot(r.x - r.e.x, r.y - r.e.y) > 2.5 && !r.dead;
          const row = astray.get(r.owner) || { n: 0, most: 0, at: 0 };
          row.n = far ? row.n + 1 : 0;
          if (row.n > row.most) [row.most, row.at] = [row.n, i];
          astray.set(r.owner, row);
        }
        const f = new VideoFrame(view, { timestamp: Math.round((i * 1e6) / fps), visibleRect: { x: 0, y: 0, width: codec.width, height: codec.height } });
        coder.encode(f, { keyFrame: i % (fps * 4) === 0 });
        f.close();
        if (bad) throw bad;
        do await new Promise((ok) => real.wait(ok, 0));
        while (coder.encodeQueueSize > 6);
      }
      await coder.flush();
      await real.fetch(`${url}/video`, { method: "POST", mode: "no-cors", body: new Blob(chunks) });
      window.film.told = { t, cut, state: off.state, loops: loops.size, volume: wb.volume, music: wb.musicVolume, starts };
      const sound = await off.startRendering();
      const [a, b] = [sound.getChannelData(0), sound.getChannelData(1)];
      const lo = Math.floor(cut * RATE);
      const many = Math.min(a.length - lo, Math.ceil((count / fps) * RATE));
      const pcm = new Float32Array(many * 2);
      for (let i = 0; i < many; i++) {
        pcm[i * 2] = a[lo + i];
        pcm[i * 2 + 1] = b[lo + i];
      }
      await real.fetch(`${url}/sound`, { method: "POST", mode: "no-cors", body: new Blob([pcm]) });
      const lost = [...astray].filter(([, q]) => q.most > fps * 0.4).map(([who, q]) => `${who} is drawn away from its place for ${(q.most / fps).toFixed(1)} s until ${(q.at / fps).toFixed(1)} s`);
      return { lost, frames: count, size: `${codec.width}x${codec.height}` };
    },
  };
})();
