import type { FabricPreset } from "./fabric";

/**
 * A garment ready to drape: particles (one per mesh point, welded across seams), triangles over them, and the flat
 * pattern shape of every triangle. Lengths are metres.
 */
export type DrapeMesh = {
  /** Start position of each particle (x, y, z). */
  positions: Float64Array;
  /** Particle ids, three per triangle. */
  triangles: Uint32Array;
  /** Flat pattern coordinates of each triangle's corners (x, y per corner, six per triangle): the cloth's rest shape. */
  corners: Float64Array;
  /** Fabric plies at each particle: 2 in turned-up hems and the folded neckband (heavier, stiffer). */
  layers: Float64Array;
  /** 1 for particles of the body panels (between arm and body below the underarm), 0 for sleeves. */
  isBodice: Uint8Array;
  /** 1 for particles on a seam (shared by two pieces): the cloth folds freely along a seam line. */
  isSeam: Uint8Array;
  /** 1 for particles of the rib neckband, which stretches far more easily than the body fabric. */
  isRib: Uint8Array;
};

/** A hinge: two triangles sharing the edge (a, b), with opposite corners c and d. */
export type DrapeHinges = { a: Uint32Array; b: Uint32Array; c: Uint32Array; d: Uint32Array; compliance: Float64Array };

export type DrapeState = {
  positions: Float64Array;
  previous: Float64Array;
  inverseMass: Float64Array;
  isBodice: Uint8Array;
  /** Distance constraints (triangle edges) at their flat lengths; `edgeA` is the end that started higher. */
  edgeA: Uint32Array;
  edgeB: Uint32Array;
  edgeRest: Float64Array;
  /** Edge lengths in the starting arrangement: rest lengths ease from these to the flat ones while the garment is sewn. */
  edgeStart: Float64Array;
  edgeCompliance: Float64Array;
  /** Longest each edge may get, as a multiple of its rest length (the fabric's limit; the rib's is higher). */
  edgeLimit: Float64Array;
  /** Edges from the top of the garment down (by their higher end at the start): the order the strain limit sweeps in. */
  limitOrder: Uint32Array;
  hinges: DrapeHinges;
  fabric: FabricPreset;
  /** Simulated seconds so far. */
  elapsed: number;
};

/** A flat piece's sampled outline (m, pattern coordinates) and which outline points belong to each named edge. */
export type PanelOutline = { key: string; boundary: { x: number; y: number }[]; edges: Record<string, number[]> };

/** Two edges sewn together point for point, each given as [panel key, edge name] in matching direction. */
export type SeamLink = { a: [string, string]; b: [string, string] };

/** A meshed flat piece: its points (m, pattern coordinates), triangles over them, and the cloth particle of each point. */
export type MeshedPanel = { key: string; points: { x: number; y: number }[]; triangles: Uint32Array; particleOf: Uint32Array };

/** A thread line glued to the cloth: each point is a weighted mix of three particles (its triangle's corners). */
export type StitchBinding = { line: import("three").Vector3[]; particles: Uint32Array; weights: Float64Array };
