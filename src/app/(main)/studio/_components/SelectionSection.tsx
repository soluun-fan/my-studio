import { cutLabelOf } from "@/lib/pattern/cutLabelOf";
import PanelSection from "@/components/workspace/PanelSection";
import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { useDictionary } from "@/lib/i18n/useDictionary";
import { garmentKind } from "@/lib/pattern/garmentKind";
import { outlineSegments } from "@/lib/pattern/outlineSegments";
import { pieceLabel } from "@/lib/pattern/pieceLabel";
import { segmentLength } from "@/lib/pattern/segmentLength";
import type { FabricId } from "@/types/fabric";
import type { PickedSegment } from "@/types/outlineEdits";
import type { GarmentSpec } from "@/types/pattern";
import { edgeAllowanceOf } from "../_features/edgeAllowanceOf";
import { withEdgeAllowance } from "../_features/withEdgeAllowance";
import EdgeAllowanceSection from "./EdgeAllowanceSection";
import { lengthIn } from "../_features/lengthIn";
import type { PieceDetails } from "../_features/pieceDetails";
import { segmentName } from "../_features/segmentName";
import { useStudioSettings } from "../_features/useStudioSettings";

type SelectionSectionProps = {
  spec: GarmentSpec; material: FabricId; details: PieceDetails | null; edge: PickedSegment | null;
  /** Changes the garment (one undo step): the picked edge's seam allowance (B6). */
  onSpec: (change: (spec: GarmentSpec) => GarmentSpec) => void;
};

/**
 * The Property Editor's top (CLO: it shows whatever is selected): the picked edge (its piece, name, length, shape), else the
 * selected piece (cut, size, fabric used), else the garment (kind, fabric, size). Each piece's own fabric and layer follow below.
 */
export default function SelectionSection({ spec, material, details, edge, onSpec }: SelectionSectionProps) {
  const t = useDictionary(), s = t.selection, { units } = useStudioSettings();
  const length = (cm: number, digits?: number) => lengthIn(cm, units, digits, t.pattern.units);
  const piece = details?.piece;
  const at = piece && edge?.piece === piece.id ? outlineSegments(piece)[edge.index] : undefined;
  const rows: [string, string][] = at && edge && piece
    ? [[s.onPiece, pieceLabel(piece, t.pattern.pieces)], [s.edge, segmentName(outlineSegments(piece).map(({ segment }) => segment), edge.index, t.segments)],
        [s.length, length(segmentLength(at.from, at.segment))], [s.shape, at.segment.kind === "line" ? s.straight : s.curve]]
    : details && piece
      ? [[s.piece, pieceLabel(piece, t.pattern.pieces)], [s.cut, cutLabelOf(piece, t.pattern.cut)],
          [s.size, `${length(details.widthCm)} × ${length(details.heightCm)}`], [s.area, fillTemplate(s.areaValue, { area: details.fabricM2.toFixed(2) })]]
      : spec.isDrawnOnly
        // Started from nothing: no garment is drafted, so its measurements say nothing.
        ? [[s.kind, s.drawnPieces], [s.fabric, t.studio.material.names[material]], [s.pieceCount, String(spec.freePieces?.length ?? 0)]]
        : [[s.kind, t.studio.customize.kinds[garmentKind(spec)]], [s.fabric, t.studio.material.names[material]],
            [t.studio.measurements.chest, length(spec.measurements.chest, 0)], [t.studio.measurements.length, length(spec.measurements.length, 0)]];
  const allowance = at && piece ? edgeAllowanceOf(spec, piece, at.index) : null;
  return (
    <>
    <PanelSection title={s.title} hint={at || details ? undefined : s.hint} meta={at ? s.edge : details ? s.piece : s.garment}>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[12.5px]">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-ink-3">{label}</dt>
            <dd className="truncate text-right tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {at && <p className="mt-2 text-[11px] text-ink-3">{s.edgeHint}</p>}
    </PanelSection>
    {allowance && piece && <EdgeAllowanceSection view={allowance} onChange={(change) => onSpec((prev) => withEdgeAllowance(prev, piece.id, allowance.key, change))} />}
    </>
  );
}
