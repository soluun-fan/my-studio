import type { DrapedGarment } from "@/types/drape";
import type { SewAction, SewPath } from "@/types/sewAlong";
import { sewCentreLine } from "./sewCentreLine";
import { sewCollarEdge } from "./sewCollarEdge";
import { sewOpeningEdge } from "./sewOpeningEdge";
import { sewThreadPath } from "./sewThreadPath";

/** Round the neck from the outer front's centre, by the wearer's left, the back, the right, back to the front. */
const roundNeck = (garment: DrapedGarment, path: SewPath) => {
  const turn = ([part, vertex]: [number, number]) => {
    const p = garment.parts[part].position, angle = Math.atan2(p[vertex * 3], p[vertex * 3 + 2]);
    return angle >= 0 ? angle : angle + 2 * Math.PI;
  };
  return [...path].sort((p, q) => turn(p) - turn(q));
};

/**
 * The needle's paths for each step of the deel, from the drape's own seams: the энгэр joined down the centre front, each sleeve
 * round its arm line, each side from the wrist to the hem in one line, the collar round the neck, the piping round the opening
 * and the collar's edge. Parts are found by their keys (deelDesign).
 */
export function sewPaths(garment: DrapedGarment): Partial<Record<SewAction, SewPath[]>> {
  const at = (key: string) => garment.parts.findIndex((part) => part.key === key);
  const outer = at("deelOuterFront"), collar = at("deelCollar");
  const seam = (name: string, side: "a" | "b", order: Parameters<typeof sewThreadPath>[3]) => sewThreadPath(garment, name, side, order);
  const arm = (front: string, back: string): SewPath => [...seam(front, "a", "byY"), ...seam(back, "a", "byYDown")];
  const side = (under: string, underarm: string, down: string): SewPath => [...seam(under, "a", "byReach"), ...seam(underarm, "a", "byReach"), ...seam(down, "a", "byYDown")];
  const neck = roundNeck(garment, [
    ...seam("deelCollar.neckOuter~deelOuterFront.neckLeft", "b", "none"),
    ...seam("deelCollar.neckBack~deelBack.neck", "b", "none"),
    ...seam("deelCollar.neckInner~deelInnerFront.neckRight", "b", "none"),
  ]);
  const neckCentre = seam("deelCollar.neckOuter~deelOuterFront.neckLeft", "b", "none").sort(([, v], [, w]) => Math.abs(garment.parts[outer].position[v * 3]) - Math.abs(garment.parts[outer].position[w * 3]))[0];
  const sideTop = seam("deelOuterFront.sideRight~deelBack.sideRight", "a", "byYDown")[0];
  const body = ["deelBack", "deelOuterFront", "deelInnerFront"].map(at);
  return {
    enger: [sewCentreLine(garment.parts[outer]).map((v): [number, number] => [outer, v])],
    sleeves: [
      arm("deelOuterFront.armLeft~deelSleeveOuter.arm", "deelBack.armLeft~deelSleeveBackLeft.arm"),
      arm("deelInnerFront.armRight~deelSleeveInner.arm", "deelBack.armRight~deelSleeveBackRight.arm"),
    ],
    sides: [
      side("deelSleeveOuter.under~deelSleeveBackLeft.under", "deelOuterFront.underarmLeft~deelBack.underarmLeft", "deelOuterFront.sideLeft~deelBack.sideLeft"),
      side("deelSleeveInner.under~deelSleeveBackRight.under", "deelInnerFront.underarmRight~deelBack.underarmRight", "deelInnerFront.sideRight~deelBack.sideRight"),
    ],
    collar: [neck],
    piping: [
      sewCollarEdge(garment, collar, body).map((v): [number, number] => [collar, v]),
      neckCentre && sideTop ? sewOpeningEdge(garment.parts[outer], neckCentre[1], sideTop[1]).map((v): [number, number] => [outer, v]) : [],
    ],
  };
}
