import { DEFAULT_SPEC } from "@/lib/constants";
import type { FreePiece } from "@/types/freePiece";
import type { GarmentSpec, OutlineSegment, Point } from "@/types/pattern";
import type { Seam, SeamSide } from "@/types/sewing";

const line = (x: number, y: number): OutlineSegment => ({ kind: "line", to: { x, y } });
const cubic = (c1: Point, c2: Point, x: number, y: number): OutlineSegment => ({ kind: "cubic", c1, c2, to: { x, y } });

/**
 * Half front, drawn from the centre-front neck (0, 9) clockwise: s1 neck, s2 shoulder, s3 armhole, s4 side, s5 hem, s6 centre
 * front (drawn upwards). 27 cm wide, 65 cm long: with four halves a 108 cm chest.
 */
const FRONT: FreePiece = {
  id: "free-1", cut: "single", grainAngle: 0, allowance: 1, name: "Front", start: { x: 0, y: 9 },
  outline: [cubic({ x: 5, y: 9 }, { x: 8, y: 4 }, 9, 0), line(20, 4), cubic({ x: 18, y: 12 }, { x: 20, y: 22 }, 25, 24), line(27, 65), line(0, 65), line(0, 9)],
};

/**
 * Half back, drawn as it lies right of the front half: from the centre-back neck (27, 77), s1 centre back (downwards), s2 hem,
 * s3 side (upwards), s4 armhole, s5 shoulder (towards the neck), s6 neck.
 */
const BACK: FreePiece = {
  id: "free-3", cut: "single", grainAngle: 0, allowance: 1, name: "Back", start: { x: 27, y: 77 },
  outline: [line(27, 140), line(0, 140), line(2, 99), cubic({ x: 7, y: 97 }, { x: 8, y: 85 }, 7, 79), line(18, 75), cubic({ x: 19, y: 76 }, { x: 22, y: 77 }, 27, 77)],
};

const span = (piece: SeamSide["piece"], segment: number, isBackwards = false): SeamSide =>
  ({ piece, from: { segment, at: isBackwards ? 1 : 0 }, to: { segment, at: isBackwards ? 0 : 1 }, ...(isBackwards ? { isBackwards } : {}) });
const seam = (id: string, a: SeamSide, b: SeamSide): Seam => ({ id, a: [a], b: [b], from: "user" });

/**
 * Video step 2 as data: two drawn halves (front and back) and their linked mirrors (B7, `FreePiece.mirror`), listed in the order
 * a user makes them (front, back, then the mirrors), not the order they lie round the body: the drape finds that from the seams
 * (`freeRingOrder`). Sewn by hand into a sleeveless top. Only the source halves'
 * shoulder and side seams are sewn: B7's `linkedSeams` copies them onto the mirrors. The centre front and centre back join each
 * half to its own mirror. Every seam runs top to bottom (neck to shoulder point, armpit to hem) on both sides.
 */
export const VIDEO_TOP: GarmentSpec = {
  ...DEFAULT_SPEC,
  freePieces: [
    FRONT,
    BACK,
    { ...FRONT, id: "free-2", name: "Front (mirror)", mirror: { of: "free-1", at: { x: 64, y: 9 } } },
    { ...BACK, id: "free-4", name: "Back (mirror)", mirror: { of: "free-3", at: { x: 64, y: 77 } } },
  ],
  seams: {
    added: [
      seam("shoulder", span("free-1", 1), span("free-3", 4, true)),
      seam("side", span("free-1", 3), span("free-3", 2, true)),
      seam("centreFront", span("free-1", 5), span("free-2", 0, true)),
      seam("centreBack", span("free-3", 0), span("free-4", 5, true)),
    ],
    removed: [],
  },
};
