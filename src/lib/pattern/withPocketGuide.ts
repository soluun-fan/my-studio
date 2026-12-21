import type { PieceDraft } from "@/types/pattern";
import { chestPocketAt } from "./chestPocketAt";

/** A front with its chest pocket's place drawn as dashed guides (D-55): the sides and bottom it is sewn on, and its top. */
export function withPocketGuide(front: PieceDraft): PieceDraft {
  const { left, right, top, bottom } = chestPocketAt(front);
  const corners = [{ x: left, y: top }, { x: left, y: bottom }, { x: right, y: bottom }, { x: right, y: top }];
  const sides = corners.map((from, k) => ({ from, to: corners[(k + 1) % corners.length], kind: "place" as const }));
  return { ...front, guides: [...(front.guides ?? []), ...sides] };
}
