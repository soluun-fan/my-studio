import type { EdgePart, PartCut } from "@/types/addedPart";
import { PART_CUT_LIMITS } from "./partCutLimits";

/** Nearly straight: no arc is drawn for a flare this small. */
const STRAIGHT = 1.005;

/**
 * How a part sewn to an edge `length` cm round is cut (cm). Its sewn edge is the edge × `gather`, its free edge the sewn one ×
 * `flare`; a flare makes it a ring cut from a circle (radius = depth ÷ (flare − 1), so its two arcs are that much apart), divided
 * into equal panels that lie flat on the cloth. Where the numbers together ask for more cloth than `PART_CUT_LIMITS`, it is cut
 * less flared, then less gathered; the depth is kept. `turn` (radians): the edge is a neckline, and a part from it lies out over the
 * shoulders, so its free edge is cut at least as long as the garment is round there; narrower it stands up and rolls over itself.
 * TODO(pattern-maker): the limits are ours.
 */
export function partCut({ on, depth, gather, flare }: Pick<EdgePart, "on" | "depth" | "gather" | "flare">, length: number, rings: number, turn = 0): PartCut {
  const { panelWidth, panelAngle, panels: most, sweep, partArea } = PART_CUT_LIMITS;
  // The longest middle line the cloth limit leaves one ring, never less than the plain strip.
  const middle = partArea / rings / depth;
  const sewn = Math.max(length, Math.min(length * gather, sweep, middle));
  const lying = (length + turn * depth) / sewn;
  const open = Math.max(1, Math.min(Math.max(flare, turn ? lying : 1), sweep / sewn, (2 * middle) / sewn - 1, 1 + (most * panelAngle * depth) / sewn));
  const isFlared = open >= STRAIGHT, free = isFlared ? sewn * open : sewn;
  const radius = isFlared ? depth / (open - 1) : null;
  const widthOf = (panels: number) => {
    if (radius === null) return sewn / panels;
    return 2 * (radius + depth) * Math.sin(Math.min(Math.PI, sewn / panels / radius) / 2);
  };
  let panels = Math.max(1, radius === null ? 1 : Math.ceil(sewn / radius / panelAngle - 1e-9));
  while (panels < most && widthOf(panels) > panelWidth) panels++;
  return { kind: "edge", on, panels, rings, sewn: sewn / panels, free: free / panels, depth, radius };
}
