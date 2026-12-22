/**
 * The owner's хантааз model's trims (D-77, `public/models/khantaaz.glb`, metres, its neck point at y 0): which of its cord and
 * gold pieces make each fastening, and the point of the model each is fastened at. The knot button at the flap's corner with
 * its gold ring and two cords hanging to gold beads; two small gold buttons with black loops on the right side, below the flap.
 */
export const VEST_TRIM_GROUPS = [
  { name: "corner", lowest: -0.4, highest: 1, anchor: [-0.119, -0.121, 0.092], button: 0 },
  { name: "sideHigh", lowest: -0.47, highest: -0.4, anchor: [-0.198, -0.42, 0.022], button: 1 },
  { name: "sideLow", lowest: -1, highest: -0.47, anchor: [-0.2, -0.516, 0.022], button: 2 },
] as const;
