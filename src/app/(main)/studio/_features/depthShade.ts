/** The fold shade's settings, shared by the 3D window (`createDepthShading`) and high-quality stills (`renderStill`). */
export const DEPTH_SHADE = {
  /** How far (m) a surface looks round itself for what shades it: about the depth of a garment's folds. */
  reach: { radius: 0.07, distanceExponent: 1.4, thickness: 0.06, distanceFallOff: 1, scale: 1.25, samples: 16 },
  smoothing: { lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, radiusExponent: 1.5, rings: 2, samples: 12 },
  /** The deepest this shade gets (1 = black): light bounces about even in a narrow gap, such as between neck and neckband. */
  deepest: 0.8,
} as const;
