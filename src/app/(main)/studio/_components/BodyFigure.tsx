import type { GarmentKind, Wearer, WizardFieldId } from "@/types/pattern";
import { FIGURES } from "../_features/figureShapes";
import { garmentOverlay } from "../_features/garmentOverlay";

type BodyFigureProps = {
  wearer: Wearer;
  /** The garment being made: drawn on the body when its lengths are asked (D-105); the wearer's picture has none. */
  kind?: GarmentKind;
  /** Questions to draw as numbered dashed lines, in the order they are asked. */
  lineIds?: WizardFieldId[];
  activeId?: WizardFieldId | null;
  className?: string;
};

/**
 * Front-view body with numbered measuring lines; the line being answered is drawn strong in the accent colour. When the
 * garment's lengths are asked, the garment itself is drawn on the body (a хантааз without sleeves, a skirt from the waist), so
 * the lengths read as garment lengths.
 */
export default function BodyFigure({ wearer, kind, lineIds = [], activeId = null, className = "" }: BodyFigureProps) {
  const figure = FIGURES[wearer];
  const overlay = kind && lineIds.includes("length") ? garmentOverlay(wearer, kind, lineIds.includes("sleeveLong")) : null;
  return (
    <svg viewBox="0 0 200 360" className={className} aria-hidden data-garment={overlay ? kind : undefined}>
      <g className="fill-surface-2 stroke-ink-2" strokeWidth={1.6} strokeLinejoin="round">
        <ellipse cx={100} cy={44} rx={18} ry={23} />
        <path d={figure.body} />
        {figure.detail && <path d={figure.detail} fill="none" />}
      </g>
      {overlay && <path d={overlay.outline} className="fill-accent-soft stroke-accent/60" strokeWidth={1.4} strokeLinejoin="round" />}
      {lineIds.map((id, index) => {
        const line = id === "length" ? overlay?.length : figure.lines[id];
        if (!line) return null;
        const isActive = id === activeId;
        return (
          <g key={id} className={isActive ? "stroke-accent fill-accent" : "stroke-ink-3 fill-ink-3"}>
            <path d={line.d} fill="none" strokeWidth={isActive ? 2.6 : 1.6} strokeDasharray="4 3" strokeLinecap="round" />
            <circle cx={line.badge.x} cy={line.badge.y} r={9} stroke="none" />
            <text x={line.badge.x} y={line.badge.y + 4} textAnchor="middle" fontSize={11} fontWeight={700} stroke="none" className="fill-surface">
              {index + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
