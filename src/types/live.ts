import type { ClothPieceId } from "./freePiece";
import type { PieceFabrics } from "./drape";
import type { FabricId, FabricTuning } from "./fabric";
import type { MannequinMesh, MannequinRequest } from "./mannequin";
import type { GarmentSpec } from "./pattern";
import type { ClothTrim } from "./trim";

/**
 * Everything the browser needs to sew and drape a garment by itself. `relaxed` is the same mannequin with its arms hanging. `carried`:
 * the cloth of the pattern before an edit, which the new pattern starts from instead of being sewn again.
 */
/** What the live cloth is made of: the garment's fabric, its own physical properties, and pieces cut from other fabrics. */
export type LiveFabric = { fabric: FabricId; tuning?: FabricTuning; pieceFabrics?: PieceFabrics; pieceContacts?: import("./layers").PieceContacts; trims?: import("./drapeTrims").DrapeTrims };

export type LiveRequest = LiveFabric & { spec: GarmentSpec; wearer: MannequinRequest; body: MannequinMesh; relaxed: MannequinMesh; construction?: "ruffle"; carried?: CarriedCloth; /** Outfit cloth worn underneath, finished (D12, `wornOfParts`). */ worn?: import("./drape").WornCloth; /** D1, absent = normal. */ quality?: import("./quality").SimulationQuality };

/** Live cloth as it hangs: its pieces (their points' places in the pattern and triangles) and where every point of them is. */
export type CarriedCloth = { parts: Pick<LivePart, "key" | "first" | "count" | "index" | "uv">[]; positions: Float32Array };

/** One piece of live cloth: which of the streamed points are its own (`first`, `count`) and the triangles over them. */
export type LivePart = { key: string; pieceId: ClothPieceId; finish: "fabric" | "band"; first: number; count: number; index: number[]; uv: number[]; trim: ClothTrim };

/** The sewing threads: point a[i] is drawn to point b[i], and the seam each belongs to. */
export type LiveThreads = { a: Uint32Array; b: Uint32Array; seam: Uint32Array };

/** `sewing`: threads pull the pieces together. `falling`: the cloth moves. `still`: it rests until it is touched. */
export type LivePhase = "sewing" | "falling" | "still";

/** A moment of live cloth: every piece's points (x, y, z), how tight the cloth is there (0 … 1), and the mannequin's points when its arms have moved. */
/** `pins`: where each pin is (x y z per pin, world m). */
export type LiveFrame = { phase: LivePhase; positions: Float32Array; tightness: Float32Array; body: Float32Array | null; pins: Float32Array; /** While a garment with its own assembly steps is sewn. */ stage?: LiveStageAt };

/** Which assembly step is being sewn (from 0), and how far along it is (0 … 1). */
export type LiveStageAt = { index: number; share: number };

/** An assembly step as the page draws it: the edges it sews along, each as streamed point indices in sewing order. */
export type LiveStage = { lines: number[][] };

/** What the page tells the cloth. Points are indices into a frame's points; places are world metres. */
export type LiveCommand =
  /** `isQuick`: worked out out of sight, as fast as the solver goes, the same substeps, until the cloth is still. */
  | { type: "start"; request: LiveRequest; isQuick?: boolean }
  /** The pattern edited in 2D: cut again in place, the cloth carried over from where it hangs (no restart). */
  | { type: "recut"; spec: LiveRequest["spec"] }
  | ({ type: "fabric" } & LiveFabric)
  | { type: "grab"; point: number }
  | { type: "drag"; to: [number, number, number] }
  | { type: "release"; pin?: boolean }
  | { type: "unpin" }
  /** On to the next assembly step at once. */
  | { type: "nextStage" };

/** What the cloth tells the page. */
export type LiveMessage = { type: "ready"; parts: LivePart[]; threads: LiveThreads; stages?: LiveStage[] } | ({ type: "frame" } & LiveFrame) | { type: "failed" };
