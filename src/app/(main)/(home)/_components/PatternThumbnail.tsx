import PatternPieceSvg from "@/components/pattern/PatternPieceSvg";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { Dictionary } from "@/types/i18n";
import type { GarmentSpec } from "@/types/pattern";

type PatternThumbnailProps = { spec: GarmentSpec; label: string; labels: Dictionary["pattern"] };

/**
 * Real drafted pattern for a spec, scaled to fit its box. Drawn bold for the page (first-visit review: the product looked small and
 * faint): the cut lines 1.6 px and ink-black whatever the size, the seam lines 0.8 px.
 * The words on the pieces are left out: at this size they are unreadable, and run over one another on small pieces.
 */
export default function PatternThumbnail({ spec, label, labels }: PatternThumbnailProps) {
  const pattern = draftPattern(spec);
  const pad = 4;

  return (
    <svg
      viewBox={`${pad} ${pad} ${pattern.width - pad * 2} ${pattern.height - pad * 2}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={label}
      className="block h-full w-full text-ink-black [&_text]:hidden [&_path]:[vector-effect:non-scaling-stroke] [&_path[stroke=currentColor]]:[stroke-width:1.6px] [&_path[stroke-dasharray]]:[stroke-width:0.8px] [&_path[stroke-dasharray]]:[stroke-dasharray:4_3]"
    >
      {pattern.pieces.map((piece) => (
        <PatternPieceSvg key={piece.id} piece={piece} showDimensions={false} labels={labels} />
      ))}
    </svg>
  );
}
