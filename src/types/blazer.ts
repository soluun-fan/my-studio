import type { Point } from "./pattern";

/** A blazer (D-68) is the tailored jacket block close fitting (slim, regular) or easy fitting (oversized), ALD p.20. */
export type BlazerFitting = "close" | "easy";

/** A fish-eye dart drawn inside a piece: its line's x, top and bottom points' y, and its width at the waist (cm). */
export type FishEyeDart = { x: number; top: number; waist: number; bottom: number; width: number };

/**
 * The tailored jacket block (ALD p.20) with its standard (fitted) shaping, cm, the book's point numbers kept: x from the centre
 * back line, y down from the neck point's level (0). Back and front are drafted side by side, as in the book.
 */
export type BlazerBlock = {
  fitting: BlazerFitting;
  /** The ALD size (p.13) the bust falls at, between printed sizes. */ size: number;
  /** 0 (sizes 6–8), 1 (10–14), 2 (16–20), 3 (22–26): the rows of the book's tables, from the bust. */ sizeGroup: 0 | 1 | 2 | 3;
  /** The armscye line (5–14), the waist (2) and the finished hem (3). */ armscyeY: number; waistY: number; hemY: number;
  /** 1: centre back neck; 12: back neck point; 13: back shoulder point; 8, 9: the back width line; 29: underarm. */
  p1: Point; p12: Point; p13: Point; p8: Point; p9: Point; p29: Point;
  /** The centre back seam 6, 38, 39, and the back side seam at the waist and hem. */ p6: Point; p38: Point; p39: Point; backWaist: Point; backHem: Point;
  backDart: FishEyeDart;
  /** 14: centre front on the armscye line; 18: front neck point; 21, 22: the shoulder dart's legs; 25: its point; 28: front shoulder point. */
  p14: Point; p18: Point; p10: Point; p21: Point; p22: Point; p23: Point; p24: Point; p25: Point; p28: Point;
  /** The front side seam at the waist and hem. */ frontWaist: Point; frontHem: Point;
  frontDart: FishEyeDart;
  /** How far the armscye curve passes from the corners 8 and 23, on their bisectors. */ curveDepth: { back: number; front: number };
  /** Bust, neck and dart used, for the sleeve and collar. */ neck: number;
};

/** One cubic of an outline: its handles and end. */
export type CubicPart = { c1: Point; c2: Point; to: Point };

/** The front's edge, hem, rever and collar (D-68), in the front's own cm: x from centre front towards the side seam, y as the block's. */
export type BlazerFront = {
  /** The front edge's x (the button stand, beyond centre front). */ edgeX: number;
  /** 1: the break point (top button); the second button. */ breakPoint: Point; buttons: Point[];
  /** 2: neck point; 3: the gorge's top; 5: the gorge on centre front; 13: the collar point; R: the rever point. */
  neckPoint: Point; gorgeTop: Point; gorgeCf: Point; collarPoint: Point; reverPoint: Point;
  /** The rever edge's control points, from the break point to the rever point. */ reverC1: Point; reverC2: Point;
  /** The hem from the side (31) to 36, in three parts: to the facing's foot A, on 1 to B (where the hem allowance steps), on to 36. */
  sideHem: Point; hem: [CubicPart, CubicPart, CubicPart];
  /** The front curve from 36 up to 35 on the front edge. */ frontCurve: CubicPart;
  /** The collar (ALDM ch.7 ref. 8): 7 on the extended shoulder line, the roll line 7–9, stand 10, fall 11, 12 on the gorge, 14 at its edge. */
  p7: Point; p9: Point; p10: Point; p11: Point; p12: Point; p14: Point;
};

/**
 * The two-piece sleeve's frame (ALD p.26), cm, the book's points kept: x from the forearm line (0–1), y down from the head's top line
 * (through 1 and 4). The underarm line (through 0) is at `underarm`; 2 and 3 are the back and front pitch levels.
 */
export type SleeveFrame = {
  underarm: number; y2: number; y3: number; y7: number; elbowY: number; length: number;
  p4: Point; p5: Point; p6: Point; p14: Point; p17: Point;
  /** ALD p.26: inner seams in at the elbow (2, easy 1), outer seams out (2.3, 2.5, 2.7 by size). */ elbowIn: number; elbowOut: number;
  /** Where the pitch points sit on the body: above the armscye line (cm). */ backPitch: number; frontPitch: number;
};
