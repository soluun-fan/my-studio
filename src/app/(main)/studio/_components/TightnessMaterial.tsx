import { DoubleSide } from "three";

/** The tightness map on a piece: plain matte colour, so only the map is read. */
export default function TightnessMaterial() {
  return <meshLambertMaterial vertexColors side={DoubleSide} />;
}
