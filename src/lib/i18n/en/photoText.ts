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
  note: "Uran’s AI reads the cut (fit, neckline, sleeve and length) from your picture, then drafts the knit pattern (tee, dress, skirt or trousers) from your measurements. Your picture is only used to make your pattern and is not stored.",
  notTee:
    "This doesn’t look like a garment Uran drafts yet (T-shirt, dress, skirt or trousers), so the pattern will be the closest tee.",
  openAnyway: "Open the closest tee",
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
