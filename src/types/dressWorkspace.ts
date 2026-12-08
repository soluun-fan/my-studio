/** Data the dress workspace's client panels need, computed on the server from the engine output (mm). */

export type WorkspaceBounds = { x: number; y: number; width: number; height: number };

export type WorkspaceEdge = {
  edgeId: string;
  label: string;
  length_mm: number;
  allowance_mm: number;
  /** The edge it is sewn to, when it is part of a seam pair. */
  partner?: { edgeId: string; label: string; length_mm: number; intendedEase_mm: number; passed: boolean };
};

export type WorkspacePiece = {
  id: string;
  name: string;
  /** 1-based index into the --piece-n colour tokens. */
  colourIndex: number;
  cutNote: string;
  /** Piece box on the sheet, in sheet mm (origin = top-left of the sheet). */
  bounds: WorkspaceBounds;
  area_cm2: number;
  dartCount: number;
  edges: WorkspaceEdge[];
};

export type WorkspaceSheet = { width_mm: number; height_mm: number };

export type WorkspaceStatus = {
  checksPassed: number;
  checksTotal: number;
  warnings: number;
  seamsMatched: number;
  seamsTotal: number;
};

export type LayerId = "colour" | "cut" | "seam" | "grain" | "labels" | "guides" | "points";

export type WorkspaceTool = "select" | "pan";
