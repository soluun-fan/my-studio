import { Html } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import type { PartChange } from "@/lib/pattern/withPartChanged";
import type { PatchPart } from "@/types/addedPart";
import type { Dictionary } from "@/types/i18n";
import type { ShownPiece } from "@/types/shaping";
import { axisOnScreen } from "../_features/axisOnScreen";
import { onCloth } from "../_features/onCloth";
import { patchPanel } from "../_features/patchPanel";
import { shareUnderPointer } from "../_features/shareUnderPointer";
import { shapeRange } from "../_features/shapeRange";
import { useGripDrag } from "../_features/useGripDrag";
import type { ShapeStudio } from "../_features/useShapeStudio";
import GripButton from "./GripButton";

type PatchGripsProps = { patch: PatchPart; /** The cloth it lies on: both legs of trousers. */ panels: ShownPiece[]; name: string; shape: ShapeStudio; t: Dictionary["shaping"] };

const half = (cm: number) => Math.round(cm * 2) / 2;
/** How far one arrow key moves a patch (share of its piece). */
const NUDGE = 0.02;

/** A patch's two grips: drag its middle to move it over the cloth, pull its corner to make it bigger or smaller. */
export default function PatchGrips({ patch, panels, name, shape, t }: PatchGripsProps) {
  const get = useThree((state) => state.get);
  const { id, at, width, depth } = patch, change = (next: PartChange) => shape.previewPart(id, next);
  const piece = panels.find((one) => patchPanel(one).holds(at.x)) ?? panels[0], middle = patchPanel(piece).uvAt(at), place = onCloth(piece);
  // From behind, the wearer's left is at the picture's left.
  const rightward = patch.on === "back" ? -1 : 1;
  const centre = place(middle.u, middle.v), corner = place(middle.u + width / 200, middle.v - depth / 200);
  const move = useGripDrag(() => {
    const under = shareUnderPointer(panels, get);
    return (x, y) => { const share = under(x, y); if (share) change({ at: share }); };
  }, shape.drop);
  const size = useGripDrag((x, y) => {
    const { scale } = axisOnScreen(get().camera, get().size, corner, [0, -1, 0]);
    // The middle stays put, so the corner moves half of what the patch grows.
    return (toX, toY) => change({ width: half(width + (2 * (toX - x)) / scale), depth: half(depth + (2 * (toY - y)) / scale) });
  }, shape.drop);
  const label = (kind: "move" | "size") => t.gripLabels[kind].replace("{name}", name);
  const range = shapeRange(shape.draft ?? shape.spec, { kind: "part", id }, "wide") ?? { value: width, min: width, max: width };
  return (
    <>
      <Html center position={centre} zIndexRange={[9, 5]}>
        <GripButton kind="move" text={t.grips.move} label={label("move")} value={`${Math.round(at.x * 100)}% · ${Math.round(at.y * 100)}%`} range={{ value: Math.round(at.x * 100), min: 0, max: 100 }} drag={move}
          onStep={(right, down) => shape.changePart(id, { at: { x: at.x + right * rightward * NUDGE, y: at.y + down * NUDGE } })} />
      </Html>
      <Html position={corner} zIndexRange={[9, 5]} style={{ transform: "translate(-8px, -8px)" }}>
        <GripButton kind="size" text={t.grips.size} label={label("size")} value={`${width} × ${depth} ${t.cm}`} range={range} drag={size}
          onStep={(right, down) => shape.changePart(id, { width: width + right, depth: depth + down })} />
      </Html>
    </>
  );
}
