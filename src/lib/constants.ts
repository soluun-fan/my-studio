import type { Fit, GarmentKind, GarmentSpec, MeasurementKey, StylePreset } from "@/types/pattern";

export const MEASUREMENT_FIELDS: { key: MeasurementKey; min: number; max: number }[] = [
  { key: "chest", min: 70, max: 150 },
  { key: "waist", min: 55, max: 140 },
  { key: "hip", min: 75, max: 155 },
  { key: "length", min: 45, max: 95 },
  { key: "sleeve", min: 10, max: 70 },
];

/** Total ease added to body circumference, in cm. */
export const FIT_EASE: Record<Fit, number> = { slim: 6, regular: 12, oversized: 24 };

/** Sleeve cap height as a share of the average armhole depth. */
export const CAP_HEIGHT_RATIO: Record<Fit, number> = { slim: 0.62, regular: 0.54, oversized: 0.4 };

/** Extra cap length over the armhole, in cm (knit tees need very little). */
export const CAP_EASE: Record<Fit, number> = { slim: 1, regular: 0.8, oversized: 0.4 };

export const DEFAULT_SPEC: GarmentSpec = {
  measurements: { chest: 96, waist: 82, hip: 98, length: 70, sleeve: 22 },
  style: { fit: "regular", neckline: "crew", seamAllowance: 1 },
};

export const STYLE_PRESETS: StylePreset[] = [
  {
    slug: "relaxed-crew-tee",
    spec: {
      measurements: { chest: 96, waist: 84, hip: 98, length: 70, sleeve: 22 },
      style: { fit: "regular", neckline: "crew", seamAllowance: 1 },
    },
  },
  {
    slug: "slim-v-neck",
    spec: {
      measurements: { chest: 92, waist: 76, hip: 94, length: 66, sleeve: 20 },
      style: { fit: "slim", neckline: "vneck", seamAllowance: 1 },
    },
  },
  {
    slug: "oversized-long-sleeve",
    spec: {
      measurements: { chest: 100, waist: 88, hip: 102, length: 74, sleeve: 58 },
      style: { fit: "oversized", neckline: "crew", seamAllowance: 1.5 },
    },
  },
];

export const CANVAS_PX_PER_CM = 8;
export const CANVAS_GAP_CM = 8;
export const ZOOM_LEVELS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];

export const FABRIC_WIDTH_CM = 150;
export const CM_PER_YARD = 91.44;

export const A4_MM = { width: 210, height: 297, margin: 10, overlap: 10 };

/** 3D preview: neck point height on the dress form (m); allowed sleeve hang angle from vertical (set by the cap height). */
export const VIEWER = { neckY: 1.45, sleeveAngleMinDeg: 40, sleeveAngleMaxDeg: 75, cameraDistance: 3.7, fov: 30 };

export const FABRIC_COLORS = [
  { id: "oat", hex: "#e6dac2" },
  { id: "white", hex: "#f2f1ec" },
  { id: "sage", hex: "#9db89e" },
  { id: "lilac", hex: "#c4b5f8" },
  { id: "terracotta", hex: "#c46a4e" },
  { id: "navy", hex: "#283552" },
  { id: "black", hex: "#232323" },
] as const;

/** Exploded view distances (m), travelled while each piece unfolds flat. Front/back along the chest axis, sleeves out to the side and down their arm, collar up. */
export const EXPLODE = { front: 0.3, back: 0.3, collarLift: 0.16, sleeveLateral: 0.3, sleeveAlong: 0.05 };

/**
 * Dress form colours (3D preview): oatmeal linen torso and arms, brown style tapes, wooden caps,
 * black stand with brass fittings.
 */
export const MANNEQUIN = { linen: "#d3cbbd", tape: "#7a5638", wood: "#6b4529", metal: "#1a1a1c", brass: "#c9a14f" };

/** 3D garment: emissive glow colour on a hovered or selected piece. */
export const GARMENT_HIGHLIGHT_HEX = "#b8495a";

/** Tee studio body answer (who the tee is for) in browser storage; kept apart from the design. */
export const BODY_PROFILE = { storageKey: "uran.studio.body.v1" };

/** Sleeve length (cm) from which the tee counts as long-sleeved (title, sleeve measuring hint). */
export const LONG_SLEEVE_MIN_CM = 40;

/** Tee studio autosave: browser storage key (bump the version when the saved shape changes) and the pause before saving. */
export const SAVED_DESIGN = { storageKey: "uran.studio.design.v1", delayMs: 600 };

/** Finished rib neckband width (cm); the cut band is twice this, folded. Shared by the 2D draft and the 3D collar. */
export const NECKBAND_FINISHED_CM = 2.5;


/** Photo reading limits. The vision model chooses style values; pattern geometry stays in our drafting code. */
export const AI_SETTINGS = {
  /** The browser downscales first, so real uploads stay far below this limit. */
  maxImageBytes: 5_000_000,
  imageTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
  /** Long edge the browser downscales photos to before sending them to the private vision backend. */
  photoLongEdgePx: 1568,
} as const;

/** Tee photo reading: centimetres for the named lengths the AI returns (same values as the text prompt). */
export const TEE_PHOTO_LENGTHS_CM = {
  sleeve: { short: 22, three_quarter: 42, long: 60 },
  body: { cropped: 52, longline: 84 },
} as const;

/** Longest tee description a `/studio?prompt=` link may carry. */
export const STUDIO_PROMPT_MAX_CHARS = 500;

/** Garments the studio can draft, in the order of the picker. */
export const GARMENT_KINDS = ["tee", "dress", "skirt", "pants"] as const satisfies readonly GarmentKind[];

/** Sliders each garment needs, with the range each allows (the length range differs a lot between garments). */
export const KIND_MEASUREMENT_FIELDS: Record<GarmentKind, { key: MeasurementKey; min: number; max: number }[]> = {
  tee: MEASUREMENT_FIELDS,
  dress: [
    { key: "chest", min: 70, max: 150 },
    { key: "waist", min: 55, max: 140 },
    { key: "hip", min: 75, max: 155 },
    { key: "length", min: 80, max: 140 },
  ],
  skirt: [
    { key: "waist", min: 55, max: 140 },
    { key: "hip", min: 75, max: 155 },
    { key: "length", min: 30, max: 100 },
  ],
  pants: [
    { key: "waist", min: 55, max: 140 },
    { key: "hip", min: 75, max: 155 },
    { key: "length", min: 40, max: 115 },
  ],
};

/** Length (cm) a garment starts with when picked, and what the photo reading's short / medium / long mean for it. */
export const KIND_DEFAULT_LENGTH_CM: Record<GarmentKind, number> = { tee: 70, dress: 100, skirt: 60, pants: 100 };
export const KIND_PHOTO_LENGTHS_CM = {
  dress: { short: 85, medium: 105, long: 130 },
  skirt: { short: 42, medium: 60, long: 90 },
  pants: { short: 45, medium: 75, long: 105 },
} as const;

/** Finished waistband height (cm) of the skirt and pants; the cut band is twice this, folded. */
export const WAISTBAND_FINISHED_CM = 4;
