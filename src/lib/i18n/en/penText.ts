/** The 3D pen and flatten (CLO's 3D Pen and Flatten), in the 3D window. */
export const penText = {
  tool: "3D pen: draw lines on the avatar, then flatten the regions they close into pattern pieces",
  title: "3D pen",
  hint: "Click points on the body. Close the line to make a region; flatten the regions to get pattern pieces.",
  status: "{points} points drawn · {loops} closed regions",
  close: "Close line",
  undoPoint: "Undo point",
  clear: "Clear all",
  mirror: "Mirror left and right",
  asymmetric: "The body is not quite symmetric there: the mirrored line misses it by more than 1 cm.",
  ease: "Ease (%)",
  flatten: "Flatten",
  preview: "Flattened region {n}",
  failed: "A region could not be cut: its line crosses itself or closes nothing.",
  bands: { shrunk: "Smaller than the body", true: "True (within 3 %)", stretched: "Stretched", overstretched: "Stretched too far (over 6 %)" },
  add: "Add to pattern",
  pieceName: "Flat {n}",
};
