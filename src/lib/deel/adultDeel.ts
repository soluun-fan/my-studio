import { offsetPolygon } from "@/lib/pattern/offsetPolygon";
import type { AdultDeelDraft, AdultDeelMeasurements } from "./adultDeelTypes";
import { ADULT_DEEL_CONFIG } from "./adultDeelConfig";
import { adultDeelGeometry } from "./adultDeelGeometry";
import { buildAdultDeelRawPieces } from "./buildAdultDeelRawPieces";

const { seamAllowance: SA, overlap: OVERLAP, gap: GAP } = ADULT_DEEL_CONFIG;

/** DECISION(D-33): visual-only concept; unverified proportions, not for cutting or sewing. */
export function draftAdultDeel(m: AdultDeelMeasurements): AdultDeelDraft {
  const chestWidth = m.chest / 4 + 5;
  const waistWidth = Math.max(m.waist / 4 + 5, chestWidth - 2);
  const hipWidth = Math.max(m.hip / 4 + 5, waistWidth);
  const hemWidth = Math.max(m.chest / 4 + 10, hipWidth + 3);
  const neckWidth = Math.max(7, m.neck / 8 + 1);
  const backNeckDepth = 2.5;
  const frontNeckDepth = Math.max(9, m.neck / 4);
  const shoulderX = Math.max(neckWidth + 3, m.shoulder / 2);
  const shoulderY = 3.5;
  const armholeY = Math.max(18, m.chest / 6 + 3);
  const waistY = Math.max(armholeY + 8, Math.min(m.backLength, m.garmentLength - 24));
  const hipY = Math.min(waistY + 18, m.garmentLength - 12);
  const collarLength = m.neck + 1;
  const collarHeight = 4.5;
  const cuffLength = m.wrist + 4;
  const cuffHeight = 9;
  const sleeveWidth = m.upperArm + 8;
  const sleeveHemWidth = Math.max(m.wrist + 4, sleeveWidth * 0.62);
  const sleeveCapHeight = 4.5;
  const sleeveBodyLength = Math.max(18, m.sleeveLength - sleeveCapHeight);

  const backUnderarm = { x: chestWidth, y: armholeY };
  const backArmCurve = adultDeelGeometry.sampleCubic(
    { x: shoulderX, y: shoulderY },
    { x: shoulderX + 1, y: armholeY * 0.38 },
    { x: chestWidth - 1, y: armholeY * 0.68 },
    backUnderarm,
  );
  const back = [
    { x: 0, y: backNeckDepth },
    ...adultDeelGeometry.sampleCubic(
      { x: 0, y: backNeckDepth },
      { x: neckWidth * 0.5, y: 0 },
      { x: neckWidth * 0.85, y: 0 },
      { x: neckWidth, y: 0 },
      8,
    ),
    { x: shoulderX, y: shoulderY },
    ...backArmCurve,
    { x: waistWidth, y: waistY },
    { x: hipWidth, y: hipY },
    { x: hemWidth, y: m.garmentLength },
    { x: 0, y: m.garmentLength },
  ];
  const frontUnderarm = { x: chestWidth, y: armholeY };
  const frontArmCurve = adultDeelGeometry.sampleCubic(
    { x: shoulderX, y: shoulderY },
    { x: shoulderX + 2, y: armholeY * 0.38 },
    { x: chestWidth - 2, y: armholeY * 0.68 },
    frontUnderarm,
  );
  const frontCenter = { x: -OVERLAP, y: m.garmentLength };
  const wrapCrossing = { x: chestWidth, y: armholeY + Math.max(5, m.chest * 0.08) };
  const wrapCurve = adultDeelGeometry.sampleCubic(frontCenter, { x: -OVERLAP, y: hipY }, { x: wrapCrossing.x, y: armholeY + 6 }, wrapCrossing, 10);
  const front = [
    { x: 0, y: frontNeckDepth },
    ...adultDeelGeometry.sampleCubic(
      { x: 0, y: frontNeckDepth },
      { x: neckWidth * 0.3, y: frontNeckDepth * 0.55 },
      { x: neckWidth * 0.72, y: 0 },
      { x: neckWidth, y: 0 },
      8,
    ),
    { x: shoulderX, y: shoulderY },
    ...frontArmCurve,
    { x: waistWidth, y: waistY },
    { x: hipWidth, y: hipY },
    { x: hemWidth, y: m.garmentLength },
    frontCenter,
    ...wrapCurve,
  ];
  const capLeft = { x: 0, y: sleeveCapHeight };
  const capTop = { x: sleeveWidth / 2, y: 0 };
  const capRight = { x: sleeveWidth, y: sleeveCapHeight };
  const sleeveCap = [
    ...adultDeelGeometry.sampleCubic(capLeft, { x: sleeveWidth * 0.18, y: 0.4 }, { x: sleeveWidth * 0.34, y: 0 }, capTop, 12),
    ...adultDeelGeometry.sampleCubic(capTop, { x: sleeveWidth * 0.66, y: 0 }, { x: sleeveWidth * 0.82, y: 0.4 }, capRight, 12),
  ];
  const sleeve = [
    capLeft,
    ...sleeveCap,
    { x: (sleeveWidth + sleeveHemWidth) / 2, y: sleeveCapHeight + sleeveBodyLength },
    { x: (sleeveWidth - sleeveHemWidth) / 2, y: sleeveCapHeight + sleeveBodyLength },
  ];
  const facingLength = adultDeelGeometry.polylineLength([{ x: 0, y: frontNeckDepth }, ...wrapCurve.slice().reverse()]);
  const raw = buildAdultDeelRawPieces({
    m,
    back,
    front,
    sleeve,
    backHem: hemWidth,
    frontHem: hemWidth,
    sleeveWidth,
    sleeveBodyLength,
    collarLength,
    collarHeight,
    cuffLength,
    cuffHeight,
    facingLength,
  });

  let rowX = 2;
  let trimX = 2;
  const trimY = m.garmentLength + GAP + 2;
  const pieces = raw.map((piece, index) => {
    const cutPoints = offsetPolygon(piece.points, piece.offsets);
    const seamBounds = adultDeelGeometry.polygonBounds(piece.points);
    const width = seamBounds.maxX - seamBounds.minX;
    const height = seamBounds.maxY - seamBounds.minY;
    const isTrim = index > 2;
    const x = (isTrim ? trimX : rowX) - seamBounds.minX;
    const y = (isTrim ? trimY : 2) - seamBounds.minY;
    if (isTrim) trimX += width + GAP;
    else rowX += width + GAP;
    return {
      id: piece.id,
      label: piece.label,
      cutNote: piece.cutNote,
      points: piece.points,
      cutPoints,
      x,
      y,
      width,
      height,
      grainline: piece.grainline,
      foldEdge: piece.foldEdge,
    };
  });

  const maxX = Math.max(...pieces.map((piece) => piece.x + piece.width));
  const maxY = Math.max(...pieces.map((piece) => piece.y + piece.height));
  return { pieces, width: maxX + 18, height: maxY + 16, seamAllowance: SA, overlap: OVERLAP };
}
