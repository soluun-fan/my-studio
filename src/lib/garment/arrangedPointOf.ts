import type { ArrangedPiece, ArrangementPointId } from "@/types/arrangement";

/** The arrangement point a piece is on (C6), whether stored as a plain id or with hand moves (D9); none when only moved. */
export function arrangedPointOf(value: ArrangementPointId | ArrangedPiece | undefined): ArrangementPointId | undefined {
  return typeof value === "string" ? value : value?.point;
}
