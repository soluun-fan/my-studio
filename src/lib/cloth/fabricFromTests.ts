import type { FabricPhysics } from "@/types/fabric";
import type { FabricFromTests, FabricTestResults } from "@/types/fabricKit";
import { FABRIC_TUNING_RANGES } from "./fabricTuningRanges";

/** 100 gf per cm of width in N/m: the load of SiroFAST-3's E100 (0.1 kgf × 9.80665 N/kgf per 0.01 m). */
const E100_LOAD = 98.0665;
/** SiroFAST shear rigidity from bias extension: G (N/m) = 123 / EB5 (%) (CSIRO FAST manual; Minazio 1995). */
const FAST_SHEAR = 123;

/**
 * The solver's physical properties from what a test measured (`FabricTestResults` names each test):
 * - weight as measured;
 * - bending length: Peirce's (1930) overall flexural rigidity is the geometric mean of warp and weft, G₀ = √(G₁G₂), and with
 *   G = W·c³ that is c₀ = √(c₁c₂); one direction alone stands for both;
 * - stiffness along each grain: the E100 load over the strain it gave, k = 98.07 N/m ÷ (E100 / 100);
 * - shear stiffness: SiroFAST's G = 123 / EB5.
 * Values outside `FABRIC_TUNING_RANGES` are brought to its nearest limit and listed in `clamped`, so the form can say so.
 */
export function fabricFromTests(tests: FabricTestResults): FabricFromTests {
  const tuning: Partial<FabricPhysics> = {};
  const clamped: (keyof FabricPhysics)[] = [];
  const put = (key: keyof FabricPhysics, value: number | undefined) => {
    if (value === undefined || !Number.isFinite(value) || value <= 0) return;
    const { min, max } = FABRIC_TUNING_RANGES[key];
    const within = Math.min(max, Math.max(min, value));
    if (within !== value) clamped.push(key);
    tuning[key] = within;
  };
  const { gsm, bendingWarpCm: warp, bendingWeftCm: weft, extensionWarpPct, extensionWeftPct, biasExtensionPct } = tests;
  put("gsm", gsm);
  put("bendingLengthCm", warp && weft ? Math.sqrt(warp * weft) : (warp ?? weft));
  put("warpStiffness", extensionWarpPct ? E100_LOAD / (extensionWarpPct / 100) : undefined);
  put("weftStiffness", extensionWeftPct ? E100_LOAD / (extensionWeftPct / 100) : undefined);
  put("shearStiffness", biasExtensionPct ? FAST_SHEAR / biasExtensionPct : undefined);
  return { tuning, clamped };
}
