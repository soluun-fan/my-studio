import type { FabricId, FabricPreset } from "@/types/fabric";

/**
 * Bending compliance from the fabric's flexural rigidity G = weight × bending length³ (Peirce's cantilever
 * relation): halving the bending length makes the cloth 8× easier to bend. Anchored so cotton jersey keeps the
 * look tuned earlier; the solver's masses already scale with weight, so droop follows bending length alone.
 */
const JERSEY_RIGIDITY = 160 * 1.1 ** 3;
const JERSEY_BEND = 8e-4;
const bendFor = (gsm: number, bendingLengthCm: number) => (JERSEY_BEND * JERSEY_RIGIDITY) / (gsm * bendingLengthCm ** 3);

type Physical = Omit<FabricPreset, "bend">;
const withBend = (fabric: Physical): FabricPreset => ({ ...fabric, bend: bendFor(fabric.gsm, fabric.bendingLengthCm) });

/**
 * Representative fabrics (weights and stiffness inside each family's usual range; real goods vary with yarn, weave
 * and finish). Weights (g/m²): single jersey 140–200, poplin 100–130, shirting/dress linen 150–250, denim for shirts and
 * tees 4–6.5 oz (135–220; jeans are 12–14 oz, 400–475), wool flannel 240–330, silk crepe de chine 52–70 (12–16 momme),
 * polyester charmeuse 90–130. Bending lengths put G = weight × length³ mid-range in Kawabata (KES-FB2) ranges
 * (gf·cm²/cm): knits 0.002–0.05, poplin ≈ 0.05, dress linen ≈ 0.1, wool flannel ≈ 0.09, shirting denim ≈ 0.15 (jeans
 * denim 0.4–1); at the top of those ranges the wovens held the hem round and stood off the body like card. In-plane
 * numbers follow KES-FB1: wovens reach a few % at 500 gf/cm (stiff warp, softer weft), knits stretch tens of % at low
 * force (courses far more than wales). Shear rigidity G is 0.3–1.2 gf/cm·deg (1 gf/cm·deg ≈ 56 N/m per radian, so
 * ≈ 17–67), two orders below tensile stiffness: that is what lets cloth wrap a curved body. Denim uses that range; the
 * other presets' shear was tuned higher under a 10× conversion slip, and lowering it alone did not change their drape
 * measurably (tests/drape), so it is left until each is checked. Appearance follows the cloth sheen model (Conty & Kulla
 * 2017, three.js `sheen`): fibres scatter a soft rim light at grazing angles and give little mirror highlight; only
 * satin floats and silk filament carry a long, anisotropic one along the yarns.
 */
export const FABRIC_PRESETS: Record<FabricId, FabricPreset> = {
  jersey: withBend({ weave: "knit", gsm: 160, bendingLengthCm: 1.1, weftStiffness: 60, warpStiffness: 250, shearStiffness: 120, weftLimit: 1.25, warpLimit: 1.08, damping: 6, roughness: 0.95, sheen: 0.85, sheenRoughness: 0.75, specular: 0.1, anisotropy: 0, bump: 0.0004 }),
  poplin: withBend({ weave: "poplin", gsm: 115, bendingLengthCm: 1.6, weftStiffness: 4000, warpStiffness: 8000, shearStiffness: 400, weftLimit: 1.02, warpLimit: 1.012, damping: 5, roughness: 0.8, sheen: 0.5, sheenRoughness: 0.6, specular: 0.25, anisotropy: 0, bump: 0.00025 }),
  linen: withBend({ weave: "linen", gsm: 180, bendingLengthCm: 1.8, weftStiffness: 6000, warpStiffness: 9000, shearStiffness: 500, weftLimit: 1.015, warpLimit: 1.01, damping: 7, roughness: 0.97, sheen: 0.45, sheenRoughness: 0.9, specular: 0.1, anisotropy: 0, bump: 0.0007 }),
  denim: withBend({ weave: "twill", gsm: 220, bendingLengthCm: 1.9, weftStiffness: 6000, warpStiffness: 10000, shearStiffness: 60, weftLimit: 1.012, warpLimit: 1.008, damping: 9, roughness: 0.95, sheen: 0.45, sheenRoughness: 0.8, specular: 0.12, anisotropy: 0, bump: 0.0008 }),
  wool: withBend({ weave: "flannel", gsm: 280, bendingLengthCm: 1.5, weftStiffness: 2500, warpStiffness: 4000, shearStiffness: 250, weftLimit: 1.04, warpLimit: 1.03, damping: 9, roughness: 1, sheen: 1, sheenRoughness: 1, specular: 0.05, anisotropy: 0, bump: 0.0005 }),
  silk: withBend({ weave: "silk", gsm: 65, bendingLengthCm: 1.2, weftStiffness: 2000, warpStiffness: 3000, shearStiffness: 80, weftLimit: 1.03, warpLimit: 1.02, damping: 4, roughness: 0.4, sheen: 0.6, sheenRoughness: 0.4, specular: 0.6, anisotropy: 0.35, bump: 0.0001 }),
  satin: withBend({ weave: "satin", gsm: 110, bendingLengthCm: 1.1, weftStiffness: 2500, warpStiffness: 4000, shearStiffness: 100, weftLimit: 1.025, warpLimit: 1.015, damping: 4.5, roughness: 0.22, sheen: 0.3, sheenRoughness: 0.3, specular: 0.9, anisotropy: 0.75, bump: 0.00008 }),
};
