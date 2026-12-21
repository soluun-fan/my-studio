import type { JourneyReport } from "@/types/analytics";

/** Index of the funnel step that lost the most people from the one before it; -1 when nobody was lost. */
export function biggestDrop(funnel: JourneyReport["funnel"]): number {
  const lost = funnel.map((row, index) => (index === 0 ? 0 : funnel[index - 1].people - row.people));
  const most = Math.max(...lost);
  return most > 0 ? lost.indexOf(most) : -1;
}
