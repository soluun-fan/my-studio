/** Home page "photo → pattern" card: upload a garment photo or describe it and open the drafted pattern. */
export const photoText = {
  tabs: { photo: "Photo", describe: "Describe" },
  drop: "Drop a photo or a screenshot here",
  dropHint: "or click to choose · JPG, PNG or WebP · you can also paste (Ctrl/Cmd + V)",
  remove: "Remove photo",
  previewAlt: "The T-shirt photo you added",
  describeLabel: "Describe the garment",
  describePlaceholder: "e.g. oversized long-sleeve crew-neck tee · A-line midi skirt · straight trousers",
  submit: "Make my pattern",
  reading: "Reading your garment…",
  opening: "Opening your pattern…",
  examples: "Try an example:",
  notTee:
    "This doesn’t look like a garment Uran drafts yet (T-shirt, dress, skirt or trousers), so the pattern will be the closest tee.",
  openAnyway: "Open the closest tee",
  reference: {
    title: "Your photo",
    alt: "The photo the garment was read from",
    hide: "Hide photo",
    show: "Show photo",
    undrafted: "Seen in the photo but not drafted yet:",
    details: {
      hood: "hood", collar: "collar", buttons: "buttons", zip: "zip", pockets: "pockets", cuffs: "cuffs", pleats: "pleats",
      ruffles: "ruffles", wrap: "wrap front", sleeveless: "no sleeves", asymmetric: "asymmetric cut", belt: "belt or sash",
    },
  },
  review: {
    title: "Photo reading",
    tapToChange: "Tap a choice to change it.",
    dragHint: "Drag the hem and sleeve end on the photo to set the lengths.",
    dragHem: "Drag to where the hem is",
    dragSleeve: "Drag to where the sleeve ends",
    hem: "hem",
    /** The fabrics the card offers, named by how they feel. */
    feels: { jersey: "Stretchy knit", poplin: "Crisp cotton", denim: "Denim", chiffon: "Soft and flowy", wool: "Thick wool" },
    /** The prints a cloth can be read in (`FABRIC_PRINTS`). */
    prints: { plain: "Plain", stripes: "Stripes", pinstripe: "Pinstripe", gingham: "Gingham", tartan: "Tartan", dots: "Dots", meander: "Meander" },
    toCheck: "{count} to check",
    /** What the photo did not show clearly, asked one at a time (D-70). */
    questions: {
      fit: "How close to the body is it?", neckline: "What shape is the neckline?", skirt: "How is the skirt cut?", sleeve: "Is this the sleeve length?", length: "Is this the length?",
      fabric: "How does the cloth feel?", print: "Which pattern is on the cloth?", belt: "Is there a belt, and how wide?",
    },
    questionsLeft: "{count} left",
    ourGuess: "Our guess is first. Tap the right answer.",
    orDrag: "Tap if right, or drag its line on the photo.",
    noPerson: "Nobody is wearing it, so lengths are estimated",
    poorPose: "Stand straight, facing the camera, for measured lengths",
    confidence: { high: "Sure", medium: "Fairly sure", low: "Not sure" },
    fields: { fit: "Fit", neckline: "Neckline", skirt: "Skirt", sleeve: "Sleeve", length: "Length", fabric: "Fabric", print: "Print", belt: "Belt" },
    notes: { measured: "measured from the photo", detected: "seen in the photo", estimated: "estimated from the garment type", guessed: "not visible, guessed" },
  },
  /** The studio's own photo opening (plan P3): File › Open photo…, or a photo dropped on the studio. */
  studioImport: {
    open: "Open photo…",
    drop: "Drop the photo to make its garment",
    cancel: "Cancel",
    close: "Close",
    noReader: "Photo reading isn’t available right now. Pick the style by hand in the Style tab.",
  },
  errors: {
    decode: "This file can’t be opened as a picture. Try a JPG or PNG.",
    not_configured: "Photo reading isn’t available right now. Try describing the garment in words.",
    bad_image: "We couldn’t read that picture. Try another uploaded photo.",
    bad_request: "Add a photo or a description first.",
    busy: "The studio is busy right now. Please try again in a minute.",
    refused: "We couldn’t read this picture. Try a photo where the garment is clearly visible.",
    unreadable: "We couldn’t read this picture. Try a clearer photo.",
    failed: "Something went wrong. Please try again.",
  },
};
