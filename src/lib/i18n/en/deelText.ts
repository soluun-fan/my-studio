export const deelText = {
  title: "Traditional women's deel",
  lead: "Sleeve cut in one with the body, no shoulder seam: the simplest deel to draft without mistakes. Type your measurements and the pattern redraws.",
  measureDialog: {
    title: "Your measurements first",
    lead: "Your photo shows a deel. Every line of its pattern is calculated from these, so they come before the pattern.",
    leadNoPhoto: "Every line of the deel's pattern is calculated from these, so they come before the pattern.",
    height: { label: "Height", hint: "Sizes the 3D mannequin" },
    submit: "Draft my deel",
    needAll: "Fill in all five to draft the pattern.",
    later: "Neck and wrist keep the example values; change them on the left.",
  },
  measurementsTitle: "Measurements",
  optionsTitle: "Choices",
  unit: "cm",
  fields: {
    length: { label: "Deel length", hint: "From the bone at the back of the neck straight down to where the deel ends" },
    sleeve: { label: "Sleeve length", hint: "From the same neck bone, over the shoulder, to the base of the thumb" },
    bust: { label: "Bust", hint: "Under the arms, round the fullest part of the chest" },
    hip: { label: "Hip", hint: "Round the widest part of the seat" },
    neck: { label: "Neck", hint: "Round the bottom of the neck, where a necklace sits" },
    wrist: { label: "Wrist", hint: "Over the little round wrist bone" },
  },
  options: {
    fittedWaist: { label: "Fitted waist", hint: "1 cm in at the waist, for a slim waist under the sash" },
    bodyEase: { label: "Body ease (A–A1 = bust ÷ 4 + this)", hint: "3–6 cm" },
    hemFlare: { label: "Hem flare at the side", hint: "6–12 cm out from the side line" },
    sleeveEase: { label: "Sleeve room (С3)", hint: "Added to the wrist: sleeve end = wrist + С3, underarm = wrist + С3 + 5. 3–5 cm, 0 = the textbooks" },
    napeToWaist: { label: "Back neck to waist", hint: "Usually 40–43 cm" },
    waistToHip: { label: "Waist to hip", hint: "Usually 23–24 cm" },
  },
  blockTitle: "Base block: body and sleeve, ¼",
  blockNote:
    "This is the base block, not the pieces to cut. Trace the back, the outer front and the inner front from it separately: the back has no opening and takes the back neck; the front neck is 1 cm deeper than the back. Cutting on two folds needs fabric at least twice the sleeve length wide; on narrower fabric the sleeve is pieced and a gore is added to the skirt. Cuffs, facings, lining and fastenings are not part of this pattern.",
  collarTitle: "Stand collar, ½ (cut on fold)",
  piecesTitle: "Whole pieces: back, outer front, inner front, collar",
  piecesNote: "The cutting pieces traced off the block, with seam allowances; the download is true size (1:1). Shown in the chosen fabric colour.",
  labels: { centreFold: "centre fold", shoulderFold: "shoulder fold", waist: "waist", hip: "hip", collarFold: "fold", collarShoulder: "shoulder notch" },
  collarInfo:
    "Base {length} cm: exactly the neckline's sewing line, so it sews on without stretching or easing (the books' neck ÷ 2 = {textbook} cm). Height {back} cm at the back, {front} cm at the front end. Cut 2 (outer, inner) + 1 interfacing for the outer. Match the shoulder notch to the deel's shoulder fold and the fold to the back centre. No seam allowance shown here (1 cm).",
  legend: {
    cut: "Cutting line",
    enger: "Outer front opening (энгэр)",
    backNeck: "Back neck",
    guide: "Construction line",
  },
  checks: {
    allGood: "Every check passes.",
    sleeve_past_side: "The sleeve ends before the underarm. Check the sleeve length.",
    hip_ease: "Too tight at the hip (needs hip ÷ 4 + 1 cm), or the hip line is below the hem. Check hip and length.",
    enger_room: "The front opening curve crosses the centre line or dips below the underarm point. Check neck, bust and wrist.",
  },
  invalid: "Some entries are outside the usual range. The pattern shows the last valid entries.",
  noAllowance:
    "The textbooks cut on these lines and sew 1 cm in from the edge. They do not say whether the adult block already includes that 1 cm: check with a muslin.",
  source:
    "Method: school textbooks “Design and Technology IX” (p.25) and “Design Drawing and Technology XI” (p.97). Fitted waist and hip check: Oyunjargal Dash.",
  download: "Download SVG (1:1)",
  card: {
    label: "Traditional women's deel",
    description: "Sleeve cut in one with the body, front opening, stand collar. Draws its base block from your measurements.",
    chips: ["Woven", "Cut-in-one sleeve", "Base block"],
  },
};
