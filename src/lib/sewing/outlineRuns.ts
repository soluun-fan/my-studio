import type { OutlineRun } from "@/types/cutPiece";
import type { OutlineAt } from "@/types/sewing";

/** Shares of a segment closer than this are one place. */
const SAME = 1e-9;

/**
 * The runs of a closed outline of `count` segments walked forwards from one place to another (each run a part of one segment),
 * going all the way round when `to` lies behind `from` on the same segment. Runs of no length are left out.
 */
export function outlineRuns(count: number, from: OutlineAt, to: OutlineAt): OutlineRun[] {
  const runs: OutlineRun[] = [];
  let segment = from.segment, share = from.at, isFirst = true;
  for (let step = 0; step <= count; step++) {
    if (segment === to.segment && (!isFirst || to.at > share + SAME)) {
      if (to.at > share + SAME) runs.push({ segment, from: share, to: to.at });
      break;
    }
    if (share < 1 - SAME) runs.push({ segment, from: share, to: 1 });
    segment = (segment + 1) % count;
    share = 0;
    isFirst = false;
  }
  return runs;
}
