import type { GarmentSpec } from "@/types/pattern";

/** A deel's trims as the Style step offers them: edging in its own cloth or a contrast, knot buttons or none, cuff plain, contrast or цомбон. */
export type DeelTrims = { edging: "none" | "contrast"; knots: "knots" | "none"; cuff: "plain" | "contrast" | "pointed" };

/** The trims the deel has now, read from its style and its pieces' colours (D-72). */
export function deelTrimsOf(spec: GarmentSpec): DeelTrims {
  const pieces = spec.prints?.pieces;
  const cuff = spec.style.deelCuff === "pointed" ? "pointed" : pieces?.deelSleeveFacing || pieces?.deelCuff ? "contrast" : "plain";
  return { edging: pieces?.deelCollarEdging ? "contrast" : "none", knots: spec.style.deelButtons === "none" ? "none" : "knots", cuff };
}
