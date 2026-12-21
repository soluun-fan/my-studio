/** Arrangement points round the avatar (C6, CLO's Show Arrangement Points), in the 3D window. */
export const arrangementText = {
  hint: "Select a piece, then click a point to put its middle there · a pair goes on the mirrored point too · Shift+F hides the points",
  pickFirst: "Select a piece first, then click a point.",
  point: "{part}, {side}, {level}",
  neckPoint: "{part}, {side}",
  parts: { trunk: "Body", neck: "Neck", armLeft: "Left arm", armRight: "Right arm" },
  sides: { front: "front", back: "back", left: "left side", right: "right side", outside: "outside" },
  levels: { chest: "chest", waist: "waist", hip: "hip", upper: "upper arm", lower: "forearm" },
  /** Moving a piece by hand in 3D (D9). */
  move: {
    title: "Move piece", pickFirst: "Select a piece in 3D to move it.", hint: "Arrow keys move it · Shift+arrows turn it and set it out",
    left: "Round to the right", right: "Round to the left", up: "Up", down: "Down", out: "Further out", in: "Closer in",
    spinLeft: "Turn anticlockwise", spinRight: "Turn clockwise", reset: "Reset place",
  },
};
