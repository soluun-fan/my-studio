import type { CellGrid } from "@/lib/drape/CellGrid";

/** Every edge of a mesh: its ends and the triangles beside it (offsets into the triangle list, two per edge, −1 for none). */
export type MeshEdges = { a: Uint32Array; b: Uint32Array; beside: Int32Array };

/**
 * Cloth-on-cloth contact: each particle's mesh neighbourhood (`ringStart`/`ringList`, never tested: it touches the
 * particle through the cloth) and the spatial hash of triangles, rebuilt in these reused buffers once the cloth has moved.
 */
export type SelfContact = {
  /** Every triangle cloth can meet: the garment's own, then those of garments worn underneath. */
  triangles: Uint32Array;
  /** Particles of the garment itself; those after them are cloth worn underneath, which never moves, so pairs of two such are never looked at. */
  own: number;
  ringStart: Uint32Array;
  ringList: Uint32Array;
  /** How many of each row are direct neighbours; they come first. */
  ringNearest: Uint32Array;
  /** Each particle's layer and extra thickness (D3): absent, every pair is held apart on the side it was on. */
  layers?: import("./layers").ClothLayers;
  /** Closest a point may come to another part of the cloth (m): about two fabric thicknesses. */
  distance: number;
  /** Parts of the cloth this near each other (m) are listed in `near`. */
  reach: number;
  /**
   * Points with the triangles near them, and pairs of edges near each other (two numbers per pair; the counts are numbers in use).
   * `builtAt`: where each particle was when it was last looked up; `moved`: 1 for those being looked up now.
   */
  near: {
    points: Int32Array; pointCount: number; edges: Int32Array; edgeCount: number; builtAt: Float64Array; moved: Uint8Array;
    pointGrid: CellGrid; triangleGrid: CellGrid; edgeGrid: CellGrid;
  };
  cellSize: number;
  /** Start of each hash bucket in `entries` (table size + 1). */
  cellStart: Uint32Array;
  /** Triangle offsets (3 × triangle index) sorted by bucket; grows when needed. */
  entries: Uint32Array;
  /** Scratch: the grid cells each triangle covers (lowest x, y, z then highest; six per triangle). */
  boxes: Int32Array;
  /** Scratch: the particle whose neighbourhood each particle was last marked in. */
  mark: Int32Array;
  edges: MeshEdges;
  /** 1 for particles that contact with other cloth has just moved. */
  touched: Uint8Array;
  /** 1 for particles where cloth passes through cloth just now. */
  tangled: Uint8Array;
  /** Whether any were when last looked for. */
  isTangled: boolean;
  /** Whether the hanging cloth has been free of crossings yet. Firm contact keeps apart what is apart; it would hold tangled layers on the wrong side. */
  isFirm: boolean;
  /** Scratch: each triangle's plane (normal × twice its area, then its offset along it). */
  planes: Float64Array;
};
