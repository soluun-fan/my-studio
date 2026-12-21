/** The seam list in the Object Browser's Sewing tab (C4/C5): every seam, both sides' lengths, unpick and sew again. */
export const seamListText = {
  intro: "Every seam with both sides' lengths. A seam an edit has put more than {tolerance} off the draft shows in the warning colour.",
  names: {
    shoulder: "Shoulder seam", side: "Side seam", armhole: "Sleeve into armhole", raglan: "Raglan seam", underarm: "Sleeve seam", inseam: "Inseam",
    crotch: "Crotch seam", neckband: "Neckband to neckline", armholeBand: "Armhole band", waistband: "Waistband", cuff: "Cuff to sleeve", bandJoin: "Band join", other: "Seam",
  },
  bands: { neckband: "neckband", armholeBand: "armhole band", waistband: "waistband", cuff: "cuff" },
  places: { left: "left", right: "right", front: "front", back: "back" },
  fits: { matched: "matched", eased: "eased in", stretched: "stretched", gathered: "gathered" },
  lengths: "{a} / {b} cm",
  off: "{off} cm off the draft",
  difference: "difference {d} cm",
  byHand: "Seam {n} (sewn by hand)",
  unpick: "Unpick",
  restore: "Sew again",
  unpicked: "unpicked",
  measuring: "Measuring the seams…",
  failed: "Could not measure the seams. Edit the pattern to try again.",
};
