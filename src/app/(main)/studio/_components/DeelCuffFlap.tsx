import { useFrame } from "@react-three/fiber";
import { useContext, useEffect, useMemo, useRef } from "react";
import { type BufferAttribute, type BufferGeometry, DoubleSide, type Mesh } from "three";
import { DEEL_CUFF_LOOK } from "@/lib/deel/deelCuffLook";
import type { FabricPreset, FabricTextures } from "@/types/fabric";
import { ClothLookContext } from "../_features/ClothLookContext";
import { type FlapProfile, placeSleeveFlap } from "../_features/placeSleeveFlap";
import { sleeveEndRig } from "../_features/sleeveEndRig";
import { sleeveFlapGeometry } from "../_features/sleeveFlapGeometry";
import ClothMaterial from "./ClothMaterial";

type DeelCuffFlapProps = { geometry: BufferGeometry; fabric: FabricPreset; textures: FabricTextures; textureScale: number };

const { hoofPeakM, hoofBaseM, hoofPower, hoofFlare, liftM, rimOutM, rimDownM } = DEEL_CUFF_LOOK;
/** The цомбон: long over the arm's top (the back of the hand), short under it, flaring a little as it goes. */
const HOOF: FlapProfile = {
  rows: 7,
  lengthAt: (side) => hoofBaseM + (hoofPeakM - hoofBaseM) * side ** hoofPower,
  outAt: (side, along) => liftM + hoofFlare * (hoofBaseM + (hoofPeakM - hoofBaseM) * side ** hoofPower) * along * along,
};
/** A turned-back cuff's folded edge: a short rim standing out from the sleeve end, as thick as the cuff is. */
const RIM: FlapProfile = { rows: 2, lengthAt: () => rimDownM, outAt: (_, along) => liftM + rimOutM * along };

/**
 * A deel's cuff on the 3D sleeve end (display only, never draped, D-77), draped or live: the цомбон (hoof) cuff drafted on the
 * pattern (`deelCuff: "pointed"`, D-66) standing past the sleeve end over the back of the hand, in the cuff's colour or the cloth's
 * own; or the folded rim of a turned-back contrast cuff (D-76), so the cuff shows its thickness. Follows the sleeve every frame.
 */
export default function DeelCuffFlap({ geometry, fabric, textures, textureScale }: DeelCuffFlapProps) {
  const spec = useContext(ClothLookContext)?.spec;
  const pieces = spec?.prints?.pieces, cuffHex = pieces?.deelCuff?.hex ?? pieces?.deelSleeveFacing?.hex;
  const profile = spec?.kind !== "deel" ? null : spec.style.deelCuff === "pointed" ? HOOF : cuffHex ? RIM : null;
  const rig = useMemo(() => (profile ? sleeveEndRig(geometry) : null), [geometry, profile]);
  const flap = useMemo(() => (rig && profile ? sleeveFlapGeometry(rig, profile.rows) : null), [rig, profile]);
  useEffect(() => () => flap?.dispose(), [flap]);
  const mesh = useRef<Mesh>(null), placed = useRef<{ flap: BufferGeometry; version: number } | null>(null);
  // Laid again whenever the sleeve moves (the live cloth moves every frame); hidden until the sleeve is laid out.
  useFrame(() => {
    const version = (geometry.getAttribute("position") as BufferAttribute).version;
    if (!mesh.current || !rig || !flap || !profile || (placed.current?.flap === flap && placed.current.version === version)) return;
    placed.current = { flap, version };
    mesh.current.visible = placeSleeveFlap(geometry, rig, flap, profile);
  });
  if (!flap) return null;
  return (
    <mesh ref={mesh} geometry={flap} visible={false} castShadow receiveShadow frustumCulled={false} raycast={() => undefined} userData={{ showWhen: "sewn" }}>
      {cuffHex ? <meshStandardMaterial color={cuffHex} roughness={0.75} side={DoubleSide} /> : <ClothMaterial fabric={fabric} textures={textures} textureScale={textureScale} isBand />}
    </mesh>
  );
}
