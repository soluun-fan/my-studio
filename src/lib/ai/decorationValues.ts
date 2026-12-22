/** The words a photo reader may use for a decoration on the garment (D-82): what it is and where it lies. */
export const DECORATION_VALUES = {
  kind: ["applique", "embroidery", "beading", "lace", "badge", "flower", "bow", "brooch", "panel", "other"],
  on: ["front", "back", "left_sleeve", "right_sleeve", "collar", "skirt", "hem", "waist", "pocket"],
} as const;
