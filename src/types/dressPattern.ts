import type { z } from "zod";
import type { dressDesignSchema } from "@/lib/dress/schema/dressDesignSchema";
import type { Dart } from "@/types/dress";
import type { OutlineSegment, Point } from "@/types/pattern";

/** The design choices the engine drafts today (a subset of SPEC §6.1 DesignSpec, same value names). */
export type DressDesign = z.infer<typeof dressDesignSchema>;

/** What an edge of a piece is, which decides its seam allowance (adaptations.md §5). */
export type EdgeKind = "seam" | "enclosed" | "armhole" | "hem" | "fold" | "zip" | "dart";

/** One edge segment of a nett seam line. Segments sharing an `edgeId` form one sewn edge. */
export type PatternSegment = OutlineSegment & { edge: EdgeKind; edgeId?: string };

export type DressPieceId = "bodice_back" | "bodice_front" | "skirt_back" | "skirt_front" | "sleeve" | "waistband";

export type DressPiece = {
  id: DressPieceId;
  cutQty: number;
  cutOnFold: boolean;
  start: Point;
  outline: PatternSegment[];
  darts: Dart[];
  grainline: { from: Point; to: Point };
  /** Hem allowance for this piece's hem edges, in mm. */
  hemAllowance: number;
  /** Cut line (seam line + allowance per edge), filled by addCutLine. */
  cutLine: Point[];
};

/** Two edges sewn together: |len(a) − len(b) − intendedEase| ≤ tolerance (SPEC §8). */
export type SeamPair = { a: string; b: string; intendedEase_mm: number; tolerance_mm: number };

/**
 * A balance mark: a short cut into the seam allowance. `at` is on the seam line, `normal` points outward,
 * `distance_mm` is measured along the edge from its top (waist) end, so partners must have equal distances.
 */
export type Notch = {
  pieceId: DressPieceId;
  edgeId: string;
  partnerEdgeId: string;
  distance_mm: number;
  intendedEase_mm?: number;
  count?: 1 | 2;
  at: Point;
  normal: Point;
  allowance_mm: number;
};

export type DressPattern = { pieces: DressPiece[]; seams: SeamPair[]; notches: Notch[] };

export type PatternCheck =
  | "closed_outline"
  | "cut_line"
  | "dart_legs"
  | "seam_pair"
  | "grainline"
  | "notch_pair"
  | "hip_ease"
  | "sleeve_cap_ease"
  | "bicep_ease"
  | "sleeve_wrist_opening"
  | "fabric_width";

export type PatternCheckResult = {
  check: PatternCheck;
  severity: "error" | "warning";
  /** Piece ID, or "a ↔ b" for a seam pair. */
  subject: string;
  passed: boolean;
  measured_mm?: number;
};

/** The engine either drafts the design or refuses it with reasons (CLAUDE rule 6). */
export type AssembleResult =
  | { status: "ok"; pattern: DressPattern; checks: PatternCheckResult[] }
  | { status: "unsupported"; reasons: string[] };
