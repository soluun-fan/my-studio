import { Vector3 } from "three";
import type { ArmholeShape, PieceGrid, TorsoProfile } from "@/types/garment3d";
import { armholeRingPoint } from "./armholeRingPoint";
import { torsoPoint } from "./torsoPoint";

/** Seam lines sit this far off the fabric (m) so they never z-fight with it. */
const LIFT = 0.0015;

const lifted = (point: Vector3, outward: Vector3) => point.clone().addScaledVector(outward, LIFT);
const radial = (point: Vector3) => new Vector3(point.x, 0, point.z).normalize();

/**
 * The tee's real seams as thin lines on the sewn garment: side seams (underarm → hem),
 * shoulder seams (top edge of the front panel), armhole seams (one per sleeve) and the neckband seam.
 */
export function garmentSeamLines(
  profile: TorsoProfile,
  armhole: ArmholeShape,
  frontGrids: PieceGrid[],
  neckLoop: Vector3[],
) {
  const sideSeams = ([1, -1] as const).map((side) =>
    Array.from({ length: 41 }, (_, i) => {
      const y = profile.armpitY + ((profile.hemY + 0.004 - profile.armpitY) * i) / 40;
      const point = new Vector3(...torsoPoint(profile, (side * Math.PI) / 2, y));
      return lifted(point, radial(point));
    }),
  );

  // Rows whose outer end is at or above the shoulder tip end on the shoulder line.
  const shoulderSeams = frontGrids.map((grid) =>
    grid.wrapped
      .map((row) => row[row.length - 1])
      .filter((point) => point.y >= profile.shoulderY - 0.002)
      .map((point) => point.clone().add(new Vector3(0, LIFT, 0))),
  );

  const armholeSeams = ([1, -1] as const).map((side) =>
    Array.from({ length: 65 }, (_, i) => armholeRingPoint(profile, armhole, side, (i / 64) * Math.PI * 2, 1.006)),
  );

  const closedNeck = [...neckLoop, neckLoop[0]];
  const neckSeam = closedNeck.map((point) => lifted(point, radial(point)));

  return { body: [...sideSeams, ...shoulderSeams], armholes: armholeSeams, neck: [neckSeam] };
}
