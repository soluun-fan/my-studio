import PatternPieceSvg from "@/components/pattern/PatternPieceSvg";
import { draftPattern } from "@/lib/pattern/draftPattern";
import type { Dictionary } from "@/types/i18n";
import type { GarmentSpec } from "@/types/pattern";

type PatternThumbnailProps = { spec: GarmentSpec; label: string; labels: Dictionary["pattern"] };

/** Real drafted pattern for a spec, scaled to fit its box. */
export default function PatternThumbnail({ spec, label, labels }: PatternThumbnailProps) {
  const pattern = draftPattern(spec);
  const pad = 4;

  return (
    <svg
      viewBox={`${pad} ${pad} ${pattern.width - pad * 2} ${pattern.height - pad * 2}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={label}
      className="block h-full w-full text-[color:var(--piece-stroke)]"
    >
      {pattern.pieces.map((piece) => (
        <PatternPieceSvg key={piece.id} piece={piece} showDimensions={false} labels={labels} />
      ))}
    </svg>
  );
}
