import type { GarmentSpec, PieceId, Point } from "@/types/pattern";

/** How far (cm) each point of a piece was moved by hand, by point name: drafted points and added ones (`<segment>+<n>`) alike. */
export function pieceOffsetsOf(spec: GarmentSpec, piece: PieceId): Record<string, Point> {
  const offsets: Record<string, Point> = { ...spec.pointMoves?.[piece] };
  for (const [segment, points] of Object.entries(spec.outlineEdits?.[piece]?.added ?? {})) {
    points.forEach(({ by }, k) => { offsets[`${segment}+${k}`] = by; });
  }
  return offsets;
}
