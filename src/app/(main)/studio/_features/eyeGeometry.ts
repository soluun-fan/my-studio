import { Color, Float32BufferAttribute, SphereGeometry } from "three";

/** From the middle of the pupil outwards (radians): what is seen of an eye, and its colour. */
const RINGS: [angle: number, colour: string][] = [[0, "#050404"], [0.16, "#050404"], [0.2, "#4a2c1b"], [0.4, "#341e13"], [0.48, "#1c1210"], [0.54, "#cfc6c0"], [0.9, "#b9aca6"], [3.2, "#a89a94"]];
const colours = RINGS.map(([, colour]) => new Color(colour));

/** An eyeball looking straight ahead (+z), its iris and pupil in its points' colours. */
export function eyeGeometry(radius: number): SphereGeometry {
  const eye = new SphereGeometry(radius, 40, 120);
  eye.rotateX(Math.PI / 2);
  const position = eye.getAttribute("position"), painted: number[] = [], mixed = new Color();
  for (let v = 0; v < position.count; v++) {
    const angle = Math.acos(Math.min(1, Math.max(-1, position.getZ(v) / radius))), k = RINGS.findIndex(([to]) => to > angle);
    mixed.lerpColors(colours[k - 1], colours[k], (angle - RINGS[k - 1][0]) / (RINGS[k][0] - RINGS[k - 1][0])).toArray(painted, v * 3);
  }
  eye.setAttribute("color", new Float32BufferAttribute(painted, 3));
  return eye;
}
