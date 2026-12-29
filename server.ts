import { WordBomb } from "@wordbombio/sdk";
import def from "./client/world.js";
import { Park, options, type ParkGame } from "./src/park.js";
import { boards } from "./src/times.js";

const bot = await WordBomb.connect();
bot.stopWith();

bot.mode({ client: new URL("./client", import.meta.url), watch: process.argv.includes("--watch"), world: def, options }, (game: ParkGame) => {
  console.log(`[wob-park] hosting room ${game.key}`);
  new Park(game, bot.boards);
});

bot.on("error", (e) => console.error("[wob-park]", e));
bot.boards.set(boards).catch((e) => console.error("[wob-park] setting up the leaderboards failed", e));
console.log(`[wob-park] ${bot.me.name} is hosting Wob Park`);
