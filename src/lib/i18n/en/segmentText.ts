/** The 2D edit tool's outline segments: dragging an edge, its length, typing an exact one. */
export const segmentText = {
  dragSegment: "{edge} of {piece}: drag to move the edge, click to type its length",
  panel: "{edge} of {piece}",
  length: "Length (cm)",
  lengthNote: "The end point slides along the edge; a point on the fold stays on it.",
  pickSegment: "Click an edge to see its length or type an exact one. Drag an edge or a point to reshape the piece.",
  unreachable: "That length cannot be reached by moving the end point.",
  edge: "Edge {n}",
  edges: { neck: "Neckline", shoulder: "Shoulder", armhole: "Armhole", side: "Side seam", hem: "Hem", fold: "Fold", waist: "Waist", top: "Top edge", crotch: "Crotch", inseam: "Inside leg" } as Record<string, string>,
};
