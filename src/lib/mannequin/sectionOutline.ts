import { planeCrossings } from "@/lib/body/planeCrossings";
import { tautOutline } from "./tautOutline";

/** The taut outline of the given triangles' cut at height y, or null where nothing is cut. */
export const sectionOutline = (positions: Float64Array, triangles: ArrayLike<number>, y: number) => tautOutline(planeCrossings(positions, triangles, y));
