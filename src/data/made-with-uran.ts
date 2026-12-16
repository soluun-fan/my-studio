/** One garment a real person sewed from an Uran pattern, shown in "Sewn with Uran" on the home page. */
export type MadeWithUran = {
  /** The sewer's name as they agreed to have it shown. */
  name: string;
  city: string;
  /** Their own short words, as they wrote them. */
  quote: string;
  /** The 3D render from the studio, and the photo of the sewn garment (paths under /public). */
  render: { src: string; alt: string };
  photo: { src: string; alt: string };
};

/**
 * Real garments only, each with the sewer's permission. Empty until the first ones come in: while it is empty the section is
 * not shown at all. Never fill it with made-up people, quotes or pictures.
 *
 * Shape of one entry:
 * {
 *   name: "…", city: "…", quote: "…",
 *   render: { src: "/made/<slug>-3d.jpg", alt: "…" },
 *   photo: { src: "/made/<slug>-photo.jpg", alt: "…" },
 * }
 */
export const MADE_WITH_URAN: MadeWithUran[] = [];
