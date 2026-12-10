import type { Point } from "@/types/pattern";

export type AdultDeelMeasurements = {
  chest: number;
  waist: number;
  hip: number;
  shoulder: number;
  backLength: number;
  garmentLength: number;
  sleeveLength: number;
  upperArm: number;
  wrist: number;
  neck: number;
};

export type AdultDeelPieceId = "back" | "front" | "sleeve" | "collar" | "cuff" | "cuffFacing" | "facing";

export type AdultDeelPiece = {
  id: AdultDeelPieceId;
  label: string;
  cutNote: string;
  points: Point[];
  cutPoints: Point[];
  x: number;
  y: number;
  width: number;
  height: number;
  grainline: { from: Point; to: Point };
  foldEdge?: { from: Point; to: Point };
};

export type AdultDeelDraft = {
  pieces: AdultDeelPiece[];
  width: number;
  height: number;
  seamAllowance: number;
  overlap: number;
};
