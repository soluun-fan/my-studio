import type { Point } from "@/types/pattern";
import type { AdultDeelMeasurements, AdultDeelPieceId } from "./adultDeelTypes";
import { ADULT_DEEL_CONFIG } from "./adultDeelConfig";

type RawPiece = {
  id: AdultDeelPieceId;
  label: string;
  cutNote: string;
  points: Point[];
  offsets: number[];
  grainline: { from: Point; to: Point };
  foldEdge?: { from: Point; to: Point };
};

type AdultDeelPieceInputs = {
  m: AdultDeelMeasurements;
  back: Point[];
  front: Point[];
  sleeve: Point[];
  backHem: number;
  frontHem: number;
  sleeveWidth: number;
  sleeveBodyLength: number;
  collarLength: number;
  collarHeight: number;
  cuffLength: number;
  cuffHeight: number;
  facingLength: number;
};

function makePiece(
  id: AdultDeelPieceId,
  label: string,
  cutNote: string,
  points: Point[],
  offsets: number[],
  grainline: RawPiece["grainline"],
  foldEdge?: RawPiece["foldEdge"],
): RawPiece {
  return { id, label, cutNote, points, offsets, grainline, foldEdge };
}

export function buildAdultDeelRawPieces({
  m,
  back,
  front,
  sleeve,
  backHem,
  frontHem,
  sleeveWidth,
  sleeveBodyLength,
  collarLength,
  collarHeight,
  cuffLength,
  cuffHeight,
  facingLength,
}: AdultDeelPieceInputs): RawPiece[] {
  const SA = ADULT_DEEL_CONFIG.seamAllowance;
  const allEdges = (points: Point[]) => Array.from({ length: points.length }, () => SA);
  const backFold = back.find((point) => point.x === 0 && point.y === m.garmentLength);
  return [
    makePiece(
      "back",
      "Back body",
      "Cut 1 on fold",
      back,
      allEdges(back).map((offset, index) => (index === back.length - 1 ? 0 : offset)),
      { from: { x: backHem * 0.68, y: 20 }, to: { x: backHem * 0.68, y: m.garmentLength - 10 } },
      backFold ? { from: { x: 0, y: 0 }, to: backFold } : undefined,
    ),
    makePiece(
      "front",
      "Wrap front",
      "Cut 2 mirrored",
      front,
      allEdges(front),
      { from: { x: frontHem * 0.62, y: 20 }, to: { x: frontHem * 0.62, y: m.garmentLength - 10 } },
    ),
    makePiece(
      "sleeve",
      "Sleeve",
      "Cut 2, one per side",
      sleeve,
      allEdges(sleeve),
      {
        from: { x: sleeveWidth / 2, y: 8 },
        to: { x: sleeveWidth / 2, y: sleeveBodyLength + 2 },
      },
    ),
    makePiece(
      "collar",
      "Standing collar",
      "Cut 2",
      [
        { x: 0, y: 0 },
        { x: collarLength, y: 0 },
        { x: collarLength, y: collarHeight },
        { x: 0, y: collarHeight },
      ],
      [SA, SA, SA, SA],
      { from: { x: 4, y: collarHeight / 2 }, to: { x: collarLength - 4, y: collarHeight / 2 } },
    ),
    makePiece(
      "cuff",
      "Cuff",
      "Cut 2",
      [
        { x: 0, y: 0 },
        { x: cuffLength, y: 0 },
        { x: cuffLength, y: cuffHeight },
        { x: 0, y: cuffHeight },
      ],
      [SA, SA, SA, SA],
      { from: { x: cuffLength / 2, y: 1 }, to: { x: cuffLength / 2, y: cuffHeight - 1 } },
    ),
    makePiece(
      "cuffFacing",
      "Sleeve-end facing",
      "Prototype only",
      [
        { x: 0, y: 0 },
        { x: cuffLength, y: 0 },
        { x: cuffLength, y: cuffHeight / 2 },
        { x: 0, y: cuffHeight / 2 },
      ],
      [SA, SA, SA, SA],
      { from: { x: 4, y: cuffHeight / 4 }, to: { x: cuffLength - 4, y: cuffHeight / 4 } },
    ),
    makePiece(
      "facing",
      "Front facing",
      "Cut 2 mirrored",
      [
        { x: 0, y: 0 },
        { x: facingLength, y: 0 },
        { x: facingLength, y: 5 },
        { x: 0, y: 5 },
      ],
      [SA, SA, SA, SA],
      { from: { x: 4, y: 2.5 }, to: { x: facingLength - 4, y: 2.5 } },
    ),
  ];
}
