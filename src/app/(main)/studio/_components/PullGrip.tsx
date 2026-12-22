import { Html } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import type { ShapeKey, ShapeRange, Vec3 } from "@/types/shaping";
import { axisOnScreen } from "../_features/axisOnScreen";
import { gripTravel } from "../_features/gripTravel";
import { useGripDrag } from "../_features/useGripDrag";
import GripButton from "./GripButton";

type PullGripProps = {
  kind: Exclude<ShapeKey, "count">; text: string; label: string; value: string; range: ShapeRange;
  /** Where on the cloth, the way it is pulled for more, how much one cm of pull adds, and how far off the cloth it sits (px). */
  at: Vec3; along: Vec3; perCm: number; nudge: { x: number; y: number };
  onPull: (value: number) => void; onDrop: (isKept: boolean) => void; onKey: (value: number) => void;
};

/** A grip that changes one number: pull it its own way for more, back for less; arrow keys take one step. */
export default function PullGrip({ kind, text, label, value, range, at, along, perCm, nudge, onPull, onDrop, onKey }: PullGripProps) {
  const get = useThree((state) => state.get);
  const drag = useGripDrag((x, y) => {
    const { camera, size } = get(), { axis, scale } = axisOnScreen(camera, size, at, along), start = range.value;
    return (toX, toY) => onPull(start + gripTravel({ x: toX - x, y: toY - y }, axis, scale) * perCm);
  }, onDrop);
  const step = kind === "full" ? 0.1 : 1;
  return (
    <Html position={at} zIndexRange={[9, 5]} style={{ transform: `translate(calc(-50% + ${nudge.x}px), calc(-50% + ${nudge.y}px))` }}>
      <GripButton kind={kind} text={text} label={label} value={value} range={range} drag={drag} onStep={(right, down) => onKey(range.value + (right + down) * step)} />
    </Html>
  );
}
