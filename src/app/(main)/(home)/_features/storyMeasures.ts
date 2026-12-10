import type { DeelDraft } from "@/types/deel";

export type StoryMeasure = { from: string; to: string; cm: number };

/**
 * The quarter's main lengths read back from the draft (cm), for the drawing chapter's table: centre, body width,
 * sleeve, underarm depth and sleeve end (docs/drafting/deel.md §2 steps 1, 3, 4, 6, 7).
 */
export function storyMeasures(draft: DeelDraft): StoryMeasure[] {
  const { A, A1, A2, B, C, D } = draft.points;
  const cm = (value: number) => Math.round(value) / 10;
  return [
    { from: "A", to: "B", cm: cm(B.y - A.y) },
    { from: "A", to: "A1", cm: cm(A1.x - A.x) },
    { from: "A", to: "A2", cm: cm(A2.x - A.x) },
    { from: "A1", to: "C", cm: cm(C.y - A1.y) },
    { from: "A2", to: "D", cm: cm(D.y - A2.y) },
  ];
}
