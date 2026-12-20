import type { PieceDraft } from "@/types/pattern";

/**
 * A tee's chest patch pocket (D-55), cm: 10 wide as the suit jacket's breast pocket (`mens-suit-jacket.md`, ALDM ch.8: 52–53 = 10),
 * 11 deep, its top turned down 2.5 (the hem allowance). TODO(pattern-maker): the depth and the place are ours.
 */
const POCKET = { width: 10, depth: 11, aboveUnderarm: 4, centreShare: 0.4 };

/**
 * Where the pocket sits on a half front (cm, its own frame: centre front x = 0, the wearer's left as x grows): its top 4 cm above
 * the underarm level, its middle 0.4 of the way from centre front to the side at the chest. Read off the front's chest dimension,
 * so the 2D guide and the 3D marks agree.
 */
export function chestPocketAt(front: Pick<PieceDraft, "dimensions">): { left: number; right: number; top: number; bottom: number } {
  const chest = front.dimensions.find(({ kind }) => kind === "quarterChest");
  if (!chest) throw new Error("The front has no chest dimension for the pocket");
  const middle = chest.value * POCKET.centreShare, top = chest.from.y - POCKET.aboveUnderarm;
  return { left: middle - POCKET.width / 2, right: middle + POCKET.width / 2, top, bottom: top + POCKET.depth };
}
