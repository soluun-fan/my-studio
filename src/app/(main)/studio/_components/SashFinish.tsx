import { useContext } from "react";
import type { BufferGeometry } from "three";
import type { FabricPreset, FabricTextures } from "@/types/fabric";
import type { SashFolds } from "@/types/sashFolds";
import { ClothLookContext } from "../_features/ClothLookContext";
import BeltFront from "./BeltFront";
import SashKnot from "./SashKnot";

type SashFinishProps = { geometry: BufferGeometry; folds: SashFolds; fabric: FabricPreset; textures: FabricTextures; textureScale: number };

/**
 * How the draped sash is fastened, as the design says (`style.beltKind`, D-77, display only): tied with two hanging ends (a sash),
 * tied with two tasselled cords (a cord), a buckle at the front (leather) or lacing at the front (a corset belt).
 */
export default function SashFinish(props: SashFinishProps) {
  const kind = useContext(ClothLookContext)?.spec.style.beltKind;
  if (kind === "leather" || kind === "corset") return <BeltFront kind={kind} {...props} />;
  return <SashKnot {...props} ends={kind === "cord" ? "tassels" : "strips"} />;
}
