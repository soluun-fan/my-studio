import type { FabricId, FabricPhysics } from "./fabric";

/**
 * What a lab or a home test measured on a cloth (CLO's Fabric Kit idea, plan F6). Each one optional: what is left out comes from
 * the fabric the custom fabric starts from.
 * - `gsm`: weight, g/m² (ISO 3801: cut a known area, weigh it).
 * - `bendingWarpCm`, `bendingWeftCm`: cantilever bending length, cm (BS 3356 / ASTM D1388: half the overhang at which a strip
 *   droops to 41.5°), along and across the grain.
 * - `extensionWarpPct`, `extensionWeftPct`: stretch under 100 gf per cm of width, % (SiroFAST-3 E100), along and across.
 * - `biasExtensionPct`: stretch on the bias under 5 gf/cm, % (SiroFAST-3 EB5): how easily the cloth shears.
 */
export type FabricTestResults = Partial<{
  gsm: number;
  bendingWarpCm: number;
  bendingWeftCm: number;
  extensionWarpPct: number;
  extensionWeftPct: number;
  biasExtensionPct: number;
}>;

/** A fabric made by the user: a library fabric (`base`, for its look, its lock-up stretch and what was not measured) plus test results. */
export type CustomFabric = { id: `custom-${number}`; name: string; base: FabricId; tests: FabricTestResults };

/** The physical properties the test results give, and those that fell outside what the solver takes and were brought within it. */
export type FabricFromTests = { tuning: Partial<FabricPhysics>; clamped: (keyof FabricPhysics)[] };
