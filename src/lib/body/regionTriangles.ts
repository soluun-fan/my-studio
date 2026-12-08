import type { BodyModel, BodyRegion } from "@/types/body";

/** The triangles whose three corners all lie in the given body parts (e.g. the torso without the arms). */
export function regionTriangles(model: BodyModel, regions: BodyRegion[]): Uint16Array {
  const wanted = new Set(regions.map((name) => model.regions.indexOf(name)));
  const { triangles, region } = model;
  const kept: number[] = [];
  for (let t = 0; t < triangles.length; t += 3) {
    if (wanted.has(region[triangles[t]]) && wanted.has(region[triangles[t + 1]]) && wanted.has(region[triangles[t + 2]])) {
      kept.push(triangles[t], triangles[t + 1], triangles[t + 2]);
    }
  }
  return Uint16Array.from(kept);
}
