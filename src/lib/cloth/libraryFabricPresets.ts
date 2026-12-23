import type { FabricId, FabricPreset } from "@/types/fabric";

type LibraryFabric = Exclude<FabricId, "jersey" | "poplin" | "linen" | "denim" | "wool" | "silk" | "satin">;

/**
 * The fabric library past the seven everyday cloths (plan F1), from measured fabrics: Luible, C. (2008), "Study of mechanical
 * properties in the simulation of 3D garments", PhD thesis, Université de Genève, doi:10.13097/archive-ouverte/unige:688 —
 * Annex B (weight), Annex C (KES-FB1 EMT, elongation at 500 gf/cm) and Annex G (simulation inputs: tensile stiffness weft and
 * warp, shear, both in N/m, and bending in µN·m). Sample numbers in brackets; "≈" marks the nearest measured fabric where the
 * cloth itself was not measured.
 * - In-plane stiffness and shear: Annex G as given.
 * - Bending length: Peirce (1930) c = (B / W)^⅓, B the geometric mean of weft and warp bending, W the weight (N/m²).
 * - Lock-up stretch: 1 + EMT / 300, the rule the everyday presets follow (jersey EMT 75 % → 1.25, poplin ≈ 6 % → 1.02).
 * - Damping and the look (sheen, gloss, relief) are set by kind, like the everyday presets; render only.
 */
