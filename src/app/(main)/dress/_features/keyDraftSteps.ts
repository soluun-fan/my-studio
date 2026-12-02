import { distance } from "@/lib/dress/geometry/distance";
import type { DraftedBlock } from "@/types/dress";

/** The straight steps a pattern-maker checks against a hand draft (bodice-block.md §1, §2, §5). */
const STEPS: Record<DraftedBlock["blockId"], [string, string][]> = {
  "bodice.close": [
    ["2", "3"], ["3", "4"], ["0", "9"], ["1", "10"], ["9", "11"], ["2", "14"], ["4", "20"],
    ["4", "21"], ["3", "22"], ["20", "27"], ["27", "30"], ["1", "5"], ["5", "7"],
  ],
  "bodice.easy": [
    ["1", "2"], ["2", "3"], ["1", "10"], ["9", "11"], ["2", "12"], ["4", "15"], ["4", "16"],
    ["15", "17"], ["3", "18"], ["3", "20"], ["18", "19"], ["17", "23"], ["1", "5"], ["5", "7"],
  ],
};

export function keyDraftSteps(block: DraftedBlock): { from: string; to: string; length_mm: number }[] {
  return STEPS[block.blockId].map(([from, to]) => ({
    from,
    to,
    length_mm: distance(block.points[from], block.points[to]),
  }));
}
