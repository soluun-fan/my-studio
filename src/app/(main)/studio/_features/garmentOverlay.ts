import type { GarmentKind, Wearer } from "@/types/pattern";
import type { FigureLine } from "./figureShapes";

type Point = { x: number; y: number };
/** Where each figure's garment lines sit (viewBox 0 0 200 360); the figures are mirrored about x = 100, so only the left is given. */
type Anchors = { shoulder: Point; armpit: Point; sleeveShort: [Point, Point]; sleeveLong: [Point, Point]; waist: Point; hip: Point };

const ANCHORS: Record<Wearer, Anchors> = {
  woman: {
    shoulder: { x: 60, y: 89 }, armpit: { x: 63, y: 126 },
    sleeveShort: [{ x: 43, y: 130 }, { x: 60, y: 138 }], sleeveLong: [{ x: 43, y: 204 }, { x: 54, y: 206 }],
    waist: { x: 70, y: 196 }, hip: { x: 58, y: 248 },
  },
  man: {
    shoulder: { x: 54, y: 89 }, armpit: { x: 58, y: 128 },
    sleeveShort: [{ x: 37, y: 130 }, { x: 54, y: 138 }], sleeveLong: [{ x: 39, y: 204 }, { x: 50, y: 206 }],
    waist: { x: 64, y: 198 }, hip: { x: 63, y: 248 },
  },
};

const ANKLE_Y = 345;
const mirror = ({ x, y }: Point): Point => ({ x: 200 - x, y });
const at = ({ x, y }: Point) => `${x} ${y}`;

/** A top's outline: the neck, then its left contour (top to bottom) mirrored down the right and back up the left. */
const topOutline = (left: Point[]) =>
  `M 91 76 Q 100 86 109 76 ${left.map((point) => `L ${at(mirror(point))}`).join(" ")} ${[...left].reverse().map((point) => `L ${at(point)}`).join(" ")} Z`;

/** A length measured straight down beside the centre, from `top` to the hem, with a tick at the hem. */
const lengthLine = (x: number, top: number, hem: number): FigureLine => ({ d: `M ${x} ${top} L ${x} ${hem} M ${x - 6} ${hem} L ${x + 6} ${hem}`, badge: { x: x + 14, y: (top + hem) / 2 } });

/** A sleeveless armhole: in from the shoulder, curving down to the underarm. */
const armhole = (a: Anchors) => [{ x: a.shoulder.x + 6, y: a.shoulder.y - 2 }, { x: a.shoulder.x + 4, y: a.shoulder.y + 19 }, a.armpit];

/**
 * The garment drawn over the figure on the dialog's lengths page (D-105), and where its length is measured: a tee or jacket from
 * the side of the neck, a хантааз without sleeves, a deel from the centre back, a skirt and trousers from the waist.
 */
export function garmentOverlay(wearer: Wearer, kind: GarmentKind, isLongSleeve: boolean): { outline: string; length: FigureLine } {
  const a = ANCHORS[wearer];
  const sleeve = (isLong: boolean) => (isLong ? a.sleeveLong : a.sleeveShort);
  switch (kind) {
    case "vest":
      return { outline: topOutline([...armhole(a), { x: a.shoulder.x, y: 250 }]), length: lengthLine(92, 80, 250) };
    case "dress":
      return { outline: topOutline([...armhole(a), { x: a.waist.x + 1, y: a.waist.y }, { x: a.hip.x - 8, y: 318 }]), length: lengthLine(92, 80, 318) };
    case "jacket":
      return { outline: topOutline([a.shoulder, ...sleeve(true), a.armpit, { x: a.shoulder.x - 2, y: 272 }]), length: lengthLine(92, 80, 272) };
    case "deel":
      return { outline: topOutline([a.shoulder, ...sleeve(true), a.armpit, { x: a.shoulder.x - 10, y: 335 }]), length: lengthLine(100, 78, 335) };
    case "skirt": {
      const hem = { x: a.hip.x - 2, y: 290 };
      return { outline: `M ${at(a.waist)} L ${at(mirror(a.waist))} L ${at(mirror(hem))} L ${at(hem)} Z`, length: lengthLine(a.waist.x + 10, a.waist.y, hem.y) };
    }
    case "pants": {
      const outer = { x: a.hip.x + 8, y: ANKLE_Y };
      return {
        outline: `M ${at(a.waist)} L ${at(mirror(a.waist))} L ${at(mirror(a.hip))} L ${at(mirror(outer))} L 104 ${ANKLE_Y} L 100 268 L 96 ${ANKLE_Y} L ${at(outer)} L ${at(a.hip)} Z`,
        length: lengthLine(a.hip.x + 4, a.waist.y, ANKLE_Y),
      };
    }
    default:
      return { outline: topOutline([a.shoulder, ...sleeve(isLongSleeve), a.armpit, { x: a.shoulder.x, y: 262 }]), length: lengthLine(92, 80, 262) };
  }
}
