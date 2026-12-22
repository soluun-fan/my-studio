import { finishPiece } from "@/lib/pattern/finishPiece";
import { layoutPieces } from "@/lib/pattern/layoutPieces";
import type { AddedPart, PartEdge, PartShape } from "@/types/addedPart";
import type { DraftedPattern, GarmentSpec, PatternPiece } from "@/types/pattern";
import { draftEdgePart } from "./draftEdgePart";
import { draftPatchPart } from "./draftPatchPart";
import { partEdgePieces } from "./partEdgePieces";
import { partLookOf } from "./partLookOf";
import { partShapes } from "./partShapes";
import { draftOrnamentStrip } from "@/lib/ornaments/draftOrnamentStrip";
import { draftRibbonPart } from "@/lib/ornaments/draftRibbonPart";

/** A part's piece; ornaments' bias strips (D-73) already hold their turns, so take no seam allowance. */
function draftOf(part: AddedPart, shape: PartShape, allowance: number): PatternPiece {
  if (shape.kind === "edge") return finishPiece(draftEdgePart(part, shape, partLookOf(part)), allowance);
  if (shape.kind === "binding" || shape.kind === "knots") return finishPiece(draftOrnamentStrip(part.id, part.name, shape, partLookOf(part)), 0);
  const look = part.kind === "patch" ? part.look : undefined;
  return finishPiece(look === "bow" || look === "ribbonTie" ? draftRibbonPart({ ...part, look }, shape) : draftPatchPart({ ...part, look }, shape), allowance);
}

/** A patch's place drawn on the piece it is sewn to, as dashed guides; one wholly on the mirrored half is drawn on the half that is cut. */
function withGuide(piece: PatternPiece, shape: PartShape): PatternPiece {
  if (shape.kind !== "patch" || shape.piece !== piece.id) return piece;
  const isMirrored = piece.cut === "fold" && shape.right <= 0;
  const [left, right] = isMirrored ? [-shape.right, -shape.left] : [Math.max(shape.left, piece.cut === "fold" ? 0 : shape.left), shape.right];
  const corners = [{ x: left, y: shape.top }, { x: right, y: shape.top }, { x: right, y: shape.bottom }, { x: left, y: shape.bottom }];
  return { ...piece, guides: [...(piece.guides ?? []), ...corners.map((from, k) => ({ from, to: corners[(k + 1) % 4], mark: "place" as const }))] };
}

/** The pattern with its generated parts (`GarmentSpec.addedParts`) drafted under it on the sheet. A hem a part is sewn to is a seam then: cut with the seam allowance, not turned up. */
export function withPartPieces(pattern: DraftedPattern, spec: GarmentSpec): DraftedPattern {
  const shapes = partShapes(spec, pattern);
  if (!shapes.size) return pattern;
  const parts = (spec.addedParts ?? []).flatMap((part) => { const shape = shapes.get(part.id); return shape ? [draftOf(part, shape, spec.style.seamAllowance)] : []; });
  const sheet = layoutPieces(parts);
  parts.forEach((piece) => { piece.origin = { x: piece.origin.x, y: piece.origin.y + pattern.height }; });
  const taken = new Set([...shapes.values()].flatMap((shape) => (shape.kind === "edge" ? [shape.on] : [])));
  const sewn = new Set((["hem", "sleeveHem"] as PartEdge[]).filter((edge) => taken.has(edge)).flatMap((edge) => partEdgePieces(pattern, edge).pieces.map(({ id }) => id)));
  const pieces = pattern.pieces.map((piece) => {
    const opened = sewn.has(piece.id) && piece.outline.some(({ isHem }) => isHem)
      ? { ...finishPiece({ ...piece, outline: piece.outline.map((segment) => (segment.isHem ? { ...segment, isHem: false, edge: segment.edge ?? "hem" } : segment)) }, piece.allowance), origin: piece.origin }
      : piece;
    return [...shapes.values()].reduce(withGuide, opened);
  });
  return { ...pattern, pieces: [...pieces, ...parts], width: Math.max(pattern.width, sheet.width), height: pattern.height + sheet.height };
}
