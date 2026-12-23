/**
 * Where the camera goes for each of the хантааз's seven steps while «Амьдаар оёх» sews it (owner, 2026-12-23): round from the front
 * by `azimuth` degrees (negative: towards the wearer's right), `distance` m from what is being sewn, `rise` m above it. `side`:
 * look at the wearer's right half of the step's edges only. Null: the whole garment as framed. In the order of `vestSewingStages`.
 */
export const VEST_STAGE_SHOTS: readonly ({ azimuth: number; distance: number; rise: number; side?: "right" } | null)[] = [
  null,
  { azimuth: 0, distance: 1.8, rise: 0.15 },
  { azimuth: -15, distance: 1.4, rise: 0.06 },
  { azimuth: -35, distance: 1.6, rise: 0.05, side: "right" },
  { azimuth: -65, distance: 1.7, rise: 0.02, side: "right" },
  { azimuth: 0, distance: 1.9, rise: -0.05 },
  { azimuth: -25, distance: 1.5, rise: 0.04 },
];
