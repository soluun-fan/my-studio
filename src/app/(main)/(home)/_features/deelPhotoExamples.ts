import type { PhotoLook } from "@/types/fabric";

/** Ready deel looks for the photo card's "start from a colour" chips; their names live in `deelPhoto.colourways`. */
export const DEEL_PHOTO_EXAMPLES: { id: "red" | "royal" | "green" | "ivory"; swatch: string; look: PhotoLook }[] = [
  { id: "red", swatch: "#9e2320", look: { fabric: "silk", fabricHex: "#8a1c19", print: "plain", printHex: null } },
  { id: "royal", swatch: "#24439e", look: { fabric: "satin", fabricHex: "#2347ad", print: "plain", printHex: null } },
  { id: "green", swatch: "#24634c", look: { fabric: "wool", fabricHex: "#1c5340", print: "plain", printHex: null } },
  { id: "ivory", swatch: "#e6dcc6", look: { fabric: "silk", fabricHex: "#cfc6b0", print: "plain", printHex: null } },
];
