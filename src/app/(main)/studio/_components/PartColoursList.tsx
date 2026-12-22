import { useDictionary } from "@/lib/i18n/useDictionary";
import { pieceDyeOf } from "@/lib/prints/pieceDyeOf";
import type { ColourRegion, ColourRegionRow } from "@/types/colourRegion";
import type { FabricDye } from "@/types/fabric";
import type { PrintPlan } from "@/types/prints";
import PanelSection from "./PanelSection";

/** The edging piece with a colour of its own, if any. */
const edgingOf = (rows: readonly ColourRegionRow[], plan: PrintPlan | undefined) => rows.find(({ region }) => region === "edging")?.cut.find((id) => plan?.pieces?.[id]);

type PartColoursListProps = { rows: readonly ColourRegionRow[]; plan: PrintPlan | undefined; garment: FabricDye; active: ColourRegion | null; onPick: (row: ColourRegionRow) => void };

/**
 * The garment's parts (only those its pattern cuts), each with the colour it is cut in: its own (D-72) or the body's. A row
 * selects that part, in 3D and on the pattern as a tap on it does; its colour and print are then changed in the section below.
 */
export default function PartColoursList({ rows, plan, garment, active, onPick }: PartColoursListProps) {
  const t = useDictionary().partColours;
  if (rows.length < 2) return null;
  return (
    <PanelSection title={t.title} hint={t.hint}>
      <ul className="-mx-1 space-y-0.5" data-part-colours="true">
        {rows.map((row) => {
          // Knot buttons without a colour of their own are made in the edging's (`DeelKnots`).
          const own = row.cut.find((id) => plan?.pieces?.[id]), edging = row.region === "knots" && !own ? edgingOf(rows, plan) : undefined;
          const dye = pieceDyeOf(garment, plan, own ?? edging ?? row.cut[0]);
          const isActive = row.region === active, isOwn = Boolean(own) && row.region !== "body", same = edging ? t.sameAsEdging : t.sameAsBody;
          return (
            <li key={row.region}>
              <button type="button" aria-pressed={isActive} onClick={() => onPick(row)} data-region={row.region}
                className={`flex h-8 w-full items-center gap-2 rounded-md px-1.5 text-left text-[13px] transition ${isActive ? "bg-select/15 text-ink ring-1 ring-select" : "text-ink-2 hover:bg-surface-2 hover:text-ink"}`}>
                <span aria-hidden style={{ backgroundColor: dye.hex }} className="size-5 shrink-0 rounded-full border border-line-strong" />
                <span className="min-w-0 flex-1 truncate">{t.regions[row.region]}</span>
                {row.region !== "body" && <span className={`shrink-0 text-[11px] ${isOwn ? "text-ink" : "text-ink-3"}`}>{isOwn ? (dye.print !== "plain" ? `${t.own} ·` : t.own) : same}</span>}
                {isOwn && dye.print !== "plain" && <span aria-hidden style={{ backgroundColor: dye.printHex }} className="size-3 shrink-0 rounded-sm border border-line-strong" />}
              </button>
            </li>
          );
        })}
      </ul>
    </PanelSection>
  );
}
