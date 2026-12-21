import type { BoardDef, BoardPlayer, Boards } from "@wordbombio/sdk";
import { CHAPTERS } from "../client/levels.js";

const PACKS = [
  { id: "2", name: "2 dogs", most: 2 },
  { id: "3", name: "3 dogs", most: 3 },
  { id: "4", name: "4 dogs", most: 4 },
  { id: "5-8", name: "5 to 8 dogs", most: 8 },
];

export const boards: BoardDef[] = [
  {
    id: "solo",
    name: "Fastest solo chapter",
    format: "time",
    variants: CHAPTERS.map(({ id, name }) => ({ id, name })),
  },
  {
    id: "pack",
    name: "Fastest pack chapter",
    format: "time",
    variants: CHAPTERS.flatMap((c) => PACKS.map((p) => ({ id: `${c.id}-${p.id}`, name: `${c.name}, ${p.name}` }))),
  },
];

export type Scores = Pick<Boards, "submit">;

export function saveTime(scores: Scores, chapter: number, pack: readonly BoardPlayer[], ms: number): void {
  const id = CHAPTERS[chapter]?.id;
  const size = PACKS.find((p) => pack.length <= p.most);
  if (!id || !size || ms <= 0) return;
  const [board, variant] = pack.length === 1 ? ["solo", id] : ["pack", `${id}-${size.id}`];
  for (const player of pack) void scores.submit(board, player, Math.round(ms), { variant });
}
