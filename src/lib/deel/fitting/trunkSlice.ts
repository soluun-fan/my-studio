/**
 * The body round a level `y` (m): its front-to-back middle `cz` and, in `segments` equal angles round the point (0, y, cz)
 * (angle 0 = +x, 90° = +z, the front), the farthest body point in each, from `trunk` (flat x, y, z of the trunk, neck and
 * legs, never the arms). Empty angles take their neighbours'. Null when no body lies at that level.
 */
export function trunkSlice(trunk: number[], y: number, band: number, segments: number): { cz: number; radii: number[] } | null {
  let zMin = Infinity;
  let zMax = -Infinity;
  for (let i = 0; i < trunk.length; i += 3) {
    if (Math.abs(trunk[i + 1] - y) > band) continue;
    zMin = Math.min(zMin, trunk[i + 2]);
    zMax = Math.max(zMax, trunk[i + 2]);
  }
  if (!Number.isFinite(zMin)) return null;
  const cz = (zMin + zMax) / 2;
  const radii = new Array<number>(segments).fill(0);
  for (let i = 0; i < trunk.length; i += 3) {
    if (Math.abs(trunk[i + 1] - y) > band) continue;
    const x = trunk[i];
    const z = trunk[i + 2] - cz;
    const angle = (Math.atan2(z, x) + 2 * Math.PI) % (2 * Math.PI);
    const k = Math.floor((angle / (2 * Math.PI)) * segments) % segments;
    radii[k] = Math.max(radii[k], Math.hypot(x, z));
  }
  for (let pass = 0; pass < segments && radii.some((r) => r === 0); pass++) {
    radii.forEach((r, k) => {
      if (r === 0) radii[k] = Math.max(radii[(k + segments - 1) % segments], radii[(k + 1) % segments]);
    });
  }
  return { cz, radii };
}
