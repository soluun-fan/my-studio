export const deelText = {
  title: "Traditional women's deel",
  lead: "Sleeve cut in one with the body, no shoulder seam: the simplest deel to draft without mistakes. Type your measurements and the pattern redraws.",
  measurementsTitle: "Measurements",
  optionsTitle: "Choices",
  unit: "cm",
  fields: {
    length: { label: "Deel length", hint: "From the nape (where the neck meets the spine) down to the length you want" },
    sleeve: { label: "Sleeve length", hint: "From the nape, over the shoulder point, to the base of the thumb" },
    bust: { label: "Bust", hint: "Over the bust points and the shoulder blades, under the arms" },
    hip: { label: "Hip", hint: "Round the fullest part of the seat" },
    neck: { label: "Neck", hint: "Round the neck through the collarbone points and the base of the neck" },
    wrist: { label: "Wrist", hint: "Round the wrist over the wrist bone" },
  },
  options: {
    fittedWaist: { label: "Fitted waist", hint: "1 cm in at the waist, for a slim waist under the sash" },
    bodyEase: { label: "Body ease (A–A1 = bust ÷ 4 + this)", hint: "3–6 cm" },
    hemFlare: { label: "Hem flare at the side", hint: "6–12 cm out from the side line" },
    napeToWaist: { label: "Back neck to waist", hint: "Usually 40–43 cm" },
    waistToHip: { label: "Waist to hip", hint: "Usually 23–24 cm" },
  },
  blockTitle: "Base block: body and sleeve, ¼",
  blockNote:
    "This is the base block, not the pieces to cut. Trace the back, the outer front and the inner front from it separately: the back has no opening and takes the back neck; the front neck is 1 cm deeper than the back. Cutting on two folds needs fabric at least twice the sleeve length wide; on narrower fabric the sleeve is pieced and a gore is added to the skirt. Cuffs, facings, lining and fastenings are not part of this pattern.",
  collarTitle: "Stand collar, ½ (cut on fold)",
  labels: { centreFold: "centre fold", shoulderFold: "shoulder fold", waist: "waist", hip: "hip", collarFold: "fold" },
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
  source: "Method: school textbooks “Design and Technology IX” (p.25) and “Design Drawing and Technology XI” (p.97). Fitted waist and hip check: Oyunjargal Dash.",
  download: "Download SVG (1:1)",
  card: {
    label: "Traditional women's deel",
    description: "Sleeve cut in one with the body, front opening, stand collar. Draws its base block from your measurements.",
    chips: ["Woven", "Cut-in-one sleeve", "Base block"],
  },
};
