import type { FabricId, FabricPreset } from "./fabric";
import type { GarmentPart, MannequinSettings } from "./garment3d";
import type { GarmentSpec } from "./pattern";
import type { BandStay, InternalMesh, MeshFold, StayLengths } from "./construction";

/** One garment to drape: everything its shape on the mannequin depends on (colour does not). */
export type DrapeRequest = { spec: GarmentSpec; fabric: FabricId; mannequin: MannequinSettings; construction?: "ruffle" };

/** A draped piece as sent to the browser: plain number lists (x, y, z in metres; uv in metres of fabric). */
export type DrapedPart = Pick<GarmentPart, "key" | "pieceId" | "finish" | "offset"> & {
  position: number[];
  /** The same points laid flat as the pattern piece, for the separated view. */
  flat: number[];
  uv: number[];
  /** How tight the cloth is at each point: 0 as cut, 1 stretched round the body by 10% or more. */
  tightness: number[];
  index: number[];
  stitches: number[][];
  patternLines: { points: number[]; isCut: boolean }[];
};

export type DrapedGarment = { parts: DrapedPart[] };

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
  /** 1 for particles of a band with elastic inside, which holds the garment up by its own pull. */
  isElastic?: Uint8Array;
  /** Stitches inside a piece remain constraints: welding them would collapse the dart intake. */
  stitches?: SeamThreads;
  folds?: MeshFold[];
  /** Optional per-triangle reinforcement; absent triangles use the selected fabric. */
  stays?: (BandStay | undefined)[];
};

/** A hinge: two triangles sharing the edge (a, b), with opposite corners c and d. */
export type DrapeHinges = { a: Uint32Array; b: Uint32Array; c: Uint32Array; d: Uint32Array; compliance: Float64Array; restAngle?: Float64Array };

/**
 * In-plane constraints, one set per triangle (strain based dynamics, Müller et al. 2014): stretch across the grain
 * (u = pattern x: weft, knit courses), along it (v = pattern y: warp, wales) and shear between the two, each with its
 * own stiffness, so cloth can shear onto a curved body while hardly stretching.
 */
export type GrainConstraints = {
  triangles: Uint32Array;
  /** Inverse of each triangle's flat edge matrix [p1 − p0, p2 − p0] (2 × 2, row major, four per triangle). */
  restInverse: Float64Array;
  /** Compliance (m/N) of the weft, warp and shear constraints, three per triangle. */
  compliance: Float64Array;
  /** Weft stretch, warp stretch and shear in the starting arrangement: sewing eases these to 1, 1 and 0. */
  start: Float64Array;
  /** Longest weft and warp stretch (×), two per triangle. */
  limit: Float64Array;
  /** Triangles from the top of the garment down: the order the stretch limit sweeps in. */
  limitOrder: Uint32Array;
};

/** Each particle's tie to the top of the garment: its anchor particle, path length through the flat cloth, and that path's length as arranged. */
export type DrapeTethers = { anchor: Uint32Array; rest: Float64Array; start: Float64Array };

/** Every edge of a mesh: its ends and the triangles beside it (offsets into the triangle list, two per edge, −1 for none). */
export type MeshEdges = { a: Uint32Array; b: Uint32Array; beside: Int32Array };

/**
 * Cloth-on-cloth contact: each particle's mesh neighbourhood (`ringStart`/`ringList`, never tested: it touches the
 * particle through the cloth) and the spatial hash of triangles, rebuilt every substep in these reused buffers.
 */
export type SelfContact = {
  ringStart: Uint32Array;
  ringList: Uint32Array;
  /** How many of each row are direct neighbours; they come first. */
  ringNearest: Uint32Array;
  /** Closest a point may come to another part of the cloth (m): about two fabric thicknesses. */
  distance: number;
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
  /** 1 for particles where cloth passes through cloth just now. */
  tangled: Uint8Array;
  /** Whether any were when last looked for. */
  isTangled: boolean;
  /** Scratch: each triangle's plane (normal × twice its area, then its offset along it). */
  planes: Float64Array;
};

/** Sewing threads: point a[i] is sewn to point b[i]. */
export type SeamThreads = { a: Uint32Array; b: Uint32Array };

export type DrapeState = {
  positions: Float64Array;
  previous: Float64Array;
  /** How each particle moved in the last substep. */
  moved: Float64Array;
  inverseMass: Float64Array;
  isBodice: Uint8Array;
  grain: GrainConstraints;
  /** How many times harder than the cloth's usual friction each particle holds on to the body (elastic bands). */
  grip: Float64Array;
  tethers: DrapeTethers;
  /** Where each particle was when the substep began, and its mean step lately: as a vector (`drift`) and in length (`pace`). */
  chatter: { last: Float64Array; drift: Float64Array; pace: Float64Array };
  hinges: DrapeHinges;
  contact: SelfContact;
  fabric: FabricPreset;
  /** Threads still pulling loose pieces together, and how long (m) each was at the start and is now; null once sewn. */
  threads: (SeamThreads & { start: Float64Array; reach: Float64Array; /** How long (s) they take to close. */ seconds: number }) | null;
  /** Closed internal stitches, retained after exterior seams are welded. */
  stitches?: DrapeState["threads"];
  stays?: StayLengths;
  /** Share of gravity that acts. */
  weight: number;
  /** Simulated seconds so far. */
  elapsed: number;
};

/** A flat piece's sampled outline (m, pattern coordinates) and which outline points belong to each named edge. */
export type PanelOutline = { key: string; boundary: { x: number; y: number }[]; edges: Record<string, number[]>; internal?: InternalMesh };

/** Two edges sewn together point for point, each given as [panel key, edge name] in matching direction. */
export type SeamLink = { a: [string, string]; b: [string, string] };

/** A meshed flat piece: its points (m, pattern coordinates), triangles over them, and the cloth particle of each point. */
export type MeshedPanel = { key: string; points: { x: number; y: number }[]; triangles: Uint32Array; particleOf: Uint32Array };
