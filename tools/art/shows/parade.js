import * as S from "./parade-scene.js";
import * as B from "./parade-band.js";
import * as F from "./parade-farm.js";
import * as Z from "./parade-bull.js";

function sprites({ add, frames }) {
  const own = (key, draw) => add(`parade/${key}`, draw);
  const some = (key, n, draw) => frames(`parade/${key}`, n, draw);
  for (const who of B.BAND) some(who, 2, (f) => B.player(who, f));
  own("hat", B.hatArt);
  own("pot", B.potArt);
  some("ewe", 3, (f) => B.gossip("sheep", f));
  some("ass", 3, (f) => B.gossip("donkey", f));
  some("goose", 3, F.goose);
  some("fly", 2, F.flying);
  some("neck", 3, F.neck);
  some("honk", 2, F.gooseBig);
  own("feather", F.feather);
  some("hen", 5, F.hen);
  own("nest", () => F.nest(16));
  own("nestbig", () => F.nest(24));
  own("egg", () => F.egg(false));
  own("eggbig", () => F.egg(true));
  some("peep", 3, F.peep);
  some("snail", 3, F.snail);
  some("lamb", 4, F.lamb);
  own("bucket", F.bucket);
  some("fence", 2, F.lowFence);
  own("puddle", F.puddle);
  for (const who of ["duckling", "hog", "frog"]) some(`bath/${who}`, 2, (f) => F.bather(who === "hog" ? "pig" : who, f));
  some("cow/front", 2, F.cowFront);
  some("cow/rear", 2, F.cowRear);
  own("cow/mid", F.cowMid);
  own("cow/leg", F.cowLeg);
  own("bale", F.bale);
  some("pumpkin", 2, F.pumpkin);
  for (const kind of ["shirt", "long", "sock", "dots"]) some(`wash/${kind}`, 3, (f) => F.wash(kind, f));
  own("gate", F.gate);
  own("picket", F.picket);
  own("cans", F.cans);
  own("barndoor", F.barnDoor);
  own("slab", F.slab);
  for (const kind of ["wood", "red", "tin", "brick"]) some(`bit/${kind}`, 4, (f) => F.bits(kind)[f]);
  some("tubadrum", 2, F.tubaDrum);
  some("woolly", 3, F.woolly);
  some("boom", 2, F.boom);
  some("haypile", 2, F.hayPile);
  own("haybig", F.hayBig);
  own("heap", F.heap);
  some("bell", 3, F.bell);
  some("farmer", 3, F.farmer);
  own("table", F.table);
  own("wall", F.wall);
  some("dust", 3, (f) => F.puff(f, "dust"));
  some("mist", 3, (f) => F.puff(f, "cloud"));
  own("leaves", F.leaves);
  own("sweat", F.sweat);
  own("bull/face", Z.sleeper);
  own("bull/body", Z.sleeperBody);
  some("bull/eye", 2, Z.lid);
  some("bull/snot", 8, (f) => Z.bubble([3, 5, 7, 9, 12, 15, 18, 22][f]));
  some("bull/run", 4, Z.runner);
  some("bull/head", 3, Z.bullHead);
  some("bull/wash", 2, Z.garland);
}

export default {
  base: 0,
  theme: S.GOLD,
  far: S.goldFar,
  mid: S.goldMid,
  ground: S.goldDirt,
  grass: S.stubble(S.GOLD),
  hides: S.hides,
  behind: S.behind,
  under: S.under,
  sprites,
  looks: [
    { theme: S.SHADE, far: S.shadeFar, mid: S.shadeMid, sun: S.noSun, cloud: S.noCloud, ground: S.shadeDirt, grass: false },
    { theme: S.HEAT, far: S.heatFar, mid: S.heatMid, ground: (x, y, d, near) => S.dirt(S.HEAT, x, y, d, near), grass: S.stubble(S.HEAT) },
    { theme: S.DUSK, far: S.duskFar, mid: S.duskMid, ground: (x, y, d, near) => S.dirt(S.DUSK, x, y, d, near), grass: S.stubble(S.DUSK) },
  ],
};
