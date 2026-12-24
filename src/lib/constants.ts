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

/**
 * Bust room (cm): the front is this much longer than the back at centre front, its hem curving down from the side seams
 * (which stay the same length as the back's). The front travels over the bust, so cut the same length as the back it
 * rides up and stands out ("balance"); a dartless knit tee takes the extra in its hem curve.
 */
export const FRONT_BUST_LENGTH_CM = 2;

/** Extra cap length over the armhole, in cm (knit tees need very little). */
export const CAP_EASE: Record<Fit, number> = { slim: 1, regular: 0.8, oversized: 0.4 };

/** Fit checks: sleeve cap ease (cm) that still sets in smoothly, the rib neckband as a share of the neckline it is
 * stretched into, and how far (cm) seams sewn together may differ. */
export const CAP_EASE_OK_CM = { min: 0, max: 2 };
/** Woven sleeves need more cap ease than knits, eased into the armhole since the cloth cannot stretch over the shoulder. */
export const CAP_EASE_WOVEN_OK_CM = { min: 1.5, max: 3 };
/** Head girth (cm, adults 54–60) a pull-on woven neck must pass over; rib stretches over it. */
export const HEAD_GIRTH_CM = 57;
export const NECKBAND_SHARE_OK = { min: 0.85, max: 0.9 };
export const SEAM_MATCH_TOLERANCE_CM = 0.2;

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

export const CANVAS_PX_PER_CM = 8, CANVAS_GAP_CM = 8;
export const ZOOM_LEVELS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];
export const FABRIC_WIDTH_CM = 150, CM_PER_YARD = 91.44;
export const A4_MM = { width: 210, height: 297, margin: 10, overlap: 10 };

/** 3D preview: neck point height on the dress form (m), camera distance (m) and field of view (degrees). */
export const VIEWER = { neckY: 1.45, cameraDistance: 3.1, fov: 30 };
/** Heights (cm) a whole body may be given, in steps; without one it is about 170 cm, as tall as the neck point puts it. */
export const BODY_HEIGHT_CM = { min: 150, max: 195 };
/** Avatar editor: browser storage key and girth ranges (cm, as garments allow); detail ranges are in `avatarDetailRanges`. */
export const AVATAR = { storageKey: "uran.studio.avatar.v1", bust: { min: 70, max: 150 }, waist: { min: 55, max: 140 }, hip: { min: 75, max: 155 } };
/** A turntable film: how long one turn takes (s), frames per second and video bits per second. */
export const TURNTABLE = { seconds: 6, fps: 30, bitsPerSecond: 8_000_000 };
/** About how far (cm) the waist lies below the neck point: skirts and trousers are measured from there. */
export const NECK_TO_WAIST_CM = 42;

export const FABRIC_COLORS = [
  { id: "oat", hex: "#e6dac2" },
  { id: "white", hex: "#f2f1ec" },
  { id: "sage", hex: "#9db89e" },
  { id: "lilac", hex: "#c4b5f8" },
  { id: "terracotta", hex: "#c46a4e" },
  { id: "navy", hex: "#283552" },
  { id: "indigo", hex: "#2f4a72" },
  { id: "black", hex: "#232323" },
  { id: "red", hex: "#b3262e" },
  { id: "mustard", hex: "#d9a13b" },
  { id: "forest", hex: "#2f5443" },
] as const;

/** Indigo: what choosing denim switches to unless a colour was picked by hand. */
export const DENIM_HEX = "#2f4a72";

/** Exploded view distances (m), travelled while each piece unfolds flat. Front/back along the chest axis, sleeves out to the side from `sleeveIn`, bands up. */
export const EXPLODE = { front: 0.3, back: 0.3, collarLift: 0.16, sleeveIn: 0.02, sleeveLateral: 0.3 };

/** Tee studio body answer (who the tee is for) in browser storage; kept apart from the design. */
export const BODY_PROFILE = { storageKey: "uran.studio.body.v1" };
/** Sleeve length (cm) from which the tee counts as long-sleeved (title, sleeve measuring hint). */
export const LONG_SLEEVE_MIN_CM = 40;

