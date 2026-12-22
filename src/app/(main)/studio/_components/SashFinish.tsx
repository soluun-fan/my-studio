import { useContext } from "react";
import type { BufferGeometry } from "three";
import type { FabricPreset, FabricTextures } from "@/types/fabric";
import type { SashFolds } from "@/types/sashFolds";
import { ClothLookContext } from "../_features/ClothLookContext";
import { beltTieTurn } from "../_features/beltTieTurn";
import BeltFront from "./BeltFront";
import BeltPlates from "./BeltPlates";
import SashKnot from "./SashKnot";

type SashFinishProps = { geometry: BufferGeometry; folds: SashFolds; fabric: FabricPreset; textures: FabricTextures; textureScale: number };

/**
 * How the draped sash is fastened, as the design says (`style.beltKind`, D-77, display only): tied with two hanging ends (a sash),
 * tied with two tasselled cords (a cord), a buckle at the front (leather) or lacing at the front (a corset belt); D-91: knotted where
 * `style.beltTie` says, a sash's ends tucked in, and silver plates round the front (мөнгөн бүс).
 */
export default function SashFinish(props: SashFinishProps) {
  const style = useContext(ClothLookContext)?.spec.style, kind = style?.beltKind;
  if (kind === "plates") return <BeltPlates geometry={props.geometry} folds={props.folds} />;
  if (kind === "leather" || kind === "corset") return <BeltFront kind={kind} {...props} />;
  // A cord is always knotted; a sash with its ends tucked in shows only its wound plies (D-91).
  const turn = beltTieTurn(kind === "cord" && style?.beltTie === "tucked" ? "left" : style?.beltTie);
  return turn === null ? null : <SashKnot {...props} ends={kind === "cord" ? "tassels" : "strips"} turn={turn} />;
}
