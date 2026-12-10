export const homeCatalogText = {
  library: {
    kicker: "Models",
    title: "The collection",
    lead: "Each Mongolian garment is drawn from a named drafting source. The first is the traditional women's deel.",
    deel: {
      name: "Traditional women's deel",
      sub: "adult, without shoulder seam",
      caption: "Quarter block, OYU method, bust 92 cm",
      rows: [
        { label: "Source", value: "Oyunjargal Dash, “Traditional Mongolian Women's Deel Pattern Making Method”" },
        { label: "Measurements", value: "length, sleeve, bust, hip, neck" },
        { label: "Pieces", value: "quarter block, stand collar" },
        { label: "Download", value: "1:1 SVG" },
      ],
      status: [
        { tone: "ok", label: "Source-backed draft", note: "A few readings are still being checked by a pattern-maker." },
        { tone: "warn", label: "Prototype", note: "The separate-piece version is for comparison only. Do not cut from it." },
        { tone: "muted", label: "3D", note: "In development." },
      ],
      open: "Open the deel pattern",
    },
    othersTitle: "Other garments",
    others: {
      tee: { name: "T-shirt", text: "Knit tee, three ready-made models, dressed on a 3D form.", status: "Ready" },
      studio: { name: "Dress, skirt, trousers", text: "Set up in the T-shirt studio, drafted to your measurements.", status: "Beta" },
      dress: { name: "Woven dress", text: "Its own studio: sleeveless dress with a waist seam.", status: "Beta" },
    },
    open: "Open",
  },
  craft: {
    kicker: "Digital craft",
    title: "From measuring",
    titleAccent: "to cutting.",
    steps: [
      { title: "Measure", text: "Length, sleeve, bust, hip, neck: five numbers in centimetres." },
      { title: "Draft", text: "Every step of the method is computed, so each line comes from your numbers, not from a scaled standard size." },
      { title: "Check", text: "Hip room, underarm and sleeve length are checked automatically, with a warning when something is off." },
      { title: "See", text: "The T-shirt is dressed in 3D on a form built from your measurements. The deel's 3D is in development." },
      { title: "Print", text: "T-shirt: tiled A4 at 1:1 with a 5 cm test square. Deel: a 1:1 SVG." },
    ],
  },
  ai: {
    kicker: "AI studio",
    title: "From a photo",
    titleAccent: "to a pattern.",
    body: "Upload a photo of a garment or describe it in words. The AI reads its style (fit, neckline, sleeve, length) and opens the studio with that pattern at your size.",
    supportedTitle: "Reads today",
    supported: ["T-shirt", "Dress", "Skirt", "Trousers"],
    notSupported: "The deel cannot be read from a photo yet.",
    modelsTitle: "Ready-made models",
    openModel: "Open in studio",
  },
};