/** Tee studio autosave: storage keys (bump the version when a saved shape changes) of the design and of the fabric choices; pause. */
export const SAVED_DESIGN = { storageKey: "uran.studio.design.v1", fabricsKey: "uran.studio.fabrics.v1", customFabricsKey: "uran.studio.customFabrics.v1", outfitKey: "uran.studio.outfit.v1", pieceFlagsKey: "uran.studio.pieceFlags.v1", layoutKey: "uran.studio.layout.v2", stepKey: "uran.studio.step.v1", runKey: "uran.studio.designRun.v1", linkRunKey: "uran.studio.designLink.v1", runsMax: 50, swatchesKey: "uran.studio.swatches.v1", swatchesMax: 48, settingsKey: "uran.studio.settings.v1", delayMs: 600 };
/** Most colourways one design keeps. */
export const COLOURWAYS_MAX = 6;

/** Finished rib neckband width (cm); the cut band is twice this, folded. Shared by the 2D draft and the 3D collar. */
export const NECKBAND_FINISHED_CM = 2.5;

/** Side of the square fabric texture tile (mm); every yarn pitch and noise scale divides it so the tile repeats seamlessly. */
export const FABRIC_TILE_MM = 64;
/** Fabric texture resolution (px per tile side): 16 px per mm, enough to draw single yarns in the close-up view. */
export const FABRIC_TEXTURE_PX = 1024;

/** Drape mesh spacing (m): CLO's "particle distance". Finer gives smaller folds and costs more time. */
export const DRAPE_PARTICLE_DISTANCE = 0.015;
/** The finished drape is cut again this fine (m) and settles this long (s): small folds, at a few seconds more. */
export const DRAPE_FINE_DISTANCE = 0.0075, DRAPE_FINE_SECONDS = 0.4;
/** Bending passes per substep on the fine cloth (1 on the coarse): one let stiff cloth droop 48° instead of 41.5° at 7.5 mm (tests/drape). */
export const DRAPE_FINE_BEND_PASSES = 2, DRAPE_FINE_GRAIN_PASSES = 16; // stretch passes, λ carried (XPBD): one leaves it stretched by its weight
/** A dress form ends for a garment this long (cm below the neck) at the latest; longer ones hang free below it. */
export const LONGEST_FORM_CM = 75;
/** Depth (m) of the turned-up hem: two plies of fabric up to here. */
export const HEM_TURN = 0.025;
/** Rows of topstitching (m in from the hem edge): a twin needle, close to where the turned-up cloth ends. */
export const HEM_ROWS = [0.016, 0.022];
/**
 * Drape solver: substep length (s) and how long the cloth is simulated before it is left at rest. One constraint pass
 * per substep (XPBD "small steps"): at 720 Hz the shoulders' hold reaches the hem, so the cloth does not stretch past
 * its lock-up anywhere; every fabric has settled by about 1.6 s.
 */
export const DRAPE_SUBSTEP = 1 / 720, DRAPE_SECONDS = 2;
/** Part of every stored drape's key (server and browser): raise it whenever the drape code changes what a request drapes to. */
export const DRAPE_CACHE_VERSION = 5;
export const LIVE_SEWING_SPEED = 0.45, VEST_STEP_SEWING = true; // «Амьдаар оёх»: sim s per real s; хантааз in 7 steps (false: all at once)
/** First part of the drape, in which pieces are eased from their arrangement to pattern size ("sewing"); not shown. */
export const DRAPE_SEWING_SECONDS = 0.4;
/** Longest tee description a `/studio?prompt=` link may carry. */
export const STUDIO_PROMPT_MAX_CHARS = 500;
/** Garments the studio can draft, in the order of the picker. */
export const GARMENT_KINDS = ["tee", "dress", "skirt", "pants", "deel", "jacket", "vest"] as const satisfies readonly GarmentKind[];
/** Length (cm) a garment starts with when picked. */
export const KIND_DEFAULT_LENGTH_CM: Record<GarmentKind, number> = { tee: 70, dress: 100, skirt: 60, pants: 100, deel: 120, jacket: 65, vest: 58 };
/** Finished waistband height (cm) of the skirt and pants; the cut band is twice this, folded. */
export const WAISTBAND_FINISHED_CM = 4;
