import { Line } from "@react-three/drei";
import type { Dictionary } from "@/types/i18n";
import type { GarmentSpec } from "@/types/pattern";
import type { EdgeRing, ShapeTarget, Vec3 } from "@/types/shaping";
import { fullnessPerCm } from "../_features/fullnessPerCm";
import { ringPointToward } from "../_features/ringPointToward";
import { shapeRange } from "../_features/shapeRange";
import { shapeValueText } from "../_features/shapeValueText";
import type { ShapeStudio } from "../_features/useShapeStudio";
import { useStageColour } from "../_features/useStageColour";
import { useViewTurn } from "../_features/useViewTurn";
import PullGrip from "./PullGrip";

type EdgeGripsProps = {
  /** The free edge being shaped, as it will hang (two for sleeves and trousers). */
  rings: EdgeRing[];
  /** The edge exactly as its draped cloth hangs (two points a line); empty while it is only previewed, when the rings are drawn. */
  lines: Vec3[];
  target: ShapeTarget; now: GarmentSpec; name: string; shape: ShapeStudio; t: Dictionary["shaping"];
};

/** The grips of a hem, a sleeve end or a part's free edge: down for longer, on the side facing you; out to the right for fuller. */
export default function EdgeGrips({ rings, lines, target, now, name, shape, t }: EdgeGripsProps) {
  const { toCamera, toRight } = useViewTurn(), colour = useStageColour("--accent-strong");
  const long = shapeRange(now, target, "long"), full = shapeRange(now, target, "full");
  // Both grips sit on the same edge: with two sleeves or legs, the one at the picture's right.
  const right = ringPointToward(rings, toRight), front = right && ringPointToward([right.ring], toCamera);
  if (!long || !right || !front) return null;
  const drawn = { color: colour, lineWidth: 3, renderOrder: 5, transparent: true, raycast: () => null };
  // Clear where it is seen, faint where the garment hides it.
  const looks = [{ depthTest: false, opacity: 0.25 }, { depthTest: true, opacity: 0.95, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -60 }];
  const label = (key: "long" | "full") => t.gripLabels[key].replace("{name}", name);
  return (
    <>
      {looks.map((look) => (lines.length > 0 ? <Line key={look.opacity} points={lines} segments {...drawn} {...look} />
        : rings.map((ring, side) => <Line key={`${look.opacity} ${side}`} points={[...ring.points, ring.points[0]]} {...drawn} {...look} />)))}
      <PullGrip kind="long" text={t.grips.long} label={label("long")} value={shapeValueText("long", long.value, t)} range={long} at={front.at} along={right.ring.hangs} perCm={1} nudge={{ x: 0, y: 16 }}
        onPull={(value) => shape.preview("long", value)} onDrop={shape.drop} onKey={(value) => shape.setValue("long", value)} />
      {full && <PullGrip kind="full" text={t.grips.full} label={label("full")} value={shapeValueText("full", full.value, t)} range={full} at={right.at} along={toRight} perCm={fullnessPerCm(right.ring)} nudge={{ x: 34, y: -14 }}
        onPull={(value) => shape.preview("full", value)} onDrop={shape.drop} onKey={(value) => shape.setValue("full", value)} />}
    </>
  );
}
