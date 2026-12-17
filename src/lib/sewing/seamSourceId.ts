/** The copy `linkedSeams` sews on a linked mirror ends in this. */
const MIRROR = "~mirror";

/**
 * The seam an edit goes to (D4): a seam's copy on a linked mirror (B7, `<id>~mirror`) is its source's, so a type or fold set on
 * either side is set once and the mirror follows; any other id is its own.
 */
export function seamSourceId(id: string): string {
  return id.endsWith(MIRROR) ? id.slice(0, -MIRROR.length) : id;
}
