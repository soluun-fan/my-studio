/** The 2D window's internal line tool (B4) and its panel. */
export const internalLineText = {
  tool: "Internal line / shape",
  hint: "Click inside a piece to add points (Ctrl / Cmd + click: curve point). Click the last point again or press Enter to end a line; click the first point to close a shape. Backspace takes a point back, Esc drops it.",
  count: "{n} internal lines",
  picked: "Line {n} (picked)",
  pickHint: "Click a line to pick it; Delete removes it.",
  use: "Use",
  uses: { guide: "Guide", fold: "Fold line", cut: "Cut line" },
  useNote: { guide: "Drawn on the pattern only (pocket or stitch placement).", fold: "Folds the piece along the line in 3D, at the angle below.", cut: "Right-click the line, or use the buttons below: Cut makes two pieces; Cut & Sew makes them and sews them back along the cut." },
  remove: "Delete line",
  cut: "Cut",
  cutAndSew: "Cut & Sew",
  cutDone: "Cut into two pieces.",
  refusals: {
    "bad-request": "The cut could not be read.", "no-such-line": "That line no longer exists.",
    "linked-mirror": "This piece is a mirrored copy: cut its source instead.", "not-a-cut-line": "Set the line's use to Cut line first.",
    "closed-shape": "A closed shape can't cut a piece in two: draw an open line.", "not-a-drawn-piece": "Only pieces you drew can be cut for now.",
    "end-off-edge": "Both ends of the line must reach the piece's edge.", "ends-together": "The line's ends meet the edge at the same place.",
    "leaves-piece": "The line goes outside the piece.", "half-too-small": "One of the two parts would be too small.",
    "too-many-pieces": "The design already has as many drawn pieces as it can hold (24).",
  },
};
