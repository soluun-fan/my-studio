/** Graphics and logos on pieces (F4, Materials › Graphic…), on the 2D sheet. */
export const graphicText = {
  title: "Graphic",
  hint: "Drag it to move · corner to resize · round handle to turn (Shift: 15° steps) · Delete removes it",
  size: "{width} × {height} cm · {angle}°",
  /** On the deel's body, cut in four (D-84): which layer and side of the deel carries it. */
  deelFace: { front: "Front", back: "Back" }, deelSide: { left: "Wearer's left", right: "Wearer's right" },
  remove: "Remove graphic",
  refusals: {
    type: "Only PNG, JPG or SVG pictures can be placed.",
    size: "This picture is too large: use one under 10 MB, or a smaller or simpler picture.",
    unreadable: "This picture could not be read.",
    full: "A design holds 40 graphics at most: remove one first.",
    noPiece: "There is no piece to put a graphic on.",
  },
};
