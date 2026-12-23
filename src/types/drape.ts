import type { SelfContact } from "./contact";
import type { ClothLayers, PieceContacts } from "./layers";
import type { FabricId, FabricPreset, FabricTuning } from "./fabric";
import type { GarmentPart, MannequinSettings } from "./garment3d";
import type { GarmentSpec } from "./pattern";
import type { ClothTrim } from "./trim";
import type { BandStay, InternalMesh, MeshFold, StayLengths } from "./construction";

/** One garment to drape: everything its shape on the mannequin depends on (colour does not). */
/** Garments the 3D preview can put under a top. */
export type UnderKind = "pants" | "skirt";

/** `under`: a garment worn underneath (trousers under a tee), draped first on the same body; this one goes on over it. */
/** A fabric for some pieces other than the garment's own, as CLO assigns a fabric to each pattern piece. */
export type PieceFabrics = Partial<Record<import("./freePiece").ClothPieceId, FabricId>>;

/** The garment's fabric (tuned or not) and, where they differ, its pieces'. */
export type GarmentFabrics = { main: FabricPreset; pieces?: PieceFabrics; /** Layers and extra contact thickness per piece (D3). */ contacts?: PieceContacts; /** Buttons and other trims that hold (G1). */ trims?: import("./drapeTrims").DrapeTrims };

/** `tuning`: the fabric's own physical properties, set in the Property Editor; `pieceFabrics`: pieces cut from another fabric. */
export type DrapeRequest = { spec: GarmentSpec; fabric: FabricId; tuning?: FabricTuning; pieceFabrics?: PieceFabrics; pieceContacts?: PieceContacts; mannequin: MannequinSettings; construction?: "ruffle"; under?: { spec: GarmentSpec; fabric: FabricId }; /** Garments worn underneath, innermost first (D12). */ outfit?: import("./outfit").OutfitGarment[]; /** D1, absent = normal. */ quality?: import("./quality").SimulationQuality; /** G1 / G2. */ trims?: import("./drapeTrims").DrapeTrims };

/** A draped piece as sent to the browser: plain number lists (x, y, z in metres; uv in metres of fabric). */
export type DrapedPart = Pick<GarmentPart, "key" | "pieceId" | "finish" | "offset"> & {
  position: number[];
  /** The same points laid flat as the pattern piece, for the separated view. */
  flat: number[];
  uv: number[];
  /** How tight the cloth is at each point: 0 as cut, 1 stretched round the body by 10% or more. */
  tightness: number[];
  fit?: ClothFit;
  index: number[];
  trim: ClothTrim;
  stitches: number[][];
  patternLines: { points: number[]; isCut: boolean }[];
};

/**
 * How the garment fits at each point, for the fit maps: stretch across the grain (round body, arm or leg; 0.05 is 5%), the larger
 * stretch of the two grains as a share of what the fabric allows (1 at its limit), and how hard the cloth presses on the body (Pa).
 */
export type ClothFit = { stretch: number[]; limit: number[]; pressure: number[]; /** Largest stretch any way (H1). */ strain: number[]; /** Largest membrane tension, N/m (H1). */ stress: number[] };

/** `under`: the pieces of the garment worn underneath, draped first. */
export type DrapedGarment = { parts: DrapedPart[]; under?: DrapedPart[]; /** Each outfit garment worn underneath, innermost first (D12). */ outfit?: DrapedPart[][]; /** C3, a few per seam. */ threads?: import("./drapedThread").DrapedThread[] };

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
  /** 1 for particles on a seam (shared by two pieces): the cloth folds freely along a seam line. */ isSeam: Uint8Array;
  /** 1 for particles of the rib neckband, which stretches far more easily than the body fabric. */ isRib: Uint8Array;
  /** Each particle's layer and extra contact thickness, when any piece has them (D3); absent, contact is as it always was. */ contactLayers?: ClothLayers;
  /** 1 for particles of a band with elastic inside, which holds the garment up by its own pull. */
  isElastic?: Uint8Array;
  /** Stitches inside a piece remain constraints: welding them would collapse the dart intake. */
  stitches?: SeamThreads;
  folds?: MeshFold[];
  /** Bending stiffness factor at each particle (strengthened pieces); absent is 1 everywhere. */
  stiffen?: Float64Array;
  /** Each particle's fabric (`cloth`, an index into `fabrics`) where pieces differ; absent, the whole garment is the state's fabric. */
  fabrics?: FabricPreset[];
  cloth?: Uint8Array;
  /** Optional per-triangle reinforcement; absent triangles use the selected fabric. */
  stays?: (BandStay | undefined)[];
  /** Garments worn underneath, already draped: cloth this one meets but never moves (points, then three ids per triangle). */
  worn?: WornCloth;
};

/** Finished cloth of garments worn underneath (m), held still while another garment is put on over it. */
export type WornCloth = { key: string; positions: Float64Array; triangles: Uint32Array; /** Outfits (D12): cloth put on over this stays outside it, as a higher layer (D3). */ isBelow?: boolean; /** Outfits (D-83): 1 for each point of a sleeve, carried with the arms while the garment over it is dressed (`wornArmSkin`); absent = none moves. */ onArm?: Uint8Array };

/** A hinge: two triangles sharing the edge (a, b), with opposite corners c and d. */
export type DrapeHinges = { a: Uint32Array; b: Uint32Array; c: Uint32Array; d: Uint32Array; compliance: Float64Array; restAngle?: Float64Array; /** Stiffness kept once buckled (J3), per hinge. */ buckle?: Float32Array };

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

/** Sewing threads: point a[i] is sewn to point b[i]. */
export type SeamThreads = { a: Uint32Array; b: Uint32Array };

export type DrapeState = {
  positions: Float64Array;
  /** While set, the body's push on each particle is added up here (m, x y z per particle), to read how hard the cloth presses on it. */
  load?: Float64Array;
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
  /** Share of gravity that acts; simulated seconds so far; pressure (Pa) on each grain triangle, pieces with pressure only (D7). */
  weight: number; elapsed: number; /** How long (simulated s) the cloth takes from the lengths it was laid out at to its own; `DRAPE_SEWING_SECONDS` when missing. */ drawSeconds?: number; pressure?: Float32Array; /** E1: firm contact looks for crossings at a substep's end (`lookForCrossings`); set for hand-posed legs. */ crossingsAtEnd?: boolean;
  /** Static and kinetic friction per particle (μ, J4; absent: 0.35 for all); elastic edges (D5); tacks and kept pins (D8). */
  friction?: { static: Float32Array; kinetic: Float32Array }; elastic?: import("./layers").ElasticChain; tacks?: import("./layers").TackChain;
  /** Bending passes, then stretch and shear passes, per substep (1 when absent; λ carried between passes, XPBD). */
  bendPasses?: number; grainPasses?: number; /** Solidified pieces (D2), each kept to its own shape. */ solids?: import("./solid").SolidPiece[]; /** Belts tied over it. */ belts?: import("./belt3d").TautBelt[];
};

/** A flat piece's sampled outline (m, pattern coordinates) and which outline points belong to each named edge. */
export type PanelOutline = { key: string; boundary: { x: number; y: number }[]; edges: Record<string, number[]>; internal?: InternalMesh };

/** Two edges sewn together point for point, each given as [panel key, edge name] in matching direction. */
export type SeamLink = { a: [string, string]; b: [string, string] };

/** A meshed flat piece: its points (m, pattern coordinates), triangles over them, and the cloth particle of each point. */
export type MeshedPanel = { key: string; points: { x: number; y: number }[]; triangles: Uint32Array; particleOf: Uint32Array };
