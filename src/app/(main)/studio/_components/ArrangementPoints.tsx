import { useMemo, useState } from "react";
import { arrangementSpots } from "@/lib/garment/arrangementSpots";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import type { ArrangeTool, ArrangementPointId } from "@/types/arrangement";
import { arrangedPointOf } from "@/lib/garment/arrangedPointOf";
import type { Dictionary } from "@/types/i18n";
import type { MannequinMesh } from "@/types/mannequin";
import TapeLabel from "./TapeLabel";

const POINT = "#2f9be0";
const TAKEN = "#ff4f8b";
const RADIUS = 0.011;

/** A point's name in words: "Body, back, waist". */
function nameOf(point: ArrangementPointId, t: Dictionary["arrangement"]) {
  const [part, side, level] = point.split(".") as [keyof typeof t.parts, keyof typeof t.sides, keyof typeof t.levels | undefined];
  const words = { part: t.parts[part], side: t.sides[side], level: level ? t.levels[level] : "" };
  return fillTemplate(level ? t.point : t.neckPoint, words);
}

/**
 * Arrangement points round the avatar (C6): blue dots, pink where the selected piece sits. Hovering names the point; a click puts the
 * selected piece there. The dots win over the cloth in front of them, as the posing handles do.
 */
export default function ArrangementPoints({ arrange, body }: { arrange: ArrangeTool; body: MannequinMesh }) {
  const t = useDictionary().arrangement;
  const spots = useMemo(() => arrangementSpots(body), [body]);
  const [hovered, setHovered] = useState<ArrangementPointId | null>(null);
  const taken = new Set(arrange.selectedKeys.map((key) => arrangedPointOf(arrange.placed[key])));
  const shown = spots.find(({ id }) => id === hovered);
  return (
    <group>
      {spots.map(({ id, position }) => (
        <mesh key={id} position={position} userData={{ isJointHandle: true }} scale={id === hovered ? 1.6 : 1}
          onPointerOver={(event) => { event.stopPropagation(); setHovered(id); }} onPointerOut={() => setHovered((now) => (now === id ? null : now))}
          onClick={(event) => { event.stopPropagation(); arrange.place(id); }}>
          <sphereGeometry args={[RADIUS, 16, 12]} />
          <meshBasicMaterial color={taken.has(id) ? TAKEN : POINT} depthTest={false} transparent opacity={0.9} />
        </mesh>
      ))}
      {shown && <TapeLabel position={shown.position} tone="length" lines={arrange.selectedKeys.length ? [nameOf(shown.id, t)] : [nameOf(shown.id, t), t.pickFirst]} />}
    </group>
  );
}
