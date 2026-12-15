import type { FabricDye, FabricId, FabricTuning } from "./fabric";
import type { PieceId } from "./pattern";
export type PieceFabrics = Partial<Record<PieceId, { fabric: FabricId; tuning?: FabricTuning }>>;
export type PieceLooks = Partial<Record<PieceId, { fabric: FabricId; dye: FabricDye }>>;
export type StudioFabric = { id: string; fabric: FabricId; tuning?: FabricTuning; hex: string };
export type FabricLibrary = { main: { fabric: FabricId; tuning?: FabricTuning }; additional: StudioFabric[]; assignments: Partial<Record<PieceId, string>> };
