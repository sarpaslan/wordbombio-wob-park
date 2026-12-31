import * as G from "./shanty-gear.js";
import * as K from "./shanty-kraken.js";
import * as P from "./shanty-ship.js";
import * as S from "./shanty-sky.js";

export default {
  base: 1,
  theme: S.EVENING,
  far: S.eveningFar,
  mid: S.eveningMid,
  cloud: S.cloudOf([S.EVENING.cloud, S.EVENING.cloudShade], 1),
  plank: P.board(P.WOODS[0]),
  grass: false,
  hides: (L, s) => !!L.ships && !!s.ground,
  behind(g, L, { W, H }) {
    if (L.ships) P.paintBehind(g, L, W, H);
  },
  over(g, L, { W, H }) {
    if (L.ships) P.paintOver(g, L, W, H);
  },
  looks: [
    { theme: S.TEMPEST, far: S.stormFar, mid: S.stormMid, cloud: S.cloudOf([S.TEMPEST.cloud, S.TEMPEST.cloudShade]), plank: P.board(P.WOODS[1]) },
    { theme: S.CALM, far: S.calmFar, mid: S.calmMid, cloud: S.cloudOf([S.CALM.cloud, S.CALM.cloudShade], 1), sun: S.moonArt, plank: P.board(P.WOODS[2]) },
    { theme: S.SUNRISE, far: S.sunriseFar, mid: S.sunriseMid, cloud: S.cloudOf([S.SUNRISE.cloud, S.SUNRISE.cloudShade]), plank: P.board(P.WOODS[3]) },
  ],
  sprites({ L, add, frames }) {
    const arches = ((L && L.rides) || []).filter((s) => s.kind === "arm" || s.kind === "lift");
    add("shanty/head", () => K.headArt(K.DAY));
    add("shanty/headnight", () => K.headArt(K.NIGHT));
    frames("shanty/eye", 3, (f) => K.eyeArt(K.DAY, f));
    frames("shanty/pupil", 2, K.pupilArt);
    frames("shanty/brow", 2, (f) => K.browArt(K.DAY, f));
    frames("shanty/mouth", 3, (f) => K.mouthArt(K.DAY, f));
    add("shanty/maw", () => K.mawArt(K.DAY));
    frames("shanty/slam", 4, (f) => K.slamArt(K.STORM, f));
    frames("shanty/wavearm", 3, (f) => K.waveArt(K.DAY, f));
    frames("shanty/arch", arches.length, (f) => K.archArt(L, arches[f], arches[f].b < 150 ? K.STORM : K.DAY));
    add("shanty/bridge", () => K.bridgeArt(K.STORM));
    add("shanty/headhaze", () => K.headArt(K.HAZE));
    frames("shanty/eyehaze", 3, (f) => K.eyeArt(K.HAZE, f, 1));
    frames("shanty/sucker", 3, (f) => K.suckerArt(K.DAY, f));
    frames("shanty/crest", 4, (f) => S.crestArt(S.SEAS[f]));
    frames("shanty/walrus", 4, G.walrus);
    frames("shanty/cook", 3, G.cook);
    frames("shanty/potboat", 2, G.potBoat);
    frames("shanty/crab", 2, G.crab);
    frames("shanty/gull", 3, G.gull);
    frames("shanty/cask", 2, G.cask3);
    for (const kind of ["stair", "rung", "tooth"]) frames(`shanty/${kind}`, 4, G.step(kind));
    add("shanty/crate", () => G.crateOf(16, 24));
    add("shanty/bigcrate", () => G.crateOf(24, 32));
    frames("shanty/orange", 4, G.orangeBit);
    add("shanty/spar", G.spar);
    add("shanty/wall", G.wall);
    frames("shanty/splinter", 4, G.splinter);
    add("shanty/rockets", G.rocketCrate);
    frames("shanty/rocket", 4, G.rocket);
    frames("shanty/cannon", 2, G.cannon);
    add("shanty/net", G.net);
    add("shanty/hatch", G.hatch);
    add("shanty/raft", G.raft);
    frames("shanty/lurk", 2, G.lurk);
    frames("shanty/shade", 4, (f) => K.shadeArt(f < 2 ? "#184250" : "#0a2032", f & 1));
    frames("shanty/raftmast", 2, G.raftMast);
    frames("shanty/bell", 3, G.bell);
    frames("shanty/buoy", 2, G.buoy);
    frames("shanty/bolt", 2, G.bolt);
    frames("shanty/fleet", 3, G.fleet);
    add("shanty/wheel", G.wheel);
    add("shanty/ball", G.ball);
    frames("shanty/mast", 4, G.stormMast);
    add("shanty/chunk", G.chunk);
    add("shanty/plank", G.plank);
    frames("shanty/curl", 2, G.curl);
  },
};
