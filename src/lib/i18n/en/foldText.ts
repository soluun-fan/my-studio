/** Fold angle and strength on a seam or a fold line (D4, CLO's Custom Angle / Turned seams and Uniform / Variable folds). */
export const foldText = {
  seamType: "Seam type",
  types: { turned: "Turned", fold: "Fold angle", flat: "Flat" },
  typeNote: { turned: "Both layers pressed together, as an ordinary seam.", fold: "The cloth across the seam holds the angle below.", flat: "Butted edge to edge." },
  angle: "Fold angle",
  angleNote: "180° lies flat; towards 0° folds to the pattern's face, towards 360° to its back.",
  strength: "Fold strength",
  mode: "Mode",
  modes: { uniform: "Uniform", variable: "Variable" },
  variableNote: "Full angle at the {end} end, fading to flat at the other.",
  ends: { start: "first", end: "last" },
  swap: "Swap ends",
};
