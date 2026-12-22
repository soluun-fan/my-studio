import type { DrapedGarment } from "@/types/drape";
import type { SewPartRig, SewRig } from "@/types/sewAlong";
import { sewButtons } from "./sewButtons";
import { sewHingeOpen } from "./sewHingeOpen";
import { sewPaths } from "./sewPaths";
import { sewThreadPath } from "./sewThreadPath";
import { sewZip } from "./sewZip";
import { smoothStep } from "./smoothStep";

const FRONTS = ["deelOuterFront", "deelInnerFront", "deelSleeveOuter", "deelSleeveInner"];
const BACKS = ["deelBack", "deelSleeveBackLeft", "deelSleeveBackRight"];
const SLEEVES = { deelSleeveOuter: 1, deelSleeveBackLeft: 1, deelSleeveInner: -1, deelSleeveBackRight: -1 } as Record<string, number>;
const FOLDS = ["deelOuterFront.shoulderLeft~deelBack.shoulderLeft", "deelInnerFront.shoulderRight~deelBack.shoulderRight", "deelSleeveOuter.fold~deelSleeveBackLeft.fold", "deelSleeveInner.fold~deelSleeveBackRight.fold"];

/**
 * Everything the sew-along needs to play the deel being sewn, worked out once from one finished drape: each part's finished
 * shape, how far it stands open or floats off before its step, the order its points close in, the needle's paths and the
 * buttons' places. Pure: the same drape always plays the same.
 */
export function sewAlongRig(garment: DrapedGarment): SewRig {
  const paths = sewPaths(garment);
  const folds = FOLDS.map((seam) => sewThreadPath(garment, seam, "a", "none"));
  const centre = paths.enger?.[0] ?? [];
  const centreZ = (y: number) => {
    let best = centre[0], gap = Infinity;
    for (const point of centre) { const d = Math.abs(garment.parts[point[0]].position[point[1] * 3 + 1] - y); if (d < gap) { gap = d; best = point; } }
    return best ? garment.parts[best[0]].position[best[1] * 3 + 2] : 0;
  };
  const parts = garment.parts.map((part, k): SewPartRig => {
    const final = new Float32Array(part.position), count = final.length / 3;
    const sign = FRONTS.includes(part.key) ? 1 : BACKS.includes(part.key) ? -1 : 0;
    const rig: SewPartRig = { key: part.key, final, index: new Uint32Array(part.index), uv: new Float32Array(part.uv), open: sign ? sewHingeOpen(garment, k, folds, sign) : new Float32Array(count), zip: {} };
    if (sign) rig.zip.sides = sewZip(garment, paths.sides ?? [], final);
    if (part.key === "deelOuterFront") {
      rig.zip.enger = sewZip(garment, paths.enger ?? [], final);
      const weight = new Float32Array(count), axisZ = new Float32Array(count);
      for (let v = 0; v < count; v++) { weight[v] = smoothStep(-final[v * 3] / 0.02); axisZ[v] = centreZ(final[v * 3 + 1]); }
      rig.flap = { weight, axisZ };
    }
    if (part.key in SLEEVES) {
      rig.zip.sleeves = sewZip(garment, paths.sleeves ?? [], final);
      rig.float = { by: [SLEEVES[part.key] * 0.17, 0.05, 0.03], action: "sleeves" };
    }
    if (part.key === "deelCollar") {
      rig.zip.collar = sewZip(garment, paths.collar ?? [], final);
      rig.float = { by: [0.3, 0.1, 0.32], action: "collar", isSetAside: true };
    }
    if (part.key.startsWith("sash")) {
      rig.zip.finish = new Float32Array(count);
      rig.float = { by: [0, 0.1, 0.45], action: "finish" };
    }
    return rig;
  });
  const opening = paths.piping?.[1] ?? [];
  return { parts, paths, buttons: sewButtons(garment, opening, paths.sides?.[1] ?? []) };
}
