import type { FabricId, FabricPreset } from "@/types/fabric";

/**
 * Bending compliance from the fabric's flexural rigidity G = weight × bending length³ (Peirce's cantilever
 * relation): halving the bending length makes the cloth 8× easier to bend. Anchored so cotton jersey keeps the
 * look tuned earlier; the solver's masses already scale with weight, so droop follows bending length alone.
 */
const JERSEY_RIGIDITY = 160 * 1.6 ** 3;
const JERSEY_BEND = 8e-4;
const bendFor = (gsm: number, bendingLengthCm: number) => (JERSEY_BEND * JERSEY_RIGIDITY) / (gsm * bendingLengthCm ** 3);

type Physical = Omit<FabricPreset, "bend">;
const withBend = (fabric: Physical): FabricPreset => ({ ...fabric, bend: bendFor(fabric.gsm, fabric.bendingLengthCm) });

/**
 * Representative fabrics (weights and stiffness inside each family's usual range; real goods vary with yarn, weave
 * and finish). Weights: single jersey 140–200 g/m², poplin 100–130, shirting/dress linen 150–250, 12–14 oz denim
 * 400–475, wool flannel 240–330, silk crepe de chine 52–70 (12–16 momme), polyester charmeuse 90–130.
 * Bending lengths follow the usual ranking from cantilever (ASTM D1388) tests: silk and satin drape in many small
 * folds, knits are soft, crisp linen and denim hold broad ones. Stretch and shear: knits give along both grains,
 * wovens barely stretch but shear easily on the bias (silk, satin most). Appearance follows the cloth sheen model
 * (Conty & Kulla 2017, three.js `sheen`): fuzzy cotton and wool scatter a soft rim light; satin floats and silk
 * filament give a long, anisotropic highlight along the yarns.
 */
export const FABRIC_PRESETS: Record<FabricId, FabricPreset> = {
  jersey: withBend({ weave: "knit", gsm: 160, bendingLengthCm: 1.6, stretch: 2e-7, shear: 8e-7, damping: 6, maxStretch: 1.025, roughness: 0.9, sheen: 0.55, sheenRoughness: 0.8, specular: 0.3, anisotropy: 0, bump: 0.0004 }),
  poplin: withBend({ weave: "poplin", gsm: 115, bendingLengthCm: 2.4, stretch: 2e-8, shear: 2e-7, damping: 5, maxStretch: 1.008, roughness: 0.72, sheen: 0.35, sheenRoughness: 0.6, specular: 0.42, anisotropy: 0, bump: 0.00025 }),
  linen: withBend({ weave: "linen", gsm: 180, bendingLengthCm: 3, stretch: 1e-8, shear: 4e-7, damping: 7, maxStretch: 1.006, roughness: 0.95, sheen: 0.25, sheenRoughness: 0.9, specular: 0.25, anisotropy: 0, bump: 0.0007 }),
  denim: withBend({ weave: "twill", gsm: 400, bendingLengthCm: 4.2, stretch: 1e-8, shear: 6e-8, damping: 9, maxStretch: 1.005, roughness: 0.9, sheen: 0.3, sheenRoughness: 0.75, specular: 0.25, anisotropy: 0, bump: 0.0008 }),
  wool: withBend({ weave: "flannel", gsm: 280, bendingLengthCm: 2.6, stretch: 1e-7, shear: 4e-7, damping: 9, maxStretch: 1.018, roughness: 1, sheen: 0.95, sheenRoughness: 1, specular: 0.12, anisotropy: 0, bump: 0.0005 }),
  silk: withBend({ weave: "silk", gsm: 65, bendingLengthCm: 1.2, stretch: 3e-8, shear: 2e-6, damping: 4, maxStretch: 1.012, roughness: 0.36, sheen: 0.6, sheenRoughness: 0.4, specular: 0.7, anisotropy: 0.35, bump: 0.0001 }),
  satin: withBend({ weave: "satin", gsm: 110, bendingLengthCm: 1.5, stretch: 4e-8, shear: 1e-6, damping: 4.5, maxStretch: 1.014, roughness: 0.22, sheen: 0.3, sheenRoughness: 0.3, specular: 0.9, anisotropy: 0.75, bump: 0.00008 }),
};
