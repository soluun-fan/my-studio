import { useDictionary } from "@/lib/i18n/useDictionary";
import { garmentKind } from "@/lib/pattern/garmentKind";
import { hemHandle } from "@/lib/pattern/hemHandle";
import { KIND_MEASUREMENT_FIELDS } from "@/lib/pattern/kindMeasurementFields";
import { measurementOf } from "@/lib/pattern/measurementOf";
import type { DraftedPattern, PieceLayout, GarmentSpec, MeasurementKey } from "@/types/pattern";
import HemHandle from "./HemHandle";

type HemHandlesProps = {
  pattern: DraftedPattern;
  spec: GarmentSpec;
  scale: number;
  /** Pieces moved, turned or flipped on the sheet. */
  layout: PieceLayout;
  onMeasurement: (key: MeasurementKey, value: number) => void;
};

/** One drag grip on each hem that a measurement sets (tee body and sleeve, skirt, trousers). */
export default function HemHandles({ pattern, spec, scale, onMeasurement, layout }: HemHandlesProps) {
  const t = useDictionary();
  const kind = garmentKind(spec);
  const fields = KIND_MEASUREMENT_FIELDS[kind];
  return pattern.pieces.map((piece) => {
    const handle = hemHandle(piece, kind);
    const field = handle && fields.find((candidate) => candidate.key === handle.key);
    if (!handle || !field) return null;
    const name = t.studio.measurements[handle.key];
    return (
      <HemHandle
        key={piece.id}
        placement={layout[piece.id]}
        piece={piece}
        at={handle.at}
        value={measurementOf(spec.measurements, handle.key)}
        min={field.min}
        max={field.max}
        scale={scale}
        name={name}
        unit={t.studio.measure.unit}
        label={t.studio.a11y.dragHem.replace("{name}", name)}
        onChange={(next) => onMeasurement(handle.key, next)}
      />
    );
  });
}
