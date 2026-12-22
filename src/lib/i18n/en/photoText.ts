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
    undrafted: "We saw this in the photo but can’t make it on this garment: {list}. It is left out of the pattern.",
    copy: {
      start: "Copy a decoration",
      cancel: "Stop copying",
      hint: "Drag a box round a decoration on the photo: it is cut out and put on the garment at the same place. Move, size or remove it on the pattern.",
      none: "Couldn’t place it: this garment has no piece there, or the design already holds as many pictures as it can (40).",
    },
    /** Decorations copied from the photo (D-82), named on the pattern and the graphic panel. */
    decorations: { applique: "Appliqué", embroidery: "Embroidery", beading: "Beading", lace: "Lace motif", badge: "Badge", flower: "Fabric flower", bow: "Bow", brooch: "Brooch", panel: "Print panel", other: "Decoration" },
    /** The mark on the pattern: where the decoration is sewn or placed; on one of a pair, which one. */
    deelPlace: { front: "front", back: "back", left: "wearer's left", right: "wearer's right" },
    placeMark: "{name}: place here", leftOnly: "left piece only", rightOnly: "right piece only", otherHalf: "on the other half, past the fold",
    details: {
      hood: "hood", collar: "collar", buttons: "buttons", zip: "zip", pockets: "pockets", cuffs: "cuffs", pleats: "pleats",
      ruffles: "ruffles", wrap: "wrap front", sleeveless: "no sleeves", asymmetric: "asymmetric cut", belt: "belt or sash", lapels: "tailored lapels (opened as a simplified jacket)", coat_length: "coat length (opened as a simplified jacket)",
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
    prints: { plain: "Plain", stripes: "Stripes", pinstripe: "Pinstripe", gingham: "Gingham", tartan: "Tartan", dots: "Dots", brocade: "Brocade", floral: "Florals", paisley: "Paisley", roundel: "Roundels", cloud: "Cloud scrolls", photo: "From the photo", meander: "Geometric" },
    parts: "Parts found",
    partsHint: "Tap one to pull it into shape on the 3D garment.",
    toCheck: "{count} to check",
    confirm: "Looks right",
    /** What the photo did not show clearly, asked one at a time (D-70). */
    questions: {
      fit: "How close to the body is it?", neckline: "What shape is the neckline?", skirt: "How is the skirt cut?", sleeve: "Is this the sleeve length?", length: "Is this the length?",
      fabric: "How does the cloth feel?", print: "Which pattern is on the cloth?", belt: "Is there a belt, and how wide?",
      trim: "Is the edging round the collar and hem another colour?", buttons: "Does it fasten with knot buttons?", cuff: "Are the sleeve ends finished in a cuff of another colour?",
      trimWidth: "How wide is the edging?", sashPattern: "What is on the sash?", beltKind: "What is worn at the waist?",
      lower: "Is this what is worn below it? Change it with Underneath on the 3D window.",
      motif: "Is there one ornament placed on it?",
    },
    /** Two readings of the photo disagreed: the two answers, and "not sure", which keeps the first. */
    eitherOr: "We can’t tell from the photo. Is it {a} or {b}?",
    notSure: "Not sure",
    questionsLeft: "{count} left",
    ourGuess: "Our guess is first. Tap the right answer.",
    orDrag: "Tap if right, or drag its line on the photo.",
    noPerson: "Nobody is wearing it, so lengths are estimated",
    poorPose: "Stand straight, facing the camera, for measured lengths",
    confidence: { high: "Sure", medium: "Fairly sure", low: "Not sure" },
    fields: { fit: "Fit", neckline: "Neckline", skirt: "Skirt", sleeve: "Sleeve", length: "Length", fabric: "Fabric", print: "Print", belt: "Belt", trim: "Edging", buttons: "Buttons", cuff: "Cuffs", trimWidth: "Edging width", sashPattern: "Sash", beltKind: "Belt kind", lower: "Bottoms", motif: "Ornament" },
    /** A deel's edging and knot buttons as the review names them. */
    trims: { none: "Same colour", contrast: "Another colour" },
    knots: { knots: "Knot buttons", none: "None" },
    cuffs: { plain: "Same colour", contrast: "Another colour" },
    trimWidths: { line: "Thin line", band: "Wide band", double: "Two lines" },
    motifs: { none: "None", chest_roundel: "Roundel on the chest", back_roundel: "Roundel on the back", hem_border: "Border along the hem", sleeve_bands: "Bands on the sleeves", badge: "Badge from the photo" },
    beltKinds: { sash: "Tied sash", leather: "Leather, buckle", plates: "Silver plates (мөнгөн бүс)", cord: "Cord, tassels", corset: "Corset belt" },
    sashPatterns: { plain: "Plain", brocade: "Brocade", embroidered: "Embroidered", striped: "Striped", khee: "Хээ (meander)" },
    /** What a photo showed worn below the top, put on under it in 3D (changed with the 3D Underneath picker). */
    lowers: { trousers: "Trousers", jeans: "Jeans", skirt: "Skirt", shorts: "Shorts", none: "None" },
    notes: { measured: "measured from the photo", detected: "seen in the photo", estimated: "estimated from the garment type", guessed: "not visible, guessed", split: "two readings of the photo disagreed" },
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
