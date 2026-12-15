import { WordBomb } from "@wordbombio/sdk";
import def from "./client/world.js";
import { Park, options, type ParkGame } from "./src/park.js";

const bot = await WordBomb.connect();

bot.mode({ client: new URL("./client", import.meta.url), watch: process.argv.includes("--watch"), world: def, options }, (game: ParkGame) => {
  console.log(`[wob-park] hosting room ${game.key}`);
  new Park(game);
});

bot.on("error", (e) => console.error("[wob-park]", e));
console.log(`[wob-park] ${bot.me.name} is hosting Wob Park`);
