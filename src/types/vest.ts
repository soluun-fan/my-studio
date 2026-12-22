import type { JacketBlock } from "./jacket";
import type { OutlineSegment, Point } from "./pattern";

/**
 * The хантааз (D-75), cm, on the flat jacket block: x from the centre front line, positive towards the wearer's left, y down from
 * the neck point's level.
 */
export type VestShape = {
  block: JacketBlock;
  /** Where the outer front's flap meets the wearer's right side seam; every side seam is notched there. */ sideOpenY: number;
  /** The энгэр's corner on the wearer's right chest (x < 0), where the knot button sits. */ corner: Point;
  /** How far the hem rises at the side seams: a hem rounded a little. */ hemRise: number;
  /** Button places on the outer front: the knot button by the corner, then the side buttons. */ buttons: Point[];
};

/** The wearer's left half front, clockwise from the centre front neck: neck, shoulder, armhole, side (two parts), hem, centre. */
export type VestHalf = { start: Point; outline: OutlineSegment[] };
