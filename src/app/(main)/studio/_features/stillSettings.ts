import type { StillLight, StillSettings, StillSize } from "@/types/renderStill";

/** The high-quality still's fixed settings (I1). */
export const STILL = {
  /** The long side of a still, in pixels; the short side follows the 3D window's shape. */
  longSide: { "2k": 2048, "4k": 4096 } as Record<StillSize, number>,
  /** Edge smoothing samples: fewer at 4K, where the picture is already fine and a full set would not fit in a laptop's graphics memory. */
  samples: { "2k": 4, "4k": 2 } as Record<StillSize, number>,
  /**
   * Each light preset as a scale on the viewer's own lights (`StudioLights`), so "studio" is the window as seen: soft lifts the
   * fill and the sky and calms the main light; dramatic keeps a strong main light over deep shade.
   */
  lights: {
    studio: { sky: 1, key: 1, fill: 1, mirrored: 1 },
    soft: { sky: 1.5, key: 0.55, fill: 1.9, mirrored: 1.4 },
    dramatic: { sky: 0.3, key: 1.45, fill: 0.25, mirrored: 0.45 },
  } as Record<StillLight, { sky: number; key: number; fill: number; mirrored: number }>,
  /** The backdrop a still without a clear background is laid on: the studio's own dark blue fall. */
  backdrop: { top: "#2f3b4d", bottom: "#121820" },
  defaults: { size: "4k", isTransparent: false, light: "studio" } as StillSettings,
};
