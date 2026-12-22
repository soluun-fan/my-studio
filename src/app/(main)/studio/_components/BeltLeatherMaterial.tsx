import { useContext } from "react";
import { DoubleSide } from "three";
import { ClothLookContext } from "../_features/ClothLookContext";

/** A belt's leather when the sash has no colour of its own: tan for a buckled belt, near black under silver plates (D-91). */
const LEATHER_HEX = { leather: "#6b4429", plates: "#2a2320" } as const;

/**
 * A leather or silver-plated belt's strap (D-91, display only): smooth leather with a soft waxed sheen in place of the woven cloth,
 * in the sash's own colour (Parts & colours) or, without one, the leather colour of its kind.
 */
export default function BeltLeatherMaterial({ kind }: { kind: "leather" | "plates" }) {
  const hex = useContext(ClothLookContext)?.spec.prints?.pieces?.sash?.hex ?? LEATHER_HEX[kind];
  return <meshPhysicalMaterial color={hex} roughness={0.5} metalness={0} clearcoat={0.3} clearcoatRoughness={0.45} specularIntensity={0.6} side={DoubleSide} />;
}
