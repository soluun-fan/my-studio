import type { Wearer, WizardFieldId } from "@/types/pattern";
import { FIGURES } from "../_features/figureShapes";

type BodyFigureProps = {
  wearer: Wearer;
  /** Questions to draw as numbered dashed lines, in the order they are asked. */
  lineIds?: WizardFieldId[];
  activeId?: WizardFieldId | null;
  className?: string;
};

/**
 * Front-view body with numbered measuring lines; the line being answered is drawn strong in the accent colour.
 * When sleeve lengths are asked, a tee is drawn on the body so the lengths read as garment lengths.
 */
export default function BodyFigure({ wearer, lineIds = [], activeId = null, className = "" }: BodyFigureProps) {
  const figure = FIGURES[wearer];
  const tee = lineIds.includes("sleeveLong") ? figure.tee.long : lineIds.includes("sleeveShort") ? figure.tee.short : null;
  return (
    <svg viewBox="0 0 200 360" className={className} aria-hidden>
      <g className="fill-surface-2 stroke-ink-2" strokeWidth={1.6} strokeLinejoin="round">
        <ellipse cx={100} cy={44} rx={18} ry={23} />
        <path d={figure.body} />
        {figure.detail && <path d={figure.detail} fill="none" />}
      </g>
      {tee && <path d={tee} className="fill-accent-soft stroke-accent/60" strokeWidth={1.4} strokeLinejoin="round" />}
      {lineIds.map((id, index) => {
        const line = figure.lines[id];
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