export const LIBRARY_FABRIC_PRESETS: Record<LibraryFabric, FabricPreset> = {
  // [17] crepe-jersey rib knit, PES/EL, 135 g/m², EMT 12.1 / 79.7 %.
  ribKnit: { construction: "knit", weave: "rib", gsm: 135, bendingLengthCm: 0.72, weftStiffness: 6, warpStiffness: 240, shearStiffness: 20.8, weftLimit: 1.266, warpLimit: 1.04, damping: 6, roughness: 0.95, sheen: 0.85, sheenRoughness: 0.75, specular: 0.1, anisotropy: 0, bump: 0.0005 },
  // [38] weft-knit jersey CO/CMD/EL; 178 g/m² cotton interlock (Wang 2016, Leeds PhD, Table 3.1); EMT ≈ [21] single jersey.
  interlock: { construction: "knit", weave: "knit", gsm: 178, bendingLengthCm: 1.15, weftStiffness: 50, warpStiffness: 150, shearStiffness: 51.7, weftLimit: 1.251, warpLimit: 1.156, damping: 6, roughness: 0.9, sheen: 0.8, sheenRoughness: 0.7, specular: 0.12, anisotropy: 0, bump: 0.0003 },
  // [27] PES fleece 250 g/m², EMT 7.3 / 29.9 %; too thick for the KES bending tester: bending ≈ [39] weft-knit terry.
  fleece: { construction: "knit", weave: "flannel", gsm: 250, bendingLengthCm: 0.84, weftStiffness: 130, warpStiffness: 500, shearStiffness: 54.2, weftLimit: 1.1, warpLimit: 1.024, damping: 8, roughness: 1, sheen: 1, sheenRoughness: 1, specular: 0.04, anisotropy: 0, bump: 0.0006 },
  // [41] PES warp-knit mesh 128 g/m²; EMT ≈ [31] warp-knit tricot 17.2 / 8.7 %.
  mesh: { construction: "knit", weave: "mesh", gsm: 128, bendingLengthCm: 1.23, weftStiffness: 500, warpStiffness: 320, shearStiffness: 146.3, weftLimit: 1.029, warpLimit: 1.057, damping: 5, roughness: 0.8, sheen: 0.5, sheenRoughness: 0.6, specular: 0.2, anisotropy: 0, bump: 0.0004 },
  // ≈ [7] mulberry silk plain weave 15 g/m², EMT 1.4 / 3.3 %.
  chiffon: { construction: "woven", weave: "crepe", gsm: 15, bendingLengthCm: 1.89, weftStiffness: 4500, warpStiffness: 6000, shearStiffness: 10, weftLimit: 1.011, warpLimit: 1.005, damping: 4, roughness: 0.7, sheen: 0.5, sheenRoughness: 0.6, specular: 0.3, anisotropy: 0, bump: 0.00015 },
  // ≈ [23] PES crepe plain weave 85 g/m², EMT 6.7 / 4.0 %.
  georgette: { construction: "woven", weave: "crepe", gsm: 85, bendingLengthCm: 1.08, weftStiffness: 1000, warpStiffness: 600, shearStiffness: 11, weftLimit: 1.013, warpLimit: 1.022, damping: 4, roughness: 0.8, sheen: 0.5, sheenRoughness: 0.7, specular: 0.2, anisotropy: 0, bump: 0.0002 },
  // [26] PES organza 25 g/m², EMT 2.9 / 1.9 %.
  organza: { construction: "woven", weave: "silk", gsm: 25, bendingLengthCm: 2.76, weftStiffness: 4000, warpStiffness: 3600, shearStiffness: 10.3, weftLimit: 1.006, warpLimit: 1.01, damping: 4, roughness: 0.45, sheen: 0.4, sheenRoughness: 0.4, specular: 0.6, anisotropy: 0.1, bump: 0.0001 },
  // [30] PA warp-knit tulle 10 g/m², EMT 1.4 / 27.5 %.
  tulle: { construction: "net", weave: "net", gsm: 10, bendingLengthCm: 4.19, weftStiffness: 35, warpStiffness: 3000, shearStiffness: 219.5, weftLimit: 1.092, warpLimit: 1.005, damping: 4, roughness: 0.6, sheen: 0.3, sheenRoughness: 0.5, specular: 0.4, anisotropy: 0, bump: 0.0001 },
  // ≈ [9] tussah silk 80 g/m² (a charmeuse's weight, silk fibre), EMT 5.1 / 0.7 %.
  charmeuse: { construction: "woven", weave: "satin", gsm: 80, bendingLengthCm: 1.28, weftStiffness: 10000, warpStiffness: 4500, shearStiffness: 80, weftLimit: 1.002, warpLimit: 1.017, damping: 4, roughness: 0.35, sheen: 0.35, sheenRoughness: 0.3, specular: 0.9, anisotropy: 0.5, bump: 0.00008 },
  // [34] wool herringbone suit fabric 232 g/m²; EMT ≈ [5] wool gabardine 4.6 / 5.7 %.
  suiting: { construction: "woven", weave: "twill", gsm: 232, bendingLengthCm: 1.73, weftStiffness: 400, warpStiffness: 2000, shearStiffness: 32.9, weftLimit: 1.019, warpLimit: 1.015, damping: 8, roughness: 0.85, sheen: 0.6, sheenRoughness: 0.7, specular: 0.15, anisotropy: 0, bump: 0.0004 },
  // [1] cotton 3/1 twill denim 380 g/m² (≈ 11 oz/yd²), EMT 11.7 / 5.9 %.
  denimHeavy: { construction: "woven", weave: "twill", gsm: 380, bendingLengthCm: 1.91, weftStiffness: 3000, warpStiffness: 1800, shearStiffness: 102, weftLimit: 1.02, warpLimit: 1.039, damping: 9, roughness: 0.95, sheen: 0.45, sheenRoughness: 0.8, specular: 0.12, anisotropy: 0, bump: 0.001 },
  // [3] cotton cord (velveteen) 330 g/m², EMT 4.4 / 6.4 %.
  corduroy: { construction: "woven", weave: "corduroy", gsm: 330, bendingLengthCm: 1.67, weftStiffness: 2000, warpStiffness: 3000, shearStiffness: 82, weftLimit: 1.021, warpLimit: 1.015, damping: 9, roughness: 0.95, sheen: 0.9, sheenRoughness: 0.8, specular: 0.08, anisotropy: 0, bump: 0.0009 },
  // [15] CO/CMD velvet 300 g/m², EMT 1.9 / 4.6 %.
  velvet: { construction: "woven", weave: "velvet", gsm: 300, bendingLengthCm: 1.75, weftStiffness: 1000, warpStiffness: 2000, shearStiffness: 58, weftLimit: 1.015, warpLimit: 1.006, damping: 9, roughness: 0.9, sheen: 1, sheenRoughness: 0.5, specular: 0.05, anisotropy: 0, bump: 0.0004 },
  // ≈ [32] garment leather 815 g/m² (suede is leather with its nap raised), EMT 3.5 / 8.1 %.
  suede: { construction: "nonwoven", weave: "suede", gsm: 815, bendingLengthCm: 3.32, weftStiffness: 2400, warpStiffness: 3000, shearStiffness: 1792.9, weftLimit: 1.027, warpLimit: 1.012, damping: 10, roughness: 1, sheen: 0.9, sheenRoughness: 0.9, specular: 0.03, anisotropy: 0, bump: 0.0003 },
  // ≈ [18] PA/PU-coated plain weave 90 g/m² (polyurethane-coated cloth), EMT 1.1 / 1.1 %.
  fauxLeather: { construction: "nonwoven", weave: "leather", gsm: 90, bendingLengthCm: 5.15, weftStiffness: 1000, warpStiffness: 2000, shearStiffness: 1588.9, weftLimit: 1.004, warpLimit: 1.004, damping: 8, roughness: 0.5, sheen: 0.1, sheenRoughness: 0.5, specular: 0.5, anisotropy: 0, bump: 0.0006 },
  // Ours (D-99), not measured: a silk jacquard brocade (the хантааз cloth). Satin's in-plane values at a jacquard's weight and a
  // firmer bend; the look comes from its pictures (`IMAGE_FABRICS`): roughness and anisotropy scale their maps, no woven relief.
  brocade: { construction: "woven", weave: "satin", gsm: 190, bendingLengthCm: 1.6, weftStiffness: 2500, warpStiffness: 4000, shearStiffness: 120, weftLimit: 1.02, warpLimit: 1.015, damping: 6, roughness: 1, sheen: 0.45, sheenRoughness: 0.45, specular: 0.6, anisotropy: 1, bump: 0 },
};
