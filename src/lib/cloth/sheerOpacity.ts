import type { FabricId } from "@/types/fabric";

/**
 * How much light the yarn layer of a sheer fabric stops (1 opaque; render only, the drape never sees it): chiffon and organza are
 * fine, open plain weaves the body shows through; georgette's crepe is a little denser. Nets (tulle, sports mesh) are opaque yarn
 * with real holes, drawn in their texture instead. Any other fabric is opaque.
 */
export const SHEER_OPACITY: Partial<Record<FabricId, number>> = { chiffon: 0.45, organza: 0.5, georgette: 0.62 };
