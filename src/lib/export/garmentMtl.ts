/** "#rrggbb" → "r g b" in 0 … 1 (sRGB as given; OBJ viewers take Kd as is). */
function rgbOf(hex: string): string {
  const value = /^#?([0-9a-f]{6})$/i.exec(hex.trim())?.[1] ?? "cccccc";
  return [0, 2, 4].map((k) => (Number.parseInt(value.slice(k, k + 2), 16) / 255).toFixed(4)).join(" ");
}

/**
 * The material library for `garmentObj` (plan I3): one matte material per pattern piece name, coloured as given (a piece
 * cut from another fabric can have its own colour), so other 3D programs open the garment in its colours.
 */
export function garmentMtl(colours: Record<string, string>): string {
  const blocks = Object.entries(colours).map(([name, hex]) =>
    [`newmtl ${name.replace(/\s+/g, "_")}`, `Kd ${rgbOf(hex)}`, "Ka 0 0 0", "Ks 0.02 0.02 0.02", "Ns 10", "d 1", "illum 2"].join("\n"));
  return `# Uran garment materials\n${blocks.join("\n\n")}\n`;
}
