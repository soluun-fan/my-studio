/**
 * Limits of buttons and buttonholes (G1). Shirt buttons are about 10–12 mm, coat buttons 20–30 mm; a buttonhole is the button's
 * width plus its thickness, about 3 mm (`holeEase`), so a new hole fits its button.
 */
export const BUTTON = {
  sizeMm: { min: 8, max: 40, first: 12 },
  holeLengthMm: { min: 8, max: 46 },
  holeEase: 3,
  colour: "#f4f1ea",
};
