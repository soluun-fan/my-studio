import type { Point } from "./pattern";

/** The flat overgarment block (ALD p.142), cm: the book's points, x from the centre line and y down from point 0. */
export type JacketBlock = {
  /** Centre back neck, underarm (side seam), neck point. */ p6: Point; p8: Point; p11: Point;
  /** Back armscye's middle, and the back shoulder's end. */ p13: Point; p15: Point;
  /** Centre front neck, front armscye's middle, and the front shoulder's end. */ p16: Point; p17: Point; p18: Point;
  waistY: number;
  /** 6–7: the sleeve head's height is half of it + 1. */ armscyeDepth: number;
  /** From the neck point's level to the finished hem. */ length: number;
};
