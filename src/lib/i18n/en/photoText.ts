/** Home page "photo → pattern" card: upload a garment photo or describe it and open the drafted pattern. */
export const photoText = {
  tabs: { photo: "Photo", describe: "Describe" },
  drop: "Drop a photo or a screenshot here",
  dropHint: "or click to choose · JPG, PNG or WebP · you can also paste (Ctrl/Cmd + V)",
  remove: "Remove photo",
  describeLabel: "Describe the garment",
  describePlaceholder: "e.g. oversized long-sleeve crew-neck tee · A-line midi skirt · straight trousers",
  submit: "Make my pattern",
  reading: "Reading your garment…",
  opening: "Opening your pattern…",
  examples: "Try an example:",
  note: "Uran’s AI reads the cut (fit, neckline, sleeve and length) and the cloth (fabric and print) from your picture, and the colours are measured from it; then Uran drafts the pattern (tee, dress, skirt, trousers or deel) from your measurements and drapes it in 3D. Your picture is only used to make your pattern: it is not stored on our server, only kept in this browser tab to show beside the result.",
  notTee:
    "This doesn’t look like a garment Uran drafts yet (T-shirt, dress, skirt, trousers or deel), so the pattern will be the closest tee.",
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
  errors: {
    decode: "This file can’t be opened as a picture. Try a JPG or PNG.",
    not_configured: "The photo-reading AI isn’t available right now. Try describing the garment in words.",
    bad_image: "We couldn’t read that picture. Try another uploaded photo.",
    bad_request: "Add a photo or a description first.",
    busy: "The AI is busy right now. Please try again in a minute.",
    refused: "The AI couldn’t read this picture. Try a photo where the garment is clearly visible.",
    unreadable: "The AI couldn’t read this picture. Try a clearer photo.",
    failed: "Something went wrong. Please try again.",
  },
};
