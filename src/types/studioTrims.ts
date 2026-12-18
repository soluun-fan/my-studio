import type { DraftedPattern } from "./pattern";
import type { PickedSegment } from "./outlineEdits";

export type TrimTab = "belts" | "ties" | "zippers" | "details";

/** Selection shared by the canvas and the step-by-step trim controls. */
export type TrimSelection = {
  pattern: DraftedPattern;
  edge: PickedSegment | null;
  pickEdge: (edge: PickedSegment | null) => void;
  seam: string | null;
  pickSeam: (id: string | null) => void;
};
