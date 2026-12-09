/** A file name for the garment, from its name, with the given extension. */
export function garmentFileName(name: string, extension: string): string {
  return `${name.replace(/[^\p{L}\p{N}_-]+/gu, "-")}.${extension}`;
}
