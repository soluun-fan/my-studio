import FlatDistortionMap from "@/components/pattern/FlatDistortionMap";
import { flattenOutline } from "@/lib/pattern/flattenOutline";
import { outlineToPath } from "@/lib/pattern/outlineToPath";
import type { FlattenedLoop } from "../_features/flattenPenLoop";

/** Preview size (px) of one flattened piece. */
const BOX_PX = 112;

/** One flattened pen region as it will be cut: its outline over its distortion map (CLO's flatten result), scaled to fit. */
export default function FlatPreview({ loop, label }: { loop: FlattenedLoop; label: string }) {
  const { points } = flattenOutline(loop.shape.start, loop.shape.outline);
  const xs = points.map(({ x }) => x), ys = points.map(({ y }) => y);
  const [minX, minY, width, height] = [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
  const pad = Math.max(width, height) * 0.05;
  return (
    <figure className="flex flex-col items-center gap-1">
      <svg viewBox={`${minX - pad} ${minY - pad} ${width + pad * 2} ${height + pad * 2}`} width={BOX_PX} height={BOX_PX} role="img" aria-label={label}>
        <FlatDistortionMap flat={loop.flat} distortion={loop.distortion} turn={loop.turn} label={label} />
        <path d={outlineToPath(loop.shape.start, loop.shape.outline)} fill="none" strokeWidth={Math.max(width, height) / 150} style={{ stroke: "var(--ink)" }} />
      </svg>
      <figcaption className="text-[10.5px] text-ink/70">{`${width.toFixed(1)} × ${height.toFixed(1)} cm`}</figcaption>
    </figure>
  );
}
