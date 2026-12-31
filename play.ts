import { CHAPTERS, startOf } from "./client/levels.js";
import world from "./client/world.js";
import { options, Park, type ParkGame } from "./src/park.js";

export const def = { world, options };

const worlds = CHAPTERS.filter((c) => !c.bonus);

function levelAt(asked: string): number {
  const [, w, part] = /^(\d)-(\d)$/.exec(asked) ?? [];
  const id = w ? worlds[Number(w) - 1]?.id : asked;
  return id ? Math.max(0, startOf(id)) + (part ? Number(part) - 1 : 0) : 0;
}

export default (game: ParkGame, query: URLSearchParams): Park => new Park(game, { submit: () => Promise.resolve("saved") }, levelAt(query.get("level") ?? ""));
