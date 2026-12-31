import type { BoardDef, BoardPlayer, Boards } from "@wordbombio/sdk";
import { CHAPTERS } from "../client/levels.js";

const PACKS = [
  { id: "park-1", name: "Fastest alone", most: 1 },
  { id: "park-2", name: "Fastest with 2 dogs", most: 2 },
  { id: "park-4", name: "Fastest with 3 or 4 dogs", most: 4 },
  { id: "park-8", name: "Fastest with 5 to 8 dogs", most: 8 },
];

export const boards: BoardDef[] = PACKS.map(({ id, name }) => ({
  id,
  name,
  format: "time",
  variants: CHAPTERS.filter((c) => !c.bonus).map((c) => ({ id: c.id, name: c.name })),
}));

export type Scores = Pick<Boards, "submit">;

export function saveTime(scores: Scores, chapter: number, pack: readonly BoardPlayer[], ms: number): void {
  const { id: variant, bonus } = CHAPTERS[chapter];
  const size = PACKS.find((p) => pack.length <= p.most);
  if (bonus || !size || !pack.length || ms <= 0) return;
  for (const player of pack) void scores.submit(size.id, player, Math.round(ms), { variant });
}
